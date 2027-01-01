// Weapon controls shared by the field simulation, the C-02 lane and the HUD.
// Local timings are gameplay values. A finish uses its parent mechanism.
import {armProfile} from '../core/armory.mjs';
import {launchTube,AUX_BURNER_CAPACITY} from '../core/arsenal-1to1.mjs';
import {isMine,tethered} from './ordnance.mjs';

const focusTime=p=>p.role==='Bow'?.35:p.base===303?.8:[166,223,259,271,273,323].includes(p.base)?.55:0;
export const supportsBurst=p=>p.mode==='burst-3'||p.base===276;
export const semiAuto=p=>[248,255,270,271,273,292].includes(p.base)||p.kind==='sentry'||p.kind==='single'||p.mode==='grenade'||p.mode==='single-projectile'||
 p.mode==='semi-scatter'&&p.base!==176||p.kind==='disc'||p.kind==='arrow'||p.feed==='single';
export const focusedDamage=(p,focus)=>[166,271,323].includes(p.base)?.55+.45*focus:1;
export const projectileCount=(p,rounds,count)=>p.base===176?4:count*(rounds||1);
export const followThrough=p=>p.kind==='flechette'||p.base===271?3:p.base===308?2:
 p.sniper||p.id==='dv303_bolt_gun'?Infinity:1;

export function triggerDelay(p,shot,delay,rotation,burstLeft){
 if(shot.secondary===225)return .22;
 if(shot.secondary===226)return 1.1;
 if(burstLeft>0)return p.base===276?.135:.07;
 if(p.kind==='melee'||p.kind==='shield'){
  if(p.mode==='stun')return .65;
  if(p.base===32||p.base===28)return .245;
  if(p.base===30||p.base===31||p.kind==='shield')return .54;
  return Math.max(.39,delay);
 }
 if(p.base===320||p.kind==='rotary')return delay*(1.55-.82*Math.min(1,rotation*1.25));
 return delay;
}

// Aim assistance is confined to a narrow cone, with a dwell time on the same
// visible target. It does not expose a contact through a wall or an ally.
export function createFireControl({player,gun,enemies,blocked,clock}){
 let held=0,aimTime=0,weapon=null,lock=null,charge=0;
 function reset(){held=aimTime=0;charge=0;lock=null;weapon=null;}
 function step(dt,ready){
  const p=armProfile(gun.active),mod=gun.mods;
  if(!ready||!player.aiming||mod.selector==='fc-safe'){reset();return;}
  if(weapon!==p.id){reset();weapon=p.id;}
  const focus=focusTime(p);
  held=player.cooldown>0?0:held+dt;
  charge=focus?Math.min(1,held/focus):0;
  const tracker=[17,281,309,314].includes(p.base);
  if(!tracker&&!mod.pointer)return;
  const y=player.y+(player.crouch?1.05:1.6),from=[player.x,y,player.z],cp=Math.cos(player.pitch);
  const ahead=[Math.sin(player.yaw)*cp,Math.sin(player.pitch),Math.cos(player.yaw)*cp];
  let selected=null,best=Math.cos(tracker?p.base===309?.072:.046:.03);
  for(const e of enemies){
   if(e.hp<=0||e.hidden||e.gone||e.surrendered||e.cloak>.4)continue;
   const dx=e.x-player.x,dy=e.mid-y,dz=e.z-player.z,len=Math.hypot(dx,dy,dz);
   if(len<.2||len>(tracker?p.base===309?72:38:24))continue;
   const dot=(dx*ahead[0]+dy*ahead[1]+dz*ahead[2])/len;
   if(dot<=best||blocked(from,[dx/len,dy/len,dz/len],len,e))continue;
   best=dot;selected=e;
  }
  if(selected!==lock)aimTime=0;
  lock=selected;if(!lock)return;
  aimTime+=dt;
  if(mod.pointer&&aimTime>=.15&&Math.hypot(lock.x-player.x,lock.z-player.z)<=24)lock.marked=clock()+2.1;
 }
 function bearing(p,base){
  if(weapon!==p.id||!lock||aimTime<.16||![17,281,309,314].includes(p.base))return base;
  const dx=lock.x-player.x,dz=lock.z-player.z,dy=lock.mid-player.y-(player.crouch?1.05:1.6);
  return {yaw:Math.atan2(dx,dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))};
 }
 function spend(p){
  const amount=weapon===p.id?charge:0;
  if(focusTime(p))charge=held=0;
  return amount;
 }
 return {step,bearing,spend,reset,get focus(){return weapon&&focusTime(armProfile(weapon))?charge:null;},
  get locked(){return lock&&aimTime>=.16?lock.id:null;}};
}

export function readAlternative({gun,smart,online,spinTime,ordnance,projectiles,paired,flaming}){
 const p=armProfile(gun.active);
 const info=(kind,fr,en,count,capacity,active,hintFr,hintEn)=>({kind,fr,en,count,capacity,active,hintFr,hintEn});
 if(paired){
  const id='m240_incinerator',ready=gun.state.carriedWeapons.includes(id);
  return info('stream','M240','M240',ready?gun.rounds(id):0,gun.capacity(id),flaming,
   ready?'Maintenir pour projeter · recharger en maintenant':'Reprendre le M240',
   ready?'Hold to spray · reload while held':'Recover the M240');
 }
 if(p.base===313)return info('stream','Brûleur','Burner',gun.burnerFuel,AUX_BURNER_CAPACITY,flaming,
  'Maintenir · ravitaillement en caisse','Hold · refill at supply crate');
 if(p.base===226)return info('double','Deux canons','Both barrels',gun.rounds(),gun.capacity(),false,
  '2 cartouches par pression','2 shells per press');
 if(p.base===225)return info('single','Coup par coup','Single shot',gun.rounds(),gun.capacity(),false,
  '1 cartouche par pression','1 cartridge per press');
 if(p.base===235)return info('spin','Rotation','Spin',Math.round(spinTime*100),100,spinTime>=.8,
  'Maintenir avant de tirer · bruit','Hold before firing · noisy');
 if(p.base===228)return info('auto',online?'Suivi HMS':'HMS requis',online?'HMS assist':'HMS required',null,null,
  online&&smart.mode==='auto','Basculer entre suivi et tir libre','Switch between assisted and manual fire');
 if(isMine(p)){
  const set=projectiles.filter(q=>q.weapon===p.id&&q.planted),armed=set.filter(q=>q.age>=.6);
  return info('detonate','Détonateur','Detonator',armed.length,set.length,armed.length>0,
   'Déclencher les mines armées','Detonate armed mines');
 }
 if(tethered(p)){
  const q=ordnance.linked(p.id);
  return info('tether',q?.rescue?'Hissage':'Grappin',q?.rescue?'Winch':'Grapple',null,null,!!q,
   q?'Maintenir pour tracter':'Ancrer dans une surface ou auprès d’un blessé',
   q?'Hold to reel in':'Anchor on terrain or attach to a downed marine');
 }
 if(launchTube(p.id))return info('grenade','Lance-grenades','Launcher',gun.state.grenades30mm,4,false,
  'Une grenade par pression','One grenade per press');
 return null;
}

// Combustion consumes air locally. Air recovers slowly without power and
// quickly while the circuit is fed. EVA and underwater breathing are separate.
export function createAirQuality({site,roomAt,player,filtered,hurtPlayer},saved){
 const rooms=new Map();
 if(saved!==undefined){
  if(!Array.isArray(saved)||saved.length>site.rooms.length)throw Error('Invalid field atmosphere');
  for(const q of saved){
   if(!q||!Number.isSafeInteger(q.index)||!site.rooms[q.index]||rooms.has(q.index)||
    !Number.isFinite(q.level)||q.level<0||q.level>=100)throw Error('Invalid field atmosphere');
   rooms.set(q.index,q.level);
  }
 }
 function cell(){
  if(!site.indoor||site.airless||site.underwater)return -1;
  const room=roomAt(player.x,player.z);
  return !room||room.open?-1:site.rooms.indexOf(room);
 }
 const read=()=>rooms.size?rooms.get(cell())??100:100;
 function consume(){
  const k=cell();
  if(k>=0)rooms.set(k,Math.max(0,(rooms.get(k)??100)-1.35));
 }
 function step(dt){
  if(site.airless||site.underwater)return;
  for(const [k,n] of rooms){
   const next=n+dt*(filtered()?12:1.65);
   if(next>=100)rooms.delete(k);else rooms.set(k,next);
  }
  if(!rooms.size&&player.oxygen===100)return;
  const level=read();
  player.oxygen=Math.max(0,Math.min(100,player.oxygen+dt*(level<35&&!player.vehicle?-(35-level)*.65:13)));
  if(player.oxygen===0)hurtPlayer(5*dt,'blunt');
 }
 return {consume,step,read,checkpoint:()=>rooms.size?{airQuality:[...rooms].map(([index,level])=>({index,level})),fieldOxygen:player.oxygen}:{}};
}

// A swing reaches to either side of the centre line. Each victim still needs
// an unobstructed path from the hand to the point actually touched.
export function contactSweep({p,o,dir,enemies,eggs,heights,distance}){
 const reach=({26:2.55,28:1.26,29:1.65,30:1.69,31:2.04,32:1.4,33:1.59,198:1.49})[p.base]??
  (p.kind==='shield'?1.5:p.id.includes('whip')?2.45:1.85);
 const arc=p.kind==='torch'?.2:p.mode==='stun'?.29:p.kind==='shield'?.73:.53;
 const sweep=p.base===26||p.base===31||p.id.includes('glaive')||p.id.includes('scythe')||p.id.includes('whip');
 const hits=[];
 const touch=(obj,y,h,isEgg)=>{
  const dx=obj.x-o[0],dz=obj.z-o[2],dy=y-o[1];
  const depth=dx*dir[0]+dy*dir[1]+dz*dir[2];
  const sy=Math.max(-h,Math.min(h,depth*dir[1]-dy))+dy;
  const len=Math.hypot(dx,sy,dz);
  if(len<.001||len>reach+.28)return;
  const v=[dx/len,sy/len,dz/len];
  const dot=v[0]*dir[0]+v[1]*dir[1]+v[2]*dir[2];
  if(dot<=0||Math.acos(Math.min(1,dot))>arc+Math.asin(Math.min(.64,.23/len)))return;
  if(distance(o,v,len)<len-.001)return;
  hits.push({obj,isEgg,len,at:[obj.x,o[1]+sy,obj.z]});
 };
 for(const e of enemies)if(e.hp>0&&!e.gone&&!e.hidden)touch(e,e.mid,e.range?.55:heights[e.kind].height*.43,false);
 for(const g of eggs)if(g.state!=='dead')touch(g,g.y+.45,.41,true);
 hits.sort((a,b)=>a.len-b.len);
 const length=distance(o,dir,reach);
 return {hits:hits.slice(0,sweep?3:1),wall:!hits.length&&length<reach,end:hits[0]?.at??o.map((v,i)=>v+length*dir[i])};
}
