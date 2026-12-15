/* Deterministic timer, DOM and Web Audio doubles. The separate browser
 * receipt checks the actual PNGs, audio nodes and measured CSS positions. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { setImmediate as settle } from 'node:timers/promises';
import vm from 'node:vm';
import { readReviewedBytes } from './completion-pass20.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const receipt = n => JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_' + n + '.json'));
// Run the PASS28 tests on the exact collection released in 0.10.24.
const published = receipt(24).galleryActions.files;
const source = name => readReviewedBytes('dlc/sea-of-sorrows-visual/' + name, published[name]).toString('utf8');
const pack = {};
vm.runInNewContext(source('src/art-pack.js'), pack);
const {assets} = pack.SoSArtPack;
const egg = 'organic/egg', decker = 'characters/decker';
const sequences = {
  'egg/open': [egg, egg+'-tense', egg+'-opening', egg+'-open'],
  'decker/run': ['a','pass-a','b','pass-b'].map(key => decker+'-run-'+key),
  'decker/interact': [decker, decker+'-interact-lift', decker+'-interact-reach', decker+'-interact-lift', decker],
};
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
  getAttribute(key) { return this.attrs[key]; }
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
function boot(data = assets, audio = true) {
  const ids = [...source('galerie.html').matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  const ui = Object.fromEntries(ids.map(key => [key, new Element()]));
  const timers = new Map(), motion = new Element(), playing = new Set(), events = [];
  class Image {
    decode() {
      const [,group,name] = this.src.split('/'), frame = data[group][name.slice(0,-4)];
      this.naturalWidth = frame.width;
      this.naturalHeight = frame.height;
      return Promise.resolve();
    }
  }
  class AudioContext {
    currentTime = 1;
    sampleRate = 48000;
    createBuffer() { return {copyToChannel(samples) { this.samples = samples; }}; }
    createBufferSource() {
      return {
        connect() {}, disconnect() {},
        start(t) { playing.add(this); events.push([t,this.buffer.samples.length]); },
        stop() { playing.delete(this); },
      };
    }
  }
  const context = {
    SoSArtPack:{assets:data}, Image, matchMedia:() => motion, addEventListener() {},
    document:{getElementById:key => ui[key], createElement:() => new Element(),
      querySelectorAll:() => [], addEventListener() {}},
    setTimeout(fn, delay) { assert.equal(timers.size, 0); timers.set(fn,delay); return fn; },
    clearTimeout:fn => timers.delete(fn),
  };
  if (audio) {
    context.AudioContext = AudioContext;
    vm.runInNewContext(source('src/brood-feedback.js'), context);
  }
  vm.runInNewContext(source('src/gallery.js'), context);
  const open = key => ui.grid.children.find(card => card.dataset.asset === key).children[0].click();
  const choose = key => { ui.sequence.value = key; ui.sequence.listeners.change(); };
  const tick = () => {
    const [[fn,delay]] = timers;
    timers.delete(fn);
    fn();
    return delay;
  };
  return {...ui, timers, motion, playing, events, open, choose, tick};
}
function selected(d, key) {
  const url = 'sprites/' + key + '.png';
  assert.equal(d['detail-image'].src, url);
  assert.equal(d['detail-download'].href, url);
  assert.equal(d['detail-download'].download, key.replace('/', '-') + '.png');
}

test('Les onze PNG conservent leur identité, le même dessin de repos et une commande de son réservée à l’œuf', () => {
  const d = boot();
  assert.equal(d.grid.children.length, 296);
  assert.equal(frames.length, 11);
  for (const key of frames) {
    const isEgg = key.startsWith('organic/');
    d.open(key);
    selected(d,key);
    assert.deepEqual(d.sequence.children.map(o => o.value),isEgg ? ['egg/open'] : ['decker/run','decker/interact']);
    assert.equal(d.listen.hidden,!isEgg);
    d.compare.click();
    assert.equal(d.reference.src, 'sprites/' + (isEgg ? egg : decker) + '.png');
    d.close.click();
    assert.ok(d.reference.hidden && d.listen.hidden && d.cue.hidden);
  }
  d.open('characters/decker-walk-a');
  assert.ok(d.motions.hidden && !d.player.hidden);
});

test('Le déroulé de deux secondes garde l’œuf ouvert et garde ses sons facultatifs', async () => {
  const d = boot();
  d.open(egg);
  await settle();
  assert.equal(d.events.length,0);
  d.listen.click();
  assert.deepEqual(d.events,[[1,20160]]);
  d.play.click();
  const expected = [500,750,750];
  for (const [i,key] of sequences['egg/open'].slice(1).entries()) {
    assert.equal(d.tick(),expected[i]);
    selected(d,key);
  }
  assert.deepEqual(d.events.slice(-5), [[1,20160],[1,31680],[1,25920],[1,34080],[1,21120]]);
  assert.equal(d.timers.size,0);
  assert.equal(d.play.textContent,'Rejouer');
  assert.equal(d.cue.textContent,'Souffle humide');
  d.next.click();
  selected(d,egg+'-open');
  d.listen.click();
  assert.equal(d.playing.size,0);
  d.play.click();
  selected(d,egg);
  assert.equal(d.playing.size,0);
  d.close.click();
  assert.equal(d.timers.size,0);
});

test('Les quatre appuis de la course bouclent en 400 ms et le geste finit au repos', async () => {
  const d = boot();
  d.open(decker+'-run-a');
  await settle();
  d.play.click();
  for (const id of sequences['decker/run'].slice(1).concat(decker+'-run-a')) {
    assert.equal(d.tick(),100);
    selected(d,id);
  }
  d.choose('decker/interact');
  await settle();
  assert.equal(d.timers.size,0);
  d.play.click();
  for (const key of sequences['decker/interact'].slice(1)) {
    d.tick();
    selected(d,key);
  }
  assert.equal(d.timers.size,0);
  assert.equal(d.play.textContent,'Rejouer');
});

test('La consultation manuelle reste disponible sans audio et la série incomplète est écartée', async () => {
  const d = boot({...assets,characters:{...assets.characters,'decker-run-a':{src:'../bad.png'}}},false);
  d.open('characters/decker-run-b');
  assert.ok(d.player.hidden && d.motions.hidden);
  d.close.click();
  d.open(egg);
  await settle();
  assert.ok(d.listen.disabled && !d.play.disabled);
  d.play.click();
  d.motion.matches = true;
  d.motion.listeners.change();
  assert.ok(d.play.disabled && !d.timers.size);
  d.next.click();
  selected(d,egg+'-tense');
});

test('Les parcours Chromium vérifient treize étapes et les cinq couches audio sur chaque format', () => {
  const {galleryActions: result} = receipt(24);
  assert.deepEqual(result.errors,[]);
  assert.deepEqual(result.coverage,{before:0,after:3,total:3});
  assert.equal(result.frames,frames.length);
  assert.deepEqual(result.sequences,sequences);
  assert.deepEqual(result.baseline,{commit:'e276bc6abd28a598b2f005a534ed986200bf7e91',
    cards:2,playable:0,files:receipt(23).galleryCreatures.files});
  for (const name of ['src/gallery.js','galerie.html','src/art-pack.js','src/brood-feedback.js']) {
    assert.equal(result.files[name],createHash('sha256').update(source(name)).digest('hex'));
  }
  assert.deepEqual(result.views.map(v=>[v.width,v.height,v.touch,v.reduced]),
    [[1366,768,false,false],[390,844,true,true],[320,568,true,true],[844,390,true,true]]);
  for (const row of result.views) {
    assert.deepEqual(row.played,Object.keys(sequences));
    assert.deepEqual(row.frames,frames);
    assert.equal(row.steps,13);
    assert.ok(row.maxRegistrationErrorPx>=0 && row.maxRegistrationErrorPx<.25);
    assert.deepEqual(row.audioLayers,['closed','tense','opening','echo','open']);
    assert.ok(row.simultaneousEcho && row.mutedByDefault);
  }
  assert.deepEqual(Object.keys(result.captures).sort(),['course-320.png','interaction-844.png','ouvert-390.png','ouverture-1366.png']);
  assert.equal(new Set(Object.values(result.captures)).size,4);
  for (const hash of Object.values(result.captures)) assert.match(hash,/^[a-f0-9]{64}$/);
});
