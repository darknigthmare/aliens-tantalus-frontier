import test from 'node:test';
import assert from 'node:assert/strict';
import {SEEGSON_REWIRE_CIRCUITS,DEFAULT_INVESTIGATION_CLUES,createDiegeticTerminalSession} from '../src/spee/core/diegetic-terminal.mjs';

test('Diegetic MU/TH/UR 6000 CRT terminal, Seegson Rewire 4-circuit power budget, and 3-clue deduction gate work with checkpoint v1',()=>{
 assert.equal(SEEGSON_REWIRE_CIRCUITS.length,4);
 assert.equal(DEFAULT_INVESTIGATION_CLUES.length,3);
 const term=createDiegeticTerminalSession({siteId:'sevastopol-med',powerBudget:2});
 assert.equal(term.state.powerUsed,2);
 assert.equal(term.state.roomVisibility,'normal');

 // Budget enforcement: 2/2 already active -> enabling door_locks must fail
 const over=term.toggleRewireCircuit('door_locks');
 assert.equal(over.ok,false);
 assert.equal(over.reason,'power_budget_exceeded');

 // Disable lights -> dark_stealth -> enable air_purification succeeds
 assert.equal(term.toggleRewireCircuit('lights').ok,true);
 assert.equal(term.state.roomVisibility,'dark_stealth');
 assert.equal(term.toggleRewireCircuit('air_purification').ok,true);
 assert.equal(term.state.airHazardsFiltered,true);
 assert.equal(term.state.powerUsed,2);

 // MU/TH/UR Special Order 937 & clue-gated Quarantine Override
 const so937=term.runMuthurCommand('QUERY SPECIAL ORDER 937');
 assert.equal(so937.specialOrder937Exposed,true);
 assert.match(so937.output,/CREW EXPENDABLE/);

 const denied=term.runMuthurCommand('OVERRIDE QUARANTINE');
 assert.equal(denied.quarantineOverrideUnlocked,false);
 assert.match(denied.output,/DENIED/);

 for(const cl of DEFAULT_INVESTIGATION_CLUES){
  const r=term.inspectPhysicalClue(cl.id);
  assert.equal(r.ok,true);
 }
 const accepted=term.runMuthurCommand('OVERRIDE QUARANTINE');
 assert.equal(accepted.quarantineOverrideUnlocked,true);
 assert.match(accepted.output,/OVERRIDE ACCEPTED/);

 const cp=term.checkpoint();
 assert.equal(cp.version,1);
 const restored=createDiegeticTerminalSession({siteId:'sevastopol-med',powerBudget:2},cp);
 assert.deepEqual(restored.state,term.state);
});
