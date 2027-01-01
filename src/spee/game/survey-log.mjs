// Only small references are kept for most encounters. The rich system LRU
// and terrain caches live outside the save and are rebuilt lazily on demand.
import {measureSurface} from './flight-corridor.mjs';
import {checkOrbitalRecords} from './orbital-ledger.mjs';
export const SURVEY_LIMITS=Object.freeze({recent:8,log:64,seen:256,sites:32,posts:4096});
const findings=new Set(['survey','extract','build','restore']);
const tally=()=>({surveys:0,extractions:0,structures:0});
export function geologyTotals(ledger=tally(),visit=tally()){
 const result=tally();
 for(const k of Object.keys(result)){
  for(const row of [ledger,visit])check(Number.isSafeInteger(row?.[k])&&row[k]>=0);
  result[k]=ledger[k]+visit[k];check(Number.isSafeInteger(result[k]));
 }
 return result;
}
const TASKS=new Set(['recover','seal','evacuate','defend']);
const PHASES=new Set(['started','success','failed','withdrawn']);
const copy=structuredClone;
const postResult=m=>m&&TASKS.has(m.task)&&PHASES.has(m.action)&&Number.isSafeInteger(m.serial)&&m.serial>0&&
 Number.isInteger(m.danger)&&m.danger>=1&&m.danger<=3&&Number.isFinite(m.elapsed)&&m.elapsed>=0&&id(m.id);
const counts=()=>({success:0,failed:0,withdrawn:0});
// A settlement may be approached from multiple landing clearings. Retain
// its final, small work orders when the heavy terrain/site entry expires.
function closedTasks(q){return (q.data.facilities?.records??[]).flatMap(r=>r.operations??[]);}
function compact(q,outcome){
 return [q.systemId,q.bodyId,outcome.id,outcome.task,outcome.action];
}
function keyFor(row){return JSON.stringify(row.slice(0,4));}
function addResult(totals,op){
 if(op?.action!=='started'&&PHASES.has(op?.action))totals[op.action]++;
}
// Results survive evacuation of the site from the small journal cache.
export function operationTotals(previous=counts(),operations=[]){
 const out=counts();
 for(const k of Object.keys(out)){
  check(Number.isSafeInteger(previous?.[k])&&previous[k]>=0);
  out[k]=previous[k];
 }
 for(const op of operations)addResult(out,op);
 return out;
}
const check=ok=>{if(!ok)throw Error('Invalid survey journal');};
const id=x=>typeof x==='string'&&x.length>0&&x.length<=160;
const here=(q,p)=>q.systemId===p.systemId&&q.bodyId===p.bodyId;
const location=q=>id(q?.systemId)&&id(q?.bodyId);
const valid=p=>Number.isFinite(p?.lat)&&Math.abs(p.lat)<=Math.PI*.5&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=Math.PI+1e-8;
export function createSurveyLog(saved=null){
 if(saved)check(saved.version===1);
 const book=saved?copy(saved):{version:1,recent:[],log:[],seen:[],sites:[]};
 if(book.orbital!==undefined)checkOrbitalRecords(book.orbital);
 const migrate=book.posts===undefined;
 book.posts??=[];
 for(const [k,n] of Object.entries(SURVEY_LIMITS))check(Array.isArray(book[k])&&book[k].length<=n);
 check(book.seen.every(id)&&book.recent.every(location));
 check(book.log.every(q=>location(q)&&Number.isFinite(q.stamp)&&valid(q)&&id(q.event)&&typeof q.note==='string'&&q.note.length<=96&&(q.event!=='postMission'||postResult(q.post))));
 check(book.sites.every(q=>location(q)&&q.data?.journal&&valid(q.data.origin)&&q.data.bodyId===q.bodyId&&Number.isFinite(q.stamp)));
 for(const q of book.log){
  if(q.contact!==undefined)check(q.event==='orbital'&&id(q.contact?.id)&&id(q.contact.code)&&id(q.contact.action));
  if(q.landing!==undefined)check(valid(q.landing)&&Number.isFinite(q.landing.yaw));
  if(q.geology!==undefined){
   const a=q.geology;
   check(q.event==='geology'&&findings.has(a?.action)&&id(a.id)&&[a.fr,a.en].every(t=>!t||id(t)));
  }
 }
 const archived=new Set();
 for(const a of book.posts){
  check(Array.isArray(a)&&a.length===5&&a.slice(0,3).every(id)&&TASKS.has(a[3])&&a[4]!=='started'&&PHASES.has(a[4]));
  const k=keyFor(a);check(!archived.has(k));archived.add(k);
 }
 function remember(q){
  for(const a of closedTasks(q)){
   const row=compact(q,a),key=keyFor(row);
   if(archived.has(key))continue;
   check(id(a.id)&&TASKS.has(a.task)&&a.action!=='started'&&PHASES.has(a.action));
   archived.add(key);book.posts.push(row);
   if(book.posts.length>SURVEY_LIMITS.posts)archived.delete(keyFor(book.posts.shift()));
  }
 }
 if(migrate)for(const q of book.sites.slice().reverse())remember(q);
 function postHistory(p){
  const known=new Map();
  for(const q of book.sites){
   if(here(q,p))for(const a of closedTasks(q))known.set(keyFor(compact(q,a)),copy(a));
  }
  for(const row of book.posts){
   if(row[0]!==p.systemId||row[1]!==p.bodyId)continue;
   const k=keyFor(row);
   if(!known.has(k))known.set(k,{id:row[2],task:row[3],action:row[4]});
  }
  return [...known.values()];
 }
 function push(key,x,matches){
  const a=book[key],i=matches?a.findIndex(matches):-1;
  if(i>=0)a.splice(i,1);
  a.unshift(x);
  if(a.length>SURVEY_LIMITS[key])a.pop();
 }
 function geology(p,e,landing){
  const {action,id:key}=e;
  check(findings.has(action)&&id(key));
  const q=record(p,'geology',e,'',landing);
  q.geology={action,id:key};
  for(const lang of ['fr','en'])if(e[lang])q.geology[lang]=String(e[lang]).slice(0,120);
  return q;
 }
 function operation(p,e,landing){
  const {id,task,action,danger,serial,elapsed=0}=e;
  const post={id,task,action,danger,serial,elapsed};
  for(const key of ['fr','en','reason'])if(e[key])post[key]=String(e[key]).slice(0,96);
  check(postResult(post));
  const entry=record(p,'postMission',e,'',landing);
  entry.post=post;
  return entry;
 }
 function record(p,event,point,note='',landing=null){
  const {systemId,bodyId,stamp}=p,{lat,lon}=point;
  const entry={systemId,bodyId,stamp,event,lat,lon,note:String(note).replace(/[\x00-\x1f]/g,' ').slice(0,96).trim()};
  check(location(entry)&&valid(entry)&&id(entry.event)&&Number.isFinite(stamp));
  if(landing){
   check(valid(landing)&&Number.isFinite(landing.yaw));
   entry.landing={lat:landing.lat,lon:landing.lon,yaw:landing.yaw};
  }
  push('log',entry);
  return entry;
 }
 function sight(systemId){check(id(systemId));push('seen',systemId,q=>q===systemId);}
 function visit(p,point){
  sight(p.systemId);record(p,'orbit',point);
  push('recent',{systemId:p.systemId,bodyId:p.bodyId},q=>q.systemId===p.systemId);
 }
 function depart(p,data){
  const q={systemId:p.systemId,bodyId:p.bodyId,stamp:p.stamp,data};
  check(data.journal&&data.bodyId===p.bodyId);
  remember(q);
  push('sites',q,r=>here(q,r)&&r.data.siteId===data.siteId);
 }
 function find(p,body,point){
  const row=book.sites.find(q=>here(p,q)&&measureSurface(body,q.data.origin,point).distanceM<.35);
  return row?copy(row.data):null;
 }
 function history(p){
  return book.sites.filter(q=>here(q,p)).map(({data,stamp})=>({...data.origin,stamp,id:data.siteId,
    specimens:data.survey.samples.filter(q=>q.place==='ship').length,beacons:data.survey.beacons.length}));
 }
 return {book,visit,sight,record,operation,geology,depart,find,history,postHistory,checkpoint:()=>copy(book)};
}
