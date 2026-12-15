import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { readReviewedBytes } from './completion-pass20.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const root = 'dlc/sea-of-sorrows-visual/';
// PASS24 checks the exact edition observed in Chromium, including after a
// successor extends the pack. PASS26 exercises the current gallery separately.
const {gallery} = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_21.json'));
const published = file => readReviewedBytes(root + file, gallery.files[file]).toString('utf8');
const context = {};
vm.runInNewContext(published('src/art-pack.js'), context);
const assets = context.SoSArtPack.assets;
const families = ['acid','flame','foam','impact','muzzle','spark'].map(
  key => ['-rise','','-fade'].map(suffix=>'effects/'+key+suffix));
families.push(['equipment/armory-rack-stocked','equipment/armory-rack']);

// Keep the presentation tests independent of the recorded Chromium run.
class Element {
  children = [];
  dataset = {};
  attrs = {};
  listeners = {};
  value = '';
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(key, value) { this.attrs[key] = value; }
  getAttribute(key) { return this.attrs[key]; }
  removeAttribute(key) { delete this[key]; }
  addEventListener(key, callback) { this.listeners[key] = callback; }
  click() { this.listeners.click({target:this}); }
  showModal() { this.open = true; }
  close() { this.open = false; this.listeners.close(); }
  focus() { this.focused = true; }
}
function boot(pack = assets) {
  const d = Object.fromEntries(['count','grid','detail','detail-title','detail-image','detail-meta',
    'detail-download','filters','search','empty','close','states'].map(id=>[id,new Element()]));
  const document = { getElementById:id=>d[id], createElement:()=>new Element(), querySelectorAll:()=>[] };
  vm.runInNewContext(published('src/gallery.js'),{document, SoSArtPack:{assets:pack}});
  return d;
}
function selected(d, id) {
  const [group,key] = id.split('/');
  const asset = assets[group][key];
  assert.equal(d['detail-image'].src, asset.src);
  assert.equal(d['detail-image'].alt, d['detail-title'].textContent);
  assert.ok(d['detail-meta'].textContent.endsWith(asset.width+' × '+asset.height+' px'));
  assert.equal(d['detail-download'].href,asset.src);
  assert.equal(d['detail-download'].download, group+'-'+key+'.png');
}

test('Chaque vignette ouvre sa propre image et propose seulement les états de sa série',()=>{
  const d = boot();
  assert.equal(d.grid.children.length,274);
  let linked = 0;
  for (const card of d.grid.children) {
    const id = card.dataset.asset;
    const series = families.find(keys=>keys.includes(id));
    const opener = card.children[0];
    opener.click();
    selected(d,id);
    assert.equal(d.states.hidden,!series);
    assert.equal(d.states.children.length,series?.length || 0);
    if (series) {
      linked++;
      const buttons = d.states.children;
      assert.deepEqual(buttons.map(b=>b.textContent),series.length===2?['Mallettes','Vide']:['Début','Maximum','Fin']);
      assert.deepEqual(buttons.map(b=>b.attrs['aria-pressed']),series.map(key=>String(key===id)));
      for (const [index,button] of buttons.entries()) {
        button.click();
        selected(d,series[index]);
        assert.deepEqual(buttons.map(b=>b.attrs['aria-pressed']),series.map((_,i)=>String(i===index)));
      }
    }
    d.close.click();
    assert.ok(opener.focused && !d.detail.open);
    assert.equal(d['detail-image'].src,undefined);
  }
  assert.equal(linked,20);
});

test('Les flèches bouclent sans modifier la recherche ni capter les raccourcis du navigateur',()=>{
  const d = boot();
  d.search.value = 'spark-fade';
  d.search.listeners.input();
  assert.equal(d.count.textContent,'1 / 274 sprites');
  d.grid.children.find(c=>!c.hidden).children[0].click();
  let handled = 0;
  const press = (key,mod={})=>d.detail.listeners.keydown({key,...mod,preventDefault(){handled++;}});
  for (const mod of [{altKey:true},{ctrlKey:true},{metaKey:true}]) press('ArrowRight',mod);
  press('Tab');
  assert.equal(handled,0);
  press('ArrowRight');
  selected(d,'effects/spark-rise');
  assert.ok(d.states.children[0].focused);
  press('ArrowLeft');
  selected(d,'effects/spark-fade');
  assert.ok(d.states.children[2].focused);
  assert.equal(handled,2);
  assert.equal(d.count.textContent,'1 / 274 sprites');
});

test('Un fichier hors du dossier autorisé désactive la comparaison de la famille incomplète',()=>{
  const d = boot({effects:{...assets.effects,'foam-rise':{src:'../foam.png'}}});
  assert.ok(!d.grid.children.some(c=>c.dataset.asset==='effects/foam-rise'));
  d.grid.children.find(c=>c.dataset.asset==='effects/foam').children[0].click();
  assert.equal(d.states.hidden,true);
  selected(d,'effects/foam');
});

test('Les quatre formats Chromium couvrent les 20 états avec les fichiers publiés',()=>{
  assert.deepEqual(gallery.errors,[]);
  assert.deepEqual(gallery.views.map(v=>[v.width,v.height,v.touch]),
    [[1366,768,false],[390,844,true],[320,568,true],[844,390,true]]);
  for (const row of gallery.views) {
    assert.equal(row.families,7);
    assert.deepEqual(row.keys,families.flat());
  }
  assert.equal(new Set(Object.values(gallery.captures)).size,4);
  for (const file of ['src/gallery.js','galerie.html','src/art-pack.js']) {
    assert.equal(gallery.files[file],createHash('sha256').update(published(file)).digest('hex'));
  }
});
