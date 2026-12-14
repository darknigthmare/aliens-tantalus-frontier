/* The campaign owns one allocation. The two painted states only describe it. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const root = 'dlc/sea-of-sorrows-visual/';
const campaign = JSON.parse(read('dlc/sea-of-sorrows/data/campaign.json'));
const rooms = campaign.rooms.filter(room => room.armoryRack);
const { rack } = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_21.json'));
const pack = {};
vm.runInNewContext(read(root + 'src/art-pack.js').toString(), pack);
const { equipment } = pack.SoSArtPack.assets;
const variants = { stocked: equipment['armory-rack-stocked'], empty: equipment['armory-rack'] };
const labels = { stocked: 'DOTATION SCELLÉE', empty: 'ALLOCATION RETIRÉE' };
const formats = [[1366, 768], [1024, 576], [390, 844], [320, 568], [844, 390]];

test('Mer · les deux dépôts partagent la même allocation et la galerie expose les mallettes', () => {
  assert.deepEqual(rooms.map(r => r.id), ['s09', 's17']);
  assert.ok(rooms.every(r => r.armoryRack.allocation === 'decker-optional-kit'));
  const { stocked, empty } = variants;
  assert.deepEqual(Array.from(stocked.sceneScope), rooms.map(r => r.id));
  assert.equal(stocked.stateSource, 'equipment/armory-rack');
  assert.equal(stocked.worldHeight, empty.worldHeight);
  assert.notEqual(rack.sources.stocked, rack.sources.empty);
  for (const [state, entry] of Object.entries(variants)) {
    assert.equal(createHash('sha256').update(read(root + entry.src)).digest('hex'), rack.sources[state]);
    assert.equal(entry.src, 'sprites/equipment/armory-rack' + (state === 'empty' ? '' : '-stocked') + '.png');
  }
  assert.deepEqual(rack.gallery, { title:stocked.label, download:'equipment-armory-rack-stocked.png',
    size:[stocked.width, stocked.height] });
  assert.match(rack.captures['rack-gallery.png'], /^[a-f0-9]{64}$/);
});

test('Mer · cinq formats et deux présentations gardent un socle stable et une plaque visible', () => {
  assert.equal(rack.views.length, formats.length * 2);
  assert.deepEqual(rack.errors, []);
  for (const [width, height] of formats) for (const mode of ['CLASSIC', 'HYBRID']) {
    const { samples } = rack.views.find(v => v.mode === mode && v.width === width && v.height === height);
    for (const { id } of rooms) {
      for (const [state, entry] of Object.entries(variants)) {
        const sample = samples[id+'-'+state];
        assert.deepEqual([sample.room, sample.mode, sample.claimed, sample.native], [id, mode, state === 'empty', 0]);
        assert.equal(sample.pictures.length, 1);
        assert.equal(sample.labels.length, 1);
        const [picture] = sample.pictures, [label] = sample.labels;
        assert.equal(picture.key, entry.src.split('/').at(-1));
        assert.deepEqual(picture.crop, Array.from(entry.crop));
        assert.ok(Math.min(...picture.edges, ...label.margins) >= 0);
        assert.equal(label.text, labels[state]);
        assert.ok(label.size >= 10.99 && label.baseline < picture.edges[1] && label.baseline > label.size);
        if (state === 'stocked' || width === 1366)
          assert.match(rack.captures['rack-'+id+'-'+state+'-'+width+'.png'], /^[a-f0-9]{64}$/);
      }
      assert.deepEqual(samples[id+'-stocked'].pictures[0].foot, samples[id+'-empty'].pictures[0].foot);
    }
  }
  assert.equal(rack.controls.length, 4);
  for (const mode of ['CLASSIC', 'HYBRID']) for (const [control, width] of [['keyboard',1366], ['touch',390]]) {
    const { start, end } = rack.controls.find(v => v.mode === mode && v.control === control && v.width === width);
    assert.ok(start[0] < end[0] && end[0] < rooms[1].armoryRack.x);
    assert.deepEqual(start.slice(1), [false, 11]);
    assert.deepEqual(end.slice(1), start.slice(1));
  }
});

test('Mer · en paysage tactile les cinq zones et les treize commandes tiennent dans la fenêtre', () => {
  const expected = [[480,320], [534,320], [568,320], [640,360], [651,320], [667,375],
    [720,360], [768,384], [801,360], [812,375], [844,390], [896,414], [932,430], [1024,440]];
  assert.deepEqual(rack.landscape.map(s => [s.width,s.height]), expected);
  for (const hud of rack.landscape) {
    assert.ok(hud.coarse && hud.canvas >= 100);
    assert.equal(hud.room, 's17');
    assert.equal(hud.image, 'armory-rack-stocked.png');
    assert.deepEqual(hud.panels, ['hud','viewport','mission','signalRail','touchControls']);
    assert.deepEqual(hud.bars, [3,3,12]);
    assert.deepEqual(hud.reached, ['wheelBtn','inventoryBtn','mapBtn','codexBtn','pauseBtn',
      'ArrowLeft','ArrowUp','ArrowDown','ArrowRight','touchInteract','touchFire','KeyG','Space']);
  }
  for (const width of [568,667,844]) assert.match(rack.captures['rack-hud-'+width+'.png'], /^[a-f0-9]{64}$/);
});

// Run the production adapter without a DOM. Production PNG dimensions are
// taken from their headers. The renderer must never edit either frozen state.
function fixture({ stocked=variants.stocked, failure } = {}) {
  const calls = [], requested = [];
  class Image {
    set src(path) {
      requested.push(path);
      this.path = path;
      const png = read(root + path);
      this.naturalWidth = png.readUInt32BE(16) + (failure === 'size' ? 1 : 0);
      this.naturalHeight = png.readUInt32BE(20);
      if (failure === 'error') this.onerror();
      else if (failure !== 'pending') this.onload();
    }
  }
  class Renderer {
    constructor() {
      this.unit=1; this.H=800; this.canvas={height:800}; this.game={zFor:a=>a.z};
      this.ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage(image) {
        if (failure === 'draw') throw Error('unavailable picture');
        calls.push(image.path);
      } };
    }
    armoryRack() { calls.push('native'); }
    pos(x,z) { return { x, y:z }; }
    rect() {}
    text(label) { calls.push(label); }
    line() {}
    ellipse(x,y) { calls.push([x,y]); }
  }
  const context = { Image, SoSRenderer:Renderer, SoSArtPack:{ assets:{ equipment:{
    'armory-rack-stocked':stocked, 'armory-rack':variants.empty
  } } } };
  vm.runInNewContext(read(root + 'src/png-renderer.js').toString(), context);
  const renderer = new Renderer();
  function draw(room, claimed) {
    renderer.game.room = room;
    renderer.game.state = Object.freeze({armory:Object.freeze({claimed})});
    renderer.armoryRack(room.armoryRack);
    return calls.splice(0);
  }
  return {draw, requested};
}

test('Mer · le changement de salle et la reprise relisent le profil sans déplacer le point au sol', () => {
  const {draw, requested} = fixture();
  for (const room of rooms) for (const state of ['stocked','empty','stocked']) {
    const {x,z} = room.armoryRack;
    assert.deepEqual(draw(room, state === 'empty'), [variants[state].src, labels[state], [x,z]]);
  }
  assert.deepEqual(requested, [variants.stocked.src, variants.empty.src]);
});

test('Mer · le chargement, les erreurs et les anciens packs conservent le dessin natif', () => {
  for (const failure of ['pending','error','size','draw']) {
    const {draw} = fixture({failure});
    for (const state of [false,true]) assert.deepEqual(draw(rooms[0], state), ['native']);
  }
  for (const stocked of [null, {...variants.stocked,sceneScope:['s03']}, {...variants.stocked,stateSource:''}]) {
    const {draw, requested} = fixture({stocked});
    assert.deepEqual(draw(rooms[0], false), ['native']);
    assert.equal(requested.length, 0);
    assert.equal(draw(rooms[0], true)[0], variants.empty.src);
  }
  assert.deepEqual(rack.blocked, ['armory-rack-stocked.png','armory-rack.png']);
  for (const state of ['stocked','empty']) {
    const frame = rack.fallback[state];
    assert.equal(frame.native, 1);
    assert.equal(frame.claimed, state === 'empty');
    assert.deepEqual(frame.pictures, []);
  }
});
