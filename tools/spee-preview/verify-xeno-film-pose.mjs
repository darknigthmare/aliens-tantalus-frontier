import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {initFigures,animateXeno} from '../../src/spee/rendering/figures.mjs';

initFigures(T);
// Kinematic fixture: use the shipped GLB's rest joints, without a renderer or a material substitute.
function figure(caste){
 const bytes=readFileSync(new URL(`../spee-assets/models/xeno-${caste}.glb`,import.meta.url));
 const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 const rig=JSON.parse(doc.nodes.find(n=>n.extras?.rig).extras.rig),body=new T.Group(),map={};
 for(const [name,rest] of Object.entries(rig.bones)){
  const joint=new T.Group();new T.Matrix4().fromArray(rest).decompose(joint.position,joint.quaternion,joint.scale);
  body.add(joint);map[name]=joint;
 }
 const limbs=(a,b,length)=>['R','L'].map(q=>({a:map[a+q],b:map[b+q],la:length[0],lb:length[1]}));
 const legs=limbs('thigh','shin',rig.leg);legs.forEach((leg,i)=>{const q=i?'L':'R';leg.m=map['meta'+q];leg.f=map['foot'+q];});
 return {body,...map,belly:[0,1,2,3].map(i=>map['belly'+i]),neck:[0,1,2].map(i=>map['neck'+i]),
  arms:limbs('up','fore',rig.arm),legs,inner:[],tail:Array.from({length:13},(_,i)=>map['tail'+i]),
  caste,quad:caste==='runner',sculpted:true,scale:1,seed:0,t:0,phase:0,blend:0,run:0,fall:0};
}

for(const caste of ['bigchap','warrior'])test(`${caste}: planted heels, reachable short feet and bipedal running`,()=>{
 const h=figure(caste);
 for(const speed of [0,2,6])for(let frame=0;frame<240;frame++){
  animateXeno(h,1/60,{speed,attack:frame>150&&frame<170?.7:0});
  for(const leg of h.legs){
   const toeY=leg.f.position.y-.012,height=leg.m.position.y-toeY;
   assert.ok(height>=.064&&height<=.116,`${caste} ankle ${height} at speed ${speed}`);
   assert.ok(leg.m.position.distanceTo(leg.f.position)<.16,`${caste} metatarsal stretched`);
   assert.ok(leg.f.position.y>=.0119,`${caste} foot below floor`);
  }
  h.body.updateMatrixWorld(true);h.body.traverse(joint=>assert.ok(joint.matrixWorld.elements.every(Number.isFinite),`${caste} non-finite joint`));
 }
 assert.equal(h.run,0,'film biped must not switch to the quadrupedal run');
});

test('Runner retains its raised heel and quadrupedal run',()=>{
 const h=figure('runner');for(let i=0;i<240;i++)animateXeno(h,1/60,{speed:6});
 assert.ok(h.run>.99);for(const leg of h.legs)assert.ok(leg.m.position.y-(leg.f.position.y-.012)>.15);
});
