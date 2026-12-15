import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV264, renderCompletionV264 } from './xeno-trials-completion-v264.mjs';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V264 as added } from '../src/xeno-trials-painted-atlas-v264.js';

const report = await completionV264();
const { previousStrike:before, strike, combat, previousCombat:prior, motion } = report;
const kinds = ['light','heavy','low','anti-air'];

test('Motion distinguishes complete started series from coverage of the whole playable cast', () => {
  assert.deepEqual([report.revision,report.comparison,report.modelCount,strike.variants],[264,263,202,203]);
  assert.deepEqual(before.counts,[123,30,0,0,50]);
  assert.deepEqual(strike.counts,[123,0,0,0,80]);
  assert.deepEqual(strike.completedByPrevious,[0,30,0,0]);
  assert.deepEqual([strike.full,strike.started,strike.trios,strike.target,strike.remaining],[80,80,320,812,492]);
  assert.deepEqual(strike.byAction,{light:80,heavy:80,low:80,'anti-air':80});
  assert.deepEqual(strike.next,{illustrated:0,variants:123,trios:492,
    byAction:{light:123,heavy:123,low:123,'anti-air':123}});
  assert.equal(report.timing.variants,203);
  assert.equal(report.presentation.slots,117);
});

test('neutral previews preserve every phase boundary and cost without inflating the illustration count', () => {
  assert.deepEqual(motion.timelines,{checked:812,target:812,illustrated:strike.trios,neutral:strike.remaining});
  assert.equal(motion.timelines.checked,motion.timelines.illustrated+motion.timelines.neutral);
});

test('each new attack in the report occupies three distinct atlas cells and keeps the earlier move', () => {
  assert.deepEqual([prior.complete,combat.complete,combat.started,combat.slots],[192,282,282,846]);
  assert.deepEqual([combat.both,combat.guards,combat.attacks,combat.models],[80,80,80,80]);
  assert.deepEqual([report.previousPainted.drawings,report.painted.drawings,added.length],[837,1107,270]);
  assert.equal(report.painted.sheets-report.previousPainted.sheets,new Set(added.map(f=>f.path)).size);
  assert.equal(strike.changes.length,30);
  assert.equal(combat.additions.length,30);
  const receipts = [];
  for (const {id,variant,previous,added:gains} of strike.changes) {
    const member = row=>row.id===id && row.variant===variant;
    assert.equal(previous.length,1);
    assert.deepEqual(previous,before.entries.find(member).actions);
    assert.deepEqual(gains,kinds.filter(k=>k!==previous[0]));
    assert.deepEqual(strike.entries.find(member).actions,kinds);
    const row = combat.additions.find(member);
    assert.equal(row.guard,false);
    assert.deepEqual(row.attacks.map(f=>f.action),gains);
    for (const {action,phases} of row.attacks) {
      assert.deepEqual(phases,['windup','contact','recovery']);
      for (const phase of phases) receipts.push([id,variant,action,phase]);
    }
  }
  assert.deepEqual(receipts.sort(),added.map(f=>[f.fighterId,f.variant,f.action,f.phase]).sort());
});

test('family progress counts both Arachnoid variants and partitions every missing trio', () => {
  assert.deepEqual(motion.families.map(g=>[g.family,g.previous,g.complete,g.variants,g.missing]),[
    ['engineer',5,13,13,0],['human',3,4,4,0],['hybrid',1,2,2,0],
    ['synthetic',11,22,41,76],['xenomorph',27,36,131,380],['pathogen',3,3,12,36]
  ]);
  const sum = k=>motion.families.reduce((n,g)=>n+g[k],0);
  assert.deepEqual(['variants','gain','unstarted','missing'].map(sum),
    [strike.variants,strike.changes.length,strike.counts[0],strike.remaining]);
  const variants = strike.entries.filter(r=>r.id==='arachnoid');
  assert.equal(variants.find(r=>r.variant==='purple').missing.length,4);
  assert.equal(variants.find(r=>r.variant==='grey').missing.length,0);
});

test('the pressure report requires twenty actual launches plus five airborne checks', () => {
  const {counters,delays,results,airborne} = motion.pressure;
  assert.deepEqual(counters,kinds);
  assert.deepEqual(delays,[0,6,12,24,36]);
  assert.deepEqual(results.map(r=>[r.kind,r.delay]),kinds.flatMap(k=>delays.map(d=>[k,d])));
  assert.deepEqual(airborne.map(r=>[r.kind,r.delay]),delays.map(d=>['anti-air',d]));
  for (const row of [...results,...airborne]) {
    assert.ok(row.openingTick>0);
    assert.equal(row.responseTick-row.openingTick,row.delay);
    assert.equal(row.outcome,row.kind==='anti-air' && results.includes(row)?'whiff':'counter-hit');
  }
});

test('the two P2 checks run on the current engine while the V250 statuses remain separate', () => {
  const {bible,acceptance} = report;
  assert.equal(bible.requirements.length,66);
  assert.deepEqual(bible.priorities.map(p=>p.touched),[2,2,1,0]);
  assert.deepEqual(acceptance.verified.map(row=>row.id),['XT-P2-TOURNAMENT','XT-P2-REPLAYS']);
  assert.deepEqual(acceptance.verified.map(v=>bible.requirements.find(r=>r.id===v.id).status),['quasiFini','enCours']);
  assert.equal(acceptance.archived,3);
  assert.deepEqual(acceptance.rates,[.25,.5,1,2,4]);
});

test('the offline report exposes family filters, active denominators and escaped labels', () => {
  const html = renderCompletionV264(report);
  assert.match(html,/V263 → V264/);
  assert.match(html,/V263 · 230 sur 812/);
  assert.match(html,/XT-P2-TOURNAMENT · Vérifié en V264/);
  assert.match(html,/XT-P2-REPLAYS · Vérifié en V264/);
  assert.match(html,/20 ripostes sur 20 réglages/);
  assert.match(html,/Il reste 76 trios à illustrer pour atteindre 41 séries complètes/);
  assert.equal(html.match(/data-family-filter="/g).length,6);
  assert.equal(html.match(/data-change>Ajout V264/g)?.length,strike.trios-before.trios);
  assert.doesNotMatch(html,/NaN|undefined|<tbody><\/tbody>|<script [^>]*src=|V262|Ajout V263/);
  for (const [count,total] of [[30,30],[80,80],[80,203],[320,812],[282,282],[846,846],[203,203]])
    assert.ok(html.includes('value="'+count+'" max="'+total+'"'));
  const families = [{...motion.families[0],label:'"><unknown>&'}];
  const escaped = renderCompletionV264({...report,motion:{...motion,families}});
  assert.match(escaped,/&quot;&gt;&lt;unknown&gt;&amp;/);
  assert.doesNotMatch(escaped,/<unknown>/);
});
