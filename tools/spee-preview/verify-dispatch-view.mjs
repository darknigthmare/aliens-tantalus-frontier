import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {dispatchCard,DISPATCH_ROLES} from '../../src/spee/game/dispatch-records.mjs';
import {createFieldOperation} from '../../src/spee/game/field-sim.mjs';
import {createDispatchGuidance} from '../../src/spee/rendering/dispatch-guidance.mjs';

test('One instanced mesh for the entire six-sector guidance, warning interlock and pressure clock',()=>{
 assert.equal(createDispatchGuidance(T,{op:null}),null);
 let docks=0;
 for(const role of DISPATCH_ROLES)for(let watch=0;watch<6;watch++){
  const m=dispatchCard(2002,watch,role,1,'OR-11'),op=createFieldOperation({mission:m,seed:m.dispatch.signal.seed});
  const root=new T.Group(),boxG=new T.BoxGeometry(),owned=[boxG];
  const keep=q=>(owned.push(q),q);
  const marker=createDispatchGuidance(T,{root,keep,boxG,op});
  const g=marker.mesh;
  assert.equal(g,root.children[0]);assert.equal(root.children.length,1);assert.ok(g.isInstancedMesh);
  assert.equal(g.userData.lz,m.dispatch.lz);
  if(g.userData.lz.startsWith('Q'))docks++;
  assert.ok(g.count>105&&g.count<200);
  assert.ok(g.instanceMatrix.array.every(Number.isFinite));
  const idle=g.instanceColor.array.slice();assert.ok(op.withdraw());marker.update();
  assert.notDeepEqual(g.instanceColor.array,idle);
  const state=g.instanceColor.version;
  marker.update();assert.equal(g.instanceColor.version,state);
  for(let i=0;i<41;i++)op.step(.05,{});
  marker.update();assert.ok(g.instanceColor.version>state);
  let disposed=0;
  for(const node of owned){node.addEventListener('dispose',()=>disposed++);node.dispose();}
  assert.equal(disposed,owned.length);
 }
 assert.ok(docks>0&&docks<24);
});
