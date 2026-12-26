import test from 'node:test';import assert from 'node:assert/strict';import {createScenario,advanceScenario,deployScenario,survey,engage,finishScenario,saveScenario,loadScenario} from '../src/spee/core/scenario.mjs';
const deployed=()=>deployScenario(advanceScenario(createScenario(),2).state);
test('full logical mission and reward',()=>{let s=survey(deployed());for(let i=0;i<4;i++)s=engage(s);s=finishScenario(s);assert.equal(s.world.mission.status,'success');assert.equal(s.world.economies.base.credits,50);assert.equal(s.world.weapon.loaded,1);assert.throws(()=>finishScenario(s));});
test('early extraction fails',()=>assert.equal(finishScenario(deployed()).world.mission.status,'failure'));
test('checkpoint preserves combat progress',()=>{let s=engage(survey(deployed()));s=loadScenario(saveScenario(s));assert.equal(s.world.contact.health,75);assert.equal(s.world.weapon.loaded,4);for(let i=0;i<3;i++)s=engage(s);assert.equal(finishScenario(s).world.mission.status,'success');});
test('combat gated by survey',()=>assert.throws(()=>engage(deployed())));
