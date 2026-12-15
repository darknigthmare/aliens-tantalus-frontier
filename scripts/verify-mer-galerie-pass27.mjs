/* Controlled timers and a small DOM double cover changes of sequence. The
 * separate browser receipt measures actual projected positions and decoding. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { setImmediate as settle } from 'node:timers/promises';
import vm from 'node:vm';
import { readReviewedBytes } from './completion-pass20.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const receipt = n => JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_' + n + '.json'));
// The 0.10.23 reader and its asset pack are bound to the PASS27 receipt.
const published = receipt(23).galleryCreatures.files;
const source = name => readReviewedBytes('dlc/sea-of-sorrows-visual/' + name, published[name]).toString('utf8');
const pack = {};
vm.runInNewContext(source('src/art-pack.js'), pack);
const {assets} = pack.SoSArtPack;
const sequences = {};
for (const kind of ['adult', 'facehugger', 'queen']) {
  const base = 'creatures/' + kind;
  const ready = base + (kind === 'queen' ? '-step-1' : '-ready');
  if (kind !== 'queen') sequences[kind + '/move'] = [base, base+'-step-1', base, base+'-step-2'];
  sequences[kind + '/reach'] = kind === 'queen'
    ? [base, ready, base+'-step-2', base+'-reach', base+'-step-2', ready, base]
    : [base, ready, base+'-reach', ready, base];
  sequences[kind + '/fold'] = [base, ready, base+'-fold', base];
  sequences[kind + '/fall'] = [base, base+'-fold', 'corpses/' + kind];
}
const frames = [...new Set(Object.values(sequences).flat())];

class Element {
  style = {setProperty(name, value) { this[name] = value; }};
  attrs = {};
  children = [];
  dataset = {};
  listeners = {};
  value = '';
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(key, value) { this.attrs[key] = value; }
  removeAttribute(key) {
    if (key === 'style') this.style = new Element().style;
    else delete this[key];
  }
  addEventListener(key, fn) { this.listeners[key] = fn; }
  click() { if (!this.disabled) this.listeners.click({target:this}); }
  focus() { this.focused = true; }
  showModal() { this.open = true; }
  close() { this.open = false; this.listeners.close(); }
}
function boot(data = assets) {
  const ids = [...source('galerie.html').matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  const ui = Object.fromEntries(ids.map(key => [key, new Element()]));
  const timers = new Set(), motion = new Element();
  class Image {
    decode() {
      const [,group,name] = this.src.split('/'), frame = data[group][name.slice(0,-4)];
      this.naturalWidth = frame.width;
      this.naturalHeight = frame.height;
      return Promise.resolve();
    }
  }
  vm.runInNewContext(source('src/gallery.js'), {
    SoSArtPack:{assets:data}, Image, matchMedia:() => motion, addEventListener() {},
    document:{getElementById:key => ui[key], createElement:() => new Element(),
      querySelectorAll:() => [], addEventListener() {}},
    setInterval(fn, delay) {
      assert.ok(delay > 0 && !timers.size);
      timers.add(fn);
      return fn;
    },
    clearInterval:fn => timers.delete(fn),
  });
  const open = key => ui.grid.children.find(card => card.dataset.asset === key).children[0].click();
  const choose = key => { ui.sequence.value = key; ui.sequence.listeners.change(); };
  return {...ui, timers, motion, open, choose, tick:() => timers.values().next().value()};
}
function selected(d, key) {
  const url = 'sprites/' + key + '.png';
  assert.equal(d['detail-image'].src, url);
  assert.equal(d['detail-download'].href, url);
  assert.equal(d['detail-download'].download, key.replace('/', '-') + '.png');
}

test('Les vingt dessins gardent leur PNG et proposent les seules séquences de leur morphologie', () => {
  const d = boot();
  assert.equal(d.grid.children.length, 287);
  assert.equal(frames.length, 20);
  for (const key of frames) {
    d.open(key);
    selected(d, key);
    const kind = key.split('/')[1].split('-')[0];
    assert.deepEqual(d.sequence.children.map(o => o.value), Object.keys(sequences).filter(id => id.startsWith(kind+'/')));
    assert.ok(sequences[d.sequence.value].includes(key));
    assert.ok(!d.motions.hidden && d.reference.hidden);
    d.compare.click();
    assert.equal(d.reference.src, 'sprites/creatures/' + kind + '.png');
    assert.equal(d.compare.attrs['aria-pressed'], 'true');
    d.close.click();
    assert.ok(d.motions.hidden && d.reference.hidden);
    assert.equal(d.reference.src, undefined);
  }
  d.open('effects/foam');
  assert.ok(d.motions.hidden && !d.player.hidden);
  assert.equal(d['detail-image'].style.width, undefined);
});

test('Les appuis bouclent, la préparation et le repli reviennent au repos, la chute finit au sol', async () => {
  const d = boot();
  for (const [id, drawings] of Object.entries(sequences)) {
    d.open(drawings[0]);
    d.choose(id);
    await settle();
    assert.equal(d.states.children.length, drawings.length);
    assert.equal(d.timers.size, 0);
    d.play.click();
    for (const [i, key] of drawings.entries()) {
      if (i) d.tick();
      selected(d, key);
      assert.equal(d.position.textContent, (i+1) + ' / ' + drawings.length);
    }
    if (id.endsWith('/move')) {
      d.tick();
      selected(d, drawings[0]);
    } else {
      assert.equal(d.timers.size, 0);
      assert.equal(d.play.textContent, 'Rejouer');
      d.next.click();
      selected(d, drawings.at(-1));
      d.play.click();
      selected(d, drawings[0]);
    }
    d.close.click();
    assert.equal(d.timers.size, 0);
  }
});

test('Le choix de séquence suspend la lecture et préserve la comparaison et le contrôle manuel', async () => {
  const d = boot();
  d.open('creatures/queen-reach');
  await settle();
  d.compare.click();
  d.play.click();
  assert.equal(d.timers.size, 1);
  d.choose('queen/fall');
  await settle();
  assert.ok(!d.timers.size && !d.reference.hidden);
  d.motion.matches = true;
  d.motion.listeners.change();
  assert.equal(d.play.disabled, true);
  d.detail.listeners.keydown({target:d.sequence,key:'ArrowRight',preventDefault:() => assert.fail('select')});
  selected(d,'creatures/queen');
  d.next.click();
  selected(d,'creatures/queen-fold');
  d.next.click();
  selected(d,'corpses/queen');
});

test('Une pose absente ou sans placement valide écarte les seules séquences concernées', () => {
  for (const change of [{src:'../other.png'}, {pivot:[12,NaN]}, {crop:[0,0,0,1]}, {worldHeight:0}]) {
    const entry = {...assets.creatures['adult-fold'], ...change};
    const d = boot({...assets, creatures:{...assets.creatures, 'adult-fold':entry}});
    d.open('creatures/adult');
    assert.deepEqual(d.sequence.children.map(o => o.value), ['adult/move','adult/reach']);
    d.close.click();
    d.open('corpses/adult');
    assert.ok(d.motions.hidden && d.player.hidden);
    selected(d,'corpses/adult');
  }
});

test('Chromium vérifie chaque pose et son repère sur quatre formats, au clavier et au toucher', () => {
  const {galleryCreatures: result} = receipt(23);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.coverage, {before:0, after:11, total:11});
  assert.equal(result.frames, frames.length);
  assert.deepEqual(result.sequences, sequences);
  assert.deepEqual(result.baseline, {commit:'f00403fbb2a1fa42fbca68bd60bc02da033062d9',
    cards:9, playable:0, files:receipt(22).galleryPlayer.files});
  for (const name of ['src/gallery.js','galerie.html','src/art-pack.js']) {
    assert.equal(result.files[name], createHash('sha256').update(source(name)).digest('hex'));
  }
  assert.deepEqual(result.views.map(v=>[v.width,v.height,v.touch,v.reduced]),
    [[1366,768,false,false],[390,844,true,true],[320,568,true,true],[844,390,true,true]]);
  for (const view of result.views) {
    assert.deepEqual(view.played, Object.keys(sequences));
    assert.deepEqual(view.frames, frames);
    assert.equal(view.steps, 46);
    assert.ok(view.maxRegistrationErrorPx >= 0 && view.maxRegistrationErrorPx < .25);
  }
  assert.deepEqual(Object.keys(result.captures).sort(), ['appui-1366.png','chute-844.png','preparation-390.png','repli-320.png']);
  assert.equal(new Set(Object.values(result.captures)).size, 4);
  for (const hash of Object.values(result.captures)) assert.match(hash,/^[a-f0-9]{64}$/);
});
