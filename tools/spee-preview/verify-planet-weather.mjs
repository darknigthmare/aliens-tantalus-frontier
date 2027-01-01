import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {airState,atmosphereProfile,skyLighting,terrainLighting} from '../../src/spee/game/air-layers.mjs';
import {planetaryWeather,weatherSeconds,weatherPhase,broadCover} from '../../src/spee/game/planet-weather.mjs';
import {SOLAR_SYSTEM,solarBody} from '../../src/spee/game/solar-system.mjs';
import {EPOCH_2183} from '../../src/spee/game/orbital-mechanics.mjs';
import {createStellarAtlas} from '../../src/spee/game/stellar-atlas.mjs';
import {createSpaceFlight} from '../../src/spee/game/space-flight.mjs';
import {terrainHeight} from '../../src/spee/game/planet-terrain.mjs';
import {setEarthAtlas,clearEarthAtlas} from '../../src/spee/game/planet-maps.mjs';
import {createSurfaceMaterial} from '../../src/spee/rendering/planet-material.mjs';
import {createPlanetStage} from '../../src/spee/rendering/planet-stage.mjs';
import {createSkyShells} from '../../src/spee/rendering/sky-shells.mjs';

const earth=solarBody('earth'),near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,`${a} vs ${b}`);
const world=(values={})=>({body:earth,stamp:EPOCH_2183,lat:.1,lon:.5,altitudeM:5,heightM:5,groundM:0,
 speedMps:0,verticalMps:0,sun:{x:0,y:.6,z:.8},...values});
const forecast=values=>airState(world(values)).conditions;
const wet={cover:1,precipitation:1,storm:.8,fog:.25};
const dry={cover:0,precipitation:0,storm:0,fog:0};

test('SPEE planet weather · the date drives fronts and a resumed exposure has no rendering dependency',()=>{
 const f=world({stamp:EPOCH_2183+95000,speedMps:58});
 near(weatherSeconds(f),95000);
 const a=airState(f);
 assert.deepEqual(airState({...f,quality:2,calm:true,role:'marine',time:8412}),a);
 assert.deepEqual(airState({...f,stamp:undefined,time:95000}),a);
 assert.deepEqual(airState({...f,stamp:f.stamp+10}),airState({...f,stamp:f.stamp+10}));
 assert.notEqual(airState({...f,stamp:f.stamp+5400}).weather,a.weather);
 const before=airState({...f,stamp:f.stamp-.01});
 near(before.weather,a.weather,.0001);
 near(before.windMps,a.windMps,.15);
});
test('SPEE planet weather · seam, pole and large date changes stay finite on the full catalogue',()=>{
 for(const body of SOLAR_SYSTEM.bodies){
  const c=forecast({body,stamp:EPOCH_2183+1e10});
  for(const key of ['cover','precipitation','storm','fog','wetness','frost','cloud'])assert.ok(c[key]>=0&&c[key]<=1,body.id+key);
  near(c.windMps,Math.hypot(c.wind.x,c.wind.y,c.wind.z));
  assert.ok(c.gustMps>=c.windMps);
  if(!body.atmosphere||body.pressurePa<.01){
   assert.equal(c.kind,'clear');assert.equal(c.cloud+c.windMps+c.precipitation+c.fog,0);
  }
  for(const lat of [0,.48,Math.PI/2,-Math.PI/2]){
   const a=forecast({body,lat,lon:-Math.PI}),b=forecast({body,lat,lon:Math.PI});
   near(a.cover,b.cover,1e-7);near(a.wetness,b.wetness,1e-7);
   if(Math.abs(lat)>1.5)near(a.cover,forecast({body,lat,lon:0}).cover);
  }
 }
});
test('SPEE planet weather · extreme dates remain periodic in phase without a broken longitude seam',()=>{
 const f=world(),p=atmosphereProfile(earth);
 const x=Math.sin(f.lon)*Math.cos(f.lat),y=Math.sin(f.lat),z=Math.cos(f.lon)*Math.cos(f.lat);
 for(const t of [-1e9,-1024,0,41000,5921000,1e9]){
  const phase=weatherPhase(p,t),current=broadCover(p,x,y,z,phase);
  near(broadCover(p,x,y,z,{front:phase.front+Math.PI*2,spin:phase.spin+Math.PI*2}),current);
  const c=forecast({stamp:EPOCH_2183+t});
  near(c.front,current);
  near(c.cover,forecast({stamp:EPOCH_2183+t+.001}).cover,.001);
 }
});
test('SPEE planet weather · daylight, wind and visibility follow the passing rain and fog',()=>{
 const a=world({weather:dry}),b=world({weather:wet});
 const m=airState(a),r=airState(b);
 assert.equal(m.conditions.kind,'clear');assert.equal(r.conditions.kind,'rain');
 assert.ok(r.visibilityM<m.visibilityM*.1);
 assert.ok(r.turbulence>m.turbulence&&r.windMps>m.windMps);
 assert.ok(skyLighting(b).sunPower<skyLighting(a).sunPower);
 near(terrainLighting(b).density,3.912/r.visibilityM);
 const fog=airState({...a,weather:{...dry,fog:1}});
 assert.equal(fog.conditions.kind,'fog');assert.ok(fog.visibilityM<210);
 assert.ok(airState({...a,altitudeM:5000,weather:{...dry,fog:1}}).visibilityM>fog.visibilityM*40);
});
test('SPEE planet weather · the highest cloud, sulphuric veil and methane only precipitate in their own air',()=>{
 const env=(body,altitudeM=5)=>forecast({body:solarBody(body),altitudeM,weather:wet});
 assert.equal(env('earth').phase,'rain');
 assert.equal(forecast({weather:wet,lat:1.26}).phase,'snow');
 assert.equal(env('mars').phase,'dust');assert.equal(env('titan').phase,'methane');
 assert.equal(env('venus',42000).phase,'acid');assert.ok(env('venus',42000).precipitation>.5);
 assert.equal(env('venus').precipitation,0);
 for(const id of ['moon','mercury','jupiter','uranus','pluto'])assert.equal(env(id).precipitation,0,id);
 for(const id of ['earth','mars','venus','titan']){
  const a=env(id,790000);assert.equal(a.windMps+a.fog+a.precipitation,0);
 }
});

test('SPEE planet weather · the shared relief changes moisture, cloud and phase at a fixed date',()=>{
 function fromMap(red,blue){
  const data={width:8,height:4,data:Uint8Array.from({length:128},(_,i)=>[red,0,blue,255][i%4])};
  setEarthAtlas({data,day:data});
  const f=world(),h=terrainHeight(earth,f.lat,f.lon);
  return forecast({altitudeM:h+2,groundM:undefined});
 }
 try{
  const sea=fromMap(0,0),land=fromMap(0,255),ridge=fromMap(204,255);
  assert.deepEqual([sea.biome,land.biome,ridge.biome],['ocean','temperate','alpine']);
  near(sea.groundM,land.groundM);near(ridge.groundM,5632);
  assert.ok(sea.cover>land.cover&&land.cover>ridge.cover);
  assert.ok(land.temperatureK>ridge.temperatureK+27);
  assert.equal(ridge.phase,'snow');assert.equal(land.phase,'rain');
  near(sea.front,ridge.front);
 }finally{clearEarthAtlas();}
});
test('SPEE planet weather · a passing shower leaves moisture that a fresh session can recover',()=>{
 let wet=false,after=null,stamp=0;
 for(let t=0;t<172800;t+=180){
  stamp=EPOCH_2183+t;const c=forecast({stamp});
  if(c.precipitation>.15)wet=true;
  if(wet&&c.precipitation<.005&&c.wetness>.05){after=c;break;}
 }
 assert.ok(after&&after.wetness>after.precipitation*10);
 assert.deepEqual(forecast({stamp,calm:true,quality:2,time:300}),after);
});
test('SPEE planet weather · real corridor and surface checkpoints preserve the weather field',()=>{
 const atlas=createStellarAtlas(),flight=createSpaceFlight({atlas,bodyId:'earth'});
 assert.ok(flight.command('approach').ok);
 let corridor=false,ground=false;
 for(let i=0;i<1200;i++){
  flight.step(.1,{});
  const f=flight.observer({sky:false});
  if(flight.s.mode!=='landed'&&(flight.s.mode!=='approach'||f.heightM>1200||corridor))continue;
  const checkpoint=JSON.parse(JSON.stringify(flight.checkpoint()));
  const resumed=createSpaceFlight({atlas},checkpoint);
  try{
   const reload=resumed.observer({sky:false});
   near(reload.stamp,f.stamp);
   assert.deepEqual(reload.air.conditions,f.air.conditions);
   assert.deepEqual(reload.air.conditions,planetaryWeather(reload,atmosphereProfile(earth)));
   near(reload.air.visibilityM,f.air.visibilityM);
  }finally{resumed.dispose();}
  if(flight.s.mode==='landed'){ground=true;break;}
  corridor=true;
 }
 flight.dispose();
 assert.ok(corridor&&ground);
});
test('SPEE planet weather · one reusable sheet and fog respect quality, calm, shelter and shutdown',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.05,1e6);
 const stage=createPlanetStage(T,scene,{createSkyShells,skyLighting,terrainLighting});
 const sky=stage.sky;
 const draw=(options={})=>{
  const f=world({camera,quality:0,airborne:false,role:'marine',weather:wet,...options});
  camera.position.set(0,f.altitudeM,0);f.air=airState(f);stage.update(f);return sky.stats();
 };
 const sheet=()=>scene.getObjectByName('orbital-precipitation');
 assert.equal(draw({weather:dry}).drops,0);assert.equal(sheet(),undefined);
 assert.equal(draw().drops,896);const drops=sheet(),u=drops.material.uniforms;
 assert.equal(drops.parent,sky.root);assert.equal(drops.material.depthWrite,false);
 assert.equal(drops.material.depthTest,true);assert.equal(drops.frustumCulled,false);
 near(scene.fog.density,Math.sqrt(3.912)/airState(world({weather:wet})).visibilityM);
 const anchor=u.anchor.value.clone(),age=u.rate.value.x;
 for(const [quality,count] of [[2,3480],[1,1856],[0,896]]){
  assert.equal(draw({quality}).drops,count);
  assert.equal(sheet(),drops);assert.deepEqual(u.anchor.value,anchor);near(u.rate.value.x,age);
  assert.ok(draw({quality,calm:true}).drops<count);
 }
 draw({stamp:EPOCH_2183+.05});assert.notEqual(u.rate.value.x,age);
 draw({lon:.5000009});assert.ok(anchor.distanceTo(u.anchor.value)>.01);
 assert.equal(draw({sheltered:true}).drops,0);assert.ok(scene.fog);
 assert.equal(draw({airborne:true}).siteFog,false);assert.equal(scene.fog,null);
 assert.equal(draw({atmosphere:false}).drops,0);assert.equal(scene.fog,null);
 assert.equal(draw({body:solarBody('moon')}).drops,0);assert.equal(scene.fog,null);
 const original=scene.fog=new T.Fog(0xaaeecc,4,50);draw();assert.equal(scene.fog,original);
 let m=0,g=0;
 drops.geometry.addEventListener('dispose',()=>g++);drops.material.addEventListener('dispose',()=>m++);
 stage.dispose();draw();
 assert.equal(m,1);assert.equal(g,1);assert.equal(scene.fog,original);assert.equal(sheet(),undefined);
 assert.equal(scene.children.length,0);
});

test('SPEE planet weather · deposition respects air, frost, pressure and the visual atmosphere setting',()=>{
 const skin=createSurfaceMaterial(T,earth),shader={...T.ShaderLib.standard,uniforms:{}};
 skin.material.onBeforeCompile(shader);
 try{
  const eye=[0,0,earth.radiusM+2],basis={west:[-1,0,0],up:[0,0,1],north:[0,1,0]};
  function measure(values){
   const f=world({weather:wet,...values});f.air=airState(f);f.terrainLighting=terrainLighting(f);
   skin.update(f,eye,basis);
   const v=shader.uniforms.deposits.value;
   assert.ok(v.x>=0&&v.y>=0&&v.x+v.y<=1);
   return [v.x,v.y].map(n=>Number(n.toFixed(7)));
  }
  assert.deepEqual(measure({}),[1,0]);
  assert.deepEqual(measure({lat:1.55}),[0,1]);
  assert.deepEqual(measure({body:solarBody('titan')}),[1,0]);
  assert.deepEqual(measure({body:solarBody('mars')}),[0,0]);
  assert.deepEqual(measure({body:solarBody('venus')}),[0,0]);
  assert.deepEqual(measure({atmosphere:false}),[0,0]);
  assert.deepEqual(measure({weather:dry}),[0,0]);
  assert.ok(shader.fragmentShader.includes('roughnessFactor=mix(mix(roughnessFactor,.29,film)'));
  assert.ok(shader.fragmentShader.includes('frost=deposits.y*retained'));
 }finally{skin.dispose();}
 const inert={...solarBody('venus'),id:'hot',atmosphere:{temperatureK:560,composition:{CO2:.98,N2:.02}}};
 assert.equal(forecast({body:inert,weather:wet,altitudeM:47000}).phase,null);
});
