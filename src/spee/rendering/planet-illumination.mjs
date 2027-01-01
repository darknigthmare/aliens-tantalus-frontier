import {createHullShadows,vehicleShade} from './planet-shadows.mjs';
import {createLandingBeams} from './planet-beams.mjs';

const sat=x=>Math.max(0,Math.min(1,x));
const ship={name:'dropship',height:3.88,lateral:1.55,nose:7.32,reach:204,bend:.245,angle:.582,cd:316,colour:0xf4f7ff};
const car={name:'apc',height:.525,lateral:.82,nose:4.15,reach:61,bend:.102,angle:.59,cd:141,colour:0xffefd8};

// When six or more nearby action lights compete for the last two slots, a
// secondary headlamp can still illuminate the land without another shadow map.
export const vehicleProjection=`
 ${vehicleShade}
 uniform vec4 spareOrigin,spareAxis;
 vec3 spareLamp(vec3 pos,vec3 up){
  vec3 delta=pos-spareOrigin.xyz;
  float d=max(.3,length(delta));
  if(d>=spareAxis.w)return vec3(0.);
  vec3 ray=delta/d;
  float cone=smoothstep(.842,.991,dot(ray,spareAxis.xyz));
  float reach=1.-smoothstep(.59,1.,d/spareAxis.w);
  float illuminance=cone*reach*spareOrigin.w/(1.+pow(d,1.52));
  return vec3(.32,.311,.297)*max(.0,-dot(ray,up))*min(240.,illuminance);
 }
`;
export const vehicleLightPass=`
 if(rangeM<390.){
  vec3 tangent=surfaceBasis*vSurfaceDelta;
  if(castWeight.x+castWeight.y>0.){
   float ds=clamp(footprint/inverseRadius,.008,2.1);
   outgoingLight*=vehicleSun(tangent.xz,ds);
  }
  if(spareOrigin.w>0.){
   vec3 localUp=normal*mat3(viewMatrix);
   outgoingLight+=diffuseColor.rgb*spareLamp(tangent,localUp);
  }
 }
`;

function projector(T,spec){
 const euler=new T.Euler(0,0,0,'YXZ'),orientation=new T.Quaternion(),offset=new T.Vector3();
 const origin=new T.Vector3(),position=new T.Vector3(),axis=new T.Vector3(),forward=new T.Vector3(),side=new T.Vector3();
 const source={origin,position,axis,forward,side,spec,present:false,cd:0,reach:0,score:0,active:false};
 source.place=(f,v,local,power)=>{
  const air=local==null;
  if(air)origin.set(0,f.altitudeM,0);
  else origin.set(v.x,v.y,v.z).applyMatrix4(local.frame);
  const height=air?Math.max(0,f.heightM):0;
  orientation.setFromEuler(euler.set(air?-(f.pitch??0):v.pitch??0,v.yaw||0,v.roll||0,'YXZ'));
  forward.set(0,0,1).applyQuaternion(orientation);
  side.set(1,0,0).applyQuaternion(orientation);
  offset.set(0,spec.height,spec.nose).applyQuaternion(orientation);
  const dip=spec.bend+(air?Math.min(.33,height*.005):0);
  axis.set(0,-dip,1).normalize().applyQuaternion(orientation);
  if(local){
   offset.applyMatrix3(local.rotation);
   forward.applyMatrix3(local.rotation);side.applyMatrix3(local.rotation);
   axis.applyMatrix3(local.rotation);
  }
  position.copy(origin).add(offset);
  const distance=origin.distanceTo(f.camera.position);
  source.present=distance<365;
  if(!source.present||!v.lights||v.lost)return;
  source.reach=spec.reach;
  const near=air?sat((spec.reach-height)*.024):sat((spec.reach+49-distance)/32);
  source.cd=power*near*spec.cd*(air?1+Math.min(70,height*.23+height*height*.0085):1);
  source.active=source.cd>.05;
  source.score=source.active?source.cd/(1+distance*distance):0;
 };
 return source;
}

export function createPlanetIllumination(T,scene,getSite){
 const main=projector(T,ship),apc=projector(T,car),casters=createHullShadows(T);
 const lamps=[0,1].map(i=>{
  const lamp=new T.SpotLight(0xffefd7,0,158,.56,.67,1.52);
  lamp.name='surface-headlight-'+i;lamp.target.name=lamp.name+'-target';
  return lamp;
 });
 const spareOrigin={value:new T.Vector4()},spareAxis={value:new T.Vector4()};
 const surface={...casters.uniforms,spareOrigin,spareAxis};
 const local={frame:new T.Matrix4(),rotation:new T.Matrix3()};
 const points=[];
 let batch=null,chosen=null,spare=null,closed=false,priorSite=null,role=null,scan=0;
 function set(lamp,q){
  if(!q){
   lamp.intensity=0;
   if(lamp.parent)scene.remove(lamp,lamp.target);
   return;
  }
  const {position,axis,reach,spec,cd}=q;
  lamp.position.copy(position);lamp.target.position.copy(position).addScaledVector(axis,16);
  lamp.color.set(spec.colour);lamp.angle=spec.angle;lamp.distance=reach;lamp.intensity=cd;
  if(!lamp.parent)scene.add(lamp,lamp.target);
 }
 function budget(site,f){
  // Scene-local actor lights are reused between shots. Rescan on arrival,
  // when changing seats and occasionally when characters or facilities load.
  if(site!==priorSite||role!==f.role||scan--<=0){
   priorSite=site;role=f.role;scan=34;points.length=0;
   scene.traverse(o=>{if(o.isPointLight)points.push(o);});
  }
  let n=8;
  for(const light of points)if(light.visible&&light.intensity>.001&&light.parent)n--;
  return n;
 }
 function update(f){
  if(closed)return;
  chosen=spare=null;main.active=apc.active=main.present=apc.present=false;
  main.score=apc.score=0;spareOrigin.value.w=0;
  const valid=!f.skipPrimary&&f.camera&&f.body?.landable!==false&&
   f.body?.kind!=='star'&&f.body?.kind!=='gas'&&f.body?.kind!=='gas_giant';
  const site=valid&&!f.airborne?getSite?.():null;
  const away=valid&&f.airborne&&f.role==='ship'&&!f.traveling&&!f.moored&&f.heightM<205;
  const power=1-.77*sat((f.sun?.y??0)*2.7)*sat(f.sunVisible??1);
  if(site&&site.body.id===f.body.id){
   local.frame.set(...site.land.relative(f));
   local.rotation.setFromMatrix4(local.frame);
   const {state:s}=site;
   main.place(f,s.main,local,power);
   if(s.apc&&site.motors.liftState?.phase==='deployed')apc.place(f,s.apc,local,power);
  }else if(away)main.place(f,f,null,power);
  casters.update(f,main,apc);
  if(main.active&&apc.active){
   const carFirst=f.role==='apc'||f.role==='marine'&&apc.score>main.score;
   chosen=carFirst?apc:main;spare=carFirst?main:apc;
  }else if(main.active||apc.active)chosen=main.active?main:apc;
  const slots=chosen?budget(site,f):0;
  const fallback=slots<=0?chosen:slots===1?spare:null;
  if(fallback){
   const {position:p,axis,reach,cd}=fallback;
   spareOrigin.value.set(p.x,p.y-f.altitudeM,p.z,cd);
   spareAxis.value.set(axis.x,axis.y,axis.z,reach);
  }
  set(lamps[0],slots>0?chosen:null);set(lamps[1],slots>1?spare:null);
  const a=f.air,c=a?.conditions;
  const haze=sat(Math.sqrt(Math.max(0,a?.density??0))*1.74);
  const scatter=!chosen||f.atmosphere===false||f.quality<1?0:
   power*haze*(.188+.34*(c?.precipitation??0)+.33*(c?.fog??0));
  if(scatter>.001)batch??=createLandingBeams(T,scene);
  batch?.update(f,main,apc,scatter);
  if(!site&&priorSite){points.length=0;priorSite=null;scan=0;}
 }
 function stats(){
  const {castWeight:w}=surface;
  return {lamp:chosen?.spec.name??null,second:spare?.spec.name??null,groundFallback:spareOrigin.value.w>0,
   sceneLights:lamps.reduce((s,l)=>s+(l.parent?1:0),0),coneBatch:batch?.mesh.count??0,
   shipShadow:w.value.x,apcShadow:w.value.y};
 }
 function dispose(){
  if(closed)return;
  closed=true;batch?.dispose();batch=null;
  for(const lamp of lamps){set(lamp,null);lamp.dispose();}
  chosen=spare=priorSite=null;points.length=0;
  surface.castWeight.value.set(0,0,0);spareOrigin.value.w=0;
 }
 return {surface,update,stats,dispose,lamps};
}
