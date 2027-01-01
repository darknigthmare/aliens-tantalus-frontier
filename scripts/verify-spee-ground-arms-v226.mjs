import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY,ACCESSORIES} from '../src/spee/core/armory.mjs';
import {createUscmArsenalLoadout,weaponSpec} from '../src/spee/core/arsenal-1to1.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {loanGun,rangeOptions} from '../src/spee/game/firing-range.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
const m='m41a_pulse_rifle',pistol='m4a3_service_pistol',tank='m240_incinerator',m56='m56_smartgun';
const point={x:1,y:0,z:1,yaw:.1,time:0},copy=o=>JSON.parse(JSON.stringify(o));
const restore=o=>createFieldOperation({mission:o.mission,resume:copy(o.checkpoint())});
const cp=g=>createUscmArsenalLoadout(copy(g.checkpoint()));
const total=(g,id)=>g.rounds(id)+g.stock(id)+g.feeds.ground.filter(q=>q.weapon===id).reduce((a,q)=>a+q.rounds,0);
const run=(o,n=24,i={})=>{while(n-->0)o.step(.03,i);return o;};
const make=(id=m,parts={})=>createFieldOperation(rangeOptions(loanGun(id,{parts},{crossover:true}),{}));
const pick=o=>o.step(.01,{use:true,usePressed:true});
test('Every registered platform can be released, recovered and reselected exactly once',()=>{
 for(const profile of ARMORY){
  const id=profile.id,o=make(id),n=total(o.arsenal,id);
  const kg=o.arsenal.state.weightKg;
  assert.ok(o.dropWeapon(),id);
  assert.ok(o.arsenal.state.weightKg<kg,id);
  assert.equal(o.arsenal.droppedIds[0],id);assert.equal(o.availableWeapons.includes(id),false);
  assert.equal(o.switchWeapon(id),false);assert.equal(o.equip(id),false);
  assert.equal(o.arsenal.fireWeapon(id).ok,false);
  assert.equal(o.arsenal.equipWeapon(id).ok,false);
  const b=run(restore(o));
  assert.equal(b.arsenal.dropCount,1,id);assert.equal(b.player.prompt,'recoverWeapon',id);
  pick(b);assert.equal(b.arsenal.dropCount,0);assert.equal(b.arsenal.active,id);
  assert.equal(b.arsenal.recoverWeapon(id),null);assert.equal(total(b.arsenal,id),n);
  assert.equal(b.arsenal.state.weightKg,kg);
 }
});
test('Neither a hidden archive kit nor a weapon on the floor can fire, reload or be hotkeyed',()=>{
 const o=make(m);
 assert.ok(o.dropWeapon());run(o);
 assert.equal(o.arsenal.active,pistol);
 assert.ok(o.dropWeapon());assert.ok(o.player.unarmed);
 const again=run(restore(o),30,{fire:true,grenade:true,secondary:true,reload:true,checkAmmo:true,inspect:true,holster:true});
 assert.equal(again.player.unarmed,true);assert.equal(again.player.shots,0);
 assert.equal(again.presentation.id,null);assert.equal(again.handling,null);
 assert.equal(again.arsenal.reloadActiveWeapon().ok,false);assert.equal(again.arsenal.fireUnderbarrelGrenade().ok,false);
 assert.equal(again.arsenal.dropCount,2);assert.equal(again.dropWeapon(),false);
 for(const id of [m,pistol])assert.equal(again.equip(id),false);
 pick(again);run(again);pick(again);assert.equal(again.arsenal.dropCount,0);
 const mission={...o.mission,weapons:[m],archiveIsolated:true};
 const sealed=createFieldOperation({mission});assert.ok(sealed.dropWeapon());
 const seal=restore(sealed);assert.equal(seal.player.unarmed,true);assert.ok(!seal.equip(pistol));
 assert.equal(seal.equip(m),false);run(seal);pick(seal);assert.ok(seal.arsenal.equipped);
});
test('A wall or a different deck blocks a pickup. It remains at the release position after saving',()=>{
 const o=make();o.dropWeapon();run(o);const q=o.arsenal.dropped[0];
 assert.ok(q.z>o.player.z+.6);
 o.site.boxes.push({min:[q.x-.55,0,q.z-.21],max:[q.x+.55,2,q.z-.15]});
 pick(o);assert.ok(o.arsenal.isDropped(m));o.site.boxes.pop();
 const a=copy(o.checkpoint());a.arsenal.groundWeapons.items[0].y=5;
 const b=run(createFieldOperation({mission:o.mission,resume:a}));pick(b);assert.ok(b.arsenal.isDropped(m));
 assert.deepEqual(restore(o).arsenal.dropped,[q]);pick(o);assert.ok(!o.arsenal.isDropped(m));
});
test('Paint, mastery, retained magazines and ejected stock survive a drop at every reload marker',()=>{
 for(const [id,moduleId] of [[m,'afe-drum'],[pistol,'afe-extended'],[tank,'afe-expanded']]){
  for(const drop of [false,true])for(const fraction of [.03,.287,.31,.36,.484,.687,.71,.813,.91,.98]){
   const o=make(id,{slot:moduleId}),g=o.arsenal;
   assert.ok(g.capacity()>weaponSpec(id).magCapacity);
   g.paint(id,'field');g.fireActiveWeapon(4);
   const stock=total(g,id),service=g.service(),n=g.rounds();
   o.step(.001,{reload:true,dropMag:drop});
   const t=o.player.reloading*fraction;
   for(let i=0;i<Math.floor(t/.01);i++)o.step(.01);
   const feed=g.feeds.inspect(id);
   assert.ok(o.dropWeapon(),id);assert.ok(g.isDropped(id));
   const b=run(restore(o));assert.deepEqual(b.arsenal.feeds.inspect(id),feed);
   assert.equal(b.player.prompt,'recoverWeapon');pick(b);run(b);
   const gear=b.arsenal;
   assert.equal(gear.active,id);assert.deepEqual(gear.service(),service);
   assert.equal(total(gear,id),stock);assert.equal(gear.rounds(id),g.rounds(id));
   assert.ok(gear.rounds()===n||gear.feeds.inspect(id));if(id===m)assert.equal(gear.activeLed,g.state.m41aLed);
  }
 }
});
test('Increasing or removing a housing never manufactures ammunition, including the last chambered round',()=>{
 let checked=0;
 for(const part of ACCESSORIES.filter(m=>m.stats?.capacity>1)){
  for(const p of ARMORY.filter(part.when)){
   const id=p.id,g=loanGun(id,null,{crossover:true}),n=total(g,id);
   const standard=g.capacity();assert.ok(g.install(id,part.id,{trial:true}).ok);
   if(standard===g.capacity())continue;
   assert.ok(g.capacity()>standard,id);assert.equal(g.rounds(),standard);
   const h=cp(g);
   h.feeds.eject(id,false);assert.ok(h.feeds.insert(id));h.feeds.seat(id);
   assert.equal(h.rounds(),h.capacity(),id);
   if(p.hasLedCounter)assert.equal(Number(h.activeLed),h.rounds());
   h.feeds.eject(id,true,point);assert.ok(h.feeds.insert(id));h.feeds.seat(id);
   assert.ok(h.install(id,part.id,{trial:true}).remove);
   const b=cp(h);assert.equal(b.capacity(),standard);assert.equal(b.rounds(),standard);assert.equal(total(b,id),n);
   const floor=b.feeds.ground[0];assert.ok(floor.rounds>=standard-1);
   assert.ok(b.feeds.recover(floor.id));assert.equal(total(b,id),n);
   assert.equal(cp(b).stock(),b.stock());checked++;
  }
 }
 assert.ok(checked>80,checked);
});
test('A drop leaves the Marine’s hands but never duplicates or destroys a career serial at extraction',()=>{
 for(const all of [false,true]){
  const c=createCareer();for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);
  const mission=c.missions().find(q=>q.mission.kind==='main'&&q.available&&!q.done).mission;
  assert.ok(c.accept(mission.id).ok);
  const o=createFieldOperation(c.fieldOptions()),id=o.arsenal.active;
  o.arsenal.fireActiveWeapon(3);assert.ok(o.dropWeapon());
  if(all)while(o.arsenal.equipped){run(o);assert.ok(o.dropWeapon());}
  c.recordCheckpoint(o.checkpoint());
  const back=createCareer({},copy(c.save())),b=createFieldOperation(back.fieldOptions());
  assert.equal(b.arsenal.dropCount,all?3:1);
  back.finish(b.result());
  const d=createCareer({},copy(back.save())),carried=d.arsenal.state.carriedWeapons;
  assert.equal(d.arsenal.dropCount,0);
  assert.ok(carried.length>=1);
  assert.equal(new Set([...d.rack,...carried]).size,d.rack.length+carried.length);
  assert.ok(d.owns(id));assert.equal(d.arsenal.rounds(id),92);
  if(d.rack.includes(id))assert.ok(d.take(id).ok);
  assert.equal(d.arsenal.rounds(id),92);assert.ok(!d.rack.includes(id));
 }
});
test('Invalid locations, impossible serial orders and overfull magazines fail closed',()=>{
 const o=make(m56);o.dropWeapon();const a=copy(o.checkpoint());
 const invalid=fn=>{const b=copy(a),q=b.arsenal.groundWeapons.items[0];fn(q,b.arsenal);
  assert.throws(()=>createFieldOperation({mission:o.mission,resume:b}));};
 invalid(q=>q.z=Infinity);invalid(q=>q.id=0);invalid(q=>q.time=50);invalid(q=>q.weapon='no');
 invalid((q,g)=>g.carriedWeapons.push(q.weapon));invalid((q,g)=>g.groundWeapons.items.push(q));
 invalid((q,g)=>g.loaded[q.weapon]=9999);
});

test('Dropping several items while motionless leaves distinct, accessible pickups in the open',()=>{
 for(const yaw of [0,.42,1.12,-.97,Math.PI]){
  const o=make(m);
  o.player.yaw=yaw;
  assert.ok(o.dropWeapon());run(o,30,{yaw});assert.ok(o.dropWeapon());run(o,30,{yaw});
  const [x,y]=o.arsenal.dropped;
  assert.ok(Math.hypot(x.x-y.x,x.z-y.z)>.4);
  assert.equal(o.player.groundItem.weapon,pistol);
  pick(o);run(o,30,{yaw});assert.equal(o.player.groundItem.weapon,m);
  pick(o);assert.equal(o.arsenal.dropCount,0);
 }
});
