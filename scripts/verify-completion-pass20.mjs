import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { compareRows, completion, earthDeployment, lines } from './completion-pass20.mjs';
import { EARTH_RELAYS_V20 } from '../modules/alien-earth/v12/src/alien-earth-relays-pass20.js';
import { dashboard } from './completion-pass19.mjs';

const read = path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const baseline=read('docs/development/BIBLES_CONTINUATION_PASS19_20261214.json').completion;

test('Un bilan interdit les cibles réduites, unités changées, ajouts, omissions et doublons',()=>{
  const rows=baseline.rows;
  for(const patch of [{total:rows[0].total-1},{label:'Nouvelle'},{unit:'images'}]) {
    assert.throws(()=>compareRows(rows,[{...rows[0],...patch}, ...rows.slice(1)]));
  }
  assert.throws(()=>compareRows(rows, rows.slice(1)));
  assert.throws(()=>compareRows(rows, [...rows,rows[0]]));
  assert.throws(()=>compareRows(rows, [rows[1],...rows.slice(1)]));
  assert.ok(compareRows(rows, rows.toReversed()).every(row=>row.delta===0));
});

test('Un portrait, une tenue en double ou une salle absente ne valent pas un cycle de terrain',()=>{
  const inventory=read('docs/development/alien-earth-v12/inventory.json');
  const record=read('docs/development/alien-earth-v12/PASS20_20261214.json');
  const d=earthDeployment(record,inventory);
  const assignments=rows=>rows.map(r=>[r.costume,r.room,r.sheets]).sort(([a],[b])=>a.localeCompare(b));
  assert.deepEqual(assignments(record.relays),assignments(EARTH_RELAYS_V20));
  assert.equal(d.total,26);
  assert.equal(d.animated,26);
  assert.equal(d.campaign,6);
  assert.equal(d.field,26);
  for(const patch of [
    {costume:record.relays[1].costume}, {costume:'absent'}, {room:'R000'},
    {sheets:[]}, {sheets:record.relays[1].sheets}, {sheets:['kirsh-signal']}, {sheets:['aucune']}
  ]) {
    const copy=structuredClone(record);
    Object.assign(copy.relays[0],patch);
    assert.throws(()=>earthDeployment(copy,inventory));
  }
});

test('Chaque compteur reprend exactement la valeur de fin de PASS19 et le même total',()=>{
  const report=completion();
  assert.equal(report.rows.length,29);
  for(const [i,r] of report.rows.entries()) {
    const old=baseline.rows[i];
    assert.deepEqual([r.domain,r.label,r.before,r.total],[old.domain,old.label,old.after,old.total]);
    assert.equal(r.partial+r.open+r.after,r.total);
    assert.equal(r.remaining,r.partial+r.open);
    assert.ok(existsSync(new URL('../'+r.source,import.meta.url)));
  }
  assert.equal(report.summary.previouslyComplete,19);
  assert.equal(report.summary.complete+report.summary.pending,29);
  assert.ok(report.summary.reached.includes('Alien Earth / Animation sur le terrain'));
  assert.equal(report.summary.complete,report.summary.previouslyComplete+report.summary.reached.length);
  assert.equal(report.history.records,4350);
  assert.equal(report.trials.total,66);
  assert.equal(report.inventory.campaignScenes,56);
  assert.equal(report.inventory.newCampaignScenes,0);
  assert.ok(!('globalPercent' in report));
  assert.equal((dashboard(report).match(/data-domain=/g)||[]).length,29);
  assert.match(lines(report),/25\/26 → 26\/26/);
});

test('Mer, ventilation des soldes et clôtures sur le même registre de 576 travaux',()=>{
  const report=completion();
  const [all,...groups]=report.rows.filter(r=>r.domain==='La Mer des Chagrins');
  assert.equal(all.before,504);
  assert.equal(all.total,576);
  for(const key of ['total','before','after','partial','open','delta','remaining']) {
    assert.equal(all[key],groups.reduce((n,item)=>n+item[key],0));
  }
  const done='resolved-for-declared-scope';
  assert.equal(all.delta,report.seaTransitions.reduce((v,t)=>v+(t.after===done)-(t.before===done),0));
});
