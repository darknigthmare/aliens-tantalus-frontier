import test from 'node:test';
import assert from 'node:assert/strict';
import {LV426_SCENARIOS,scenarioVariant} from '../src/spee/game/scenario-variants.mjs';
import {missionById} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {wellToward} from '../src/spee/game/wells.mjs';

test('each film and RPG choice resolves to a distinct real mission without changing existing IDs',()=>{
 assert.deepEqual(LV426_SCENARIOS.map(q=>q.films),['homage-hadley','homage-hadley-sentries','homage-derelict']);
 for(const pair of LV426_SCENARIOS){
  assert.notEqual(pair.films,pair.rpg);
  for(const mode of ['films','rpg']){const m=missionById(pair[mode]);assert.ok(m?.homageSite);assert.equal(scenarioVariant(m.id).mode,mode);assert.equal(scenarioVariant(m.id).id,pair.id);}
 }
 assert.equal(scenarioVariant('archive-nostromo'),null);assert.equal(scenarioVariant(undefined),null);
});

test('checkpoints cannot cross film/RPG identities or overwrite their source state',()=>{
 for(const pair of LV426_SCENARIOS){
  const film=missionById(pair.films),rpg=missionById(pair.rpg),old=createFieldOperation({mission:film,seed:2179}).checkpoint();
  const bytes=JSON.stringify(old);assert.throws(()=>createFieldOperation({mission:rpg,resume:old}),/Invalid field resume/);assert.equal(JSON.stringify(old),bytes);
  const cp=JSON.parse(JSON.stringify(createFieldOperation({mission:rpg,seed:2179}).checkpoint()));
  assert.equal(cp.missionId,rpg.id);assert.equal(cp.version,old.version);
  const again=createFieldOperation({mission:rpg,resume:cp});assert.equal(again.site.id,rpg.id);assert.equal(again.checkpoint().seed,cp.seed);
  assert.throws(()=>createFieldOperation({mission:film,resume:cp}),/Invalid field resume/);
 }
});

test('a route between the upper RPG plan and basement uses the intermediate level',()=>{
 const site=createFieldOperation({mission:missionById('homage-hadley-rpg')}).site;
 const down=wellToward(site,'L2','S1'),up=wellToward(site,'S1','L2');
 assert.equal(down?.deck,'L2');assert.equal(down?.to,'L1');assert.equal(up?.deck,'S1');assert.equal(up?.to,'L1');
 assert.equal(wellToward(site,'L2','L2'),null);assert.equal(wellToward(site,'L1','absent'),null);
});
