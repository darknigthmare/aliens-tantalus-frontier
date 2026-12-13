import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
const runtime = '../modules/covenant/dlc/covenant/';
const { MOTION_SHEETS, WALK_ROOMS, createRegistry } = require(runtime + 'sprite-registry-v011.js');
const { CovenantEngine } = require(runtime + 'core.js');
const content = require(runtime + 'content.js');
const manifest = require('../dlc/covenant/sprites-v011.json');
const shots = Object.values(MOTION_SHEETS);
const urls = new Map(shots.map(s => [s.path, s]));
const folder = 'assets/story/covenant-pass13/';
const scope = { 'daniels-work': 'cryo', daniels: 'landing', 'daniels-eva': 'sailaccess', 'david-young': 'whiteroom' };
const walk = { 'david-necropolis': 'necropolis', 'david-court': 'court' };

function fixture(size = true) {
  const requests = [];
  class ImageClass {
    set src(url) {
      const sheet = urls.get(url);
      requests.push(url);
      if (!size) return this.onerror();
      this.naturalWidth = sheet.width + (size === 'bad' ? 1 : 0);
      this.naturalHeight = sheet.height;
      this.onload();
    }
  }
  return { registry: createRegistry({ ImageClass, manifest }), requests };
}

test('Eleven reviewed sheets keep 88 distinct source rectangles and the original foot line', () => {
  assert.deepEqual(Object.keys(MOTION_SHEETS).sort(), [...Object.keys(scope), 'david', 'lope', 'ankor', 'cole', 'ledward', 'hallett', 'rosenthal'].sort());
  assert.deepEqual(readdirSync(join(root, folder)).sort(), shots.map(s => s.id + '.png').sort());
  for (const sheet of shots) {
    assert.equal(sheet.path, '/' + folder + sheet.id + '.png');
    const png = readFileSync(join(root, sheet.path));
    assert.equal(png.length, sheet.bytes);
    assert.equal(createHash('sha256').update(png).digest('hex'), sheet.sha256);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[25]], [sheet.width, sheet.height, 6]);
    assert.equal(sheet.frames.length, 8);
    assert.equal(new Set(sheet.frames.map(f => f.id)).size, 8);
    const sizes = [];
    for (const frame of sheet.frames) {
      const [l, t, r, b] = frame.alphaBounds;
      assert.ok(0 <= l && l < frame.anchor[0] && frame.anchor[0] < r && r <= sheet.width);
      assert.ok(t >= 0 && t < b && b <= sheet.height && b === frame.anchor[1]);
      assert.equal(frame.sourceFacing, 1);
      sizes.push(frame.logicalHeight / (b - t));
      for (const other of sheet.frames) {
        if (frame === other) continue;
        const [x, y, w, h] = other.alphaBounds;
        assert.ok(x >= r || w <= l || y >= b || h <= t);
      }
    }
    assert.ok(Math.max(...sizes) - Math.min(...sizes) < 1e-8);
  }
});

test('Run scope matches each active walking costume and rejects crawl rooms and other roles', () => {
  const { registry, requests } = fixture();
  for (const [key, example] of Object.entries(scope)) {
    const engine = new CovenantEngine(content, { difficulty: 'explorer' });
    engine.enter(example, '');
    const player = engine.state.player, start = player.x;
    engine.tick(1 / 60, { right: true, run: true });
    assert.ok(player.x > start && engine.motion.moving && engine.motion.run);
    assert.equal(engine.appearance(player, 'daniels').id, key);
    assert.ok(WALK_ROOMS[key].includes(example));
    for (const room of content.rooms) {
      const sprite = registry.motionSheet(key, 'run', room.id, 0);
      assert.equal(!!sprite, WALK_ROOMS[key].includes(room.id) && !room.crawl);
    }
    for (const state of ['walk', 'idle', 'crawl']) assert.equal(registry.motionSheet(key, state, example, 0), null);
    assert.equal(registry.motionSheet(key, 'run', example, 0, 'david-court'), null);
    for (const t of [-1, NaN, Infinity]) assert.equal(registry.motionSheet(key, 'run', example, t), null);
    const { frames, fps } = MOTION_SHEETS[key];
    for (let i = 0; i <= 8; i++) {
      assert.equal(registry.motionSheet(key, 'run', example, (i + .5) / fps).entry, frames[i % 8]);
    }
  }
  assert.equal(requests.length, 4);
});

test('Only the two live patrol identities can select David’s walking sheet', () => {
  const { registry, requests } = fixture();
  for (const [id, room] of Object.entries(walk)) {
    const e = new CovenantEngine(content, { difficulty: 'explorer' });
    e.enter(room, '');
    const actor = e.crew().find(a => a.id === id);
    const x = actor.x;
    for (let i = 0; i < 300; i++) e.tick(1 / 60, {});
    assert.ok(actor.x > x && actor.phase === 'walk');
    for (const other of [...Object.keys(walk), 'weyland-opening', null]) {
      assert.equal(!!registry.motionSheet('david', 'walk', room, 0, other), id === other);
    }
    assert.equal(registry.motionSheet('david', 'run', room, 0, id), null);
    if (room === 'necropolis') {
      e.enter('court', '');
      e.enter(room, '');
      assert.ok(!e.crew().some(a => a.id === id));
    }
  }
  assert.equal(requests.length, 1);
});

test('Blocked or wrongly sized images stay on native rendering without request loops', () => {
  for (const value of [false, 'bad']) {
    const { registry, requests } = fixture(value);
    for (let step = 0; step < 16; step++) {
      for (const [key, room] of Object.entries(scope)) assert.equal(registry.motionSheet(key, 'run', room, step / 14), null);
      assert.equal(registry.motionSheet('david', 'walk', 'court', step / 8, 'david-court'), null);
    }
    assert.equal(requests.length, 5);
    assert.ok(registry.inspect().images.every(a => a.status === (value ? 'invalid-size' : 'unavailable')));
  }
});

test('Recovered expedition sheets cannot replace a patrol on the map', () => {
  const { registry, requests } = fixture();
  const archive = shots.filter(row => row.consumer === 'archive');
  assert.equal(archive.length, 6);
  for (const sheet of archive) {
    const name = sheet.id.slice(0, -5);
    const actorId = name + (name === 'lope' ? '-landing' : '-expedition');
    assert.ok(content.codex.some(row => row.id === 'voice-' + actorId));
    for (const room of content.rooms) {
      assert.equal(registry.motionSheet(name, 'walk', room.id, 0, actorId), null);
      assert.equal(registry.motionSheet(name, 'run', room.id, 0), null);
    }
  }
  assert.deepEqual(requests, []);
});
