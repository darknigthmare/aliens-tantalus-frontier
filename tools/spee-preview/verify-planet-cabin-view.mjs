import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {createDropshipCargoView} from '../../src/spee/rendering/dropship-cargo-view.mjs';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import {createPlanetCabinView} from '../../src/spee/rendering/planet-cabin-view.mjs';
import {helmetFeed} from '../../src/spee/rendering/camera-view.mjs';
import {createPlanetSite} from '../../src/spee/game/planet-site.mjs';
import {solarBody} from '../../src/spee/game/solar-system.mjs';

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const ids=['ud4l','ud4l_cockpit','ud4l_hold','m577'];
initFigures(T);
await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(i=>[i,i]))});
const near=(a,b,t=.00001)=>assert(Math.abs(a-b)<t,a+' vs '+b);
// WebGL and lettering are exercised by verify-planet-cabin-browser.
// Here use the actual Three camera matrices and read captures before rasterisation.
function rig(){
 const before=globalThis.document;
 globalThis.document={createElement(type){
  assert.equal(type,'canvas');
  const q=new Proxy({measureText:t=>({width:t.length*14})},{get:(o,k)=>o[k]??(()=>{})});
  return {getContext:()=>q};
 }};
 const K=makeYardSet(T),scene=new T.Scene(),eye=new T.PerspectiveCamera(64,1.66,.035,9000);
 const crew=['lindholm','mensah','marceau','deshmukh'].map(id=>({id}));
 const site=createPlanetSite({body:solarBody('moon'),lat:.33157359,lon:1.9287945,yaw:-.928,crew});
 const s=site.state,c=site.cabin,root=K.node(scene,'site');root.matrixAutoUpdate=false;
 const main=buildMotor(K,site.ship),apc=buildMotor(K,site.apc);
 root.add(main.root,apc.root);
 const stores=createDropshipCargoView(T,{dropship:main.root,apc:apc.root});
 let target=null,throwNext=false;
 const captures=[];
 const renderer={shadowMap:{autoUpdate:true},xr:{enabled:true},
  getRenderTarget:()=>target,setRenderTarget:t=>target=t,clear(){},
  render(_scene,camera){
   captures.push({eye:camera.position.clone(),quaternion:camera.quaternion.clone(),target,camera,outside:apc.root.visible});
   if(throwNext){throwNext=false;throw Error('interrupted optics');}
  }};
 const view=createPlanetCabinView(K,scene,root,site,{renderer,quality:.8,lang:()=>'fr',main,apc,stores});
 function draw(){
  root.matrix.identity();root.updateMatrixWorld(true);view.restore();
  main.update(s.main,.1,s.time,{cargo:true});stores.update({...site.motors.liftState,world:s.apc});
  if(site.motors.present())apc.update(s.apc,.1,s.time);
  apc.root.visible=!site.turret.active;
  const f={...site.observer(),camera:eye};
  view.begin();root.matrix.set(...site.land.relative(f));root.updateMatrixWorld(true);
  view.instruments(f,.1);
  if(view.unit){
   near(eye.position.x,0,.001);near(eye.position.y,f.altitudeM,.001);near(eye.position.z,0,.001);
  }
  return f;
 }
 const run=(sec,i={})=>{for(let n=0;n<Math.round(sec*20);n++)site.step(.05,i);};
 const act=(id,t=0)=>{const a=site.command(id);assert.ok(a.ok,id+' '+a.reason);run(t);};
 const drive=()=>{
  act('deploy',24);act('leave');run(2.7,{yaw:site.origin.yaw,forward:1});run(.55,{yaw:site.origin.yaw});act('board');
  assert.equal(s.role,'apc');act('cabCamera');
 };
 const probe=o=>{
  const p=o.getWorldPosition(new T.Vector3()).project(eye),x=(p.x+1)*.5,y=(1-p.y)*.5;
  assert.ok(p.z<1&&p.z>=-1,o.name+' clipped');
  return {x,y,id:view.pick(x,y)};
 };
 const dispose=()=>{
  view.dispose();stores.dispose();site.dispose();K.drop();
  if(before===undefined)delete globalThis.document;else globalThis.document=before;
 };
 return {s,c,site,root,eye,stores,main,apc,renderer,captures,view,act,run,drive,draw,probe,dispose,interrupt:()=>throwNext=true};
}
test('Measured Cheyenne boarding retains the exact secured hull, bridge cut and moving lift in a curved site frame',()=>{
 const t=rig();
 try{
  t.draw();assert.equal(t.view.ship,null);t.act('cabWalk',.42);t.draw();
  assert.ok(t.view.ship.gallery.cut>0);assert.ok(t.apc.root.parent===t.main.root);
  t.run(2);t.draw();assert.equal(t.view.ship.gallery.treads.length,5);
  for(const x of [-.57,-.49,0,.49,.57])for(const y of [4.71,4.92,5.04]){
   const ray=new T.Raycaster(new T.Vector3(0,4.815,6.22),new T.Vector3(x,y-4.815,.418).normalize(),0,1.2);
   t.view.ship.root.updateMatrixWorld(true);
   ray.ray.applyMatrix4(t.view.ship.root.matrixWorld);
   assert.ok(ray.intersectObject(t.view.ship.gallery.root).length,'Cockpit seam '+x+' '+y);
  }
  t.act('cabLeave',.8);const a=t.draw();assert.equal(a.station,'transfer');
  t.run(.85);t.draw();assert.ok(t.view.skin.hoist.position.y>=0&&t.view.skin.hoist.position.y<3.28);
  t.run(2);t.draw();assert.equal(t.view.unit,null);assert.ok(!t.view.ship.root.visible);
 }finally{t.dispose();}
});
test('Every real M577 switch, rear lens, shutter and the emergency control path use the site camera once',()=>{
 const t=rig();
 try{
  t.drive();t.draw();assert.equal(t.view.unit,'apc');assert.ok(!t.apc.root.visible);
  const a=t.view.car;
  assert.equal(a.dash.buttons.size,12);
  for(const [id,p] of a.dash.buttons){
   const q=t.probe(p);assert.equal(q.id,id==='go'?'cabCommand':id==='relief'?'cabWalk':'cabDrive:'+id);
  }
  t.act('cabDrive:hatch',1);t.draw();near(a.leaf.position.z,-1.3);
  t.act('cabDrive:hatch',1);t.act('cabDrive:rear',.2);t.draw();
  assert.ok(a.dash.liveRear);
  const rear=t.captures.at(-1),expected=new T.Vector3(0,1.85,-3.06).applyMatrix4(a.group.matrixWorld);
  near(rear.eye.distanceTo(expected),0);
  assert.equal(rear.camera.name,'apc-reversing-camera');assert.ok(t.renderer.xr.enabled&&t.renderer.shadowMap.autoUpdate);
  t.act('cabCamera');t.draw();assert.equal(t.view.unit,null);assert.ok(t.apc.root.visible);
 }finally{t.dispose();}
});
test('Four physical video screens capture transformed helmet poses. Receiver and render target recover after a failed pass',()=>{
 const t=rig();
 try{
  t.drive();t.act('cabCommand',3);t.act('cabSend',24);t.interrupt();
  for(let i=0;i<16;i++){t.run(.1);t.draw();}
  const a=t.view.car;
  for(const [i,f] of a.feeds.entries()){
   assert.ok(f.live);
   assert.equal(t.probe(f.screen).id,'cabFeed:'+i);
   const p=t.captures.filter(p=>p.target===f.rt).at(-1);assert.ok(p?.outside);
   const feed=helmetFeed({mates:t.s.crew},i);
   const expected=new T.Vector3(...feed.position).applyMatrix4(t.root.matrixWorld);
   near(p.eye.distanceTo(expected),0,.0001);
   const target=new T.Vector3(...feed.target).applyMatrix4(t.root.matrixWorld);
   const direction=new T.Vector3(0,0,-1).applyQuaternion(p.quaternion);
   near(target.sub(expected).normalize().dot(direction),1,.0001);
  }
  assert.ok(!t.apc.root.visible&&t.renderer.xr.enabled&&t.renderer.shadowMap.autoUpdate);
  assert.equal(t.renderer.getRenderTarget(),null);
  t.act('cabFeed:2');t.draw();assert.ok(t.eye.fov<32);
  t.s.apc.systems.sensors=0;t.draw();assert.ok(a.feeds.every(f=>!f.live));
 }finally{t.dispose();}
});
