/* Exercise the scheduler with a deterministic clock in addition to the
 * measured browser runs. Only complete, aligned PNG sequences are playable. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { setImmediate as settle } from 'node:timers/promises';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const receipt = n => JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_' + n + '.json'));
const source = name => read('dlc/sea-of-sorrows-visual/' + name);
const pack = {};
vm.runInNewContext(source('src/art-pack.js'), pack);
const {assets} = pack.SoSArtPack;
const key = 'decker/cross', rest = 'characters/decker';
const order = [rest, rest+'-cross-lift', rest+'-cross-stride', rest+'-cross-land', rest];
const frames = [...new Set(order)];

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
function boot(data = assets) {
  const ids = [...source('galerie.html').matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  const ui = Object.fromEntries(ids.map(key => [key, new Element()]));
  const timers = new Map(), motion = new Element();
  let time = 0;
  class Image {
    decode() {
      const [,group,name] = this.src.split('/'), frame = data[group][name.slice(0,-4)];
      this.naturalWidth = frame.width;
      this.naturalHeight = frame.height;
      return Promise.resolve();
    }
  }
  const context = {
    performance:{now:() => time},
    SoSArtPack:{assets:data}, Image, matchMedia:() => motion, addEventListener() {},
    document:{getElementById:key => ui[key], createElement:() => new Element(),
      querySelectorAll:() => [], addEventListener() {}},
    setTimeout(fn, delay) { assert.equal(timers.size, 0); timers.set(fn,delay); return fn; },
    clearTimeout:fn => timers.delete(fn),
  };
  vm.runInNewContext(source('src/gallery.js'), context);
  const open = key => ui.grid.children.find(card => card.dataset.asset === key).children[0].click();
  const choose = key => { ui.sequence.value = key; ui.sequence.listeners.change(); };
  const tick = () => {
    const [[fn,delay]] = timers;
    time += delay;
    timers.delete(fn);
    fn();
    return delay;
  };
  const press = (key, repeat = false) => ui.detail.listeners.keydown({key, repeat, preventDefault() {}});
  return {...ui, timers, motion, open, choose, tick, press, elapse(ms) { time += ms; }};
}
function selected(d, key) {
  const url = 'sprites/' + key + '.png';
  assert.equal(d['detail-image'].src, url);
  assert.equal(d['detail-download'].href, url);
  assert.equal(d['detail-download'].download, key.replace('/', '-') + '.png');
}

test('Les poses du franchissement partagent le même repos et gardent leurs PNG individuels', async () => {
  const d = boot();
  assert.equal(d.grid.children.length, 299);
  for (const id of frames) {
    d.open(id);
    selected(d,id);
    assert.deepEqual(d.sequence.children.map(o => o.value),['decker/run','decker/interact',key]);
    assert.equal(d.sequence.value,id === rest ? 'decker/interact' : key);
    d.press('c');
    assert.equal(d.reference.src,'sprites/characters/decker.png');
    assert.equal(d.reference.hidden,false);
    d.close.click();
  }
  const broken = boot({...assets, characters:{...assets.characters,'decker-cross-land':{src:'../bad.png'}}});
  broken.open(order[1]);
  assert.ok(broken.player.hidden && broken.motions.hidden);
  broken.close.click();
  broken.open(rest);
  assert.deepEqual(broken.sequence.children.map(o=>o.value),['decker/run','decker/interact']);
});

test('Trois vitesses pour un seul passage, arrêt et relance au repos', async () => {
  const d = boot();
  d.open(rest);
  d.choose(key);
  await settle();
  for (const [ms,label] of [[150,'1×'],[300,'½×'],[600,'¼×']]) {
    assert.equal(d.rate.textContent,label);
    d.play.click();
    selected(d,rest);
    for (const frame of order.slice(1)) {
      assert.equal(d.tick(),ms);
      selected(d,frame);
    }
    assert.equal(d.timers.size,0);
    assert.equal(d.play.textContent,'Rejouer');
    d.next.click();
    assert.equal(d.position.textContent,'5 / 5');
    d.press('v');
  }
  assert.equal(d.rate.textContent,'1×');
});

test('Le changement de vitesse conserve la fraction lue, sans nouvelle image ni deuxième minuterie', async () => {
  const d = boot();
  d.open(rest);
  d.choose(key);
  await settle();
  d.press('k');
  d.elapse(75);
  d.rate.click();
  d.press('v',true);
  assert.equal(d.rate.textContent,'½×');
  assert.equal(d.position.textContent,'1 / 5');
  assert.equal(d.tick(),150);
  d.elapse(75);
  d.press('v');
  assert.equal(d.tick(),450);
  selected(d,order[2]);
  d.choose('decker/run');
  await settle();
  assert.equal(d.timers.size,0);
  d.play.click();
  assert.equal(d.tick(),400);
  d.close.click();
  assert.equal(d.timers.size,0);
  assert.equal(d.rate.textContent,'1×');
});

test('Les balayages restent manuels, même avec les animations réduites', async () => {
  const d = boot();
  d.open(order[1]);
  await settle();
  d.play.click();
  d.motion.matches = true;
  d.motion.listeners.change();
  d.press('v');
  assert.ok(d.rate.disabled && d.play.disabled && d.timers.size === 0);
  assert.equal(d.rate.textContent,'1×');
  const start = () => d.frame.listeners.pointerdown({isPrimary:true,pointerId:1,pointerType:'touch',clientX:100,clientY:100});
  const release = (dx,dy=0) => d.frame.listeners.pointerup({pointerId:1,clientX:100+dx,clientY:100+dy});
  start(); release(4);
  start(); release(-60,55);
  start(); d.frame.listeners.pointercancel(); release(-80);
  selected(d,order[1]);
  start(); release(-70);
  selected(d,order[2]);
  start(); release(70);
  selected(d,order[1]);
  assert.equal(d.timers.size,0);
});

test('Chromium a contrôlé les cinq étapes et trois vitesses sur chaque format', () => {
  const result = receipt(25).galleryCross;
  assert.deepEqual(result.errors,[]);
  assert.deepEqual(result.coverage,{before:0,after:1,total:1});
  assert.equal(result.frames,frames.length);
  assert.deepEqual(result.sequences,{[key]:order});
  assert.deepEqual(result.baseline,{commit:'6a34213d720a29b429d72488dee18e5fabbe63d1',
    cards:1,playable:0,rateControl:false,files:receipt(24).galleryActions.files});
  for (const name of ['src/gallery.js','galerie.html','src/art-pack.js','src/brood-feedback.js']) {
    assert.equal(result.files[name],createHash('sha256').update(source(name)).digest('hex'));
  }
  assert.deepEqual(result.views.map(v=>[v.width,v.height,v.touch,v.reduced]),
    [[1366,768,false,false],[390,844,true,true],[320,568,true,true],[844,390,true,true]]);
  for (const row of result.views) {
    assert.deepEqual(row.played,[key]);
    assert.deepEqual(row.frames,frames);
    assert.equal(row.steps,order.length);
    assert.ok(row.maxRegistrationErrorPx>=0 && row.maxRegistrationErrorPx<.25);
    assert.deepEqual(row.rates,[1,.5,.25]);
    assert.equal(row.swipe,row.touch);
    assert.equal(row.keyboard,true);
  }
  assert.deepEqual(Object.keys(result.captures).sort(),
    ['franchissement-1366.png','levee-390.png','passage-844.png','reception-320.png']);
  assert.equal(new Set(Object.values(result.captures)).size,4);
  for (const hash of Object.values(result.captures)) assert.match(hash,/^[a-f0-9]{64}$/);
});
