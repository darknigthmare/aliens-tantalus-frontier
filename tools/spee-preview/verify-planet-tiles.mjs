import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {terrainHeight} from '../../src/spee/game/planet-terrain.mjs';
import {setEarthAtlas,clearEarthAtlas,captureEarthRelief} from '../../src/spee/game/planet-maps.mjs';
import {solarBody,SOLAR_SYSTEM} from '../../src/spee/game/solar-system.mjs';
import {createPlanetStage} from '../../src/spee/rendering/planet-stage.mjs';
import {createPlanetTiles} from '../../src/spee/rendering/planet-tiles.mjs';
import {surfaceLimits} from '../../src/spee/rendering/planet-lod.mjs';

const corner=Math.atan(1/Math.sqrt(2)),sun=new T.Vector3(-.4,.36,.78).normalize();
function scene(){
 const world=new T.Scene(),camera=new T.PerspectiveCamera(64,16/9,.05,1e8);
 const stage=createPlanetStage(T,world,{createPlanetTiles,worker:false});
 function draw(id,{heightM=2,lat=.29,lon=-1.3,quality=2,pitch=-.4,yaw=0,speedMps=0}={}){
  const body=typeof id==='string'?solarBody(id):id;
  const altitudeM=terrainHeight(body,lat,lon)+heightM;
  const f={body,camera,lat,lon,heightM,altitudeM,quality,speedMps,pitch,yaw,viewportHeight:540,sun};
  camera.position.set(0,altitudeM,0);camera.rotation.set(pitch,Math.PI-yaw,0,'YXZ');
  stage.update(f);world.updateMatrixWorld(true);
  return stage.tiles.stats();
 }
 function contact(){
  const ray=new T.Raycaster(camera.position,new T.Vector3(0,-1,0));
  const hits=ray.intersectObject(stage.tiles.mesh);
  return hits[0]?.distance??Infinity;
 }
 function budget(stats){
  assert.ok(stats.bytes<=stats.capacity);assert.ok(stats.visible<=stats.limit);
  assert.ok(stats.pending<=surfaceLimits(stats.quality).queue);
  assert.equal(stats.failures,0);assert.ok(stats.triangles<=stats.limit*500);
 }
 return {world,stage,draw,contact,budget};
}
async function settle(s,body,params){
 let stats=s.draw(body,params);
 for(let i=0;i<1000&&stats.pending;i++){
  await new Promise(resolve=>setTimeout(resolve,2));stats=s.draw(body,params);
 }
 assert.equal(stats.pending,0);assert.equal(stats.visible,stats.target);
 return stats;
}
test('first-frame contact through camera rebasing and cube corners is accurate to a centimetre on all tiers',()=>{
 const s=scene(),cases=[[0,0],[.7,Math.PI],[-.7,-Math.PI],[Math.PI/2,1],[-Math.PI/2,-1],[corner,Math.PI*.25],[corner+1e-8,Math.PI*.25-5e-8],[.45468,-.50930]];
 let worst=0;
 try{
  for(const body of ['earth','moon','styx','phobos','deimos'])for(let quality=0;quality<=2;quality++){
   for(const [lat,lon] of cases){
    const value=s.draw(body,{lat,lon,quality});
    s.budget(value);assert.ok(value.level>10);
    const error=Math.abs(s.contact()-2);
    assert.ok(error<.01,`${body} Q${quality} ${lat} ${lon} · ${error} m`);worst=Math.max(worst,error);
   }
  }
  console.info('Maximum vertical deviation, m',worst);
 }finally{s.stage.dispose();}
 assert.equal(s.world.children.length,0);
});
test('all solar surfaces install without pending geometry from the previous world, regardless of radius',()=>{
 const s=scene();
 try{
  for(const b of [SOLAR_SYSTEM.star,...SOLAR_SYSTEM.bodies]){
   const value=s.draw(b,{heightM:b.radiusM*1.5,pitch:-1.55,quality:0});
   assert.equal(value.body,b.id);assert.ok(value.visible>0);
   assert.equal(s.world.children.filter(v=>v.isMesh).length,1);s.budget(value);
  }
  assert.ok(s.stage.tiles.stats().cancelled>0);
 }finally{s.stage.dispose();}
 assert.equal(s.stage.tiles.stats().bytes,0);assert.equal(s.stage.tiles.stats().disposed,true);
});
test('full descent, sharp turn and return refine visible packets only, repeat frames reuse the index buffer',async()=>{
 const s=scene(),path=[
  {heightM:3e6,pitch:-1.52},{heightM:320000,pitch:-.45},{heightM:15500,speedMps:818},
  {heightM:419,speedMps:79},{heightM:2,lat:.69,lon:-1.4},{heightM:2,lat:.69,lon:-1.4,yaw:3},
  {heightM:600000,pitch:-.87}
 ];
 try{
  for(const quality of [0,2]){
   const steps=[];
   for(const p of path){
    const frame={quality,...p},stats=await settle(s,'moon',frame);
    s.budget(stats);steps.push(stats);
    if(p.heightM<=2)assert.ok(Math.abs(s.contact()-p.heightM)<.01);
    const same=s.draw('moon',frame);
    assert.equal(same.joins,stats.joins);
    assert.equal(same.loads,stats.loads);
    assert.equal(same.synchronous,stats.synchronous);
   }
   assert.ok(steps[0].level<steps[3].level&&steps[5].level>steps.at(-1).level);
   assert.ok(steps[3].stitches&&steps[3].frustum&&steps[3].horizon);
   assert.ok(steps.at(-1).loads>steps[0].loads);
  }
 }finally{s.stage.dispose();}
});
test('the far side is culled, the local contact remains when looking up, the returned scene owns no old meshes',()=>{
 const s=scene();
 try{
  const deep=s.draw('mars',{heightM:1e8,pitch:1.55});
  assert.equal(deep.visible,0);assert.ok(deep.frustum>0);
  const local=s.draw('mars',{pitch:1.52});
  assert.ok(local.horizon+local.frustum>0);assert.ok(Math.abs(s.contact()-2)<.01);
  const m=s.stage.tiles.mesh;
  let geometryFreed=0,materialFreed=0;
  m.geometry.addEventListener('dispose',()=>geometryFreed++);m.material.addEventListener('dispose',()=>materialFreed++);
  s.stage.tiles.invalidate();assert.ok(!s.world.children.includes(m));
  assert.equal(geometryFreed,1);assert.equal(materialFreed,1);
  s.draw('moon');assert.notEqual(s.stage.tiles.mesh,m);
 }finally{s.stage.dispose();}
});
test('DEM publication at rest invalidates old packets and changes the rendered and physical ground together',()=>{
 const s=scene();
 try{
  const f={lat:0,lon:0},initial=s.draw('earth',f),fixture={width:8,height:4,data:new Uint8Array(8*4*4).fill(255)};
  setEarthAtlas({data:fixture,day:fixture,night:fixture});
  const raster=s.draw('earth',f);
  assert.notEqual(initial.key,raster.key);assert.equal(raster.groundM,8800);assert.ok(Math.abs(s.contact()-2)<.01);
  captureEarthRelief({lat:0,lon:0,projection:{metres:()=>[111100,111100]},patch(_a,_b,_s,_n,out){out.fill(175.26);}}, {radius:220,n:11});
  const after=s.draw('earth',f);
  assert.notEqual(raster.key,after.key);assert.ok(Math.abs(after.groundM-175.26)<.001);assert.ok(Math.abs(s.contact()-2)<.01);
 }finally{s.stage.dispose();clearEarthAtlas();}
});
