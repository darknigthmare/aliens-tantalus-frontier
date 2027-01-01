import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import {createPatrol} from '../../src/spee/game/patrol.mjs';

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const ids=['ud4l','ud4l_cockpit','ud4l_hold'];
const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
initFigures(T);
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},gradient=()=>({addColorStop:noop});
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*9})},{get:(o,k)=>o[k]??noop});
 return {getContext:()=>ctx};
}};
import {createBridge} from '../../src/spee/rendering/patrol-instruments.mjs';
await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(k=>[k,k]))});
import {flightLens} from '../../src/spee/rendering/dropship-dash.mjs';
const rig=createPatrol({trial:true}),K=makeYardSet(T);
const b=createBridge(K,rig),cab=rig.deck.cabs.main,Q=rig.spec('main');
b.root.updateMatrixWorld(true);
const V=(...xyz)=>new T.Vector3(...xyz);

const getView=(seat,aspect=1.6)=>{
 const d=rig.flightDeck;
 const lens=flightLens(d,aspect);
 const eye=V().copy(seat),camera=new T.PerspectiveCamera(lens.fov,aspect,.04,4600);
 camera.position.copy(eye);camera.rotation.set(lens.pitch,Math.PI+lens.yaw,0,'YXZ');
 camera.updateMatrixWorld(true);return camera;
};
function clear(eye,o,pt){
 const v=o.localToWorld(pt).sub(eye),r=new T.Raycaster(eye,v.clone().normalize(),.014,v.length()-.00025);
 const hits=r.intersectObject(b.root,true).filter(t=>t.object!==o);
 assert.equal(hits.length,0,[o.name,hits[0]?.object.name,hits[0]?.object.parent?.name,hits[0]?.distance].join('/'));
}
test('UD-4L • six instrument faces are clear at both eye points of the imported canopy',()=>{
 for(const [i,{plane}] of b.panels.slice(0,6).entries()){
  const eye=V().copy(cab.seats[+(i>=4)]);
  for(const a of [-.47,-.25,0,.25,.47])for(const w of [-.47,-.25,0,.25,.47]){
   clear(eye,plane,V(a*plane.geometry.parameters.width,w*plane.geometry.parameters.height,0));
  }
 }
 assert.equal(b.dash.switches.length,24);
});
test('all twenty-four keys are reachable by direct rays in portrait, landscape and ultrawide',()=>{
 for(const seat of [0,1]){
  const eye=V().copy(cab.seats[seat]);
  rig.s.seat={unit:'main',index:seat};rig.s.camera='cockpit';
  assert.ok(rig.command('flightDeck','open').ok);
  for(const key of b.dash.switches.filter(k=>k.seat===seat)){
   clear(eye,key.face,V());
   for(const aspect of [320/844,390/844,1,1.77,2.4]){
    const camera=getView(eye,aspect);
    const v=key.face.getWorldPosition(V()).project(camera);
    assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y))<1,[key.i,seat,aspect,v.x,v.y].join('/'));
    assert.equal(b.dash.pick(camera,(v.x+1)/2,(1-v.y)/2)?.key,key.i);
   }
  }
  for(const plane of b.dash.board.filter(p=>p.userData.flight.seat===seat)){
   const face=plane.name.slice(5);
   rig.command('flightDeck',{face});
   const camera=getView(eye,1.78),ndc=plane.getWorldPosition(V()).project(camera);
   assert.ok(Math.hypot(ndc.x,ndc.y)<.001,plane.name);
   assert.deepEqual(b.dash.pick(camera,.5,.5),{face});
   rig.command('flightDeck',{face});
  }
  rig.command('flightDeck','close');assert.equal(b.dash.pick(getView(eye),.5,.5),null);
 }
});
test('stick, throttle, reduced lighting, marker and independent sensor failures',()=>{
 const d=rig.s.cockpit,v=rig.s.main;
 rig.s.seat.index=0;
 rig.command('flightDeck','open');
 Object.assign(d,{stick:-1,thrust:.94,turn:1,night:true,light:.2,range:1});
 b.update(v,3);
 assert.ok(b.root.getObjectByName('stick_pilot').rotation.z<-.21);
 assert.ok(b.root.getObjectByName('throttle').rotation.x<-.39);
 assert.equal(b.reading.desk.frequency,.25);
 const range=b.reading.reach;d.range=3;b.update(v,3.8);assert.ok(Math.abs(range*8-b.reading.reach)<.001);
 assert.ok(b.panels[0].plane.material.color.g<.12);assert.ok(b.panels[3].plane.visible);
 v.systems.sensors=0;b.update(v,4);
 assert.equal(b.panels[3].plane.visible,false);assert.equal(b.reading.radar.length,0);
 const model=buildMotor(K,Q);model.update(v,.02,0,{wing:1});
 const wing=model.root.getObjectByName('wing_l');assert.ok(wing);assert.ok(wing.rotation.z>.25);
 model.update(v,.02,0,{wing:0});assert.ok(wing.rotation.z<0);
});
