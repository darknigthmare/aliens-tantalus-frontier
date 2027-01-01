// The survey journal travels with both free flight and duty handovers. A visit
// occupies one sparse row, independent of surface-site and atlas eviction.
// Closed work is never evicted to make it repeatable for a second reward.
import {ORBITAL_KINDS} from './orbital-sites.mjs';
export const REPORT_LIMIT=2048;
export const WORK=Object.freeze({
 ...Object.fromEntries(ORBITAL_KINDS.map((k,i)=>[k,1<<i])),
 fuel:32,patch:64,breaker:128,seal:256,recorder:512,tuned:1024,reading1:2048,reading2:4096,reading3:8192,registry:16384
});
const check=q=>{if(!q)throw Error('Invalid orbital records');};
const id=q=>typeof q==='string'&&q.length>0&&q.length<=160;
const here=(a,b)=>a[0]===b.systemId&&a[1]===b.bodyId;
// Historical itineraries must see a signed registry without recalculating
// trajectories or booking additional supplies.
export const signedPort=(book,area)=>!!(book.orbital?.find(q=>here(q,area))?.[2]&WORK.registry);
const mask=Object.values(WORK).reduce((a,b)=>a|b,0);
const supplied=id=>id==='fuel'||id==='patch';
const needs={fuel:'port',patch:'port',registry:'port',breaker:'wreck',seal:'breaker',recorder:'seal',
 tuned:'relay',reading1:'anomaly',reading2:'reading1',reading3:'reading2'};
export function checkOrbitalRecords(rows){
 check(Array.isArray(rows)&&rows.length<=REPORT_LIMIT);
 const keys=new Set();
 for(const a of rows){
  check(Array.isArray(a)&&(a.length===5||a.length===6)&&id(a[0])&&id(a[1]));
  if(a.length===6)check(Number.isSafeInteger(a[5])&&(a[2]&(WORK.fuel|WORK.patch)));
  const key=JSON.stringify(a.slice(0,2));check(!keys.has(key));keys.add(key);
  check(Number.isInteger(a[2])&&a[2]>=0&&a[2]<=mask);
  for(const [k,prior] of Object.entries(needs))if(a[2]&WORK[k])check(a[2]&WORK[prior]);
  check(a[3]===null||Number.isSafeInteger(a[3])&&(a[2]&WORK.rescue));
  check(Number.isSafeInteger(a[4])&&Math.abs(a[4])<=1e9&&(!a[4]||a[3]!==null));
 }
}
export function orbitalRegister(book){
 const records=book.orbital??=[];
 checkOrbitalRecords(records);
 const list=(area,write)=>{
  let a=records.find(q=>here(q,area));
  if(!a&&write){
   if(records.length>=REPORT_LIMIT)return null;
   a=[area.systemId,area.bodyId,0,null,0];records.push(a);
  }
  return a;
 };
 function open(area,supply=()=>null){
  const read=()=>list(area,false);
  // A new shipment replaces any unclaimed stock from the previous visit.
  // Read-only checks never mutate saves. Commit the new serial at first use.
  const renewed=a=>a?.length===6&&(supply()?.cycle??-Infinity)>a[5];
  const known=id=>{
   const a=read();return !!(a?.[2]&WORK[id])&&!(supplied(id)&&renewed(a));
  };
  function mark(id){
   if(!WORK[id]||known(id)||needs[id]&&!known(needs[id]))return false;
   const a=list(area,true);if(!a)return false;
   if(supplied(id)){
    const c=supply();
    if(c){
     if(renewed(a))a[2]&=~(WORK.fuel|WORK.patch);
     a[5]=c.cycle;
    }
   }
   a[2]|=WORK[id];return true;
  }
  function pickup(serial){
   if(!Number.isSafeInteger(serial)||!known('rescue'))return false;
   const a=read();if(a[4]<0||a[3]!==null&&a[3]>=serial)return false;
   a[3]=serial;a[4]=-a[4]-1;return true;
  }
  return {known,mark,pickup,get lastRescue(){return read()?.[3]??null;},
   get pending(){return read()?.[4]<0;},
   get rescued(){const n=read()?.[4]??0;return n<0?-n-1:n;},
   get full(){return !read()&&records.length>=REPORT_LIMIT;},
   deliver(serial,recovered=true){
    const a=read();if(!a||serial!==a[3]||a[4]>=0)return false;
    a[4]=-a[4]-(recovered?0:1);return true;
   },
   get discoveries(){return ORBITAL_KINDS.filter(known).length;},
   get samples(){return known('reading3')?3:known('reading2')?2:known('reading1')?1:0;},
   done(id){
    if(id==='port')return known('fuel')&&known('patch');
    return known(({wreck:'recorder',relay:'tuned',anomaly:'reading3'})[id]);
   }
  };
 }
 return {open,get size(){return records.length;}};
}
