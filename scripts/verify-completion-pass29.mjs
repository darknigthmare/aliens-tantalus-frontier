import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dashboard, playChecks } from './completion-pass19.mjs';
import { lines } from './completion-pass20.mjs';
import { completion, crossings, gallery, doors, measureSea } from './completion-pass29.mjs';

const read = p => JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const root = 'docs/mer-des-chagrins-20261126/';
const review = read(root+'VALIDATION_0_10_25.json');
const sea = read(root+'BIBLE_COMPLETION_20261126.json');
const pack = read('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json');
const prior = read('docs/development/BIBLES_CONTINUATION_PASS28_20261215.json').completion;
const data = completion();

test('Les 29 indicateurs restent comparables et la fiche des gestes reste partielle',()=>{
  assert.deepEqual(data.summary,{previouslyComplete:21,complete:21,reached:[],progressed:0,pending:8});
  assert.equal(data.rows.length,29);
  assert.deepEqual(data.seaTransitions,[]);
  assert.equal(data.inventory.seaSprites,299);
  for (const [i,row] of data.rows.entries()) {
    const old = prior.rows[i];
    assert.deepEqual([row.domain,row.label,row.before,row.after,row.partial,row.unit,row.total],
      [old.domain,old.label,old.after,old.after,old.partial,old.unit,old.total]);
    assert.equal(row.open+row.partial+row.after,row.total);
  }
  assert.equal(data.historySeries.length,11);
  assert.deepEqual(data.historySeries.slice(0,-1),prior.historySeries);
  assert.deepEqual(data.historySeries.at(-1).counts,data.rows.map(r=>r.after));
  assert.ok(!('globalPercent' in data));
  assert.equal(sea.currentWorkLedger.items.find(i=>i.id==='MER-PERS-decker-W02').status,'partially-implemented');
});

test('Les essais sont séparés du registre dans les trois formats',()=>{
  const details = playChecks(data);
  assert.deepEqual(details.map(x=>[x.before,x.after,x.total]),[[0,24,24],[0,1,1],[0,113,113]]);
  for (const item of details) {
    assert.equal(item.percent,100);
    assert.ok(lines(data).includes(item.label));
    assert.ok(dashboard(data).includes(item.scope));
  }
  assert.equal((dashboard(data).match(/class="trend"/g)||[]).length,29);
  assert.equal((dashboard(data).match(/data-domain=/g)||[]).length,29);
});

function reject(fixture, measure, mutations) {
  for (const mutate of mutations) {
    const copy = structuredClone(fixture);
    mutate(copy);
    assert.throws(()=>measure(copy));
  }
}

test('Les deux sens de pas, les cinq étapes et les deux présentations sont requis',()=>{
  reject(review.cross, c=>crossings(c,review.galleryCross.sequences['decker/cross']), [
    r=>r.cases.pop(),r=>{r.cases[0]=r.cases[1];},r=>r.cases[0].frames.pop(),
    r=>{r.cases[0].frames[2].pose='decker';}, r=>{r.cases[1].frames[1].error=2;},
    r=>{r.coverage.after--;},r=>r.errors.push('rendu')
  ]);
});

test('Les images, les vitesses de lecture et les tracés doivent être observés',()=>{
  reject(review.galleryCross,r=>gallery(r,pack),[
    r=>r.views.pop(),r=>r.views[1].rates.pop(),r=>{r.views[2].frames[2]=r.views[2].frames[0];},
    r=>{r.views[1]=r.views[0];},r=>{r.sequences['decker/cross'].reverse();},r=>r.errors.push('erreur')
  ]);
  reject(review.doors,doors,[
    r=>r.modes.CLASSIC.doors.pop(),r=>{r.modes.HYBRID.doors[1]=r.modes.HYBRID.doors[0];},
    r=>{r.modes.HYBRID.doors[1].to='s00';},r=>{r.modes.CLASSIC.doors[0].points=-1;},
    r=>{r.views[0].unchanged=false;},r=>{r.views[0].mark=false;},r=>r.views.pop()
  ]);
});

test('Le bilan refuse une clôture ou un taux non justifié',()=>{
  const modified = structuredClone(sea);
  modified.currentWorkLedger.items.find(i=>i.id==='MER-PERS-decker-W02').status='resolved-for-declared-scope';
  assert.throws(()=>measureSea(modified,pack,review,prior),/Changement de statut/);
  reject(review,r=>measureSea(sea,pack,r,prior),[
    r=>{r.coverage.cross.after=23;}, r=>{r.coverage.doors.total=226;}, r=>{r.version='0.10.24';}
  ]);
});
