import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {BOARD_SYSTEMS,createShipyard} from '../../src/spee/game/shipyard.mjs';
import {FITTED} from '../../src/spee/game/aboard-plan.mjs';
import {boardFacts,boardLabelPlate} from '../../src/spee/game/board-ports.mjs';
import {buildBoardPort} from '../../src/spee/rendering/board-ports-view.mjs';

// Real mesh and instance matrices. The headless browser separately tests
// CanvasTexture labels and the meshes within the full deck and access UI.
function terminal(deck,port){
 const p=FITTED['ABCD'[deck]].find(q=>q.kind==='switchboard'&&q.port===port);
 const yard=createShipyard(null,{trial:true}),root=new T.Group(),own=[],keep=m=>{own.push(m);return m;};
 const cache=new Map(),fixture={};
 const G=(key,make)=>{if(!cache.has(key))cache.set(key,keep(make()));return cache.get(key);};
 const add=(g,geo,m,x=0,y=0,z=0)=>{const a=new T.Mesh(geo,m);g.add(a);a.position.set(x,y,z);return a;};
 const grp=(g,x=0,y=0,z=0)=>{const a=new T.Group();g.add(a);a.position.set(x,y,z);return a;};
 const mat=(name,color)=>G(name,()=>new T.MeshStandardMaterial({color}));
 const sign=(g,w,h,x,y,z)=>add(g,keep(new T.PlaneGeometry(w,h)),mat('sign',0x101010),x,y,z);
 const facts=()=>boardFacts({yard},deck,port);
 const drive=buildBoardPort(T,root,p,{G,keep,add,grp,sign,mat,plate:()=>boardLabelPlate(facts(),false),facts,fixture});
 function inside(){
  root.updateMatrixWorld(true);
  const a=new T.Box3().setFromObject(root);
  for(const [k,lim] of [['x',p.hx],['z',p.hz]]){
   assert.ok(a.min[k]>=-lim-.00001,k+' min '+a.min[k]);assert.ok(a.max[k]<=lim+.00001,k+' max '+a.max[k]);
  }
  assert.ok(a.min.y>=0&&a.max.y<=p.h+.00001);
 }
 function step(held=false){drive(.12,12,held?fixture:null,held?.9:0);inside();}
 return {yard,root,step,drop:()=>{for(const r of own)r.dispose();}};
}
test('VESTA 3D • 316 physical mountings stay inside the 8 existing lobby solids, and replacement frees instances',()=>{
 let mounts=0,updates=0;
 const kinds=new Map();
 for(let d=0;d<4;d++)for(let port=0;port<2;port++){
  const t=terminal(d,port),y=t.yard;
  t.step();assert.equal(t.root.userData.state,'empty');
  for(const q of BOARD_SYSTEMS.filter(row=>row.deck===d)){
   assert.ok(y.fit(q.id,{port,replace:true}).ok);t.step();
   const inner=t.root.getObjectByName('installed-'+q.id);
   assert.ok(inner);assert.equal(t.root.userData.state,'live');
   assert.equal(t.root.userData.module,q.id);
   const instances=inner.children.length;
   assert.ok(instances>1&&instances<12);
   let released=0;
   for(const node of inner.children){
    assert.ok(node.isInstancedMesh&&node.count>0);
    assert.ok(node.instanceMatrix.array.every(Number.isFinite));
    node.addEventListener('dispose',()=>released++);
   }
   if(!kinds.has(q.family))kinds.set(q.family,inner.children.map(m=>m.count).join(','));
   assert.ok(y.route(q.id,'link').ok);t.step(true);assert.equal(t.root.userData.state,'linked');
   assert.ok(y.route(q.id,'isolate').ok);t.step();assert.equal(t.root.userData.state,'isolated');
   assert.equal(released,0);
   assert.ok(y.fit(q.id,{port}).ok);t.step();assert.equal(t.root.userData.state,'empty');
   assert.equal(released,instances);mounts++;updates+=4;
  }
  t.drop();
 }
 assert.equal(mounts,316);assert.equal(updates,1264);
 assert.equal(kinds.size,10);assert.ok(new Set(kinds.values()).size>=9);
});
