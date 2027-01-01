// V175 · the director knows pressure, never an address. Each observer keeps its own evidence.
import {tensionStep} from '../core/xeno-ai.mjs';

export const separation=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const tallyKeys=['spared','truce','crossfire','uppLoss','reprieves'];
const learning=['turret','flare','weld','fire'];
const invalid=()=>{throw Error('Invalid field adaptation memory');};
const check=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi?n:invalid();
const whole=(v,max=100000)=>Number.isInteger(v)?check(v,0,max):invalid();
const flag=b=>typeof b==='boolean'?b:invalid();
const modes=new Set(['patrol','stalk_vent','flee_fire','flee_vent','flank_cover','cautious_circle','reroute_vent',
 'ambush','ambush_strike','hunt_source','search_bypass','investigate','search','retreat_regroup','flank','engage','pack_rush']);
const round=x=>Math.round(x*1000)/1000;

export function createContactMemory({mission,enemies,site,now},saved){
 // Range dummies can change their material and species between shots. They do not form a saved garrison.
 const keep=!mission.archiveIsolated&&!mission.avp&&!site.lanes&&!mission.course&&(mission.kind!=='training'||mission.id==='patrol-surface');
 const count=Object.values(mission.threat).reduce((a,b)=>a+b,0);
 const state={tension:0,rest:0,quiet:0};
 for(const k of tallyKeys)state[k]=0;
 const prior=new Map();
 if(saved!==undefined){
  if(!saved||!keep||saved.version!==1||!Array.isArray(saved.samples)||saved.samples.length>96)invalid();
  for(const k of tallyKeys)state[k]=whole(saved[k]);
  state.tension=check(saved.tension,0,1);
  state.rest=check(saved.rest,0,20);
  state.quiet=check(saved.quiet,0,30);
  for(const q of saved.samples){
   if(!q||!/^a\d{1,3}$|^obj\d{1,3}:\w{1,20}:\d{1,2}$/.test(q.slot)||prior.has(q.slot)||typeof q.kind!=='string')invalid();
   if(q.slot.startsWith('a')&&Number(q.slot.slice(1))>=count)invalid();
   check(q.hp,0,100000);flag(q.awake);flag(q.known);
   if(q.shell!==undefined)check(q.shell,0,100000);
   if(q.roars!==undefined)whole(q.roars,2);
   if(q.anchored!==undefined){if(!site.broodRoom||q.kind!=='queen')invalid();flag(q.anchored);}
   if(q.learn){
    if(!modes.has(q.mode)||!Array.isArray(q.edges)||q.edges.length>16||q.edges.some(s=>typeof s!=='string'||!s.length||s.length>80))invalid();
    for(const k of learning)whole(q.learn[k],255);
    check(q.exposure,0,2);check(q.cooldown,0,6);check(q.vent,0,90);check(q.fled,0,1000);
   }else{
    check(q.morale,0,1);flag(q.surrendered);whole(q.thrown,1);
    if(q.granted!==undefined&&flag(q.granted)&&!q.surrendered)invalid();
   }
   if(q.memory){
    if(!Array.isArray(q.memory)||q.memory.length!==3)invalid();
    check(q.memory[0],site.bounds.minX-3,site.bounds.maxX+3);
    check(q.memory[1],0,15);
    check(q.memory[2],site.bounds.minZ-3,site.bounds.maxZ+3);
   }
   prior.set(q.slot,q);
  }
 }
 function advance(dt,danger,shot){
  const spike=shot||danger>.7;
  state.quiet=spike?0:Math.min(30,state.quiet+dt);
  state.rest=Math.max(0,state.rest-dt);
  state.tension=tensionStep(state.tension,dt,{encounter:spike&&!state.rest,safe:state.rest>0||state.quiet>3.5});
  if(state.tension>=.96&&state.rest===0&&enemies.some(e=>e.stalker&&e.hp>0)){
   state.rest=8.5;state.reprieves++;
  }
 }
 // The old integer 'cleared' cannot tell which caste was lost in a mixed room.
 // Keep it as a migration path when an older checkpoint or a scenario overrides the head count.
 function population(list,cleared){
  const survivors=list.map((kind,i)=>({kind,i}));
  const known=survivors.filter(q=>prior.has('a'+q.i));
  return known.length===list.length-cleared?known:survivors.slice(cleared);
 }
 function restore(e,slot){
  if(!keep||!slot)return;
  e.slot=slot;
  const q=prior.get(slot);
  if(!q)return;
  if(e.kind!==q.kind||Boolean(q.learn)!==Boolean(e.ai.adaptation))invalid();
  e.hp=Math.min(e.max,q.hp);
  if(q.shell!==undefined){if(e.shellMax===undefined||q.shell>e.shellMax)invalid();e.shell=q.shell;}
  if(q.roars!==undefined){if(e.roars===undefined)invalid();e.roars=q.roars;}
  if(q.anchored!==undefined){if(e.anchored===undefined)invalid();e.anchored=q.anchored;}
  if(!e.hp){e.gone=true;e.hidden=true;e.diedAt=now()-60;return;}
  e.awake=q.awake;e.known=q.known;
  if(q.learn){
   const adaptation=Object.fromEntries(learning.map(k=>[k,q.learn[k]]));
   const memory=q.memory?[q.memory[0],0,q.memory[2]]:null;
   e.ai={...e.ai,mode:q.mode,adaptation,avoidedEdges:[...q.edges],memory,age:q.memory?.[1]??0,
    fireExposure:q.exposure,ambushCooldown:q.cooldown};
   e.fled=q.fled;
   if(e.stalker){e.vent=q.vent;e.hidden=q.vent>0;}
  }else{
   e.surrendered=q.surrendered;e.granted=q.granted??false;e.thrown=q.thrown;
   e.ai={...e.ai,hp:e.hp,morale:q.morale,mode:e.surrendered?'retreat_surrender':'patrol'};
   if(e.surrendered)e.awake=false;
   if(q.memory)e.memory={x:q.memory[0],z:q.memory[2],until:now()+14-q.memory[1]};
  }
 }
 function sample(e){
  const a=e.ai,b={slot:e.slot,kind:e.kind,hp:e.hp,awake:!!e.awake,known:!!e.known};
  if(e.shell!==undefined)b.shell=e.shell;
  if(e.roars!==undefined)b.roars=e.roars;
  if(e.anchored!==undefined)b.anchored=e.anchored;
  if(a.adaptation){
   const learn=Object.fromEntries(learning.map(k=>[k,Math.min(255,a.adaptation[k])]));
   return {...b,learn,mode:a.mode,edges:a.avoidedEdges.slice(-16),exposure:a.fireExposure,cooldown:a.ambushCooldown,
    vent:e.stalker&&e.hidden?round(Math.max(.01,e.vent)):0,fled:e.fled,
    ...(a.memory&&a.age<=14?{memory:[a.memory[0],round(a.age),a.memory[2]]}:{})};
  }
  return {...b,morale:a.morale,surrendered:!!e.surrendered,granted:!!e.granted,thrown:e.thrown??0,
   ...(e.memory?.until>now()?{memory:[e.memory.x,round(Math.max(0,14+now()-e.memory.until)),e.memory.z]}:{})};
 }
 // A guard slot stays vacant even after its body is removed. Never bring a defeated wave back on the next save.
 function remove(e,index){
  if(e.slot&&e.tag==='obj'+index&&e.hp<=0)prior.set(e.slot,sample(e));
 }
 // No saved targets, attacks, hot projectiles or pointers to world actors. Reacquire on the next sensor sweep.
 function checkpoint(index){
  if(!keep)return {};
  const samples=enemies.filter(e=>e.slot&&(e.slot.startsWith('a')?e.hp>0:e.tag==='obj'+index)).map(sample);
  for(const [slot,q] of prior)if(slot.startsWith('obj'+index+':')&&q.hp===0&&!samples.some(s=>s.slot===slot))samples.push(q);
  samples.sort((a,b)=>a.slot<b.slot?-1:a.slot>b.slot?1:0);
  if(!samples.length&&!tallyKeys.some(k=>state[k]))return {};
  return {adaptationMemory:{version:1,...state,samples}};
 }
 function report(){
  return !keep||!tallyKeys.some(k=>state[k])?{}:{encounters:Object.fromEntries(tallyKeys.map(k=>[k,state[k]]))};
 }
 return {state,advance,population,restore,remove,checkpoint,report};
}
