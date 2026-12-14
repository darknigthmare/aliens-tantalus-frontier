import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dashboard, playChecks } from './completion-pass19.mjs';
import { lines } from './completion-pass20.mjs';
import { completion, measureCadence, measureSea } from './completion-pass24.mjs';

const read = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const prior = read('docs/development/BIBLES_CONTINUATION_PASS23_20261214.json').completion;
const sea = read('docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json');
const pack = read('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json');
const review = read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_21.json');
const data = completion();

test('Le suivi conserve 29 lignes et impute les neuf clôtures à trois lignes qui se recoupent',()=>{
  assert.equal(data.previous,prior.current);
  assert.equal(data.rows.length,29);
  assert.deepEqual(data.summary,{previouslyComplete:21, complete:21, reached:[], progressed:3, pending:8});
  const changes = [];
  for (const [i,r] of data.rows.entries()) {
    const old = prior.rows[i];
    assert.deepEqual([r.domain,r.label,r.unit,r.before,r.total],[old.domain,old.label,old.unit,old.after,old.total]);
    assert.equal(r.after+r.open+r.partial,r.total);
    if (r.delta) changes.push([r.label,r.before,r.after,r.partial,r.open]);
  }
  assert.deepEqual(changes,[['Ensemble du registre',525,534,14,28],['Références',181,188,6,10],['Visuels',192,194,1,4]]);
  assert.equal(new Set(data.seaTransitions.map(r=>r.id)).size,9);
  assert.ok(!('globalPercent' in data));
  assert.equal(data.history.records,4350);
});

test('Les 207 tâches des accessoires sont décomptées une fois, les essais restent séparés',()=>{
  assert.deepEqual(playChecks(data).map(r=>[r.before,r.after,r.total,r.percent]), [[88,90,90,100],[77,84,84,100],[46,54,54,100]]);
  const ids = new Set(sea.entries.filter(e=>e.id.startsWith('MER-PROP-')).flatMap(e=>e.missingWork.map(w=>w.id)));
  const count = ledger => ledger.items.filter(w=>ids.has(w.id) && w.status==='resolved-for-declared-scope').length;
  assert.equal(ids.size,207);
  assert.equal(count(sea.editionHistory.find(e=>e.version==='0.10.20').currentWorkLedger),198);
  assert.equal(count(sea.currentWorkLedger),207);
  for (const key of ['campaignCoverage','campaignWalkCoverage','audioCoverage','portraitCoverage','humanCoverage','effectsCoverage','hudCoverage']) {
    assert.equal(data[key].after,prior[key].after);
    assert.equal(data[key].delta,0);
  }
});

test('Chaque clôture exige son image ou les phases relevées dans le jeu',()=>{
  for (const key of ['propVisuals','propReferences']) {
    const coverage = structuredClone(review.coverage);
    coverage[key].before++;
    assert.throws(()=>measureSea(sea,pack,{...review,coverage}));
  }
  const index = structuredClone(sea.currentEditionAssetIndex);
  index[0].sha256 = 'f'.repeat(64);
  assert.throws(()=>measureSea({...sea,currentEditionAssetIndex:index},pack,review));
  for (const change of [r=>r.pop(), r=>r[0].frames.reverse(), r=>{r[0].frames[0].observedTrait=' ';},
    r=>{r[1].workId=r[0].workId;}, r=>{r[0].canonicalOneToOneCertified=true;}]) {
    const referenceReviews = structuredClone(review.referenceReviews);
    change(referenceReviews);
    assert.throws(()=>measureSea(sea,pack,{...review,referenceReviews}));
  }
});

test('Chaque cadence doit avoir six essais distincts avec des phases visibles et ordonnées',()=>{
  for (const change of [
    x=>x.cycles.pop(), x=>{x.cycles[0]=x.cycles[1];}, x=>{x.cycles[0].fps=21;},
    x=>x.cycles[0].after.reverse(), x=>{x.cycles[0].after[0].frames=0;}, x=>x.cycles[0].after.pop(),
    x=>{x.cycles[0].sameSave=false;}, x=>{x.afterSha256='f'.repeat(64);}
  ]) {
    const vfx=structuredClone(review.vfx);
    change(vfx);
    assert.throws(()=>measureCadence({...review,vfx}));
  }
});

test('Le tableau sépare les trois contrôles des filtres de production et échappe les légendes',()=>{
  const text = lines(data), html = dashboard(data);
  assert.equal((html.match(/data-domain=/g)||[]).length,29);
  assert.equal((html.match(/data-scope=/g)||[]).length,8);
  for (const id of ['open','plus','done']) assert.ok(html.includes('id="'+id+'"'));
  for (const c of playChecks(data)) {
    assert.ok(text.includes(c.label));
    assert.ok(html.includes(c.scope));
  }
  const fake={...data,propVisualCoverage:{...data.propVisualCoverage,scope:'<untrusted>'}};
  assert.ok(!dashboard(fake).includes('<untrusted>'));
});
