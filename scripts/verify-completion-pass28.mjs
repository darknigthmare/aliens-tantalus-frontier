import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dashboard, playChecks } from './completion-pass19.mjs';
import { lines } from './completion-pass20.mjs';
import { completion, gallery, decker, feedback, measureSea } from './completion-pass28.mjs';

const read = p => JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const root = 'docs/mer-des-chagrins-20261126/';
const review = read(root+'VALIDATION_0_10_24.json');
const sea = read(root+'BIBLE_COMPLETION_20261126.json');
const pack = read('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json');
const prior = read('docs/development/BIBLES_CONTINUATION_PASS27_20261215.json').completion;
const data = completion();

test('Une animation de la Mer progresse sur les 29 indicateurs historiques',()=>{
  assert.deepEqual(data.summary,{previouslyComplete:21,complete:21,reached:[],progressed:2,pending:8});
  assert.equal(data.rows.length,29);
  assert.equal(data.seaTransitions.length,1);
  assert.equal(data.inventory.seaSprites,296);
  for (const [i,row] of data.rows.entries()) {
    const old = prior.rows[i];
    assert.deepEqual([row.domain,row.label,row.before,row.unit,row.total],
      [old.domain,old.label,old.after,old.unit,old.total]);
    assert.equal(row.open+row.partial+row.after,row.total);
  }
  assert.deepEqual(data.rows.filter(r=>r.delta).map(r=>[r.label,r.before,r.after,r.total]),[
    ['Ensemble du registre',541,542,576],['Animation',42,43,50]
  ]);
  const all = data.rows.find(r=>r.label==='Ensemble du registre');
  assert.deepEqual([all.partial,all.open],[9,25]);
  assert.equal(data.historySeries.length,10);
  assert.deepEqual(data.historySeries.slice(0,-1),prior.historySeries);
  assert.deepEqual(data.historySeries.at(-1).counts,data.rows.map(r=>r.after));
  assert.ok(!('globalPercent' in data));
});

test('Les sous-ensembles complétés restent distincts des 29 indicateurs',()=>{
  const details = playChecks(data);
  assert.deepEqual(details.map(x=>[x.before,x.after,x.total]),[[0,10,10],[0,3,3],[0,4,4]]);
  for (const item of details) {
    assert.equal(item.percent,100);
    assert.ok(lines(data).includes(item.label));
    assert.ok(dashboard(data).includes(item.scope));
  }
  assert.equal((dashboard(data).match(/class="trend"/g)||[]).length,29);
  assert.equal((dashboard(data).match(/data-domain=/g)||[]).length,29);
});

test('Les observations et les images de la galerie doivent toutes être présentes',()=>{
  for (const mutate of [
    r=>r.views.pop(), r=>r.views[1].played.pop(), r=>{r.views[2].frames[2]=r.views[2].frames[0];},
    r=>{r.views[1]=r.views[0];}, r=>{r.coverage.before++;}, r=>r.errors.push('erreur')
  ]) {
    const copy = structuredClone(review.galleryActions);
    mutate(copy);
    assert.throws(()=>gallery(copy,pack));
  }
  const edited = structuredClone(pack);
  edited.assets.find(r=>r.id==='organic/egg-open').sha256='f'.repeat(64);
  assert.throws(()=>measureSea(sea,edited,review,prior));
});

test('Les gestes et les légendes ne peuvent pas ajouter une seconde clôture',()=>{
  for (const mutate of [
    r=>r.cases.pop(), r=>{r.cases[2]=r.cases[0];}, r=>{r.cases[0].sameState=false;},
    r=>{r.cases[3].after.shift();}, r=>{r.cases[0].directions[1].shift();}, r=>{r.coverage.after--;}
  ]) {
    const copy = structuredClone(review.deckerActions);
    mutate(copy);
    assert.throws(()=>decker(copy,review.galleryActions.sequences));
  }
  for (const mutate of [
    r=>r.cases.pop(), r=>{r.checks.noReplay=false;}, r=>{r.cases[2].sha256=r.cases[0].sha256;},
    r=>{r.cases[0].caption=' ';}, r=>{r.echo.rms=0;}, r=>{r.coverage.after--;}
  ]) {
    const copy = structuredClone(review.broodFeedback);
    mutate(copy);
    assert.throws(()=>feedback(copy));
  }
  for (const mutate of [
    r=>r.brood.views.pop(), r=>{r.brood.operationId='o01-01';},
    r=>{r.brood.views[0].frames[3].asset='organic/egg';}, r=>{r.brood.views[1].frames.at(-1).complete=false;},
    r=>{r.coverage.eggAnimation.after--;}, r=>{r.coverage.deckerActions.after--;}
  ]) {
    const copy=structuredClone(review);
    mutate(copy);
    assert.throws(()=>measureSea(sea,pack,copy,prior));
  }
});
