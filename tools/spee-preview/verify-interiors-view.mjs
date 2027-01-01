import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import {initFigures,loadMachines} from '../../src/spee/rendering/figures.mjs';
import {machineReady} from '../../src/spee/rendering/machine-models.mjs';
import {createPatrolInteriorView} from '../../src/spee/rendering/patrol-interior.mjs';
import {createPatrol} from '../../src/spee/game/patrol.mjs';
import {HULLS} from '../../src/spee/game/shipyard.mjs';
import {patrolPlan,deckToHull} from '../../src/spee/game/patrol-plans.mjs';
const ships=HULLS.filter(patrolPlan);
const start=q=>createPatrol({trial:true,avp:true,id:q.id});
initFigures(T);
function checkSkin(q){
 const p=patrolPlan(q),K=makeYardSet(T),g=buildMotor(K,q).root;
 g.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh)m.material.side=T.DoubleSide;});
 const ray=new T.Raycaster(),o=new T.Vector3(),down=new T.Vector3(0,-1,0);
 const lower=p.decks.at(-1).y-.124,upper=p.decks[0].y+p.height+.115;
 for(const x of [0,-p.x-.07,p.x+.07,-p.x*.5,p.x*.5]){
  for(let n=0;n<7;n++){
   const z=p.aft-.066+n*(p.span+.132)/6,t=deckToHull(p,{x,z,y:0});
   ray.set(o.set(t.x,130,t.z),down);
   const points=ray.intersectObject(g).map(k=>k.point.y);
   const low=Math.min(...points),high=Math.max(...points);
   assert(low<=lower+.001&&high>=upper-.001,q.id+' '+JSON.stringify({x,z,low,high,lower,upper}));
  }
 }
 K.drop();
}
test('V226 35 cross sections on every primitive include the floor slabs, deck edges and ceilings',()=>{
 assert.equal(ships.length,49);for(const q of ships)checkSkin(q);
});
test('V226 Project meshes pass the same checks for the two streamed human hulls',async()=>{
 const ids=['uss_sulaco','uscss_nostromo'];
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const parse=async id=>{const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
 await loadMachines(T,{parse,urls:Object.fromEntries(ids.map(k=>[k,k]))});assert(ids.every(machineReady));
 for(const q of ships.filter(q=>['sulaco','nostromo'].includes(q.key)))checkSkin(q);
});
test('V226 49 views, moving deck frame, every console and shutter, culling and reclamation',()=>{
 const matrix=new T.Matrix4(),point=new T.Vector3();
 let decks=0,stations=0;
 for(const q of ships){
  const sim=start(q),K=makeYardSet(T),root=new T.Group(),body=createPatrolInteriorView(K,sim,root);
  const {plan,state}=sim.ship;
  root.position.set(1,14,60);root.rotation.set(.24,.57,-.8,'YXZ');
  for(const d of plan.decks){
   decks++;stations+=d.consoles.length;
   state.deck=d.index;body.update();root.updateMatrixWorld(true);
   const active=body.decks.filter(h=>h.group.visible);
   assert.equal(active.length,1);const deck=active[0];
   assert.equal(deck.group.name,'deck-'+d.letter);
   assert.equal(deck.shutters.length,d.doors.length);assert.equal(deck.glows.length,d.consoles.length);
   for(const g of deck.glows){
    const c=g.c,real=g.lamp.getWorldPosition(point);root.worldToLocal(real);
    const anchor=deckToHull(plan,{x:c.x,y:d.y,z:c.z});
    assert(Math.hypot(anchor.x-real.x,anchor.z-real.z)<.28);
    assert(real.y>anchor.y+.7&&real.y<anchor.y+2.12);
   }
   for(const a of d.doors)state.doors[a.id]=.57;
   body.update();
   assert(deck.shutters.every(k=>Math.abs(k.shutter.scale.y-.43)<1e-6));
   assert(deck.group.userData.pieces>75);
  }
  root.traverse(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite));
   if(o.isInstancedMesh)for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,matrix);assert(matrix.elements.every(Number.isFinite));assert(matrix.determinant()>0);
   }
  });
  K.drop();assert.equal(K.own.size,0);
 }
 assert.equal(decks,168);assert.equal(stations,2097);
});
