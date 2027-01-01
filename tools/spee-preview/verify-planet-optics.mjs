import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {airState,skyLighting,terrainLighting} from '../../src/spee/game/air-layers.mjs';
import {solarBody,SOLAR_SYSTEM} from '../../src/spee/game/solar-system.mjs';
import {EPOCH_2183} from '../../src/spee/game/orbital-mechanics.mjs';
import {terrainProfile,terrainFrame,terrainSample,terrainHeight} from '../../src/spee/game/planet-terrain.mjs';
import {mapWater,mapTextureLand,setEarthAtlas,clearEarthAtlas} from '../../src/spee/game/planet-maps.mjs';
import {createPlanetSite,evaluateLanding} from '../../src/spee/game/planet-site.mjs';
import {createSea} from '../../src/spee/rendering/planet-water.mjs';
import {coastChannel,buildPlanetTile,planetBuffers,tileBytes} from '../../src/spee/rendering/planet-surface.mjs';
import {createPlanetIllumination} from '../../src/spee/rendering/planet-illumination.mjs';
import {actorShade,footLight} from '../../src/spee/rendering/planet-shadows.mjs';
import {createSurfaceMaterial} from '../../src/spee/rendering/planet-material.mjs';
import {createPlanetTiles} from '../../src/spee/rendering/planet-tiles.mjs';
import {createPlanetStage} from '../../src/spee/rendering/planet-stage.mjs';
import {createSkyShells} from '../../src/spee/rendering/sky-shells.mjs';

const earth=solarBody('earth'),moon=solarBody('moon');
const near=(x,y,e=.0001)=>assert.ok(Math.abs(x-y)<e,x+' / '+y);
function image(width=64,height=width/2){
 const data=new Uint8Array(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4;
  data[i]=34;data[i+2]=x<width/2?1:255;data[i+3]=255;
 }
 return {data,width,height};
}
function compile(skin){
 const shader={...T.ShaderLib.standard,uniforms:{}};
 skin.material.onBeforeCompile(shader);return shader;
}
function frame(opts={}){
 const camera=new T.PerspectiveCamera(64,16/9,.05,1e8);
 const f={body:earth,stamp:EPOCH_2183,lat:0,lon:0,sun:new T.Vector3(-.6,.8,0),
  speedMps:0,verticalMps:0,quality:2,yaw:0,pitch:-.15,role:'ship',roll:0,
  altitudeM:36,heightM:36,lights:true,airborne:true,camera,...opts};
 camera.position.set(0,f.altitudeM,0);camera.rotation.set(f.pitch,Math.PI+f.yaw,0,'YXZ');
 f.air=airState(f);return f;
}
test('surface · the local coast preserves the exact dry sign, latitude scale, poles and date line',()=>{
 const data=image(),reference=mapTextureLand(earth);
 assert.equal(reference,null);
 setEarthAtlas({data,day:data});
 try{
  const mask=mapTextureLand(earth),radius=earth.radiusM;
  for(const lat of [0,.45,-1.23]){
   for(const metres of [-130,-50,-1,-.01,.01,1,50,130]){
    const lon=metres/(radius*Math.cos(lat));
    const wet=mapWater(earth,lat,lon),basis=terrainFrame(lat,lon);
    const signal=coastChannel(mask,radius,...basis.up,wet);
    assert.equal(signal>=128,wet);
    near((signal-127.5)*.5,Math.min(63.75,Math.max(-63.75,-metres)),.26);
   }
  }
  for(const lat of [-Math.PI/2,0,Math.PI/2]){
   for(const lon of [-Math.PI,0,Math.PI]){
    const wet=mapWater(earth,lat,lon),signal=coastChannel(mask,radius,...terrainFrame(lat,lon).up,wet);
    assert.ok(Number.isInteger(signal)&&signal>=0&&signal<=255);
    assert.equal(signal>=128,wet);
   }
  }
  assert.equal(evaluateLanding(earth,0,-34/radius,0).reason,'water');
  assert.equal(evaluateLanding(earth,0,34/radius,0).ok,true);
  // A local elevation patch is authoritative even when the global mask
  // has the opposite sign. It cannot create a water receiver on a dry cell.
  const up=terrainFrame(.26,-13/radius).up;
  assert.ok(coastChannel(mask,radius,...up,0)<128);
  assert.ok(coastChannel(mask,radius,...up,1)>=128);
  const aux={};
  terrainSample(earth,terrainProfile(earth),...terrainFrame(.26,.1).up,aux);
  assert.equal(aux.moisture,null);assert.equal(aux.impactM,null);
  assert.equal(aux.waterDepthM,null);
  const t={id:'coast',face:'pz',level:18,x:2**17,y:2**17};
  const tile=buildPlanetTile(earth,t,8);
  assert.equal(planetBuffers(tile).reduce((s,v)=>s+v.byteLength,0),tileBytes(8));
  for(let i=0;i<tile.channels.length;i+=2)assert.ok(tile.channels[i]<128);
 }finally{clearEarthAtlas();}
});
test('surface · true procedural depth leaves contacts unchanged and dry worlds do not compile seas',()=>{
 let wet=0,land=0;
 const p=terrainProfile(earth);
 for(let i=0;i<120;i++){
  const lat=Math.sin(i)*1.3,lon=Math.cos(i*.81)*3,a={};
  const h=terrainSample(earth,p,...terrainFrame(lat,lon).up,a);
  assert.equal(h,terrainHeight(earth,lat,lon));
  assert.ok(Number.isFinite(a.moisture)&&Number.isFinite(a.impactM));
  if(a.water){wet++;assert.ok(a.waterDepthM>0);assert.equal(h,0);}
  else{land++;assert.equal(a.waterDepthM,0);}
 }
 assert.ok(land&&wet);
 for(const body of [SOLAR_SYSTEM.star,...SOLAR_SYSTEM.bodies]){
  const skin=createSurfaceMaterial(T,body),shader=compile(skin);
  try{
   assert.equal('PLANET_SEAS' in skin.material.defines,body===earth,body.id);
   assert.equal(!!shader.uniforms.seaPhase,body===earth);
   if(body===earth){
    assert.ok(shader.fragmentShader.includes('roughnessFactor=mix(roughnessFactor'));
    assert.ok(shader.fragmentShader.includes('fresnel=.02037'));
   }
  }finally{skin.dispose();}
 }
});
test('surface · phases follow the saved epoch and gravity, ignore frame rate, and stay still in calm mode',()=>{
 const state=(body,values={})=>{
  const sea=createSea(T,body);
  const f=frame({body,...values});
  sea.update(f);
  return {phase:sea.uniforms.seaPhase.value.toArray(),sky:sea.uniforms.seaSky.value.toArray()};
 };
 const stamp=EPOCH_2183+17.4;
 const a=state(earth,{stamp,time:5});
 assert.deepEqual(a,state(earth,{stamp,time:90000,quality:0}));
 assert.notDeepEqual(a.phase,state(earth,{stamp:stamp+.05}).phase);
 assert.notDeepEqual(a.phase,state({...earth,gravity:2.4},{stamp}).phase);
 assert.ok(state(earth,{stamp:1e11}).phase.every(n=>Number.isFinite(n)&&Math.abs(n)<2*Math.PI));
 assert.deepEqual(state(earth,{stamp,calm:true}).phase,[0,0,0,0]);
 const breeze=state(earth,{weather:{cover:1,storm:1,precipitation:1}});
 assert.ok(breeze.sky[3]>a.sky[3]);
});

test('surface · tiles borrow the sky volume, follow local weather and release it exactly once',()=>{
 const scene=new T.Scene(),stage=createPlanetStage(T,scene,{createPlanetTiles,createSkyShells,
  worker:false,skyLighting,terrainLighting,getSite:()=>null});
 const f=frame();
 stage.update(f);
 const mesh=stage.tiles.mesh,domain=stage.sky.cloudDomain;
 const shader=compile(mesh);
 assert.ok(mesh.material.defines.PLANET_CLOUDS);
 assert.equal(shader.uniforms.uCells,domain.uCells);
 assert.equal(shader.uniforms.uCells.value,stage.sky.root.material.uniforms.uCells.value);
 assert.ok(domain.cloudEnabled.value);
 assert.ok(shader.vertexShader.includes('cloudLight(radial,cloudHeight'));
 assert.ok(shader.fragmentShader.includes('outgoingLight*=vBeam'));
 assert.equal(shader.uniforms.mainCast,stage.illumination.surface.mainCast);
 const mark=domain.uSpin.value.clone();
 f.stamp+=3100;f.air=airState(f);stage.update(f);
 assert.ok(domain.uSpin.value.distanceTo(mark)>.0001);
 assert.deepEqual(f.terrainLighting,terrainLighting(f));
 f.atmosphere=false;stage.update(f);
 assert.equal(domain.cloudEnabled.value,false);
 let n=0;
 domain.uCells.value.addEventListener('dispose',()=>n++);
 f.skipPrimary=true;stage.update(f);
 assert.equal(stage.tiles.mesh,null);
 assert.equal(stage.illumination.stats().sceneLights,0);
 assert.equal(n,0);
 stage.update(frame({body:moon}));
 assert.equal(domain.cloudEnabled.value,false);
 assert.equal(stage.tiles.mesh.material.defines.PLANET_CLOUDS,undefined);
 stage.dispose();
 assert.equal(domain.uCells.value,null);assert.equal(n,1);
 assert.equal(scene.children.length,0);
});
test('surface · aircraft light and penumbra descend toward real ground and disappear on departure',()=>{
 const scene=new T.Scene(),stage=createPlanetIllumination(T,scene,()=>null);
 const f=frame();
 stage.update(f);
 const a=stage.stats();
 assert.equal(a.lamp,'dropship');assert.equal(a.sceneLights,1);
 assert.ok(a.shipShadow>.1);assert.equal(a.apcShadow,0);
 assert.equal(a.coneBatch,2);
 const spot=stage.lamps[0],p=stage.surface.mainCast.value;
 near(p.x,(f.heightM+3.98)*.6/.8);near(p.y,0);
 assert.ok(spot.position.y>spot.target.position.y);
 assert.ok(spot.position.z<spot.target.position.z);
 const light=spot.position.clone();
 f.viewYaw=Math.PI;f.camera.position.x=-6;stage.update(f);
 assert.ok(light.equals(spot.position));
 f.sunVisible=0;stage.update(f);assert.equal(stage.stats().shipShadow,0);
 f.sunVisible=1;f.quality=0;stage.update(f);assert.equal(stage.stats().coneBatch,0);
 assert.equal(stage.stats().lamp,'dropship');
 f.quality=2;f.atmosphere=false;stage.update(f);
 assert.equal(stage.stats().coneBatch,0);
 f.atmosphere=true;f.lights=false;stage.update(f);assert.equal(stage.stats().sceneLights,0);
 assert.ok(stage.stats().shipShadow>0);
 const previous=f.heightM;
 for(const values of [{skipPrimary:true},{moored:true},{traveling:true},{heightM:284},{body:solarBody('jupiter')},{body:SOLAR_SYSTEM.star}]){
  stage.update(frame({heightM:previous,...values}));
  assert.equal(spot.parent,null);assert.equal(spot.target.parent,null);
  assert.equal(stage.stats().shipShadow+stage.stats().apcShadow+stage.stats().coneBatch,0);
 }
 stage.update(frame({body:moon}));assert.equal(stage.stats().coneBatch,0);
 assert.equal(spot.parent,scene);assert.equal(stage.stats().sceneLights,1);
 stage.dispose();stage.dispose();assert.equal(scene.children.length,0);
});
test('surface · the landed drop, deployment and vehicle controls reach both lamps and the real crew',()=>{
 const site=createPlanetSite({body:moon,lat:0,lon:0,yaw:.55});
 const scene=new T.Scene(),lens=createPlanetIllumination(T,scene,()=>site);
 const display=()=>{
  const f=frame({...site.observer(),airborne:false,body:moon});
  lens.update(f);return lens.stats();
 };
 try{
  site.state.main.lights=site.state.apc.lights=true;
  const before=JSON.stringify(site.checkpoint());
  const ship=display();
  assert.equal(JSON.stringify(site.checkpoint()),before);
  assert.equal(ship.lamp,'dropship');assert.equal(ship.second,null);assert.equal(ship.sceneLights,1);
  assert.ok(ship.shipShadow>0);assert.equal(ship.apcShadow,0);
  assert.equal(site.command('deploy').ok,true);
  for(let i=0;i<420;i++)site.step(.05,{});
  assert.equal(site.motors.liftState.phase,'deployed');
  const deployed=display();
  assert.equal(deployed.sceneLights,2);
  assert.equal(deployed.second,'apc');assert.ok(deployed.apcShadow>0);
  site.state.apc.lights=false;assert.equal(display().sceneLights,1);
  assert.equal(lens.lamps[1].parent,null);
  site.state.main.lights=false;assert.equal(display().sceneLights,0);
  assert.equal(lens.lamps[0].target.parent,null);
  site.state.apc.lights=true;assert.equal(display().lamp,'apc');
  assert.equal(site.command('leave').ok,true);
  for(let i=0;i<54;i++)site.step(.05,{yaw:site.origin.yaw,forward:1});
  for(let i=0;i<10;i++)site.step(.05,{yaw:site.origin.yaw});
  assert.equal(site.command('board').ok,true);assert.equal(site.state.role,'apc');
  site.state.main.lights=true;
  const driver=display();
  assert.equal(driver.lamp,'apc');assert.equal(driver.second,'dropship');
  const a=lens.surface.carCast.value;
  near(Math.hypot(a.z,a.w),1);
 }finally{lens.dispose();site.dispose();}
 assert.equal(scene.children.length,0);
});
test('surface · nearby action light pressure limits simultaneous sources and retains a ground receiver',()=>{
 const site=createPlanetSite({body:moon,lat:0,lon:0,yaw:0});
 assert.equal(site.command('deploy').ok,true);
 for(let i=0;i<420;i++)site.step(.05,{});
 site.state.apc.lights=site.state.main.lights=true;
 const scene=new T.Scene(),lens=createPlanetIllumination(T,scene,()=>site);
 const pool=Array.from({length:8},()=>new T.PointLight(0xffefd7,1));
 scene.add(...pool);
 const f=frame({...site.observer(),airborne:false,body:moon});
 try{
  for(const n of [8,7,6,0]){
   for(const [i,lamp] of pool.entries())lamp.intensity=i<n?2:0;
   lens.update(f);
   const report=lens.stats();
   assert.equal(report.sceneLights,Math.min(2,8-n));
   assert.equal(report.groundFallback,n>=7);
   assert.ok(report.sceneLights+n<=8);
  }
  lens.update(frame({skipPrimary:true}));
  assert.equal(lens.stats().sceneLights,0);
  assert.equal(lens.stats().groundFallback,false);
 }finally{lens.dispose();site.dispose();scene.remove(...pool);for(const l of pool)l.dispose();}
 assert.equal(scene.children.length,0);
});
test('surface · local contact shadows distinguish an upright, crouching and fallen Marine',()=>{
 const rot=new T.Matrix3(),v={yaw:0,order:'move'};
 const light=footLight(new T.Vector3(),frame(),rot);
 const full=actorShade(v,light,1.1),low=actorShade({...v,order:'cover',travel:'arrived'},light,1.1);
 assert.ok(full.reach>low.reach&&low.reach>0);
 near(full.yaw,Math.PI*.5,.02);
 assert.equal(actorShade({...v,down:true},light,1.1).reach,0);
 footLight(light,frame({sun:{x:1,y:-.04,z:0}}),rot);
 assert.equal(actorShade(v,light,1.1).reach,0);
});
