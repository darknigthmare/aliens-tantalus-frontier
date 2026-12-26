import test from 'node:test';import assert from 'node:assert/strict';import {createSquad,recruit,issueOrder,setFormation,formationSlots,readiness,evacuate} from '../src/spee/core/squad.mjs';
const member={id:'m1',name:'Marine',kit:'doc'};
test('recruitment capacity and identity',()=>{const s=recruit(createSquad('s',1),member);assert.throws(()=>recruit(s,member));assert.equal(s.members[0].kit,'doc');});
test('orders immutable and validated',()=>{const s=createSquad('s');assert.equal(issueOrder(s,'move',[1,0,2]).order.type,'move');assert.equal(s.order.type,'hold');assert.throws(()=>issueOrder(s,'move'));});
test('formation slots',()=>{let s=recruit(recruit(createSquad('s'),member),{...member,id:'m2'});assert.deepEqual(formationSlots(setFormation(s,'column'))[1].offset,[0,0,-2]);});
test('evacuation excludes member from readiness',()=>{const s=recruit(createSquad('s'),member);assert.equal(readiness(evacuate(s,'m1')).active,0);assert.equal(readiness(s).active,1);});
