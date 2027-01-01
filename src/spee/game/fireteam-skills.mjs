// A mission owns its live coordination timers. Equipment, condition and
// requisitions remain with the arsenal, actors and VESTA departments.
import {armProfile} from '../core/armory.mjs';
import {launchTube} from '../core/arsenal-1to1.mjs';
import {scanMotionTracker} from '../core/field-gear.mjs';
import {COMMAND,FIELD_KITS,TRADES,tune,KIT_REVISION,SECTION_REVISION} from './field-doctrine.mjs';
import {onFoot} from './fireteam-nerve.mjs';
import {hasInjury,treatInjury} from './crew-injuries.mjs';
import {ballisticFlight,isMissile,isMine} from './ordnance.mjs';

const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const fail=reason=>({ok:false,reason});
const valid=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
const check=q=>{if(!q)throw Error('Invalid squad ability state');};
const mode=()=>({left:0,cool:0,uses:0});
function readMode(q,p){
 check(q&&Number.isSafeInteger(q.uses)&&valid(q.uses,1e9)&&valid(q.left,p.seconds)&&
  valid(q.cool,p.reload)&&(!q.left||Math.abs((q.cool-q.left)-(p.reload-p.seconds))<1e-6)&&(!q.cool||q.uses));
 return {left:q.left,cool:q.cool,uses:q.uses};
}
function elapsed(q,dt){
 q.left=q.left<=dt+1e-7?0:q.left-dt;q.cool=q.cool<=dt+1e-7?0:q.cool-dt;
}
const commit=(q,k)=>{q.uses++;q.left=k.seconds;q.cool=k.reload;};
const isShieldGun=p=>p?.ranged&&p.short&&p.role!=='SMG';
const isRifle=p=>p?.ranged&&!['stream','melee','shield','sentry','explosive','disc','torch'].includes(p.kind);
const highArc=p=>ballisticFlight(p)&&!isMissile(p)&&!isMine(p);
const weaponKits=['gunner','lancer','demolisher','phalanx'];
function weaponIssue(id,p,site){
 if(!p||p.avp||p.trial)return 'weapon';
 if(id==='gunner'&&!isRifle(p))return 'rifle';
 if(id==='lancer'&&!(p.heavy||p.sniper))return 'heavy';
 if(id==='phalanx'&&!isShieldGun(p))return 'sidearm';
 if(id==='demolisher'&&(site.zeroG||!launchTube(p.id)&&!highArc(p)))return 'launcher';
 return null;
}

export function createSkills(world,radio,saved){
 const {perks,player,site,gun,mates,enemies,civilians,emit,active,sees,jammed,weather,protection}=world;
 const issue=perks.program;
 if(!issue){check(saved===undefined);return null;}
 check(issue.revision===KIT_REVISION&&(issue.kit===null||Object.hasOwn(FIELD_KITS,issue.kit)));
 const kit=tune(issue.kit,issue.grid),qualified=mates.filter(m=>m.qualification);
 let own=mode(),points=COMMAND.capacity,progress=0,weapon=null;
 for(const m of qualified){check(Object.hasOwn(TRADES,m.qualification));m.skill=mode();}
 if(saved!==undefined){
  check(saved?.revision===SECTION_REVISION&&saved.kit===(kit?.id??null)&&Number.isInteger(saved.points)&&
   valid(saved.points,COMMAND.capacity)&&valid(saved.progress,1)&&saved.progress<1&&
   (saved.points<COMMAND.capacity||saved.progress===0)&&Array.isArray(saved.trades)&&saved.trades.length===qualified.length);
  if(kit)own=readMode(saved.own,kit);
  else check(saved.own===null);
  for(const [i,m] of qualified.entries()){
   const q=saved.trades[i];check(q?.id===m.id&&q.trade===m.qualification);
   m.skill=readMode(q,TRADES[m.qualification]);
  }
  ({points,progress,weapon}=saved);
  // Timed weapon work follows its original firearm, including at a save
  // taken in the same frame as a drop, equipment change or hand-off.
  if(own.left&&weaponKits.includes(kit.id)){
   check(weapon===gun.active&&gun.equipped&&!weaponIssue(kit.id,armProfile(weapon),site));
   if(kit.id==='phalanx')check(issue.shield);
  }else check(weapon===null);
 }
 const armed=()=>!player.unarmed&&!player.holstered&&!player.loader&&!player.vehicle&&gun.equipped;
 const busy=()=>!active()||player.health<=0||player.down>0||player.vehicle||player.loader||player.carry||
  player.climb||player.latched||player.welding||player.grip||player.reloading>0||player.choosing||world.occupied();
 const alive=()=>player.health>0&&player.down<=0&&!player.vehicle&&!player.loader&&!player.latched;
 const running=id=>kit?.id===id&&own.left>0&&alive()&&(!weapon||weapon===gun.active&&armed())&&
  (!kit.cell||!jammed(player));
 const costs=()=>kit?.cell==='m314'?gun.trackerCharge:kit?.cell==='torch'?world.lamp():player.medkits;
 const aidScore=t=>(t.max-t.hp)+(t.down?0:hasInjury(t.wounds)?4:0);
 function patient(from){
  const options=mates.filter(m=>onFoot(m)&&!m.synthetic&&range(m,from)<=2&&aidScore(m)>0&&sees(from,m,false))
   .map(m=>({actor:m,score:aidScore(m)}));
  if(from!==player&&!perks.airless&&alive()&&player.health<100&&range(from,player)<=2&&sees(from,player,false))
   options.push({actor:player,score:100-player.health});
  return options.sort((a,b)=>b.score-a.score)[0]?.actor;
 }
 function dress(target,amount){
  if(target===player)player.health=Math.min(100,player.health+amount);
  else{
   target.hp=Math.min(target.max,target.hp+amount);treatInjury(target,amount);
  }
  emit('kitAid',{id:target.id??null,amount});
 }
 function planKit(){
  if(!kit)return fail('empty');
  if(busy())return fail('busy');
  if(own.cool||own.uses>=1e9)return fail('cool');
  const id=kit.id,p=armed()?armProfile(gun.active):null;
  if(id==='doc'){
   if(!player.medkits)return fail('kits');
   const target=patient(player);return target?{ok:true,target:target.id}:fail('healthy');
  }
  if(jammed(player))return fail('emp');
  if(costs()<=kit.cost)return fail('cell');
  if(id==='technician'){
   const q=gun.state;
   return q.welderFuelPct||q.welderCartridges?{ok:true}:fail('fuel');
  }
  if(id==='recon')return {ok:true};
  if(id==='phalanx'&&!issue.shield)return fail('build');
  if(id==='phalanx'&&!protection?.hp('front'))return fail('armor');
  const reason=weaponIssue(id,p,site);
  if(reason)return fail(reason);
  if(gun.mods.selector==='fc-safe'||player.tracker||gun.mods.paired)return fail('weapon');
  const stock=gun.state;
  if(id==='demolisher'&&launchTube(gun.active)?!stock.grenades30mm:!stock.loaded[p.id])return fail('rounds');
  return {ok:true,weapon:p.id};
 }
 function planMate(m){
  if(!m?.qualification)return fail('empty');
  const q=TRADES[m.qualification];
  if(!active()||!alive()||!onFoot(m)||m.well||q.id!=='tecker'&&(m.welding||m.deploying))return fail('busy');
  if(!radio.reach(m))return fail('radio');
  if(m.stressState==='panicked')return fail('panic');
  if(m.skill.cool||m.skill.uses>=1e9)return fail('cool');
  if(points<q.points)return fail('points');
  if(q.id==='medic'){
   if(m.kit>0)return fail('cool');
   const borrow=m.dressings<1;
   if(borrow&&(!player.medkits||range(player,m)>2||!sees(player,m,false)))return fail('kits');
   const target=patient(m);return target?{ok:true,borrow,target:target===player?null:target.id}:fail('healthy');
  }
  if(q.id==='gunner'&&(!m.rounds||m.reloading))return fail('rounds');
  if(q.id==='tecker'&&!m.welderFuel&&!world.sentryStock().count)return fail('fuel');
  if(q.id==='recon'&&(!radio.online(m)||jammed(m)||m.trackerBattery<=8))return fail('cell');
  if(q.id==='sergeant'&&m.nerve>=40)return fail('panic');
  return {ok:true};
 }
 function use(id=null){
  const m=id===null?null:qualified.find(q=>q.id===id);
  const can=id===null?planKit():planMate(m);
  if(!can.ok)return can;
  const effect=m?TRADES[m.qualification]:kit;
  if(m){
   if(effect.id==='medic'){
    if(can.borrow)player.medkits--;else m.dressings--;
    m.kit=45;
    dress(can.target===null?player:mates.find(q=>q.id===can.target),26);
   }else if(effect.id==='recon')m.trackerBattery-=8;
   points-=effect.points;commit(m.skill,effect);
  }else{
   if(kit.id==='doc'){
    player.medkits--;dress(mates.find(q=>q.id===can.target),kit.boosted?45:28);
   }else if(!gun.drainTacticalBattery(kit.cell,kit.cost).ok)return fail('cell');
   if(kit.id==='recon')player.tracker=true;
   weapon=can.weapon??null;commit(own,kit);
  }
  emit('squadSkill',{id,effect:effect.id,seconds:effect.seconds,points,target:can.target});
  emit('checkpoint',{reason:'squad'});
  return {...can,id,effect:effect.id};
 }

 function sweep(m,dt){
  m.watch=null;
  if(!radio.online(m)||jammed(m)||!m.trackerBattery)return;
  m.watchTimer=(m.watchTimer??0)-dt;
  if(m.watchTimer>0){m.watch=m.echo;return;}
  const contacts=[];
  for(const a of [player,...enemies,...mates,...civilians]){
   if(a===m||a.hidden||a.safe||a.gone||a.aboard||a.extracted||(a.hp??a.health)<=0||!(a.trackerSpeed>0))continue;
   contacts.push({id:String(contacts.length),speed:a.trackerSpeed,position:[a.x,a.y??0,a.z]});
  }
  const q=weather(),r=scanMotionTracker([m.x,m.y,m.z],contacts,{rangeM:38,
   empInterference:q?.empInterference??0,ambientNoise:q?.ambientNoise??0});
  m.watch=m.echo={count:r.jammed?0:r.contacts.length,range:r.jammed?null:r.nearestM};
  m.watchTimer=.45;
  if(m.watch.count)emit('rearPing',{id:m.id,range:m.watch.range,n:m.watch.count,interval:r.pingIntervalMs});
 }
 const trained=(m,id)=>m.qualification===id&&m.skill?.left>0&&onFoot(m)&&m.nerve<75;
 const coordinated=()=>qualified.some(m=>onFoot(m)&&radio.reach(m));
 const recovery=()=>radio.commanding()||mates.some(m=>radio.commands(m,player))?COMMAND.leaderSeconds:COMMAND.seconds;
 function step(dt){
  elapsed(own,dt);
  if(!own.left||weapon&&(weapon!==gun.active||!armed())){own.left=0;weapon=null;}
  for(const m of qualified){
   elapsed(m.skill,dt);m.watch=null;
   if(!onFoot(m))m.skill.left=0;
   if(trained(m,'recon'))sweep(m,dt);
   else m.watchTimer=0;
  }
  if(points<COMMAND.capacity&&alive()&&coordinated()){
   progress+=dt/recovery();
   if(progress>=1-1e-8){
    points++;progress=points===COMMAND.capacity?0:Math.max(0,progress-1);
   }
  }
 }
 function shield(){
  return running('phalanx')&&player.aiming&&!player.tracker&&player.reloading<=0&&
   !player.welding&&!player.carry&&protection?.hp('front')>0;
 }
 function guard(target,amount,from,damage){
  if(!from||!shield()||amount<=0||from.pool||damage==='acid')return amount;
  const x=player.x,z=player.z,c=Math.cos(player.yaw),s=Math.sin(player.yaw);
  const a=from.x-x,b=from.z-z,depth=a*s+b*c;
  if(depth<=0||depth<Math.hypot(a,b)*.67)return amount;
  if(target!==player){
   // Test the actual segment through the raised plate, not an aura.
   const i=target.x-x,j=target.z-z,d=-(i*s+j*c);
   if(d<0||d>(kit.boosted?3:2)||Math.abs(target.y-player.y)>.68||!sees(player,target,false))return amount;
   const t=Math.min(1,(d+.35)/(depth+d));
   if(Math.abs((i+(a-i)*t)*c-(j+(b-j)*t)*s)>.68)return amount;
  }
  const block=Math.min(amount*.64,protection.hp('front')*2);
  const wear=protection.absorb(block*.42,'torso',damage);
  player.armor=protection.score();
  if(wear.changed){emit('plate',wear);emit('checkpoint',{reason:'plate'});}
  const eye=player.y+(player.crouch?.79:1.35);
  emit('guard',{weapon:gun.active,from:[from.x,from.mid??from.y??eye,from.z],at:[x+s*.4,eye,z+c*.4]});
  return amount-block;
 }
 function elevation(from,dir,speed,gravity){
  // Use the nearest visible point on the uncorrected reticle ray. A blind
  // shot, no real target, a ceiling, or gravity off preserves manual aim.
  if(!gravity||!running('demolisher'))return dir;
  const max=kit.boosted?72:45;
  let d=world.clearance(from,dir,max);
  for(const e of enemies)d=Math.min(d,world.intercept(e,from,dir,d));
  if(d>=max||d<4)return dir;
  const c=Math.hypot(dir[0],dir[2]),x=d*c,y=d*dir[1],v=speed*speed;
  const delta=v*v-gravity*(gravity*x*x+2*y*v);
  if(c<.15||delta<0)return dir;
  const angle=Math.atan((v-Math.sqrt(delta))/(gravity*x));
  const k=Math.cos(angle)/c;
  return [dir[0]*k,Math.sin(angle),dir[2]*k];
 }
 function checkpoint(){
  if(!kit&&!qualified.length)return;
  const released=weapon&&(gun.active!==weapon||!armed());
  return {
   revision:SECTION_REVISION,points,progress,weapon:released?null:weapon,kit:kit?.id??null,
   own:kit?{...own,left:released?0:own.left}:null,
   trades:qualified.map(m=>({id:m.id,trade:m.qualification,...m.skill,left:onFoot(m)?m.skill.left:0}))
  };
 }
 return {
  step,use,trained,checkpoint,guard,elevation,
  get shield(){return shield();},
  get present(){return !!(kit||qualified.length);},
  get active(){return kit&&own.left?{id:kit.id,left:own.left,ready:running(kit.id)}:null;},
  get state(){return {kit:kit?{...kit,...own,...planKit()}:null,
   points,progress,charging:points<COMMAND.capacity&&alive()&&coordinated(),seconds:recovery(),
   trades:qualified.map(m=>({...TRADES[m.qualification],member:m.id,...m.skill,...planMate(m)}))};},
  get report(){return kit?{id:kit.id,uses:own.uses}:null;},
  spread:()=>running('gunner')?(kit.boosted?.55:.7):1,
  kick:()=>running('lancer')&&player.moving<.15?(kit.boosted?.30:.45):1,
  weld:()=>running('technician')?(kit.boosted?1.8:1.5):1,
  tracker:()=>running('recon')?(kit.boosted?24:16):0,
  linked:m=>running('gunner')&&range(m,player)<9&&radio.reach(m)
 };
}
