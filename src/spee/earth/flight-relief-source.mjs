// Fetch the Terrarium layer alone. Same V224 coordinates, byte cache,
// coverage, retry policy and PNG decoding as the street-scale visit.
import {covering,createTileLoader,reliefSampler,ZOOM} from './sources.mjs';
import {terrarium} from './tiles.mjs';
import {localProjection,packRelief,radiusFor} from './flight-relief-grid.mjs';

const MAX_BYTES=1024*1024;
const failure=reason=>Object.assign(Error(reason),{reason});
const assertActive=signal=>{if(signal.aborted)throw failure('cancelled');};

// A stale or incomplete negative result must never poison the shared
// cache or be interpreted as genuine terrain at sea level.
async function decode(bytes){
 if(!(bytes instanceof Uint8Array)||!bytes.length)throw failure('missing');
 if(bytes.length<57||bytes.length>MAX_BYTES)throw failure('invalid');
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(view.getUint32(0)!==0x89504e47||view.getUint32(4)!==0x0d0a1a0a||
    view.getUint32(8)!==13||view.getUint32(12)!==0x49484452||
    view.getUint32(16)!==256||view.getUint32(20)!==256||bytes[24]!==8||
    ![2,6].includes(bytes[25])||bytes[26]||bytes[27]||bytes[28])throw failure('invalid');
 let at=33,idat=false,end=false;
 while(at+12<=bytes.length){
  const n=view.getUint32(at),kind=view.getUint32(at+4);
  at+=n+12;
  if(at>bytes.length||kind===0x49484452)throw failure('invalid');
  if(kind===0x49444154&&n)idat=true;
  if(kind===0x49454e44){end=n===0;break;}
 }
 if(!idat||!end||at!==bytes.length)throw failure('invalid');
 let tile;
 try{tile=await terrarium(bytes);}catch{throw failure('invalid');}
 if(!tile.metres.every(h=>h>=-12000&&h<=10000))throw failure('invalid');
 return tile;
}

async function cacheOp(work){
 // Failure or a lock in private storage cannot stall a flight.
 let timer;
 try{
  return await Promise.race([Promise.resolve().then(work),new Promise(resolve=>{timer=setTimeout(resolve,900);})]);
 }catch{return undefined;}
 finally{clearTimeout(timer);}
}

function linkedFetch(fetch,signal){
 return async(url,init)=>{
  assertActive(signal);
  const c=new AbortController(),stop=()=>c.abort();
  init.signal.addEventListener('abort',stop,{once:true});
  signal.addEventListener('abort',stop,{once:true});
  try{
   assertActive(init.signal);
   const response=await fetch(url,{...init,signal:c.signal});
   if(!response.ok||response.status===204)return response;
   if(Number(response.headers?.get?.('content-length'))>MAX_BYTES)throw failure('invalid');
   const raw=await response.arrayBuffer();
   assertActive(signal);
   return {ok:true,status:response.status,arrayBuffer:()=>raw};
  }finally{
   signal.removeEventListener('abort',stop);
   init.signal.removeEventListener('abort',stop);
  }
 };
}

async function load(p,{quality,cache,fetch,timeout,onStep},signal){
 const span=2**ZOOM,projection=localProjection(p);
 const [lat,lon]=projection.degrees(0,0);
 // Include neighbours of the outermost bilinear samples. The x keys in
 // the sampler are unwrapped, only HTTP and IndexedDB use canonical x.
 const tiles=covering(lat,lon,radiusFor(p.lat)+20,ZOOM,25);
 if(!tiles.length||tiles.length>16)throw failure('invalid');
 let hits=0,done=0,next=0;
 const decoded=new WeakMap(),data=new Map();
 const loader=createTileLoader({fetch:linkedFetch(fetch,signal),timeout,cache:{
  async get(key){
   assertActive(signal);
   const raw=await cacheOp(()=>cache?.get(key));
   assertActive(signal);
   if(!raw?.length)return;
   try{decoded.set(raw,await decode(raw));}
   catch{return;}
   assertActive(signal);
   hits++;return raw;
  },
  async set(key,bytes){
   assertActive(signal);
   decoded.set(bytes,await decode(bytes));
   assertActive(signal);
   await cacheOp(()=>cache?.set(key,bytes));
  }
 }});
 async function take(){
  while(next<tiles.length){
   assertActive(signal);
   const [x,y]=tiles[next++],bytes=await loader.tile('relief',ZOOM,(x%span+span)%span,y);
   assertActive(signal);
   const tile=decoded.get(bytes);
   if(!tile)throw failure('invalid');
   data.set(x+','+y,tile);
   onStep(++done/tiles.length);
  }
 }
 try{
  await Promise.all(Array.from({length:Math.min(tiles.length,quality+2)},take));
  assertActive(signal);
  const grid=packRelief(p,reliefSampler(data,ZOOM,projection));
  if(!grid)throw failure('invalid');
  return {...grid,source:hits===tiles.length?'cache':hits?'mixed':'network'};
 }finally{
  if(done>hits)void cacheOp(()=>cache?.trim?.());
 }
}

export async function fetchFlightRelief(point,options,signal){
 assertActive(signal);
 const active=new AbortController();
 let stop;
 const cancel=new Promise((_,reject)=>{
  stop=()=>{active.abort();reject(failure('cancelled'));};
  signal.addEventListener('abort',stop,{once:true});
 });
 try{
  return await Promise.race([load(point,options,active.signal),cancel]);
 }finally{
  // Reject obsolete output even if an injected fetch ignores its signal.
  signal.removeEventListener('abort',stop);active.abort();
 }
}
