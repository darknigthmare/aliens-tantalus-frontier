import test from 'node:test';
import assert from 'node:assert/strict';
import {USCM_FIRETEAM_ROSTER_V190,createSquad3dRuntime} from '../src/spee/core/squad-3d-runtime.mjs';

test('3D USCM Fireteam runtime manages 4 Marines + ALDEN-3, 5 tactical orders, stress/panic, Lindholm rally, and checkpoint v1',()=>{
 assert.equal(USCM_FIRETEAM_ROSTER_V190.length,5);
 const rt=createSquad3dRuntime();
 assert.equal(rt.state.members.length,5);
 assert.equal(rt.state.aldenStress,0);
 assert.equal(rt.state.members.find(m=>m.id==='alden3').synthetic,true);

 const initPos=rt.state.members.map(m=>[...m.position]);
 for(const ord of ['cover_rear','weld_airlock','deploy_turret','escort_civilian','hold_lz']){
  const r=rt.commandOrder(ord);
  assert.equal(r.ok,true);
  assert.equal(r.activeOrder,ord);
  assert.ok(r.callout&&typeof r.callout.text==='string');
 }
 rt.commandOrder('cover_rear');
 assert.equal(rt.state.formation,'line');
 assert.notDeepEqual(rt.state.members.map(m=>m.position),initPos);

 // Apply sustained darkness + EMP + high threat: human marines gain stress, ALDEN-3 stays immune at 0
 rt.stepPressure(5.0,{threatLevel:0.95,darkness:true,empJammed:true});
 const afterStress=rt.state;
 assert.equal(afterStress.aldenStress,0);
 assert.ok(afterStress.members.filter(m=>!m.synthetic).every(m=>m.stress>0));
 const avgBefore=afterStress.members.filter(m=>!m.synthetic).reduce((s,m)=>s+m.stress,0)/4;

 // Sgt. Lindholm rally stabilizes squad
 const rally=rt.stabilizeSquadByLeader();
 assert.equal(rally.ok,true);
 assert.equal(rally.callout.memberId,'lindholm');
 const avgAfter=rt.state.members.filter(m=>!m.synthetic).reduce((s,m)=>s+m.stress,0)/4;
 assert.ok(avgAfter<avgBefore);
 assert.equal(rt.state.aldenStress,0);

 // Checkpoint v1 round-trip
 const cp=rt.checkpoint();
 assert.equal(cp.version,1);
 const restored=createSquad3dRuntime(cp);
 assert.deepEqual(restored.state,rt.state);
});
