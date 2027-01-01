// A request only stages data. The helm may publish it atomically at a
// safe point, while no deck, pilot seat or low approach can be moved.
import {beginFlightMap,mapRevision} from '../game/planet-maps.mjs';
import {longitudeRad as wrap} from '../game/solar-geodesy.mjs';
import {openTileCache} from './sources.mjs';
import {MAX_LAT,unpackRelief} from './flight-relief-grid.mjs';
import {fetchFlightRelief} from './flight-relief-source.mjs';

const earth={id:'earth'};
const point=p=>Number.isFinite(p?.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=Math.PI/2;
const denied=reason=>({ok:false,reason});
const describe=entry=>{
 if(!entry)return null;
 const {lat,lon,radiusM}=entry.payload;
 return {lat,lon,radiusM,source:entry.source};
};

export function createFlightRelief({quality=1,onStep,cache,fetch=globalThis.fetch?.bind(globalThis),timeout=7000}={}){
 const owner=beginFlightMap();
 const tier=Number.isFinite(quality)?Math.max(0,Math.min(2,Math.round(quality))):1;
 const wait=Number.isFinite(timeout)?Math.max(50,Math.min(30000,timeout)):7000;
 let active=null,staged=null,job=null,progress=0,reason=null;
 function reset(why=null){
  const before=job;
  job=null;staged=null;progress=0;reason=why;
  if(before){before.remove();before.controller.abort();}
 }
 function cancel(){
  if(!job)return false;
  reset('cancelled');return true;
 }
 function fail(why){
  reset(why);return denied(why);
 }
 async function request(target,{signal}={}){
  reset();
  if(!owner.owns()||signal?.aborted)return fail('cancelled');
  if(!point(target))return fail('coordinates');
  if(Math.abs(target.lat)>MAX_LAT)return fail('polar');
  if(!mapRevision(earth))return fail('atlas');
  const p={lat:target.lat,lon:wrap(target.lon)};
  const abort=()=>{if(job===token)cancel();};
  const token=job={controller:new AbortController(),remove:()=>signal?.removeEventListener('abort',abort)};
  signal?.addEventListener('abort',abort,{once:true});
  const current=()=>job===token&&owner.owns();
  const report=n=>{
   if(!current())return;
   progress=n;
   if(onStep)onStep(n);
  };
  try{
   report(0);
   if(!current())return denied('cancelled');
   let result;
   if(active&&active.payload.lat===p.lat&&active.payload.lon===p.lon){
    result=active;report(1);
   }else{
    if(cache===undefined)cache=openTileCache();
    result=await fetchFlightRelief(p,{quality:tier,onStep:report,fetch,cache,timeout:wait},token.controller.signal);
   }
   if(!current())return denied('cancelled');
   staged=result;
   return {ok:true,...describe(result)};
  }catch(error){
   if(!current())return denied('cancelled');
   return fail(['missing','invalid','cancelled'].includes(error?.reason)?error.reason:'offline');
  }
 }
 function publish(next){
  if(!owner.owns())return false;
  if(next&&!mapRevision(earth)){reason='atlas';return false;}
  if(!owner.set(next?.patch??null))return false;
  active=next;reset();progress=next?1:0;
  return true;
 }
 function apply(){
  return !!staged&&publish(staged);
 }
 function clear(){
  return publish(null);
 }
 function checkpoint(){
  return active&&owner.owns()?{...active.payload}:null;
 }
 function restore(data){
  if(!owner.owns())return false;
  if(data==null)return clear();
  const result=unpackRelief(data);
  if(!result){reset('invalid');return false;}
  return publish({...result,source:'save'});
 }
 function used(p){
  if(!owner.owns()||!active||!point(p))return false;
  const g=active.patch;
  return Math.abs(wrap(p.lon-g.lon)*g.east)<g.radius&&Math.abs((p.lat-g.lat)*g.north)<g.radius;
 }
 function status(){
  const closed=!owner.owns();
  return {pending:!closed&&!!job&&!staged,progress,ready:!closed&&!!staged,
   active:closed?null:describe(active),reason,closed};
 }
 function dispose(){
  reset();active=null;owner.dispose();
 }
 return {request,apply,clear,cancel,checkpoint,restore,used,status,dispose};
}
