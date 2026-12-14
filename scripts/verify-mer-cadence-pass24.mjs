/* Rebuild the comparison with python3 scripts/qa-mer-cadence-pass24.py --output /outside/repo.
 * The Node replay exercises the current renderer without Git or a browser. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const core = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const visual = 'dlc/sea-of-sorrows-visual/';
const receipt = n => JSON.parse(bytes('docs/mer-des-chagrins-20261126/VALIDATION_0_10_' + n + '.json')).vfx;
const prior = receipt(20);
const report = receipt(21);
const rates = [20, 24, 25, 30, 50, 60, 90, 120, 144];
const modes = ['HYBRID', 'CLASSIC'];
const roles = ['flame', 'impact', 'muzzle'];
const phases = role => [role + '-rise', role, role + '-fade'];
const byId = rows => rows.map(row => row.id);

test('Mer · Chromium comparison covers nine intervals in both modes with no changes above 24 fps', () => {
  assert.equal(report.version, '0.10.21');
  assert.equal(report.reference, '305503edb82039d5a943f4e13918205e30092c62');
  assert.equal(report.beforeSha256, 'adae5bb60b42bba228322e826e54609fff625bf39555e99345801bce1ad7be78');
  assert.match(report.afterSha256, /^[a-f0-9]{64}$/);
  assert.deepEqual(report.rates, rates);
  assert.deepEqual(report.errors, []);
  assert.equal(report.cycles.length, 54);
  assert.equal(Object.keys(report.sources).length, 6);
  assert.equal(Object.keys(report.captures).length, 12);
  assert.equal(new Set(Object.values(report.captures)).size, 12);
  for (const mode of modes) for (const effect of roles) for (const fps of rates) {
    const row = report.cycles.find(r => r.mode === mode && r.effect === effect && r.fps === fps);
    assert.ok(row?.sameSave && row?.paused && row?.reduced);
    assert.equal(row.source, [mode, row.room, effect].join('-'));
    assert.deepEqual(report.sources[row.source], prior.sources[row.source]);
    const expected = phases(effect);
    assert.deepEqual(byId(row.after), expected);
    if (fps >= 25 || effect === 'impact') assert.deepEqual(row.after, row.before);
    else {
      assert.deepEqual(row.after.map(p => p.frames), [1, 1, 1]);
      const old = fps === 20 ? expected.slice(1) : [expected[0], expected[2]];
      assert.deepEqual(byId(row.before), old);
      assert.deepEqual(row.before.map(p => p.frames), [1, fps === 20 ? 1 : 2]);
      if (mode === 'HYBRID') for (const id of expected)
        assert.match(report.captures[[mode, row.room, id, fps].join('-') + '.png'], /^[a-f0-9]{64}$/);
    }
  }
  assert.equal(report.cycles.filter(row => row.before.length === 3).length, 46);
});

async function canvas(missing = false) {
  const box = vm.createContext({ SoSCore:core, Image:class {
    set src(path) {
      this.id = path.split('/').pop().slice(0, -4);
      if (missing && this.id.endsWith('-rise')) return this.onerror();
      const png = bytes(visual + path);
      this.naturalWidth = png.readUInt32BE(16);
      this.naturalHeight = png.readUInt32BE(20);
      this.onload();
    }
  }});
  for (const path of ['dlc/sea-of-sorrows/src/render.js', visual + 'src/art-pack.js', visual + 'src/png-renderer.js'])
    vm.runInContext(bytes(path).toString(), box);
  await box.SoSPngRenderer.preload(['effects']);
  return (game, event) => {
    const stack = [], draws = [];
    const ctx = {
      globalAlpha:1,
      save() { stack.push(this.globalAlpha); },
      restore() { this.globalAlpha = stack.pop(); },
      translate() {}, scale() {}, rotate() {}, beginPath() {}, ellipse() {}, fill() {}, moveTo() {}, lineTo() {}, stroke() {},
      drawImage(image) { draws.push({id:image.id, alpha:this.globalAlpha}); },
    };
    const r = Object.assign(Object.create(box.SoSRenderer.prototype), {game, ctx, unit:1, camera:0, H:800, effects:[]});
    r.addEffect(event);
    return (dt, reduced = false) => {
      draws.length = 0;
      r.reduced = reduced;
      r.drawEffects(dt);
      assert.equal(ctx.globalAlpha, 1);
      assert.equal(stack.length, 0);
      assert.equal(draws.length, r.effects.length);
      return draws[0];
    };
  };
}

function replay(draw, intervals) {
  const sequence = [];
  for (let i = 0; i < 50; i++) {
    const step = draw(intervals[i % intervals.length]);
    assert.deepEqual(draw(0), step);
    if (!step) return sequence;
    if (!Math.round(step.alpha * 1000)) continue; // Same precision as the Chromium observer.
    if (sequence.at(-1)?.id === step.id) sequence.at(-1).frames++;
    else sequence.push({id:step.id, frames:1});
  }
  assert.fail('Presentation queue did not clear');
}

for (const mode of modes) test('Mer · ' + mode + ' · native interval replay, jitter, pause, fallback and time jumps', async () => {
  const records = new Map();
  const sources = prior.cycles.filter(r => r.mode === mode && roles.includes(r.effect));
  const run = traverse(mode, false, 'exploration', {
    fullTour:true, defensive:true, resumeEach:true, fieldFeatures:true,
    pursuitTour:true, sensorTour:true, lightingTour:true, storageTour:true,
    observeEvents(g, events) {
      for (const row of sources) {
        if (row.room !== g.room.id || records.has(row.effect)) continue;
        const key = prior.sources[row.source];
        const event = events.find(e => sha(JSON.stringify(e)) === key.event);
        if (!event) continue;
        const save = g.exportSave();
        if (sha(save) === key.save) records.set(row.effect, {save, event, key});
      }
    },
  });
  assert.ok(run.passed && run.rooms.length === 50 && run.objectives === 33);
  assert.equal(records.size, 3);
  const create = await canvas(), missing = await canvas(true);
  for (const [effect, {save, event, key}] of records) {
    const game = new core.Game();
    game.importSave(save);
    const initial = game.exportSave();
    for (const fps of rates) {
      const row = report.cycles.find(r => r.mode === mode && r.effect === effect && r.fps === fps);
      assert.deepEqual(replay(create(game, event), [1 / fps]), row.after);
    }
    if (effect !== 'impact') {
      for (const plan of [[.04, .05, .04], [.04, .042, .05], [.05, .02, .05], [.016, .033, .045]]) {
        assert.deepEqual(byId(replay(create(game, event), plan)), phases(effect));
      }
      assert.equal(create(game, event)(.2), undefined);
      const still = create(game, event), fallback = missing(game, event);
      for (const frame of [1, 2, 3]) {
        const a = still(.05, true), b = fallback(.05);
        assert.equal(a?.alpha, b?.alpha);
        if (frame === 3) assert.equal(a, undefined);
        else {
          assert.equal(a.id, effect);
          assert.equal(b.id, frame === 1 ? effect : effect + '-fade');
        }
      }
      assert.equal(still(0, true), undefined);
      assert.equal(fallback(0), undefined);
    }
    assert.equal(game.exportSave(), initial);
    assert.equal(sha(JSON.stringify(event)), key.event);
  }
});
