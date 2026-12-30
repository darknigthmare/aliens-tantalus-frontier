import test from 'node:test';
import assert from 'node:assert/strict';
import {
 XX121_CASTES_V162,PATHOGEN_SPECS_V162,
 assertDistinctLineages,resolveAdultCasteFromHost,createBioEcologySim
} from '../src/spee/core/bio-lifecycle.mjs';

test('XX121 taxonomy and A0-3959X.91-15 Pathogen lineage remain strictly isolated with calibrated caste fire sensitivity',()=>{
 const check=assertDistinctLineages();
 assert.equal(check.ok,true);
 assert.equal(check.xx121Count,8);
 assert.equal(check.pathogenCount,3);
 assert.ok(XX121_CASTES_V162.egg.fireSensitivity>XX121_CASTES_V162.queen.fireSensitivity);
 assert.equal(PATHOGEN_SPECS_V162.neomorph_spore.lineage,'A0-3959X.91-15');
 assert.equal(resolveAdultCasteFromHost('quadruped'),'runner');
 assert.equal(resolveAdultCasteFromHost('human',{hiveAdults:0,hasQueen:true}),'drone');
 assert.equal(resolveAdultCasteFromHost('human',{hiveAdults:3,hasQueen:true}),'warrior');
 assert.equal(resolveAdultCasteFromHost('human',{hiveAdults:6,hasQueen:true}),'praetorian');
 assert.equal(resolveAdultCasteFromHost('human',{hiveAdults:8,hasQueen:false}),'queen');
 assert.throws(()=>resolveAdultCasteFromHost('synthetic'));
});

test('Bio-ecology simulator advances XX121 egg->facehugger->host->chestburster->adult specimens, supports fire suppression and checkpoints',()=>{
 const sim=createBioEcologySim('ophir-hive-test',['S5-sublevel','S4-vents']);
 // 4 ticks advance seeded eggs -> facehuggers -> hosts -> chestbursters -> adults
 let totalSpawned=0;
 for(let i=0;i<5;i++){
  const r=sim.stepLifecycle({hostKind:i%2===0?'human':'quadruped'});
  totalSpawned+=r.newlyEmerged;
 }
 assert.ok(totalSpawned>=2);
 assert.equal(sim.state.activeSpecimens.length,totalSpawned);
 assert.ok(sim.state.resinBySite['S5-sublevel']>15);

 // Heavy fire burns unhatched eggs & resin and temporarily halts queen egg laying
 const burn=sim.applyFireSuppression(0.9);
 assert.ok(burn.burnedEggs>=1);
 assert.ok(burn.fireSuppressionLevel>=0.9);

 const snap=JSON.parse(JSON.stringify(sim.checkpoint()));
 const restored=createBioEcologySim('ophir-hive-test',['S5-sublevel','S4-vents'],snap);
 assert.deepEqual(restored.state,sim.state);
 assert.throws(()=>createBioEcologySim('x',['a'],{version:2}));
});
