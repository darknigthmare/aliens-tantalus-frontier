// A locker contains only mounting instructions. Rounds, kit condition, mastery
// and purchased components always belong to the currently issued weapon.
import {armProfile,normalizeParts,moduleById,MAX_SLOTS} from '../core/armory.mjs';
import {createUscmArsenalLoadout} from '../core/arsenal-1to1.mjs';
import {finishById,isUnlocked} from './wardrobe.mjs';
export const ARM_PRESETS=10;
const valid=n=>Number.isInteger(n)&&n>=1&&n<=ARM_PRESETS;
const label=s=>typeof s==='string'?Array.from(s.replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim()).slice(0,24).join(''):'';
function plan(id,slot,record){
 if(!armProfile(id)||!valid(slot)||!record?.parts||typeof record.parts!=='object'||Array.isArray(record.parts))return null;
 const n=Object.keys(record.parts).length;
 if(n>MAX_SLOTS)return null;
 const parts=normalizeParts(id,record.parts),finish=record.finish;
 if(Object.keys(parts).length!==n||finish!==null&&(typeof finish!=='string'||finishById(finish).id!==finish))return null;
 return {slot,name:label(record.name),parts,finish};
}
export function createArmPresets(raw,{trial=false,weapon,replace,owns,unlocks,blocked}){
 const sets=new Map();
 function keep(id,p){
  if(!sets.has(id))sets.set(id,new Map());
  sets.get(id).set(p.slot,p);
 }
 if(!trial)for(const [id,rows] of Object.entries(raw??{})){
  if(!armProfile(id)||!Array.isArray(rows))continue;
  for(const row of rows.slice(0,ARM_PRESETS)){
   const record=plan(id,row?.slot,row);
   if(record)keep(id,record);
  }
 }
 const list=id=>Array.from(sets.get(id)?.values()??[],p=>({...p,parts:{...p.parts}})).sort((a,b)=>a.slot-b.slot);
 const guard=(id,slot)=>{
  if(!armProfile(id)||!valid(slot)||!trial&&!owns(id))return {ok:false,reason:'unknown'};
  if(!trial&&blocked())return {ok:false,reason:'deployed'};
  return null;
 };
 return Object.freeze({
  list,
  checkpoint:()=>Object.fromEntries(Array.from(sets.keys(),id=>[id,list(id)])),
  save(id,slot,name){
   const why=guard(id,slot);if(why)return why;
   const record=plan(id,slot,{...weapon(id).service(id),name});
   if(!record)return {ok:false,reason:'incompatible'};
   keep(id,record);return {ok:true};
  },
  remove(id,slot){
   const why=guard(id,slot);if(why)return why;
   if(!sets.get(id)?.delete(slot))return {ok:false,reason:'empty'};
   if(!sets.get(id).size)sets.delete(id);
   return {ok:true};
  },
  load(id,slot){
   const why=guard(id,slot);if(why)return why;
   const next=sets.get(id)?.get(slot);if(!next)return {ok:false,reason:'empty'};
   const current=weapon(id),old=current.service(id);
   if(!trial){
    if(next.finish!==null&&!isUnlocked(finishById(next.finish),unlocks()))return {ok:false,reason:'locked'};
    for(const key of Object.values(next.parts)){
     const mod=moduleById(key);
     if(mod.cost&&!old.owned.includes(key))return {ok:false,reason:'missing'};
     if(old.level<mod.level)return {ok:false,reason:'level'};
    }
   }
   // Stage on a separate checkpoint and call the normal installation rules.
   // That also returns any overflow to reserve. Swap feed sizes directly so
   // switching between two larger drums never passes through a smaller one.
   const copy=createUscmArsenalLoadout(current.checkpoint());
   const use=key=>copy.install(id,key,{trial});
   for(const [slot,key] of Object.entries(old.parts)){
    if(key===next.parts[slot]||next.parts[slot]&&moduleById(key).stats?.capacity)continue;
    const r=use(key);if(!r.ok)return r;
   }
   for(const [slot,key] of Object.entries(next.parts)){
    if(old.parts[slot]===key)continue;
    const r=use(key);if(!r.ok)return r;
   }
   if(!copy.paint(id,next.finish))return {ok:false,reason:'unknown'};
   replace(id,copy);
   return {ok:true};
  }
 });
}
