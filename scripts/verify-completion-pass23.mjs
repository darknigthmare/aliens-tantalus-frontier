import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dashboard, playChecks } from './completion-pass19.mjs';
import { lines } from './completion-pass20.mjs';
import { completion, measureHud, measureSea } from './completion-pass23.mjs';

const read = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const prior = read('docs/development/BIBLES_CONTINUATION_PASS22_20261214.json').completion;
const sea = read('docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json');
const pack = read('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json');
const review = read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_20.json');
const data = completion();

test('Le suivi conserve 29 lignes et impute les cinq clôtures à trois lignes qui se recoupent',()=>{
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
  assert.deepEqual(changes,[['Ensemble du registre',520,525,14,37],['Animation',33,37,5,8],['Visuels',191,192,1,6]]);
  assert.equal(new Set(data.seaTransitions.map(r=>r.id)).size,5);
  assert.ok(!('globalPercent' in data));
  assert.equal(data.history.records,4350);
});

test('Les tenues multiples comptent une seule fois par personne, et les effets exigent leurs trois phases',()=>{
  assert.deepEqual(playChecks(data).map(r=>[r.before,r.after,r.total,r.percent]), [[16,17,17,100],[2,6,6,100],[118,127,127,100]]);
  for (const key of ['campaignCoverage','campaignWalkCoverage','audioCoverage','portraitCoverage']) {
    assert.equal(data[key].after,prior[key].after);
    assert.equal(data[key].delta,0);
  }
  const missing = id => {
    const assets = pack.assets.filter(a=>a.id!==id);
    assert.equal(assets.length,pack.assets.length-1);
    return {...pack,assets,counts:{...pack.counts,pngFiles:assets.length}};
  };
  for (const id of ['characters/worker','characters/manning','effects/impact','effects/acid-fade','effects/foam-rise']) {
    assert.throws(()=>measureSea(sea,missing(id),review));
  }
  const more = [...sea.entries,{characterId:'figurant-inconnu',missingWork:[],id:'hors-registre'}];
  assert.throws(()=>measureSea({...sea,entries:more},pack,review));
});

test('Un écart de source, de décompte ou de rattachement invalide la mesure',()=>{
  for (const key of ['humanProfiles','effectCycles']) {
    const coverage = structuredClone(review.coverage);
    coverage[key].before++;
    assert.throws(()=>measureSea(sea,pack,{...review,coverage}));
  }
  const assets = structuredClone(sea.currentEditionAssetIndex);
  assets[0].sha256 = 'f'.repeat(64);
  assert.throws(()=>measureSea({...sea,currentEditionAssetIndex:assets},pack,review));
  const work = structuredClone(sea.currentWorkLedger);
  const claims = work.items.filter(x=>x.evidenceVersion==='0.10.20');
  claims[1].assetIds = claims[0].assetIds;
  assert.throws(()=>measureSea({...sea,currentWorkLedger:work},pack,review));
});

test('Le HUD exige des écrans distincts, des décomptes réconciliés et la bonne feuille de style',()=>{
  for (const change of [
    x=>x.rows.pop(), x=>{x.rows[0]=x.rows[1];}, x=>{x.rows[0].before++;},
    x=>{x.rows[0].after++;}, x=>{x.total--;}, x=>{x.sha256='f'.repeat(64);}
  ]) {
    const hud=structuredClone(review.hud);
    change(hud);
    assert.throws(()=>measureHud(hud));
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
  const fake={...data,humanCoverage:{...data.humanCoverage,scope:'<untrusted>'}};
  assert.ok(!dashboard(fake).includes('<untrusted>'));
});
