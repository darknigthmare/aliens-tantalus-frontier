import {StreamingCache,parentKey} from '../core/streaming.mjs';
import {terrainProfile} from '../game/planet-terrain.mjs';
import {buildPlanetTile,tileBytes} from './planet-surface.mjs';

function createProvider(body,n,allowWorker){
 let worker=null,closed=false,serial=0;
 const jobs=new Map(),sample=(t,res=n)=>buildPlanetTile(body,t,res);
 const local=job=>{
  if(closed||job.signal.aborted)return job.reject(Error('Cancelled'));
  try{job.resolve(sample(job.t));}catch(e){job.reject(e);}
 };
 function fallback(){
  worker?.terminate();worker=null;
  for(const job of jobs.values())local(job);
  jobs.clear();
 }
 if(allowWorker&&typeof Worker!=='undefined'&&!terrainProfile(body).revision){
  try{
   worker=new Worker(new URL('./planet-worker.mjs',import.meta.url),{type:'module'});
   worker.onmessage=({data:{id,tile,error}})=>{
    const job=jobs.get(id);
    if(!job)return;
    jobs.delete(id);
    if(job.signal.aborted)job.reject(Error('Cancelled'));
    else if(error)local(job);
    else job.resolve(tile);
   };
   worker.onerror=e=>{e.preventDefault();fallback();};
   worker.onmessageerror=fallback;
  }catch{fallback();}
 }
 const descriptor={id:body.id,seed:body.seed,kind:body.kind,radiusM:body.radiusM,epoch:body.epoch,climate:body.climate,
  impactCentre:body.impactCentre,pressurePa:body.pressurePa??body.atmosphere?.pressurePa};
 function load(t,signal){
  if(closed||signal.aborted)return Promise.reject(Error('Cancelled'));
  return new Promise((resolve,reject)=>{
   const job={t,signal,resolve,reject};
   if(worker){
    const id=++serial;
    jobs.set(id,job);
    try{worker.postMessage({id,body:descriptor,t,n});}catch{fallback();}
   }else{
    // One small main-thread packet per slot per browser turn, yielding even
    // with an entirely local atlas. The direct contact path is independent.
    setTimeout(()=>local(job),0);
   }
  });
 }
 function dispose(){closed=true;fallback();}
 return {sample,load,dispose,get worker(){return !!worker;}};
}

// A new body, DEM revision or tessellation tier owns a new cache namespace.
// The cache never contains GPU objects. The visible batch has a separate,
// fixed allocation, and contact packets are pinned outside asynchronous LRU.
export function createPlanetStream(body,limits,{worker=true}={}){
 const {n,concurrency,slots,queue,leaves}=limits,bytes=tileBytes(n);
 const provider=createProvider(body,n,worker),requests=new Map(),pins=new Map();
 let closed=false,loads=0,cancelled=0,synchronous=0,failures=0;
 const cache=new StreamingCache({
  maxBytes:slots*bytes,maxEntries:slots,concurrency,
  async load(key,signal){
   const t=requests.get(key);
   if(signal.aborted||!t)throw Error('Cancelled');
   const value=await provider.load(t,signal);
   if(!signal.aborted)loads++;
   return {value,bytes};
  }
 });
 function cancel(id){
  if(requests.delete(id)){cache.cancel(id);cancelled++;}
 }
 function lookup(t){
  const pin=pins.get(t.id);
  if(pin?.n===n)return pin;
  const found=cache.get(t.id);
  if(found&&pin)pins.delete(t.id);
  return found;
 }
 function pin(t,hot){
  const found=lookup(t);
  if(found)return found;
  // Only the contact path needs final resolution synchronously. A smaller
  // grid closes its surrounding quadrants until a background packet arrives.
  const fine=hot||t.level<2;
  if(!fine&&pins.has(t.id))return pins.get(t.id);
  if(fine)cancel(t.id);
  const packet=provider.sample(t,fine?n:n===10?5:4);
  synchronous++;pins.set(t.id,packet);
  return packet;
 }
 function request(node){
  const {t,score}=node;
  if(requests.has(t.id))return;
  requests.set(t.id,t);
  const done=()=>{if(requests.get(t.id)===t)requests.delete(t.id);};
  cache.request(t.id,score).then(done,e=>{if(e.message!=='Cancelled')failures++;done();});
 }
 function select(plan){
  if(closed)return [];
  for(const id of requests.keys())if(!plan.tiles.has(id))cancel(id);
  for(const id of pins.keys())if(!plan.tiles.has(id))pins.delete(id);
  const output=[],wanted=[],waiting=new Set();
  function availability(node){
   if(node.children){
    for(const c of node.children)availability(c);
    node.complete=node.children.every(c=>c.available);
   }
   node.available=node.hot||node.complete||!!lookup(node.t);
  }
  for(const node of plan.roots)availability(node);
  function draw(node){
   const {t,children,hot}=node;
   if(children&&(hot||node.complete)){
    for(const c of children)draw(c);
   }else{
    output.push(pin(t,hot));
    if(children)waiting.add(t.id);
   }
  }
  for(const node of plan.roots)draw(node);
  function seek(node){
   if(node.children){
    for(const c of node.children)seek(c);
    // Hot ancestors never require their own fallback. Other parents can
    // bridge an incomplete sibling group during a long descent.
    if(node.hot||node.complete)return;
   }
   if(!lookup(node.t)){
    const readyNext=waiting.has(parentKey(node.t));
    wanted.push({t:node.t,score:(readyNext?500:0)+node.score});
   }
  }
  for(const node of plan.roots)seek(node);
  wanted.sort((a,b)=>b.score-a.score);
  const next=new Set(wanted.slice(0,queue).map(v=>v.t.id));
  for(const id of requests.keys())if(!next.has(id))cancel(id);
  for(let i=0;i<Math.min(queue,wanted.length);i++)request(wanted[i]);
  // Cold ancestors are disposable if the impact corridor now occupies
  // a different branch. Hard cap covers worst-case repeated fast turns.
  if(pins.size>leaves){
   const live=new Set(output.map(v=>v.id));
   for(const id of pins.keys())if(!live.has(id)&&pins.size>leaves)pins.delete(id);
  }
  return output;
 }
 function stats(){
  const c=cache.stats;
  let pinnedBytes=0;
  for(const pin of pins.values())pinnedBytes+=tileBytes(pin.n);
  return {bytes:c.bytes+pinnedBytes,capacity:(slots+leaves)*bytes,entries:c.entries+pins.size,
   pinned:pins.size,active:c.active,queued:c.queued,pending:requests.size,
   loads,synchronous,cancelled,failures,worker:provider.worker};
 }
 function dispose(){
  closed=true;cancelled+=requests.size;
  requests.clear();pins.clear();cache.close();provider.dispose();
 }
 return {select,stats,dispose};
}
