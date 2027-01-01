// The simulation owns the hands. The renderer samples them and can never transfer ammunition.
import {armProfile} from '../core/armory.mjs';
import {GRIP_CHANGE} from './offhand.mjs';
import {weaponSpec} from '../core/arsenal-1to1.mjs';
export const FEED_TIMES=Object.freeze({eject:.31,insert:.71,seat:.91});
export const POCKET_TIME=.467;
export const DRAW_TIME=.487;
// The old magazine stays in the belt balance while the hand moves there.
// Its id marks the moving object. No second stack of rounds is created.
export function transferAt(action,absent){
 if(action?.action!=='reload')return absent?'empty':'mounted';
 const t=action.progress;
 if(!absent)return t<FEED_TIMES.eject&&t>=.17?'extract':'mounted';
 if(t<POCKET_TIME&&action.retained)return 'pocket';
 if(t>=DRAW_TIME&&t<FEED_TIMES.insert)return 'draw';
 return 'empty';
}
export function poseSeconds(action,id,to){
 const p=armProfile(id),mass=Math.sqrt(weaponSpec(id).weightKg);
 return {inspect:1.75+mass*.23,check:p.feed==='belt'?2.15:p.feed==='tank'?1.65:1.08+mass*.17,
  switch:.36+mass*.075+Math.sqrt(weaponSpec(to)?.weightKg??0)*.05,holster:.27+mass*.06}[action];
}
const steps=['eject','insert','seat'];
const stageAt=t=>steps.filter(k=>t+1e-8>=FEED_TIMES[k]).length;
const required=n=>{if(!n)throw Error('Invalid weapon handling');};
export function reloadSpec(gun,id,handling){
 const p=armProfile(id),parts=gun.service(id).parts;
 const single=p.feed==='tube'||p.feed==='cylinder'&&parts.magwell!=='mag-speedloader';
 const seconds=handling(id)[0]*gun.modFor(id).reload;
 const duration=single?Math.max(.34,seconds/weaponSpec(id).magCapacity):Math.max(.18,seconds);
 return {duration,single,separate:gun.feeds.detachable(id),fast:parts.magwell==='mag-fastdrop',quiet:parts.magwell==='mag-silent-seat'};
}
export function magazineReading(gun){
 const w=gun.active,p=armProfile(w),spec=weaponSpec(w),n=gun.state.loaded[w],record=gun.feeds.inspect(w);
 const absent=record?.mounted===null,chamber=record?.chamber??(p.feed==='box'&&n>0?1:0);
 const exact=spec.hasLedCounter||['cell','single','carried','cylinder','none'].includes(p.feed);
 return {weapon:w,feed:p.feed,count:n,capacity:spec.magCapacity,absent,chamber,exact,
  fraction:n/spec.magCapacity,quarters:n>0?Math.ceil(n*4/spec.magCapacity):0};
}
export function createHands({gun,player,handling,emit,point,noise,read,stance,swap,allowed}){
 let reload=null,pose=null;
 const canHandle=id=>id===gun.active||id==='m240_incinerator'&&(gun.mods.paired||armProfile(gun.active).base===266)&&gun.state.carriedWeapons.includes(id);
 player.holstered=false;
 function resetReload(){reload=null;player.reloading=0;}
 function begin(weapon,drop,repeat=false){
  if(!canHandle(weapon)||!armProfile(weapon)?.ranged||player.holstered||player.loader||player.vehicle||player.reloading>0||pose)return false;
  const s=gun.state,n=s.loaded[weapon];
  if(n>=weaponSpec(weapon).magCapacity||!(s.reserve[weapon]>0))return false;
  const spec=reloadSpec(gun,weapon,handling);
  const empty=n<=(gun.feeds.inspect(weapon)?.chamber??(armProfile(weapon).feed==='box'&&n?1:0));
  reload={weapon,...spec,step:0,drop:Boolean(drop||spec.fast||empty)};
  player.reloading=spec.duration;
  emit(repeat?'cycle':'reload',{weapon,duration:spec.duration,drop:reload.drop,quiet:spec.quiet});
  return true;
 }
 function marker(k,silent=false){
  const u=reload,w=u.weapon;
  if(k==='eject'){
   const at=point(),out=gun.feeds.eject(w,u.drop,at);
   if(out&&!out.drop&&out.rounds)u.retained={id:out.id,rounds:out.rounds};
   if(out&&!silent){emit('magOut',{weapon:w,...out,...at,quiet:u.quiet,height:Math.max(.15,player.y-at.y+(player.crouch?.65:1.13))});noise(u.drop?6:u.quiet?1:3);}
  }else if(k==='insert'){
   delete u.retained;
   if(gun.feeds.insert(w)&&!silent){emit('magIn',{weapon:w,id:gun.feeds.inspect(w).mounted,quiet:u.quiet});noise(u.quiet?1:4);}
  }else{gun.feeds.seat(w);if(!silent)emit('magSeated',{weapon:w,quiet:u.quiet});}
 }
 if(read!==undefined){
  const w=read?.weapon,s=gun.state;
  required(stance===undefined&&canHandle(w)&&armProfile(w)?.ranged&&Number.isFinite(read.remaining)&&read.remaining>0);
  const conf=reloadSpec(gun,w,handling);
  // A v1 save with no marker predates physical magazines. Its transfer has not happened yet.
  const legacy=read.step===undefined;
  required(read.remaining<=(legacy?handling(w)[0]:conf.duration)+1e-8);
  const step=read.step??0,progress=1-read.remaining/conf.duration;
  if(!legacy)required(typeof read.drop==='boolean'&&Number.isInteger(step)&&step===(conf.separate?stageAt(progress):0));
  const mounted=gun.feeds.inspect(w)?.mounted;
  if(step>=2)required(mounted>0&&s.loaded[w]>0);
  else required(s.reserve[w]>0&&s.loaded[w]<weaponSpec(w).magCapacity);
  if(step===1)required(mounted===null);
  reload={weapon:w,...conf,step,drop:read.drop??false};
  if(read.retained!==undefined){
   const item=read.retained;
   required(!legacy&&!read.drop&&step===1&&item?.rounds>0&&gun.feeds.inspect(w)?.belt.some(m=>m.id===item.id&&m.rounds===item.rounds));
   reload.retained={id:item.id,rounds:item.rounds};
  }
  player.reloading=Math.min(read.remaining,conf.duration);
  if(legacy&&conf.separate)while(reload.step<stageAt(1-player.reloading/conf.duration))marker(steps[reload.step++],true);
 }
 // Poses carry no ammunition. Restoring a switch on the far side of the
 // swap marker must never call equip a second time.
 if(stance!==undefined){
  const u=stance?.pose;
  required(stance?.version===1&&typeof stance.holstered==='boolean');
  player.holstered=stance.holstered;
  if(u){
   const {action,weapon,to,elapsed,fromBelt,swapped}=u;
   required(['inspect','check','switch','holster'].includes(action)&&allowed(weapon)&&armProfile(weapon));
   required(action!=='check'||armProfile(weapon).ranged);
   required(action==='switch'?allowed(to)&&armProfile(to):to===null);
   const duration=poseSeconds(action,weapon,to);
   required(Number.isFinite(elapsed)&&elapsed>=0&&elapsed<duration);
   required(typeof fromBelt==='boolean'&&(!fromBelt||action==='holster'||action==='switch'));
   required(swapped===(action==='switch'&&elapsed>=duration*GRIP_CHANGE));
   required((swapped?to:weapon)===gun.active&&player.holstered===(!swapped&&fromBelt));
   pose={action,weapon,to,elapsed,duration,fromBelt,swapped,aiming:!!u.aiming};
  }else required(u===null&&player.holstered);
 }
 function cancel(){
  if(pose||reload)emit('handlingInterrupted',{weapon:gun.active});
  pose=null;resetReload();
 }
 function start(action,to=null){
  if(player.vehicle||player.loader||player.down>0||player.carry||player.climb||player.latched||player.welding)return false;
  const id=gun.active,p=armProfile(id);
  if(action==='switch'&&(pose?.action==='switch'||!allowed(to)||to===id&&!player.holstered))return false;
  if(action!=='switch'&&action!=='holster'&&(pose||reload||player.holstered||player.reloading>0))return false;
  if(action==='check'&&!p.ranged)return false;
  const length=poseSeconds(action,id,to);
  if(!length)return false;
  cancel();player.tracker=false;
  pose={action,weapon:id,to,elapsed:0,duration:length,swapped:false,fromBelt:player.holstered};
  emit('handle',{action,weapon:id});return true;
 }
 return {
  cancel,start,
  get busy(){return !!pose||player.holstered;},
  get action(){
   if(reload)return {retained:reload.retained?{...reload.retained}:null,
    incoming:reload.step===1?gun.feeds.draw(reload.weapon):null,action:'reload',weapon:reload.weapon,progress:1-player.reloading/reload.duration,
    drop:reload.drop,step:reload.step,single:reload.single};
   if(pose)return {...pose,progress:pose.elapsed/pose.duration};
   return player.holstered?{action:'stowed',weapon:gun.active,progress:1}:null;
  },
  reload(drop=false,weapon=gun.active){return begin(weapon,drop);},
  step(dt,input,blocked){
   if(blocked){if(pose||reload)cancel();return;}
   if(pose){
    const u=pose;
    if(u.elapsed===0)u.aiming=!!input.aim;
    if(!input.aim)u.aiming=false;
    if((u.action==='inspect'||u.action==='check')&&(input.fire||input.use||input.reload||input.grenade||input.sprint||input.tracker||input.care||input.aim&&!u.aiming)){cancel();return;}
    u.elapsed+=dt;
    if(u.action==='switch'&&!u.swapped&&u.elapsed>=u.duration*GRIP_CHANGE){
     if(!swap(u.to)){cancel();return;}
     player.holstered=false;u.swapped=true;
    }
    if(u.elapsed>=u.duration){
     if(u.action==='holster')player.holstered=!u.fromBelt;
     pose=null;emit('handleDone',{action:u.action,weapon:gun.active});
    }
   }else if(reload){
    const u=reload;
    if(u.single&&input.fire&&gun.state.loaded[u.weapon]>0){cancel();return;}
    player.reloading=Math.max(0,player.reloading-dt);
    if(u.separate)while(u.step<stageAt(1-player.reloading/u.duration))marker(steps[u.step++]);
    if(player.reloading<1e-8){
     resetReload();
     if(!u.separate)gun.reloadActiveWeapon(u.single?1:Infinity);
     if(!u.single||!begin(u.weapon,false,true))emit('reloaded',{weapon:u.weapon});
    }
   }else if(player.reloading>0)player.reloading=Math.max(0,player.reloading-dt);
  },
  stance(){return pose||player.holstered?{version:1,holstered:player.holstered,pose:pose?{...pose}:null}:undefined;},
  checkpoint(){return reload?{weapon:reload.weapon,remaining:player.reloading,step:reload.step,drop:reload.drop,
   ...(reload.retained?{retained:{...reload.retained}}:{})}:undefined;}
 };
}
