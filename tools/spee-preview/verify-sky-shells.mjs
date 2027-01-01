import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {airState,atmosphereProfile,skyLighting,terrainLighting,AIR_LAYERS} from '../../src/spee/game/air-layers.mjs';
import {SOLAR_SYSTEM,solarBody} from '../../src/spee/game/solar-system.mjs';
import {terrainFrame} from '../../src/spee/game/planet-terrain.mjs';
import {createPlanetStage} from '../../src/spee/rendering/planet-stage.mjs';
import {createSkyShells,setAtmosphereBasis} from '../../src/spee/rendering/sky-shells.mjs';
import {weatherVolume} from '../../src/spee/rendering/sky-noise.mjs';

const earth=solarBody('earth'),near=(a,b,tol)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`);
const flight=(q={})=>({body:earth,altitudeM:0,heightM:0,lat:.45,lon:.05,time:1926,speedMps:7800,verticalMps:-900,
 sun:{x:0,y:.6,z:.8},...q});
const at=(altitudeM,body=earth)=>airState(flight({altitudeM,body}));

test('SPEE flight · atmospheric transitions are in metres above nominal radius, separate from terrain height',()=>{
 for(const [i,h] of [0,12000,50000,85000,600000].entries()){
  const here=at(h);
  assert.equal(here.layer,AIR_LAYERS[i]);assert.equal(here.layerIndex,i);
  if(!i)continue;
  const before=at(h-.1);
  assert.equal(before.layerIndex,i-1);near(before.pressurePa/here.pressurePa,1,3e-5);
 }
 const mountain=airState(flight({heightM:3,altitudeM:12600}));
 assert.equal(mountain.layer,'stratosphere');
 assert.equal(mountain.pressurePa,at(12600).pressurePa);
 assert.ok(at(-175).pressurePa>at(0).pressurePa);
});
test('SPEE flight · temperature and gravity drive SI pressure, density, dynamic pressure and sound speed',()=>{
 const ground=at(0);
 near(ground.density,1.225,.001);near(ground.pressurePa,101325,.001);
 near(ground.temperatureK,288.15,.01);near(ground.soundMps,340.3,.15);
 near(ground.dynamicPressurePa,.5*ground.density*7800**2,.001);
 near(ground.mach,7800/ground.soundMps,.001);
 for(const [m,want] of [[12000,19400],[26000,2188],[50000,79.8],[86000,.373],[100000,.032],[250000,.0000255]]){
  near(at(m).pressurePa/want,1,.04);
 }
 assert.equal(at(0,solarBody('venus')).density>55,true);
 near(at(0,solarBody('mars')).density,.015,.001);
});
test('SPEE flight · profiles across Sol remain finite, positive, monotone and deterministic',()=>{
 for(const body of SOLAR_SYSTEM.bodies){
  const profile=atmosphereProfile(body);
  if(!profile){assert.equal(at(0,body).layer,'vacuum');continue;}
  assert.equal(profile.pressure,body.pressurePa);
  assert.ok(profile.deck[0]<profile.deck[1]);
  let last=at(0,body);
  for(let i=1;i<=200;i++){
   const h=profile.bounds[3]*i/152,next=at(h,body);
   for(const k of ['density','temperatureK','pressurePa','mach','heating','turbulence','dynamicPressurePa'])
    assert.ok(Number.isFinite(next[k])&&next[k]>=0,k+' '+body.id);
   assert.ok(next.density<=last.density&&next.pressurePa<=last.pressurePa,body.id);
   assert.ok(next.heating<=1&&next.turbulence<=1);
   last=next;
  }
  assert.deepEqual(at(33000,body),at(33000,body));
 }
});
test('SPEE flight · a world with no gas has no pressure, drag, heating or weather. Trace gas never spawns dense clouds',()=>{
 for(const body of [solarBody('moon'),SOLAR_SYSTEM.star,{...earth,pressurePa:0},{...earth,pressurePa:undefined,atmosphere:null}]){
  const f=flight({body,altitudeM:48000}),a=airState(f);
  assert.equal(a.layer,'vacuum');
  for(const k of ['density','pressurePa','heating','cloud','windMps','turbulence','dynamicPressurePa'])assert.equal(a[k],0);
  assert.equal(terrainLighting(f).density,0);
 }
 for(const body of [solarBody('io'),solarBody('europa')]){
  assert.ok(at(0,body).pressurePa>0);
  assert.equal(at(0,body).layer,'exosphere');
  assert.equal(at(7200,body).cloud,0);
 }
 assert.ok(atmosphereProfile(solarBody('mars')).opacity<.1);
});
test('SPEE flight · composition and scale height override generic assumptions for other planetary catalogues',()=>{
 const body={id:'colony',kind:'moon',radiusM:1900000,gravity:2.9,pressurePa:41000,
  atmosphere:{composition:{CO2:.97,N2:.03},temperatureK:190,scaleHeightM:11500}};
 const a=atmosphereProfile(body);
 near(a.mass,.04353,.0001);assert.equal(a.scaleHeightM,11500);
 assert.equal(airState({body}).pressurePa,41000);
 const f=flight({body,weather:{cover:.33},time:838514400});
 assert.deepEqual(airState(f),airState({...f,quality:0,calm:true}));
});
test('SPEE flight · the entry arc depends on velocity and medium. A stationary or slow vehicle never generates plasma',()=>{
 const q=at(56000);
 assert.ok(q.heating>.7&&q.turbulence>.3);
 assert.equal(at(16000).heating,0);assert.equal(at(105000).heating,0);
 for(const speedMps of [0,85,899])assert.equal(airState(flight({speedMps,altitudeM:56000})).heating,0);
 assert.ok(airState(flight({speedMps:3900,altitudeM:56000})).heating<q.heating*.4);
 assert.deepEqual(q,airState(flight({altitudeM:56000,calm:true,quality:0})));
});
test('SPEE flight · cloud decks affect visibility below cruise and leave the direction of local light intact',()=>{
 const f=flight({altitudeM:2500}),clear={...f,weather:{cover:0}},storm={...f,weather:{cover:1}};
 assert.ok(airState(storm).cloud>.9&&airState(clear).cloud===0);
 assert.ok(terrainLighting(storm).density>terrainLighting(clear).density*5);
 assert.ok(skyLighting(storm).sunPower<skyLighting(clear).sunPower);
 const night=skyLighting({...f,sun:{x:0,y:-1,z:0}});
 assert.equal(night.sunPower,0);assert.ok(night.ambient<skyLighting(f).ambient);
 assert.ok(skyLighting({...f,sun:{x:0,y:-1,z:0},altitudeM:900000}).sunPower>0);
 assert.ok(terrainLighting({...f,altitudeM:63000}).density<1e-8);
});
test('SPEE flight · weather, terrain and shader share a west/up/north frame at the meridian, poles and date line',()=>{
 for(const lat of [-Math.PI/2,-.33,0,.7,Math.PI/2])for(const lon of [-Math.PI,-.31,0,Math.PI/2,Math.PI]){
  const a=setAtmosphereBasis(new T.Matrix3(),lat,lon),f=terrainFrame(lat,lon);
  const desired=[...f.west,...f.up,...f.north];
  a.elements.forEach((v,i)=>near(v,desired[i],1e-12));
  near(a.determinant(),1,1e-12);
  near(airState(flight({lat,lon})).weather,airState(flight({lat,lon:lon+2*Math.PI})).weather,1e-12);
 }
});
test('SPEE flight · repeatable RG volume, one shell, no world mutation, reusable texture and full release',()=>{
 const n=24,q=weatherVolume(n);
 assert.deepEqual(q,weatherVolume(n));assert.equal(q.byteLength,n**3*2);
 assert.ok(q.some(v=>v<60)&&q.some(v=>v>195));
 assert.throws(()=>weatherVolume(128));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),sky=createSkyShells(T,scene);
 const f=flight({camera,altitudeM:61000,heightM:60000});
 const first=sky.update({...f,body:solarBody('moon')});
 assert.equal(first.layer,'vacuum');assert.equal(sky.stats().volumeBytes,0);
 const max=sky.update({...f,quality:2});
 const texture=sky.root.material.uniforms.uCells.value;
 assert.equal(texture.isData3DTexture,true);
 assert.equal(sky.root.geometry.attributes.position.count,3);
 assert.equal(sky.stats().cloudSamples,9);
 assert.equal(sky.stats().volumeBytes,48**3*2);
 assert.equal(scene.children.length,1);assert.equal(scene.fog,null);
 const min=sky.update({...f,quality:0,calm:true});
 assert.equal(sky.root.material.uniforms.uCells.value,texture);
 assert.deepEqual(min,max);assert.equal(sky.stats().cloudSamples,1);
 assert.equal(sky.root.material.uniforms.uCalm.value,1);
 sky.update({...f,atmosphere:false});assert.equal(sky.root.visible,false);
 const gone=[];
 texture.addEventListener('dispose',()=>gone.push('texture'));
 sky.root.geometry.addEventListener('dispose',()=>gone.push('geometry'));
 sky.dispose();sky.dispose();
 assert.deepEqual(gone,['texture','geometry']);assert.equal(scene.children.length,0);assert.equal(sky.stats().volumeBytes,0);
});
test('SPEE flight · the actual stage uses the column for the light rig, terrain irradiance and shell as the camera descends',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.03,1e8);
 const stage=createPlanetStage(T,scene,{createSkyShells,skyLighting,terrainLighting});
 for(const h of [10200000,366000,57000,26000,9300,82,1.7]){
  const f=flight({camera,heightM:h,altitudeM:h,quality:1,sun:new T.Vector3(-.2,.9,.13).normalize()});
  camera.position.set(0,h,0);stage.update(f);
  assert.equal(stage.sky.stats().layer,airState(f).layer);
  assert.equal(stage.lamp.intensity,skyLighting(f).sunPower);
  assert.deepEqual(f.terrainLighting,terrainLighting(f));
  assert.ok(camera.near>0&&camera.far>h);
 }
 stage.dispose();assert.equal(scene.children.length,0);
});
