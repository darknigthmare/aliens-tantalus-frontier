import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {solarBody} from '../../src/spee/game/solar-system.mjs';
import {createPlanetSite} from '../../src/spee/game/planet-site.mjs';
import {createPlanetTiles} from '../../src/spee/rendering/planet-tiles.mjs';
import {surfaceLimits,createSurfacePlanner} from '../../src/spee/rendering/planet-lod.mjs';
import {createRelayViews} from '../../src/spee/rendering/planet-relay-views.mjs';

function exercise(){
 const body=solarBody('moon'),crew=['lindholm','mensah','marceau','deshmukh'].map(id=>({id}));
 const site=createPlanetSite({body,lat:0,lon:0,yaw:0,crew});
 const relay=createRelayViews(T);
 function run(t,input={}){
  for(let i=0;i<Math.round(t*20);i++)site.step(.05,input);
  site.drain();
 }
 function command(id,t=0){assert.deepEqual(site.command(id),{ok:true},id);if(t)run(t);}
 function frame(quality){
  const o=site.observer(),camera=new T.PerspectiveCamera(o.fov,16/9,.05,12000);
  camera.position.set(0,o.altitudeM,0);camera.rotation.set(o.pitch,Math.PI+o.yaw,o.roll,'YXZ');
  camera.updateMatrixWorld(true);
  return {...o,body,camera,quality,viewportHeight:500,relayViews:relay(o,site)};
 }
 command('deploy',22);command('leave');run(2.7,{yaw:0,forward:1});run(.5,{yaw:0});
 command('cabWalkIn',3);command('cabDriver',3);command('cabDrive:ignition');
 return {site,command,frame};
}
async function inspect(f){
 const scene=new T.Scene(),tiles=createPlanetTiles(T,scene,{worker:false});
 const limits=surfaceLimits(f.quality),planner=createSurfacePlanner(T);
 const plan=planner.plan(f,limits);
 let stats;
 for(let i=0;i<500;i++){
  tiles.update(f);stats=tiles.stats();
  assert.ok(stats.pending<=limits.queue&&stats.visible<=limits.leaves&&stats.bytes<=stats.capacity);
  if(!stats.pending)break;
  await new Promise(resolve=>setTimeout(resolve,1));
 }
 assert.equal(stats.pending,0);assert.equal(stats.failures,0);assert.equal(stats.visible,stats.target);
 scene.updateMatrixWorld(true);
 const ray=new T.Raycaster(),hits=[];
 for(const {camera} of f.relayViews)for(const x of [-.48,0,.48]){
  ray.setFromCamera({x,y:-.54},camera);
  hits.push(ray.intersectObject(tiles.mesh)[0]?.distance??Infinity);
 }
 ray.set(f.camera.position,new T.Vector3(0,-1,0));
 const ground=ray.intersectObject(tiles.mesh)[0]?.distance;
 tiles.dispose();assert.equal(scene.children.length,0);
 return {...stats,hits,ground,relayed:plan.counts.relayed};
}

test('Surface relay demand follows power, station, disembarkation, casualties and sensor link',()=>{
 const {site,command,frame}=exercise();
 const active=()=>frame(0).relayViews.length;
 assert.equal(active(),0);command('cabDrive:rear');assert.equal(active(),1);
 site.state.apc.systems.sensors=0;assert.equal(active(),0);
 site.state.apc.systems.sensors=100;assert.equal(active(),1);
 command('cabDrive:rear');assert.equal(active(),0);
 command('cabCommand',3);assert.equal(active(),0);
 command('cabSend',25);assert.equal(active(),4);
 site.state.crew[1].down=true;assert.equal(active(),3);
 site.state.apc.systems.sensors=0;assert.equal(active(),0);
 site.dispose();
});
for(const quality of [0,1,2])test('Single surface batch covers the reversing camera and all four helmet feeds · '+quality,async()=>{
 const {site,command,frame}=exercise();
 command('cabDrive:rear');
 for(const rear of [true,false]){
  if(!rear){command('cabDrive:rear');command('cabCommand',3);command('cabSend',25);}
  const f=frame(quality),s=await inspect(f);
  assert.equal(s.hits.length,rear?3:12);
  for(const d of s.hits)assert.ok(d>1&&d<10,'No ground in lens at '+d);
  assert.ok(Math.abs(s.ground-f.heightM)<.03,'Main eye stays on its collision ground');
  if(!rear)assert.ok(s.relayed>0,'Expected at least one tile culled by the main view');
  const original=createSurfacePlanner(T).plan({...f,relayViews:[]},surfaceLimits(quality));
  assert.equal(original.counts.relayed,0);
  assert.ok(s.visible>=original.target||s.target===s.limit);
 }
 site.dispose();
});
