// Only small references are kept for most encounters. The rich system LRU
// and terrain caches live outside the save and are rebuilt lazily on demand.
import {measureSurface} from './flight-corridor.mjs';

export const SURVEY_LIMITS=Object.freeze({recent:8,log:64,seen:256,sites:32});
const copy=structuredClone;
const check=ok=>{if(!ok)throw Error('Invalid survey journal');};
const id=x=>typeof x==='string'&&x.length>0&&x.length<=160;
const here=(q,p)=>q.systemId===p.systemId&&q.bodyId===p.bodyId;
const location=q=>id(q?.systemId)&&id(q?.bodyId);
const valid=p=>Number.isFinite(p?.lat)&&Math.abs(p.lat)<=Math.PI*.5&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=Math.PI+1e-8;
export function createSurveyLog(saved=null){
 if(saved)check(saved.version===1);
 const book=saved?copy(saved):{version:1,recent:[],log:[],seen:[],sites:[]};
 for(const [k,n] of Object.entries(SURVEY_LIMITS))check(Array.isArray(book[k])&&book[k].length<=n);
 check(book.seen.every(id)&&book.recent.every(location));
 check(book.log.every(q=>location(q)&&Number.isFinite(q.stamp)&&valid(q)&&id(q.event)&&typeof q.note==='string'&&q.note.length<=96));
 check(book.sites.every(q=>location(q)&&q.data?.journal&&valid(q.data.origin)&&q.data.bodyId===q.bodyId&&Number.isFinite(q.stamp)));
 function push(key,x,matches){
  const a=book[key],i=matches?a.findIndex(matches):-1;
  if(i>=0)a.splice(i,1);
  a.unshift(x);
  if(a.length>SURVEY_LIMITS[key])a.pop();
 }
 function record(p,event,point,note=''){
  const {systemId,bodyId,stamp}=p,{lat,lon}=point;
  const entry={systemId,bodyId,stamp,event,lat,lon,note:String(note).replace(/[\x00-\x1f]/g,' ').slice(0,96).trim()};
  check(location(entry)&&valid(entry)&&id(entry.event)&&Number.isFinite(stamp));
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
 return {book,visit,sight,record,depart,find,history,checkpoint:()=>copy(book)};
}
