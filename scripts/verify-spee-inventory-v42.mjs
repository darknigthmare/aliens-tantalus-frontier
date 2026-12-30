import test from 'node:test';import assert from 'node:assert/strict';import {createInventory,admit,equip,unequip,transfer,wear} from '../src/spee/core/inventory.mjs';
const item={id:'i1',profileId:'original-test',slots:['primary','secondary'],condition:100};
test('capacity and unique IDs',()=>{const s=admit(createInventory(1),item);assert.throws(()=>admit(s,item));});
test('equip compatibility and unique slot',()=>{let s=equip(admit(createInventory(),item),'i1','primary');s=equip(s,'i1','secondary');assert.deepEqual(s.equipped,{secondary:'i1'});assert.throws(()=>equip(s,'i1','head'));});
test('transfer is immutable and equipped item blocked',()=>{const a=admit(createInventory(),item),b=createInventory();assert.throws(()=>transfer(equip(a,'i1','primary'),b,'i1'));const r=transfer(a,b,'i1');assert.equal(r.source.items.length,0);assert.equal(r.destination.items.length,1);assert.equal(a.items.length,1);});
test('broken equipment unequipped',()=>{const s=equip(admit(createInventory(),item),'i1','primary');assert.deepEqual(wear(s,'i1',100).equipped,{});assert.deepEqual(unequip(s,'primary').equipped,{});});
