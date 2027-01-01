import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createPracticeModels} from '../../src/spee/rendering/drill-actors.mjs';
import {ENCOUNTER_PROFILES} from '../../src/spee/game/encounter-profiles.mjs';
import {initFigures,animateXeno,loadXenos,buildXeno} from '../../src/spee/rendering/figures.mjs';
import {setAttackPose} from '../../src/spee/rendering/caste-motion.mjs';
import {xenoPose} from '../../src/spee/rendering/enemy-action.mjs';

test('FID-06 · all 45 exercise silhouettes stand on their support feet and aim along the simulation ray',()=>{
 const resources=new Set();
 const models=createPracticeModels(T,q=>{resources.add(q);return q;});
 let emitters=0;
 for(const [kind,p]of Object.entries(ENCOUNTER_PROFILES)){
  const e={kind,spec:p.spec,hp:p.hp,id:'e1',attack:0,pitch:0},h=models.build(e);
  models.pose(h,e,.033,2);
  const box=new T.Box3().setFromObject(h.root,true);
  assert.ok(Math.abs(box.min.y)<.001,kind);
  assert.ok(Math.abs(box.max.y-p.height)<.016,kind);
  if(p.ranged)emitters++;
  for(let i=0;i<130;i++){
   e.moving=i>4?1:0;e.pace=p.speed;e.pitch=Math.sin(i*.07)*.4;
   e.casteAction=i>70?{phase:'windup',left:(130-i)/60,span:1}:null;
   models.pose(h,e,.033,i/30);h.root.updateMatrixWorld(true);
   const feet=h.limbs.map(leg=>leg.foot.localToWorld(new T.Vector3(0,-.027,.03)).y);
   assert.ok(Math.abs(Math.min(...feet))<1e-5,kind+' foot');
   if(p.ranged){
    const b=h.tools[0],x=b.localToWorld(new T.Vector3().fromArray(b.userData.muzzle));
    const pitch=Math.atan2(x.y-p.spec.muzzleY,x.z);
    assert.ok(Math.abs(pitch-e.pitch)<1e-6&&Math.abs(x.x)<1e-6,kind+' bore');
   }
  }
  e.hp=0;models.pose(h,e,.1,7);h.root.updateMatrixWorld(true);
  h.root.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite),kind+' death'));
  assert.ok(h.down>.4);
 }
 assert.ok(emitters>=10);
 assert.equal([...resources].filter(q=>q.isBufferGeometry).length,4);
 resources.forEach(q=>q.dispose());
});

test('FID-06 · shipped rigs fit the Silene core and the low colony hatch in motion',async()=>{
 initFigures(T);
 const decoder=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const names=['queen','praetorian'];
 await loadXenos(T,{urls:Object.fromEntries(names.map(k=>[k,k])),parse:async id=>{
  const b=readFileSync(new URL('../spee-assets/models/xeno-'+id+'.glb',import.meta.url));
  return decoder.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 }});
 const probe=new T.Vector3();
 for(const kind of names){
  const h=buildXeno(kind,3),queen=kind==='queen';
  assert.ok(h.sculpted);
  const rush=queen?7.8:9.3;
  const phases=queen?[['release','windup',0],['call','windup',0],['sweep','windup',0],['sweep','recover',0]]:[];
  phases.push(['charge','windup',0],['charge','active',rush],['charge','recover',0]);
  for(const [move,phase,speed] of phases){
   let count=0,min=Infinity,max=-Infinity;
   for(let i=0;i<48;i++){
    const e={kind,hp:1,bow:queen?0:1,attack:phase==='recover'?.43*(1-i/48):0,awake:true,
     casteAction:{move,phase,left:1-i/48,span:1}};
    animateXeno(h,.025,xenoPose(e,speed,i*.025));setAttackPose(h,e);
    if(i%4)continue;
    h.root.updateMatrixWorld(true);
    h.root.traverse(m=>{
     if(!m.isSkinnedMesh)return;
     m.skeleton.update();
     for(let j=0;j<m.geometry.attributes.position.count;j+=7){
      m.getVertexPosition(j,probe).applyMatrix4(m.matrixWorld);
      min=Math.min(min,probe.y);max=Math.max(max,probe.y);count++;
     }
    });
   }
   const label=[kind,move,phase,min,max].join(' ');
   assert.ok(count>0&&min>-.04&&max>1.8,label);
   assert.ok(max<(queen?4.95:2.5),label);
  }
 }
});
