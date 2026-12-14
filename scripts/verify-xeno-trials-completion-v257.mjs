import test from 'node:test';
import assert from 'node:assert/strict';
import { completionV257, renderCompletionV257 } from './xeno-trials-completion-v257.mjs';

const data = completionV257();

test('V257 counts each fighter once and measures the delta against the V256 board', () => {
  assert.equal(data.modelCount, 202);
  assert.equal(data.breakdown.reduce((n,f)=>n+f.total,0), data.modelCount);
  assert.deepEqual(data.breakdown.map(f=>f.missing), [76,9,3,0,0,0]);
  assert.deepEqual(data.routes, { previous:90, total:114, chapters:456, newChapters:96,
    newStages:96, newOpponents:96, missing:88, coverage:56.4, previousCoverage:44.6 });
  assert.equal(data.cast.filter(c=>!c.previous && c.route).length, 24);
  assert.deepEqual(data.defense,{ receivers:12, eligiblePairs:206 });
  assert.equal(data.hud.bilingualNames, data.modelCount);
  assert.deepEqual(data.horde,{ protocols:97, waves:413, contacts:4009, peak:8, bosses:41 });
  assert.equal(data.horde.contacts-data.previousHorde.contacts, 80);
});

test('V257 separates stage profiles, paintings, animated FX cells and generated sound', () => {
  assert.deepEqual(data.stage, { total:132, profiled:132, additional:6, inRoutes:123 });
  assert.equal(data.arenas.reduce((n,a)=>n+a.chapters,0), data.routes.chapters);
  assert.equal(data.vfx.cells,96);
  assert.deepEqual([data.painted.models,data.painted.drawings,data.painted.sheets,data.painted.completeSet],[76,652,164,30]);
  assert.equal(data.cast.filter(c=>!c.drawings).length,126);
  const {themes,arrangements,styles,styled,accents,waveforms} = data.audio;
  assert.deepEqual([themes,arrangements,styles,styled,accents.length,waveforms],[7,132,17,202,16,31]);
});

test('V257 keeps the frozen requirements and safely renders the three searchable lists', () => {
  assert.equal(data.bible.revision,250);
  assert.deepEqual(data.bible.priorities.map(p=>p.total), [15,20,18,13]);
  assert.deepEqual(data.bible.priorities.map(p=>p.touched), [6,5,4,1]);
  assert.equal(data.bible.touched,16);
  assert.equal(data.bible.requirements.filter(r=>r.change).length,16);
  assert.equal(data.bible.requirements.find(r=>r.id==='XT-P3-DISCOVERY').change,null);
  const html = renderCompletionV257({ ...data, cast:[{...data.cast[0],label:'A<B & C'}] });
  assert.ok(html.includes('A&lt;B &amp; C'));
  assert.equal(html.match(/<details>/g).length,66);
  assert.equal(html.match(/<div data-catalog>/g).length,3);
  assert.doesNotMatch(html,/<script [^>]*src=/);
});
