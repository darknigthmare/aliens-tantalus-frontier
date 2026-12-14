import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV261, renderCompletionV261 } from './xeno-trials-completion-v261.mjs';
import { completionV262, renderCompletionV262 } from './xeno-trials-completion-v262.mjs';
import { getXenoTrialsArtV96 as neutral } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_FRAMES_V262 as frames, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V262 as added,
  getXenoTrialsPaintedNativePoseV262 as sample } from '../src/xeno-trials-painted-atlas-v262.js';

const prior = completionV261(), report = completionV262(), html = renderCompletionV262(report);

test('Signal separates the illustrated subset from the full roster and the presentation variants', () => {
  const { painted:a, previousCombat:p, combat:c, presentation:t } = report;
  assert.deepEqual(report.previousPainted,prior.painted);
  assert.deepEqual([prior.painted.drawings,prior.painted.sheets,a.drawings,a.sheets],[667,171,702,186]);
  assert.deepEqual([report.modelCount,a.models,a.completeSet,a.byKind.guard,a.byKind.pose],[202,77,37,77,77]);
  assert.deepEqual([p.models,p.guards,p.attacks,p.both],[77,63,76,62]);
  assert.deepEqual([c.models,c.guards,c.attacks,c.both],[77,77,77,77]);
  assert.deepEqual([t.variants,t.completeSet,t.slots,t.variants*3],[203,39,117,609]);
  assert.deepEqual(report.previousPresentation,prior.presentation);
  assert.deepEqual(t,{ ...prior.presentation, additions:[] });
  assert.equal(report.cast.filter(f=>!f.drawings).length,125);
  assert.deepEqual(report.breakdown.map(g=>[g.previousSet,g.previousPainted]),prior.breakdown.map(g=>[g.completeSet,g.painted]));
  for (const f of report.cast) {
    const cells = frames.filter(c=>c.fighterId===f.id);
    assert.equal(f.drawings,cells.length);
    assert.deepEqual(f.kinds,[...new Set(cells.map(c=>c.kind))]);
  }
});

test('each of the 148 started attacks resolves three distinct native drawings, including older contact formats', () => {
  const { previousCombat:p, combat:c } = report;
  assert.deepEqual([p.complete,p.started,p.slots],[138,147,423]);
  assert.deepEqual([c.complete,c.started,c.slots],[148,148,444]);
  assert.deepEqual(c.byAction,{
    light:{started:30,complete:30,slots:90}, heavy:{started:34,complete:34,slots:102},
    low:{started:49,complete:49,slots:147}, 'anti-air':{started:35,complete:35,slots:105}
  });
  assert.equal(frames.filter(f=>f.phase && f.kind!=='pose').length,6);
  const seen = new Set(), spec = { startup:.1, active:.1, recovery:.1 };
  for (const {id,drawings} of report.cast) {
    if (!drawings) continue;
    const art = neutral(id,null), fighter = { id,hp:1,y:0,stun:0 };
    const guard = sample({ ...fighter, guard:true },art);
    assert.equal(guard.kind,'guard');
    seen.add(guard);
    const moves = new Set(frames.filter(f=>f.fighterId===id && f.phase).map(f=>f.action));
    assert.ok(moves.size);
    for (const kind of moves) for (const [phase,age] of [['windup',.05],['contact',.15],['recovery',.25]]) {
      const current = sample({ ...fighter,attack:{kind,age} },art,{spec});
      assert.deepEqual([current.fighterId,current.action,current.phase],[id,kind,phase]);
      seen.add(current);
    }
  }
  assert.equal(seen.size,c.slots+c.guards);
  assert.ok(frames.filter(f=>f.phase || f.kind==='guard').every(f=>seen.has(f)));
});

test('the per-model changes report every added guard and phase once', () => {
  const rows = report.combat.additions;
  const keys = rows.flatMap(row=>[
    ...(row.guard ? [[row.id,'guard',null]] : []),
    ...row.attacks.flatMap(a=>a.phases.map(p=>[row.id,a.action,p]))
  ]);
  assert.deepEqual([rows.length,rows.filter(r=>r.guard).length,keys.length],[20,14,35]);
  assert.deepEqual(keys.sort(),added.map(f=>[f.fighterId,f.action ?? f.kind,f.phase]).sort());
  assert.deepEqual(rows.find(r=>r.id==='grid').attacks,[{action:'light',phases:['windup','contact']}]);
  assert.deepEqual(rows.find(r=>r.id==='mire-v209-blight').attacks,[{action:'low',phases:['windup','recovery']}]);
});

test('spectator controls are separate from native match counts, co-op gains and historical acceptance', () => {
  const {review,...cup} = report.tournament;
  assert.deepEqual(cup,prior.tournament);
  assert.deepEqual(review,{player:'complete-recording',cpu:'reconstruction',rates:[.25,.5,1,2,4],rewardEligible:false});
  assert.deepEqual(report.previousCoop,prior.coop);
  for (const key of ['coop','horde','routes','stage','arenas','vfx','audio','hud','defense']) assert.deepEqual(report[key],prior[key]);
  assert.deepEqual([report.revision,report.comparison,report.bible.touched],[262,261,4]);
  assert.deepEqual(report.bible.priorities.map(p=>p.touched),[1,1,2,0]);
  assert.deepEqual(report.bible.requirements.map(r=>[r.id,r.status]),prior.bible.requirements.map(r=>[r.id,r.status]));
  assert.match(html,/V261 · 7 sur 7 rencontres du tableau/);
  assert.match(html,/Lecture sans gain/);
  assert.match(html,/0,25× · 0,5× · 1× · 2× · 4×/);
});

test('the HTML preserves both denominators, historical comparisons, search and safe labels', () => {
  for (const [value,total] of [[77,77],[148,148],[444,444],[77,202],[117,609],[39,203],[97,97]]) {
    assert.ok(html.includes('value="'+value+'" max="'+total+'"'));
  }
  for (const prior of ['63 sur 77','76 sur 77','138 sur 147','423 sur 441','62 sur 202']) assert.ok(html.includes('V261 · '+prior));
  assert.match(html,/V240–V262/);
  assert.match(html,/38,1\s%/);
  assert.match(html,/19,2\s%/);
  assert.match(html,/Le duo conserve 4009 adversaires/);
  assert.match(html,/Aucune pose de présentation ajoutée en V262/);
  assert.equal(html.match(/<div data-catalog>/g).length,3);
  assert.doesNotMatch(html,/undefined|NaN|<script [^>]*src=|<tbody><\/tbody>/);
  const escaped = renderCompletionV262({ ...report, cast:report.cast.map(r=>r.id==='grid'?{...r,label:'<A & B>'}:r) });
  assert.match(escaped,/&lt;A &amp; B&gt;<\/td><td>—<\/td><td>Légère · préparation, contact/);
  assert.doesNotMatch(renderCompletionV261(prior),/V262|Gardes et attaques illustrées/);
});
