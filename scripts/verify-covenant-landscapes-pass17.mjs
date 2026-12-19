import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const base = 'modules/covenant/dlc/covenant/';
const { createRegistry, LANDSCAPES } = require('../' + base + 'sprite-registry-v011.js');
const { rooms } = require('../' + base + 'content.js');
const manifest = require('../dlc/covenant/sprites-v011.json');
const { assets } = require('../docs/development/COVENANT_PASS17_20261214.json');
const file = path => new URL('../' + path, import.meta.url);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const ids = 'wheat ravine forest juggernaut pilot burning reeds necropolis garden plaza lifter aqueduct windfall sporehollow surveyblind'.split(' ');

test('Quinze panoramas sont rattachés à leurs lieux et aux trois sources V014', () => {
  assert.deepEqual(Object.keys(LANDSCAPES).sort(), [...ids].sort());
  assert.deepEqual(assets.map(a => a.id).sort(), [...ids].sort());
  assert.deepEqual(readdirSync(file('assets/story/covenant-pass17/')).sort(), ids.map(id => id + '.png').sort());
  assert.equal(new Set(assets.map(a => a.sha256)).size, 15);
  assert.equal(new Set(assets.map(a => a.sourceSha256)).size, 3);
  assert.ok(Object.isFrozen(LANDSCAPES));
  for (const { id, source, sourceSha256, path, theme, width, height, bytes, sha256 } of assets) {
    assert.equal(rooms.find(r => r.id === id).theme, theme);
    assert.equal(path, 'assets/story/covenant-pass17/' + id + '.png');
    assert.ok(Object.isFrozen(LANDSCAPES[id]));
    assert.deepEqual(LANDSCAPES[id], { id: 'landscape-' + id, room: id, theme, path: '/' + path, width, height, bytes, sha256 });
    const raw = readFileSync(file(path));
    assert.equal(sha(raw), sha256);
    assert.equal(sha(readFileSync(file(source))), sourceSha256);
    assert.deepEqual([raw.length, raw.readUInt32BE(16), raw.readUInt32BE(20)], [bytes, width, height]);
    assert.equal(manifest.assets.some(row => row.id === LANDSCAPES[id].id), false);
  }
});

function setup() {
  const requests = [];
  class ImageClass {
    set src(path) { requests.push(this); this.path = path; }
    finish(width = 1942, height = 809) {
      this.naturalWidth = width; this.naturalHeight = height; this.onload();
    }
  }
  const bank = createRegistry({ ImageClass });
  const get = id => bank.landscape(id, LANDSCAPES[id].theme);
  return { bank, requests, get };
}

test('Une salle inconnue, un thème différent ou une image inutilisable laissent le décor précédent disponible', () => {
  const { bank, requests, get } = setup();
  assert.equal(get('forest'), null);
  bank.useManifest(manifest);
  for (const key of ['landing', 'constructor', '__proto__', ['forest'], null, 'wheat']) {
    assert.equal(bank.landscape(key, 'forest'), null);
  }
  assert.equal(requests.length, 0);
  for (const [id, fail] of [['forest', img => img.finish(1941)], ['pilot', img => img.finish(1942, 808)], ['lifter', img => img.onerror()]]) {
    assert.equal(get(id), null);
    fail(requests.at(-1));
    assert.equal(get(id), null);
  }
  assert.equal(requests.length, 3);
});

test('Le cache conserve les deux derniers lieux consultés et ignore toute réponse tardive après éviction ou réinitialisation', () => {
  const { bank, requests, get } = setup();
  bank.useManifest(manifest);
  get('wheat'); get('garden');
  requests[0].finish();
  assert.equal(get('wheat').image, requests[0]);
  get('forest');
  requests[1].finish();
  assert.equal(get('wheat').image, requests[0]);
  assert.equal(get('garden'), null);
  assert.equal(requests.length, 4);
  bank.useManifest(manifest);
  requests[3].finish();
  assert.equal(get('garden'), null);
  requests[4].finish();
  assert.equal(get('garden').image.path, LANDSCAPES.garden.path);
  assert.equal(requests.length, 5);
});

test('Le cadrage couvre les deux bords sans étirement, et la réduction des effets fige la caméra et les particules', () => {
  const context = { CovenantRenderer: class {} };
  runInNewContext(readFileSync(file(base + 'sprite-art-v011.js'), 'utf8'), context);
  const draw = context.CovenantRenderer.prototype.drawLandscape;
  const noop = () => {};
  for (const room of rooms.filter(r => ids.includes(r.id))) {
    const entry = LANDSCAPES[room.id];
    const height = room.theme === 'juggernaut' ? 374 : 555;
    for (const W of [390, 1280, 3840]) {
      const render = (camera, reduceFX) => {
        let image, air = 0, depth = 0;
        const c = { save() { depth++; }, restore() { depth--; }, beginPath: noop, clip: noop,
          rect(...args) { assert.deepEqual(args, [0, 0, W, height]); },
          drawImage(_, ...args) { image = args; } };
        const renderer = { camera, reduceFX, W, c, engine: { room, state: { time: 1 } },
          spriteRegistry: { landscape: () => ({ entry }) }, spriteDrawsV011: { background: 0 },
          rect: noop, grad: noop, drawLandscapeAir() { air++; } };
        assert.equal(draw.call(renderer, height), true);
        assert.deepEqual([depth, air, renderer.spriteDrawsV011.background], [0, reduceFX ? 0 : 1, 1]);
        const [x, y, w, h] = image;
        assert.ok(x < 1e-6 && y < 1e-6 && x + w >= W - 1e-6 && y + h >= height - 1e-6);
        assert.ok(Math.abs(w / h - entry.width / entry.height) < 1e-8);
        return x;
      };
      assert.equal(render(-20, true), render(room.width, true));
      const shift = render(-20, false) - render(room.width, false);
      assert.ok(Math.abs(shift - Math.max(0, room.width - W) * .11) < 1e-6);
    }
  }
});

test('La peinture remplace le bois lointain, jamais un arbre du terrain ou le décor de secours', () => {
  const calls = [];
  const context = { CovenantRenderer: class {
    sky() { calls.push('fallback'); }
    tree(key) { calls.push(key); }
    background() {
      this.sky({});
      this.tree('canopy');
      if (this.interrupted) throw new Error('draw interrupted');
    }
  } };
  runInNewContext(readFileSync(file(base + 'sprite-art-v011.js'), 'utf8'), context);
  const render = Object.create(context.CovenantRenderer.prototype);
  for (const [id, loaded, expected] of [
    ['wheat', true, ['prop']],
    ['forest', false, ['fallback', 'canopy', 'prop']],
    ['windfall', true, ['canopy', 'prop']]
  ]) {
    render.engine = { room: rooms.find(r => r.id === id) };
    render.drawLandscape = height => { assert.equal(height, 555); return loaded; };
    render.background();
    render.tree('prop');
    assert.deepEqual(calls.splice(0), expected);
  }
  render.engine.room = rooms.find(r => r.id === 'ravine');
  render.interrupted = true;
  assert.throws(() => render.background(), /draw interrupted/);
  render.tree('prop');
  assert.deepEqual(calls, ['prop']);
});
