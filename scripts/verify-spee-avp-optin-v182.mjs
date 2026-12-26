import test from 'node:test';
import assert from 'node:assert/strict';
import {YAUTJA_BASE_PROVENANCE,AVP_FACTIONS,createAvpOptInSession} from '../src/spee/core/avp-optin.mjs';

test('AVP opt-in mode defaults to OFF, blocks pure Alien campaign contamination, and respects Yautja Honor Code',()=>{
 assert.equal(YAUTJA_BASE_PROVENANCE.verifiedCommit,'ae297941');
 assert.equal(YAUTJA_BASE_PROVENANCE.verifiedCrossLinks,33);
 assert.equal(YAUTJA_BASE_PROVENANCE.pureAlienContaminationAllowed,false);
 assert.deepEqual(AVP_FACTIONS,['uscm','xx121','yautja']);

 const s=createAvpOptInSession();
 assert.equal(s.state.enabled,false);
 assert.equal(s.evaluateYautjaTarget({species:'xx121'}).allowed,false);

 // Rejects activation without explicit consent or inside pure Alien main campaign/archive
 assert.equal(s.enableAvpOptIn({explicitConsent:false,campaignMode:'avp_skirmish'}).reason,'explicit_opt_in_required');
 assert.equal(s.enableAvpOptIn({explicitConsent:true,campaignMode:'main_alien_campaign'}).reason,'pure_alien_campaign_protected');
 assert.equal(s.enableAvpOptIn({explicitConsent:true,campaignMode:'historical_alien_archive'}).reason,'pure_alien_campaign_protected');
 assert.equal(s.state.enabled,false);

 // Explicit opt-in in isolated skirmish works cleanly
 assert.equal(s.enableAvpOptIn({explicitConsent:true,campaignMode:'avp_skirmish'}).ok,true);
 assert.equal(s.state.enabled,true);

 // Yautja Honor Code spares unarmed/injured civilians and hunts XX121/armed hostiles
 const civ=s.evaluateYautjaTarget({armed:false,species:'human'});
 assert.equal(civ.engage,false);
 assert.equal(civ.hunterMode,'spare_unarmed');

 const xeno=s.evaluateYautjaTarget({species:'xx121'});
 assert.equal(xeno.engage,true);
 assert.equal(xeno.hunterMode,'honorable_hunt');

 // Thermal cloak disrupts on water/EMP/plasma fire
 assert.equal(s.stepThermalCloak({waterImmersion:true}).yautjaCloaked,false);
 assert.equal(s.stepThermalCloak({plasmaFired:true}).detectableByVisual,true);
 assert.equal(s.state.encountersResolved,1);
 assert.equal(s.stepThermalCloak({}).yautjaCloaked,true);

 // Checkpoint v1 roundtrip & disable
 const snap=JSON.parse(JSON.stringify(s.checkpoint()));
 assert.deepEqual(createAvpOptInSession(snap).state,s.state);
 assert.equal(s.disableAvp().enabled,false);
 assert.throws(()=>createAvpOptInSession({...snap,version:2}));
});
