// A C-02 practice card enters through rangeOptions with a copy of the bench.
// No career mission can select one of these occupants or resume the chamber.
import {indoorSite} from './site.mjs';
import {DRILL_SHEETS,ENCOUNTER_PROFILES} from './encounter-profiles.mjs';

export const ENCOUNTER_ID='training-contact';
export function encounterMission(base,s){
 return {...base,id:ENCOUNTER_ID,encounter:s.id,solo:true,fr:'C-02 · '+s.fr,en:'C-02 · '+s.en,
  briefFr:s.hintFr,briefEn:s.hintEn,env:'station',threat:{},reward:0,
  objectives:[{id:'response',stage:'response',type:'clear',fr:s.fr,en:s.en,count:s.kinds.length,enemy:s.kinds[0]}]};
}

export function createEncounterDrill(m,seed,resume){
 if(m.id!==ENCOUNTER_ID)return null;
 const spec=Object.hasOwn(DRILL_SHEETS,m.encounter)?DRILL_SHEETS[m.encounter]:null;
 if(!spec||m.kind!=='training'||m.avp||m.archiveIsolated||m.dispatch||resume||Object.keys(m.threat).length||
   m.objectives.length!==1||m.objectives[0].id!=='response')throw Error('Invalid simulator chamber');
 const rooms=[],links=[],id=(x,z)=>'chamber'+x+'_'+z;
 for(let z=0;z<4;z++)for(let x=-1;x<=1;x++){
  const side=Math.abs(x)===1;
  rooms.push({id:id(x,z),gx:x,gz:z,kind:!side?'hangar':z===1?'storage':'workshop',
   props:side?['crate',null,'locker','crate']:z===0?['rack','crate',null,'locker']:z%2?[null,'crate','crate']:['crate',null,'locker'],
   bare:true,vent:side});
  if(x>-1)links.push({a:id(x-1,z),b:id(x,z),wide:z===1||z===2,gap:z===1||z===2?7.2:2.5});
  if(z>0)links.push({a:id(x,z-1),b:id(x,z),wide:!side||z!==2,gap:side&&z===2?2.45:9});
 }
 const site=indoorSite({id:m.id,env:'station',rooms,links,start:id(0,0),height:5.1,seed});
 site.seed=seed;site.lamps.forEach(q=>q.flicker=false);site.zeroG=site.airless=site.underwater=false;
 site.points=[{x:0,z:13,room:id(0,1)}];site.exit={x:0,z:-2.7};
 site.spots=rooms.slice(3).map(({x,z,id},depth)=>({x,z,room:id,depth:depth+1}));
 const team=[];
 const profile=ENCOUNTER_PROFILES[spec.id],d=profile?.ranged?17:
  profile?.spec.ability==='wait'||spec.id==='facehugger'?7:spec.id==='queen'||spec.id==='tower'?16:12;
 function populate(spawn,floor){
  for(const [i,kind] of spec.kinds.entries()){
   const x=i===0?0:i===1?-2.8:2.9,z=i===0?d:i===1?d+1.6:d+3.1;
   const e=spawn(kind,x,z,{tag:'obj0'});
   Object.assign(e,{x,y:floor(x,z),z,yaw:Math.PI,awake:true,think:0,cool:1.04+i*.2});
   if(e.spec?.ability==='wait')e.cool=0;
   if(e.spec?.reserve)e.stock=e.spec.reserve;
   team.push(e);
  }
 }
 function read(clock,stats,player){
  const done=team.filter(e=>e.hp<=0||e.surrendered).length,goal=spec.kinds.length;
  // Count every reaction for the review, cap repeatable bonuses per opponent.
  const bonus=Math.min(goal*65,stats.stopped*20+stats.interrupted*15+stats.avoided*12);
  const score=Math.round(done*100+stats.broken*40+bonus+(done===goal?Math.max(0,player.health):0));
  return {id:'contact-'+spec.id,encounter:true,spec,score,done,goal,clock,seconds:null,
   timeBonus:0,errors:0,strikes:0,marks:[],...stats};
 }
 return {site,populate,team,read,profiles:ENCOUNTER_PROFILES};
}

export function practiceMachine(id,p){
 return {id,archetype:'simulated_machine',faction:'exercise',hp:p.hp,maxHp:p.hp,ballisticArmor:p.spec.plate,
  speed:p.speed,immuneGas:true,empVulnerable:true,mode:'patrol',empStunSec:0,morale:1,inCover:false};
}
