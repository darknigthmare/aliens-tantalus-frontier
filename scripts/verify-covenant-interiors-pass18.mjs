import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const base = 'modules/covenant/dlc/covenant/';
const { createRegistry, LANDSCAPES, INTERIORS } = require('../' + base + 'sprite-registry-v011.js');
const { rooms } = require('../' + base + 'content.js');
const manifest = require('../dlc/covenant/sprites-v011.json');
const { assets, rendering } = require('../docs/development/COVENANT_PASS18_20261214.json');
const file = path => new URL('../' + path, import.meta.url);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const remaining = rooms.filter(r => r.id !== 'landing' && !Object.hasOwn(LANDSCAPES, r.id));
const context = { CovenantRenderer: class {} };
runInNewContext(readFileSync(file(base + 'sprite-art-v011.js'), 'utf8'), context);
const { drawInterior, interiorAir } = context.CovenantRenderer.prototype;

test('La berge, les quinze paysages et les quarante et un nouveaux fonds couvrent exactement les 57 lieux', () => {
  const ids = remaining.map(r => r.id).sort();
  const bank = createRegistry();
  bank.useManifest(manifest);
  assert.ok(bank.entry('background', 'landing', 'idle', 'landing'));
  assert.deepEqual([rooms.length, Object.keys(LANDSCAPES).length, ids.length], [57, 15, 41]);
  assert.deepEqual(Object.keys(INTERIORS).sort(), ids);
  assert.deepEqual(assets.map(a => a.id).sort(), ids);
  assert.deepEqual(readdirSync(file('assets/story/covenant-pass18/')).sort(), ids.map(id => id + '.png').sort());
  assert.equal(new Set(assets.map(a => a.sha256)).size, 41);
  assert.equal(new Set(assets.map(a => a.sourceSha256)).size, 5);
  assert.ok(Object.isFrozen(INTERIORS));
  for (const { id, source, sourceSha256, path, theme, architecture, width, height, bytes, sha256 } of assets) {
    const room = remaining.find(r => r.id === id);
    assert.deepEqual([room.theme, room.visual.architecture], [theme, architecture]);
    assert.equal(path, 'assets/story/covenant-pass18/' + id + '.png');
    assert.ok(Object.isFrozen(INTERIORS[id]));
    assert.deepEqual(INTERIORS[id], { id: 'interior-' + id, room:id, theme, architecture, path:'/' + path, width, height, bytes, sha256 });
    const raw = readFileSync(file(path));
    assert.equal(sha(raw), sha256);
    assert.equal(sha(readFileSync(file(source))), sourceSha256);
    assert.deepEqual([raw.length, raw.readUInt32BE(16), raw.readUInt32BE(20)], [bytes, width, height]);
  }
});

function setup() {
  const requests = [];
  class ImageClass {
    set src(path) { this.path = path; requests.push(this); }
    finish({ width, height }) {
      this.naturalWidth = width; this.naturalHeight = height; this.onload();
    }
  }
  const bank = createRegistry({ ImageClass });
  const get = id => bank.interior(id, INTERIORS[id].theme, INTERIORS[id].architecture);
  return { bank, requests, get };
}

test('Aucune requête hors du lieu prévu. Une erreur ou une taille incorrecte conserve le dessin natif', () => {
  const { bank, requests, get } = setup();
  assert.equal(get('cryo'), null);
  bank.useManifest(manifest);
  for (const key of ['landing', 'constructor', '__proto__', ['cryo'], null, 'wheat']) {
    assert.equal(bank.interior(key, 'cryo', 'cryovault'), null);
  }
  assert.equal(bank.interior('cryo', 'ship', 'cryovault'), null);
  assert.equal(bank.interior('cryo', 'cryo', 'cooling'), null);
  assert.equal(requests.length, 0);
  for (const [id, fail] of [['cryo', img => img.finish(INTERIORS.service)], ['cargo', img => img.onerror()]]) {
    assert.equal(get(id), null);
    fail(requests.at(-1));
    assert.equal(get(id), null);
  }
  assert.equal(requests.length, 2);
});

test('Le cache partagé garde les deux fonds les plus récents et ignore les chargements périmés', () => {
  const { bank, requests, get } = setup();
  const wheat = () => bank.landscape('wheat', LANDSCAPES.wheat.theme);
  bank.useManifest(manifest);
  get('cryo'); wheat();
  requests[0].finish(INTERIORS.cryo);
  assert.equal(get('cryo').image, requests[0]);
  get('cargo');
  requests[1].finish(LANDSCAPES.wheat);
  assert.equal(get('cryo').image, requests[0]);
  assert.equal(wheat(), null);
  assert.equal(requests.length, 4);
  bank.useManifest(manifest);
  requests[3].finish(LANDSCAPES.wheat);
  assert.equal(wheat(), null);
  requests[4].finish(LANDSCAPES.wheat);
  assert.equal(wheat().image.path, LANDSCAPES.wheat.path);
  assert.equal(requests.length, 5);
});

test('Les fonds couvrent le cadre sans déformation et dégagent les trois ouvertures animées', () => {
  const noop = () => {};
  for (const room of remaining) {
    const entry = INTERIORS[room.id];
    for (const W of [390, 1280, 3840]) {
      const render = (camera, reduceFX) => {
        let image, height, air = 0, depth = 0, openings = 0;
        const c = { save() { depth++; }, restore() { depth--; }, beginPath: noop,
          clip(rule) { if (rule === 'evenodd') openings++; },
          rect(x, y, w, h) { height ??= h; }, moveTo:noop, lineTo:noop, closePath:noop,
          drawImage(_, ...args) { image = args; } };
        const renderer = { camera, reduceFX, W, c, engine: { room, state: { time: 1 } },
          spriteRegistry: { interior: () => ({ entry }) }, spriteDrawsV011: { background: 0 },
          rect: noop, grad: noop, interiorAir() { air++; } };
        assert.equal(drawInterior.call(renderer), true);
        assert.equal(openings, Number(rendering.openings.includes(room.id)));
        assert.deepEqual([depth, air, renderer.spriteDrawsV011.background], [0, reduceFX ? 0 : 1, 1]);
        const [x, y, w, h] = image;
        assert.ok(x < 1e-6 && y < 1e-6 && x + w >= W - 1e-6 && y + h >= height - 1e-6);
        assert.ok(Math.abs(w / h - entry.width / entry.height) < 1e-8);
        return x;
      };
      assert.equal(render(-20, true), render(room.width, true));
      const shift = render(-20, false) - render(room.width, false);
      assert.ok(Math.abs(shift - Math.max(0, room.width - W) * .16) < 1e-6);
    }
  }
});

test('La brume, les gouttes et les poussières suivent le temps du jeu et restent immobiles en pause', () => {
  const counts = { glow: 0, line: 0, ellipse: 0 };
  for (const { id } of remaining) {
    const frame = time => {
      const marks = [];
      const r = { W: 1440 };
      for (const op of Object.keys(counts)) r[op] = (...args) => marks.push([op, ...args]);
      interiorAir.call(r, id, time, 380, 514);
      return marks;
    };
    const marks = frame(1);
    assert.deepEqual(frame(1), marks);
    if (!marks.length) continue;
    assert.notDeepEqual(frame(2), marks);
    const op = marks[0][0];
    counts[op]++;
    assert.equal(marks.length, op === 'glow' ? 11 : 44);
  }
  assert.deepEqual(counts, { glow: 7, line: 6, ellipse: 14 });
});
