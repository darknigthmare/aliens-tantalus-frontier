// Lift 03. All coordinates here are metres relative to the Vesta's two keels.
// A capture is acquired outside the shutters and carries the entry velocity.
import {V,sub,add,mul,finiteVector,norm,cross,bound,wrap,steering,localDirection,globalDirection} from './orbital-mechanics.mjs';
export const BERTH=Object.freeze(V(0,-16,49));
export const CAPTURE=Object.freeze(V(0,-36,49));
export const STATION=Object.freeze(V(-127,-68,-208));
export const BERTH_TIME=47;
export const CATCH_TIME=6;
const LIFT_END=14.5;
export const RECOVERY_TIME=LIFT_END+CATCH_TIME;
const limit=(t,a,b)=>bound((t-a)/(b-a),0,1);
const smooth=u=>u*u*(3-2*u);
const speed=(u,dt)=>6*u*(1-u)/dt;

export function carrierAligned(s,yaw,pitch){
 return Math.abs(wrap(yaw-s.yaw))<=.16&&Math.abs(s.pitch-pitch)<=.14&&Math.abs(s.roll)<=.18;
}
export function readyToLatch(p){
 return p.rangeM<=4&&p.speedMps<=1.3;
}
export function validCatch(q){
 return q&&finiteVector(q.pos)&&finiteVector(q.relative)&&
  norm(sub(q.pos,CAPTURE))<=4&&norm(q.relative)<=1.3&&
  Math.abs(q.yaw)<=.16&&Math.abs(q.pitch)<=.14&&Math.abs(q.roll)<=.18&&[q.yaw,q.pitch,q.roll].every(Number.isFinite);
}
export function hangarState(mode,g){
 const out=mode==='undock',moving=out||mode==='dock',atRest=mode==='berth'||mode==='transfer'||mode==='fold';
 const a=moving?(out?g.elapsed:g.durationS-g.elapsed):atRest?0:BERTH_TIME;
 // Once the tail has cleared the bay, close the bay against debris.
 // A manual catch opens it during the alignment window.
 const panel=smooth(limit(a,3,8))*(1-smooth(limit(a,23,28)));
 const open=g?.capture?panel*smooth(limit(g.elapsed,0,5)):panel;
 const support=1-smooth(limit(a,0,3)),lift=smooth(limit(a,8,LIFT_END));
 const phase=!moving?atRest?'secured':'clear':a<3?out?'unlock':'lock':a<8?out?'open':'close':
  a<LIFT_END?out?'lower':'raise':g.capture?'catch':a>23&&a<28?out?'close':'open':out?'depart':'rendezvous';
 return {moving,out,phase,open,support,lift,rollIn:g?.capture?1-smooth(limit(g.elapsed,0,CATCH_TIME)):0};
}
// Both the head-up display and the illuminated wall repeat the same interlock.
const legend={
 secured:['Arrimé','Secured'],clear:['Sas libre','Port free'],unlock:['Retrait des appuis','Releasing cradle'],
 lock:['Verrouillage','Securing cradle'],open:['Ouverture','Outer doors opening'],close:['Fermeture','Outer doors closing'],
 lower:['Descente','Lowering'],raise:['Remontée','Lifting'],catch:['Capture','Capture'],
 depart:['Dégagement','Clearing bay'],rendezvous:['Rendez-vous','Rendezvous']
};
export const hangarLegend=(phase,fr)=>legend[phase][fr?0:1];
export function liftPose(elapsed,out,capture){
 if(capture&&elapsed<CATCH_TIME){
  const u=limit(elapsed,0,CATCH_TIME),error=sub(capture.pos,CAPTURE);
  const pos=add(add(CAPTURE,error,1-smooth(u)),capture.relative,CATCH_TIME*u*(1-u)**2);
  const relative=add(mul(error,-speed(u,CATCH_TIME)),capture.relative,(1-u)*(1-3*u));
  return {pos,relative};
 }
 const a=out?elapsed:(capture?RECOVERY_TIME:BERTH_TIME)-elapsed;
 const h=limit(a,8,LIFT_END),l=limit(a,LIFT_END,22.5),k=limit(a,20.5,BERTH_TIME);
 const track=V(STATION.x,0,STATION.z-BERTH.z);
 const rise=CAPTURE.y-BERTH.y,drop=STATION.y-CAPTURE.y;
 const pos=add(V(0,BERTH.y+rise*smooth(h)+drop*smooth(l),BERTH.z),track,smooth(k));
 const dv=add(V(0,rise*speed(h,LIFT_END-8)+drop*speed(l,8)),track,speed(k,BERTH_TIME-20.5));
 return {pos,relative:mul(dv,out?1:-1)};
}

// Coarse collision volumes measured on the hull, radiators, dorsal tower,
// antenna and bay. The manual approach target is below the closed doors.
const plates=[
 [19.9,-7.95,12,-91,104],[45.5,3.8,10.5,-65,-18],
 [9.5,10,19,43,61],[7.2,17,39,42,52],[18.85,-20.2,-3,29,67]
];
const components=['x','y','z'];
// The vehicle reference lies on the gear plane. Project its entire occupied
// volume onto the carrier axes, including the tail and any pitch or bank.
export function carrierExtents(f,s,axes){
 const convert=dir=>localDirection(axes,globalDirection(f.axes,dir));
 const z=steering(s.yaw,s.pitch),right=steering(s.yaw+Math.PI/2),up=cross(z,right);
 const x=add(mul(right,Math.cos(s.roll)),up,Math.sin(s.roll));
 const basis=[convert(x),convert(cross(z,x)),convert(z)];
 const min=V(),max=V(),dims=[[-8.9,8.9],[0,7.8],[-14.6,10.35]];
 for(const k of components)for(let i=0;i<3;i++){
  const t=basis[i][k],a=dims[i][0]*t,b=dims[i][1]*t;
  min[k]+=Math.min(a,b);max[k]+=Math.max(a,b);
 }
 return {min,max};
}
// Continuous segment against expanded boxes. Only a slow contact rebounds.
// A prior save inside a plate is ejected towards its nearest face.
export function carrierImpact(from,to,extents){
 const travel=sub(to,from);
 let first=null;
 for(const [w,bottom,top,a,b] of plates){
  const low=sub(V(-w,bottom,a),extents.max),high=sub(V(w,top,b),extents.min);
  let start=-Infinity,end=Infinity,axis,side,closest=Infinity,insideAxis,insideSide;
  for(const k of components){
   const l=low[k]-from[k],h=high[k]-from[k],step=travel[k];
   if(-l<closest){closest=-l;insideAxis=k;insideSide=-1;}
   if(h<closest){closest=h;insideAxis=k;insideSide=1;}
   if(Math.abs(step)<1e-10){
    if(l>0||h<0){end=-1;break;}
    continue;
   }
   const enter=step>0?l/step:h/step;
   if(enter>start){start=enter;axis=k;side=step>0?-1:1;}
   end=Math.min(end,step>0?h/step:l/step);
  }
  if(end<0||start>Math.min(end,1)||first&&start>=first.t)continue;
  const t=Math.max(start,0),pos=add(from,travel,t),normal=V();
  if(start<0){axis=insideAxis;side=insideSide;}
  normal[axis]=side;pos[axis]=(side<0?low:high)[axis]+.35*side;
  first={t,pos,normal};
 }
 return first;
}
