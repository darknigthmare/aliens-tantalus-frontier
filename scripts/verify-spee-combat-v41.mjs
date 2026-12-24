import test from 'node:test';import assert from 'node:assert/strict';import {createWeapon,tickWeapon,fire,reload,supply,resolveHit,trackerContacts} from '../src/spee/core/combat.mjs';import {createVitals} from '../src/spee/core/vitals.mjs';
const weapon=()=>createWeapon({id:'original-test',capacity:3,damage:10,cooldown:.5});
test('fire consumes ammo and cooldown blocks',()=>{const r=fire(weapon());assert.equal(r.weapon.loaded,2);assert.equal(fire(r.weapon).event,null);assert.ok(fire(tickWeapon(r.weapon,.5)).event);});
test('reload conserves ammunition',()=>{const w=supply(fire(weapon()).weapon,5);const r=reload(w);assert.equal(r.loaded,3);assert.equal(r.reserve,4);});
test('armor reduces fictional damage',()=>assert.equal(resolveHit(createVitals(),'torso',20,.5).health,90));
test('tracker detects moving entities in range',()=>assert.deepEqual(trackerContacts([0,0,0],[{id:'a',moving:true,position:[3,0,0]},{id:'b',moving:false,position:[1,0,0]},{id:'c',moving:true,position:[9,0,0]}],5).map(x=>x.id),['a']));
