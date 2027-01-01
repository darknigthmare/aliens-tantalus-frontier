import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createStellarAtlas} from '../../src/spee/game/stellar-atlas.mjs';
import {EPOCH_2183,objectsAt} from '../../src/spee/game/orbital-mechanics.mjs';
import {skyLighting,terrainLighting} from '../../src/spee/game/air-layers.mjs';
import {solarVisibility,apparentRadius,uncovered} from '../../src/spee/game/solar-visibility.mjs';
import {RING_PROFILES,ringAt,ringTransmission} from '../../src/spee/game/planet-rings.mjs';
import {createSolarSky} from '../../src/spee/rendering/solar-sky.mjs';
import {createSkyShells} from '../../src/spee/rendering/sky-shells.mjs';
import {createPlanetStage} from '../../src/spee/rendering/planet-stage.mjs';
import {createSurfaceMaterial} from '../../src/spee/rendering/planet-material.mjs';

const system=createStellarAtlas().get('sol'),earth=system.body('earth'),moon=system.body('moon'),star=system.star;
const close=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const axis={x:0,y:1,z:0},prime={x:0,y:0,z:1},sun=axis;
const bodyFrame=(id,altitudeM=320000,lat=.41,lon=.23,time=0)=>{
 const body=system.body(id),pose={lat,lon,altitudeM};
 return {body,...pose,heightM:altitudeM,time,...objectsAt(system,body,EPOCH_2183+time,pose)};
};
const angular=(body,radius,angle=0)=>{
 const d=body.radiusM/Math.sin(radius);
 return {body,axis,prime,light:sun,distanceM:d,vector:{x:d*Math.sin(angle),y:d*Math.cos(angle),z:0}};
};
const dark=(ratio=1.1,angle=0)=>{
 const alpha=.00465;
 return {body:earth,altitudeM:100,heightM:100,lat:0,lon:0,sun,sunRadiusRad:alpha,
  objects:[angular(star,alpha),angular(moon,alpha*ratio,alpha*angle)]};
};

test('SPEE sky · angular radii and tangent eclipses have analytic limits',()=>{
 close(apparentRadius(1,2),Math.PI/6);close(apparentRadius(4,3),Math.PI/2);
 close(apparentRadius(1,1e12),1e-12,1e-24);
 close(uncovered(1,1,2),1);close(uncovered(1,1.3,0),0);
 close(uncovered(1,.75,.25),.4375);close(uncovered(1,1,1),1-(2*Math.PI/3-Math.sqrt(3)/2)/Math.PI);
 let last=0;
 for(let i=0;i<1000;i++){
  const t=uncovered(.00465,.00466,i*.00001);
  assert.ok(t>=last-1e-12&&t<=1);last=t;
 }
});
test('SPEE sky · distant objects behind the star cannot darken it',()=>{
 const f=dark();
 close(solarVisibility(f).flux,0);close(solarVisibility(dark(.72)).flux,1-.72**2);
 close(solarVisibility(dark(1,1)).flux,uncovered(1,1,1));
 close(solarVisibility(dark(1,2.1)).flux,1);
 const distant=angular({...moon,radiusM:star.radiusM*8},f.sunRadiusRad*1.1);
 f.objects=[f.objects[0],distant];
 close(solarVisibility(f).visible,1);
});
test('SPEE sky · the geometric horizon affects the eye, independently of diffuse and direct lighting',()=>{
 const f=dark(1,3);
 f.objects.push(angular(earth,Math.PI/2,Math.PI/2));
 const horizon=solarVisibility(f);
 assert.equal(horizon.primary.id,'earth');close(horizon.flux,1);close(horizon.visible,.5,.001);
 f.objects[2]=angular(earth,Math.PI/2);
 close(solarVisibility(f).visible,0);close(solarVisibility(f).flux,1);
 f.skipPrimary=true;close(solarVisibility(f).flux,0);
});
test('SPEE sky · overlapping transits subtract their union once, independently of order',()=>{
 const f=dark(.4,-.46);
 f.objects.push(angular({...moon,id:'second'},.4*f.sunRadiusRad,-.46*f.sunRadiusRad));
 close(solarVisibility(f).flux,.84,.001);
 f.objects[2]=angular({...moon,id:'second'},.4*f.sunRadiusRad,.46*f.sunRadiusRad);
 const result=solarVisibility(f);close(result.flux,.68,.001);
 assert.equal(result.covers.length,2);
 f.objects.reverse();close(solarVisibility(f).flux,result.flux);
});
test('SPEE sky · ring radii are kilometres measured from centre, with Cassini, Encke and Keeler gaps',()=>{
 for(const [id,p] of Object.entries(RING_PROFILES)){
  let last=system.body(id).radiusM*.001;
  assert.ok(p.bands.length>1);
  for(const [lo,hi,tau,tint] of p.bands){
   assert.ok(lo>=last&&hi>lo&&tau>0&&tint>0);
   assert.equal(ringAt(p,(lo+hi)*.5)[2],tau);
   last=hi;
  }
  assert.equal(last,p.outerKm);assert.equal(ringAt(p,last),null);
 }
 const p=RING_PROFILES.saturn;
 for(const x of [117700,133580,136496])assert.equal(ringAt(p,x),null);
 assert.ok(ringAt(p,110200)[2]>1);assert.ok(ringAt(p,139999)[2]<.1);
});
test('SPEE sky · transmission through an inclined ring is directional, bounded and penumbral',()=>{
 const p=RING_PROFILES.saturn;
 const ray=x=>ringTransmission(p,{x:x*1000,y:50e6,z:0},axis,sun,.0005);
 assert.equal(ray(66000),1);assert.equal(ray(133580),1);
 close(ray(110200),Math.exp(-ringAt(p,110200)[2]));
 assert.ok(ray(117500)>ray(117400)&&ray(117500)<ray(117590));
 assert.equal(ringTransmission(p,{x:110e6,y:-20e6,z:0},axis,sun,.0005),1);
 const ring={body:system.body('saturn'),axis,vector:{x:110.2e6,y:50e6,z:0}};
 const f={body:ring.body,sun,objects:[ring,angular(star,.0005)]};
 close(solarVisibility(f).ringTransmission,ray(110200));close(solarVisibility(f).flux,ray(110200));
});

test('SPEE sky · all 61 reference bodies render in apparent coordinates without reordering the flight catalogue',()=>{
 const scene=new T.Scene(),sky=createSolarSky(T,scene);
 for(const body of system.bodies){
  const f=bodyFrame(body.id),ids=f.objects.map(o=>o.body.id);
  sky.update(f);
  const state=sky.stats(),other=state.discs.filter(x=>!x.primaryRing);
  assert.deepEqual(f.objects.map(o=>o.body.id),ids);
  assert.equal(state.count,system.bodies.length);
  assert.equal(state.primaryRing,!!RING_PROFILES[body.id]);
  assert.ok(f.sunFlux>=0&&f.sunFlux<=1&&f.sunVisible<=f.sunFlux+1e-3);
  assert.ok(other.every((o,i)=>o.id!==body.id&&(!i||o.distanceM<=other[i-1].distanceM)));
  const solar=other.find(o=>o.id===star.id);close(solar.angularRadius,f.sunRadiusRad);
  const attr=sky.root.geometry.attributes;
  for(const a of Object.values(attr))assert.ok(a.array.every(Number.isFinite));
  assert.ok(other.every((x,i)=>Math.abs(attr.iCentre.getW(i)-Math.sin(x.angularRadius))<1e-7));
 }
 sky.dispose();assert.equal(scene.children.length,0);
});
test('SPEE sky · stellar light is white at 5772 K and responds to a different spectral temperature',()=>{
 const s=createSolarSky(T,new T.Scene());
 const f=dark();
 const tint=temperatureK=>{
  f.objects=[angular({...star,temperatureK},.01)];s.update(f);
  return [...s.root.geometry.attributes.iLower.array.slice(0,3)];
 };
 assert.deepEqual(tint(5772),[1,1,1]);assert.ok(tint(3400)[0]>tint(3400)[2]);
 assert.ok(tint(8000)[2]>tint(8000)[0]);s.dispose();
});
test('SPEE sky · the carried planet changes from a depth-tested ring to a whole body on deep transfers',()=>{
 const scene=new T.Scene(),s=createSolarSky(T,scene),h=createSkyShells(T,scene),f=bodyFrame('saturn',3e9);
 f.camera=new T.PerspectiveCamera();
 s.update(f);h.update(f);
 assert.ok(h.stats().visible);assert.ok(s.ring.visible);
 assert.ok(s.ring.renderOrder<h.root.renderOrder);assert.ok(s.ring.material.depthTest);assert.ok(!s.ring.material.depthWrite);
 assert.ok(!s.root.material.transparent);assert.equal(s.root.material.depthWrite,false);
 assert.ok(s.root.renderOrder>-8000&&s.root.renderOrder<-1000);
 assert.ok(s.ring.renderOrder>-8000&&s.ring.renderOrder<-1000);
 const old=s.stats().discs.find(d=>d.id==='saturn');
 f.skipPrimary=true;s.update(f);h.update(f);
 assert.ok(!h.stats().visible);assert.ok(!s.ring.visible);
 const now=s.stats().discs.find(d=>d.id==='saturn');
 close(now.angularRadius,old.angularRadius);close(now.outerRadius,old.outerRadius);
 assert.equal(s.stats().count,system.bodies.length+1);assert.equal(f.surfaceShadow,null);
 h.dispose();s.dispose();
});
test('SPEE sky · all phases and the air column use the same local occultation mask and projected illumination',()=>{
 const scene=new T.Scene(),s=createSolarSky(T,scene);
 const stage=createPlanetStage(T,scene,{createSkyShells,skyLighting,terrainLighting});
 const f=dark(1,3);
 f.camera=new T.PerspectiveCamera();s.update(f);stage.update(f);
 const power=stage.lamp.intensity,ambient=stage.ambient.intensity,haze=f.terrainLighting.hazeColor;
 assert.ok(power>0&&ambient>0);
 Object.assign(f,dark(1,1));s.update(f);stage.update(f);
 close(stage.lamp.intensity,power*uncovered(1,1,1));
 const uniforms=stage.sky.root.material.uniforms;
 assert.equal(uniforms.uCoverCount.value,1);
 close(uniforms.uCover.value[0].w,2*Math.sin(f.sunRadiusRad/2));close(uniforms.uExposure.value,f.sunFlux);
 Object.assign(f,dark());s.update(f);stage.update(f);
 close(stage.lamp.intensity,0);assert.ok(stage.ambient.intensity<ambient);
 assert.ok(haze.every((c,i)=>f.terrainLighting.hazeColor[i]<c));
 Object.assign(f,dark(.8,2));s.update(f);stage.update(f);
 close(stage.lamp.intensity,power);assert.equal(uniforms.uCoverCount.value,0);
 stage.dispose();s.dispose();assert.equal(scene.children.length,0);
});
test('SPEE sky · primary moon shadows affect both cloud and terrain fragments, without blacking out orbit',()=>{
 const scene=new T.Scene(),s=createSolarSky(T,scene),h=createSkyShells(T,scene),f=dark();
 f.camera=new T.PerspectiveCamera();f.heightM=f.altitudeM=900000;
 f.objects.push(angular(earth,Math.asin(earth.radiusM/(earth.radiusM+f.altitudeM)),Math.PI));
 s.update(f);h.update(f);const sh=f.surfaceShadow;
 assert.equal(sh.caster.id,'moon');close(sh.caster.w,moon.radiusM/earth.radiusM);close(sh.weight,1);
 close(f.sunFlux,0);assert.ok(skyLighting(f).sunPower>0);
 const skin=createSurfaceMaterial(T,earth),shader={uniforms:{},vertexShader:'',fragmentShader:''};
 skin.material.onBeforeCompile(shader);
 skin.update(f,[0,earth.radiusM+f.altitudeM,0],{west:[1,0,0],up:[0,1,0],north:[0,0,1]});
 const air=h.root.material.uniforms;
 assert.ok(air.uCaster.value.equals(shader.uniforms.surfaceCaster.value));
 close(air.uShadow.value.x,shader.uniforms.solarOccultation.value.x);
 f.skipPrimary=true;s.update(f);assert.equal(s.stats().discs.find(d=>d.id==='earth').shadow,'moon');
 skin.dispose();h.dispose();s.dispose();
});
test('SPEE sky · growth beyond Sol, idempotent disposal and borrowed textures',()=>{
 const scene=new T.Scene(),s=createSolarSky(T,scene);
 const f=dark();s.update(f);
 const old=s.root.geometry;
 for(let i=0;i<130;i++)f.objects.push(angular({...moon,id:'test-'+i},.001,1));
 s.update(f);assert.notEqual(s.root.geometry,old);
 assert.equal(s.stats().count,132);assert.equal(s.stats().noiseBytes,48**3*2);
 let releases=0;
 for(const resource of [s.root.geometry,s.ring.geometry,s.ring.material,s.root.material,s.root.material.uniforms.uNoise.value])
  resource.addEventListener('dispose',()=>releases++);
 s.dispose();s.dispose();s.update(f);
 assert.equal(releases,5);assert.equal(s.stats().count,0);assert.equal(s.stats().noiseBytes,0);
 assert.equal(scene.children.length,0);
});

test('SPEE sky · stars in the nearby catalogue colour the direct light, sky and surfaces coherently',()=>{
 const scene=new T.Scene(),atlas=createStellarAtlas(),s=createSolarSky(T,scene),h=createSkyShells(T,scene);
 for(const id of ['proxima-centauri','sirius','alpha-centauri-a']){
  const system=atlas.get(id),body=system.bodies[0],pose={lat:.23,lon:-1.07,altitudeM:5000};
  const f={body,...pose,heightM:5000,camera:new T.PerspectiveCamera(),...objectsAt(system,body,EPOCH_2183,pose)};
  s.update(f);
  const local=f.objects[0],d=local.distanceM,heat=system.star.temperatureK;
  close(f.eclipse.irradiance,system.star.luminosity*(149597870700/d)**2,1e-6);
  assert.ok(f.eclipse.tint.every(x=>Number.isFinite(x)&&x>0&&x<=1));
  assert.equal(f.eclipse.tint[0]>f.eclipse.tint[2],heat<5772);
  const power=skyLighting({...f,body:moon,sunFlux:1,surfaceShadow:null}).sunPower;
  close(power/3.7,Math.max(.22,Math.min(1.35,f.eclipse.irradiance**.265)));
  const air={...f,body:earth,sun:{x:0,y:1,z:0}};
  h.update(air);
  assert.deepEqual(h.root.material.uniforms.uTint.value.toArray(),f.eclipse.tint);
  assert.deepEqual(s.root.material.uniforms.uTint.value.toArray(),f.eclipse.tint);
 }
 h.dispose();s.dispose();
});
