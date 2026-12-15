import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV262, renderCompletionV262 } from './xeno-trials-completion-v262.mjs';
import { completionV263, renderCompletionV263 } from './xeno-trials-completion-v263.mjs';
import { XENO_TRIALS_FIGHTERS_V96 as cast, getXenoTrialsArtV96 as art } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V263 as added, XENO_TRIALS_PAINTED_FRAMES_V263 as frames,
  getXenoTrialsPaintedNativePoseV263 as sample } from '../src/xeno-trials-painted-atlas-v263.js';
import { getXenoTrialsLegacyStrikeV263 as legacy } from '../src/xeno-trials-poses-v209.js';
import { XENO_TRIALS_ATTACKS_V96 as base } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsAttackV147 as attack } from '../src/xeno-trials-signatures-v147.js';

const prior = completionV262(), report = await completionV263(), html = renderCompletionV263(report);
const kinds = ['light','heavy','low','anti-air'];
const phases = ['windup','contact','recovery'];
const { previousStrike:before, strike, combat } = report;
const id = f=>JSON.stringify([f.id,f.variant]);

test('Strike counts four attack slots per playable variant and keeps the atlas denominator separate', () => {
  assert.deepEqual([report.modelCount,strike.variants,strike.target],[202,203,812]);
  assert.deepEqual([before.full,before.started,before.trios],[23,80,186]);
  assert.deepEqual(before.counts,[123,30,17,10,23]);
  assert.deepEqual(before.byAction,{light:48,heavy:54,low:49,'anti-air':35});
  assert.deepEqual(strike.counts,[123,30,0,0,50]);
  assert.deepEqual(strike.byAction,{light:60,heavy:66,low:53,'anti-air':51});
  assert.deepEqual([strike.full,strike.trios,strike.remaining],[50,230,582]);
  assert.deepEqual(strike.completedByPrevious,[0,0,17,10]);
  assert.deepEqual(strike.next,{illustrated:1,variants:30,trios:90,
    byAction:{light:20,heavy:14,low:27,'anti-air':29}});
  assert.equal(strike.remaining,strike.target-strike.trios);
  assert.equal(strike.full-before.full,strike.changes.length);
  assert.equal(strike.started,80);
  assert.equal(strike.trios-combat.complete,38);
  assert.equal(combat.started,combat.complete);
  assert.equal(combat.slots,3*combat.complete);
  assert.equal(strike.entries.reduce((n,r)=>n+r.missing.length,0),strike.target-strike.trios);
  assert.deepEqual(strike.entries.filter(f=>f.id==='arachnoid').map(f=>f.variant).sort(),['grey','purple']);
  assert.equal(strike.entries.find(f=>f.variant==='purple').actions.length,0);
  assert.ok(strike.entries.find(f=>f.variant==='grey').actions.includes('heavy'));
  assert.equal(strike.entries.find(f=>f.id==='grid').actions.filter(k=>k==='light').length,1);
});

test('all 812 action slots agree with actual grounded sampling across both collections, including Grid overlap', () => {
  const spec = {startup:.1,active:.1,recovery:.1};
  const seen = new Set(), oldAndNew = [];
  for (const row of strike.entries) {
    const {id,variant} = row, source = art(id,variant);
    const fighter = {id,variant,hp:1,stun:0,y:0};
    const resolved = [];
    for (const kind of kinds) {
      const original = legacy(fighter,source,kind);
      const accepted = phases.map((phase,index)=>{
        const frame = sample({...fighter,attack:{kind,age:[.05,.15,.25][index]}},source,{spec});
        if (frame) {
          assert.deepEqual([frame.fighterId,frame.variant,frame.action,frame.phase],[id,variant,kind,phase]);
          seen.add(frame);
          if (original?.[index]) oldAndNew.push([id,kind,phase]);
        }
        return !!frame || original?.[index]?.phase===phase;
      });
      if (accepted.every(Boolean)) resolved.push(kind);
    }
    assert.deepEqual(row.actions,resolved,id);
    assert.deepEqual(row.missing,kinds.filter(k=>!resolved.includes(k)),id);
  }
  assert.deepEqual(oldAndNew,[['grid','light','windup'],['grid','light','contact']]);
  assert.equal(seen.size,combat.slots);
  assert.ok(frames.filter(f=>f.phase).every(f=>seen.has(f)));
});

test('per-variant gains and per-model totals account for every added drawing exactly once', () => {
  assert.deepEqual(report.previousPainted,prior.painted);
  assert.equal(report.painted.drawings,prior.painted.drawings+added.length);
  assert.equal(report.painted.sheets,new Set(frames.map(f=>f.path)).size);
  assert.deepEqual([report.painted.drawings,report.painted.sheets,added.length,combat.additions.length],[837,219,135,27]);
  assert.deepEqual([combat.models,combat.guards,combat.attacks,combat.both,combat.complete,combat.slots],[80,80,80,80,192,576]);
  const changes = new Map(strike.changes.map(row=>[id(row),row]));
  assert.equal(changes.size,strike.changes.length);
  for (const old of before.entries) {
    const row = strike.entries.find(r=>id(r)===id(old));
    const gain = changes.get(id(row));
    if (!gain) assert.deepEqual(row,old);
    else {
      assert.deepEqual(gain.previous,old.actions);
      assert.deepEqual(gain.added,old.missing);
      assert.deepEqual(row.actions,kinds);
    }
  }
  const keys = combat.additions.flatMap(r=>[
    ...(r.guard ? [[r.id,r.variant,'guard',null]] : []),
    ...r.attacks.flatMap(a=>a.phases.map(p=>[r.id,r.variant,a.action,p]))
  ]);
  assert.deepEqual(keys.sort(),added.map(f=>[f.fighterId,f.variant,f.action??f.kind,f.phase]).sort());
  assert.equal(combat.slots-prior.combat.slots,3*(strike.trios-before.trios));
  assert.equal(combat.guards-prior.combat.guards,added.filter(f=>f.kind==='guard').length);
  for (const row of report.cast)
    assert.equal(row.drawings,frames.filter(f=>f.fighterId===row.id).length,row.id);
});

test('the timing sheets expose actual engine windows in milliseconds without claiming every action has art', () => {
  assert.equal(report.timing.variants,203);
  assert.equal(report.timing.entries.length,cast.length);
  for (const f of cast) {
    const timing = report.timing.entries.find(row=>row.id===f.id);
    assert.deepEqual(timing.attacks,kinds.map(kind=>{
      const spec = attack(f,kind,base[kind]);
      return { kind,times:[spec.startup,spec.active,spec.recovery].map(n=>Math.round(1000*n)),cost:spec.cost };
    }),f.id);
  }
});

test('the report plays through the title and verifies each recording independently of the historical statuses', () => {
  const {acceptance:a,bible} = report;
  assert.deepEqual([a.seed,a.entrants,a.played.length,a.cpu],[260,8,3,4]);
  assert.equal(a.archived,a.played.length);
  assert.deepEqual(a.played.map(m=>m.node),['qf-1','sf-1','final']);
  assert.deepEqual(a.played.map(m=>m.seed),[2513190911,2945646245,866918990]);
  assert.ok(a.played.every(m=>m.ticks>0 && m.operations>=m.ticks && m.highlights>=3));
  assert.deepEqual(a.rates,[.25,.5,1,2,4]);
  assert.deepEqual(a.verified.map(row=>row.id),['XT-P2-TOURNAMENT','XT-P2-REPLAYS']);
  assert.deepEqual([report.revision,report.comparison,bible.revision,bible.requirements.length],[263,262,250,66]);
  assert.deepEqual(bible.requirements.map(r=>[r.id,r.status]),prior.bible.requirements.map(r=>[r.id,r.status]));
  assert.deepEqual(bible.priorities.map(g=>g.touched),[1,2,2,0]);
  for (const field of ['coop','horde','stage','tournament','presentation','routes','vfx','audio','defense','hud'])
    assert.deepEqual(report[field],prior[field],field);
});

test('the dashboard keeps search, highlights, scoped denominators and escaped model labels', () => {
  assert.match(html,/V262 → V263/);
  assert.match(html,/XT-P2-TOURNAMENT · Vérifié en V263/);
  assert.match(html,/XT-P2-REPLAYS · Vérifié en V263/);
  assert.match(html,/État historique du registre V250/);
  assert.match(html,/V262 · 186 sur 812/);
  assert.match(html,/Les 30 variantes avec 1 attaque sur 4/);
  assert.match(html,/il reste 90 trios à illustrer/);
  assert.match(html,/Aucune pose de présentation ajoutée en V263/);
  assert.match(html,/0,25× · 0,5× · 1× · 2× · 4×/);
  assert.equal(html.match(/<div data-catalog>/g).length,4);
  for (const [n,d] of [[strike.full,203],[strike.trios,812],[203,203],[combat.both,202],[combat.complete,combat.started],[117,609]])
    assert.ok(html.includes('value="'+n+'" max="'+d+'"'));
  assert.doesNotMatch(html,/NaN|undefined|<tbody><\/tbody>|<script [^>]*src=/);
  const escaped = renderCompletionV263({...report,cast:report.cast.map(row=>row.id==='grid'?{...row,label:'<X & Y>'}:row)});
  assert.match(escaped,/&lt;X &amp; Y&gt;/);
  assert.doesNotMatch(escaped,/<X & Y>/);
  assert.doesNotMatch(renderCompletionV262(prior),/V263/);
});
