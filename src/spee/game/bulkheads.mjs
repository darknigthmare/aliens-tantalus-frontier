// Leaf poses and clearances for a pair of sliding panels or two hinged gates.
// The two pairs use the same local frame, progress and handle locations for touch and collision.
const abs=Math.abs,sin=Math.sin,cos=Math.cos,clamp=x=>Math.min(1,Math.max(0,x));
export const eased=k=>k*k*(3-2*k);
const full=d=>d.width*.5;
const world=(d,x,z)=>d.axis==='x'?{x:d.x+z,z:d.z-x}:{x:d.x+x,z:d.z+z};
export function leafPose(d,side,value=d.open){
 const w=full(d),k=eased(value);
 if(d.motion?.swing)return {x:side*w,z:0,yaw:side*k*1.52,offset:-side*w*.5};
 return {x:side*w*(.5+.95*k),z:0,yaw:0,offset:0};
}
export function latchPoint(d,side,face,value=d.open){
 const p=leafPose(d,side,value),a=p.offset-side*(full(d)*.5-.105),b=face*.136;
 return {...world(d,p.x+cos(p.yaw)*a+sin(p.yaw)*b,p.z-sin(p.yaw)*a+cos(p.yaw)*b),y:1.28};
}
export function doorSolids(d,value=d.open){
 const parts=[],add=(x,z,u,v)=>{
  const p=world(d,x,z),a=d.axis==='x'?v:u,b=d.axis==='x'?u:v;
  parts.push({id:'leaf-'+d.id,min:[p.x-a,0,p.z-b],max:[p.x+a,2.52,p.z+b]});
 };
 const w=full(d);
 if(d.welded||value<.002){add(0,0,w,.115);return parts;}
 if(!d.motion?.swing){
  const edge=eased(value)*w*.95,a=(edge+w)/2,r=(w-edge)/2;
  for(const s of [-1,1])add(s*a,0,r,.106);
 }else for(const s of [-1,1]){
  const p=leafPose(d,s,value),vx=cos(p.yaw),vz=-sin(p.yaw),n=10,b=w/n;
  for(let i=0;i<n;i++){
   const k=-s*b*(i+.5);
   add(p.x+vx*k,vz*k,abs(vx)*b/2+abs(vz)*.084,abs(vz)*b/2+abs(vx)*.084);
  }
 }
 return parts;
}
function pinched(d,value,actors,radius){
 const blocks=doorSolids(d,value);
 for(const a of actors){
  if(!a||a.aboard||a.hidden||(a.y??0)>2.52||abs(a.x-d.x)>3||abs(a.z-d.z)>3)continue;
  const r=a.radius??radius;
  for(const b of blocks){
   const dx=Math.max(b.min[0]-a.x,0,a.x-b.max[0]),dz=Math.max(b.min[2]-a.z,0,a.z-b.max[2]);
   if(dx*dx+dz*dz<r*r)return true;
  }
 }
 return false;
}
export function hasPressure(d){return d.interlocked||Math.abs(d.pressureDelta??0)>.035;}
export function locked(d){
 return d.welded||d.welding||hasPressure(d)||d.sealed||d.mode==='panel'&&!d.motion?.released&&!(d.held>0)||
  d.mode==='crank'&&!d.jacked;
}
export function fitMechanism(d,{swing=false,jammed=false,open=d.open}={}){
 d.motion={swing,jammed,velocity:0,released:false,blocked:false,hand:false};
 if(jammed)d.open=open;
 return d;
}
export function nearestGrip(doors,p){
 let score=Infinity,best=null;
 if(p.vehicle||p.loader||p.still>0||p.latched||p.climb||p.down>0||p.carry||p.lying)return null;
 for(const d of doors){
  if(!d.motion||locked(d)||d.open<.025&&!d.motion.jammed||Math.abs(p.x-d.x)>3||Math.abs(p.z-d.z)>3)continue;
  const face=Math.sign(d.axis==='x'?p.x-d.x:p.z-d.z)||1;
  for(const side of [-1,1]){
   const h=latchPoint(d,side,face);
   const dx=h.x-p.x,dz=h.z-p.z,dy=h.y-((p.y??0)+(p.crouch?1.05:1.66));
   const range=Math.hypot(dx,dz,dy),off=Math.atan2(dx,dz)-p.yaw;
   const angle=Math.acos(Math.min(1,Math.max(-1,cos(off)*cos(p.pitch??0)*Math.hypot(dx,dz)/range+sin(p.pitch??0)*dy/range)));
   const error=range+.82*angle;
   if(range>=.28&&range<1.32&&angle<.86&&error<score){
    best={door:d,side,face,point:h};score=error;
   }
  }
 }
 return best;
}
// Powered leaves obey the same swept clearance as a hand. A clutch disengaged by
// the marine stays where it stopped until it reaches a detent or a switch resets it.
export function stepDoor(d,want,dt,actors=[],rate=3.2,closing=2){
 const m=d.motion;
 if(!m){d.open=clamp(d.open+(want?rate:-closing)*dt);return;}
 if(d.welded){d.open=0;d.held=0;m.released=false;m.velocity=0;return;}
 if(m.hand)return;
 if(hasPressure(d))want=false;
 else if(m.jammed)return;
 const step=clamp(d.open+(want?rate:-closing)*dt);
 if(step===d.open)return;
 m.blocked=(!want||m.swing)&&pinched(d,step,actors,.36);
 if(!m.blocked)d.open=step;
 if(d.open===0&&!want)m.released=false;
}
export function gripController(doors,noise=()=>{}){
 let hand=null,nextSound=0;
 function release(p){
  if(hand){
   const m=hand.door.motion;m.hand=false;m.velocity=0;
   hand=null;
  }
  p.grip=null;
 }
 function step(p,dt,i,actors,move=null){
  nextSound=Math.max(0,nextSound-dt);
  if(!i.grasp||p.vehicle||p.loader||p.latched||p.down>0||p.hurt>.8||p.carry||i.fire||i.reload||i.jump){
   release(p);return false;
  }
  hand??=nearestGrip(doors,p);
  if(!hand)return false;
  const {door:d,side,face}=hand,m=d.motion;
  const here=latchPoint(d,side,face);
  if(locked(d)||Math.hypot(here.x-p.x,here.z-p.z)>1.59){release(p);return false;}
  m.hand=true;m.jammed=true;
  // Step towards the handle with the same swept collision as walking. The
  // sleeve never has to stretch across a whole doorway as the leaf rotates.
  if(move){
   const dx=here.x-p.x,dz=here.z-p.z,span=Math.hypot(dx,dz)||1;
   const shift=Math.min(dt*2.35,Math.max(0,span-.485));
   if(shift)move(p,dx*shift/span,dz*shift/span);
  }
  const inReach=!move||Math.hypot(here.x-p.x,here.z-p.z)<.645;
  const push=inReach?Math.min(1,Math.max(-1,i.forward||0)):0;
  const drag=(m.swing?.51:.66)*(1-.32*Math.sin(d.open*Math.PI));
  m.velocity+=(drag*push-m.velocity)*(1-Math.exp(-dt*5.8));
  const trial=clamp(d.open+m.velocity*dt);
  m.blocked=(m.swing||trial<d.open)&&pinched(d,trial,actors,.355);
  if(m.blocked){m.velocity=0;if(!nextSound){noise(d,'blocked');nextSound=.55;}}
  else if(Math.abs(trial-d.open)>1e-6){
   d.open=trial;
   if(!nextSound){noise(d,'scrape');nextSound=.34;}
   if(trial===0||trial===1){
    m.velocity=0;
    if(!m.swing)m.jammed=false;
    if(trial===0){d.held=0;m.released=false;}
    else d.held=Math.max(d.held,6);
    noise(d,'latch');
   }
  }
  p.grip={...latchPoint(d,side,face),side,face,inReach,id:d.id,blocked:m.blocked,force:Math.abs(push),open:d.open};
  p.reach=.25;
  return true;
 }
 return {get held(){return !!hand;},release,step};
}
export function motionRecord(d){
 const m=d.motion;
 return {id:d.id,open:d.open,hold:d.held??0,crank:d.crank??0,jacked:!!d.jacked,jammed:!!m.jammed,released:!!m.released};
}
export function restoreMotion(d,r){
 const number=(n,max=1)=>Number.isFinite(n)&&n>=0&&n<=max;
 if(!number(r.open)||!number(r.crank)||!number(r.hold,6.001)||!['jacked','jammed','released'].every(k=>typeof r[k]==='boolean')||
  r.jacked&&d.mode!=='crank'||r.released&&d.mode!=='panel'||d.welded&&r.open>0)throw Error('Invalid door position');
 Object.assign(d,{open:r.open,held:r.hold,crank:r.crank,jacked:r.jacked});
 Object.assign(d.motion,{jammed:r.jammed,released:r.released});
}
