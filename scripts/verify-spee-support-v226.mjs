import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ARMORY} from '../src/spee/core/armory.mjs';
import {createUscmArsenalLoadout} from '../src/spee/core/arsenal-1to1.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {loanGun,rangeOptions} from '../src/spee/game/firing-range.mjs';
const m56='m56_smartgun';
const scenario=(id=m56,hms=true)=>rangeOptions(loanGun(id,null,{crossover:true}),{parts:hms?{head:'headset',eyes:'eyepiece'}:{}});
const open=(...args)=>createFieldOperation(scenario(...args));
const advance=(o,n=24,input={})=>{for(let i=0;i<n;i++)o.step(.025,input);return o;};
const toggle=o=>o.step(.02,{smartgunBrace:true});
const copy=o=>JSON.parse(JSON.stringify(o.checkpoint()));
test('All nine supported guns have two independent mechanical stops, even without the HMS',()=>{
 const list=ARMORY.filter(p=>p.smart);assert.equal(list.length,9);
 for(const p of list)for(const hms of [true,false]){
  const o=advance(open(p.id,hms)),n=o.arsenal.rounds();
  assert.equal(o.smartMount.state,'extended');
  toggle(o);assert.equal(o.smartMount.ready,false);
  assert.equal(o.smartgun.target,null);assert.equal(o.smartgun.progress,0);
  advance(o);assert.equal(o.smartMount.fold,1);
  assert.equal(o.smartgun.phase,hms?'tight':'unavailable',p.id);
  assert.equal(o.smartgun.contacts.length,0);
  advance(o,6,{fire:true});assert.equal(o.smartMount.state,'extending');
  advance(o);assert.equal(o.arsenal.rounds(),n,p.id+' released taps never fire later');
  assert.equal(o.smartMount.state,'tight');
  advance(o,16,{fire:true});assert.equal(o.arsenal.rounds(),n-1);
  advance(o);assert.equal(o.smartMount.state,'tight');
  advance(o,26,{aim:true});assert.ok(o.smartMount.ready);assert.ok(o.smartMount.tight);
  advance(o);assert.equal(o.smartMount.state,'tight');
  toggle(o);advance(o);assert.equal(o.smartMount.ready,true);
  const a=o.drain().filter(e=>e.type==='brace');assert.deepEqual(a.map(e=>e.tight),[true,false]);
 }
});
test('Fold at a door, reject fire and wait for both sides of the barrel to clear the threshold',()=>{
 const o=advance(open(),16),p=o.player,ammo=o.arsenal.rounds();
 assert.equal(o.smartgun.phase,'locked');
 const wall={min:[p.x-.3,p.y,p.z+.68],max:[p.x-.24,p.y+2,p.z+.79]};
 o.site.boxes.push(wall);advance(o,24,{fire:true});
 assert.equal(o.arsenal.rounds(),ammo);assert.equal(o.smartgun.phase,'obstructed');
 wall.min[2]=p.z+1.23;wall.max[2]=p.z+1.24;advance(o);
 assert.equal(o.smartMount.obstructed,true);
 wall.min[2]=p.z+1.4;wall.max[2]=p.z+1.5;
 o.step(.04,{fire:true});assert.equal(o.smartMount.state,'extending');
 advance(o);assert.equal(o.smartMount.ready,true);assert.equal(o.arsenal.rounds(),ammo);
 o.step(.01,{fire:true});assert.equal(o.arsenal.rounds(),ammo-1);
});
test('A checkpoint preserves either stop and the live transition but never a trigger or target',()=>{
 for(let i=0;i<=18;i++){
  const o=advance(open());toggle(o);advance(o,i);
  const cp=copy(o);assert.equal(cp.smartMount.tight,true);
  const n=createFieldOperation({...scenario(),resume:cp});
  assert.equal(n.smartMount.fold,o.smartMount.fold);
  assert.equal(n.smartgun.targetId,null);
  advance(n);advance(o);assert.equal(n.smartMount.fold,o.smartMount.fold);
  assert.equal(n.arsenal.rounds(),o.arsenal.rounds());
 }
 const cp=copy(open());
 for(const corrupt of [null,{},'folded',{version:1,tight:'no',extension:1},{version:1,tight:true,extension:-1},{version:1,tight:true,extension:1.04}])
  assert.throws(()=>createFieldOperation({...scenario(),resume:{...cp,smartMount:corrupt}}),/support/);
 assert.equal(createFieldOperation({...scenario(),resume:cp}).smartMount.ready,true);
});
test('Tight carriage improves movement and a reload or care action retains the stop',()=>{
 const a=open(),b=open();toggle(b);advance(a);advance(b);
 advance(a,21,{forward:1});advance(b,21,{forward:1});assert.ok(b.player.z>a.player.z);
 b.step(.025,{aim:true});advance(b,18,{aim:true});
 b.step(.025,{fire:true});b.step(.025,{reload:true});assert.ok(b.player.reloading>0);
 toggle(b);assert.ok(b.smartMount.tight);
 advance(b,182);assert.equal(b.smartMount.state,'tight');assert.equal(b.arsenal.rounds(),500);
 const q=advance(open('m41a_pulse_rifle'));toggle(q);assert.equal(q.smartMount,null);assert.equal(copy(q).smartMount,undefined);
});
test('Auxiliary launchers share four rounds across all supported receivers. The auxiliary burner uses its own cells',()=>{
 const gun=createUscmArsenalLoadout();
 const ids=[1,202,212,227,308,310,312,313].map(base=>ARMORY.find(p=>p.base===base).id);
 for(const id of ids.slice(0,7)){
  gun.equipWeapon(id);gun.resupplyFromArmory();
  const rounds=gun.rounds();
  for(let j=0;j<4;j++)assert.equal(gun.fireUnderbarrelGrenade().grenades30mm,3-j);
  assert.equal(gun.fireUnderbarrelGrenade().ok,false);assert.equal(gun.rounds(),rounds);
  gun.equipWeapon(ids[0]);assert.equal(gun.fireUnderbarrelGrenade().ok,false);
  assert.equal(gun.fireBurner().ok,false);
 }
 gun.equipWeapon(ids.at(-1));const pulse=gun.rounds();
 for(let i=0;i<60;i++)assert.equal(gun.fireBurner().burnerFuel,59-i);
 const g=createUscmArsenalLoadout(gun.checkpoint());
 assert.equal(g.fireBurner().ok,false);assert.equal(g.rounds(),pulse);
 assert.equal(g.fireUnderbarrelGrenade().ok,false);g.resupplyFromArmory();assert.equal(g.burnerFuel,60);
 assert.throws(()=>createUscmArsenalLoadout({...g.checkpoint(),burnerFuel:61}),/burner/);
});
