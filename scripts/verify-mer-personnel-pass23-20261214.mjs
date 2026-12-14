/* The reception worker is a composite figure behind the glass in S38.
 * Check its actual renderer separately from the saved campaign observations. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const root = 'dlc/sea-of-sorrows-visual/';
const campaign = JSON.parse(read('dlc/sea-of-sorrows/data/campaign.json'));
const room = campaign.rooms.find(r => r.id === 's38');
const pack = {};
vm.runInNewContext(read(root + 'src/art-pack.js').toString(), pack);
const { assets } = pack.SoSArtPack;
const { worker } = assets.characters;
const { worker: receipt } = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_20.json'));

test('Mer · la réception garde ses deux patients, Rollins et la figuration derrière la vitre', () => {
  assert.match(room.description, /vitre sépare le personnel/);
  const transfer = room.interactables.find(item => item.id === 'o17-01');
  assert.equal(transfer.flag, 'specimens_delivered');
  assert.equal(transfer.operation.duration, 3);
  assert.deepEqual(room.stasisDisplays.map(a => a.id), ['adams', 'elway']);
  assert.deepEqual(room.cast.map(a => a.id), ['rollins']);
  assert.equal(campaign.rooms.flatMap(r => r.cast).some(a => a.id === 'worker'), false);
  assert.equal(campaign.fidelity.characters.worker.evidence, 'original');
  assert.equal(worker.src, 'sprites/characters/worker.png');
  assert.deepEqual(Array.from(worker.sceneScope), [room.id]);
  assert.deepEqual(Array.from(worker.actionScope), [transfer.id]);
  assert.equal(createHash('sha256').update(read(root + worker.src)).digest('hex'), receipt.workerSha256);
  assert.deepEqual(receipt.gallery, { title: worker.label, download: 'characters-worker.png',
    size: [worker.width, worker.height] });
  assert.match(worker.label, /figuration originale/);
  assert.deepEqual(receipt.errors, []);
  assert.deepEqual(receipt.blocked, ['worker.png']);
  assert.deepEqual(receipt.fallback, { room:'s38', cast:['rollins'], flag:true, task:'o17-02', pane:1, worker:[] });
});

test('Mer · seuls le transfert validé et sa reprise révèlent le personnel dans les deux modes', () => {
  assert.equal(receipt.views.length, 6);
  for (const mode of ['HYBRID', 'CLASSIC']) {
    const { midway, after, reloaded } = receipt.transfers[mode];
    assert.deepEqual(midway, { room:'s38', cast:['rollins'], flag:false, task:'o17-01', pane:1, worker:[] });
    assert.deepEqual(reloaded, after);
    for (const [width, height] of [[1366, 768], [390, 844], [844, 390]]) {
      const { samples } = receipt.views.find(v => v.mode === mode && v.width === width && v.height === height);
      assert.deepEqual(samples.arrival, midway);
      assert.deepEqual(samples.approach, midway);
      assert.deepEqual(samples.exit, { room:'s39', cast:['cherbourg'], flag:true, task:'o17-02', pane:1, worker:[] });
      if (width === 1366) assert.deepEqual(samples.received, after);
      const frame = samples.received;
      assert.deepEqual({ ...frame, worker: [] }, receipt.fallback);
      assert.equal(frame.worker.length, 1);
      const [person] = frame.worker;
      assert.deepEqual(person.crop, Array.from(worker.crop));
      const [left, top, right, bottom] = person.edges;
      assert.ok(Math.min(...person.edges) >= 0);
      assert.ok(left < person.foot[0] && person.foot[0] < width - right);
      assert.ok(top < person.foot[1] && person.foot[1] < height - bottom);
      assert.match(receipt.captures['worker-' + width + '-HYBRID.png'], /^[a-f0-9]{64}$/);
    }
  }
  assert.match(receipt.captures['worker-gallery.png'], /^[a-f0-9]{64}$/);
});

// Exercise the production adapter with only its real wall, frame and worker
// entries and an image loader that reports the PNGs' true source dimensions.
function fixture(entry) {
  const panel = assets.decor.viewport, wall = assets.backdrop.medical;
  const images = new Map([wall, panel, worker].map(a => [a.src, a]));
  const calls = [];
  class Image {
    set src(path) {
      this.key = path;
      const { width, height } = images.get(path);
      this.naturalWidth = width;
      this.naturalHeight = height;
      this.onload();
    }
  }
  class Renderer {
    constructor() {
      this.W = 1600; this.H = 800; this.camera = 0; this.unit = 1;
      this.game = { room, state: { flags: {} } };
      this.ctx = {
        save() {}, restore() {}, translate() {}, scale() {}, beginPath() {}, rect() {},
        clip() {}, moveTo() {}, lineTo() {}, closePath() {}, fillRect() {},
        createLinearGradient() { return { addColorStop() {} }; },
        drawImage(image) { calls.push(image.key); }
      };
    }
    rect() {}
    line() {}
    human() { calls.push('native'); }
    backdrop() {}
  }
  const context = { Image, SoSRenderer: Renderer, SoSArtPack: { assets: {
    characters: { worker:entry }, decor: { viewport:panel }, backdrop: { medical:wall }
  } } };
  vm.runInNewContext(read(root + 'src/png-renderer.js').toString(), context);
  return { r:new Renderer(), calls, api:context.SoSPngRenderer };
}

test('Mer · le PNG est demandé à la réception et ne sert jamais de portrait', () => {
  const { r, calls, api } = fixture(worker);
  r.backdrop(0);
  assert.ok(calls.includes(assets.decor.viewport.src));
  assert.equal(api.status().assets['characters/worker'], undefined);
  r.game.state.flags.specimens_delivered = true;
  r.backdrop(0);
  assert.equal(calls.filter(s => s === worker.src).length, 1);
  calls.length = 0;
  r.human({}, 0, 'worker');
  assert.deepEqual(calls, ['native']);
  r.game.room = campaign.rooms.find(a => a.id === 's03');
  r.backdrop(0);
  assert.ok(!calls.includes(worker.src));
});

test('Mer · les anciennes données et les affectations erronées conservent la paroi initiale', () => {
  for (const entry of [undefined, { ...worker, actionScope:[] }, { ...worker, sceneScope:['s03'] }]) {
    const { r, calls } = fixture(entry);
    r.game.state.flags.specimens_delivered = true;
    r.backdrop(0);
    assert.ok(calls.length > 0 && calls.every(s => s === assets.backdrop.medical.src));
  }
});
