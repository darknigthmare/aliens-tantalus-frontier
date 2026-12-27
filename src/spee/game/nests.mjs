// V208 — A nest left alone keeps living: one per colony with an infestation, stepped by the days that pass.
import {createBioEcologySim} from '../core/bio-lifecycle.mjs';

export const NEST_PACE=2,TAKEN_EVERY=4,NEST_CEILING=10;
const stateOf=sim=>{const q=sim.state;return {eggs:q.summary.egg,crawlers:q.summary.facehugger,adults:q.summary.adult,castes:q.emergedCastes};};
// What waits inside for whoever goes: read from the population, never more than a squad can face.
export function nestThreat(n){
 const left=Math.max(1,n.adults),out={drone:Math.min(4,Math.max(3,left)),facehugger:Math.min(5,1+n.crawlers+Math.floor(n.eggs/4))};
 const w=Math.min(4,Math.max(0,left-out.drone));if(w)out.warrior=w;if(left>=8)out.praetorian=1;return out;
}
export const nestStage=n=>n.adults>=8?2:n.adults>=4?1:0;
export function createNests(saved=null){
 const all=new Map();for(const [w,q] of Object.entries(saved??{}))all.set(w,{age:q.age,sim:createBioEcologySim('nest-'+w,['core'],q.bio)});
 return {
  has:w=>all.has(w),
  view(w){const n=all.get(w);if(!n)return null;const v={age:n.age,...stateOf(n.sim)};return {...v,stage:nestStage(v),threat:nestThreat(v)};},
  // One day for every infested world. A world no longer infested loses its nest.
  day(worlds){
   const grown=[];for(const w of [...all.keys()])if(!worlds.includes(w))all.delete(w);
   for(const w of worlds){
    if(!all.has(w)){all.set(w,{age:0,sim:createBioEcologySim('nest-'+w,['core'])});continue;}
    const n=all.get(w),before=nestStage(stateOf(n.sim));n.age++;
    // Somebody else does not come home.
    if(n.age%TAKEN_EVERY===0&&n.sim.state.summary.adult+n.sim.state.summary.host<NEST_CEILING){const cp=n.sim.checkpoint();cp.hive.sites[0].availableHosts++;n.sim=createBioEcologySim('nest-'+w,['core'],cp);}
    if(n.age%NEST_PACE===0)n.sim.stepLifecycle({eggRate:1});
    const after=nestStage(stateOf(n.sim));if(after>before)grown.push({world:w,stage:after});
   }
   return grown;
  },
  // A sortie that failed still cost them something: what was shot stays dead, and fire keeps the queen from laying.
  mauled(w,kills=0){
   const n=all.get(w);if(!n)return 0;const cp=n.sim.checkpoint(),q=cp.hive.sites[0],k=Math.min(q.adult,Math.floor(kills/2));q.adult-=k;
   let left=k;for(const c of ['praetorian','warrior','drone']){const take=Math.min(left,cp.emergedCastes[c]);cp.emergedCastes[c]-=take;left-=take;if(!left)break;}
   n.sim=createBioEcologySim('nest-'+w,['core'],cp);if(kills>=4)n.sim.applyFireSuppression(.8);return k;
  },
  clear(w){return all.delete(w);},
  checkpoint(){return Object.fromEntries([...all].map(([w,n])=>[w,{age:n.age,bio:n.sim.checkpoint()}]));}
 };
}
