// V175 · steering decisions run at the simulation's sensor cadence. No target is acquired through the camera.
import {stepAdaptiveXenomorph,routeAroundTurrets} from '../core/xeno-ai.mjs';
import {clearLine} from './site.mjs';
import {separation as dist} from './field-contact.mjs';

const xyz=q=>[q.x,0,q.z];
const ground=q=>({x:q[0],z:q[2]});
const forward=(a,b)=>Math.cos(Math.atan2(b.x-a.x,b.z-a.z)-a.yaw);
const climber=e=>['drone','runner','warrior'].includes(e.kind)||e.stalker&&e.kind==='bigchap';
const regular=e=>e.stalker||climber(e)||e.kind==='praetorian';
const mobile=e=>e.ai.tier&&!e.hidden&&e.hp>0&&!e.gone;
const side=e=>Number(e.id.slice(1))%2===0?1:-1;

export function createPursuit({site,mission,player,enemies,turrets,state,nav,emit,now,walk,
 floor,fieldTo,covered,covers,roofAt,roomAt,sees,audible}){
 const active=!mission.archiveIsolated&&!mission.avp;
 const roof=e=>site.indoor&&!site.zeroG&&!site.underwater&&
  (site.authored?Number.isFinite(roofAt(e.x,e.z)):!roomAt(e.x,e.z)?.open);
 const point=(x,z)=>{const i=nav.snap(x,z);return i<0?null:nav.center(i);};
 const nearby=(e,q)=>e!==q&&mobile(q)&&dist(e,q)<11;
 const growl=e=>{
  const radius=audible(12);
  if(radius>0)emit('hiveCry',{id:e.id,x:e.x,z:e.z});
  for(const q of enemies){
   if(!nearby(e,q)||q.visible||q.stalker||!regular(q))continue;
   const d=dist(q,e);
   if(d<radius&&clearLine(site,q,e)||d<2.6&&clearLine(site,q,e,{y0:.3,y1:.3})){
    // A cry says where its author stood. It cannot transmit a live prey position.
    q.alert={x:e.x,z:e.z,until:now()+1};
   }
  }
 };
 function weld(d){
  if(!active)return;
  for(const e of enemies)if(e.hp>0&&e.stalker&&dist(e,d)<audible(17))e.weldCue={x:d.x,z:d.z};
 }
 function attended(e,noise){
  if(!noise||noise.until<=now())return null;
  const d=dist(e,noise);
  if(d>=noise.range||d>noise.range*.49&&!clearLine(site,e,noise))return null;
  if(e.stalker&&active&&!noise.shot&&noise!==e.lastSound){
   e.lastSound=noise;
   if(!e.pattern||dist(e.pattern,noise)>2.7||now()-e.pattern.at>6)e.pattern={x:noise.x,z:noise.z,at:now(),count:1};
   else if(now()-e.pattern.at>.68){e.pattern.count++;e.pattern.at=now();}
  }
  return xyz(noise);
 }
 // An entry must be reachable over the actual floor. A closed weld blocks that floor route;
 // the far grille is a second, vertical route. Observed sentry cones are not reused as exits.
 function passage(e,cause){
  const reach=fieldTo('duct'+e.id,e.x,e.z),list=[];
  for(const v of site.vents){
   if(dist(e,v)>15)continue;
   const i=nav.snap(v.x,v.z),length=nav.distance(reach,i,19/nav.step);
   if(i<0||length<0||length*nav.step>19)continue;
   list.push({pos:nav.center(i),length});
  }
  if(!list.length||site.vents.length<2)return null;
  list.sort((a,b)=>a.length-b.length);
  const nodes=[{id:'floor',surface:'floor'},{id:'service',surface:'vent'}],edges=[];
  for(const [i,{pos}] of list.entries()){
   const id='in'+i;
   nodes.push({id,surface:'vent'});
   edges.push({id:'step'+i,a:'floor',b:id,turretGuarded:covered(pos)},{id:'climb'+i,a:id,b:'service'});
  }
  const route=routeAroundTurrets(nodes,edges,'floor','service',e.ai);
  if(!route?.usedVent)return null;
  const goal=list[Number(route.path[1].slice(2))].pos;
  return {goal,until:now()+5,vent:true,cause};
 }
 function exit(e,exits){
  if(!active||!e.stalker)return null;
  const goal=e.ai.memory&&e.ai.age<14?ground(e.ai.memory):e;
  // The field only supplies mouths hidden from the player. Choose by last cue, never current player coordinates.
  const allowed=exits.filter(o=>dist(o.v,e)>4&&(!e.ai.adaptation.turret||!covered(o.v)));
  return allowed.sort((a,b)=>dist(a.v,goal)-dist(b.v,goal))[0]?.v??null;
 }
 function fold(e,seconds,event){
  e.hidden=true;e.vent=seconds;e.visible=false;e.fled=0;e.climb=0;e.wall=null;e.moving=0;
  e.pendingFlameHit=false;e.ambush=0;e.leap=null;e.detour=null;e.bypass=null;
  e.y=floor(e.x,e.z);
  emit(event,{x:e.x,z:e.z,id:e.id});
 }
 function flank(e,threat,back=false){
  const yaw=Math.atan2(threat.x-e.x,threat.z-e.z),s=side(e),range=dist(e,threat);
  const along=back?-3.3:Math.min(range*.58,6);
  for(const offset of [s*2.9,s*1.6,-s*2.1,s*.87,0]){
   const x=e.x+Math.sin(yaw)*along+Math.cos(yaw)*offset,z=e.z+Math.cos(yaw)*along-Math.sin(yaw)*offset;
   const p=point(x,z);
   if(!p||dist(e,p)<1||dist({x,z},p)>1.3||!clearLine(site,e,p,{y0:.7,y1:.7}))continue;
   if(e.ai.adaptation.turret>=2&&covered(p))continue;
   return p;
  }
  return null;
 }
 function regroup(e,source){
  let goal=null,best=Infinity;
  for(const v of site.vents){
   const d=dist(v,e);
   if(d<2||d>12||d>=best||dist(v,source)<dist(e,source)+1||!clearLine(site,e,v))continue;
   goal=point(v.x,v.z);best=d;
  }
  return goal??flank(e,source,true);
 }
 function think(e,t,td,heard,flare,heat){
  const clock=now(),old=e.ai,smart=active&&regular(e);
  const sentry=turrets.find(q=>dist(q,e)<14&&covers(q,e));
  // Two independent visual confirmations of a live cone suffice. Additional ticks do not count as new guns.
  const observed=!!sentry&&(!old.avoidedEdges.includes(sentry.id)||old.adaptation.turret<2||e.lastSalvo!==sentry.rounds);
  if(sentry)e.lastSalvo=sentry.rounds;
  const fresh=!!flare&&(e.flareAt??0)<flare.until;
  if(fresh)e.flareAt=flare.until;
  const weld=e.weldCue;e.weldCue=null;
  const direct=e.visible&&t,heatAgain=heat&&clock-(e.heatAt??-5)<.65;
  if(heat)e.heatAt=clock;
  if(!heard&&smart&&e.alert?.until>clock)heard=xyz(e.alert);
  e.alert=null;
  const allies=enemies.filter(q=>nearby(e,q)&&(dist(e,q)<3||clearLine(site,e,q))).length;
  const exposed=clock-(e.hurtAt??-9)<.6;
  let ai=stepAdaptiveXenomorph(old,.25,{visibleTarget:direct?xyz(t):null,audibleTarget:heard,
   nearTarget:td<4,flamethrowerActive:heat,flareThrown:fresh,doorWelded:!!weld,
   turretDetected:observed,turretEdgeId:sentry?.id??null,underHeavyFire:exposed&&(!smart||e.stalker||e.salvo>=2),
   alliesNearby:allies,ventAvailable:site.vents.length>0});
  if(heatAgain)ai.adaptation.fire=old.adaptation.fire;
  for(const key in ai.adaptation)ai.adaptation[key]=Math.min(255,ai.adaptation[key]);
  if(ai.avoidedEdges.length>16)ai.avoidedEdges=ai.avoidedEdges.slice(-16);
  e.ai=ai;
  if(!smart)return;
  if(sentry&&ai.adaptation.turret>=2&&!heat&&td>4)ai.mode='reroute_vent';
  if(direct&&!e.stalker&&!old.memory&&(e.nextCry??0)<=clock){growl(e);e.nextCry=clock+7;}
  if(heard||weld||fresh)e.awake=true;
  if(heat||exposed||sentry||weld||direct)e.listen=0;
  if(heat||exposed||sentry||weld)e.ambush=0;
  if(weld){
   ai.memory=xyz(weld);ai.age=0;
   e.detour=passage(e,'weld');e.ductAt=clock+6;
  }
  if(fresh&&e.stalker){
   const learned=ai.adaptation.flare>=3;
   const source=learned&&flare.source&&flare.witnesses?.includes(e.id)?flare.source:null;
   e.lure=learned&&!source?null:{x:(source??flare).x,z:(source??flare).z,until:clock+(learned?3.5:ai.adaptation.flare===1?4:1.55),learned};
  }
  if(e.lure&&e.lure.until<=clock){
   if(!direct&&!heard&&ai.memory&&dist(ground(ai.memory),e.lure)<.1)ai.memory=null;
   e.lure=null;
  }
  if(!heat&&!exposed&&!sentry&&!weld){
   if(e.lure&&!direct&&!heard){ai.mode=e.lure.learned?'hunt_source':'investigate';ai.memory=xyz(e.lure);ai.age=0;}
   if(e.stalker&&heard&&!direct&&e.pattern?.count===1&&clock-e.pattern.at<.28&&(e.listenAt??0)<=clock){
    e.listen=clock+1.08;e.listenAt=clock+4;
   }
   if(e.stalker&&heard&&!direct&&!e.ambush&&e.pattern?.count>=2&&clock-e.pattern.at<1&&
     state.tension<.8&&!state.rest&&roof(e)&&!site.doors.some(d=>dist(e,d)<2.3)&&(e.ambushAt??0)<=clock&&dist(e,e.pattern)<11){
    e.ambush=clock+6;e.ambushAt=clock+13;e.detour=null;e.pattern=null;
   }
   if(e.ambush>clock&&!state.rest){
    ai.mode='ambush';
    if(direct&&td<4.2){
     e.ambush=0;e.leap={x:t.x,z:t.z,at:clock+.38,until:clock+1.24};
     e.cool=Math.max(e.cool,.44);ai.mode='ambush_strike';emit('ceilingRush',{id:e.id,x:e.x,z:e.z});
    }
   }else e.ambush=0;
   const spotted=direct&&td>5.5&&forward(t,e)>.76;
   if(e.stalker&&!e.bypass&&!e.detour&&!e.ambush&&!e.leap){
    if(state.rest>0&&!(e.regroup>clock)){
     // Pressure is a scalar. Retreat via a real grille or away from the last local clue.
     e.detour=passage(e,'rest');
     if(!e.detour){
      const source=direct?t:ai.memory?ground(ai.memory):null;
      e.fallback=source&&regroup(e,source);e.regroup=clock+Math.min(state.rest,3.2);
     }
    }else if(!state.rest&&spotted&&(e.ductAt??0)<=clock){
     e.detour=passage(e,'spotted');
     e.ductAt=clock+(e.detour?9:2);
    }
   }
  }
  if(!e.stalker&&allies===0&&exposed&&e.salvo>=2)ai.mode='retreat_regroup';
  if(ai.mode==='retreat_regroup'&&!(e.regroup>clock)){
   const source=direct?t:ai.memory?ground(ai.memory):heard?ground(heard):null;
   e.fallback=source&&regroup(e,source);e.regroup=clock+1.65;
  }
  if(direct&&td>4&&(ai.mode==='flank'||e.stalker||ai.mode==='pack_rush'&&side(e)<0)&&
    (e.flankAt??0)<=clock&&!e.ambush&&!e.detour){
   e.waypoint=flank(e,t);e.flankAt=clock+1.2;
  }
 }
 function advance(e,dt,td,sp){
  if(!active||!regular(e))return false;
  const clock=now();
  if(e.detour){
   const {goal,until,cause}=e.detour;
   if(until<=clock||cause!=='rest'&&e.visible&&td<2.2)e.detour=null;
   else if(dist(e,goal)>.9){walk(e,'ductIn'+e.id,goal.x,goal.z,sp,dt);return true;}
   else{fold(e,cause==='rest'?Math.max(4,state.rest):3.1,'ventIn');return true;}
  }
  if(e.ambush>clock||e.listen>clock){e.moving=e.pace=0;return true;}
  if(e.leap){
   const target=e.leap;
   if(target.until<=clock||td<1.6)e.leap=null;
   else if(target.at>clock){e.moving=e.pace=0;return true;}
   else{walk(e,'spring'+e.id,target.x,target.z,sp*1.36,dt);return true;}
  }
  if(e.regroup>clock){
   const q=e.fallback;
   if(q&&dist(e,q)>.7)walk(e,'regroup'+e.id,q.x,q.z,sp*.86,dt);
   else e.moving=e.pace=0;
   return true;
  }
  if(e.waypoint&&e.flankAt>clock&&e.visible&&td>3.6&&dist(e,e.waypoint)>.65){
   walk(e,'arc'+e.id,e.waypoint.x,e.waypoint.z,sp,dt);return true;
  }
  return false;
 }
 // A contact can transfer from a wall to an actual ceiling. Never cling to sky, doors or a shaft.
 function climb(e,t,td,dt){
  if(!climber(e)||mission.archiveIsolated)return false;
  const clock=now(),prev=e.climb,holding=e.ambush>clock;
  const free=roof(e)&&!site.doors.some(d=>dist(e,d)<2.3)&&!e.bypass&&!e.detour&&!(e.regroup>clock);
  let to=0;e.wall=null;
  if(free&&(holding||e.awake&&t&&td>4.4&&td<24&&e.attack<=0)){
   const up=holding||e.stalker||side(e)>0;
   if(up)to=1;
   else if(e.visible&&(e.ai.mode==='flank'||e.ai.mode==='pack_rush')){
    const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
    for(const b of site.boxes){
     if(b.min[1]>.2||b.max[1]<site.height*.82)continue;
     const x=Math.min(b.max[0],Math.max(b.min[0],e.x))-e.x,z=Math.min(b.max[2],Math.max(b.min[2],e.z))-e.z;
     const L=Math.hypot(x,z);
     if(L>.91||L<.3||Math.abs(c*x-s*z)<L*.88)continue;
     e.wall={side:Math.sign(c*x-s*z),dx:x,dz:z};to=.5;break;
    }
   }
  }
  if(to){const h=roofAt(e.x,e.z);e.roof=Number.isFinite(h)?h:site.height;}
  e.climb=to>prev?Math.min(to,prev+dt*2):Math.max(to,prev-dt*3.4);
  if(prev>.6&&e.climb<=.6&&td<8)emit('drop',{x:e.x,z:e.z});
  return true;
 }
 function concealed(e,dt){
  if(!active||!e.ai.memory)return;
  e.ai.age+=dt;
  if(e.ai.age>=(e.stalker?14:10))e.ai.memory=null;
 }
 const resting=e=>active&&e.stalker&&state.rest>0&&(e.detour?.cause==='rest'||e.regroup>now());
 return {attended,think,advance,fold,weld,exit,climb,concealed,resting};
}
