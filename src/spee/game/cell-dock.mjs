// The accessory socket sits below the four switches. It shares the
// lighting circuit. The helmet monitor above it keeps its own selection.
import {clearLine} from './site.mjs';
export const DOCK_HEIGHT=.473;
export function cellDock({site,devices,gun,player:p,optics,powered,emit,interference=()=>false}){
 const start=devices.find(q=>q.first&&q.circuit==='lights');
 if(!start)return null;
 const s=Math.sin(start.yaw),c=Math.cos(start.yaw);
 const at={x:start.x+.39*c+.043*s,z:start.z-.39*s+.043*c,y:site.ground(start.x,start.z)+DOCK_HEIGHT};
 let progress=0,work=null,latch=false,contact=-1;
 const cells=()=>[optics.balance(),gun.trackerCharge];
 const status=()=>!powered()?'power':optics.light().interference||interference()?'emp':
  Math.min(...cells())>=99.5?'full':'ready';
 function focus(){
  if(p.vehicle||p.loader||p.tracker||p.latched||p.carry||p.climb||p.grip||p.down>0||p.pitch>-.085)return false;
  const dx=p.x-at.x,dz=p.z-at.z,depth=s*dx+c*dz,side=c*dx-s*dz;
  if(depth<.24||depth>1.92||Math.abs(side)>.99)return false;
  const dirX=Math.sin(p.yaw),dirZ=Math.cos(p.yaw),den=-s*dirX-c*dirZ;
  if(den<.42)return false;
  const t=depth/den,eye=p.y+(p.crouch?1.05:1.6);
  if(Math.abs(side+(dirX*c-dirZ*s)*t)>.51||Math.abs(eye+Math.tan(p.pitch)*t-at.y)>.207)return false;
  return clearLine(site,p,at,{y0:eye,y1:at.y});
 }
 function reset(){progress=0;work=null;}
 function step(dt,time,i,free){
  if(time>contact+dt+.001){reset();latch=false;}
  contact=time;
  if(!i.use){latch=false;reset();}
  if(!focus()){if(work)latch=true;reset();return false;}
  p.point=at;
  const why=status();
  if(work&&(!free||i.fire||i.grenade||i.secondary||i.reload||why!=='ready'||
   p.health<work.health||Math.hypot(p.x-work.x,p.z-work.z)>.22)){
   reset();latch=true;
  }
  p.prompt='cell_'+why;p.use=0;
  if(why!=='ready'||latch||!free||!i.use||i.fire||i.grenade||i.secondary||i.reload)return true;
  if(!work){
   const lowest=Math.min(...cells());
   work={x:p.x,z:p.z,health:p.health,elapsed:0,duration:1.12+(100-lowest)*.026};
   emit('dock',{...at,done:false});
  }
  work.elapsed+=dt;
  progress=Math.min(1,work.elapsed/work.duration);
  p.reach=.23;p.use=progress;p.useNeed=1;
  if(progress>=1){
   gun.rechargeTacticalCells();optics.resupply();latch=true;reset();
   p.prompt='cell_full';p.use=0;
   emit('dock',{...at,done:true});emit('checkpoint',{reason:'dock'});
  }
  return true;
 }
 function state(){
  const [light,tracker]=cells();
  return {at,light,tracker,status:status(),progress};
 }
 return {step,state};
}
