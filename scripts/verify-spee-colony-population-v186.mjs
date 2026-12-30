import test from 'node:test';
import assert from 'node:assert/strict';
import {createColonyGrid,placeColonyStructure} from '../src/spee/core/citybuilder-catalog.mjs';
import {COLONIST_ROUTINES,createColonyPopulationSession} from '../src/spee/core/colony-population.mjs';

test('Persistent colonial population runs RTS<->FPS routines, protects non-combatant children, tracks synthetics, and reacts to jurisdiction grievances',()=>{
 assert.equal(COLONIST_ROUTINES.length,4);
 let colony=createColonyGrid('ophir-solstice-pop',{tier:4,civilCredits:10000});
 colony=placeColonyStructure(colony,{instanceId:'sup-1',profileId:'CB-SUP-01',kit:'wy',gx:0,gz:0});
 colony=placeColonyStructure(colony,{instanceId:'hab-1',profileId:'CB-HAB-01',kit:'frontier',gx:5,gz:0});
 colony=placeColonyStructure(colony,{instanceId:'sci-1',profileId:'CB-SCI-01',kit:'frontier',gx:10,gz:0});

 const pop=createColonyPopulationSession();
 assert.equal(pop.state.citizenCount,6);
 assert.equal(pop.state.protectedChildrenCount,1);
 assert.equal(pop.state.syntheticCount,1);

 // Daytime work shift -> night quarters rest
 pop.stepRoutines(colony,4); // 12:00 mess_hall
 assert.ok(pop.state.citizens.some(c=>c.routine==='mess_hall'));
 pop.stepRoutines(colony,12); // 00:00 quarters_rest (synthetic stays work_shift)
 assert.ok(pop.state.citizens.find(c=>c.isChild).routine==='quarters_rest');
 assert.equal(pop.state.citizens.find(c=>c.synthetic).routine,'work_shift');

 // Harsh WY concession triggers labor grievance & strike; fair_shares mediation resolves strike
 pop.syncJurisdiction('wy_concession');
 pop.syncJurisdiction('wy_concession');
 assert.equal(pop.state.strikeActive,true);
 const med=pop.mediateLaborGrievance('fair_shares');
 assert.equal(med.strikeActive,false);

 const snap=JSON.parse(JSON.stringify(pop.checkpoint()));
 assert.deepEqual(createColonyPopulationSession(snap).state,pop.state);
 assert.throws(()=>createColonyPopulationSession({...snap,version:9}));
});
