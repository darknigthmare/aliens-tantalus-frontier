import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,buildApc,buildDropship} from '../../src/spee/rendering/figures.mjs';
import {buildCockpit} from '../../src/spee/rendering/approach-view.mjs';
import {dropshipCockpitFrame} from '../../src/spee/rendering/dropship-flight-view.mjs';
import {createDropshipCargoView} from '../../src/spee/rendering/dropship-cargo-view.mjs';
import {makeYardSet} from '../../src/spee/rendering/motor-forms.mjs';
import {createBoardingView,attachBoardingSkin,testRestraint} from '../../src/spee/rendering/patrol-boarding.mjs';
import {createPatrol} from '../../src/spee/game/patrol.mjs';
import {GALLERY,STEPS,JAWS,rampFloor} from '../../src/spee/game/patrol-cabins.mjs';

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const ids=['ud4l','ud4l_cockpit','ud4l_hold','m577'];
initFigures(T);
await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(i=>[i,i]))});
const near=(a,b,t=.00001)=>assert(Math.abs(a-b)<t,a+' vs '+b);
const f=dropshipCockpitFrame(),person=()=>new T.Vector3();
const cockpit=()=>{
 const g=buildCockpit(T);g.position.set(...f.eye);g.rotation.y=Math.PI;return g;
};
function rig(language){
 const K=makeYardSet(T),scene=new T.Scene(),apc=buildApc(),hull=buildDropship(),model=cockpit();
 const sim=createPatrol(),cab=sim.deck.cabs.main;
 scene.add(hull,apc,model);
 const stores=createDropshipCargoView(T,{dropship:hull,apc});
 const skin=attachBoardingSkin(K,hull);
 const view=createBoardingView(K,scene,{cab,cockpit:model,language});
 function update(interior=true){
  skin.restore();
  const s=sim.s,c=sim.cargo.state,a=s.transfer;
  stores.update(c);testRestraint(stores,sim.boarding);
  skin.update(interior,apc,s.player.local,a&&a.kind!=='seat',s.main.door);
  view.update({vehicle:s.main,local:s.player.local,cargo:c,boarding:s.boarding,transfer:a,time:s.time});
  scene.updateMatrixWorld(true);
 }
 const run=(seconds,i={})=>{for(let j=0;j<Math.round(seconds*20);j++)sim.step(.05,i);update();};
 const cmd=(action,arg)=>assert(sim.command(action,arg).ok,action);
 const done=()=>{skin.restore();stores.dispose();K.drop();};
 return {sim,K,scene,apc,hull,model,cab,stores,skin,view,update,run,cmd,done};
}
test('The project cockpit opens through its fixed rear bulkhead without modifying any shared project geometry',()=>{
 const pristine=cockpit(),r=rig(),{view:v}=r;
 const ray=new T.Raycaster(new T.Vector3(0,4.76,6.42),new T.Vector3(0,0,1),0,.365);
 const hits=g=>{g.updateMatrixWorld(true);return ray.intersectObject(g).length;};
 assert(hits(pristine)>0);assert(hits(cockpit())>0);
 assert(v.cut>0);assert.equal(hits(r.model),0);
 r.cmd('walkIn');r.run(3);assert(hits(v.root)>0);
 assert.equal(v.treads.length,5);
 for(let i=0;i<5;i++){
  const m=v.treads[i],s=STEPS[i];
  near(m.position.z,s.z);near(m.position.y+m.scale.y*.5,s.y,.003);
  near(m.scale.z,s.depth);near(m.scale.x,s.width);
 }
 r.run(1.46,{forward:1});r.cmd('use');
 let crossed=0;
 while(r.sim.s.transfer){
  r.sim.step(.02);r.update();
  const p=r.sim.s.player.local;
  if(p.z>6.56&&p.z<6.73){
   crossed++;assert(Math.abs(v.gates[0].position.x)>.59);assert.equal(hits(v.root),0);
  }
 }
 assert(crossed);
 assert.equal(r.sim.role(),'driver');
 r.done();
});
test('One live APC and one cradle follow lock, unlock, view switches, existing wing visibility and emergency lights',()=>{
 const r=rig(),{sim,view:v,skin,apc,hull,stores}=r;
 const wing=hull.getObjectByName('wing_l');wing.visible=false;
 r.cmd('walkIn');r.run(3);assert(!hull.getObjectByName('hull').visible);
 assert(hull.userData.ramp.visible&&hull.getObjectByName('ud4l_hold').visible);
 near(skin.hoist.position.y,GALLERY.deck);
 const visible=()=>{
  const models=[];
  r.scene.traverseVisible(o=>{if(o===apc||o.name==='m577')models.push(o);});
  assert.equal(models.length,1);assert.equal(models[0],apc);
 };
 r.cmd('cargo');r.run(4);assert(!v.ladder.visible);visible();r.run(22);visible();
 assert.equal(apc.parent,hull);assert.equal(stores.clamps.length,4);
 assert(v.lockLamps.every(o=>o.material.color.getHex()===0x69ef9a));
 for(const k of [false,true,false,true]){
  r.update(k);visible();assert.equal(apc.parent,hull);
  assert.equal(hull.getObjectByName('hull').visible,!k);
  assert.equal(wing.visible,false);
 }
 sim.s.main.hit=1;r.update();assert.equal(v.lamp.color.getHex(),0xff4924);
 r.cmd('cargo');r.run(25);assert(v.ladder.visible);visible();assert.equal(apc.parent,r.scene);
 r.done();
});
test('Each numbered control operates only its actual restraint on the empty ramp and restores the pose on cancellation',()=>{
 const r=rig(),{stores,sim}=r;
 r.cmd('walkIn');r.run(3);r.run(.1,{lookX:Math.PI*.5});r.cmd('use');r.run(2);
 assert(sim.boarding.state.ramp);
 for(const j of JAWS){
  const c=stores.clamps.find(c=>c.side===Math.sign(j.x)&&Math.sign(c.mount.position.z)===Math.sign(j.z));
  const pose=c.mount.getWorldPosition(person());
  near(pose.x,j.x,.004);near(pose.z,j.z,.03);near(pose.y,rampFloor(pose.z)+.035,.035);
  Object.assign(sim.s.player.local,{x:Math.sign(j.x)*.91,z:j.z,yaw:Math.sign(j.x)*Math.PI*.5,y:rampFloor(j.z)+1.55});
  r.cmd('use');r.run(.55);
  assert(c.jaw.position.x*c.side<-.116);
  for(const other of stores.clamps)if(other!==c)near(other.jaw.position.x,.11*other.side);
  r.cmd('cancel');r.update();near(c.jaw.position.x,.11*c.side);
  r.cmd('use');r.run(1.15);assert.equal(r.view.bulbs[j.index].material.color.getHex(),0x69ef9a);
 }
 assert.equal(sim.s.boarding.inspected,15);r.done();
});
test('Switching language updates the bay and cockpit stencils without a second cockpit or a scene reload',()=>{
 const old=globalThis.document;let language='fr';
 try{
  // CPU-only text surfaces. Actual font rendering is exercised by the browser suite.
  globalThis.document={createElement:()=>({getContext:()=>({fillText(){}})})};
  const r=rig(()=>language);
  const visible=text=>r.view.root.getObjectByName('stencil-'+text).visible;
  r.update();assert(visible('PILOTE')&&visible('TIREUR')&&visible('SOUTE')&&!visible('BAY'));
  language='en';r.update();assert(visible('PILOT')&&visible('GUNNER')&&visible('BAY')&&!visible('SOUTE'));
  r.done();
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
