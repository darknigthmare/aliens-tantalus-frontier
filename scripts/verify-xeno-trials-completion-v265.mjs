import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV265, renderCompletionV265 } from './xeno-trials-completion-v265.mjs';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V265 as frames } from '../src/xeno-trials-painted-atlas-v265.js';

const report = await completionV265();
const { previousStrike:before, strike, combat, previousCombat:prior, motion } = report;

test('the synthetic family closes while 104 playable variants still lack illustration', () => {
  assert.deepEqual([report.revision, report.comparison, report.modelCount, strike.variants], [265,264,202,203]);
  assert.deepEqual(before.counts, [123,0,0,0,80]);
  assert.deepEqual(strike.counts, [104,0,0,0,99]);
  assert.deepEqual(strike.completedByPrevious, [19,0,0,0]);
  assert.deepEqual(motion.timelines, {checked:812,target:812,illustrated:396,neutral:416});
  assert.deepEqual(strike.byAction, {light:99,heavy:99,low:99,'anti-air':99});
  assert.deepEqual(motion.families.map(g=>[g.family,g.previous,g.complete,g.variants,g.missing]), [
    ['synthetic',22,41,41,0], ['engineer',13,13,13,0], ['human',4,4,4,0], ['hybrid',2,2,2,0],
    ['xenomorph',36,36,131,380], ['pathogen',3,3,12,36]
  ]);
  assert.equal(report.presentation.slots,117);
});

test('the register counts guards separately and preserves the historical strike sets', () => {
  assert.deepEqual([prior.complete,combat.complete,combat.started,combat.slots],[282,358,358,1074]);
  assert.deepEqual([combat.both,combat.guards,combat.attacks,combat.models],[99,99,99,99]);
  assert.deepEqual([report.previousPainted.drawings,report.painted.drawings,frames.length],[1107,1354,247]);
  assert.equal(report.painted.sheets-report.previousPainted.sheets,new Set(frames.map(f=>f.path)).size);
  assert.equal(strike.changes.length,19);
  assert.equal(combat.additions.length,19);
  const receipts = [];
  for (const {id, variant, guard, attacks} of combat.additions) {
    assert.equal(guard,true);
    receipts.push([id,variant,null,null]);
    const change = strike.changes.find(r=>r.id === id && r.variant === variant);
    assert.equal(change.previous.length,0);
    assert.deepEqual(attacks.map(f=>f.action),change.added);
    for (const {action,phases} of attacks) {
      assert.deepEqual(phases,['windup','contact','recovery']);
      for (const phase of phases) receipts.push([id,variant,action,phase]);
    }
  }
  assert.deepEqual(receipts.sort(),frames.map(f=>[f.fighterId,f.variant,f.action,f.phase]).sort());
});

test('the offline report presents all new attacks and the actual comparison baseline', () => {
  const html = renderCompletionV265(report);
  assert.match(html,/V264 → V265/);
  assert.match(html,/V264 · 320 sur 812/);
  assert.match(html,/Décomposer un coup → Comparer/);
  assert.equal(html.match(/data-change>Ajout V265/g)?.length,76);
  assert.doesNotMatch(html,/NaN|undefined|<tbody><\/tbody>|<script [^>]*src=|V263|Ajout V264/);
});
