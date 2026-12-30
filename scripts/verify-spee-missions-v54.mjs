import test from 'node:test';import assert from 'node:assert/strict';import {createMission,resolveObjective,finishMission,settleMission} from '../src/spee/core/missions.mjs';
const mission=()=>createMission('silent-colony',[{id:'investigate',required:true},{id:'rescue',required:false}],50);
test('required objective and extraction succeed',()=>assert.equal(finishMission(resolveObjective(mission(),'investigate',true),{extracted:true}).status,'success'));
test('missing objective or extraction fails',()=>{assert.equal(finishMission(mission(),{extracted:true}).status,'failure');assert.equal(finishMission(resolveObjective(mission(),'investigate',true)).status,'failure');});
test('optional failure does not block success',()=>{const m=resolveObjective(resolveObjective(mission(),'rescue',false),'investigate',true);assert.equal(finishMission(m,{extracted:true}).status,'success');});
test('settlement once per mission state',()=>{const m=finishMission(resolveObjective(mission(),'investigate',true),{extracted:true});const r=settleMission(m,{credits:10});assert.equal(r.economy.credits,60);assert.throws(()=>settleMission(r.mission,r.economy));});
test('duplicate objective transition rejected',()=>assert.throws(()=>resolveObjective(resolveObjective(mission(),'investigate',true),'investigate',true)));
