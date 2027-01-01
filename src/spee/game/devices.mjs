// V202 — Things the hand works: wall switches, hand cranks, consoles, breakers, valves, levers and the lift panel. Pure rules, shared
// by the simulation, the walk aboard and the drawing. A door that needs a switch stays shut, and solid, until somebody works it.
import {rng} from './site.mjs';
import {hasPressure} from './bulkheads.mjs';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const DOOR_MODES=Object.freeze(['auto','panel','crank']),PANEL_REACH=2.6,DOOR_HOLD=6,CRANK_SECONDS=1.8,CHOICE_SECONDS=1.1;
export const DEVICE_KINDS=Object.freeze(['terminal','breaker','wheel','keypad','case','probe','seam','lever']);
const ORGANIC=['hive','ruin'],SEALED=['quarantine','eva','reactor','armory'];
// Remembered places keep the doors they were given; living walls have no switch.
export function setDoorModes(site,mission=null){
 const plain=mission&&(mission.archiveIsolated||mission.kind==='homage'||mission.kind==='archive'||mission.homageSite||mission.archiveNoWeld),r=rng('doors'+site.id),dead=mission&&(mission.hazard==='emp_storm'||/emp_outage/.test(mission.id));
 for(const d of site.doors){const k=r();d.held=0;d.crank=0;d.jacked=false;
  d.mode=plain||ORGANIC.includes(site.env)?'auto':!mission?[d.a,d.b].some(q=>SEALED.includes(q))?'panel':'auto':dead?k<.6?'crank':'auto':k<.5?'panel':k<.64?'crank':'auto';}
 return site;
}
// One box on each face of the wall, on the right hand of whoever stands before the door.
export function panelsOf(d){
 const w=d.width??2.4,o=d.pad?w/2+.17:w/2+.42,depth=d.pad?.39:.21;
 const stations=[];
 for(const s of [-1,1])for(const hand of d.pad?[1,-1]:[1]){
  const p=d.axis==='x'?{x:d.x+s*depth,z:d.z-o*s*hand,yaw:s*Math.PI/2}:{x:d.x+o*s*hand,z:d.z+s*depth,yaw:s>0?0:Math.PI};
  stations.push({...p,y:1.3,side:s,hand});
 }
 return stations;
}
export const doorShut=d=>d.mode!==undefined&&d.mode!=='auto'&&d.open<.7;
const facing=(p,q)=>Math.abs(wrap(Math.atan2(q.x-p.x,q.z-p.z)-p.yaw));
export function aimedPanel(doors,p){
 let best=null,ba=.5;for(const d of doors){if(d.mode==='auto'||!d.mode||d.welded||d.jacked)continue;const side=Math.sign(d.axis==='x'?p.x-d.x:p.z-d.z)||1;for(const q of panelsOf(d)){if(q.side!==side)continue;
  if(Math.hypot(q.x-p.x,q.z-p.z)>PANEL_REACH)continue;const a=facing(p,q);if(a<ba){ba=a;best={door:d,panel:q};}}}return best;
}
export function workPanel(hit,{pressed=false,held=false,dt=0,pace=1}={}){
 const d=hit.door;if(d.welded||d.sealed||hasPressure(d))return null;
 if(d.mode==='panel'){if(!pressed)return null;
  if(d.pad&&!(d.held>0&&d.open>.5))return 'keypad';
  if(d.motion)d.motion.jammed=false;
  d.held=d.held>0&&d.open>.5?0:DOOR_HOLD;return 'pressed';}
 if(!held){d.crank=Math.max(0,d.crank-dt*.6);return null;}d.crank=Math.min(1,d.crank+dt*pace/CRANK_SECONDS);if(d.crank<1)return 'turning';d.jacked=true;return 'jacked';
}
// Whoever walks into the leaves opens them for himself; the player has to use the hand.
export function doorWanted(d,player,others,dt){
 d.held=Math.max(0,(d.held??0)-dt);if(d.welded||d.welding||d.sealed||hasPressure(d))return false;if(d.pad)return d.held>0||d.open>.3&&Math.hypot(d.x-player.x,d.z-player.z)<.95;const at=(o,k)=>Math.hypot(d.x-o.x,d.z-o.z)<k;if(d.mode==='auto'||!d.mode)return null;
 return d.jacked||d.held>0||d.open>.3&&at(player,.95)||others.some(o=>at(o,1.4));
}
// What stands at an objective.
export function deviceKind(o){
 if(o.type==='choice')return 'lever';if(o.type==='take')return 'case';if(o.type==='scan')return 'probe';if(o.type==='weld')return 'seam';if(o.type!=='use')return null;const s=o.stage??o.id;
 return /power|bus|rewire|gravity|circuit|crisis|m577|sabotage|drill/.test(s)?'breaker':/pressure|life_support|suit|flood|anchor|excavate|tether|lead|sprinkler/.test(s)?'wheel':/^board|airlock|vault|shelter|dock|bulkhead|derelict/.test(s)?'keypad':'terminal';
}
export function placeDevices(site,mission){
 if(mission.id==='homage-hadley'){const index=mission.objectives.findIndex(o=>o.stage==='hh_barricade'),door=site.doors.find(d=>d.id===site.points[index]?.doorId);if(!door)throw Error('Missing Hadley barricade door');return [{index,kind:'seam',doorId:door.id,x:door.x,z:door.z+.13,yaw:0}];}
 if(['homage-hadley-rpg','homage-hadley-sentries-rpg'].includes(mission.id)){
  const list=[],weld=mission.objectives.findIndex(o=>o.stage==='hh_barricade');
  if(weld>=0){const d=site.doors.find(d=>d.id===site.points[weld]?.doorId);if(!d)throw Error('Missing RPG barricade door');const cross=d.axis==='x';list.push({index:weld,kind:'seam',doorId:d.id,x:d.x+(cross?.13:0),z:d.z+(cross?0:.13),yaw:cross?Math.PI/2:0});}
  const index=mission.objectives.findIndex(o=>o.stage==='hh_sentry_relay'),p=site.points[index];
  if(p){const room=site.roomAt?.(p.x,p.z)??site.rooms.find(q=>q.id===p.room),to=room??site.spawn,yaw=Math.round(Math.atan2(to.x-p.x,to.z-p.z)/(Math.PI/2))*Math.PI/2;list.push({index,kind:'breaker',x:p.x,z:p.z,yaw});}
  return list;
 }
 if(mission.archiveIsolated||mission.kind==='homage'||mission.kind==='archive'||mission.homageSite)return [];
 const list=[],hit=(x,z)=>site.boxes.some(b=>b.min[1]<1.2&&x>b.min[0]-.34&&x<b.max[0]+.34&&z>b.min[2]-.34&&z<b.max[2]+.34);
 mission.objectives.forEach((o,index)=>{const kind=deviceKind(o),p=site.points[index];if(!kind||!p)return;
  const rm=site.rooms.find(q=>q.id===p.room),to=rm&&Math.hypot(rm.x-p.x,rm.z-p.z)>.3?rm:site.spawn,a=Math.round(Math.atan2(to.x-p.x,to.z-p.z)/(Math.PI/2))*Math.PI/2;
  if(kind!=='lever'){list.push({index,kind,x:p.x,z:p.z,yaw:a});return;}
  const n=o.options.length,row=yaw=>o.options.map(([value,fr,en],i)=>{const k=(i-(n-1)/2)*(n>2?1.05:1.2);return {index,kind,value,fr,en,x:p.x+Math.cos(yaw)*k,z:p.z-Math.sin(yaw)*k,yaw};}),flat=row(a),turned=row(a+Math.PI/2);
  list.push(...(flat.some(q=>hit(q.x,q.z))&&!turned.some(q=>hit(q.x,q.z))?turned:flat));});
 if(mission.zeroG&&mission.kind!=='training'){const g=wallSpot(site,list,hit);if(g)list.push({index:'gravity',kind:'breaker',gravity:true,...g});}
 if(hasGrid(site,mission)){const g=wallSpot(site,list,hit);if(g)GRID_CIRCUITS.forEach((circuit,i)=>{const k=(i-1.5)*.26;list.push({index:'grid',kind:'switch',value:circuit,circuit,first:!i,x:g.x+Math.cos(g.yaw)*k,z:g.z-Math.sin(g.yaw)*k,yaw:g.yaw});});}
 return list;
}
// V206 — A wreck keeps one breaker for its deck plates: against a wall, out of the way, facing open floor.
export const GRAVITY_SECONDS=1.6;
// V207 — A built place keeps one distribution board: four circuits, current for two.
export const GRID_CIRCUITS=Object.freeze(['lights','cameras','door_locks','air_purification']),GRID_BUDGET=2,FORCE_SECONDS=4;
export const hasGrid=(site,mission)=>Boolean(site.indoor&&!site.airless&&!site.underwater&&!mission.zeroG&&!ORGANIC.includes(site.env)&&mission.kind!=='training'&&site.rooms.length>3);
function wallSpot(site,list,hit){
 const used=site.points.filter(Boolean),far=(x,z,k,o)=>o.every(q=>Math.hypot(q.x-x,q.z-z)>k);
 for(const rm of [...site.rooms].sort((a,b)=>Math.hypot(a.x-site.spawn.x,a.z-site.spawn.z)-Math.hypot(b.x-site.spawn.x,b.z-site.spawn.z)).slice(1))for(const w of [4.1,3.6,3.1])for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2])for(const s of [2.6,-2.6,1.8,-1.8]){
  const sx=Math.sin(a),cz=Math.cos(a),x=rm.x-sx*w+cz*s,z=rm.z-cz*w-sx*s;if(hit(x,z)||[.7,1.2,1.7].some(k=>hit(x+sx*k,z+cz*k))||!far(x,z,2.2,site.doors)||!far(x,z,2.6,[...used,...list,site.spawn,site.exit]))continue;
  return {x,z,yaw:a};}
 return null;
}
export const deviceBoxes=(list,x,z)=>list.filter(q=>!(q.kind==='seam'&&q.doorId)&&Math.abs(q.x-x)<2&&Math.abs(q.z-z)<2).map(q=>({min:[q.x-.24,-20,q.z-.24],max:[q.x+.24,30,q.z+.24]}));
export function aimedDevice(list,index,p){
 let best=null,ba=1;for(const q of list){if(q.index!==index)continue;if(q.doorId&&(p.x-q.x)*Math.sin(q.yaw)+(p.z-q.z)*Math.cos(q.yaw)<.2)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>(q.kind==='lever'?2.6:2.3))continue;const a=facing(p,q);if(a<(q.kind==='lever'?.5:.95)&&a<ba){ba=a;best=q;}}return best;
}
// The lift: four buttons on the back wall, chosen with the eyes.
export const LIFT_DECKS=Object.freeze(['A','B','C','D']),LIFT_TOP=1.74,LIFT_STEP=.2;
export function aimedDeck(panel,p,eye=1.66){
 const D=Math.hypot(panel.x-p.x,panel.z-p.z),a=facing(p,panel);if(D>2.6||a>.5)return null;const y=(p.y??0)+eye+Math.tan(p.pitch??0)*D/Math.max(.5,Math.cos(a));
 return LIFT_DECKS[Math.max(0,Math.min(3,Math.round((LIFT_TOP-y)/LIFT_STEP)))];
}
