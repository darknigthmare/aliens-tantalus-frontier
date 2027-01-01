import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';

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
await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(k=>[k,k]))});

import {MOTOR_BY_ID} from '../../src/spee/core/motor-pool.mjs';
import {createSpaceFlight} from '../../src/spee/game/space-flight.mjs';
import {createFlightDeck} from '../../src/spee/rendering/flight-deck.mjs';
import {BERTH,BERTH_TIME,liftPose,hangarState} from '../../src/spee/game/carrier-bay.mjs';
import {createCarrierBay} from '../../src/spee/rendering/carrier-bay-view.mjs';
const V=(...xyz)=>new T.Vector3(...xyz);
const shell=new T.Box3();
test('Lift 03 · all sixteen variants rest on four shoes and leave room for both side tracks',()=>{
 const K=makeYardSet(T),s=createSpaceFlight().s;
 const profiles=Object.values(MOTOR_BY_ID).filter(x=>x.shape==='drop');
 const bay=createCarrierBay(T,new T.Group());
 bay.update({hangar:hangarState('berth'),carrier:{rangeM:0}},s);bay.root.updateMatrixWorld(true);
 const shoe=new T.Raycaster(V(),V(0,-1)),bottom=new T.Raycaster(V(),V(0,1));
 assert.equal(profiles.length,16);
 for(const q of profiles){
  const u=buildMotor(K,q);
  for(const gear of [0,1]){
   s.main.gear=gear;u.update(s.main,.1,1,{turntable:true,wing:.13});u.root.updateMatrixWorld(true);
   const shape=new T.Box3().setFromObject(u.root,true);
   const {min,max}=shape;
   assert.ok(min.x> -7&&max.x<7&&min.z> -15&&max.z<11&&max.y<8);
   assert.ok(min.y>=(gear?-.01:1.955));
   if(!gear)shell.union(shape);
  }
  for(const side of [-1,1])for(const z of [-3.34,3.4]){
   bottom.ray.origin.set(side*1.973,-1,z);
   shoe.ray.origin.set(side*1.973,BERTH.y+3,BERTH.z+z);
   const underside=bottom.intersectObject(u.root,true)[0].point.y;
   const pad=shoe.intersectObjects(bay.pads,true)[0].point.y-BERTH.y;
   assert.ok(Math.abs(underside-pad)<.0002,q.id);
  }
 }
 bay.dispose();K.drop();
});
function boxes(root,fn){
 const unit=new T.Box3(V(-.5,-.5,-.5),V(.5,.5,.5)),m=new T.Matrix4(),b=new T.Box3();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isInstancedMesh)return;
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);
   b.copy(unit).applyMatrix4(m);
   fn(b,o);
  }
 });
}
test('Lift 03 · solid plates never cross the full measured hull, even on a reversed lift',()=>{
 const bay=createCarrierBay(T,new T.Group());
 const s=createSpaceFlight().s;
 const pose=new T.Box3();
 for(let i=0;i<=470;++i){
  const t=i*.1;
  const g={elapsed:BERTH_TIME-t,durationS:BERTH_TIME};
  const frame={hangar:hangarState('dock',g),carrier:{rangeM:0}};
  bay.update(frame,s);
  const local=liftPose(g.elapsed,false);
  // 0.3 mm for quantisation of the source model at the four points of contact.
  pose.copy(shell).expandByScalar(-.0003).translate(V().copy(local.pos));
  boxes(bay.root,(b,o)=>{
   if(pose.intersectsBox(b))assert.fail([t,o.parent.name,JSON.stringify(pose),JSON.stringify(b)].join('/'));
  });
 }
 bay.dispose();
});
test('Lift 03 · the panel remains in front of the pilot and a camera change keeps all three frames finite',()=>{
 const sim=createSpaceFlight(),deck=createFlightDeck(T,sim);
 sim.command('camera',1);
 const camera=new T.PerspectiveCamera(70,1.66,.08,4e5);
 for(const aspect of [1.66,.47]){
  camera.aspect=aspect;
  deck.prepare({...sim.observer(),camera,calm:false});
  const centre=deck.bay.board.screen.getWorldPosition(V()).project(deck.camera);
  assert.ok(Math.abs(centre.x)<.35&&Math.abs(centre.y)<.64&&centre.z<=1);
  assert.equal(deck.ship.root.visible,false);
 }
 sim.command('undock');sim.command('warp',1);
 for(let i=0;i<48;i++){
  for(const cam of [0,1,2]){
   sim.command('camera',cam);camera.aspect=i%2?.472:1.68;
   const f={...sim.observer(),camera,calm:false};
   deck.prepare(f,{clock:i});deck.light(f,{intensity:3.5,color:new T.Color(0xffffff)});
   assert.ok(deck.camera.matrixWorld.elements.every(Number.isFinite));
   assert.ok(deck.carrier.matrixWorld.elements.every(Number.isFinite));
   assert.ok(f.eyeOffset.length()<860);
  }
  for(let j=0;j<10;j++)sim.step(.1);
 }
 deck.dispose();sim.dispose();
});

test('Lift 03 · both shutters retract all the way inside their sleeves without crossing a structural plate',()=>{
 const bay=createCarrierBay(T,new T.Group()),s=createSpaceFlight().s;
 const solids=[];
 boxes(bay.root,(b,m)=>{if(m.parent===bay.root)solids.push(b.clone());});
 for(let i=0;i<=50;i++){
  const g={elapsed:3+i/10,durationS:BERTH_TIME};
  bay.update({hangar:hangarState('undock',g),carrier:{rangeM:0}},s);
  boxes(bay.root,(b,m)=>{
   if(m.parent===bay.root)return;
   for(const wall of solids){
    if(wall.intersectsBox(b))assert.fail([g.elapsed,m.parent.name,JSON.stringify(b),JSON.stringify(wall)].join('/'));
   }
  });
 }
 bay.dispose();
});
