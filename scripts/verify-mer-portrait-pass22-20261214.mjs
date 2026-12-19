/* Recalculate the paired Chromium measurements and exercise the adapter in
 * isolation with no browser textures. Reproduce the measurements with
 * python3 scripts/qa-mer-portrait-pass22-20261214.py [--before] --output DIR */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { stripPostPasse12Links20261205 as inverse } from './post-passe12-recovery-20261205.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const docs = name => JSON.parse(read('docs/mer-des-chagrins-20261126/' + name + '.json'));
const dlc = 'dlc/sea-of-sorrows-visual/';
const receipt = docs('PASS22_20261214');
const {before, after} = receipt;
const sizes = [[390, 844], [844, 390], [320, 700], [430, 932], [768, 1024]];
const saves = ['adult-dead', 'adult-moving', 'queen-alert', 'queen-dead', 'stunned'];

test('La Mer • les mesures conservent les ressources et les cinq scènes de la passe 21', () => {
  assert.equal(receipt.inputs.length, 9);
  // The recorded camera measurements use the PASS22 renderer. Recover its
  // inputs exactly while the canvas scenarios below exercise today's adapter.
  const inputs = new Map();
  for (const {path, sha256} of receipt.inputs) {
    const current = read(path);
    const published = sha(current) === sha256 ? current : inverse(path, current, sha256);
    assert.equal(sha(published), sha256, path);
    inputs.set(path, published);
  }
  assert.equal(inputs.size, receipt.inputs.length);
  const manifest = JSON.parse(inputs.get(dlc + 'RUNTIME_MANIFEST.json'));
  const adapter = dlc + 'src/png-renderer.js';
  assert.equal(manifest.revision, receipt.edition);
  assert.equal(manifest.files.find(f => f.path === adapter).sha256, after.rendererSha256);
  assert.equal(sha(inputs.get(adapter)), after.rendererSha256);
  const current = JSON.parse(read(dlc + 'RUNTIME_MANIFEST.json'));
  assert.equal(sha(read(adapter)), current.files.find(file => file.path === adapter).sha256);
  assert.equal(before.rendererSha256, '10ec8666333fe5f30e1ed2fbce5ea62e5de3c98a2c0bede6690ca833aa72e1cb');
  assert.equal(receipt.newPNGs, 0);
  assert.equal(receipt.canonicalOneToOneCertified, false);
  const prior = docs('VALIDATION_0_10_19').browser.mobile;
  assert.equal(prior.length, 10);
  for (const old of prior) {
    const replay = before.mobile.find(r => r.width === old.width && r.save === old.save && r.mode === 'HYBRID');
    for (const motion of ['frame', 'reduced']) {
      const [draw] = old[motion].draws;
      assert.equal(replay[motion].draws[0].key, draw.key);
      assert.equal(replay[motion].draws[0].full, draw.full);
    }
  }
});

test('La Mer • 46 → 100 cadrages sur 100, dix sauvegardes, paysage inchangé', () => {
  for (const data of [before, after]) {
    assert.deepEqual(data.errors, []);
    assert.equal(data.mobile.length, 20);
    assert.equal(data.additional.length, 30);
    assert.equal(Object.keys(data.captures).length, 10);
    const hashes = new Map();
    let full = 0;
    for (const [width, height] of sizes) for (const mode of ['HYBRID', 'CLASSIC']) {
      const subset = width === 390 || width === 844 ? 'mobile' : 'additional';
      const rows = data[subset].filter(r => r.width === width && r.height === height && r.mode === mode);
      assert.deepEqual(rows.map(r => r.save).sort(), saves);
      let complete = 0;
      for (const row of rows) {
        const id = mode + '/' + row.save;
        assert.match(row.saveSha256, /^[a-f0-9]{64}$/);
        if (!hashes.has(id)) hashes.set(id, row.saveSha256);
        assert.equal(hashes.get(id), row.saveSha256);
        const original = before[subset].find(r => r.mode === mode && r.width === width && r.save === row.save);
        assert.equal(row.saveSha256, original.saveSha256);
        if (width === 844) assert.deepEqual(row, original);
        if (subset === 'mobile' && mode === 'HYBRID')
          assert.match(data.captures[width + '-HYBRID-' + row.save + '.png'], /^[a-f0-9]{64}$/);
        for (const motion of ['frame', 'reduced']) {
          const frame = row[motion];
          assert.equal(frame.room, original[motion].room);
          assert.equal(frame.draws.length, 1);
          const [draw] = frame.draws;
          assert.equal(draw.key, original[motion].draws[0].key);
          assert.equal(draw.error, 0);
          assert.equal(draw.edges.length, 4);
          assert.ok(draw.edges.every(Number.isFinite));
          const [left, top, right, bottom] = draw.edges;
          assert.ok(left + right < frame.width && top + bottom < frame.height);
          assert.equal(draw.full, draw.edges.every(edge => edge >= 0));
          if (draw.full) complete++;
        }
      }
      if (width === 390) assert.equal(complete, data === before ? 2 : 10);
      full += complete;
    }
    assert.equal(hashes.size, 10);
    assert.equal(full, data === before ? 46 : 100);
  }
});

function stage() {
  const context = vm.createContext({devicePixelRatio: 2});
  const load = path => vm.runInContext(read(path).toString(), context, {filename:path});
  for (const name of ['data', 'core', 'render']) load('dlc/sea-of-sorrows/src/' + name + '.js');
  const fallback = [];
  for (const name of ['backdrop', 'alien', 'corpse'])
    context.SoSRenderer.prototype[name] = function () { fallback.push([name, this.camera]); };
  load(dlc + 'src/art-pack.js');
  load(dlc + 'src/png-renderer.js');
  const rect = {width:390, height:599, left:8, top:15};
  const canvas = {getBoundingClientRect:() => rect, getContext:() => ({})};
  const game = {
    p:{x:1400, z:.55}, rs:{enemies:[], corpses:[]}, state:{stats:{time:0}},
    room:{id:'s33', width:3040, kind:'test'}, zFor:actor => actor.z,
  };
  const r = new context.SoSRenderer(canvas, game);
  return {r, rect, game, fallback, assets:context.SoSArtPack.assets};
}

function bodyRadius(sprite, unit, depth) {
  const [x, , w, h] = sprite.crop, pivot = sprite.pivot[0] - x;
  return Math.max(pivot, w - pivot) * sprite.worldHeight / h * unit * depth;
}

test('La Mer • même cadrage pour le repli natif, tous les pas et les deux orientations', () => {
  const {r, rect, game, fallback, assets} = stage();
  for (const group of ['creatures', 'corpses']) {
    for (const [name, sprite] of Object.entries(assets[group])) {
      const kind = sprite.morphology || name;
      for (const sign of [-1, 1]) {
        const actor = {kind, hp:1, mode:'hunt', x:game.p.x + sign * 240, z:.85, facing:sign};
        game.rs.enemies = group === 'creatures' ? [actor] : [];
        game.rs.corpses = group === 'corpses' ? [actor] : [];
        const snapshot = JSON.stringify(game);
        r.camera = game.p.x - r.W * .4;
        r.backdrop(0);
        const method = group === 'creatures' ? 'alien' : 'corpse';
        r[method](actor, 0);
        assert.deepEqual(fallback.splice(0), [['backdrop', r.camera], [method, r.camera]]);
        const depth = group === 'corpses' && kind === 'facehugger' ? 1 : .85 + .33 * actor.z;
        const radius = bodyRadius(sprite, r.unit, depth);
        const center = actor.x - r.camera;
        assert.ok(center >= radius && center + radius <= r.W, group + '/' + name);
        const p = r.pos(game.p.x, game.p.z);
        const mouse = r.mouse(rect.left + p.x * rect.width / r.W, rect.top + p.y * rect.height / r.H);
        assert.ok(Math.abs(mouse.x - game.p.x) < 1e-6 && Math.abs(mouse.z - game.p.z) < 1e-6);
        assert.equal(JSON.stringify(game), snapshot);
      }
    }
  }
});

test('La Mer • caméra bornée, priorité au vivant et retour à la projection paysage', () => {
  const {r, game, rect, assets} = stage();
  const actor = {kind:'captureAdult', x:1100, z:.45, hp:1, mode:'stunned'};
  const initial = game.p.x - r.W * .4;
  game.rs.enemies = [actor];
  const camera = () => { r.camera = initial; r.backdrop(0); return r.camera; };
  const alive = camera();
  assert.ok(alive < initial);
  game.rs.corpses = [{kind:'queen', x:1600, z:.5}];
  assert.equal(camera(), alive);
  actor.mode = 'captured';
  // The wider reach in s33 changes the common scale. A nearby body can
  // fit without a pan. Move the same body towards the edge to force one.
  const remains = game.rs.corpses[0], sprite = assets.corpses.queen;
  const radius = bodyRadius(sprite, r.unit, .85 + .33 * remains.z);
  const atRest = camera();
  assert.equal(atRest, initial);
  assert.ok(remains.x - radius >= atRest && remains.x + radius <= atRest + r.W);
  remains.x = initial + r.W - radius + 24;
  assert.ok(remains.x > 1600 && remains.x + radius > initial + r.W);
  actor.mode = 'stunned';
  assert.equal(camera(), alive);
  actor.mode = 'captured';
  const panned = camera();
  assert.ok(panned > initial && remains.x + radius <= panned + r.W);
  game.rs.corpses = [];
  assert.equal(camera(), initial);
  actor.mode = 'hunt';
  actor.x = 50;
  assert.equal(camera(), initial);
  game.p.x = 170;
  assert.equal(camera(), 0);
  game.p.x = game.room.width - 175;
  actor.x = game.room.width - 30;
  assert.equal(camera(), game.room.width - r.W);
  Object.assign(rect, {width:844, height:300});
  r.resize();
  assert.equal(r.W, 1600);
  assert.equal(r.H, r.W * rect.height / rect.width);
  assert.equal(r.unit, r.H / 800);
  assert.equal(camera(), initial);
});
