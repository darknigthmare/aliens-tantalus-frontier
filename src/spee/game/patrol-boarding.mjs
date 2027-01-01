// The boarding state owns a Marine's actions only. The existing cargo kernel
// continues to own the M577, its wheels, the lift and all four restraints.
import {GALLERY,JAWS,boardingStep,galleryFloor,rampFloor,galleryPoint,rampPoint,apcPoint,galleryEntry,ladderFoot,cabinRoute} from './patrol-cabins.mjs';
import {nearStop} from './patrol-motion.mjs';
import {wrap,clamp} from './patrol-chart.mjs';
import {cargoLocalPose} from './dropship-cargo.mjs';
import {compartments} from './patrol-surface.mjs';

const pass=1.86,inspection=1.08;
const climbPose=(from,down,elapsed)=>{
 const k=clamp(elapsed/pass,0,1),t=k*k*(3-2*k);
 const to=down?ladderFoot():{...galleryEntry(),x:0};
 const mid=down?Math.min(1,t*3.4):Math.max(0,1-(1-t)*3.4);
 const lerp=(a,b,f=t)=>a+(b-a)*f;
 return {x:lerp(from.x,0,Math.min(1,t*4)),y:lerp(from.y,to.y,down?Math.max(0,(t-.21)/.79):Math.min(1,t/.79)),
  z:lerp(from.z,to.z,mid),yaw:wrap(from.yaw+wrap(to.yaw-from.yaw)*t)};
};
const matches=(p,q)=>p&&q&&Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z,wrap(p.yaw-q.yaw))<.0001;
const level=(p,onRamp,drop)=>onRamp?rampFloor(p.z)+1.55:drop?galleryFloor(p.z)+GALLERY.eye:1.68;
const validPoint=(p,ramp,drop)=>p&&Math.abs(p.y-level(p,ramp,drop))<.0001&&
 (ramp?rampPoint(p.x,p.z):drop?galleryPoint(p.x,p.z):apcPoint(p.x,p.z));

export function createBoarding({s,spec,cargo,signal,wheel}){
 const supports=u=>['apc','drop'].includes(spec(u)?.shape);
 if(!supports('main'))return null;
 const drop=spec('main').shape==='drop',legacy=s.boarding===undefined;
 const state=s.boarding??={ramp:false,inspected:0,ladder:null,work:null};
 if(state.guide===undefined)state.guide=null;
 const p=s.player;
 const cabin=()=>!s.transfer&&s.seat?.index===-1;
 const gallery=()=>drop&&cabin()&&s.seat.unit==='main';
 const transfer=()=>!!state.ladder||!!state.work||!!state.guide;
 const access=()=>{
  const v=s.main,c=cargo?.state;
  if(!drop||!nearStop(v)||v.airborne||s.launch||s.checks||s.path||s.apcPath||v.gear<.98)return 'bayStop';
  if(c?.controlled||c?.lift>0&&!c.locked)return 'bayMoving';
  if(c?.locked)return 'bayFull';
  if(cargo?.present){
   const b=cargoLocalPose(s.apc,v);
   if(Math.abs(b.x)<3.86&&Math.abs(b.z)<8.78||!nearStop(s.apc))return 'bayFull';
  }
  return null;
 };
 const bad=()=>{throw Error('Invalid boarding checkpoint');};
 function checkSave(){
  const u=s.transfer?.unit??s.seat?.unit,isDrop=drop&&u==='main';
  if(legacy&&u){
   const cab=compartments(spec(u));
   const fixed=i=>i>=0?{...cab.seats[i]}:isDrop?galleryEntry():{...cab.entry,y:1.68,yaw:0};
   if(s.transfer?.to)Object.assign(s.transfer.path.at(-1),fixed(s.transfer.to.index));
   if(!s.transfer&&(s.seat.index>=0||!validPoint(p.local,false,isDrop)))p.local=fixed(s.seat.index);
  }
  const {ladder,work,ramp,inspected,guide}=state;
  if(typeof ramp!=='boolean'||!Number.isInteger(inspected)||inspected<0||inspected>15||!cargo&&inspected||
   ladder===undefined||work===undefined||ladder&&work||((ladder||work||ramp)&&(!gallery()||access())))bad();
  if(guide!==null&&(!gallery()||work||ladder||!['stairs','findAccess','findLadder'].includes(guide)||ramp!==(guide==='findLadder')))bad();
  if(ladder!==null){
   const a=ladder;
   if(a.down!==!ramp||!Number.isFinite(a.elapsed)||a.elapsed<0||a.elapsed>=pass||!validPoint(a.from,ramp,true)||
    !Number.isFinite(a.from.yaw)||!atLadder(a.from,ramp)||!matches(p.local,climbPose(a.from,a.down,a.elapsed)))bad();
  }else if(cabin()&&!validPoint(p.local,ramp,isDrop))bad();
  if(work!==null){
   if(!ramp||!cargo||!Number.isInteger(work.index)||work.index<0||work.index>3||inspected&1<<work.index||
    !Number.isFinite(work.elapsed)||work.elapsed<0||work.elapsed>=inspection||jawAt(p.local)?.index!==work.index)bad();
  }
 }
 function checkTarget(){
  if(s.transfer?.to){
   const u=s.transfer.unit,isDrop=drop&&u==='main';
   const i=s.transfer.to.index,t=s.transfer.path.at(-1);
   if(i<0?!validPoint(t,false,isDrop):!matches(t,compartments(spec(u)).seats[i]))bad();
  }
 }
 function atLadder(t,ramp){
  return Math.abs(t.x)<.75&&(ramp?t.z>=3.06&&Math.cos(t.yaw)>.52:t.z<=4.88&&Math.cos(t.yaw)<-.5);
 }
 function jawAt(t){
  if(!cargo?.present)return null;
  return JAWS.find(j=>{
   const dx=j.x-t.x,dz=j.z-t.z,d=Math.hypot(dx,dz);
   return d<1.44&&(dx*Math.sin(t.yaw)+dz*Math.cos(t.yaw))>.49*d;
  });
 }
 checkSave();
 function focus(){
  if(!gallery())return null;
  if(state.ladder)return state.ladder.down?'loweringFoot':'climbing';
  if(state.work)return 'checkingJaw';
  if(state.guide)return 'walkGuided';
  const t=p.local;
  if(atLadder(t,state.ramp))return state.ramp?'up':access()??'down';
  if(state.ramp){
   const j=jawAt(t);
   if(j)return state.inspected&1<<j.index?'jawReady':'jaw';
   return 'findLadder';
  }
  if(boardingStep(t.z)===5&&Math.cos(t.yaw)>.45)return Math.sin(t.yaw)<-.28?'copilot':'pilot';
  if(t.x<-1.34&&Math.sin(t.yaw)<-.45)return 'hatch';
  if(t.x>1.31&&Math.sin(t.yaw)>.45){
   if(!cargo?.present)return 'servicePoint';
   return cargo.state.controlled?(cargo.state.paused?'bayResume':'bayPause'):'bayConsole';
  }
  if(t.z<4.89&&Math.cos(t.yaw)<-.5)return 'findAccess';
  return 'stairs';
 }
 function use(){
  const which=focus();
  switch(which){
   case 'stairs':case 'findAccess':case 'findLadder':
    state.guide=which;return null;
   case 'walkGuided':case 'checkingJaw':return wheel('cancel');
   case 'up':case 'down':
    state.ladder={down:which==='down',elapsed:0,from:{...p.local}};
    s.camera='cockpit';p.pitch=0;return null;
   case 'jaw':case 'jawReady':{
    const index=jawAt(p.local).index;state.inspected&=~(1<<index);
    state.work={index,elapsed:0};return null;
   }
   case 'bayPause':return wheel('cargoStep','halt');
   case 'bayResume':case 'bayConsole':return wheel('cargo');
   case 'servicePoint':return wheel('patch');
   case 'hatch':return wheel('leave');
   case 'pilot':case 'copilot':return wheel('seat',which==='pilot'?0:1);
   default:return which??'seat';
  }
 }
 function guard(action,target){
  if(transfer()&&action!=='camera'&&!(['use','cancel'].includes(action)&&(state.work||state.guide)))return 'busy';
  if(action==='cancel')state.guide=null;
  if(action==='cancel'&&state.work)state.work=null;
  if(state.ramp&&!['camera','use','lights','cancel','patch'].includes(action))return 'clearRamp';
  if(action==='walkIn'&&drop&&target!=='apc'&&cargo?.state.controlled)return 'bayMoving';
  if(action==='cabin'&&s.seat?.unit==='main'&&drop&&cargo?.state.controlled)return 'bayMoving';
  if(gallery()&&(s.launch||s.checks)&&action==='use')return 'busy';
  return null;
 }
 // E can guide the Marine along the same collision-checked path as manual input.
 // On a touch screen this also avoids having to steer down a very narrow stair.
 function guided(t,dt,i){
  if(i.forward||i.side||i.lookX||i.lookY){state.guide=null;return;}
  const which=state.guide,step=dt*1.52;
  const z=which==='findLadder'?3.76:which==='stairs'?6.22:4.7;
  const tx=t.x-clamp(t.x,-step,step);
  const tz=Math.abs(tx)<.00001?t.z+clamp(z-t.z,-step,step):t.z;
  const legal=state.ramp?rampPoint:galleryPoint;
  if(!legal(tx,tz)){state.guide=null;signal('blocked');return;}
  t.x=tx;t.z=tz;
  const yaw=which==='findAccess'?Math.PI:0;
  t.yaw=wrap(t.yaw+clamp(wrap(yaw-t.yaw),-dt*4.5,dt*4.5));
  p.pitch-=clamp(p.pitch,-dt*2,dt*2);
  if(t.z===z&&tx===0&&Math.abs(wrap(yaw-t.yaw))<.001)state.guide=null;
 }
 function walk(dt,i,u){
  const t=p.local,isDrop=drop&&u==='main';
  if(state.ladder){
   const a=state.ladder;
   a.elapsed=Math.min(pass,a.elapsed+dt);
   Object.assign(t,climbPose(a.from,a.down,a.elapsed));
   p.pitch=-.37*Math.sin(Math.PI*a.elapsed/pass);
   if(a.elapsed===pass){state.ramp=a.down;state.ladder=null;signal(state.ramp?'rampFoot':'galleryFoot');}
  }else if(state.work){
   const a=state.work;
   a.elapsed+=dt;
   if(a.elapsed>=inspection){
    state.inspected|=1<<a.index;state.work=null;
    signal(state.inspected===15?'jawsReady':'jawReady');
   }
  }else{
   if(state.guide)guided(t,dt,i);
   t.yaw=wrap(t.yaw+(i.lookX??0));
   const f=clamp(i.forward||0,-1,1),b=clamp(i.side||0,-1,1),k=dt*(state.ramp&&i.sprint?2.45:1.52)/Math.max(1,Math.hypot(f,b));
   const dx=(b*Math.cos(t.yaw)+f*Math.sin(t.yaw))*k,dz=(f*Math.cos(t.yaw)-b*Math.sin(t.yaw))*k;
   const legal=isDrop?(state.ramp?rampPoint:galleryPoint):apcPoint;
   if(legal(t.x+dx,t.z))t.x+=dx;
   if(legal(t.x,t.z+dz))t.z+=dz;
   t.y=level(t,state.ramp,isDrop);
  }
  p.yaw=wrap(s[u].yaw+t.yaw);
 }
 return {state,supports,checkTarget,guard,access,walk,focus,use,gallery,route:cabinRoute,
  get busy(){return transfer();},get step(){return gallery()&&!state.ramp?boardingStep(p.local.z):0;},
  get progress(){return state.ladder?state.ladder.elapsed/pass:state.work?state.work.elapsed/inspection:0;},
  get jaw(){return state.ramp?jawAt(p.local)?.index??null:null;}};
}
