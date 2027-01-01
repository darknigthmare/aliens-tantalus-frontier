// VESTA-6 vertical service shaft. A/B/D have 3.4 m headroom, the C hangar has 10 m.
// The intervening spaces allow for a 1 m plenum, guides and deck structure.
import {LIFT_DECKS,LIFT_STEP,LIFT_TOP} from './devices.mjs';
export const HEIGHTS=Object.freeze({A:15.4,B:11,C:0,D:-4.4});
const v=Object.freeze;
export const CAB=v({
 x:0,z:-3.33,width:3.14,height:2.79,back:-4.62,front:-2.04,landing:-1.84,
 halfGate:.86,halfWall:1.55,threshold:.21
});
export const LIFT_BUTTONS=v([
 ...LIFT_DECKS.map((id,i)=>v({id,x:0,y:LIFT_TOP-LIFT_STEP*i,z:-4.461,yaw:0,inside:true})),
 v({id:'spread',x:.36,y:1.46,z:-4.461,yaw:0,inside:true}),
 v({id:'shut',x:.36,y:1.17,z:-4.461,yaw:0,inside:true}),
 v({id:'reset',x:-.36,y:1.46,z:-4.461,yaw:0,inside:true}),
 v({id:'stop',x:-.36,y:1.17,z:-4.461,yaw:0,inside:true}),
 ...[1,-1].map(s=>v({id:'call',x:s*1.206,y:1.35,z:-1.69,yaw:0,inside:false}))
]);
const has=k=>LIFT_DECKS.includes(k),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const speed=3.64,accel=2.18;
const close=(a,b)=>Math.abs(a-b)<.00001;
const states=['idle','opening','hold','closing','moving','level'];
const inside=(p,r=0)=>!!p&&Math.abs(p.x)<CAB.halfWall-r&&p.z>=CAB.back+r&&p.z<CAB.front-r;
const stopped=c=>c.phase!=='moving'&&close(c.y,HEIGHTS[c.at]);
const ease=n=>n*n*(3-2*n);
export function liftThreshold(c,deck){
 if(!stopped(c)||deck!==c.at)return 0;
 return CAB.halfGate*ease(Math.min(c.landing,c.door));
}
const box=(name,x,z,w,d,y=0,h=2.88)=>({id:'lift:'+name,min:[x-w*.5,y,z-d*.5],max:[x+w*.5,y+h,z+d*.5],mat:'metal'});
export function cabinWalls(){
 const {halfGate:a,halfWall:b,front,landing,back}=CAB;
 const solids=[box('rear',0,back,b*2,.18),box('case',-1.11,-4.05,.48,.635,.01,.68)];
 for(const i of [-1,1]){
  solids.push(box('wall'+i,i*b,(back+landing)/2,.16,landing-back),
   box('frame'+i,i*(b+a)/2,(landing+front)/2,b-a,landing-front+.19));
 }
 return solids;
}
export function liftBarriers(c,deck,passenger=false){
 const half=CAB.halfGate,gap=passenger&&(!stopped(c)||deck!==c.at)?0:liftThreshold(c,deck);
 if(gap>=half-1e-4)return [];
 return [-1,1].map(i=>box('shutter'+i,i*(half+gap)*.5,(CAB.landing+CAB.front)*.5,half-gap,CAB.landing-CAB.front+.123));
}
export function liftAim(p,car,deck){
 if(!p||p.lying||p.still>0||p.grip||p.vehicle||p.loader)return null;
 const seated=inside(p)&&(car.s.rider||car.s.at===deck&&stopped(car.s));
 let best=null,angle=.19;
 const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),cp=Math.cos(p.pitch),sp=Math.sin(p.pitch);
 for(const q of LIFT_BUTTONS){
  if(q.inside!==seated||p.z<q.z+.08)continue;
  const dx=q.x-p.x,dy=q.y-1.66,dz=q.z-p.z,dist=Math.hypot(dx,dy,dz);
  if(dist>2.65)continue;
  const a=Math.acos(clamp((dx*sy*cp+dy*sp+dz*cy*cp)/dist,-1,1));
  if(a<angle&&dist*a<(seated?.175:.34)){
   best={type:'lift',id:q.id,deck:has(q.id)?q.id:null,panel:q};angle=a;
  }
 }
 return best;
}
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
function validate(c){
 if(c?.version!==1||!has(c.at)||c.target!==null&&!has(c.target)||!Array.isArray(c.queue)||
  new Set(c.queue).size!==c.queue.length||!c.queue.every(has)||!states.includes(c.phase)||
  !['rider','main','emergency','backup','obstructed'].every(k=>typeof c[k]==='boolean')||
  !finite(c.door,0,1)||!finite(c.landing,0,1)||!finite(c.t,0,10000000)||
  !finite(c.y,HEIGHTS.D,HEIGHTS.A)||!finite(c.v,-speed-.001,speed+.001)||
  !finite(c.dwell,0,8)||!Number.isSafeInteger(c.stops)||c.stops<0)throw Error('Invalid lift record');
 if(c.phase==='moving'){
  if(!c.target||c.at===c.target||c.door||c.landing||c.queue.includes(c.target)||
   (c.y-HEIGHTS[c.at])*(c.y-HEIGHTS[c.target])>1e-6||c.v*(HEIGHTS[c.target]-c.y)<-.001)throw Error('Invalid lift route');
 }else if(!stopped(c)||c.target||c.v||c.phase==='level'&&(c.door||c.landing))throw Error('Unlevelled lift');
 if(c.rider&&!['closing','moving','level'].includes(c.phase))throw Error('Invalid lift passenger');
}
function newCar(deck){
 if(!has(deck))throw Error('Invalid deck');
 return {version:1,at:deck,target:null,queue:[],phase:'hold',t:0,dwell:4.7,y:HEIGHTS[deck],v:0,
  door:1,landing:1,rider:false,main:true,emergency:false,backup:false,obstructed:false,stops:0};
}
export function createLift(saved=null,{deck='B',signal=()=>{},mains=()=>true}={}){
 const s=saved?structuredClone(saved):newCar(deck);
 validate(s);
 let press=null,ring=0,previousPower=null;
 const power=()=>!s.emergency&&(s.main&&mains()||s.backup);
 const mode=k=>{s.phase=k;s.t=0;};
 const tell=(what,extra={})=>signal('lift',{what,deck:s.at,x:0,z:CAB.front,...extra});
 const result=(ok,reason=null)=>({ok,reason});
 const index=()=>LIFT_DECKS.reduce((a,b)=>Math.abs(HEIGHTS[a]-s.y)<Math.abs(HEIGHTS[b]-s.y)?a:b);
 const local=(site,p)=>inside(p)&&(s.rider||s.at===site&&stopped(s));
 function release(){
  if(!stopped(s)||s.phase==='level')return false;
  s.dwell=Math.max(s.dwell,2.4);
  if(s.phase!=='opening'&&(s.door<1||s.landing<1)){tell('opening');mode('opening');}
  else if(s.door===1&&s.landing===1)mode('hold');
  return true;
 }
 function request(id){
  if(!has(id))return result(false,'deck');
  if(stopped(s)&&s.at===id){release();return result(true,'here');}
  if(s.target===id||s.queue.includes(id))return result(true,'queued');
  s.queue.push(id);tell('queued',{to:id});
  if(s.phase==='hold')s.dwell=Math.min(.76,s.dwell);
  return result(true);
 }
 function push(id,site,p,{blocked=false}={}){
  if(!has(site))return result(false,'deck');
  const rider=local(site,p);
  if(id==='call'?rider||!LIFT_BUTTONS.some(q=>!q.inside&&Math.hypot(q.x-p.x,q.z-p.z)<2.7):!rider)return result(false,'reach');
  press=id;ring=.23;tell('button',{id});
  if(id==='stop'){
   s.emergency=true;s.backup=false;tell('stop');return result(true);
  }
  if(id==='reset'||!power()&&id==='call'&&!s.rider){
   s.emergency=false;s.backup=!(s.main&&mains());tell('reset');
   if(id==='reset')return result(true);
  }
  if(!power())return result(false,'off');
  if(id==='call')return request(site);
  if(id==='spread')return result(release(),'doors');
  if(id==='shut'){
   if(!stopped(s)||s.phase==='level')return result(false,'doors');
   s.dwell=0;return result(true);
  }
  if(blocked&&id!==site)return result(false,'sealed');
  return request(id);
 }
 function obstruction(site,actors,dt){
  if(site!==s.at)return false;
  const edge=ease(Math.max(0,Math.min(s.door,s.landing)-dt*1.72))*CAB.halfGate;
  for(const a of actors){
   if(!a||a.hidden||a.aboard||a.y>2.42)continue;
   const r=(a.radius??.34)+.09;
   if(Math.abs(a.x)>CAB.halfGate+r||a.z<CAB.front-r||a.z>CAB.landing+r)continue;
   if(Math.abs(a.x)+r>=edge)return true;
  }
  return false;
 }
 function slice(dt,site,p,actors){
  ring=Math.max(0,ring-dt);
  const on=power();
  if(previousPower!==on){
   if(previousPower!==null)tell(on?'online':'brake');
   previousPower=on;
  }
  if(!on){
   if(s.phase==='moving'){
    const v=s.v,dist=HEIGHTS[s.target]-s.y;
    s.v=Math.abs(v)<=dt*9.5?0:Math.sign(v)*(Math.abs(v)-dt*9.5);
    if(Math.abs(s.v*dt)<Math.abs(dist))s.y+=s.v*dt;
    else s.v=0;
   }
   return;
  }
  s.t=Math.min(10000000,s.t+dt);
  if(s.phase==='moving'){
   const aim=HEIGHTS[s.target],left=aim-s.y;
   const limit=Math.min(s.backup?1.52:speed,Math.sqrt(Math.abs(left)*accel*2));
   const want=Math.sign(left)*limit;
   s.v+=clamp(want-s.v,-accel*dt,accel*dt);
   const shift=s.v*dt;
   if(Math.abs(shift)>=Math.abs(left)||Math.abs(left)<.0002){
    s.y=aim;s.v=0;s.at=s.target;s.target=null;s.stops++;
    mode('level');tell('level');
   }else s.y+=shift;
   return;
  }
  if(s.phase==='level'){
   // An unloaded deck cannot be seen through either pair of shutters. Only a
   // travelling player asks the world to stream another deck before the brake releases.
   if(s.t>=.36&&(!s.rider||s.at===site)){
    s.rider=false;s.dwell=3.15;mode('opening');tell('arrival');
   }
   return;
  }
  if(s.phase==='opening'){
   s.landing=clamp(s.landing+dt*1.29,0,1);
   if(s.landing>.12)s.door=clamp(s.door+dt*1.39,0,1);
   if(s.landing===1&&s.door===1)mode('hold');
   return;
  }
  if(s.phase==='hold'){
   s.dwell=Math.max(0,s.dwell-dt);
   if(s.obstructed||!s.dwell){
    s.obstructed=obstruction(site,[p,...actors],1);
    if(s.obstructed)s.dwell=Math.max(s.dwell,.6);
    else if(!s.dwell){mode('closing');tell('closing');}
   }
   return;
  }
  if(s.phase==='closing'){
   if(obstruction(site,[p,...actors],dt)){
    s.obstructed=true;s.dwell=2;tell('jam');mode('opening');return;
   }
   s.door=clamp(s.door-dt*1.43,0,1);
   if(s.door<.87)s.landing=clamp(s.landing-dt*1.32,0,1);
   if(!s.door&&!s.landing){mode('idle');tell('locked');}
   return;
  }
  if(s.phase==='idle'&&s.queue.length&&s.t>=.18){
   if(s.queue[0]===s.at){s.queue.shift();release();return;}
   s.target=s.queue.shift();s.rider=site===s.at&&inside(p);
   mode('moving');tell('run',{to:s.target});
  }
 }
 function step(dt,{site=s.at,player=null,actors=[]}={}){
  if(!has(site)||!finite(dt,0,10))throw Error('Invalid lift step');
  for(let n=dt;n>1e-8;n-=.02)slice(Math.min(.02,n),site,player,actors);
  return arrival(site);
 }
 function arrival(deck){return s.rider&&s.phase==='level'&&s.at!==deck?s.at:null;}
 function anchor(p){
  if(!p||!inside(p))return null;
  return {x:p.x,y:p.y??0,z:p.z,yaw:p.yaw??0,pitch:p.pitch??0};
 }
 function position(space,deck=null){
  return {...space,y:space.y+s.y-(deck?HEIGHTS[deck]:0)};
 }
 return {
  s,power,nearest:index,arrival,step,request,push,anchor,position,inside:local,
  get last(){return ring?press:null;},
  get locked(){return !s.landing&&!s.door;},
  get running(){return s.phase==='moving'&&Math.abs(s.v)>.001;},
  setPower(on){s.main=!!on;if(s.main)s.backup=false;},
  barriers:deck=>liftBarriers(s,deck,s.rider),
  checkpoint(){validate(s);return structuredClone(s);}
 };
}
