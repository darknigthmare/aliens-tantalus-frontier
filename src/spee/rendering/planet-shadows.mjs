// Local hardpoints use the landing site's east/west frame. The terrain is
// rendered in the current camera tangent, including during lateral flight.
const sat=x=>Math.max(0,Math.min(1,x));

export function surfaceDay(f){
 const y=f.sun?.y??0;
 if(y<=0||f.skipPrimary)return 0;
 const clouds=f.atmosphere===false?null:f.air?.conditions;
 return sat(y*8)*sat(f.sunVisible??f.sunFlux??1)*
  (1-.4*(clouds?.cover??0)-.44*(clouds?.precipitation??0));
}
export function createHullShadows(T){
 const main=new T.Vector4(),car=new T.Vector4(),power=new T.Vector3();
 const uniforms={mainCast:{value:main},carCast:{value:car},castWeight:{value:power}};
 function project(slot,light,f,height){
  // Shadow direction and range follow the local star. Project onto the
  // tangent plane. The receiving mesh already contains the measured relief.
  const length=height/Math.max(.115,f.sun.y);
  slot.set(light.origin.x-f.sun.x*length,light.origin.z-f.sun.z*length,
   light.forward.x,light.forward.z);
  const k=Math.hypot(slot.z,slot.w)||1;
  slot.z/=k;slot.w/=k;
 }
 function update(f,ship,apc){
  power.set(0,0,0);
  const direct=surfaceDay(f);
  if(!direct||!ship.present&&!apc.present)return;
  const depth=f.airborne?Math.max(0,f.heightM):0;
  if(ship.present&&depth<148){
   project(main,ship,f,3.98+depth);
   power.x=.66*direct*sat((148-depth)/125);
   power.z=Math.min(3.2,(depth+3.98)*Math.min(.2,f.sunRadiusRad??.00465));
  }
  if(apc.present){
   project(car,apc,f,1.22);power.y=direct*.58;
  }
 }
 return {uniforms,update};
}

export const vehicleShade=`
 uniform vec4 mainCast,carCast;
 uniform vec3 castWeight;
 float planform(vec2 p,vec2 span){
  vec2 q=abs(p)-span;
  return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.);
 }
 vec2 hullSpace(vec2 world,vec4 centre){
  vec2 delta=world-centre.xy;
  return vec2(dot(delta,vec2(centre.w,-centre.z)),dot(delta,centre.zw));
 }
 float vehicleSun(vec2 world,float pixel){
  float occlusion=0.;
  if(castWeight.x>0.){
   vec2 p=hullSpace(world,mainCast);
   // Cargo keel, tapering bow, broad engines, wing pods and twin tail.
   float hull=planform(p+vec2(0.,1.2),vec2(2.07,6.65))-.23;
   hull=min(hull,planform(p-vec2(0.,6.9),vec2(.65,2.4))-.27);
   hull=min(hull,planform(p-vec2(0.,4.7),vec2(4.63,1.84))-.34);
   hull=min(hull,planform(vec2(abs(p.x)-4.5,p.y-4.9),vec2(.84,1.53))-.18);
   hull=min(hull,planform(p+vec2(0.,9.2),vec2(.76,3.28))-.22);
   float softness=.21+castWeight.z+pixel;
   occlusion=castWeight.x*(1.-smoothstep(-softness,softness,hull));
  }
  if(castWeight.y>0.){
   vec2 p=hullSpace(world,carCast);
   float hull=planform(p,vec2(1.37,3.67))-.28;
   float t=.17+pixel;
   occlusion=max(occlusion,castWeight.y*(1.-smoothstep(-t,t,hull)));
  }
  return 1.-occlusion;
 }
`;

// One draped ellipse per Marine, animal or worker. Keep the centre near the
// feet, lengthen along the star's bearing, and shrink the silhouette when down.
export function footLight(out,f,rotation){
 const power=surfaceDay(f);
 if(power<.001)return out.set(0,0,0);
 out.copy(f.sun).applyMatrix3(rotation);
 const k=-power/Math.max(.33,out.y);
 out.x*=k;out.z*=k;out.y=power;
 return out;
}
export function actorShade(v,light,length){
 if(!light||v.down)return {yaw:v.yaw??0,reach:0};
 const height=length<1.2&&'order' in v?v.aid>0||v.order==='cover'&&v.travel==='arrived'?1.08:1.72:length*.68;
 const reach=Math.round(Math.hypot(light.x,light.z)*height*12)/12;
 return {reach,yaw:reach>0?Math.round(Math.atan2(light.x,light.z)*48)/48:v.yaw??0};
}
