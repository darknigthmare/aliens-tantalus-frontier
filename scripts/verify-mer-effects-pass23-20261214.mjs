/* VFX in the illustrated edition. Reproduce the browser receipt with
 * python3 scripts/qa-mer-effects-pass23-20261214.py --output /path/outside/repo
 * The tests below use the original engine, an Image header reader and a
 * canvas double. The recorded Chromium transforms are checked separately. */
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
const hash = data => createHash('sha256').update(data).digest('hex');
const visual = 'dlc/sea-of-sorrows-visual/';
const assets = new Map(JSON.parse(bytes(visual + 'SPRITE_MANIFEST.json')).assets.map(entry => [entry.id, entry]));
const { vfx } = JSON.parse(bytes('docs/mer-des-chagrins-20261126/VALIDATION_0_10_20.json'));
const rooms = {flame:'s33', impact:'s43', muzzle:'s48', foam:'s37'};
const roles = Object.keys(rooms);
const phases = base => [base + '-rise', base, base + '-fade'];
const ids = draws => draws.map(d => d.id);
const digestPattern = /^[0-9a-f]{64}$/;

test('Mer · each flash and deposit has three distinct registered images', () => {
  const anchors = {foam:'groundAnchor', flame:'emissionAnchor', impact:'impactAnchor', muzzle:'emissionAnchor'};
  const seen = new Set();
  for (const base of roles) for (const id of phases(base)) {
    const entry = assets.get('effects/' + id), a = entry.metadata;
    assert.equal(hash(bytes(entry.path)), entry.sha256);
    assert.ok(!seen.has(entry.sha256) && entry.transparentPixelCount > 0 && entry.visiblePixelCountAlpha8 > 0);
    seen.add(entry.sha256);
    assert.deepEqual(a.pivot, a[anchors[base]]);
    const [x,y,w,h] = a.crop;
    assert.ok(a.pivot[0] >= x && a.pivot[0] < x+w && a.pivot[1] >= y && a.pivot[1] < y+h);
    assert.ok(a.worldHeight > 0 && a.worldHeight <= 50);
    if (id === base) continue;
    assert.equal(a.phase, id.slice(base.length + 1));
    assert.equal(a.stateSource, 'effects/' + base);
    assert.equal(a.facing, assets.get(a.stateSource).metadata.facing);
  }
  assert.equal(seen.size, 12);
});

test('Mer · eight Chromium cycles, contact points, pause, reduced motion and reload', () => {
  assert.equal(vfx.version,'0.10.20');
  assert.deepEqual(vfx.errors, []);
  assert.equal(vfx.cycles.length, 8);
  assert.equal(Object.keys(vfx.captures).length, 24);
  assert.equal(new Set(Object.values(vfx.captures)).size, 24);
  assert.equal(Object.keys(vfx.sources).length, 8);
  for (const mode of ['HYBRID','CLASSIC']) for (const [effect,room] of Object.entries(rooms)) {
    const source = mode + '-' + room + '-' + effect;
    const row = vfx.cycles.find(r => r.source === source);
    assert.deepEqual([row.mode, row.room, row.effect], [mode, room, effect]);
    const baseline = vfx.sources[source];
    assert.match(baseline.save, digestPattern);
    assert.match(baseline.event, digestPattern);
    const sequence = row.steps.flatMap(step => ids(step.draws));
    assert.deepEqual(sequence.filter((v,k) => !k || sequence[k-1] !== v), phases(effect));
    assert.equal(row.steps.at(-1).frame, 'clear');
    assert.deepEqual(row.steps.at(-1).draws, []);
    assert.deepEqual(ids(row.resumed.draws), effect === 'foam' ? ['foam'] : []);
    for (const frame of phases(effect)) {
      const sample = row.steps.find(step => step.frame === frame);
      assert.deepEqual(ids(sample.draws), [frame]);
      assert.match(vfx.captures[mode + '-' + room + '-' + frame + '.png'], digestPattern);
    }
    for (const step of [...row.steps, row.resumed]) {
      assert.ok(step.paused && step.sameSave && step.error <= .002);
      assert.deepEqual(ids(step.reduced), step.draws.map(() => effect));
      assert.ok(step.draws.length <= 1);
      for (const image of [...step.draws, ...step.reduced]) {
        assert.ok(image.inside && image.height > 0 && image.width > 0);
        assert.ok(image.alpha > 0 && image.alpha <= 1);
        assert.deepEqual(image.source, assets.get('effects/' + image.id).metadata.crop);
      }
      for (const image of step.draws) for (const [i,value] of image.anchor.entries())
        assert.ok(Math.abs(value - step.reference[i]) <= .002);
    }
  }
  assert.deepEqual(vfx.blocked, roles.map(id => id + '-rise.png').sort());
  assert.deepEqual(vfx.fallback.map(r => r.effect).sort(), [...roles].sort());
  for (const row of vfx.fallback) {
    assert.equal(row.steps[0].frame, row.effect + '-rise');
    assert.deepEqual(ids(row.steps[0].draws), [row.effect]);
  }
});

async function canvas(missing = false) {
  const draws = [], stack = [];
  const ctx = {
    globalAlpha: 1,
    save() { stack.push(this.globalAlpha); },
    restore() { this.globalAlpha = stack.pop(); },
    translate() {}, scale() {}, rotate() {}, beginPath() {}, ellipse() {}, fill() {}, moveTo() {}, lineTo() {}, stroke() {},
    drawImage(image) {
      if (image.path.startsWith('sprites/effects/')) draws.push(image.path.split('/').pop().slice(0, -4));
    }
  };
  const sandbox = vm.createContext({SoSCore:core, Image:class {
    set src(path) {
      this.path = path;
      if (missing && /effects\/.*-(rise|fade)\.png$/.test(path)) return this.onerror();
      const png = bytes(visual + path);
      this.naturalWidth = png.readUInt32BE(16);
      this.naturalHeight = png.readUInt32BE(20);
      this.onload();
    }
  }});
  for (const file of ['dlc/sea-of-sorrows/src/render.js', visual + 'src/art-pack.js', visual + 'src/png-renderer.js'])
    vm.runInContext(bytes(file).toString(), sandbox);
  await sandbox.SoSPngRenderer.preload(['effects','creatures']);
  return (g, event, effect) => {
    const renderer = Object.assign(Object.create(sandbox.SoSRenderer.prototype),
      {game:g, ctx, unit:1, camera:0, H:800, effects:[]});
    renderer.addEffect(event);
    return (dt, reduced) => {
      draws.length = 0;
      renderer.reduced = reduced;
      const snapshot = g.exportSave();
      if (effect === 'foam') renderer.alien(g.rs.enemies.find(a => a.kind === 'captureAdult'), g.time);
      renderer.drawEffects(dt);
      assert.equal(g.exportSave(), snapshot);
      assert.equal(ctx.globalAlpha, 1);
      assert.equal(stack.length, 0);
      return [...draws];
    };
  };
}

for (const mode of ['HYBRID','CLASSIC']) test('Mer · ' + mode + ' · replay the native event streams on the shipped adapter', async () => {
  // Match events by digest at their exact saved simulation step. Do not
  // synthesize actions or modify the campaign to obtain a wanted outcome.
  const cases = new Map();
  const expected = vfx.cycles.filter(row => row.mode === mode);
  const run = traverse(mode, false, 'exploration', {
    fullTour:true, defensive:true, resumeEach:true, fieldFeatures:true,
    pursuitTour:true, sensorTour:true, lightingTour:true, storageTour:true,
    observeEvents(g, events) {
      for (const row of expected) {
        if (row.room !== g.room.id || cases.has(row.effect)) continue;
        const key = vfx.sources[row.source];
        const event = events.find(e => hash(JSON.stringify(e)) === key.event);
        if (!event) continue;
        const save = g.exportSave();
        if (hash(save) === key.save) cases.set(row.effect, {save,event});
      }
    },
  });
  assert.ok(run.passed && run.rooms.length === 50 && run.objectives === 33);
  assert.equal(cases.size, 4);
  const normal = await canvas(), missing = await canvas(true);
  for (const {effect, steps} of expected) {
    const {save,event} = cases.get(effect);
    const g = new core.Game();
    g.importSave(save);
    g.drainEvents();
    const paint = normal(g,event,effect), fallback = missing(g,event,effect);
    for (const step of steps) {
      for (let i=0; i<step.ticks; i++) {
        g.step(.05, i < step.leftTicks ? {left:true} : {});
        g.drainEvents();
      }
      assert.ok(g.validate(g.state) && !g.state.failed);
      assert.deepEqual(paint(step.elapsed,false), ids(step.draws));
      assert.deepEqual(paint(0,false), ids(step.draws));
      assert.deepEqual(paint(0,true), ids(step.reduced));
      assert.deepEqual(fallback(step.elapsed,false), ids(step.reduced));
    }
  }
});
