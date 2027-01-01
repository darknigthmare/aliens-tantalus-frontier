import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,armProfile} from '../src/spee/core/armory.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {loanGun,rangeOptions} from '../src/spee/game/firing-range.mjs';
const m='m41a_pulse_rifle',r='m42a_scope_rifle';

import {COURSES} from '../src/spee/game/range-course.mjs';
const workshop=(variant='recovery',arm=m,resume=null)=>createFieldOperation({...rangeOptions(loanGun(arm),{},variant),resume});
const ticks=(o,t,cmd={})=>{for(let n=0;n<t-.00001;n+=.05)o.step(Math.min(.05,t-n),cmd);};
const bank=(o,n)=>o.availableWeapons.find(w=>armProfile(w).base===n);

function aim(o,i){
 const e=o.enemies[i],p=o.player,dx=e.x-p.x,dz=e.z-p.z;
 return {yaw:Math.atan2(dx,dz),pitch:Math.atan2(e.mid-p.y-1.6,Math.hypot(dx,dz)),aim:true};
}
function shoot(o,i){
 const contact=aim(o,i);
 o.step(.01,{...contact,fire:true});
 const events=o.drain();const shot=events.find(e=>e.type==='shot');
 return shot;
}

const letWalk=(o,x,z)=>{
 const p=o.player;
 let elapsed=0;
 while(elapsed<12&&o.status==='active'&&Math.hypot(x-p.x,z-p.z)>.17){
  const yaw=Math.atan2(x-p.x,z-p.z);o.step(.025,{yaw,pitch:0,forward:1});elapsed+=.025;
 }
 ticks(o,.24,{yaw:p.yaw,pitch:0});
 return Math.hypot(x-p.x,z-p.z);
};
const rescues=[
 [29,0,3.54,0,5,1.52],
 [30,0,13.54,0,15,1.52],
 [39,-1.7,17.4,-1.72,18.65,.10],
 [38,0,23.4,0,25,1.52],
 [32,2.38,21.6,3.98,21.6,1.27]
];
function aimTool(o,[base,x,z,tx,tz,ty]){
 const p=o.player,dx=tx-p.x,dz=tz-p.z;
 const target={yaw:Math.atan2(dx,dz),pitch:Math.atan2(ty-1.66,Math.hypot(dx,dz))};
 o.switchWeapon(bank(o,base));ticks(o,1.3,target);
 return target;
}

test('All issued weapons can join any of the six isolated lanes without mutating their rack',()=>{
 const ids=new Set();
 for(const spec of COURSES)ids.add(spec.id);
 assert.equal(ids.size,6);
 for(const p of ARMORY){
  const g=loanGun(p.id,null,{crossover:true}),before=g.checkpoint();
  for(const id of ids){
   const f=rangeOptions(g,{},id);
   assert.equal(f.arsenal.activeWeapon,p.id);
   assert.equal(f.mission.course??'line',id);
   assert.equal(new Set(f.arsenal.carriedWeapons).size,f.arsenal.carriedWeapons.length);
   if(id==='recovery'){
    const o=createFieldOperation(f);
    for(const n of [29,30,39,38,32])assert.ok(o.availableWeapons.slice(0,6).includes(bank(o,n)));
   }
  }
  assert.deepEqual(g.checkpoint(),before);
 }
 assert.throws(()=>rangeOptions(loanGun(m),{},'unlisted'));
});
test('Six actual bullseyes survive field saves, without new targets or duplicate scores',()=>{
 let o=workshop('line',r);ticks(o,.4,{aim:true});
 for(let i=0;i<6;i++){
  assert.equal(shoot(o,i)?.targetId,o.enemies[i].id);ticks(o,1.3,{aim:true});
  if(i<5){
   const state=o.result(),snapshot=o.checkpoint();
   o=workshop('line',r,JSON.parse(JSON.stringify(snapshot)));
   assert.deepEqual(o.result().course,state.course);
   assert.equal(o.result().hits,i+1);assert.equal(o.result().shots,i+1);
   assert.equal(o.enemies.filter(e=>e.hp===0).length,i+1);
   assert.equal(o.enemies[i].range.marks.length,1);
   assert.equal(o.enemies[i].range.marks[0].grade,10);
  }
 }
 const a=o.result();assert.equal(o.status,'complete');assert.equal(a.course.done,6);
 assert.equal(a.course.score,420);assert.equal(a.course.gold,6);
});
test('Protected silhouettes impose a single fault per plate on both sides of a save',()=>{
 let o=workshop('select');ticks(o,.2,{aim:true});
 assert.equal(o.course.clock,null);assert.equal(o.course.seconds,48);
 for(let i=0;i<2;i++){
  shoot(o,1);ticks(o,.13,{aim:true});
  assert.equal(o.course.errors,1);
  assert.equal(o.course.done,0);assert.equal(o.course.score,0);
  assert.equal(o.course.strikes,0);
  o=workshop('select',m,o.checkpoint());
 }
 // Let the intervening unmarked plate move out of the firing line.
 ticks(o,1.9,{aim:true});
 assert.equal(shoot(o,5).targetId,o.enemies[5].id);assert.equal(o.course.errors,2);assert.equal(o.course.done,0);
 ticks(o,49);assert.equal(o.status,'failed');assert.equal(o.result().reason,'timeout');
 assert.equal(o.course.seconds,0);
});
test('Penetrating rounds score two real holes, and pellets score per impact',()=>{
 const o=workshop('select',r);ticks(o,.4,{aim:true});shoot(o,0);ticks(o,1.3,{aim:true});
 const s=shoot(o,2);
 assert.deepEqual(s.impacts.map(q=>q.targetId),[o.enemies[2].id,o.enemies[3].id]);
 assert.equal(o.course.strikes,3);assert.equal(o.course.done,3);
 const f=workshop('line','m37a2_shotgun');ticks(f,.4,{aim:true});
 const buck=shoot(f,0);
 const strikes=buck.pellets.filter(p=>p.targetId).length;
 assert.ok(strikes>1);
 assert.equal(f.course.strikes,strikes);
});
test('Moving dummies wait, advance, batter the Marine and can be stopped',()=>{
 const f=workshop('contact'),z=f.enemies[0].z;ticks(f,4);
 assert.equal(f.course.clock,null);assert.equal(f.enemies[0].z,z);
 ticks(f,.2,{forward:1});ticks(f,4.5);assert.ok(f.player.health<100);
 assert.ok(f.enemies[0].z<z-3);assert.ok(f.enemies[0].range.impact>4);
 const o=workshop('contact',r);ticks(o,.4,{aim:true});
 for(let i=0;i<5;i++){shoot(o,i);ticks(o,1.3,{aim:true});}
 assert.equal(o.status,'complete');assert.equal(o.course.done,5);
 assert.equal(o.course.gold,5);assert.equal(o.course.errors,0);
});
test('Unpowered lane spawns four active synthetics and requires a reload on the standard M41A',()=>{
 let o=workshop('blackout');ticks(o,.4,{aim:true});
 assert.equal(o.site.dark,true);assert.ok(o.enemies.every(e=>e.kind==='joe'&&e.awake));
 assert.ok(o.course.seconds<115);const z=o.enemies[0].z;
 for(let i=0;i<160&&o.status==='active';i++){
  const target=o.enemies.findIndex(e=>e.hp>0);
  assert.notEqual(target,-1);shoot(o,target);ticks(o,.12,{aim:true});
  if(i===28){
   assert.ok(o.enemies[0].z<z-1);assert.ok(o.course.done>0);
   const coords=o.enemies.map(t=>[t.x,t.z,t.hp]);
   o=workshop('blackout',m,o.checkpoint());
   assert.deepEqual(o.enemies.map(t=>[t.x,t.z,t.hp]),coords);
  }
 }
 assert.equal(o.status,'complete');assert.equal(o.course.score,480);
 assert.equal(o.course.strikes,0);assert.ok(o.player.shots>95);
});
test('Free fall has genuine vertical motion, an air supply and frozen clocks at the end',()=>{
 const o=workshop('drift',r);assert.ok(o.site.airless&&o.site.zeroG);
 ticks(o,1,{jump:true});assert.ok(o.enemies[0].y>1&&o.player.y>.4);
 const y=o.player.y;ticks(o,1.5,{crouch:true});assert.ok(o.player.y<y);
 for(let i=0;i<10&&o.status==='active';i++){
  const j=o.enemies.findIndex(e=>e.hp>0);shoot(o,j);ticks(o,1.3,{aim:true});
 }
 assert.equal(o.status,'complete');const end=o.result().course;
 ticks(o,5);assert.deepEqual(o.result().course,end);
});
test('Industrial rescue is walkable with all five tools, including interrupted work and a checkpoint after each job',()=>{
 let o=workshop();assert.equal(o.civilians.length,0);
 for(const [i,item] of rescues.entries()){
  const [base,x,z]=item;
  assert.equal(o.course.job.base,base);
  assert.ok(letWalk(o,x,z)<.16);
  const a=aimTool(o,item),cost=o.tool.cost,old=o.arsenal.rounds();
  assert.equal(o.tool.kind,['cut','jack','contain','brace','free'][i]);
  ticks(o,.35,{...a,fire:true});ticks(o,.22,a);
  assert.equal(o.course.done,i);assert.equal(o.arsenal.rounds(),old);
  ticks(o,2.4,{...a,fire:true});ticks(o,.4,a);
  assert.equal(o.course.done,i+1);assert.equal(o.arsenal.rounds(),old-cost);
  assert.equal(o.drain().filter(e=>e.type==='tool'&&e.done).length,1);
  const saved=o.checkpoint();
  o=workshop('recovery',m,JSON.parse(JSON.stringify(saved)));
  assert.equal(o.course.done,i+1);assert.equal(o.arsenal.rounds(),old-cost);
 }
 assert.equal(o.civilians.length,1);assert.ok(o.site.breakers.brace.welded);
 assert.ok(!o.site.breakers.cut.welded&&o.site.breakers.jack.jacked);
 assert.equal(o.course.job.base,0);
 for(const [x,z] of [[0,18],[0,2],[2.8,-2.5]])letWalk(o,x,z);
 ticks(o,15);
 assert.equal(o.status,'complete');assert.equal(o.course.score,600);
 assert.equal(o.civilians[0].safe,true);assert.ok(o.civilians[0].hp>0);
});
test('A damaged timed save cannot inject fake results or change exercise',()=>{
 const o=workshop('select',r);ticks(o,.4,{aim:true});shoot(o,0);ticks(o,.3);
 for(const corrupt of [
  s=>s.clock=9999,s=>s.shooter.z=500,s=>s.log[0].x=-8,s=>s.log[0].plate=1,
  s=>s.plates.length=0,s=>s.plates[3].hp=1000,s=>s.plates[0].flagged=true,
  s=>s.errors=3,s=>s.gold=2,s=>s.id='drift',s=>s.plates[2].z=NaN
 ]){
  const cp=o.checkpoint();corrupt(cp.course);
  assert.throws(()=>workshop('select',r,cp),/Invalid (exercise|simulator)/);
 }
});
