import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dashboard, playChecks } from './completion-pass19.mjs';
import { lines } from './completion-pass20.mjs';
import { completion, measureRiver, measurePreview, timeline } from './completion-pass25.mjs';

const read = path => JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
const source = 'docs/development/';
const base = 'dlc/fleuve-de-la-douleur/visual-v1/';
const bible = read(base+'bible/BIBLE_FLEUVE_DOULEUR.json');
const pack = read(base+'sprite-manifest.json');
const prior = read(source+'BIBLES_CONTINUATION_PASS24_20261214.json');
const review = read(source+'RIVER_PROPS_PASS25_20261215.json');
const preview = read(source+'PLAYER_ENSEMBLES_PASS25_20261215.json');
const variants = read(source+'PLAYER_ENSEMBLES_PASS20_20261214.json').history.open;
const data = completion();

test('Les trois clôtures du Fleuve avancent une seule ligne sur 29',()=>{
  assert.equal(data.previous,prior.completion.current);
  assert.equal(data.rows.length,29);
  assert.deepEqual(data.summary,{previouslyComplete:21,complete:21,reached:[],progressed:1,pending:8});
  for (const [i,r] of data.rows.entries()) {
    const old=prior.completion.rows[i];
    assert.deepEqual([r.domain,r.label,r.unit,r.before,r.total],[old.domain,old.label,old.unit,old.after,old.total]);
    assert.equal(r.after+r.open+r.partial,r.total);
    if (r.delta) assert.deepEqual([r.label,r.before,r.after,r.total,r.remaining],['Fiches avec PNG dédié',268,271,279,8]);
  }
  assert.equal(new Set(data.riverTransitions.map(row=>row.identifier)).size,3);
  assert.equal(data.riverTransitions.reduce((n,row)=>n+row.placements,0),6);
  assert.equal(data.inventory.riverSprites,193);
  assert.deepEqual(data.seaTransitions,[]);
  assert.equal(data.history.records,4350);
  assert.ok(!('globalPercent' in data));
  assert.equal(data.rows.find(row=>row.domain==='Tenues').remaining,4);
  assert.deepEqual(playChecks(data).map(r=>[r.before,r.after,r.total,r.percent]),[[109,112,112,100],[0,6,6,100],[0,50,50,100]]);
  for (const key of Object.keys(prior.completion).filter(k=>k.endsWith('Coverage'))) {
    assert.equal(data[key].delta,0);
    assert.equal(data[key].after,prior.completion[key].after);
  }
});

test('Une autre image, un contexte seul ou un doublon ne valide pas le mobilier',()=>{
  for (const mutate of [
    r=>{r.assets[0].sha256='0'.repeat(64);},
    r=>{r.assets[0].file='autre.png';},
    r=>{r.assets=[]; r.productionAssets=[{relation:'context'}];},
    r=>{r.placement.instances[0].room='inconnue';}
  ]) {
    const copy=structuredClone(bible);
    mutate(copy.records.find(r=>r.id===data.riverTransitions[0].identifier));
    assert.throws(()=>measureRiver(copy,pack,prior,review));
  }
  for (const mutate of [
    r=>r.placements.pop(), r=>{r.placements[0]=r.placements[1];}, r=>{r.placements[0].assetId='inconnu';},
    r=>{r.coverage.after--;}, r=>{r.placements[2].after=false;}, r=>r.errors.push('test')
  ]) {
    const copy=structuredClone(review);
    mutate(copy);
    assert.throws(()=>measureRiver(bible,pack,prior,copy));
  }
});

test('Le déplacement du curseur exige chaque variante dans les deux directions',()=>{
  for (const mutate of [p=>p.rows.pop(),p=>{p.rows[0]=p.rows[1];},p=>{p.rows[0].archiveId='inconnue';},
    p=>{p.rows[0].facing=0;},p=>{p.rows[0].before='false';},p=>{p.rows[0].after=false;},p=>{p.coverage.total++;}]) {
    const copy=structuredClone(preview);
    mutate(copy);
    assert.throws(()=>measurePreview(variants,copy));
  }
});

test('Les 203 points de comparaison sont alignés par domaine et intitulé',()=>{
  const older = Array.from({length:6},(_,i)=>read(source+'BIBLES_CONTINUATION_PASS'+(19+i)+'_20261214.json').completion);
  const editions = [...older,{...data}];
  for (const edition of editions) edition.rows=[...edition.rows].reverse();
  const rows=prior.completion.rows;
  assert.deepEqual(timeline(editions,rows),data.historySeries);
  assert.equal(data.historySeries.flatMap(s=>s.counts).length,203);
  assert.throws(()=>timeline(editions.slice(1),rows));
  editions[0].rows[0]={...editions[0].rows[0],total:0};
  assert.throws(()=>timeline(editions,rows));
});

test('Les filtres de production et les sept relevés restent distincts',()=>{
  const html=dashboard(data), text=lines(data);
  assert.equal((html.match(/data-domain=/g)||[]).length,29);
  assert.equal((html.match(/data-scope=/g)||[]).length,8);
  assert.equal((html.match(/class="trend"/g)||[]).length,29);
  for (const c of playChecks(data)) assert.ok(text.includes(c.label) && html.includes(c.scope));
  const series=structuredClone(data.historySeries);
  series[0].current='<untrusted>';
  assert.ok(!dashboard({...data,historySeries:series}).includes('<untrusted>'));
});
