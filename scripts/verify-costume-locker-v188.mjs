import test from 'node:test';
import assert from 'node:assert/strict';
import { COSTUMES } from '../src/content.js';
import { FRANCHISE_COSTUMES_V119 } from '../src/franchise-costumes-v119.js';
import { renderCostumeArchiveCardV119 } from '../src/costume-ui-v119.js';
import { COSTUME_LOCKER_PAIRS_V188, COSTUME_LOCKER_TEXT_V188 as T, CostumePortraitsV188, costumeCombinationNameV188, costumeFactionLabelV188 } from '../src/costume-locker-v188.js';

const NOTES = /DÉDIÉ|MODULAIRE|ATLAS|Référence|CONSULTER|https?:|préliminaire|>uscm<|>civilian</;
test('a player card shows the outfit and its commands, never how its picture was made', () => {
  let portraits = 0;
  for (const entry of FRANCHISE_COSTUMES_V119) {
    const html = renderCostumeArchiveCardV119(entry, { COSTUMES, player: true });
    assert.doesNotMatch(html, NOTES, entry.id);
    portraits += /data-costume-portrait/.test(html);
    if (entry.outfitId) { assert.match(html, /data-costume-portrait/, entry.id); assert.match(html, /PERSONNALISER LES PIÈCES/, entry.id); }
    assert.match(renderCostumeArchiveCardV119(entry, { COSTUMES }), /DÉDIÉ|MODULAIRE|VISUEL ABSENT/, `${entry.id}: the developer view keeps its notes`);
  }
  assert.equal(portraits, 26);
  const locked = renderCostumeArchiveCardV119(FRANCHISE_COSTUMES_V119[1], { COSTUMES, player: true, locked: true });
  assert.match(locked, /data-costume-id="[^"]+" disabled/);
});
test('every combination and faction reads in French, with an English pair', () => {
  const pairs = new Map(COSTUME_LOCKER_PAIRS_V188);
  for (const costume of COSTUMES) {
    const [part, palette, number] = costumeCombinationNameV188(costume).split(' · ');
    assert.ok(pairs.has(part) && pairs.has(palette) && Number(number) > 0, costume.name);
  }
  for (const text of Object.values(T)) assert.ok(pairs.get(text), text);
  assert.equal(costumeFactionLabelV188('uscm'), 'Marines coloniaux');
  assert.equal(costumeFactionLabelV188('Seegson'), 'Seegson');
});
test('portraits are drawn one at a time, kept, and their images released', async () => {
  const canvas = id => ({ dataset: { costumePortrait: id }, width: 4, height: 3, isConnected: true, drawn: 0,
    getContext() { return { drawImage: () => { this.drawn++; } }; }, ownerDocument: { createElement: () => ({}) } });
  let live = 0, most = 0, made = 0, observer;
  class Observer { constructor(run) { this.run = run; observer = this; } observe() {} unobserve() {} disconnect() {} }
  const portraits = new CostumePortraitsV188({ resolveSlots: id => id !== 'unknown' && {}, Observer,
    createPreview() { made++; most = Math.max(most, ++live); return { ready: Promise.resolve(true), dispose() { live--; } }; } });
  const list = ['a', 'unknown', 'b'].map(canvas), root = { querySelectorAll: () => list };
  portraits.mount(root); observer.run(list.map(target => ({ target, isIntersecting: true })));
  await new Promise(done => setTimeout(done));
  assert.deepEqual([made, most, live], [2, 1, 0]); assert.deepEqual(list.map(entry => entry.drawn), [1, 0, 1]);
  const again = [canvas('a')]; portraits.mount({ querySelectorAll: () => again });
  assert.equal(again[0].drawn, 1); assert.equal(made, 2, 'a kept portrait is not drawn twice');
  portraits.destroy();
});
