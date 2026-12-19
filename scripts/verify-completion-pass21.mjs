import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { campaignDetails, completion } from './completion-pass21.mjs';
import { dashboard } from './completion-pass19.mjs';
import { EARTH_GUIDES_V21 } from '../modules/alien-earth/v12/src/alien-earth-guides-pass21.js';

const read = path => JSON.parse(readFileSync(new URL('../docs/development/'+path,import.meta.url),'utf8'));
const previous = read('BIBLES_CONTINUATION_PASS20_20261214.json');
const earth = read('alien-earth-v12/PASS21_20261214.json');
const inventory = read('alien-earth-v12/inventory.json');
const result = completion();

test('Le périmètre des 29 lignes reste stable. La campagne est un détail du terrain.',()=>{
  assert.equal(result.rows.length,29);
  assert.equal(result.previous,previous.completion.current);
  assert.equal(result.summary.previouslyComplete,previous.completion.summary.complete);
  for (const [i,r] of result.rows.entries()) {
    const old=previous.completion.rows[i];
    assert.deepEqual([r.label,r.domain,r.unit,r.before,r.total],[old.label,old.domain,old.unit,old.after,old.total]);
    assert.equal(r.after+r.open+r.partial,r.total);
    assert.equal(r.remaining,r.open+r.partial);
  }
  assert.equal(result.summary.progressed,3);
  assert.equal(result.summary.pending,8);
  assert.equal(result.summary.complete,21);
  assert.deepEqual(result.summary.reached,[]);
  assert.ok(!('globalPercent' in result));
  assert.equal(result.history.records,4350);
});

test('Les vingt interventions correspondent aux salles, aux objectifs et aux cycles réellement affectés',()=>{
  const select = rows => rows.map(({role,room,archive,task,mode,sheet})=>[role,room,archive,task,mode,sheet]).sort();
  assert.deepEqual(select(earth.guides),select(EARTH_GUIDES_V21));
  assert.deepEqual(select(earth.guides),select(inventory.pass21_20261214.campaignGuides));
  assert.equal(earth.guides.length,20);
  assert.equal(new Set(earth.guides.map(g=>g.room)).size,20);
  assert.deepEqual(result.campaignDetails,{physical:25,walk:22,companion:18,player:1,transmission:1});
  const c=result.campaignCoverage;
  assert.deepEqual([c.before,c.after,c.remaining,c.percent],[6,26,0,100]);
  assert.equal(c.after,result.campaignDetails.physical+result.campaignDetails.transmission);
});

test('Un portrait, un doublon, une salle fictive et une transmission présentée comme un corps sont refusés',()=>{
  const check = corrupt => {
    const clone=structuredClone(earth);
    corrupt(clone);
    assert.throws(()=>campaignDetails(clone,inventory,previous));
  };
  check(r=>r.guides.push(r.guides[0]));
  check(r=>r.guides.pop());
  check(r=>r.guides[0].sheet='kirsh-signal');
  check(r=>r.guides[0].room='R00');
  check(r=>r.guides[0].task='AE-31');
  check(r=>r.guides.find(g=>g.role==='morrow').mode='companion');
  check(r=>r.guides.find(g=>g.role==='yutani').mode='companion');
  check(r=>r.campaignPhysicalOutfits++);
  check(r=>r.before.campaignFieldOutfits++);
});

test('Les sept travaux clos de la Mer se répartissent entre cinq visuels et deux animations',()=>{
  const [all,...groups]=result.rows.filter(r=>r.domain==='La Mer des Chagrins');
  for(const key of ['total','before','after','partial','open','delta','remaining'])
    assert.equal(all[key],groups.reduce((n,item)=>n+item[key],0));
  assert.deepEqual([all.before,all.after,all.partial,all.open],[513,520,14,42]);
  const closed=result.seaTransitions.filter(r=>r.after==='resolved-for-declared-scope');
  assert.equal(closed.length,7);
  assert.equal(closed.filter(r=>r.domain==='Visuels').length,5);
  assert.equal(closed.filter(r=>r.domain==='Animation').length,2);
  assert.equal(new Set(result.seaTransitions.map(r=>r.id)).size,result.seaTransitions.length);
});

test('Le raccourci par avancement trie les huit soldes et échappe les intitulés',()=>{
  const html=dashboard(result);
  assert.equal((html.match(/data-domain=/g)||[]).length,29);
  assert.equal((html.match(/data-scope=/g)||[]).length,8);
  const sorted=result.rows.filter(r=>r.remaining).toSorted((a,b)=>b.percent-a.percent);
  assert.deepEqual([...html.matchAll(/data-label="([^"]+)"/g)].map(m=>m[1]),sorted.map(r=>r.label));
  const unsafe=structuredClone(result);
  unsafe.rows.find(r=>r.remaining).label='<tag>"#';
  assert.ok(!dashboard(unsafe).includes('<tag>'));
});
