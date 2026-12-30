import test from 'node:test';
import assert from 'node:assert/strict';
import {CREW_LOYALTY_ARCS_ALL_7,FACTION_ARCS_5,createOphirCompleteCampaignSession} from '../src/spee/core/campaign-ophir.mjs';
import {DYNAMIC_INCIDENT_ARCHETYPES,createDynamicIncidentEngine} from '../src/spee/core/dynamic-incidents.mjs';

test('All 7 crew loyalty arcs and 5 faction arcs complete cleanly in Marche d\'Ophir with checkpoint v3 roundtrip',()=>{
 assert.equal(CREW_LOYALTY_ARCS_ALL_7.length,7);
 assert.equal(FACTION_ARCS_5.length,5);
 const camp=createOphirCompleteCampaignSession();
 for(const arc of CREW_LOYALTY_ARCS_ALL_7){
  const res=camp.completeLoyaltyArc(arc.id,arc.id==='loyalty-alden3'?{aldenChoice:'protect_crew'}:{});
  assert.equal(res.ok,true);
 }
 assert.equal(camp.state.loyalMembers.length,7);

 for(const farc of FACTION_ARCS_5){
  const res=camp.completeFactionArc(farc.id,{stance:'cooperate'});
  assert.equal(res.ok,true);
 }
 assert.equal(camp.state.completedFactionArcs.length,5);
 assert.ok(camp.state.factionDelta.seegson>0);

 const snap=JSON.parse(JSON.stringify(camp.checkpoint()));
 assert.deepEqual(createOphirCompleteCampaignSession(snap).state,camp.state);
});

test('DynamicIncident engine covers all 12 spontaneous archetypes without repetition, supports expiration, choices, and checkpoints',()=>{
 assert.equal(DYNAMIC_INCIDENT_ARCHETYPES.length,12);
 const eng=createDynamicIncidentEngine();
 // Spawn and let first incident expire without action
 const sp0=eng.spawnNextIncident({seed:101});
 assert.equal(sp0.ok,true);
 const expRes=eng.stepTicks(6);
 assert.ok(expRes.expired);
 assert.equal(eng.state.expiredCount,1);
 assert.equal(eng.state.active,null);

 // Spawn and resolve remaining 11 unseen archetypes
 for(let i=0;i<11;i++){
  const sp=eng.spawnNextIncident({seed:2179+i});
  assert.equal(sp.ok,true);
  const res=eng.resolveActiveIncident(i%2===0?'intervene':'report');
  assert.equal(res.ok,true);
  assert.ok(res.record.persistentDeltaRef.startsWith('delta:'));
 }
 assert.equal(eng.state.seenCount,12);
 assert.equal(eng.state.resolvedCount,11);
 assert.equal(eng.spawnNextIncident().reason,'no_unseen_incidents');

 const snap=JSON.parse(JSON.stringify(eng.checkpoint()));
 assert.deepEqual(createDynamicIncidentEngine(snap).state,eng.state);
 assert.throws(()=>createDynamicIncidentEngine({...snap,version:2}));
});
