import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV260, renderCompletionV260 } from './xeno-trials-completion-v260.mjs';
import { completionV261, renderCompletionV261 } from './xeno-trials-completion-v261.mjs';
import { XENO_TRIALS_FIGHTERS_V96 as roster } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsPresentationPlateV230 as plate } from '../src/xeno-trials-presentation-art-v230.js';

const prior = completionV260(), report = completionV261(), html = renderCompletionV261(report);

test('Encore counts the same board with and without the additional co-op games', () => {
  assert.deepEqual(report.previousCoop, { protocols:80, minigames:0, waves:360, contacts:3672, bosses:40, peak:8 });
  assert.equal(report.minigameCount,17);
  assert.deepEqual(report.coop, { ...prior.horde, minigames:report.minigameCount });
  assert.deepEqual(report.horde, prior.horde);
  assert.deepEqual(report.coopMinigames.map(g=>[g.label,g.protocols,g.waves,g.contacts,g.bosses]),
    [['Mini-jeux classiques',11,35,177,1],['Cadence',3,9,80,0],['Écho',3,9,80,0]]);
  for (const field of ['protocols','minigames','waves','contacts','bosses']) {
    const added = report.coopMinigames.reduce((sum,row)=>sum+row[field],0);
    assert.equal(report.previousCoop[field]+added, report.coop[field]);
  }
  assert.match(html,/V260 · 80 sur 97/);
  assert.match(html,/V260 · 0 sur 17/);
  assert.match(html,/de 3672 à 4009 adversaires/);
});

test('all started trios now resolve, with the full roster and modern atlas counted separately', () => {
  const previous = report.previousPresentation, current = report.presentation;
  assert.deepEqual([previous.completeSet,previous.started,previous.slots], [34,39,110]);
  assert.deepEqual([current.completeSet,current.started,current.slots,current.variants,current.models], [39,39,117,203,39]);
  assert.deepEqual(current.byKind, { select:39, intro:39, victory:39 });
  const expected = roster.flatMap(({id,variants})=>(variants.length ? variants : [null]).map(variant=>({
    id, variant, kinds:['select','intro','victory'].filter(kind=>plate(kind,id,variant))
  }))).filter(row=>row.kinds.length);
  assert.deepEqual(current.entries,expected);
  assert.deepEqual(current.additions.map(row=>[row.id,...row.added]), [
    ['runner','intro','victory'], ['chrysalis','victory'], ['smasher','victory'], ['burster','victory'],
    ['mire-v210-praetorian-avp','select','victory']
  ]);
  assert.deepEqual(report.previousPainted,prior.painted);
  const a = report.painted;
  assert.deepEqual([report.modelCount,a.models,a.completeSet,a.drawings,a.sheets],[202,77,37,667,171]);
  assert.deepEqual([a.byKind.select,a.byKind.intro,a.byKind.victory], [37,37,38]);
  assert.deepEqual(report.breakdown.map(f=>f.previousSet), prior.breakdown.map(f=>f.completeSet));
  assert.deepEqual(report.breakdown.map(f=>f.completeSet), [20,8,1,4,3,1]);
  for (const [count,total] of [[39,39],[39,203],[39,202],[117,609],[37,202],[97,97],[17,17],[41,41]]) {
    assert.ok(html.includes('<progress value="'+count+'" max="'+total+'">'));
  }
  assert.match(html,/V240–V261/);
  assert.match(html,/19,2 %/);
  assert.match(html,/18,3 %/);
});

test('the prior release retains its tournament transition and the current release does not claim it again', () => {
  assert.deepEqual(report.tournament,{ ...prior.tournament, previousNative:7, nativeSince:260 });
  assert.equal(report.tournament.native,7);
  assert.match(html,/V260 · 7 sur 7 rencontres du tableau/);
  assert.match(html,/tableaux créés avant V260/);
  assert.doesNotMatch(html,/avant V261|V259 · 3 sur 7/);
  const old = renderCompletionV260(prior);
  assert.match(old,/V259 · 3 sur 7/);
  assert.doesNotMatch(old,/V261|Horde en duo/);
  assert.deepEqual(report.routes,prior.routes);
  assert.deepEqual(report.stage,prior.stage);
  assert.equal(report.arenas.filter(a=>a.newAtStart || a.newInRoutes).length,0);
  for (const field of ['audio','defense','vfx','hud']) assert.deepEqual(report[field],prior[field]);
});

test('production changes leave historical acceptance statuses intact and escape the additions table', () => {
  assert.deepEqual([report.revision,report.comparison,report.bible.touched], [261,260,6]);
  assert.deepEqual(report.bible.priorities.map(p=>p.touched), [2,1,3,0]);
  assert.deepEqual(report.bible.requirements.map(r=>[r.id,r.status]),prior.bible.requirements.map(r=>[r.id,r.status]));
  assert.equal(html.match(/<details>/g).length,66);
  assert.equal(html.match(/<div data-catalog>/g).length,3);
  assert.doesNotMatch(html,/undefined|NaN|<script [^>]*src=/);
  const escaped = renderCompletionV261({ ...report, cast:report.cast.map(row=>row.id==='runner' ? { ...row, label:'<R & R>' } : row) });
  assert.match(escaped, /&lt;R &amp; R&gt;<\/td><td>sélection<\/td><td>entrée, victoire/);
});
