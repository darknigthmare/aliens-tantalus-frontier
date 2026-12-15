import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdtemp, readFile, mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { buildRiverOfPainVisuals, renderRiverOfPainVisuals, RIVER_ORIGINAL_SHA256 } from './build-river-of-pain-visuals.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dlc = join(root, 'dlc/fleuve-de-la-douleur');
const src = join(dlc, 'src/river-of-pain'), visual = join(dlc, 'visual-v1');
const require = createRequire(import.meta.url);
const { validateManifest, createRegistry, propLayouts, decorativeMounts } = require(join(visual, 'sprite-loader.js'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const empty = () => ({ schema: 1, id: 'river-of-pain-visual-v1', assets: [] });
function asset(overrides = {}) {
  return { id: 'brackett-idle', file: 'assets/brackett-idle.png', targetIds: ['brackett'],
    category: 'person', pose: 'idle', facing: 1, height: 90,
    bounds: { x: 10, y: 10, w: 80, h: 180 }, anchor: { x: 50, y: 190 },
    weapon: 'pulse', state: 'normal', fidelity: { status: 'test-fixture', note: 'Synthetic unit fixture, not production art.' },
    sha256: 'a'.repeat(64), ...overrides };
}
function propAsset(kind, overrides = {}) {
  return asset({ id: 'prop-' + kind, file: 'assets/prop-' + kind + '.png', targetIds: [kind],
    category: 'prop', pose: 'static', facing: 0, weapon: 'none', height: propLayouts[kind].height,
    ...overrides });
}
class FakeImage {
  constructor() { this.naturalWidth = 100; this.naturalHeight = 200; }
  set src(value) { this.url = value; queueMicrotask(() => this.onload && this.onload()); }
  get src() { return this.url; }
  decode() { return Promise.resolve(); }
}
function canvas(recordStyles = false) {
  const calls = [], stack = [];
  const drawingStyles = new Set(['fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'font', 'textAlign']);
  const state = { fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1,
    globalAlpha: 1, font: '10px sans-serif', textAlign: 'start' };
  const snapshot = () => Object.fromEntries([...drawingStyles].map(key => [key, state[key]]));
  const context = new Proxy(state, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'createLinearGradient' || key === 'createRadialGradient')
        return () => ({ addColorStop() {} });
      return (...args) => {
        const call = { method: key, args };
        if (key === 'save') stack.push(snapshot());
        else if (key === 'restore' && stack.length) Object.assign(target, stack.pop());
        else if (key === 'fillText') call.styles = snapshot();
        calls.push(call);
      };
    },
    set(target, key, value) {
      target[key] = value;
      if (recordStyles && drawingStyles.has(key)) calls.push({ method: 'set:' + key, args: [value] });
      return true;
    }
  });
  return { calls, context, canvasState: () => ({ styles: snapshot(), depth: stack.length }),
    element: { getContext: () => context,
    getBoundingClientRect: () => ({ width: 1440, height: 810 }) } };
}
const beforeRender = ['data.js', 'colony.js', 'exploration.js', 'passages.js', 'life.js',
  'defense.js', 'ducts.js', 'mobility.js', 'armory.js', 'core.js', 'persistence.js', 'render.js'];
const afterRender = ['architecture.js', 'field-visuals.js', 'passage-visuals.js', 'life-visuals.js',
  'life-ui.js', 'defense-visuals.js', 'defense-ui.js', 'ducts-visuals.js', 'ducts-ui.js',
  'mobility-visuals.js', 'mobility-ui.js', 'fidelity-visuals.js', 'fidelity-ui.js'];
async function runtime(assets = [], document = null, { ImageClass = FakeImage, recordStyles = false } = {}) {
  const doc = document || { baseURI: 'https://example.test/dlc/fleuve-de-la-douleur/visual-v1/JOUER.html',
    querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
  const context = vm.createContext({ URL, Promise, Image: ImageClass, document: doc,
    ROP_SPRITE_MANIFEST: { ...empty(), assets }, devicePixelRatio: 1 });
  const load = async (directory, file) => vm.runInContext(await readFile(join(directory, file), 'utf8'),
    context, { filename: file });
  await load(visual, 'sprite-loader.js');
  for (const file of beforeRender) await load(src, file);
  await load(visual, 'creature-png.js');
  for (const file of afterRender) await load(src, file);
  const nativePerson = context.ROP_Renderer.prototype.person;
  const nativeResident = context.ROP_Renderer.prototype.resident;
  const nativeLifeDraws = context.ROP_Renderer.prototype.lifeDraws;
  await load(visual, 'actors-props-png.js');
  await context.ROP_SPRITES.settled;
  const surface = canvas(recordStyles), renderer = new context.ROP_Renderer(surface.element);
  renderer.fidelitySim = new context.ROP_CORE.Simulation();
  renderer.fidelitySim.s.character = 'brackett';
  return { ...surface, context, renderer, nativePerson, nativeResident, nativeLifeDraws,
    sim: renderer.fidelitySim };
}
const pngs = calls => calls.filter(call => call.method === 'drawImage');
const words = calls => calls.filter(call => call.method === 'fillText').map(call => call.args[0]);
const person = changes => ({ x: 330, z: .7, facing: 1, walk: 0, hp: 100, ...changes });
const roomProps = context => context.ROP_DATA.rooms.flatMap(room => room.props.map(prop => ({ room, prop })));
const decorative = prop => !prop.collidable && !prop.footprint;

// Independent measurements of the frozen native Canvas geometry, before any
// PNG is selected. All admitted prop bodies use this flat local transform.
// Text and the shared floor shadow are separate from the measured body.
function nativeBodyBounds(calls, kind) {
  const points = [];
  for (const { method, args } of calls) {
    const [x, y, a, b] = args;
    // The beacon bloom is an unbounded light surface, not its solid body.
    if (method === 'fillRect' && x === -70 && y === -206 && a === 140 && b === 140) continue;
    if (method === 'fillRect' || method === 'strokeRect') points.push([x, y], [x + a, y + b]);
    else if (method === 'moveTo' || method === 'lineTo') points.push([x, y]);
    else if (method === 'arc') points.push([x - a, y - a], [x + a, y + a]);
    else if (method === 'ellipse') {
      if (x === 0 && y === 1 && a === 45 && b === 7) continue;
      points.push([x - a, y - b], [x + a, y + b]);
    }
    if (method === 'quadraticCurveTo' && kind === 'pipe-elbow') {
      // The monotone bend stays within the turn and the straight sections.
      // Only its horizontal outer stroke extends beyond the other bounds.
      assert.deepEqual(points, [[-60, -136], [17, -136]]);
      assert.deepEqual(args, [38, -136, 38, -114]);
      points.push([17, y - 18 / 2], [a, b]);
      continue;
    }
    assert.ok(!['rotate', 'transform', 'bezierCurveTo', 'quadraticCurveTo'].includes(method),
      'A newly complex body needs a new independent geometry measurement.');
  }
  assert.ok(points.length > 0, 'The native reference contains a visible body.');
  return { left: Math.min(...points.map(point => point[0])), right: Math.max(...points.map(point => point[0])),
    top: Math.min(...points.map(point => point[1])), bottom: Math.max(...points.map(point => point[1])) };
}

// Inject a failure in the fixture's Canvas boundary, not in the registry API.
// The native call stream is captured independently from a runtime with no PNGs.
function verifyNativeAfterCanvasError(fixture, draw, nativeCalls) {
  const ctx = fixture.renderer.ctx;
  const originalSave = ctx.save, originalRestore = ctx.restore, originalDraw = ctx.drawImage;
  let depth = 0, failedDepth = 0, attempts = 0;
  ctx.save = function (...args) { depth++; return originalSave.apply(this, args); };
  ctx.restore = function (...args) {
    assert.ok(depth > 0, 'No Canvas restore underflow.');
    depth--; return originalRestore.apply(this, args);
  };
  ctx.drawImage = function (...args) {
    attempts++; failedDepth = depth;
    originalDraw.apply(this, args);
    throw new Error('Injected Canvas drawImage failure');
  };
  const before = JSON.stringify(fixture.sim.s);
  fixture.calls.length = 0;
  assert.doesNotThrow(draw);
  assert.equal(attempts, 1, 'Exactly one PNG draw was attempted.');
  assert.equal(depth, 0, 'The Canvas stack is restored after the failed draw and native fallback.');
  const failedAt = fixture.calls.findIndex(call => call.method === 'drawImage');
  const afterFailure = fixture.calls.slice(failedAt + 1);
  assert.deepEqual(afterFailure.slice(0, failedDepth).map(call => call.method),
    Array(failedDepth).fill('restore'), 'All PNG transforms are restored before the native body begins.');
  assert.equal(JSON.stringify(afterFailure.slice(failedDepth)), JSON.stringify(nativeCalls),
    'One complete native draw follows the failure, with no missing or duplicate geometry.');
  const entry = fixture.context.ROP_SPRITES.entries[0];
  assert.equal(entry.status, 'error');
  assert.match(entry.error, /Injected Canvas drawImage failure/);
  fixture.calls.length = 0;
  draw();
  assert.equal(attempts, 1, 'A failed PNG is not retried or retained as a frozen pose.');
  assert.equal(pngs(fixture.calls).length, 0);
  assert.equal(JSON.stringify(fixture.calls), JSON.stringify(nativeCalls));
  assert.equal(depth, 0);
  assert.equal(JSON.stringify(fixture.sim.s), before, 'Fallback does not modify simulation or save state.');
}

test('manifest declares one whole PNG and refuses ambiguous coverage, paths and unsupported poses', () => {
  assert.equal(validateManifest({ ...empty(), assets: [asset()] }).assets.length, 1);
  assert.throws(() => validateManifest({ ...empty(), assets: [asset({ file: 'assets/../original.png' })] }), /paths/);
  assert.throws(() => validateManifest({ ...empty(), assets: [asset(), asset({ id: 'duplicate-coverage' })] }), /ambiguous/);
  assert.throws(() => validateManifest({ ...empty(), assets: [asset({ pose: 'walk' })] }), /unsupported/);
  assert.throws(() => validateManifest({ ...empty(), assets: [asset({ anchor: { x: 200, y: 190 } })] }), /anchor/);
  assert.equal(validateManifest({ ...empty(), assets: [asset({ id: 'cell', targetIds: ['cell'],
    category: 'item', pose: 'inventory', facing: 0, weapon: 'none' })] }).assets.length, 1);
  assert.throws(() => validateManifest({ ...empty(), assets: [asset({ id: 'unknown-item', targetIds: ['free-health'],
    category: 'item', pose: 'inventory', facing: 0, weapon: 'none' })] }), /native life item/);
  assert.throws(()=>validateManifest({...empty(),assets:[asset({state:'dead'})]}),/native creature dead/);
  assert.throws(()=>validateManifest({...empty(),assets:[asset({category:'creature',targetIds:['invented'],weapon:'none',state:'dead'})]}),/native creature dead/);
});

test('alpha bounds calibrate size, foot anchor stays at the projected point and mirroring draws the whole image', async () => {
  const registry = createRegistry({ ...empty(), assets: [asset()] },
    { Image: FakeImage, baseURL: 'file:///game/visual-v1/JOUER.html' });
  await registry.settled;
  const entry = registry.select({ category: 'person', targetId: 'brackett', pose: 'idle',
    weapon: 'pulse', state: 'normal', facing: -1 });
  const { context, calls } = canvas();
  registry.draw(context, entry, { x: 400, y: 600, scale: 2, facing: -1 });
  assert.deepEqual(calls.find(call => call.method === 'translate').args, [400, 600]);
  assert.deepEqual(calls.find(call => call.method === 'scale').args, [-2, 2]);
  assert.deepEqual(pngs(calls)[0].args.slice(1), [-25, -95, 50, 100]);
  assert.equal(pngs(calls)[0].args.length, 5, 'No source cell is cropped from an atlas.');
  assert.equal(-95 + asset().anchor.y * .5, 0, 'Authored foot anchor is the local origin.');
  assert.equal(entry.image.src, 'file:///game/visual-v1/assets/brackett-idle.png');
});

test('failed decoding and dimension mismatch select no image and remain safe fallbacks', async () => {
  class Failed extends FakeImage { decode() { return Promise.reject(new Error('decode failed')); } }
  const query = { category: 'person', targetId: 'brackett', pose: 'idle', weapon: 'pulse', state: 'normal', facing: 1 };
  const failed = createRegistry({ ...empty(), assets: [asset()] }, { Image: Failed, baseURL: 'https://example.test/' });
  await failed.settled;
  assert.equal(failed.select(query), null);
  assert.match(failed.entries[0].error, /decode failed/);
  const oversized = createRegistry({ ...empty(), assets: [asset({ bounds: { x: 0, y: 0, w: 200, h: 200 } })] },
    { Image: FakeImage, baseURL: 'https://example.test/' });
  await oversized.settled;
  assert.equal(oversized.select(query), null);
});

test('large manifests bound image requests and decodes, and a failed image does not stall the queue', async () => {
  const images = [], announcements = [];
  let inFlight = 0, peak = 0;
  class DeferredImage extends FakeImage {
    set src(value) {
      this.url = value;
      inFlight++;
      peak = Math.max(peak, inFlight);
      images.push(this);
      queueMicrotask(() => this.onload());
    }
    get src() { return this.url; }
    decode() {
      return new Promise((resolve, reject) => {
        this.completeDecode = error => {
          assert.equal(this.finished, undefined, 'Each synthetic decode completes once.');
          this.finished = true;
          inFlight--;
          if (error) reject(error); else resolve();
        };
      });
    }
  }
  const assets = Array.from({ length: 11 }, (_, index) => asset({
    id: 'queued-' + index, file: 'assets/queued-' + index + '.png', targetIds: ['queued-' + index]
  }));
  const registry = createRegistry({ ...empty(), assets },
    { Image: DeferredImage, baseURL: 'https://example.test/visual-v1/JOUER.html' });
  registry.subscribe(entry => announcements.push(entry.asset.id));
  await new Promise(setImmediate);
  assert.equal(images.length, 4, 'Only the first four sources are requested before a decode finishes.');
  assert.equal(registry.entries.filter(entry => entry.image === null).length, 7);
  while (announcements.length < assets.length) {
    const pending = images.filter(image => !image.finished);
    assert.ok(pending.length > 0 && pending.length <= 4);
    for (const image of pending) image.completeDecode(image.src.endsWith('queued-1.png')
      ? new Error('Synthetic decode failure') : null);
    await new Promise(setImmediate);
  }
  const result = await registry.settled;
  assert.equal(result, registry.entries, 'Settled retains the original ordered registry result.');
  assert.equal(peak, 4);
  assert.equal(inFlight, 0);
  assert.deepEqual(images.map(image => image.src.split('/').at(-1)), assets.map(entry => entry.file.split('/').at(-1)));
  assert.deepEqual(announcements.toSorted(), assets.map(entry => entry.id).toSorted(),
    'Every entry is announced once; asynchronous completion order is not constrained.');
  assert.equal(registry.entries[1].status, 'error');
  assert.match(registry.entries[1].error, /Synthetic decode failure/);
  assert.equal(registry.entries.filter(entry => entry.status === 'ready').length, 10);
  assert.deepEqual(await createRegistry(empty()).settled, []);
});

test('bounded render textures preserve the complete source proportions, URL and authored anchor', async () => {
  let source, request, bitmapClosed = false;
  class FullResolutionImage extends FakeImage {
    constructor() { super(); this.naturalWidth = 1600; this.naturalHeight = 800; source = this; }
    removeAttribute(name) { assert.equal(name, 'src'); this.released = true; this.url = ''; }
  }
  const bitmap = { width: 1024, height: 512, close() { bitmapClosed = true; } };
  const media = asset({ bounds: { x: 100, y: 100, w: 1200, h: 600 }, anchor: { x: 700, y: 700 } });
  const registry = createRegistry({ ...empty(), assets: [media] }, {
    Image: FullResolutionImage, baseURL: 'https://example.test/visual-v1/JOUER.html',
    async createImageBitmap(image, options) { assert.equal(image, source); request = options; return bitmap; }
  });
  await registry.settled;
  const entry = registry.entries[0];
  assert.equal(entry.status, 'ready');
  assert.equal(entry.image, bitmap);
  assert.deepEqual(request, { resizeWidth: 1024, resizeHeight: 512, resizeQuality: 'high' });
  assert.deepEqual(entry.texture, { width: 1024, height: 512, sourceWidth: 1600, sourceHeight: 800 });
  assert.equal(entry.image.src, 'https://example.test/visual-v1/assets/brackett-idle.png');
  assert.deepEqual([entry.image.naturalWidth, entry.image.naturalHeight], [1600, 800]);
  assert.equal(source.released, true, 'The full decoded source is released after its bounded texture is retained.');
  assert.equal(source.onload, null); assert.equal(source.onerror, null);
  const surface = canvas();
  assert.equal(registry.draw(surface.context, entry, { x: 400, y: 600, scale: 2, facing: 1 }), true);
  assert.deepEqual(pngs(surface.calls)[0].args, [bitmap, -105, -105, 240, 120]);
  assert.equal(bitmapClosed, false);
  surface.context.drawImage = () => { throw new Error('Synthetic texture draw failure'); };
  assert.equal(registry.draw(surface.context, entry, { x: 0, y: 0, scale: 1, facing: 1 }), false);
  assert.equal(bitmapClosed, true);
  assert.equal(entry.status, 'error');
});

test('texture preparation refuses invalid source bounds and bad bitmap dimensions without hiding failures', async () => {
  let bitmapCalls = 0, closed = false;
  const oversized = createRegistry({ ...empty(), assets: [asset({ bounds: { x: 0, y: 0, w: 200, h: 200 } })] }, {
    Image: FakeImage, baseURL: 'https://example.test/',
    async createImageBitmap() { bitmapCalls++; throw new Error('Must not resize invalid source bounds.'); }
  });
  await oversized.settled;
  assert.equal(bitmapCalls, 0);
  assert.equal(oversized.entries[0].status, 'error');
  const invalid = createRegistry({ ...empty(), assets: [asset()] }, {
    Image: FakeImage, baseURL: 'https://example.test/',
    async createImageBitmap() { return { width: 99, height: 200, close() { closed = true; } }; }
  });
  await invalid.settled;
  assert.equal(invalid.entries[0].status, 'error');
  assert.match(invalid.entries[0].error, /texture dimensions differ/);
  assert.equal(closed, true);
  const rejected = createRegistry({ ...empty(), assets: [asset()] }, {
    Image: FakeImage, baseURL: 'https://example.test/',
    async createImageBitmap() { throw new Error('Synthetic bitmap rejection'); }
  });
  await rejected.settled;
  assert.equal(rejected.entries[0].status, 'error');
  assert.match(rejected.entries[0].error, /Synthetic bitmap rejection/);
});

test('a Canvas PNG exception restores the complete native person once and leaves the context balanced', async () => {
  const baseline = await runtime(), body = person();
  baseline.calls.length = 0;
  baseline.renderer.person(body, 'anne', false);
  assert.ok(baseline.calls.some(call => call.method === 'lineTo'), 'The reference contains a real native body.');
  const fixture = await runtime([asset({ id: 'anne-idle', targetIds: ['anne'], weapon: 'none' })]);
  const before = JSON.stringify(body);
  verifyNativeAfterCanvasError(fixture, () => fixture.renderer.person(body, 'anne', false), baseline.calls);
  assert.equal(JSON.stringify(body), before);
});

test('a Canvas PNG exception restores the native resident, tool and labels exactly once', async () => {
  const baseline = await runtime();
  const definition = baseline.context.ROP_DATA.life.residents.find(row => row.id === 'vale');
  const body = person({ x: baseline.sim.s.player.x + 60, wait: 1, alarm: 0 });
  baseline.calls.length = 0;
  baseline.renderer.resident(body, definition, baseline.sim);
  assert.ok(words(baseline.calls).includes(definition.name));
  assert.ok(baseline.calls.some(call => call.method === 'lineTo'), 'The reference includes the professional tool.');
  const fixture = await runtime([asset({ id: 'vale-idle', targetIds: ['vale'], weapon: 'none', accessory: 'tools' })]);
  const before = JSON.stringify(body);
  verifyNativeAfterCanvasError(fixture,
    () => fixture.renderer.resident(body, definition, fixture.sim), baseline.calls);
  assert.equal(JSON.stringify(body), before);
});

test('a Canvas PNG exception restores a real noncollidable prop once and preserves its world state', async () => {
  const baseline = await runtime();
  const room = baseline.context.ROP_DATA.rooms.find(row => row.id === 'armory');
  const prop = room.props.find(row => row.kind === 'case' && !row.collidable && !row.footprint);
  assert.ok(prop, 'Exercise a real prop eligible for PNG replacement.');
  baseline.calls.length = 0;
  baseline.renderer.prop(prop, room, baseline.sim.s);
  assert.ok(baseline.calls.some(call => call.method === 'fillRect'), 'The reference contains the original crate.');
  const fixture = await runtime([asset({ id: 'armory-case', targetIds: ['case'],
    category: 'prop', pose: 'static', facing: 0, weapon: 'none' })]);
  const before = JSON.stringify(prop);
  verifyNativeAfterCanvasError(fixture, () => fixture.renderer.prop(prop, room, fixture.sim.s), baseline.calls);
  assert.equal(JSON.stringify(prop), before);
});

test('covered idle player uses a PNG while motion, aim, missing crouch/stowed and reload retain original body', async () => {
  const { renderer, calls, sim } = await runtime([asset()]);
  const before = JSON.stringify(sim.s);
  renderer.person(person(), 'brackett', true);
  assert.equal(pngs(calls).length, 1);
  for (const body of [person({ x: 350, walk: .3 }), person({ x: 350, walk: .3, aim: { x: 1, z: 0 } }),
    person({ x: 350, walk: .3, crouch: true }), person({ x: 350, walk: .3, stowed: true }),
    person({ x: 350, walk: .3, reload: 1 })]) {
    calls.length = 0; renderer.person(body, 'brackett', true);
    assert.equal(pngs(calls).length, 0);
  }
  calls.length = 0; renderer.person(person({ x: 350, walk: .3 }), 'brackett', true);
  assert.equal(pngs(calls).length, 1, 'An accumulated walk phase does not freeze the actor in a moving state after stopping.');
  assert.equal(JSON.stringify(sim.s), before, 'Presentation did not mutate simulation or save state.');
});

test('a baked M41A body is never displayed with M240 selected; an explicitly covered pose can be used', async () => {
  const { renderer, calls, sim } = await runtime([asset(),
    asset({ id: 'brackett-crouch', file: 'assets/brackett-crouch.png', pose: 'crouch', height: 65 })]);
  renderer.person(person({ crouch: true }), 'brackett', true);
  assert.equal(pngs(calls).length, 1);
  sim.s.armory.kits.brackett.selected = 'flame';
  calls.length = 0; renderer.person(person(), 'brackett', true);
  assert.equal(pngs(calls).length, 0);
});

test('Brackett and Paris use their own crouched PNG only while stationary with the weapon put away', async () => {
  const manifest = JSON.parse(await readFile(join(visual, 'sprite-manifest.json'), 'utf8'));
  const admitted = manifest.assets.filter(row => ['brackett-crouch-stowed-right', 'paris-crouch-stowed-right'].includes(row.id));
  assert.equal(admitted.length, 2);
  class RealPoseImage extends FakeImage {
    constructor() { super(); this.naturalWidth = 1207; this.naturalHeight = 1303; }
  }
  for (const id of ['brackett', 'paris']) {
    const subject = await runtime(admitted, null, { ImageClass: RealPoseImage });
    const { renderer, calls, sim } = subject;
    sim.s.character = id;
    const before = JSON.stringify(sim.s), body = person({ crouch: true, stowed: true });
    renderer.person(body, id, true);
    assert.equal(pngs(calls).length, 1);
    assert.ok(pngs(calls)[0].args[0].src.endsWith('/' + id + '-crouch-stowed-right.png'));
    for (const facing of [-1, 1]) {
      calls.length = 0; renderer.person({ ...body, facing }, id, true);
      assert.equal(pngs(calls).length, 1);
      const pose = admitted.find(row => row.targetIds.includes(id)), draw = pngs(calls)[0].args;
      assert.ok(Math.abs((draw[2] + pose.anchor.y * draw[4] / 1303)) < 1e-9,
        'The complete PNG keeps its measured opaque boot baseline at the physical support point');
    }
    for (const changes of [{ stowed: false }, { crouch: false }, { reload: 1 }, { hurt: 1 }, { hp: 0 },
      { aim: { x: 1, z: 0 } }, { x: 350, walk: .3 }]) {
      calls.length = 0; renderer.person({ ...body, ...changes }, id, true);
      assert.equal(pngs(calls).length, 0, 'Uncovered physical/action state retains the original renderer');
    }
    calls.length = 0; renderer.person({ ...body, x: 350, walk: .3 }, id, true);
    assert.equal(pngs(calls).length, 1, 'A stopped actor resumes the crouched pose despite its accumulated walk phase');
    assert.equal(JSON.stringify(sim.s), before, 'Drawing the pose never changes the simulation or saved state');
    const pose = admitted.find(row => row.targetIds.includes(id));
    assert.ok(Math.abs(pose.height - (subject.context.ROP_DATA.appearances[id].height * .79 * .67 + 36)) < 1e-9,
      'Scale follows the native crouched head-to-foot envelope, not the standing height');
  }
});

test('missing crouch PNGs keep the full native body and never reuse standing art for the crouch', async () => {
  class MissingPoseImage extends FakeImage {
    set src(value) { this.url = value; queueMicrotask(() => this.onerror && this.onerror(new Error('Declared PNG failure'))); }
    get src() { return this.url; }
  }
  const manifest = JSON.parse(await readFile(join(visual, 'sprite-manifest.json'), 'utf8'));
  const poses = manifest.assets.filter(row => ['brackett-crouch-stowed-right', 'paris-crouch-stowed-right'].includes(row.id));
  const subject = await runtime(poses, null, { ImageClass: MissingPoseImage });
  for (const id of ['brackett', 'paris']) {
    const body = person({ crouch: true, stowed: true });
    subject.calls.length = 0; subject.nativePerson.call(subject.renderer, body, id, true);
    const expected = JSON.stringify(subject.calls);
    subject.calls.length = 0; subject.renderer.person(body, id, true);
    assert.equal(JSON.stringify(subject.calls), expected, 'The same native Canvas commands remain authoritative when media fails');
  }
});

test('native crouch with M41A selects the armed pose and immediately yields to fire, M240, aim or motion', async () => {
  const manifest = JSON.parse(await readFile(join(visual, 'sprite-manifest.json'), 'utf8'));
  const poses = manifest.assets.filter(row => row.pose === 'crouch' && row.weapon === 'pulse');
  assert.equal(poses.length, 2);
  class RealPoseImage extends FakeImage {
    constructor() { super(); this.naturalWidth = 1207; this.naturalHeight = 1303; }
  }
  for (const id of ['brackett', 'paris']) {
    const { renderer, calls, sim } = await runtime(poses, null, { ImageClass: RealPoseImage });
    sim.s.character = id;
    const before = JSON.stringify(sim.s), body = person({ crouch: true });
    renderer.person(body, id, true);
    assert.ok(pngs(calls)[0].args[0].src.endsWith('/' + id + '-crouch-pulse-right.png'));
    sim.cooldown = .05; calls.length = 0; renderer.person(body, id, true);
    assert.equal(pngs(calls).length, 0, 'Firing stays on the native animated weapon and muzzle');
    sim.cooldown = 0; sim.s.armory.kits[id].selected = 'flame';
    calls.length = 0; renderer.person(body, id, true); assert.equal(pngs(calls).length, 0);
    sim.s.armory.kits[id].selected = 'pulse';
    for (const changes of [{ stowed: true }, { aim: { x: 1, z: 0 } }, { x: 350, walk: .2 }, { reload: 1 }, { hurt: 1 }]) {
      calls.length = 0; renderer.person({ ...body, ...changes }, id, true);
      assert.equal(pngs(calls).length, 0);
    }
    assert.equal(JSON.stringify(sim.s), before);
  }
});

test('standing Marines keep their own M41A PNG while native action states and other weapons remain authoritative', async () => {
  const manifest = JSON.parse(await readFile(join(visual, 'sprite-manifest.json'), 'utf8'));
  const poses = manifest.assets.filter(row => row.pose === 'idle' && row.weapon === 'pulse');
  assert.equal(poses.length, 2);
  class RealStandingImage extends FakeImage {
    constructor() { super(); this.naturalWidth = 1024; this.naturalHeight = 1536; }
  }
  for (const id of ['brackett', 'paris']) {
    const { renderer, calls, sim } = await runtime(poses, null, { ImageClass: RealStandingImage });
    sim.s.character = id;const before = JSON.stringify(sim.s);
    renderer.person(person(), id, true);
    assert.ok(pngs(calls)[0].args[0].src.endsWith('/' + id + '-idle-pulse-right.png'));
    for (const body of [person({ crouch: true }), person({ stowed: true }), person({ aim: { x: 1, z: 0 } }),
      person({ hurt: 1 }), person({ reload: 1 }), person({ x: 350, walk: .2 })]) {
      calls.length=0;renderer.person(body,id,true);assert.equal(pngs(calls).length,0);
    }
    calls.length=0;sim.cooldown=.1;renderer.person(person(),id,true);assert.equal(pngs(calls).length,0);
    sim.cooldown=0;sim.s.armory.kits[id].selected='flame';
    calls.length=0;renderer.person(person(),id,true);assert.equal(pngs(calls).length,0);
    sim.s.armory.kits[id].selected='pulse';assert.equal(JSON.stringify(sim.s),before);
  }
});

test('Newt crouches unarmed in her early-colony wardrobe and falls back to native if late-collapse PNGs are absent', async () => {
  const manifest = JSON.parse(await readFile(join(visual, 'sprite-manifest.json'), 'utf8'));
  const pose = manifest.assets.find(row => row.id==='newt-crouch-right');assert.ok(pose);
  class RealNewtImage extends FakeImage {
    constructor() { super();this.naturalWidth=1102;this.naturalHeight=1428; }
  }
  const { renderer,calls,sim,nativePerson }=await runtime([pose],null,{ImageClass:RealNewtImage});
  sim.s.character='newt';sim.s.phase=1;const before=JSON.stringify(sim.s),body=person({crouch:true});
  renderer.person(body,'newt',true);assert.ok(pngs(calls)[0].args[0].src.endsWith('/newt-crouch-right.png'));
  calls.length=0;renderer.person({...body,stowed:true},'newt',true);assert.equal(pngs(calls).length,1);
  calls.length=0;renderer.person({...body,x:350,walk:.2},'newt',true);assert.equal(pngs(calls).length,0);
  sim.s.phase=3;calls.length=0;nativePerson.call(renderer,body,'newt',true);const expected=JSON.stringify(calls);
  calls.length=0;renderer.person(body,'newt',true);assert.equal(JSON.stringify(calls),expected);
  sim.s.phase=1;assert.equal(JSON.stringify(sim.s),before);
});

test('resident appearance identity wins over its anne call argument; uncovered residents remain original', async () => {
  const { renderer, calls, context } = await runtime([
    asset({ id: 'anne-idle', targetIds: ['anne'], weapon: 'none' }),
    asset({ id: 'vale-idle', file: 'assets/vale.png', targetIds: ['vale'], weapon: 'none' })
  ]);
  const vale = context.ROP_DATA.life.residents.find(def => def.id === 'vale');
  renderer.person(person({ appearance: vale }), 'anne');
  assert.equal(pngs(calls).length, 1);
  assert.match(pngs(calls)[0].args[0].src, /vale\.png$/);
  const rhee = context.ROP_DATA.life.residents.find(def => def.id === 'rhee');
  calls.length = 0; renderer.person(person({ appearance: rhee }), 'anne');
  assert.equal(pngs(calls).length, 0);
});

test('unarmed stowed portraits share native idle geometry while Marines keep strict pose and weapon coverage', async () => {
  const unarmed = ['anne', 'newt', 'russ', 'komiskey', 'luisa', 'civilian',
    'mori', 'tim', 'simpson', 'hansard', 'joel', 'bronagh'];
  const assets = unarmed.map(id => asset({ id: id + '-idle', file: 'assets/' + id + '-idle.png',
    targetIds: [id], weapon: 'none' }));
  const { renderer, nativePerson, calls, sim } = await runtime(assets.concat([
    asset(), asset({ id: 'paris-idle', targetIds: ['paris'], file: 'assets/paris-idle.png' })
  ]));
  const before = JSON.stringify(sim.s);
  for (const id of unarmed) {
    calls.length = 0; nativePerson.call(renderer, person(), id, false);
    const nativeIdle = JSON.stringify(calls);
    calls.length = 0; nativePerson.call(renderer, person({ stowed: true }), id, false);
    assert.equal(JSON.stringify(calls), nativeIdle, id + ': native idle and stowed geometry is identical.');
    calls.length = 0; renderer.person(person({ stowed: true }), id, false);
    assert.equal(pngs(calls).length, 1, id + ': standing unarmed portrait uses its idle PNG.');
    assert.ok(pngs(calls)[0].args[0].src.endsWith('/' + id + '-idle.png'));
    calls.length = 0; renderer.person(person({ stowed: true, crouch: true }), id, false);
    assert.equal(pngs(calls).length, 0, id + ': no standing PNG for a crouched portrait.');
    calls.length = 0; renderer.person(person({ stowed: true, x: 350, walk: .3 }), id, false);
    assert.equal(pngs(calls).length, 0, id + ': no standing PNG during movement.');
  }
  for (const id of ['brackett', 'paris']) {
    sim.s.character = id;
    sim.s.armory.kits[id].selected = 'pulse';
    calls.length = 0; renderer.person(person(), id, true);
    assert.equal(pngs(calls).length, 1, id + ': matching M41A idle accepted.');
    calls.length = 0; renderer.person(person({ stowed: true }), id, true);
    assert.equal(pngs(calls).length, 0, id + ': M41A idle cannot represent stowed.');
    sim.s.armory.kits[id].selected = 'flame';
    calls.length = 0; renderer.person(person(), id, true);
    assert.equal(pngs(calls).length, 0, id + ': M41A idle cannot represent M240.');
  }
  // The presentation assertions above use a fixture selection only; the native
  // selector's initial state is restored before testing renderer immutability.
  sim.s.character = 'brackett';
  sim.s.armory.kits.brackett.selected = 'pulse';
  sim.s.armory.kits.paris.selected = 'pulse';
  assert.equal(JSON.stringify(sim.s), before);
  const covered = await runtime([
    asset({ id: 'anne-stowed', targetIds: ['anne'], file: 'assets/anne-stowed.png', pose: 'stowed', weapon: 'none' }),
    assets[0],
    asset({ id: 'brackett-stowed', file: 'assets/brackett-stowed.png', pose: 'stowed', weapon: 'none' })
  ]);
  covered.renderer.person(person({ stowed: true }), 'anne');
  assert.ok(pngs(covered.calls)[0].args[0].src.endsWith('/anne-stowed.png'), 'Explicit stowed art wins.');
  covered.calls.length = 0; covered.renderer.person(person({ stowed: true }), 'brackett', true);
  assert.equal(pngs(covered.calls).length, 1, 'A declared unarmed Marine stowed pose is still admitted.');
  covered.calls.length = 0; covered.renderer.person(person(), 'brackett', true);
  assert.equal(pngs(covered.calls).length, 0, 'A stowed Marine PNG never hides an equipped weapon.');
});

test('resident accessory admission matches all twelve frozen native tools and rejects inconsistent composites', async () => {
  const { context } = await runtime();
  const residents = context.ROP_DATA.life.residents;
  assert.equal(residents.length, 12);
  for (const definition of residents) {
    const row = asset({ id: definition.id + '-idle', targetIds: [definition.id],
      weapon: 'none', accessory: definition.tool });
    assert.equal(validateManifest({ ...empty(), assets: [row] }).assets.length, 1);
    assert.throws(() => validateManifest({ ...empty(), assets: [{ ...row,
      accessory: definition.tool === 'tablet' ? 'tools' : 'tablet' }] }), /native tool/);
  }
  const valid = asset({ id: 'vale-idle', targetIds: ['vale'], weapon: 'none', accessory: 'tools' });
  for (const mismatch of [
    { targetIds: ['anne'] }, { targetIds: ['brackett'] }, { targetIds: ['vale', 'rhee'] },
    { pose: 'crouch' }, { pose: 'stowed' }, { weapon: 'pulse' }, { accessory: null },
    { category: 'prop', pose: 'static', facing: 0 }
  ]) assert.throws(() => validateManifest({ ...empty(), assets: [{ ...valid, ...mismatch }] }), /native tool/);
});

test('resident PNGs include their own tool only after a real draw and retain native labels, alarm and fallbacks', async () => {
  const dataContext = vm.createContext({});
  vm.runInContext(await readFile(join(src, 'data.js'), 'utf8'), dataContext);
  const rows = Array.from(dataContext.ROP_DATA.life.residents, definition => asset({
    id: definition.id + '-idle', file: 'assets/' + definition.id + '.png',
    targetIds: [definition.id], weapon: 'none', accessory: definition.tool
  }));
  const { context, renderer, calls, nativeResident, nativeLifeDraws, sim } = await runtime(rows);
  assert.equal(renderer.lifeDraws, nativeLifeDraws, 'Residents keep the native depth-sorted draw registration.');
  const originalState = JSON.stringify(sim.s);
  for (const definition of context.ROP_DATA.life.residents) {
    const body = person({ x: sim.s.player.x + 60, wait: 1, alarm: 0 });
    calls.length = 0; nativeResident.call(renderer, body, definition, sim);
    const nativeLabels = calls.filter(call => call.method === 'fillText').map(call => call.args);
    calls.length = 0; renderer.resident(body, definition, sim);
    assert.equal(pngs(calls).length, 1, definition.id + ': one integrated body/tool PNG.');
    assert.ok(pngs(calls)[0].args[0].src.endsWith('/' + definition.id + '.png'));
    assert.equal(calls.some(call => ['fillRect', 'lineTo', 'arc'].includes(call.method)), false,
      definition.id + ': no second vector tool on top of the PNG.');
    assert.deepEqual(calls.filter(call => call.method === 'fillText').map(call => call.args), nativeLabels,
      definition.id + ': same proximity names and prompts at native coordinates.');
    assert.ok(words(calls).includes(definition.name));
    assert.ok(words(calls).includes('E / P · ÉCHANGER'));
  }
  assert.equal(JSON.stringify(sim.s), originalState, 'Resident rendering does not mutate simulation or saves.');
  const definition = context.ROP_DATA.life.residents.find(row => row.id === 'vale');
  const nativeFallback = body => {
    calls.length = 0; nativeResident.call(renderer, body, definition, sim);
    const expected = JSON.stringify(calls);
    calls.length = 0; renderer.resident(body, definition, sim);
    assert.equal(pngs(calls).length, 0);
    assert.equal(JSON.stringify(calls), expected, 'Full native body and professional tool return.');
  };
  nativeFallback(person({ x: sim.s.player.x + 200, wait: 0, walk: .3, alarm: 0 }));
  nativeFallback(person({ x: sim.s.player.x + 220, wait: 0, walk: .6, alarm: 0 }));
  nativeFallback(person({ x: definition.refuge.x, wait: 1, walk: 0, alarm: 1 }));
  // Alarm away from the refuge retains a standing pose and its warning label.
  const alarmBody = person({ x: definition.refuge.x + 80, wait: 1, alarm: 1 });
  sim.s.player.x = alarmBody.x - 60;
  renderer.resident(alarmBody, definition, sim); // first positional observation retains the native body
  calls.length = 0; renderer.resident(alarmBody, definition, sim);
  assert.equal(pngs(calls).length, 1);
  assert.ok(words(calls).includes('CHERCHE UN ABRI'));
  const farBody = { ...alarmBody, x: sim.s.player.x + 1000, alarm: 0 };
  renderer.resident(farBody, definition, sim);
  calls.length = 0; renderer.resident(farBody, definition, sim);
  assert.equal(pngs(calls).length, 1);
  assert.equal(words(calls).length, 0, 'Distant residents keep native label visibility.');

  class FailedImage extends FakeImage { decode() { return Promise.reject(new Error('resident PNG failed')); } }
  const failed = await runtime([rows[0]], null, { ImageClass: FailedImage });
  const failedDef = failed.context.ROP_DATA.life.residents[0];
  const failedBody = person({ x: failed.sim.s.player.x + 60, wait: 1, alarm: 0 });
  failed.nativeResident.call(failed.renderer, failedBody, failedDef, failed.sim);
  const expected = JSON.stringify(failed.calls);
  failed.calls.length = 0; failed.renderer.resident(failedBody, failedDef, failed.sim);
  assert.equal(pngs(failed.calls).length, 0);
  assert.equal(JSON.stringify(failed.calls), expected, 'Decode failure restores the full native person/tool.');

  const undrawn = await runtime([rows[0]]), undrawnDef = undrawn.context.ROP_DATA.life.residents[0];
  undrawn.context.ROP_SPRITES.draw = () => false;
  undrawn.renderer.resident(person({ wait: 1, alarm: 0 }), undrawnDef, undrawn.sim);
  assert.equal(pngs(undrawn.calls).length, 0);
  assert.ok(undrawn.calls.some(call => call.method === 'lineTo'), 'A failed draw never suppresses native tools.');
  assert.ok(words(undrawn.calls).includes(undrawnDef.name));

  const { accessory, ...withoutTool } = rows[0];
  const bare = await runtime([withoutTool]), bareDef = bare.context.ROP_DATA.life.residents[0];
  bare.renderer.resident(person({ wait: 1, alarm: 0 }), bareDef, bare.sim);
  assert.equal(pngs(bare.calls).length, 1);
  assert.ok(bare.calls.some(call => call.method === 'lineTo'), 'Without an integrated accessory, the native tool remains.');
});

test('creature hook retains native windup, shutter bash and duct entry warnings through the real extension chain', async () => {
  const { renderer, calls } = await runtime([asset({ id: 'adult-idle', targetIds: ['adult'],
    category: 'creature', weapon: 'none' })]);
  const enemy = { id: 'qa-adult', kind: 'adult', x: 500, z: .7, facing: 1, hp: 72, state: 'patrol' };
  renderer.creature(enemy);
  assert.equal(pngs(calls).length, 1);
  calls.length = 0; renderer.creature({ ...enemy, state: 'windup' });
  assert.equal(pngs(calls).length, 0);
  assert.ok(words(calls).includes('!'));
  calls.length = 0; renderer.creature({ ...enemy, bash: { timer: .3 } });
  assert.ok(words(calls).includes('FRAPPE IMMINENTE'));
  calls.length = 0; renderer.creature({ ...enemy, ductEntry: { stage: 'entering', remaining: .2 } });
  assert.ok(words(calls).includes('DANS LA GAINE'));
  calls.length = 0; renderer.creature({ ...enemy, hp: 0, state: 'dead' });
  assert.equal(pngs(calls).length, 0);
  calls.length = 0; renderer.creature({ ...enemy, x: 530 });
  assert.equal(pngs(calls).length, 0, 'No invented locomotion animation.');
  const baseline = await runtime();
  baseline.calls.length = 0;
  baseline.renderer.creature(enemy);
  assert.ok(baseline.calls.some(call => call.method === 'lineTo'), 'The reference contains the native creature.');
  const failed = await runtime([asset({ id: 'adult-idle', targetIds: ['adult'],
    category: 'creature', weapon: 'none' })]);
  const before = JSON.stringify(enemy);
  verifyNativeAfterCanvasError(failed, () => failed.renderer.creature(enemy), baseline.calls);
  assert.equal(JSON.stringify(enemy), before);
});

test('three creature admissions preserve their existing source PNG bytes exactly', async()=>{
  const pairs=[['adult-idle-right','assets/user/castes-v87/film_warrior_aliens_1986.png'],
    ['adult-dead-right','assets/dlc/aliens-1986/v116/creatures/warrior-death-right.png'],
    ['facehugger-dead-right','assets/dlc/aliens-1986/v124/creatures/facehugger-death-right.png']];
  const manifest=JSON.parse(await readFile(join(visual,'sprite-manifest.json'),'utf8'));
  for(const [id,source]of pairs){const row=manifest.assets.find(a=>a.id===id);assert.ok(row,id);
    const bytes=await readFile(join(visual,row.file));
    assert.equal(digest(bytes),row.sha256);assert.deepEqual(bytes,await readFile(join(root,source)),id);
  }
});

test('native creature corpses select only their own dead image without producing kills or changing acid',async()=>{
  const manifest=JSON.parse(await readFile(join(visual,'sprite-manifest.json'),'utf8'));
  const rows=manifest.assets.filter(a=>['adult-idle-right','adult-dead-right','facehugger-dead-right'].includes(a.id));
  class CreatureImage extends FakeImage{
    set src(value){if(value.endsWith('/adult-dead-right.png')){this.naturalWidth=1900;this.naturalHeight=828;}
      else{this.naturalWidth=1536;this.naturalHeight=1024;}super.src=value;}
    get src(){return super.src;}
  }
  for(const kind of ['adult','facehugger']){
    const subject=await runtime(rows,null,{ImageClass:CreatureImage}),{renderer,calls,sim}=subject;
    const enemy={id:'corpse-'+kind,kind,x:500,z:.7,facing:1,hp:0,state:'dead'};
    const before=JSON.stringify(sim.s),body=JSON.stringify(enemy);
    renderer.creature(enemy);assert.ok(pngs(calls)[0].args[0].src.endsWith('/'+kind+'-dead-right.png'));
    assert.equal(JSON.stringify(sim.s),before);assert.equal(JSON.stringify(enemy),body);
    for(const changes of [{hp:72,state:'dead'},{hp:0,state:'windup'},{hp:72,state:'chase'},
      {hp:72,state:'windup'},{x:530}]){calls.length=0;renderer.creature({...enemy,...changes});assert.equal(pngs(calls).length,0);}
    calls.length=0;renderer.creature(enemy); // first sample returns from the moving observation
    calls.length=0;renderer.creature(enemy);assert.equal(pngs(calls).length,1);
    const native=await runtime();native.renderer.creature(enemy);
    const failed=await runtime([rows.find(a=>a.id===kind+'-dead-right')],null,{ImageClass:CreatureImage});
    verifyNativeAfterCanvasError(failed,()=>failed.renderer.creature(enemy),native.calls);
  }
});

test('actor projection remains identical in lateral and depth positions, including connector multiplier', async () => {
  const { renderer, calls } = await runtime([asset({ id: 'anne-idle', targetIds: ['anne'], weapon: 'none' })]);
  renderer.scale = 1.5; renderer.cam = 100; renderer.h = 760;
  for (const [index, z] of [.7, .25, .88].entries()) {
    const body = person({ z });
    // First observation can detect a real position change; the second is still.
    renderer.person(body, 'anne', false, 1.02);
    calls.length = 0; renderer.person(body, 'anne', false, 1.02);
    assert.equal(pngs(calls).length, 1);
    const expected = renderer.project(body.x, z);
    assert.deepEqual(calls.find(call => call.method === 'translate').args, [expected.x, expected.y]);
    const scale = 1.5 * (.82 + z * .28) * 1.02;
    assert.deepEqual(calls.find(call => call.method === 'scale').args, [scale, scale], 'projection ' + index);
  }
});

test('only static noncollidable props change; physical cover, portal and object dispatch remain native', async () => {
  const { renderer, calls, sim } = await runtime([asset({ id: 'specimen', targetIds: ['specimen'],
    category: 'prop', pose: 'static', facing: 0, weapon: 'none' })]);
  const base = { id: 'specimen-qa', kind: 'specimen', x: 500, z: .45, collidable: false };
  const room = sim.room, state = sim.s, before = JSON.stringify(state);
  renderer.prop(base, room, state);
  assert.equal(pngs(calls).length, 1);
  calls.length = 0; renderer.prop({ ...base, collidable: true, footprint: { w: 175, d: .12 } }, room, state);
  assert.equal(pngs(calls).length, 0);
  assert.ok(calls.some(call => call.method === 'fillRect'), 'Footprint geometry remains drawn.');
  assert.equal(JSON.stringify(state), before);
  assert.match(String(renderer.portal), /cfg=p\.architecture/);
  assert.match(String(renderer.object), /o\.actorId/);
});

test('decorative prop contracts match real native body bounds, including wall mounts and wheel bottoms', async () => {
  const fixture = await runtime(), candidates = roomProps(fixture.context);
  assert.equal(Object.keys(propLayouts).length, 94);
  for (const [kind, layout] of Object.entries(propLayouts)) {
    const candidate = candidates.find(row => row.prop.kind === kind && decorative(row.prop));
    assert.ok(candidate, kind + ' exists as decorative content in the frozen map.');
    fixture.calls.length = 0;
    fixture.renderer.prop(candidate.prop, candidate.room, fixture.sim.s);
    const native = nativeBodyBounds(fixture.calls, kind);
    for (const side of ['left', 'right', 'top', 'bottom']) {
      // The native plant's thick leaf strokes extend three units beyond their
      // path centreline. Other rows are body geometry without stroke padding.
      const tolerance = kind === 'plant' ? 3.000001 : .000001;
      assert.ok(Math.abs(layout[side] - native[side]) < tolerance,
        kind + ' ' + side + ': envelope ' + layout[side] + ', native body ' + native[side]);
    }
    assert.equal(pngs(fixture.calls).length, 0);
    const valid = propAsset(kind);
    assert.doesNotThrow(() => validateManifest({ ...empty(), assets: [valid] }));
    assert.throws(() => validateManifest({ ...empty(), assets: [{ ...valid, height: valid.height + 1 }] }),
      /native body envelope/);
    assert.throws(() => validateManifest({ ...empty(), assets: [{ ...valid, anchor: { x: 51, y: 190 } }] }),
      /bottom centre/);
    assert.throws(() => validateManifest({ ...empty(), assets: [{ ...valid, anchor: { x: 50, y: 189 } }] }),
      /bottom centre/);
  }
});

test('all 384 admitted map instances use PNGs and all 59 physical instances retain their exact native rendering', async () => {
  const native = await runtime(), covered = await runtime(Object.keys(propLayouts).map(kind => propAsset(kind)));
  const beforeMap = JSON.stringify(covered.context.ROP_DATA.rooms), beforeState = JSON.stringify(covered.sim.s);
  let admitted = 0, physical = 0;
  for (const { room, prop } of roomProps(covered.context).filter(row => Object.hasOwn(propLayouts, row.prop.kind))) {
    native.calls.length = 0; covered.calls.length = 0;
    native.renderer.prop(prop, room, native.sim.s);
    covered.renderer.prop(prop, room, covered.sim.s);
    if (decorative(prop)) {
      admitted++;
      assert.equal(pngs(covered.calls).length, 1, room.id + '/' + prop.id);
      assert.ok(pngs(covered.calls)[0].args[0].src.endsWith('/prop-' + prop.kind + '.png'));
    } else {
      physical++;
      assert.equal(pngs(covered.calls).length, 0, prop.id + ' must keep its physical cover.');
      assert.equal(JSON.stringify(covered.calls), JSON.stringify(native.calls), prop.id + ': complete native body.');
    }
  }
  assert.equal(admitted, 384); assert.equal(physical, 59);
  assert.equal(JSON.stringify(covered.context.ROP_DATA.rooms), beforeMap, 'Positions, routes and footprints stay native.');
  assert.equal(JSON.stringify(covered.sim.s), beforeState, 'Rendering does not mutate simulation or saves.');
});

test('decorative prop selection excludes synthesized hardware, another room and disguised collision bodies', async () => {
  const native = await runtime(), covered = await runtime(Object.keys(propLayouts).map(kind => propAsset(kind)));
  const candidates = roomProps(covered.context);
  const clock = candidates.find(row => row.prop.kind === 'wall-clock');
  const physical = candidates.find(row => row.prop.kind === 'lab-bench' && !decorative(row.prop));
  const wrongRoom = covered.context.ROP_DATA.rooms.find(room => room.id !== clock.room.id);
  for (const [body, room] of [
    [{ ...clock.prop, id: 'objective-hardware' }, clock.room],
    [clock.prop, wrongRoom],
    [{ ...clock.prop, collidable: true }, clock.room],
    [{ ...clock.prop, footprint: { w: 90, d: .1 } }, clock.room],
    [{ ...physical.prop, collidable: false, footprint: undefined }, physical.room]
  ]) {
    native.calls.length = 0; covered.calls.length = 0;
    native.renderer.prop(body, room, native.sim.s);
    covered.renderer.prop(body, room, covered.sim.s);
    assert.equal(pngs(covered.calls).length, 0);
    assert.equal(JSON.stringify(covered.calls), JSON.stringify(native.calls));
  }
  // Real classic projection clones preserve id/kind while normalizing z.
  covered.calls.length = 0;
  covered.renderer.prop({ ...clock.prop, z: .7 }, clock.room, covered.sim.s);
  assert.equal(pngs(covered.calls).length, 1);
});

test('cable trays respect a mounted dial at equal depth without changing the map or the fallback', async () => {
  for (const withGauge of [true, false]) {
    const fixture = await runtime([propAsset('cable-tray'), ...(withGauge ? [propAsset('gauge', { bounds: { x: 10, y: 110, w: 80, h: 80 } })] : [])]);
    const { renderer, calls } = fixture;
    renderer.scale = 1.5; renderer.cam = 100; renderer.h = 760;
    const before = JSON.stringify(fixture.context.ROP_DATA.rooms);
    for (const { room, prop } of roomProps(fixture.context).filter(row => row.prop.kind === 'cable-tray')) {
      calls.length = 0;
      renderer.prop(prop, room, fixture.sim.s);
      const clip = calls.find(c => c.method === 'clip');
      assert.equal(pngs(calls).length, 1);
      const expected = withGauge && ['power', 'pump'].includes(room.id);
      assert.equal(Boolean(clip), expected, room.id);
      if (!expected) continue;
      assert.deepEqual(clip.args, ['evenodd']);
      const gauge = room.props.find(p => p.kind === 'gauge');
      const pos = renderer.project(gauge.x, gauge.z), scale = renderer.scale * (.8 + gauge.z * .28);
      const [x, y, rx, ry] = calls.find(c => c.method === 'ellipse').args;
      assert.equal(x, pos.x);
      assert.equal(y + ry, pos.y - 109 * scale);
      assert.ok(Math.abs(ry - 25 * scale) < 1e-8);
      assert.ok(Math.abs(rx / ry - 1) < 1e-8);
      assert.deepEqual(calls.filter(c => ['save', 'restore'].includes(c.method)).map(c => c.method),
        ['save', 'save', 'restore', 'restore']);
    }
    assert.equal(JSON.stringify(fixture.context.ROP_DATA.rooms), before);
  }
});

test('each decorative image stays whole, proportional and inside its native body envelope at every tested depth', async () => {
  for (const bounds of [{ x: 10, y: 10, w: 80, h: 180 }, { x: 10, y: 10, w: 80, h: 20 }]) {
    const fixture = await runtime(Object.keys(propLayouts).map(kind => propAsset(kind, {
      bounds, anchor: { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h }
    })));
    fixture.renderer.scale = 1.5; fixture.renderer.cam = 100; fixture.renderer.h = 760;
    for (const [kind, layout] of Object.entries(propLayouts)) {
      const { prop, room } = roomProps(fixture.context).find(row => row.prop.kind === kind && decorative(row.prop));
      for (const z of [.22, .7, .88]) {
        const body = { ...prop, z }, position = fixture.renderer.project(body.x, z);
        const [dxMount, dyMount] = decorativeMounts[body.id] || [0, 0];
        position.x += dxMount * fixture.renderer.scale;
        position.y += dyMount * fixture.renderer.scale;
        fixture.calls.length = 0; fixture.renderer.prop(body, room, fixture.sim.s);
        const image = pngs(fixture.calls)[0];
        assert.ok(image, kind); assert.equal(image.args.length, 5, 'The complete PNG is drawn without an atlas crop.');
        const [tx, ty] = fixture.calls.find(call => call.method === 'translate').args;
        const [sx, sy] = fixture.calls.find(call => call.method === 'scale').args;
        assert.equal(sx, sy, kind + ': aspect ratio is preserved.');
        const [, dx, dy, dw, dh] = image.args, source = image.args[0];
        const left = tx + (dx + bounds.x * dw / source.naturalWidth) * sx;
        const right = left + bounds.w * dw / source.naturalWidth * sx;
        const top = ty + (dy + bounds.y * dh / source.naturalHeight) * sy;
        const bottom = top + bounds.h * dh / source.naturalHeight * sy;
        const base = fixture.renderer.scale * (.8 + z * .28), epsilon = 1e-7;
        assert.ok(left >= position.x + layout.left * base - epsilon, kind + ': left edge');
        assert.ok(right <= position.x + layout.right * base + epsilon, kind + ': right edge');
        assert.ok(top >= position.y + layout.top * base - epsilon, kind + ': top edge');
        assert.ok(Math.abs(bottom - (position.y + layout.bottom * base)) < epsilon,
          kind + ': wall mounting or wheel bottom stays at its original height.');
      }
    }
  }
});

test('decorative mounts separate crowded drawings without moving map data or blocking doors', async () => {
  const manifest = JSON.parse(await readFile(join(visual, 'sprite-manifest.json')));
  const images = manifest.assets.filter(a => a.category === 'prop' && Object.hasOwn(propLayouts, a.targetIds[0]));
  const sizes = new Map(await Promise.all(images.map(async a => {
    const png = await readFile(join(visual, a.file));
    return [a.file, [png.readUInt32BE(16), png.readUInt32BE(20)]];
  })));
  class DecorativeImage extends FakeImage {
    set src(value) {
      [this.naturalWidth, this.naturalHeight] = sizes.get(value.split('/visual-v1/')[1]);
      super.src = value;
    }
    get src() { return super.src; }
  }
  const fixture = await runtime(images, null, { ImageClass: DecorativeImage });
  const seen = new Set(), rooms = new Set(), saved = JSON.stringify(fixture.sim.s);
  const map = JSON.stringify(fixture.context.ROP_DATA.rooms);
  const onWall = new Set(['screen', 'noticeboard', 'wall-clock', 'medical-cross', 'white-monitor',
    'cable-tray', 'vent-cover', 'duct-junction', 'hanging-coat', 'hose-reel', 'fire-cabinet']);
  const overlap = (a, b) => {
    const width = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const height = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return width * height / Math.min(a.area, b.area);
  };
  const storage = new Set(['prop-briefing-case', 'prop-briefing-shelf', 'prop-storage-cabinet']);
  let before = 0, after = 0, newPairs = 0;
  fixture.renderer.scale = 1; fixture.renderer.h = 760; fixture.renderer.cam = 0;
  for (const room of fixture.context.ROP_DATA.rooms) {
    const boxes = [];
    for (const prop of room.props) {
      const mount = decorativeMounts[prop.id], layout = propLayouts[prop.kind];
      if (mount) {
        assert.ok(layout && decorative(prop), prop.id);
        assert.ok(!seen.has(prop.id)); seen.add(prop.id); rooms.add(room.id);
        assert.ok(mount.every(n => Number.isInteger(n) && Math.abs(n) <= 160));
        if (prop.id === 'briefing-detail-1') {
          // This container stands on the floor. Its old generic wall panel
          // had a lower edge 78 units above the baseline.
          assert.equal(prop.mount, 'floor');
          assert.equal(layout.bottom, -78);
          assert.equal(mount[1], -layout.bottom);
        } else {
          assert.ok(mount[1] === 0 || (mount[1] < 0 && onWall.has(prop.kind)), prop.id);
        }
      }
      if (!layout || !decorative(prop)) continue;
      const asset = images.find(a => a.targetIds.includes(prop.kind));
      assert.ok(asset, prop.kind);
      const { bounds } = asset, scale = .8 + prop.z * .28;
      const signal = prop.kind === 'radio-mast' ? 215 : prop.kind === 'survey-stake' ? 73 : layout.height;
      const unit = scale * Math.min(signal / bounds.h, layout.width / bounds.w);
      const width = bounds.w * unit, height = bounds.h * unit;
      const pos = fixture.renderer.project(prop.x, prop.z);
      const x = pos.x + layout.centerX * scale, y = pos.y + layout.bottom * scale;
      const box = (u, v) => ({ left: u - width / 2, right: u + width / 2,
        top: v - height, bottom: v, area: width * height });
      const [dx, dy] = mount || [0, 0], old = box(x, y), current = box(x + dx, y + dy);
      if (mount) {
        const calls = fixture.calls;
        calls.length = 0;
        fixture.renderer.prop(prop, room, fixture.sim.s);
        assert.equal(pngs(calls).length, 1, prop.id);
        const [tx, ty] = calls.find(c => c.method === 'translate').args;
        assert.ok(Math.abs(tx - x - dx) < 1e-6 && Math.abs(ty - y - dy) < 1e-6, prop.id);
        // Only the inscriptions printed on these two bodies may move.
        const print = { 'pantry-set-4': 'FOOD', 'wash-detail-4': 'FIRE' }[prop.id];
        assert.deepEqual(words(calls), print ? [print] : [], prop.id);
        assert.ok(current.left >= 64 && current.right <= room.width - 64);
        for (const door of room.portals) {
          const zone = { left: door.x - 76, right: door.x + 76, top: 230, bottom: 670, area: 152 * 440 };
          assert.ok(overlap(current, zone) <= overlap(old, zone) + 1e-6, prop.id + ' encroaches on a door.');
        }
      }
      for (const other of boxes) {
        if (overlap(old, other.old) > .35) {
          if (storage.has(asset.id) || storage.has(other.id)) newPairs++;
          else before++;
        }
        if (overlap(current, other.current) > .35) after++;
      }
      boxes.push({ old, current, id:asset.id });
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(decorativeMounts).sort());
  assert.equal(rooms.size, 32);
  assert.equal(seen.size, 52);
  assert.equal(newPairs, 1, 'The new storage drawings add one pair to separate.');
  assert.deepEqual([before, after], [53, 0], 'More than 35% of the smaller rectangle overlaps: ' + before + ' -> ' + after);
  assert.equal(JSON.stringify(fixture.context.ROP_DATA.rooms), map);
  assert.equal(JSON.stringify(fixture.sim.s), saved);
});

test('native captions retain their exact words, position relative to each housing, size and colour above decorative PNGs', async () => {
  const native = await runtime(), covered = await runtime(Object.keys(propLayouts).map(kind => propAsset(kind)));
  native.renderer.scale = covered.renderer.scale = 1.35;
  native.renderer.cam = covered.renderer.cam = 100;
  native.renderer.h = covered.renderer.h = 760;
  // Start with nondefault values so caption paint cannot leak silently into
  // the next depth-sorted body. The mock restores these through a real stack.
  for (const fixture of [native, covered]) Object.assign(fixture.renderer.ctx, {
    fillStyle: '#123456', strokeStyle: '#654321', lineWidth: 2.25,
    globalAlpha: .63, font: '13px serif', textAlign: 'right'
  });
  const labels = new Set();
  for (const { room, prop } of roomProps(covered.context)) {
    const kind = prop.kind;
    if (!Object.hasOwn(propLayouts, kind) || !decorative(prop)) continue;
    native.calls.length = 0; covered.calls.length = 0;
    const nativeBefore = native.canvasState(), coveredBefore = covered.canvasState();
    native.renderer.prop(prop, room, native.sim.s);
    covered.renderer.prop(prop, room, covered.sim.s);
    assert.deepEqual(native.canvasState(), nativeBefore, kind + ': native Canvas state is restored.');
    assert.deepEqual(covered.canvasState(), coveredBefore, kind + ': PNG caption Canvas state is restored.');
    const originalLabels = native.calls.filter(call => call.method === 'fillText');
    const imageLabels = covered.calls.filter(call => call.method === 'fillText');
    assert.equal(imageLabels.length, originalLabels.length, kind + ': captions are never suppressed or duplicated.');
    for (const [index, label] of originalLabels.entries()) {
      labels.add(label.args[0]);
      const [tx, ty] = native.calls.find(call => call.method === 'translate').args;
      const [sx, sy] = native.calls.find(call => call.method === 'scale').args;
      const [dx, dy] = decorativeMounts[prop.id] || [0, 0];
      assert.deepEqual(imageLabels[index].args, [label.args[0],
        tx + dx * covered.renderer.scale + label.args[1] * sx,
        ty + dy * covered.renderer.scale + label.args[2] * sy], prop.id);
      // Compare the paint captured at fillText, not the correctly restored
      // post-draw context. Native text is scaled by its enclosing transform.
      const originalPaint = label.styles, imagePaint = imageLabels[index].styles;
      const expectedFont = originalPaint.font.replace(/^[\d.]+px/,
        String(parseFloat(originalPaint.font) * sy) + 'px');
      assert.equal(imagePaint.font, expectedFont);
      assert.equal(imagePaint.fillStyle, originalPaint.fillStyle);
      assert.equal(imagePaint.textAlign, originalPaint.textAlign);
      assert.equal(imagePaint.globalAlpha, originalPaint.globalAlpha);
    }
  }
  assert.deepEqual([...labels].sort(), ['!', 'DOTATION / 6', 'FIRE', 'FOOD', 'FUEL', 'HAB 11', 'HAB 13', 'HAB 15', 'HADLEY’S HOPE', 'HOME', 'SERVICE', 'STOCK', 'UNITÉ OBSTÉTRICALE', 'W-Y']);
  const doors = roomProps(covered.context).filter(row => row.prop.kind === 'hab-door' && decorative(row.prop));
  assert.equal(doors.length, 3);
  for (const { room, prop } of doors) {
    native.calls.length = 0; covered.calls.length = 0;
    native.renderer.prop(prop, room, native.sim.s);
    covered.renderer.prop(prop, room, covered.sim.s);
    assert.deepEqual(words(covered.calls), words(native.calls), prop.id + ' retains its own address.');
  }
});

test('new decorative PNG failures restore the whole native body and caption without changing save state', async () => {
  // Exercise both native dispatch paths: fidelity P.prop and architecture
  // P.extraProp. A failure in the outer adapter must not trigger a second PNG
  // attempt when the original body delegates to extraProp.
  for (const kind of ['natal-unit', 'fire-cabinet', 'bed', 'tank', 'beacon', 'fuel']) {
    const native = await runtime(), { room, prop } = roomProps(native.context).find(row => row.prop.kind === kind);
    native.calls.length = 0; native.renderer.prop(prop, room, native.sim.s);
    const failedCanvas = await runtime([propAsset(prop.kind)]);
    verifyNativeAfterCanvasError(failedCanvas,
      () => failedCanvas.renderer.prop(prop, room, failedCanvas.sim.s), native.calls);
    class FailedImage extends FakeImage { decode() { return Promise.reject(new Error('decorative PNG failed')); } }
    const failedDecode = await runtime([propAsset(prop.kind)], null, { ImageClass: FailedImage });
    failedDecode.renderer.prop(prop, room, failedDecode.sim.s);
    assert.equal(pngs(failedDecode.calls).length, 0);
    assert.equal(JSON.stringify(failedDecode.calls), JSON.stringify(native.calls));
  }
});

test('static admitted native bodies remain stable; other dynamic hardware remains native', async () => {
  const fixture = await runtime([], null, { recordStyles: true });
  const candidates = roomProps(fixture.context);
  for (const kind of Object.keys(propLayouts).filter(kind => !['bed', 'beacon', 'antenna', 'radio-mast', 'survey-stake'].includes(kind))) {
    const { room, prop } = candidates.find(row => row.prop.kind === kind && decorative(row.prop));
    fixture.sim.s.phase = 0; fixture.renderer.time = 0;
    fixture.calls.length = 0; fixture.renderer.prop(prop, room, fixture.sim.s);
    const reference = JSON.stringify(fixture.calls);
    for (const phase of [1, 2, 3, 4]) for (const powered of [false, true]) {
      fixture.sim.s.phase = phase; fixture.renderer.time = 137;
      for (const circuit of Object.keys(fixture.sim.s.systems.circuits))
        fixture.sim.s.systems.circuits[circuit] = powered ? phase + 1 : 0;
      fixture.calls.length = 0; fixture.renderer.prop(prop, room, fixture.sim.s);
      assert.equal(JSON.stringify(fixture.calls), reference, kind + ': phase ' + phase + ', power ' + powered);
    }
  }
  const dynamicKinds = ['server', 'lamp', 'floodlight', 'bed-lamp', 'fan', 'wheel'];
  const covered = await runtime(dynamicKinds.map(kind => asset({ id: kind, file: 'assets/' + kind + '.png',
    targetIds: [kind], category: 'prop', pose: 'static', facing: 0, weapon: 'none' })));
  for (const kind of dynamicKinds) {
    assert.equal(Object.hasOwn(propLayouts, kind), false);
    const candidate = roomProps(covered.context).find(row => row.prop.kind === kind && decorative(row.prop));
    if (!candidate) continue;
    covered.calls.length = 0;
    covered.renderer.prop(candidate.prop, candidate.room, covered.sim.s);
    assert.equal(pngs(covered.calls).length, 0, kind + ': no static image masks dynamic cues.');
  }
});

test('illustrated beds, tanks, beacons and antennas retain their exact native state surfaces in every phase', async () => {
  const native = await runtime(), covered = await runtime(['bed', 'tank', 'beacon', 'antenna'].map(kind => propAsset(kind)));
  const paint = fixture => {
    const calls = [];
    for (const method of ['rect', 'glow']) {
      const original = fixture.renderer[method];
      fixture.renderer[method] = function (...args) {
        const paintArgs = [...args];
        // The native rr helper supplies an explicit absent stroke argument.
        // Omitting that optional argument has identical Canvas semantics.
        while (paintArgs.length && paintArgs.at(-1) === undefined) paintArgs.pop();
        calls.push({ method, args: paintArgs }); return original.apply(this, args);
      };
    }
    return calls;
  };
  const originalPaint = paint(native), illustratedPaint = paint(covered);
  const relevant = (kind, calls) => calls.filter(({ method, args: [x, y, w, h] }) =>
    kind === 'bed' ? method === 'rect' && x === -73 && y === -28 && w === 100 && h === 19
      : kind === 'tank' ? method === 'rect' && (x === -13 && y === -112 || x === -8 && y === -108)
        : method === 'glow' && x === 0 && y === -136 && w === 70
          || method === 'rect' && x === -14 && y === -138 && w === 28 && h === 10);
  for (const kind of ['bed', 'tank', 'beacon', 'antenna']) {
    const { prop, room } = roomProps(covered.context).find(row => row.prop.kind === kind && decorative(row.prop));
    for (const phase of [0, 1, 2, 3, 4]) {
      native.sim.s.phase = covered.sim.s.phase = phase;
      const before = JSON.stringify(covered.sim.s), canvasBefore = covered.canvasState();
      originalPaint.length = illustratedPaint.length = native.calls.length = covered.calls.length = 0;
      native.renderer.prop(prop, room, native.sim.s); covered.renderer.prop(prop, room, covered.sim.s);
      const expected = relevant(kind, originalPaint), actual = relevant(kind, illustratedPaint);
      assert.equal(expected.length, kind === 'bed' ? 1 : 2);
      assert.deepEqual(actual, expected, kind + ': native state colours, geometry and glow survive phase ' + phase);
      assert.equal(pngs(covered.calls).length, 1, 'Only the static body is illustrated.');
      assert.equal(JSON.stringify(covered.sim.s), before);
      assert.deepEqual(covered.canvasState(), canvasBefore, 'State overlays restore the enclosing Canvas state.');
      if (kind === 'bed') assert.equal(actual[0].args[4], phase < 2 ? '#566d69' : '#524b3e');
      if (kind === 'beacon' || kind === 'antenna') assert.equal(actual[1].args[4], phase < 2 ? '#e4d29e' : '#d79666');
    }
  }
});

test('survey stakes and radio masts retain the native light and power state at every placement', async () => {
  const kinds = ['radio-mast', 'survey-stake'];
  const native = await runtime(), covered = await runtime(kinds.map(kind => propAsset(kind)));
  function watch(fixture) {
    const lights = [];
    for (const method of ['glow', 'rect']) {
      const original = fixture.renderer[method];
      fixture.renderer[method] = function (...args) {
        lights.push({ method, args });
        return original.apply(this, args);
      };
    }
    return lights;
  }
  const expected = watch(native), actual = watch(covered), modes = new Set();
  const placements = roomProps(covered.context).filter(({ prop }) => kinds.includes(prop.kind) && decorative(prop));
  assert.equal(placements.length, 8);
  for (const { prop, room } of placements) {
    for (const phase of [0, 1, 2, 3, 4]) for (const power of [0, 5]) {
      for (const fixture of [native, covered]) {
        fixture.sim.s.phase = phase;
        for (const circuit of Object.keys(fixture.sim.s.systems.circuits)) fixture.sim.s.systems.circuits[circuit] = power;
        fixture.calls.length = 0;
      }
      const before = JSON.stringify(covered.sim.s), canvas = covered.canvasState();
      expected.length = actual.length = 0;
      native.renderer.prop(prop, room, native.sim.s);
      covered.renderer.prop(prop, room, covered.sim.s);
      assert.deepEqual(actual, expected, prop.id + ' preserves lamp colour and glow.');
      assert.equal(pngs(covered.calls).length, 1);
      assert.equal(JSON.stringify(covered.sim.s), before);
      assert.deepEqual(covered.canvasState(), canvas);
      modes.add(actual.some(draw => draw.method === 'glow'));
    }
  }
  assert.deepEqual([...modes].sort(), [false, true]);
});

test('inventory PNGs decorate the real armory factory without replacing its controls or granting supplies', async () => {
  const images = [], buttons = ['pulse', 'flame', 'grenade'].map(weapon => {
    const label = { before(image) { images.push(image); } };
    const article = { querySelector(selector) {
      return selector === '.weapon-symbol' ? label
        : images.find(image => image.dataset.spriteId === 'weapon-' + weapon) || null;
    } };
    return { dataset: { armory: weapon }, closest: () => article };
  });
  const document = {
    baseURI: 'file:///local/visual-v1/JOUER.html',
    querySelector(selector) { return buttons.find(button => selector === '[data-armory="' + button.dataset.armory + '"]'); },
    querySelectorAll: () => buttons,
    createElement: () => ({ style: {}, dataset: {} })
  };
  const assets = ['pulse', 'flame'].map(weapon => asset({ id: 'weapon-' + weapon, file: 'assets/' + weapon + '.png',
    targetIds: [weapon], category: 'weapon', pose: 'inventory', facing: 0, weapon }));
  const { context, sim } = await runtime(assets, document), before = JSON.stringify(sim.s);
  let opened = null;
  const ui = context.ROP_FIDELITY_UI({ getSim: () => sim,
    openDialog(kind) { opened = kind; }, closeDialog() {}, events() {}, esc: String });
  ui.arsenal();
  assert.equal(opened, 'armory');
  assert.equal(images.length, 2);
  assert.ok(images.every(image => image.src.startsWith('file:///local/visual-v1/assets/')));
  assert.ok(buttons.every(button => typeof button.onclick === 'function'));
  assert.equal(JSON.stringify(sim.s), before, 'Viewing images does not grant or select a weapon.');
});

test('all eight native life items get icons in real pockets or supply markup without changing amounts', async () => {
  const itemIds = ['cell', 'wire', 'casing', 'decoy', 'ration', 'medkit', 'ammo', 'flare'];
  const assets = itemIds.map(id => asset({ id, file: 'assets/' + id + '.png', targetIds: [id],
    category: 'item', pose: 'inventory', facing: 0, weapon: 'none' }));
  const { context, sim } = await runtime(assets);
  let dialog = '';
  const ui = context.ROP_LIFE_UI({ getSim: () => sim, openDialog(kind, title, body) { dialog = body; },
    closeDialog() {}, events() {}, esc: String });
  const beforePockets = JSON.stringify(sim.s), pockets = ui.pockets();
  for (const id of ['cell', 'wire', 'casing', 'decoy']) assert.ok(pockets.includes('data-river-item="' + id + '"'));
  assert.equal(JSON.stringify(sim.s), beforePockets);
  const seen = new Set(['cell', 'wire', 'casing', 'decoy']);
  for (const definition of context.ROP_DATA.life.containers) {
    sim.s.room = definition.room;
    sim.s.player.x = definition.x; sim.s.player.z = definition.z;
    sim.s.life.containers[definition.id] = { open: true, remaining: { ...definition.items } };
    const before = JSON.stringify(sim.s);
    ui.supplies(definition.id);
    for (const id of Object.keys(definition.items)) {
      assert.ok(dialog.includes('data-river-item="' + id + '"'), id + ' in ' + definition.id);
      seen.add(id);
    }
    assert.equal(JSON.stringify(sim.s), before, 'Inspecting reserves does not take an item.');
  }
  assert.deepEqual([...seen].sort(), [...itemIds].sort());
});

test('equipment icons attach to existing disabled controls and ammo readout without enabling or granting tools', async () => {
  const makeElement = () => ({ children: [], style: {}, querySelector(selector) {
    if (selector === '.kit-icon') return this.icon;
    return this.children.find(child => selector === '[data-river-item="' + child.dataset.riverItem + '"]') || null;
  }, prepend(child) { this.children.unshift(child); } });
  const buttons = ['light', 'tracker', 'weld', 'heal', 'flare', 'decoy'].map(key => {
    const button = makeElement();button.dataset = { kit: key };button.disabled = true;button.icon = { style: {} };return button;
  });
  const ammo = makeElement();
  const document = { baseURI: 'file:///local/visual-v1/JOUER.html', addEventListener() {},
    querySelector: selector => selector === '.kit-top > b' ? ammo : null,
    querySelectorAll: selector => selector === '[data-kit]' ? buttons : [],
    createElement: () => ({ dataset: {}, style: {}, setAttribute() {} }) };
  const ids = ['light', 'tracker', 'weld', 'medkit', 'flare', 'decoy', 'ammo'];
  const assets = ids.map(id => asset({ id, file: 'assets/' + id + '.png', targetIds: [id],
    category: 'item', pose: 'inventory', facing: 0, weapon: 'none' }));
  const { context, sim } = await runtime(assets, document);
  context.ROP_APP = { simulation: sim };
  const before = JSON.stringify(sim.s);
  const ui = context.ROP_LIFE_UI({ getSim: () => sim, openDialog() {}, closeDialog() {}, events() {}, esc: String });
  ui.pockets();
  await Promise.resolve();
  assert.deepEqual(buttons.map(button => button.children[0].dataset.riverItem),
    ['light', 'tracker', 'weld', 'medkit', 'flare', 'decoy']);
  assert.ok(buttons.every(button => button.disabled));
  assert.equal(ammo.children[0].dataset.riverItem, 'ammo');
  assert.equal(JSON.stringify(sim.s), before);
});

test('sealed caveau eggs are covered while the broad collision bed keeps its original floor geometry', async () => {
  const { context, renderer, calls, sim } = await runtime([
    asset({ id: 'closed-egg', targetIds: ['egg', 'sealed-egg', 'egg-bed'], category: 'prop',
      pose: 'static', facing: 0, weapon: 'none' })
  ]);
  const room = context.ROP_DATA.rooms.find(room => room.id === 'egg_vault');
  const eggs = room.props.filter(prop => prop.kind === 'sealed-egg');
  assert.equal(eggs.length, 8);
  for (const egg of eggs) renderer.prop(egg, room, sim.s);
  assert.equal(pngs(calls).length, 8);
  calls.length = 0;
  renderer.prop(room.props.find(prop => prop.kind === 'egg-bed'), room, sim.s);
  assert.equal(pngs(calls).length, 0, 'A vertical egg is not stretched across the collision floor.');
  assert.ok(calls.some(call => call.method === 'ellipse'));
  calls.length = 0;
  assert.equal(renderer.extraProp(eggs[0], room, sim.s), true);
  assert.equal(pngs(calls).length, 1);
});

test('the isolation glass frame stays mounted above the floor at its original world anchor', async () => {
  const { context, renderer, calls, sim } = await runtime([
    asset({ id: 'isolation-glass', targetIds: ['glass'], category: 'prop',
      pose: 'static', facing: 0, weapon: 'none' })
  ]);
  const room = context.ROP_DATA.rooms.find(room => room.id === 'isolation');
  const prop = room.props.find(prop => prop.kind === 'glass'), before = JSON.stringify(prop);
  const position = renderer.project(prop.x, prop.z), scale = renderer.scale * (.8 + prop.z * .28);
  renderer.prop(prop, room, sim.s);
  assert.deepEqual(calls.find(call => call.method === 'translate').args, [position.x, position.y - 53 * scale]);
  assert.equal(JSON.stringify(prop), before);
});

test('derived build preserves the original bytes and inserts adapters before native wrappers and UI startup', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'river-sprite-build-'));
  try {
    const fixtureDlc = join(directory, 'dlc/fleuve-de-la-douleur'), fixtureVisual = join(fixtureDlc, 'visual-v1');
    await mkdir(join(fixtureDlc, 'src/river-of-pain'), { recursive: true });
    await mkdir(fixtureVisual, { recursive: true });
    await cp(join(dlc, 'JOUER.html'), join(fixtureDlc, 'JOUER.html'));
    for (const file of ['render.js', 'fidelity-ui.js'])
      await cp(join(src, file), join(fixtureDlc, 'src/river-of-pain', file));
    for (const file of ['sprite-loader.js', 'creature-png.js', 'actors-props-png.js', 'exploration-hud.js'])
      await cp(join(visual, file), join(fixtureVisual, file));
    await writeFile(join(fixtureVisual, 'sprite-manifest.json'), JSON.stringify(empty()));
    const recomposed = await renderRiverOfPainVisuals({ root: directory });
    await assert.rejects(readFile(join(fixtureVisual, 'JOUER.html')), { code: 'ENOENT' },
      'Canonical rendering must not write a derived file.');
    const report = await buildRiverOfPainVisuals({ root: directory });
    const html = await readFile(join(fixtureVisual, 'JOUER.html'), 'utf8');
    assert.equal(recomposed.html, html);
    assert.equal(recomposed.htmlSha256, report.htmlSha256);
    assert.equal(report.sourceSha256, RIVER_ORIGINAL_SHA256);
    assert.equal(digest(await readFile(join(fixtureDlc, 'JOUER.html'))), RIVER_ORIGINAL_SHA256);
    const early = html.indexOf('data-rop-visual="creature-png"');
    const defense = html.indexOf('const base=P.creature;');
    const late = html.indexOf('data-rop-visual="actors-props-png"');
    const startup = html.indexOf("const renderer=new root.ROP_Renderer($('scene'))");
    const guide = html.indexOf('data-rop-visual="exploration-hud"');
    assert.ok(guide > late && guide < startup);
    assert.ok(html.includes('fieldGuide.sprint()') && html.includes('fieldGuide.render(c ?? null)'));
    assert.ok(early > html.indexOf('root.ROP_Renderer=Renderer;') && early < defense);
    assert.ok(late > html.indexOf('root.ROP_FIDELITY_UI=function') && late < startup);
    assert.equal((html.match(/<script src=/g) || []).length, 0, 'Derived scripts remain inline.');
    assert.match(html, /COLONIE HADLEY’S HOPE/);
    await assert.rejects(buildRiverOfPainVisuals({ root: directory, outputPath: join(fixtureDlc, 'JOUER.html') }),
      /only be written inside/);
    // A real, tiny PNG tests the filesystem/media admission separately from the
    // controlled image decoder used by Canvas unit tests.
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aM8sAAAAASUVORK5CYII=', 'base64');
    await mkdir(join(fixtureVisual, 'assets'));
    await writeFile(join(fixtureVisual, 'assets/unit.png'), png);
    const media = asset({ file: 'assets/unit.png', height: 1,
      bounds: { x: 0, y: 0, w: 1, h: 1 }, anchor: { x: .5, y: 1 }, sha256: digest(png) });
    await writeFile(join(fixtureVisual, 'sprite-manifest.json'), JSON.stringify({ ...empty(), assets: [media] }));
    const withMedia = await buildRiverOfPainVisuals({ root: directory });
    assert.deepEqual([withMedia.assets[0].width, withMedia.assets[0].height], [1, 1]);
    assert.match(await readFile(join(fixtureVisual, 'JOUER.html'), 'utf8'), /assets\/unit\.png/);
    await writeFile(join(fixtureVisual, 'sprite-manifest.json'),
      JSON.stringify({ ...empty(), assets: [{ ...media, bounds: { x: 0, y: 0, w: 2, h: 1 } }] }));
    await assert.rejects(buildRiverOfPainVisuals({ root: directory }), /Alpha bounds exceed PNG/);
    await writeFile(join(fixtureVisual, 'sprite-manifest.json'),
      JSON.stringify({ ...empty(), assets: [{ ...media, sha256: '0'.repeat(64) }] }));
    await assert.rejects(buildRiverOfPainVisuals({ root: directory }), /PNG hash differs/);
    await writeFile(join(fixtureVisual, 'sprite-manifest.json'), JSON.stringify(empty()));
    await writeFile(join(fixtureDlc, 'JOUER.html'), html);
    await assert.rejects(buildRiverOfPainVisuals({ root: directory }), /Original v0\.9 bytes failed/);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('painted rooms preserve the native architecture until ready and when image dimensions are invalid', async () => {
  const images = [];
  class Plane {
    constructor() { images.push(this); }
  }
  const { context, renderer, sim, calls, canvasState } = await runtime([], null, { ImageClass: Plane });
  const { visualPlanes } = JSON.parse(await readFile(join(root, 'scripts/river-of-pain-manifest.json')));
  const rooms = new Map(context.ROP_DATA.rooms.map(room => [room.id, room]));
  const snapshot = JSON.stringify(sim.s);
  const draw = room => {
    calls.length = 0;
    renderer.architecture(room, sim.s);
    assert.equal(canvasState().depth, 0);
    return pngs(calls);
  };
  assert.deepEqual(visualPlanes.map(row => row.room).sort(), [...rooms.keys()].sort());
  // All current rooms have a painting. A new id must still fall back safely.
  const unknown = { ...rooms.get('pad'), id: 'unlisted_room' };
  assert.deepEqual(draw(unknown), []);
  assert.equal(images.length, 0);
  for (const [index, row] of visualPlanes.entries()) {
    const room = rooms.get(row.room);
    renderer.cam = 0;
    assert.deepEqual(draw(room), []);
    const native = [...calls];
    const image = images.at(-1);
    assert.equal(images.length, index + 1);
    assert.equal(image.src, 'https://example.test/' + row.path);
    image.complete = true;
    image.naturalWidth = row.width - 1;
    image.naturalHeight = row.height;
    draw(room);
    assert.deepEqual(calls, native, 'wrong dimensions retain every native draw');
    image.naturalWidth = row.width;
    const painted = draw(room);
    assert.equal(painted.length, 1);
    assert.deepEqual(calls.slice(0, native.length), native);
    const [source, x, , width, height] = painted[0].args;
    assert.equal(source, image);
    assert.ok(x <= 1e-6 && x + width >= renderer.w - 1e-6, 'unbroken wall');
    assert.ok(Math.abs(width / height - row.width / row.height) < 1e-6);
    renderer.cam = Math.max(0, room.width - renderer.w);
    const moved = draw(room)[0].args;
    assert.ok(moved[1] + moved[3] >= renderer.w - 1e-6);
    if (renderer.cam) assert.ok(moved[1] < x && x - moved[1] < renderer.cam);
    assert.equal(images.length, index + 1, 'cached requests, including pending and failed loads');
  }
  assert.deepEqual(draw(rooms.get(visualPlanes[0].room)), [], 'first room was evicted');
  assert.equal(images.length, visualPlanes.length + 1);
  assert.equal(JSON.stringify(sim.s), snapshot);
});

function walkingAssets(id) {
  return [1, 2, 3, 4].map(n => asset({ id: id + '-walk' + n, file: 'assets/' + id + '-walk' + n + '.png',
    pose: 'walk' + n, weapon: 'none', targetIds: [id] }));
}

test('walking requires four distinct unarmed phases for one supported person and all four decodes', async () => {
  const walk = walkingAssets('anne');
  const check = assets => validateManifest({ ...empty(), assets });
  check(walk);
  assert.throws(() => check(walk.slice(1)), /incomplete walk cycle/);
  for (const invalid of [{ pose: 'walk5' }, { pose: 'walk2' }, { facing: -1 }, { weapon: 'pulse' },
    { targetIds: ['anne', 'newt'] }, { targetIds: ['joel'] }, { accessory: 'mug' }, { state: 'dead' }]) {
    assert.throws(() => check([{ ...walk[0], ...invalid }, ...walk.slice(1)]));
  }
  const fixture = await runtime(walk);
  const registry = fixture.context.ROP_SPRITES;
  for (const phase of [-1, NaN, Infinity, undefined]) assert.equal(registry.walking('anne', phase), null);
  for (const status of ['pending', 'error']) {
    registry.entries[2].status = status;
    assert.equal(registry.walking('anne', .2), null);
    fixture.calls.length = 0;
    fixture.renderer.person(person({ walk: .2 }), 'anne', true);
    assert.equal(pngs(fixture.calls).length, 0);
  }
});

test('motion follows the live walk phase and facing, with native fallback for unsupported actions', async () => {
  for (const id of ['anne', 'newt', 'brackett', 'paris']) {
    const { renderer, calls, sim } = await runtime(walkingAssets(id));
    sim.s.character = id;
    const prior = JSON.stringify(sim.s);
    for (const facing of [1, -1]) for (let n = 0; n < 8; n++) {
      const body = person({ facing, stowed: true, walk: (n + .5) * Math.PI / 2 });
      const snapshot = JSON.stringify(body);
      calls.length = 0;
      renderer.person(body, id, true);
      const drawn = pngs(calls);
      assert.equal(drawn.length, 1, id);
      assert.equal(drawn[0].args.length, 5);
      assert.ok(drawn[0].args[0].src.endsWith('/' + id + '-walk' + (1 + n % 4) + '.png'));
      assert.equal(Math.sign(calls.find(c => c.method === 'scale').args[0]), facing);
      assert.equal(JSON.stringify(body), snapshot);
      calls.length = 0;
      renderer.person(body, id, true);
      assert.equal(pngs(calls).length, 0, 'Stopped actor must not freeze in mid-stride.');
    }
    let walk = 20;
    for (const changes of [{ crouch: true }, { hp: 0 }, { hurt: .5 }, { reload: 1 }, { aim: { x: 1, z: 0 } }]) {
      calls.length = 0;
      renderer.person(person({ stowed: true, walk: ++walk, ...changes }), id, true);
      assert.equal(pngs(calls).length, 0);
    }
    assert.equal(JSON.stringify(sim.s), prior);
    if (id === 'newt') {
      sim.s.phase = 3;
      calls.length = 0;
      renderer.person(person({ walk: ++walk }), id, true);
      assert.equal(pngs(calls).length, 0);
    }
  }
});

test('stair travel uses its own projected foot position and excludes other connector types and escorts', async () => {
  const { renderer, calls, sim } = await runtime(walkingAssets('brackett'));
  renderer.reduced = false;
  for (const [stage, type, id, expected] of [['travel', 'stairs', 'brackett', true],
    ['travel', 'lift', 'brackett', false], ['travel', 'ladder', 'brackett', false],
    ['boarding', 'stairs', 'brackett', false], ['travel', 'stairs', 'civilian', false]]) {
    sim.s.passages.transit = { stage, type };
    const before = JSON.stringify(sim.s), projection = renderer.project;
    calls.length = 0;
    renderer.connectorActor(180, 320, id, 2);
    assert.equal(pngs(calls).length, Number(expected));
    assert.equal(renderer.project, projection);
    assert.equal(JSON.stringify(sim.s), before);
    if (expected) {
      assert.deepEqual(calls.find(c => c.method === 'translate').args, [180, 320]);
      assert.ok(pngs(calls)[0].args[0].src.endsWith('/brackett-walk2.png'));
    }
  }
  renderer.reduced = true;
  calls.length = 0;
  renderer.connectorActor(180, 320, 'brackett', 2);
  assert.equal(pngs(calls).length, 0);
});

function wardrobeAssets() {
  const early = [
    ...['idle', 'crouch'].map(pose => asset({ id: 'newt-' + pose, pose,
      targetIds: ['newt'], file: 'assets/newt-' + pose + '.png', weapon: 'none' })),
    ...walkingAssets('newt')
  ];
  const late = early.map(a => ({ ...a, state: 'late', id: a.id.replace('newt-', 'newt-late-'),
    file: a.file.replace('newt-', 'newt-late-') }));
  return { early, late };
}

test('late wardrobe is restricted to Newt and each wardrobe must have its own complete walk', () => {
  const { early, late } = wardrobeAssets();
  const check = assets => validateManifest({ ...empty(), assets });
  check([...early, ...late]);
  for (const incomplete of [[...early, ...late.slice(0, -1)], [...early.slice(1, -1), ...late]]) {
    assert.throws(() => check(incomplete), /incomplete walk cycle/);
  }
  for (const change of [{ targetIds: ['anne'] }, { targetIds: ['newt', 'anne'] }, { pose: 'stowed' },
    { category: 'creature' }, { state: 'unknown' }, { facing: -1 }]) {
    assert.throws(() => check([{ ...late[0], ...change }]));
  }
});

test('Newt changes wardrobe at phase 3 across stationary, crouched, ground and stair poses', async () => {
  const { early, late } = wardrobeAssets();
  const { renderer, sim, calls } = await runtime([...early, ...late]);
  renderer.reduced = false;
  sim.s.character = 'newt';
  for (const phase of [0, 1, 2, 3, 1]) {
    sim.s.phase = phase;
    const before = JSON.stringify(sim.s);
    const expect = pose => {
      const images = pngs(calls);
      assert.equal(images.length, 1);
      const name = (phase === 3 ? 'newt-late-' : 'newt-') + pose + '.png';
      assert.ok(images[0].args[0].src.endsWith('/' + name), name);
    };
    const facing = phase < 3 ? 1 : -1;
    for (const pose of ['idle', 'crouch', 'stowed']) {
      calls.length = 0;
      const actor = person({ crouch: pose === 'crouch', stowed: pose === 'stowed', facing });
      renderer.person(actor, 'newt', true);
      // A moving actor can retain its previous integrated phase for a draw.
      calls.length = 0;
      renderer.person(actor, 'newt', true);
      expect(pose === 'crouch' ? pose : 'idle');
    }
    for (let n = 1; n <= 4; n++) {
      const walk = (n - .5) * Math.PI / 2;
      calls.length = 0;
      renderer.person(person({ walk, facing }), 'newt', true);
      expect('walk' + n);
      sim.s.passages.transit = { stage: 'travel', type: 'stairs' };
      calls.length = 0;
      renderer.connectorActor(180, 320, 'newt', walk, facing);
      expect('walk' + n);
      sim.s.passages.transit = null;
    }
    assert.equal(JSON.stringify(sim.s), before);
  }
});

test('a missing late phase never borrows an early image or disables the early cycle', async () => {
  const { early, late } = wardrobeAssets();
  const { context, renderer, sim, calls } = await runtime([...early, ...late]);
  const registry = context.ROP_SPRITES;
  registry.entries.find(e => e.asset.id === 'newt-late-walk3').status = 'failed';
  registry.entries.find(e => e.asset.id === 'newt-late-idle').status = 'failed';
  sim.s.character = 'newt';
  sim.s.phase = 3;
  renderer.reduced = false;
  for (const walk of [0, .5, 2, 4, 5]) {
    assert.equal(registry.walking('newt', walk, 'late'), null);
    assert.equal(registry.walking('newt', walk).asset.state, 'normal');
    calls.length = 0;
    renderer.person(person({ walk }), 'newt', true);
    assert.equal(pngs(calls).length, 0);
  }
});

test('low steps alternate by distance, remain independent of upright cycles and retain native fallback', async () => {
  const { early, late } = wardrobeAssets();
  const low = ['normal', 'late'].flatMap(state => [1, 2, 3, 4].map(i => {
    const name = 'newt-' + state + '-sneak' + i;
    return asset({ id: name, file: 'assets/' + name + '.png', state, weapon: 'none',
      targetIds: ['newt'], pose: 'sneak' + i });
  }));
  const check = assets => validateManifest({ ...empty(), assets });
  assert.throws(() => check([...early, ...late, ...low.slice(1)]), /incomplete walk cycle/);
  const anne = low.slice(0, 4).map(a => ({ ...a, targetIds: ['anne'] }));
  check(anne);
  assert.throws(() => check(anne.slice(0, 2)), /incomplete walk cycle/);
  assert.throws(() => check(anne.map(a => ({ ...a, state: 'late' }))));
  assert.throws(() => check(anne.map(a => ({ ...a, targetIds: ['joel'] }))));
  const { renderer, calls, context, sim } = await runtime([...early, ...late, ...low]);
  const registry = context.ROP_SPRITES;
  renderer.reduced = false;
  sim.s.character = 'newt';
  for (const phase of [1, 3]) {
    sim.s.phase = phase;
    for (let n = 0; n < 4; n++) {
      calls.length = 0;
      renderer.person(person({ crouch: true, walk: n * Math.PI / 2 + .2 }), 'newt', true);
      const src = pngs(calls)[0].args[0].src;
      assert.ok(src.endsWith('/newt-' + (phase === 3 ? 'late' : 'normal') + '-sneak' + (n + 1) + '.png'));
    }
  }
  renderer.reduced = true;
  calls.length = 0;
  renderer.person(person({ crouch: true, walk: 18 }), 'newt', true);
  assert.equal(pngs(calls).length, 0);
  registry.entries.find(e => e.asset.id === 'newt-late-sneak2').status = 'failed';
  assert.equal(registry.walking('newt', .2, 'late', true), null);
  assert.equal(registry.walking('newt', .2, 'late').asset.pose, 'walk1');
  assert.equal(registry.walking('newt', .2, 'normal', true).asset.pose, 'sneak1');
});

test('Anne can change height without restarting her gait, including turns, stops and failed decodes', async () => {
  const low = walkingAssets('anne').map(a => ({ ...a, id: a.id.replace('walk', 'sneak'),
    file: a.file.replace('walk', 'sneak'), pose: a.pose.replace('walk', 'sneak') }));
  const rest = asset({ id: 'anne-crouch', targetIds: ['anne'], file: 'assets/anne-crouch.png',
    pose: 'crouch', weapon: 'none' });
  const { renderer, calls, sim, context } = await runtime([rest, ...walkingAssets('anne'), ...low]);
  renderer.reduced = false;
  sim.s.character = 'anne';
  const before = JSON.stringify(sim.s);
  function verify(walk, facing, crouch, pose) {
    calls.length = 0;
    renderer.person(person({ crouch, walk, facing }), 'anne', true);
    const images = pngs(calls);
    assert.equal(images.length, pose ? 1 : 0);
    if (pose) assert.ok(images[0].args[0].src.endsWith('/anne-' + pose + '.png'), pose);
  }
  verify(0, 1, true, 'crouch');
  for (let n = 0; n < 8; n++) {
    const facing = n < 4 ? 1 : -1;
    const walk = n * Math.PI / 2;
    verify(walk + .1, facing, true, 'sneak' + (n % 4 + 1));
    verify(walk + .2, facing, false, 'walk' + (n % 4 + 1));
    verify(walk + .3, facing, true, 'sneak' + (n % 4 + 1));
    verify(walk + .3, facing, true, 'crouch');
  }
  context.ROP_SPRITES.entries.find(e => e.asset.id === 'anne-sneak4').status = 'failed';
  verify(Math.PI * 4 + .1, 1, true, null);
  verify(Math.PI * 4 + .2, 1, false, 'walk1');
  assert.equal(JSON.stringify(sim.s), before);
});

function runningAssets(id, state = 'normal') {
  return walkingAssets(id).map(a => {
    const pose = a.pose.replace('walk', 'run');
    const name = id + (state === 'late' ? '-late-' : '-') + pose;
    return { ...a, id: name, file: 'assets/' + name + '.png', pose, state };
  });
}

test('sprint cycles must be complete for each outfit and isolated from other gaits', async () => {
  const check = assets => validateManifest({ ...empty(), assets });
  const anne = runningAssets('anne'), early = runningAssets('newt'), late = runningAssets('newt', 'late');
  check([...anne, ...early, ...late]);
  for (const invalid of [runningAssets('anne', 'late'), runningAssets('joel'), runningAssets('brackett'),
    [...anne.slice(0, -1), ...walkingAssets('anne')], [...early.slice(1), ...late], [...early, ...late.slice(1)]]) {
    assert.throws(() => check(invalid));
  }
  const { context } = await runtime([...anne, ...early, ...late, ...walkingAssets('newt')]);
  const registry = context.ROP_SPRITES;
  registry.entries.find(e => e.asset.id === 'newt-late-run4').status = 'failed';
  assert.equal(registry.walking('newt', .25, 'late', false, true), null);
  assert.equal(registry.walking('newt', .25, 'normal', false, true).asset.pose, 'run1');
  assert.equal(registry.walking('newt', .25, 'normal').asset.pose, 'walk1');
  assert.equal(registry.walking('newt', .25, 'normal', true, true), null);
});

test('actual sprint pace, stamina, room, posture and direction govern the painted run', async () => {
  for (const [id, phase, speed] of [['anne', 0, 250], ['newt', 1, 200], ['newt', 3, 200]]) {
    const { early, late } = wardrobeAssets();
    const moving = id === 'anne' ? walkingAssets(id) : [...early, ...late];
    const outfits = id === 'anne' ? runningAssets(id) : [...runningAssets(id), ...runningAssets(id, 'late')];
    const { renderer, calls, sim, context } = await runtime([...moving, ...outfits]);
    renderer.reduced = false;
    Object.assign(sim.s, { character: id, phase, elapsed: 0, chapter: 1, room: 'hab' });
    let x = 320, walk = 0, stamina = 100;
    function step(factor, loss, facing = 1, extra = {}) {
      const distance = speed * factor * .05;
      walk += distance / 18; x += facing * distance; stamina -= loss; sim.s.elapsed += .05;
      const body = person({ x, facing, walk, stamina, ...extra });
      const snapshot = JSON.stringify([sim.s, body]);
      calls.length = 0;
      renderer.person(body, id, true);
      assert.equal(JSON.stringify([sim.s, body]), snapshot);
      const images = pngs(calls);
      if (!images.length) return null;
      assert.equal(Math.sign(calls.find(c => c.method === 'scale').args[0]), facing);
      const stem = id + (phase === 3 ? '-late-' : '-');
      const file = images[0].args[0].src.split('/').at(-1);
      assert.ok(file.startsWith(stem), file);
      return file.slice(stem.length, -4);
    }
    const frame = () => 1 + Math.floor(walk * 2 / Math.PI) % 4;
    assert.equal(step(1, 0), 'walk' + frame());
    for (const dir of [1, -1]) {
      const seen = new Set();
      for (let n = 0; n < 12; n++) {
        const pose = step(1.45, 1.05, dir);
        assert.equal(pose, 'run' + frame());
        seen.add(pose);
      }
      assert.equal(seen.size, 4);
    }
    assert.equal(step(1, 7), 'walk' + frame());
    assert.equal(step(1.45, 0), 'walk' + frame());
    sim.s.room = 'pad';
    assert.equal(step(1.45, 1.05), 'walk' + frame());
    sim.s.chapter++;
    assert.equal(step(1.45, 1.05), 'walk' + frame());
    assert.equal(step(1.45, 1.05, 1, { crouch: true }), null);
    renderer.reduced = true;
    assert.equal(step(1.45, 1.05), null);
    renderer.reduced = false;
    assert.equal(step(0, 1.05), id === 'anne' ? null : 'idle');
    context.ROP_SPRITES.entries.find(e => e.asset.pose === 'run4' &&
      e.asset.state === (phase === 3 ? 'late' : 'normal')).status = 'failed';
    assert.equal(step(1.45, 1.05), null);
    assert.equal(step(1, -.75), 'walk' + frame());
  }
});

test('only flight frames lift the entire sprite above the native ground anchor', async () => {
  const poses = runningAssets('anne');
  poses[0].groundClearance = 4;
  poses[2].groundClearance = 5;
  const check = assets => validateManifest({ ...empty(), assets });
  check(poses);
  for (const invalid of [0, -1, NaN, Infinity, poses[0].height * .4, '4']) {
    assert.throws(() => check([{ ...poses[0], groundClearance: invalid }, ...poses.slice(1)]));
  }
  assert.throws(() => check([poses[0], { ...poses[1], groundClearance: 4 }, ...poses.slice(2)]));
  const { renderer, calls, context } = await runtime(poses);
  const sprites = context.ROP_SPRITES;
  for (const [i, entry] of sprites.entries.entries()) for (const facing of [1, -1]) {
    calls.length = 0;
    assert.ok(sprites.draw(renderer.ctx, entry, { x: 120, y: 240, facing, scale: 1.5 }));
    const translate = calls.find(c => c.method === 'translate');
    assert.deepEqual(translate.args, [120, 240 - [4, 0, 5, 0][i] * 1.5]);
  }
});

test('the native import commits session UI changes only after loading and preserves new storage warnings', async () => {
  const html = await readFile(join(visual, 'JOUER.html'), 'utf8');
  const start = html.indexOf('function clearNotice()');
  const end = html.indexOf('function stored()', start);
  const importer = html.split('\n').find(line => line.startsWith("$('import-file').addEventListener('change'"));
  assert.ok(start >= 0 && end > start && importer);
  assert.equal(html.split('restoreSessionView();').length - 1, 5);
  assert.ok(html.includes('restoreSessionView();started=true;if(!resume)replaceStored();'));
  assert.ok(html.includes('sim.retry();restoreSessionView();closeDialog(true);'));
  assert.ok(html.includes('sim.nextChapter();restoreSessionView();events();'));
  assert.ok(html.includes('C.parseSave(text);sim.load(text);restoreSessionView();started=true;'));
  const classes = new Set(['visible']);
  const notice = { textContent: 'previous', classList: {
    add: value => classes.add(value), remove: value => classes.delete(value)
  } };
  let change, buttons;
  const noop = () => {};
  const nodes = { notice, menu: {}, 'import-file': {
    addEventListener(event, handler) { assert.equal(event, 'change'); change = handler; }
  } };
  const ui = {
    $: id => nodes[id], root: { ROP_MOBILITY: { mounted: s => s.driver } },
    C: { parseSave: text => JSON.parse(text) },
    sim: { s: { player: { crouch: false } }, load(text) { this.s = JSON.parse(text); } },
    noticeTimer: 3, crouchToggle: true, mapMode: 'local', mapLevel: '1',
    mapFocus: 'pad', renderer: { room: 'pad' }, started: true, storageBroken: false,
    openDialog(kind, title, body, actions) { assert.equal(kind, 'confirmImport'); buttons = actions; },
    closeDialog: noop, playingUi: noop, renderHud: noop, save: noop, briefing: noop,
    replaceStored() { ui.notify('fresh warning'); }
  };
  vm.runInNewContext(html.slice(start, end) + '\n' + importer, ui);
  const choose = text => change({ target: { files: [{ size: text.length, text: async () => text }] } });
  const payload = JSON.stringify({ status: 'playing', player: { crouch: false } });
  await choose(payload);
  buttons[0].run();
  assert.deepEqual([notice.textContent, ui.noticeTimer, ui.mapFocus, ui.crouchToggle], ['previous', 3, 'pad', true]);
  await choose('invalid');
  assert.ok(notice.textContent.startsWith('Sauvegarde refusée') && classes.has('visible'));
  assert.deepEqual([ui.mapMode, ui.mapLevel, ui.mapFocus, ui.renderer.room], ['local', '1', 'pad', 'pad']);
  await choose(payload);
  buttons[1].run();
  assert.deepEqual([ui.mapMode, ui.mapLevel, ui.mapFocus, ui.renderer.room], ['colony', 'all', null, '']);
  assert.equal(ui.crouchToggle, false);
  assert.ok(classes.has('visible'));
  assert.deepEqual([notice.textContent, ui.noticeTimer], ['fresh warning', 4.5]);
  ui.replaceStored = noop;
  for (const driver of [false, true]) {
    await choose(JSON.stringify({ status: 'playing', driver, player: { crouch: true } }));
    buttons[1].run();
    assert.equal(ui.crouchToggle, !driver);
    assert.equal(classes.has('visible'), false);
    assert.deepEqual([notice.textContent, ui.noticeTimer], ['', 0]);
  }
});

const fieldGuide = require(join(visual, 'exploration-hud.js'));
const guideModel = require(join(src, 'core.js'));
const guideData = require(join(src, 'data.js'));

test('the guide resolves every objective and tracked job step on both playable floors without mutating state', () => {
  const goals = new Set(), steps = new Set();
  function check(sim, id, kind) {
    // The native HUD initializes resident positions during its first query.
    const current = sim.candidates()[0] ?? null;
    const previous = JSON.stringify(sim.s);
    const info = fieldGuide.reading(sim, guideModel, null, current);
    assert.equal(info.goal.kind, kind);
    assert.equal(info.target.id, id);
    assert.ok(info.ready || info.path.length > 0, id);
    assert.ok(Number.isFinite(info.distance), id);
    if (sim.s.mode === 'classic') assert.ok(info.path.every(p => p.z === .7));
    assert.equal(JSON.stringify(sim.s), previous);
  }
  for (const mode of ['hybrid', 'classic']) {
    for (const chapter of guideData.chapters) {
      for (const [index, objective] of chapter.objectives.entries()) {
        const state = guideModel.createState('story', mode);
        Object.assign(state, { room: objective.room, character: chapter.character, phase: chapter.phase,
          chapter: chapter.index, objective: index, visited: [objective.room] });
        check(new guideModel.Simulation(state), objective.id, 'mission');
        goals.add(objective.id);
      }
    }
    for (const job of guideData.jobs) {
      for (const [n, step] of job.steps.entries()) {
        const state = guideModel.createState('story', mode);
        const chapter = guideData.chapters[job.childOnly ? 6 : 1];
        Object.assign(state, { room: step.room, chapter: chapter.index, phase: chapter.phase,
          character: chapter.character, visited: [step.room] });
        state.exploration.jobs[job.id] = n;
        const sim = new guideModel.Simulation(state);
        assert.equal(sim.trackJob(job.id), true);
        check(sim, step.id, 'detour');
        steps.add(step.id);
      }
    }
  }
  const metrics = require('./river-of-pain-manifest.json').coveragePass19;
  assert.deepEqual(metrics.map(r => r.after), [goals.size, steps.size, 12, 4]);
  assert.deepEqual(metrics.map(r => r.total), [49, 18, 12, 4]);
  assert.ok(metrics.every(r => r.before === 0));
});

test('only the first interaction can light the arrival ring and the active room determines the exit', () => {
  const sim = new guideModel.Simulation(guideModel.createState('story', 'hybrid'));
  const read = () => fieldGuide.reading(sim, guideModel);
  assert.equal(read().symbol, '→');
  assert.ok(read().distance > 330);
  Object.assign(sim.s.player, { x: 667, z: .81 });
  assert.equal(read().ready, true);
  assert.equal(read().symbol, 'E');
  const candidates = sim.candidates.bind(sim);
  sim.candidates = () => [{ type: 'object', ref: { id: 'other' } }, ...candidates()];
  assert.equal(read().ready, false);
  sim.candidates = candidates;
  sim.s.objective++;
  assert.equal(read().route.at(-1), sim.objective.room);
  assert.equal(read().target.to, read().route[1]);
  sim.s.passages.transit = { stage: 'travel' };
  assert.equal(read(), null);
  sim.s.passages.transit = null;
  sim.s.systems.hiding = 'cover';
  assert.equal(read(), null);
  sim.s.status = 'complete';
  sim.s.systems.hiding = null;
  assert.equal(read(), null);
});

test('all twelve stored markers can be selected, and stale references cannot survive replacement or import', () => {
  const sim = new guideModel.Simulation(guideModel.createState('story', 'hybrid'));
  const pins = sim.s.systems.markers;
  for (let n = 0; n < 12; ++n) {
    sim.s.player.x += 5;
    assert.equal(sim.dropMarker(), true);
  }
  assert.equal(pins.length, 12);
  const oldest = pins[0];
  for (const pin of pins) {
    const cue = fieldGuide.reading(sim, guideModel, pin);
    assert.equal(cue.target, pin);
    assert.equal(cue.goal.kind, 'marker');
  }
  assert.equal(fieldGuide.reading(sim, guideModel, pins.at(-1)).symbol, '✓');
  assert.equal(sim.dropMarker(), true);
  assert.equal(fieldGuide.destination(sim, oldest).kind, 'mission');
  const restored = new guideModel.Simulation(guideModel.parseSave(sim.save()).state);
  assert.equal(restored.s.systems.markers.length, 12);
  assert.equal(fieldGuide.destination(restored, pins[1]).kind, 'mission');
});

test('an unavailable detour, a blocked local route and an active escort produce safe guidance', () => {
  const sim = new guideModel.Simulation(guideModel.createState('story', 'hybrid'));
  assert.ok(sim.trackJob(guideData.jobs.find(j => j.childOnly).id));
  assert.equal(fieldGuide.destination(sim).kind, 'mission');
  const blocked = fieldGuide.reading(sim, { ...guideModel, localPath: () => [] });
  assert.equal(blocked.point, undefined);
  assert.equal(blocked.ready, false);
  sim.s.escort = { goal: 'ops', name: 'Essai', x: 300, z: .7, room: sim.s.room };
  assert.equal(fieldGuide.destination(sim).kind, 'escort');
  assert.equal(fieldGuide.reading(sim, guideModel).route.at(-1), 'ops');
});
