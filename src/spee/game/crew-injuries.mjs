// Six regions, with one wound ledger per Marine. HP remains the body's real
// mission HP. The pure vitals reducers here only advance regional severity.
import {createVitals,injure,treat,mobility} from '../core/vitals.mjs';
import {LOW,zoneOfHit} from './survival.mjs';
export const REGIONS=Object.freeze(Object.keys(createVitals().wounds));
export const hasInjury=w=>!!w&&REGIONS.some(k=>w[k]>0);
export const worstInjury=w=>hasInjury(w)?REGIONS.reduce((a,b)=>w[b]>w[a]?b:a):null;
export function readWounds(w){
 if(w===undefined)return createVitals().wounds;
 if(!w||typeof w!=='object'||Array.isArray(w)||Object.keys(w).length!==6||
   REGIONS.some(k=>!Object.hasOwn(w,k)||!Number.isFinite(w[k])||w[k]<0||w[k]>100))
  throw Error('Invalid squad wounds');
 return {...w};
}
export function localInjury(m,amount,from){
 if(!m.wounds||amount<.5)return;
 // Don't advance the encounter's combat RNG to choose animations or wounds.
 const side=from?(from.z-m.z)*Math.sin(m.yaw)-(from.x-m.x)*Math.cos(m.yaw):0;
 const index=++m.impactCount;
 const u=(index*.61803398875+m.id.charCodeAt(0)*.417+m.id.length*.23)%1;
 const zone=zoneOfHit(u,{low:LOW.includes(from?.kind)||from?.pool,side:Math.abs(side)>.35?Math.sign(side):0});
 const key=zone.replace(/_(.)/g,(_,s)=>s.toUpperCase());
 m.wounds=injure({health:100,wounds:m.wounds},key,Math.min(m.hp,amount)*.65).wounds;
}
export function treatInjury(m,amount){
 const zone=worstInjury(m.wounds);if(!zone)return;
 m.wounds=treat({health:100,wounds:m.wounds},zone,amount).wounds;
}
// Natural recovery advances once per ship day, including time spent in transit.
export function recoverInjuries(condition,rate=4){
 if(!condition?.wounds)return;
 let v={health:100,wounds:condition.wounds};
 for(const k of REGIONS)if(v.wounds[k])v=treat(v,k,rate);
 if(hasInjury(v.wounds))condition.wounds=v.wounds;
 else delete condition.wounds;
}
export const strideOf=w=>w?Math.max(.5,mobility({health:100,wounds:w,stamina:100,fatigue:0})*(1-w.torso/450)):1;
export const gripOf=w=>w?Math.max(.62,1-(w.leftArm+w.rightArm)/290):1;
export const aimOf=w=>w?Math.max(.54,gripOf(w)*(1-w.head/240)):1;
export const shockOf=w=>w?1+(w.head+w.torso)/300:1;
