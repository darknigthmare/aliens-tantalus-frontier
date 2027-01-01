// The visitors' gallery and the wreck share an axial airlock. Its reference
// is the mouth of the real collar. +Z points into the ship and +X is port.
import {V,bound,wrap,add} from './orbital-mechanics.mjs';
const cabinet=(id,x,z,width=.8,depth=1.5)=>({id,x,z,width,depth});
const fixed=plan=>Object.freeze({...plan,fixtures:Object.freeze(plan.fixtures.map(o=>Object.freeze(o)))});
export const ORBITAL_GALLERIES=Object.freeze({
 port:fixed({width:6.5,length:20,height:3.85,hatch:8.8,fixtures:[
  cabinet('fuel',2.4,5.75,1,2.4),cabinet('patch',-2.37,12.7,1.18,2.5),cabinet('registry',0,18.86,2.8,1.25)
 ]}),
 wreck:fixed({width:4.85,length:15.5,height:3.12,hatch:6.15,fixtures:[
  cabinet('breaker',-1.68,3.8,.82,1.4),cabinet('seal',1.72,8.83,.9,1.7),cabinet('recorder',0,14.4,1.5,1.05)
 ]})
});
const exit=cabinet('exit',0,.08,2,.08);
export const walkOrigin=q=>V(q.pos.x-q.endM,q.pos.y-1.55,q.pos.z);
export const corridorEye=(q,w)=>add(walkOrigin(q),V(w.z,1.59,-w.x));
export const startWalk=()=>({x:0,z:1.55,yaw:0,pitch:0,guide:null,air:160});
export const openHatch=(q,records)=>q.id==='port'||records.known('breaker');
export function clearVisitor(q,m,x,z,r=.33){
 const plan=ORBITAL_GALLERIES[q.id];
 if(Math.abs(x)>plan.width/2-r||z<.38||z>plan.length-r)return false;
 if(Math.abs(z-plan.hatch)<.28+r&&(!openHatch(q,m)||Math.abs(x)>1.24-r))return false;
 if(z<2.1&&Math.abs(x)>1.2-r)return false;
 if(q.id==='port'&&((z<4.2+r&&Math.abs(x)>1.86-r)||Math.abs(z-15.21)<.91+r&&x<-1.82+r))return false;
 return !plan.fixtures.some(k=>Math.abs(k.x-x)<k.width/2+r&&Math.abs(k.z-z)<k.depth/2+r);
}
function pending(q,m){
 const tasks=ORBITAL_GALLERIES[q.id].fixtures;
 return tasks.find(k=>!m.known(k.id))??exit;
}
const point=(q,id)=>id==='exit'?exit:ORBITAL_GALLERIES[q.id].fixtures.find(j=>j.id===id);
export function verifyVisitor(q,m,w){
 if(!ORBITAL_GALLERIES[q?.id]||!w||![w.x,w.z,w.yaw,w.pitch,w.air].every(Number.isFinite)||
  !clearVisitor(q,m,w.x,w.z)||Math.abs(w.yaw)>Math.PI+.001||Math.abs(w.pitch)>1.4||
  w.air<=0||w.air>160||w.guide!==null&&!point(q,w.guide))throw Error('Invalid orbital visitor');
}
export function visitFocus(q,m,w){
 const candidates=[exit,...ORBITAL_GALLERIES[q.id].fixtures];
 const dir=[Math.sin(w.yaw),Math.cos(w.yaw)];
 let nearest=null,best=2.72;
 for(const k of candidates){
  const x=k.x-w.x,z=k.z-w.z,d=Math.hypot(x,z);
  if(d>=best||d>.82&&(x*dir[0]+z*dir[1])<d*.26)continue;
  if(!openHatch(q,m)&&Math.sign(w.z-ORBITAL_GALLERIES[q.id].hatch)!==Math.sign(k.z-ORBITAL_GALLERIES[q.id].hatch))continue;
  nearest=k;best=d;
 }
 const next=pending(q,m);
 return {focus:nearest?.id??null,next:next.id,remainingM:Math.hypot(next.x-w.x,next.z-w.z),guide:w.guide,air:w.air};
}
export function walkVisitor(q,m,w,dt,i){
 if(q.id==='wreck')w.air=Math.max(0,w.air-dt);
 const axis=n=>Number.isFinite(n)?bound(n):0;
 let dx=0,dz=0;
 const a=axis(i.forward),b=axis(i.side);
 const yaw=Number.isFinite(i.visitYaw)?wrap(i.visitYaw):w.yaw,pitch=Number.isFinite(i.visitPitch)?bound(i.visitPitch,-1.34,1.34):w.pitch;
 if(a||b||Math.abs(wrap(yaw-w.yaw))>.00001||Math.abs(pitch-w.pitch)>.00001)w.guide=null;
 w.yaw=yaw;w.pitch=pitch;
 const target=point(q,w.guide);
 if(target){
  const area=ORBITAL_GALLERIES[q.id];
  const dest=target.id==='exit'?1.26:Math.min(area.length-2.6,target.z);
  // First reach the centre line. Don't cut diagonally through a console,
  // rail or the steel edges of a partially open bulkhead.
  const goal=Math.abs(w.x)>.015?{x:-w.x,z:0}:{x:-w.x,z:dest-w.z};
  const d=Math.hypot(goal.x,goal.z);
  const desired=d>.08?Math.atan2(goal.x,goal.z):Math.atan2(target.x-w.x,target.z-w.z);
  const turn=wrap(desired-w.yaw);
  w.yaw=wrap(w.yaw+bound(turn,-dt*3.4,dt*3.4));
  w.pitch*=Math.exp(-5*dt);
  if(d<=.03&&Math.abs(turn)<.03)w.guide=null;
  else if(Math.abs(turn)<.72||d<=.08){
   const f=Math.min(1,dt*2.35/Math.max(.00001,d));dx=goal.x*f;dz=goal.z*f;
  }
 }else{
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const speed=(i.sprint?3.5:2.08)*dt/Math.max(1,Math.hypot(a,b));
  dx=(a*s+b*c)*speed;dz=(a*c-b*s)*speed;
 }
 if(clearVisitor(q,m,w.x+dx,w.z))w.x+=dx;
 if(clearVisitor(q,m,w.x,w.z+dz))w.z+=dz;
}
