import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,buildApc} from '../../src/spee/rendering/figures.mjs';
import {makeYardSet} from '../../src/spee/rendering/motor-forms.mjs';
import {rigApcTurrets} from '../../src/spee/rendering/apc-turret-rig.mjs';
import {turretFrame} from '../../src/spee/game/apc-turret.mjs';

initFigures(T);
const fallback=buildApc(),loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
await loadMachines(T,{urls:{m577:'m577'},parse:async id=>{
 const b=readFileSync(new URL('../spee-assets/models/'+id+'.glb',import.meta.url));
 return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
const count=o=>{
 let n=0;
 o.traverse(m=>{if(m.isMesh)n+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;});
 return n;
};
const bounds=o=>{o.updateMatrixWorld(true);return new T.Box3().setFromObject(o,true);};
for(const [kind,o] of [['primitive',fallback],['machine',buildApc()]]){
 test('M577 '+kind+' · both pairs of barrels match their world muzzle and fold inside the original bay envelope',()=>{
  const K=makeYardSet(T),total=count(o),initial=bounds(o),untouched=buildApc();
  if(kind==='machine')assert.ok(total>40000,'shipped GLB required');
  const ctrl={yaw:0,aim:0,kick:0,barrel:0},rig=rigApcTurrets(K,o,{pose:()=>ctrl});
  assert.ok(bounds(o).equals(initial));assert.equal(count(o),total);
  const p={x:22,y:7,z:-4,yaw:1.6,pitch:.16,roll:.24,gun:.39,aim:.13};
  o.position.copy(p);o.rotation.set(p.pitch,p.yaw,p.roll,'YXZ');
  for(const id of ['roof','nose']){
   const g=rig.rigs[id];
   assert.ok(g.tubes.every(b=>count(b)>0));
   for(let i=0;i<20;i++){
    p.gun=Math.sin(i)*1.12;p.aim=Math.sin(i*.18)*.42;
    ctrl.yaw=p.gun;ctrl.aim=p.aim;
    rig.update(true);o.updateMatrixWorld(true);
    for(const [j,m] of g.tips.entries()){
     const expected=turretFrame(p,id,j).from,actual=m.getWorldPosition(new T.Vector3());
     assert.ok(actual.distanceTo(expected)<1e-5,JSON.stringify({expected,actual}));
    }
   }
   ctrl.kick=1;rig.update(true);o.updateMatrixWorld(true);
   assert.ok(g.tubes[0].position.z<0&&g.tubes[1].position.z===0);ctrl.kick=0;
  }
  rig.update(false);o.position.set(0,0,0);o.rotation.set(0,0,0);
  assert.ok(bounds(o).equals(initial));assert.equal(count(o),total);
  if(kind==='machine')assert.ok(bounds(untouched).equals(initial));
  K.drop();
 });
}
