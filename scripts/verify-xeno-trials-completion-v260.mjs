import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV259 } from './xeno-trials-completion-v259.mjs';
import { completionV260, renderCompletionV260 } from './xeno-trials-completion-v260.mjs';
import { getXenoTrialsPresentationPlateV230 as plate } from '../src/xeno-trials-presentation-art-v230.js';
import { renderXenoTrialsTournamentSetupV233 as setup } from '../src/xeno-trials-tournament-v233.js';

const prior = completionV259(), report = completionV260(), html = renderCompletionV260(report);
test('Podium distinguishes coverage of native pairings from progress in a campaign save', () => {
  assert.deepEqual(report.tournament, { entrants:8, matches:7, titlePath:3, cpuOnTitlePath:4, previousNative:3,
    native:7, requirement:'XT-P2-TOURNAMENT' });
  const requirement = report.bible.requirements.find(r=>r.id===report.tournament.requirement);
  assert.equal(requirement.status, 'quasiFini');
  assert.match(requirement.change,/sept rencontres/);
  assert.match(html,/Duels au moteur/);
  assert.match(html,/V259 · 3 sur 7/);
  assert.equal(report.bible.requirements.length, prior.bible.requirements.length);
  assert.equal(report.bible.touched, 5);
  assert.deepEqual(report.bible.priorities.map(p=>p.touched), [2,2,1,0]);
  assert.deepEqual(report.horde, prior.horde);
  assert.deepEqual(report.audio, prior.audio);
  assert.deepEqual(report.vfx, prior.vfx);
});
test('Podium counts distinct fighters, trios, frames and sheets separately', () => {
  assert.deepEqual(report.previousPainted, prior.painted);
  assert.deepEqual(report.breakdown.map(g=>g.completeSet), [15,8,1,4,3,1]);
  assert.deepEqual(report.breakdown.map(g=>g.painted), [34,21,13,4,3,2]);
  const a = report.painted;
  assert.deepEqual([a.models,a.completeSet,a.drawings,a.sheets], [77,32,660,166]);
  assert.deepEqual([a.byKind.select,a.byKind.intro,a.byKind.victory,a.byKind['victory-bonus']], [36,36,33,1]);
  const changed = report.cast.filter((row,i)=>row.drawings!==prior.cast[i].drawings);
  assert.equal(changed.length,2);
  for (const row of changed) for (const kind of ['select','intro','victory']) {
    assert.ok(row.kinds.includes(kind));
    assert.equal(plate(kind,row.id)?.fighterId,row.id);
  }
  assert.match(html,/V240–V260/);
  assert.doesNotMatch(html,/V240–V254/);
});
test('The new comparison adds no phantom stages, chapters or routes', () => {
  assert.equal(report.revision,260);
  assert.equal(report.comparison,259);
  assert.deepEqual(report.routes, {previous:202,total:202,chapters:808,newChapters:0,newStages:0,
    newOpponents:0,missing:0,coverage:100,previousCoverage:100});
  assert.equal(report.stage.previousAtStart,132);
  assert.equal(report.arenas.filter(a=>a.newAtStart || a.newInRoutes).length,0);
  assert.equal(report.arenas.reduce((n,a)=>n+a.chapters,0),808);
  assert.ok(report.cast.every(row=>row.previous && row.route));
});
test('Tournament selection uses the local HUD name and keeps the same owned model value',()=>{
  const profile={unlocked:['import-wy-apesuit']};
  const en=setup(profile,{language:'en'}), fr=setup(profile,{language:'fr'});
  assert.match(en,/value="import-wy-apesuit::" selected>WY APE Suit</);
  assert.match(fr,/value="import-wy-apesuit::" selected>WY Tenue APE</);
  assert.doesNotMatch(en,/Porteur de combinaison/);
  for (const form of [en,fr]) assert.doesNotMatch(form,/value="warrior::"/);
});
