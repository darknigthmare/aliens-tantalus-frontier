import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {missionById} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {rayDistance} from '../src/spee/game/site.mjs';

const bytes=readFileSync(new URL('../tools/spee-assets/models/hh_sentry_terminal.glb',import.meta.url));
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
function fixture(id){
 const op=createFieldOperation({mission:missionById(id),seed:2179,perks:{spread:0}});
 for(const e of op.enemies)e.hp=0;
 const q=op.site.sentryConsole,p=q.prop;
 scene.position.set(p.x,p.y??0,p.z);scene.rotation.y=p.yaw;scene.updateMatrixWorld(true);
 return {op,q,p,boxes:op.site.boxes.filter(b=>q.colliderIds.includes(b.id))};
}
for(const id of ['homage-hadley','homage-hadley-sentries','homage-hadley-rpg','homage-hadley-sentries-rpg']){
 test(id+': decoded terminal fits its support and thin lid bands, with no solid above its top',()=>{
  const {op,q,p,boxes}=fixture(id);assert.equal(boxes.length,17);assert.equal(new Set(boxes.map(b=>b.id)).size,17);
  assert.equal(boxes.find(b=>b.id===q.colliderId).max[1],1.5,'support height and historical ID stay unchanged');
  scene.traverse(m=>{if(!m.isMesh)return;const a=m.geometry.attributes.position;
   for(let i=0;i<a.count;i++){const v=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).toArray();
    assert.ok(boxes.some(b=>v.every((n,k)=>n>=b.min[k]-2e-6&&n<=b.max[k]+2e-6)),'every decoded terminal vertex must have a physical envelope');
   }
  });
  assert.equal(rayDistance({...op.site,boxes,doors:[]},[p.x,1.67,p.z+2],[0,0,-1],3),3,'the lid proxy does not extend into free space above the model');
 });
 test(id+': native standing rifle fire stops on the visible lid, with one round consumed',()=>{
  const {op,p}=fixture(id),origin=[p.x,1.6,p.z+2],direction=[0,0,-1];
  const hit=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction),0,3).intersectObject(scene,true)[0];assert.ok(hit);
  const before=op.arsenal.checkpoint();Object.assign(op.player,{x:origin[0],y:0,z:origin[2],yaw:Math.PI,pitch:0,vx:0,vz:0});
  op.drain();op.step(.01,{fire:true,yaw:Math.PI,pitch:0});const shot=op.drain().find(e=>e.type==='shot');assert.ok(shot);
  const distance=Math.hypot(...shot.end.map((v,k)=>v-origin[k]));
  assert.ok(Math.abs(distance-hit.distance)<.012,'the accepted shot endpoint meets the decoded lid within the 1cm band approximation');
  assert.equal(op.arsenal.state.loaded[before.activeWeapon],before.loaded[before.activeWeapon]-1);
 });
 test(id+': native command access ignores its own lid, while an external glass obstacle still refuses it',()=>{
  const {op,q,p}=fixture(id),z=p.z+1.8;Object.assign(op.player,{x:p.x,y:0,z,yaw:Math.PI,pitch:Math.atan2(q.y-1.5,z-q.z)});
  assert.equal(op.sentryCommandContext().available,true);
  op.site.boxes.push({id:'qa-external-terminal-glass',mat:'glass',min:[p.x-.6,0,z-.5],max:[p.x+.6,2,z-.45]});
  assert.equal(op.sentryCommandContext().readable,false);assert.equal(op.sentryCommandContext().reason,'blocked');
 });
}
