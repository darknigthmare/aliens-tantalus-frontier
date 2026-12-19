/* Deterministic DOM and timer doubles exercise selection, errors and cleanup.
 * The saved Chromium run independently checks PNG decoding and actual timing. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setImmediate as settle } from 'node:timers/promises';
import vm from 'node:vm';
import { readReviewedBytes } from './completion-pass20.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const validation = version => JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_' + version + '.json'));
// Keep the exact 0.10.22 edition tied to its original Chromium receipt.
const {galleryPlayer} = validation(22);
const source = file => readReviewedBytes('dlc/sea-of-sorrows-visual/' + file, galleryPlayer.files[file]).toString('utf8');
const context = {};
vm.runInNewContext(source('src/art-pack.js'), context);
const {assets, spriteCount} = context.SoSArtPack;
const series = [
  ['decor/excavator', 'decor/excavator-lower', 'decor/excavator-curl'],
  ['a', 'pass-a', 'b', 'pass-b'].map(key => 'characters/decker-walk-' + key),
  ['seated', 'rising', 'gown'].map(key => 'characters/decker-medical-' + key),
  ...['acid', 'flame', 'foam', 'impact', 'muzzle', 'spark'].map(key =>
    ['-rise', '', '-fade'].map(suffix => 'effects/' + key + suffix)),
  ...['rand', 'bronson', 'badejo', 'carlyle-physician', 'harriman', 'medic', 'rollins', 'adams',
    'elway', 'cho', 'cherbourg'].map(key => ['characters/' + key, 'characters/' + key + '-dialogue']),
  ...['silas', 'muller', 'dave', 'pritchett', 'manning'].map(key =>
    [1, 2].map(n => 'characters/' + key + '-archive-' + n)),
];
const rack = ['equipment/armory-rack-stocked', 'equipment/armory-rack'];

class Element {
  children = [];
  dataset = {};
  attrs = {};
  listeners = {};
  value = '';
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(key, value) { this.attrs[key] = value; }
  removeAttribute(key) { delete this[key]; }
  addEventListener(key, callback) { this.listeners[key] = callback; }
  click() { if (!this.disabled) this.listeners.click({target: this}); }
  showModal() { this.open = true; }
  close() { this.open = false; this.listeners.close(); }
  focus() { this.focused = true; }
}
function boot(pack = assets, decode = () => Promise.resolve()) {
  const ids = [...source('galerie.html').matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  const d = Object.fromEntries(ids.map(id => [id, new Element()]));
  const document = Object.assign(new Element(), {
    getElementById: id => d[id], createElement: () => new Element(), querySelectorAll: () => [],
  });
  const motion = new Element(), timers = new Map();
  let next = 0;
  class Image {
    decode() {
      const [, group, name] = this.src.split('/');
      const png = pack[group][name.slice(0, -4)];
      this.naturalWidth = png.width;
      this.naturalHeight = png.height;
      return decode(this.src);
    }
  }
  vm.runInNewContext(source('src/gallery.js'), {
    document, Image, SoSArtPack: {assets: pack}, matchMedia: () => motion, addEventListener() {},
    setInterval(callback, delay) {
      assert.ok(delay >= 150 && timers.size === 0);
      timers.set(++next, callback);
      return next;
    },
    clearInterval: id => timers.delete(id),
  });
  const open = key => d.grid.children.find(card => card.dataset.asset === key).children[0].click();
  return {...d, document, motion, timers, open};
}

function verify(d, key) {
  const url = 'sprites/' + key + '.png';
  assert.equal(d['detail-image'].src, url);
  assert.equal(d['detail-image'].alt, d['detail-title'].textContent);
  assert.equal(d['detail-download'].href, url);
  assert.equal(d['detail-download'].download, key.replace('/', '-') + '.png');
}

test('Chaque fiche ouvre son PNG et seules les séries complètes proposent la lecture', async () => {
  const d = boot();
  assert.equal(d.grid.children.length, spriteCount);
  assert.equal(spriteCount, 276);
  assert.equal(new Set(series.flat()).size, 60);
  for (const card of d.grid.children) {
    const key = card.dataset.asset;
    const family = series.find(keys => keys.includes(key));
    const sequence = family || (rack.includes(key) ? rack : null);
    d.open(key);
    verify(d, key);
    assert.equal(d.player.hidden, !family, key);
    assert.equal(d.states.hidden, !sequence, key);
    assert.equal(d.states.children.length, sequence?.length || 0);
    if (sequence) {
      await settle();
      assert.equal(d.timers.size, 0);
      for (const [i, member] of sequence.entries()) {
        d.states.children[i].click();
        verify(d, member);
        assert.deepEqual(d.states.children.map(b => b.attrs['aria-pressed']), sequence.map(k => String(k === member)));
      }
    }
    d.close.click();
    assert.ok(card.children[0].focused && !d.detail.open);
    assert.equal(d['detail-image'].src, undefined);
  }
  d.filters.children.find(b => b.dataset.category === 'series').click();
  const shown = () => d.grid.children.filter(c => !c.hidden).map(c => c.dataset.asset).sort();
  assert.deepEqual(shown(), series.flat().sort());
  d.search.value = 'godet replie';
  d.search.listeners.input();
  assert.deepEqual(shown(), ['decor/excavator-curl']);
});

test('Lecture suspendue par choix manuel, onglet masqué, mouvement réduit ou fermeture', async () => {
  const d = boot();
  d.open('decor/excavator-lower');
  await settle();
  d.play.click();
  const tick = () => d.timers.values().next().value();
  tick();
  verify(d, 'decor/excavator-curl');
  tick();
  verify(d, 'decor/excavator');
  d.states.children[1].click();
  verify(d, 'decor/excavator-lower');
  assert.equal(d.timers.size, 0);
  d.play.click();
  d.document.hidden = true;
  d.document.listeners.visibilitychange();
  assert.equal(d.timers.size, 0);
  d.document.hidden = false;
  d.play.click();
  assert.equal(d.timers.size, 1);
  d.motion.matches = true;
  d.motion.listeners.change();
  assert.ok(d.play.disabled && d.timers.size === 0);
  d.next.click();
  verify(d, 'decor/excavator-curl');
  d.motion.matches = false;
  d.motion.listeners.change();
  assert.ok(!d.play.disabled && d.timers.size === 0);
  d.play.click();
  d.close.click();
  assert.ok(d.player.hidden && d.timers.size === 0);
});

test('Une série tronquée, un échec ou un décodage tardif ne démarrent aucune animation', async () => {
  const broken = boot({decor: {...assets.decor, 'excavator-curl': {src:'../bad.png'}}});
  broken.open('decor/excavator');
  assert.ok(broken.player.hidden && broken.states.hidden);
  const pending = Promise.withResolvers();
  const d = boot(assets, src => src.includes('excavator') ? pending.promise : Promise.resolve());
  d.open('decor/excavator');
  assert.ok(d.play.disabled);
  d.close.click();
  d.open('effects/foam');
  await settle();
  d.play.click();
  pending.reject(new Error('Missing PNG'));
  await settle();
  assert.ok(!d.play.disabled && d.timers.size === 1);
  verify(d, 'effects/foam');
  d.close.click();
  d.open('decor/excavator');
  await settle();
  assert.ok(d.play.disabled && d.timers.size === 0);
  d.previous.click();
  verify(d, 'decor/excavator-curl');
});

test('Chromium parcourt les 25 boucles et les 60 images dans chacun des quatre formats', () => {
  const {galleryPlayer: result} = validation(22);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.coverage, {before:0, after:25, total:25});
  assert.equal(result.frames, 60);
  assert.deepEqual(result.baseline, {
    commit:'0d37f37fe72997dc2fb9bad21cce218146956715', files:validation(21).gallery.files, playable:0, manual:6,
  });
  for (const file of Object.keys(result.baseline.files)) {
    assert.equal(result.files[file], createHash('sha256').update(source(file)).digest('hex'));
  }
  assert.deepEqual(result.views.map(v => [v.width, v.height, v.touch, v.reduced]), [
    [1366, 768, false, false], [390, 844, true, true], [320, 568, true, true], [844, 390, true, true],
  ]);
  for (const view of result.views) {
    assert.deepEqual(view.played, series.map(family => family[0]));
    assert.deepEqual(view.frames, series.flat());
  }
  assert.deepEqual(Object.keys(result.captures).sort(),
    ['dialogue-390.png', 'excavator-1366.png', 'foam-844.png', 'walk-320.png']);
  assert.equal(new Set(Object.values(result.captures)).size, 4);
  for (const hash of Object.values(result.captures)) assert.match(hash, /^[a-f0-9]{64}$/);
});
