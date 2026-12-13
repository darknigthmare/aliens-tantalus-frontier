import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const runtime = '../modules/covenant/dlc/covenant/';
const { FAUNA_SHEETS, IRIS_PLATES, createRegistry } = require(runtime + 'sprite-registry-v011.js');
const manifest = require('../dlc/covenant/sprites-v011.json');
const content = require(runtime + 'content.js');
const { CovenantEngine } = require(runtime + 'core.js');
const sheets = Object.values(FAUNA_SHEETS);
const plates = [...sheets, ...IRIS_PLATES];
const directory = '/assets/story/covenant-pass14/';
const placements = content.rooms.flatMap(r => (r.enemies || []).map(e => ({ ...e, room: r.id })));

function setup(result) {
  const requests = [];
  class MockImage {
    set src(url) {
      requests.push(url);
      const match = plates.find(p => p.path === url);
      if (!match || result === 'offline') return this.onerror();
      this.naturalWidth = match.width;
      this.naturalHeight = match.height + (result === 'wrong-size' ? 1 : 0);
      this.onload();
    }
  }
  const registry = createRegistry({ manifest, ImageClass: MockImage });
  return { registry, requests };
}

test('The six sheets and five iris positions are exact, separate source files', () => {
  assert.equal(sheets.length, 6);
  assert.deepEqual(IRIS_PLATES.map(p => p.id), [0, 25, 50, 75, 100].map(n => 'iris-' + n));
  const base = new URL('..' + directory, import.meta.url);
  assert.deepEqual(readdirSync(base).sort(), plates.map(p => p.id + '.png').sort());
  assert.equal(new Set(plates.map(p => p.sha256)).size, 11);
  for (const p of plates) {
    const bytes = readFileSync(new URL(p.id + '.png', base));
    assert.equal(p.path, directory + p.id + '.png');
    assert.equal(p.bytes, bytes.length);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), p.sha256);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), bytes[25]], [p.width, p.height, 6]);
  }
});

test('All 24 creature poses have disjoint rectangles with a single scale and grounded anchors', () => {
  for (const sheet of sheets) {
    assert.equal(sheet.frames.length, 4);
    const scales = [];
    for (const f of sheet.frames) {
      const [x, y, r, b] = f.alphaBounds;
      assert.ok(0 <= x && x < f.anchor[0] && f.anchor[0] < r && r <= sheet.width);
      assert.ok(0 <= y && y < b && b <= sheet.height && b === f.anchor[1]);
      assert.equal(f.sourceFacing, 1);
      scales.push(f.logicalHeight / (b - y));
      for (const other of sheet.frames) {
        if (other === f) continue;
        const [x1, y1, r1, b1] = other.alphaBounds;
        assert.ok(r <= x1 || r1 <= x || b <= y1 || b1 <= y);
      }
    }
    assert.ok(Math.max(...scales) - Math.min(...scales) < 1e-9);
  }
});

test('Only the seven placements and the non-duct rooms of the intruder can select the new artwork', () => {
  const { registry, requests } = setup();
  assert.equal(placements.length, 7);
  for (const foe of placements) {
    const route = content.huntGroups.find(g => g.enemy === foe.id);
    for (const room of content.rooms) {
      const allowed = !room.crawl && (room.id === foe.room || !!route?.rooms.includes(room.id));
      const pose = (moving, t) => registry.fauna(foe.id, foe.kind, room.id, moving, t);
      assert.equal(!!pose(false, 0), allowed, room.id + '/' + foe.id);
      assert.equal(registry.fauna(foe.id, 'unrelated', room.id, true, .5), null);
      if (!allowed) continue;
      for (const moving of [true, false]) {
        const key = foe.kind === 'xenomorph' ? 'protomorph' : foe.kind;
        const frames = FAUNA_SHEETS[key + (moving ? '-move' : '-idle')].frames;
        for (let i = 0; i <= 4; i++) assert.equal(pose(moving, i / 4).entry, frames[i % 4]);
        for (const invalid of [-1, NaN, Infinity]) assert.equal(pose(moving, invalid), null);
      }
    }
  }
  assert.equal(requests.length, 6);
});

test('A failed or mismatched sheet cannot be partially displayed or retried every frame', () => {
  for (const failure of ['offline', 'wrong-size']) {
    const { registry, requests } = setup(failure);
    for (const { id, kind, room } of placements) {
      for (let i = 0; i < 16; i++) {
        assert.equal(registry.fauna(id, kind, room, true, i / 4), null);
        assert.equal(registry.fauna(id, kind, room, false, i / 4), null);
      }
    }
    assert.equal(requests.length, 6);
  }
});

test('Motion follows the simulation, including pause, re-entry, discontinuity and a blocked animal', () => {
  const { registry } = setup();
  const sandbox = { CovenantRenderer: class {}, CovenantSpritesV011: registry };
  runInNewContext(readFileSync(new URL(runtime + 'sprite-art-v011.js', import.meta.url), 'utf8'), sandbox);
  const e = new CovenantEngine(content, { difficulty: 'explorer' });
  e.enter('burning', '');
  const renderer = new sandbox.CovenantRenderer(null, e);
  renderer.engine = e;
  const animal = e.enemies()[0], sample = () => renderer.faunaPose(animal);
  const before = JSON.stringify(e.state);
  assert.equal(sample().cycle, 'neomorph-idle');
  assert.equal(JSON.stringify(e.state), before);
  const frames = new Set();
  for (let i = 0; i < 65; i++) {
    e.tick(.05, {});
    const pose = sample();
    assert.equal(pose.cycle, 'neomorph-move');
    assert.equal(sample().entry, pose.entry);
    frames.add(pose.entry.id);
  }
  assert.equal(frames.size, 4);
  animal.phase = 'chase';
  e.state.time += .05;
  assert.equal(sample().cycle, 'neomorph-idle');
  animal.x += 250;
  e.state.time += .05;
  assert.equal(sample().cycle, 'neomorph-idle');
  e.state.time -= 1;
  assert.equal(sample().cycle, 'neomorph-idle');
  for (const phase of ['windup', 'lunge', 'captured', 'retreated']) {
    animal.phase = phase;
    assert.equal(sample(), null);
  }
  animal.phase = 'idle';
  animal.pursuit = {};
  assert.equal(sample(), null);
  e.enter('reeds', '');
  assert.equal(sample(), null);
});
