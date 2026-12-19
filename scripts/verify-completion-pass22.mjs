import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dashboard, playChecks } from './completion-pass19.mjs';
import { lines } from './completion-pass20.mjs';
import { completion, measureAudio, measurePortrait, measureWalks } from './completion-pass22.mjs';
import { EARTH_SPEAKER_WALKS_V22 } from '../modules/alien-earth/v12/src/alien-earth-guides-pass21.js';

const read = path => JSON.parse(readFileSync(new URL('../docs/' + path, import.meta.url), 'utf8'));
const data = completion();
const prior = read('development/BIBLES_CONTINUATION_PASS21_20261214.json').completion;
const earth = read('development/alien-earth-v12/PASS22_20261214.json');
const inventory = read('development/alien-earth-v12/inventory.json');
const sea = read('mer-des-chagrins-20261126/PASS22_20261214.json');
const audio = read('development/AUDIO_PASS22_20261214.json');

test('Les trois contrôles ne modifient aucun des 29 périmètres de production', () => {
  assert.equal(data.previous,prior.current);
  assert.equal(data.rows.length,29);
  const totals = list => list.map(r=>[r.domain,r.label,r.total,r.after,r.partial,r.open]);
  assert.deepEqual(totals(data.rows),totals(prior.rows));
  assert.deepEqual(data.summary,{previouslyComplete:21,complete:21,reached:[],progressed:0,pending:8});
  assert.deepEqual(data.seaTransitions,[]);
  assert.ok(!('globalPercent' in data));
  assert.deepEqual(playChecks(data).map(r=>[r.before,r.after,r.total,r.percent]),[[22,26,26,100],[1,5,5,100],[11,12,12,100]]);
  assert.equal(data.campaignCoverage.delta,0);
  assert.equal(data.campaignDetails.walk,data.campaignWalkCoverage.after);
});

test('Les parcours sont liés aux dialogues et aux quatre planches natives, en deux sens', () => {
  const keys = walks => walks.map(({costume,room,task,sheet})=>[costume,room,task,sheet]).sort();
  assert.deepEqual(keys(earth.walks),keys(EARTH_SPEAKER_WALKS_V22));
  assert.deepEqual(keys(earth.walks),keys(inventory.pass22_20261214.campaignWalks));
  assert.equal(earth.walks.length,4);
  assert.equal(earth.after.campaignPhysicalOutfits,25);
  for (const change of [
    w => w.push(w[0]), w => w.pop(), w => { w[2].costume='curly'; },
    w => { w[0].room='R31'; }, w => { w[0].sheet='sylvia-signal'; },
    w => { w[0].observedFrameOrder=[0,1,2,3,4,5,6,6]; },
    w => { w[0].sheetSha256='0'.repeat(64); }
  ]) {
    const copy = structuredClone(earth);
    change(copy.walks);
    assert.throws(()=>measureWalks(copy,inventory,prior));
  }
});

test('Cinq vues comparables en portrait, sans substitution de sauvegarde ni perte en paysage', () => {
  for (const change of [
    r => {r.save='inconnue';}, r => {r.saveSha256='0'.repeat(64);}, r => {r.mode='CLASSIC';},
    r => {r.frame.draws[0].edges[2]=-1;}, r => {r.frame.draws[0].full=false;}
  ]) {
    const copy=structuredClone(sea);
    change(copy.after.mobile.find(r=>r.width===390 && r.mode==='HYBRID'));
    assert.throws(()=>measurePortrait(copy));
  }
  const landscape=structuredClone(sea);
  const draw=landscape.after.mobile.find(r=>r.width===844 && r.mode==='HYBRID').frame.draws[0];
  draw.edges[0]=-1; draw.full=false;
  assert.throws(()=>measurePortrait(landscape));
});

test('Maksim conserve le volume musical et les contrôles des requêtes', () => {
  for(const patch of [{music:0},{requestFailures:1},{pageErrors:1},{httpErrors:1},{playbackFailures:1},{passed:13}]) {
    assert.throws(()=>measureAudio({...audio,after:{...audio.after,...patch}}));
  }
  assert.throws(()=>measureAudio({...audio,checks:audio.checks.map(()=>audio.checks[0])}));
});

test('Les contrôles sont accessibles séparément des huit soldes dans les sorties HTML et texte', () => {
  const html=dashboard(data);
  assert.equal((html.match(/data-domain=/g)||[]).length,29);
  assert.equal((html.match(/data-scope=/g)||[]).length,8);
  for(const check of playChecks(data)) {
    assert.ok(lines(data).includes(check.label));
    assert.ok(html.includes(check.scope));
  }
  assert.ok(!dashboard({...data,audioCoverage:{...data.audioCoverage,label:'<untrusted>'}}).includes('<untrusted>'));
});
