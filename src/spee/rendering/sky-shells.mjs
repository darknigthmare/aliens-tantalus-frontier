import {airState,atmosphereProfile,orbitLight,surfaceExposure,terrainLighting} from '../game/air-layers.mjs';
import {weatherPhase,weatherSeconds} from '../game/planet-weather.mjs';
import {createPlanetPrecipitation} from './planet-precipitation.mjs';
import {makeSkyNoise} from './sky-noise.mjs';
import {shareCloudField} from './cloud-domain.mjs';
import {RING_PROFILES} from '../game/planet-rings.mjs';
import {skyVertex,skyFragment} from './sky-scattering.mjs';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const wrap=v=>v-Math.floor(v);
const slot=value=>({value});

// The same celestial frame as the surface tiles: columns are local west, up and north in ECEF.
export function setAtmosphereBasis(matrix,lat,lon){
 const a=Math.sin(lat),b=Math.cos(lat),c=Math.cos(lon),s=Math.sin(lon);
 return matrix.set(-c,b*s,-a*s,0,a,b,s,b*c,-a*c);
}
export function createSkyShells(T,scene,options={}){
 const u={
  uCells:slot(null),uView:slot(new T.Matrix3()),uBody:slot(new T.Matrix3()),
  uRay:slot(new T.Vector3()),uSky:slot(new T.Vector3()),uCloudTint:slot(new T.Vector3()),
  uSun:slot(new T.Vector4()),uBand:slot(new T.Vector4()),uDeck:slot(new T.Vector4()),
  uClip:slot(new T.Vector2()),uPath:slot(new T.Vector3()),uShift:slot(new T.Vector3()),uDrift:slot(new T.Vector3()),
  uSpin:slot(new T.Vector2()),uMist:slot(new T.Vector4()),uLocal:slot(new T.Vector4()),
  uWeather:slot(new T.Vector4()),uProfile:slot(new T.Vector4()),
  uHaze:slot(0),uHeight:slot(0),uRadius:slot(1),uFloor:slot(0),uFlux:slot(1),
  uShadow:slot(new T.Vector4()),uCaster:slot(new T.Vector4()),uTint:slot(new T.Vector3(1,1,1)),
  uExposure:slot(1),uDiscFlux:slot(1),uCover:slot(Array.from({length:4},()=>new T.Vector4())),uCoverCount:slot(0),
  uHeat:slot(0),uTier:slot(0),uClock:slot(0),uCalm:slot(0),uPixel:slot(.002)
 };
 const cloudDomain=shareCloudField(u);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const materials=[];
 const material=(tier,ring=false)=>materials[tier+(ring?3:0)]??=new T.ShaderMaterial({name:'planetary-air-column-'+tier,
  defines:ring?{uTier:tier,PLANET_RINGS:1}:{uTier:tier},uniforms:u,vertexShader:skyVertex,fragmentShader:skyFragment,
  transparent:true,premultipliedAlpha:true,depthTest:true,depthWrite:false,toneMapped:true});
 const shell=new T.Mesh(geometry,material(0));
 shell.frustumCulled=false;shell.renderOrder=-63;shell.visible=false;shell.name='planetary-atmosphere';
 const viewport=new T.Vector2();
 shell.onBeforeRender=(renderer,_scene,camera)=>{
  const height=renderer.getRenderTarget()?.height??renderer.getDrawingBufferSize(viewport).y;
  u.uPixel.value=2/(camera.projectionMatrix.elements[5]*Math.max(1,height));
 };
 scene.add(shell);
 const precipitation=createPlanetPrecipitation(T,shell,scene);
 let disposed=false,state=null;
 function update(f){
  if(disposed)return;
  const {body,camera,lat=0,lon=0,time=0,yaw=0,calm=false}=f;
  const p=atmosphereProfile(body);
  state=f.air?.conditions&&!f.weather?f.air:airState(f);
  shell.visible=!!(p&&!p.trace&&!f.skipPrimary&&f.atmosphere!==false&&options.atmosphere!==false&&camera&&f.altitudeM<body.radiusM*600);
  cloudDomain.cloudEnabled.value=shell.visible&&f.weather?.enabled!==false;
  if(!shell.visible){precipitation.hide();return state;}
  if(!u.uCells.value)u.uCells.value=makeSkyNoise(T,48);
  const a=f.altitudeM*.001,b=p.bounds,flight=f.verticalMps??0;
  const sun=f.sun??{x:0,y:.5,z:.866025},direction=Math.hypot(sun.x,sun.y,sun.z)||1;
  const tilt=clamp(flight/Math.max(1,f.speedMps??0),-1,1),level=Math.sqrt(1-tilt*tilt);
  const explicit=Number.isFinite(f.weather?.cover);
  const clock=weatherSeconds(f),phase=weatherPhase(p,clock),conditions=state.conditions;
  const local=clamp(1-(f.altitudeM-p.deck[1])/(p.bounds[0]*2),0,1);
  u.uSpin.value.set(Math.sin(phase.spin),Math.cos(phase.spin));
  u.uLocal.value.set(conditions.cover,conditions.storm,local,conditions.precipitation);
  u.uView.value.setFromMatrix4(camera.matrixWorld);
  setAtmosphereBasis(u.uBody.value,lat,lon);
  u.uClip.value.set(camera.near,camera.far);
  u.uRadius.value=body.radiusM*.001;u.uHeight.value=a;
  u.uFloor.value=Math.min(0,a-Math.max(.002,(f.heightM??f.altitudeM)*.001));
  const flux=orbitLight(f);
  u.uTint.value.fromArray(f.eclipse?.tint??[1,1,1]);
  u.uExposure.value=surfaceExposure(f);
  u.uFlux.value=flux*u.uExposure.value;
  u.uDiscFlux.value=flux*(f.eclipse?.ringTransmission??1);
  u.uSun.value.set(sun.x/direction,sun.y/direction,sun.z/direction,2*Math.sin((f.sunRadiusRad??.00465)*.5));
  u.uCoverCount.value=Math.min(4,f.eclipse?.covers?.length??0);
  for(let i=0;i<u.uCoverCount.value;i++){
   const {direction:d,radius}=f.eclipse.covers[i];
   u.uCover.value[i].set(d.x,d.y,d.z,2*Math.sin(radius*.5));
  }
  u.uBand.value.set(p.scaleHeightM,b[0],b[1],b[2]).multiplyScalar(.001);
  u.uDeck.value.set(p.deck[0]+(conditions.baseM-p.deck[0])*local,p.deck[1]+(conditions.topM-p.deck[1])*local,
   ...p.ice).multiplyScalar(.001);
  u.uRay.value.fromArray(p.ray);u.uSky.value.fromArray(p.sky);u.uCloudTint.value.fromArray(p.colour);
  u.uHaze.value=p.mie;
  const haze=f.terrainLighting??terrainLighting(f);
  u.uMist.value.set(...haze.hazeColor,haze.density*1000);
  u.uProfile.value.set(p.glow,p.aurora,p.bands??0,p.dust??0);
  u.uWeather.value.set(explicit?state.weather:p.cloud+.24*(f.weather?.storm??0),phase.front,p.opacity,explicit?0:1);
  // Double precision clock on the CPU, periodic coordinates in the fragment program.
  u.uShift.value.set(wrap(p.seed+clock*p.wind*.000000235),wrap(p.seed*.31+clock*p.wind*.000000032),wrap(p.seed*.85-clock*p.wind*.000000067));
  u.uDrift.value.set(wrap(p.seed*3+clock*p.wind*.000032),wrap(p.seed*.93+clock*p.wind*.0000025),wrap(p.seed*2.55-clock*p.wind*.0000056));
  u.uPath.value.set(Math.sin(yaw)*level,tilt,Math.cos(yaw)*level);
  u.uHeat.value=state.heating;
  u.uClock.value=time%4096;
  u.uCalm.value=calm?1:0;
  u.uTier.value=clamp(Math.round(f.quality??options.quality??1),0,2);
  const rings=RING_PROFILES[body.id],shadow=f.surfaceShadow,caster=shadow?.caster;
  u.uShadow.value.set(shadow?.weight??0,shadow?.sourceSize??0,rings?.index??0,0);
  if(caster)u.uCaster.value.set(caster.x,caster.y,caster.z,caster.w);
  else u.uCaster.value.set(0,0,0,0);
  shell.material=material(u.uTier.value,!!rings);
  precipitation.update(f,conditions,u.uBody.value,u.uTier.value,state.visibilityM);
  return state;
 }
 function stats(){
  const tier=u.uTier.value;
  return {visible:shell.visible,tier,...precipitation.stats(),layer:state?.layer??null,heating:state?.heating??0,weather:state?.weather??0,conditions:state?.conditions??null,
   raySamples:[3,5,9][tier],cloudSamples:[1,4,9][tier],volumeBytes:u.uCells.value?.image?.data?.byteLength??0};
 }
 function dispose(){
  if(disposed)return;
  disposed=true;precipitation.dispose();shell.visible=false;shell.removeFromParent();
  cloudDomain.cloudEnabled.value=false;
  u.uCells.value?.dispose();u.uCells.value=null;
  for(const m of materials)m?.dispose();
  geometry.dispose();
 }
 return {root:shell,cloudDomain,update,stats,dispose};
}
