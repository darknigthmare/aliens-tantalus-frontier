import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_TRANSIT_ART_V239 as art, XENO_TRIALS_TRANSIT_ASSETS_V239,
  createXenoTrialsTransitImagesV239, drawXenoTrialsTransitArtV239 } from '../src/xeno-trials-transit-art-v239.js';

// Real, byte-identical generated PNG. The decoding helper reads alpha without
// rewriting the image. Canvas and Image doubles below test only presentation
// contracts/lifecycle, and do not claim browser or native passage coverage.
const png = await readFile(new URL(`..${art.path}`, import.meta.url));
function decodeRgba(bytes) {
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  let width, height; const chunks = [];
  for (let offset = 8; offset < bytes.length;) {
    const size = bytes.readUInt32BE(offset), type = bytes.toString('ascii', offset + 4, offset + 8);
    const body = bytes.subarray(offset + 8, offset + 8 + size);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      assert.equal(body[8], 8); assert.equal(body[9], 6); assert.equal(body[12], 0);
    }
    if (type === 'IDAT') chunks.push(body);
    offset += size + 12;
  }
  const stride = width * 4, raw = inflateSync(Buffer.concat(chunks));
  assert.equal(raw.length, height * (stride + 1));
  const rgba = Buffer.alloc(width * height * 4);
  const paeth = (a, b, c) => {
    const value = a + b - c, pa = Math.abs(value - a), pb = Math.abs(value - b), pc = Math.abs(value - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]; assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x, a = x >= 4 ? rgba[at - 4] : 0;
      const b = y ? rgba[at - stride] : 0, c = x >= 4 && y ? rgba[at - stride - 4] : 0;
      const prediction = filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b
        : filter === 3 ? Math.floor((a + b) / 2) : paeth(a, b, c);
      rgba[at] = (raw[y * (stride + 1) + 1 + x] + prediction) & 255;
    }
  }
  return { width, height, alpha: (x, y) => rgba[(y * width + x) * 4 + 3] };
}
const decoded = decodeRgba(png);
const readyImage = () => ({ naturalWidth: art.sourceWidth, naturalHeight: art.sourceHeight });
const settle = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
function context() {
  const calls = [], stack = [];
  const ctx = { globalAlpha: 1, calls,
    save() { stack.push(this.globalAlpha); calls.push(['save']); },
    restore() { this.globalAlpha = stack.pop(); calls.push(['restore']); }
  };
  for (const name of ['translate', 'scale', 'drawImage', 'fillRect', 'fillText', 'beginPath', 'arc', 'fill'])
    ctx[name] = (...args) => calls.push([name, ...args]);
  return ctx;
}

test('the original MIRE image has its declared bytes, dimensions and exact asset admission', () => {
  assert.equal(createHash('sha256').update(png).digest('hex'), art.sha256);
  assert.deepEqual([decoded.width, decoded.height], [1536, 1024]);
  assert.deepEqual(XENO_TRIALS_TRANSIT_ASSETS_V239, [art.path]);
  assert.ok(Object.isFrozen(art)); assert.ok(Object.isFrozen(art.frame));
  assert.ok(Object.isFrozen(XENO_TRIALS_TRANSIT_ASSETS_V239));
  assert.equal(art.canonExact, false); assert.equal(art.sourceKind, 'generated-original-mire');
  assert.equal(art.styleReference, '/assets/openai/xeno-trials-v205/stages/containment-deck.png');
});

test('its conservative aperture remains transparent and its contact threshold lies at the frame floor', () => {
  let zero = 0, total = 0, max = 0;
  for (let y = art.aperture.y; y < art.aperture.y + art.aperture.height; y++)
    for (let x = art.aperture.x; x < art.aperture.x + art.aperture.width; x++) {
      const alpha = decoded.alpha(x, y); total++; zero += alpha === 0 ? 1 : 0; max = Math.max(max, alpha);
    }
  assert.ok(zero / total > .96); assert.ok(max <= 2);
  assert.equal(decoded.alpha(0, 0), 0); assert.equal(decoded.alpha(1535, 0), 0);
  assert.ok(decoded.alpha(768, 950) > 240);
  assert.ok(decoded.alpha(768, art.thresholdSourceY) > 128);
  assert.ok(decoded.alpha(768, 958) <= 4);
  assert.equal(art.frame.y + art.frame.height, 958);
});

test('a real-sized image is cropped by metadata and preserves source aspect and ground contact', () => {
  const ctx = context(), image = readyImage();
  const result = drawXenoTrialsTransitArtV239(ctx, { image, x: 1400, groundY: 450, width: 800, height: 600, state: 'ready' });
  assert.equal(result.state, 'ready'); assert.equal(result.groundY, 450);
  assert.equal(result.top + result.height, result.bottom);
  assert.equal(result.thresholdSourceY, 934);
  const fit = result.width / art.frame.width;
  assert.equal(result.top + (art.thresholdSourceY - art.frame.y) * fit, 450);
  assert.equal(result.bottom, 450 + (958 - 934) * fit);
  assert.equal(result.width / result.height, art.frame.width / art.frame.height);
  assert.equal(result.width, 800);
  assert.deepEqual(ctx.calls.find(row => row[0] === 'drawImage').slice(2, 6), [65, 72, 1406, 886]);
  assert.ok(result.clearArtBounds.left > result.left);
  assert.ok(result.clearArtBounds.bottom < 450);
  // Native passage guard is 600 world units wide and 390 high. This measures
  // its art aperture at the real floor anchor, excluding only the 3-unit sill
  // seam at the feet. The PNG remains behind the bodies; this is a visual
  // geometry fixture, not a claim that a native passage was played here.
  assert.ok(result.clearArtBounds.left <= 1400 - 300);
  assert.ok(result.clearArtBounds.right >= 1400 + 300);
  assert.ok(result.clearArtBounds.top <= 450 - 390);
  assert.ok(result.clearArtBounds.bottom >= 450 - 3);
  const sourceX = world => art.frame.x + (world - result.left) / fit;
  const sourceY = world => art.frame.y + (world - result.top) / fit;
  for (let y = Math.floor(sourceY(450 - 390)); y < Math.ceil(sourceY(450 - 3)); y++)
    for (let x = Math.floor(sourceX(1400 - 300)); x < Math.ceil(sourceX(1400 + 300)); x++)
      assert.ok(decoded.alpha(x, y) <= 4);
  assert.equal(ctx.globalAlpha, 1);
});

test('mirrored hardware never mirrors its display text, fills the aperture or mutates its input', () => {
  const ctx = context(), options = { image: readyImage(), x: -400, groundY: 450,
    facing: -1, state: 'armed', label: 'WY · MIRE 02', timeMs: 250 };
  const before = JSON.stringify(options), result = drawXenoTrialsTransitArtV239(ctx, options);
  assert.equal(JSON.stringify(options), before); assert.equal(result.state, 'armed');
  const scale = ctx.calls.findIndex(row => row[0] === 'scale');
  const restore = ctx.calls.findIndex((row, index) => index > scale && row[0] === 'restore');
  const text = ctx.calls.findIndex(row => row[0] === 'fillText');
  assert.deepEqual(ctx.calls[scale], ['scale', -1, 1]); assert.ok(text > restore);
  const fills = ctx.calls.filter(row => row[0] === 'fillRect'); assert.equal(fills.length, 1);
  assert.ok(fills[0][4] < result.height * .1);
  assert.equal(ctx.calls.filter(row => row[0] === 'arc').length, 2);
  assert.ok(ctx.calls.some(row => row[0] === 'fillText' && row[1] === 'TRANSIT AUTORISÉ'));
});

test('reduced motion leaves stable lamps and all recognized states draw without a panel', () => {
  for (const state of ['closed', 'ready', 'armed', 'transit', 'cooldown']) {
    const a = context(), b = context();
    const options = { image: readyImage(), x: 1400, groundY: 450, state, reducedMotion: true };
    assert.equal(drawXenoTrialsTransitArtV239(a, { ...options, timeMs: 0 }).state, state);
    assert.equal(drawXenoTrialsTransitArtV239(b, { ...options, timeMs: 1000 }).state, state);
    assert.deepEqual(a.calls, b.calls);
  }
});

test('unknown state falls back while bad images and invalid geometry draw nothing', () => {
  const ctx = context(), good = { image: readyImage(), x: 0, groundY: 450 };
  assert.equal(drawXenoTrialsTransitArtV239(ctx, { ...good, state: '__proto__' }).state, 'closed');
  for (const bad of [{ image: null }, { image: { naturalWidth: 12, naturalHeight: 12 } },
    { x: NaN }, { groundY: Infinity }, { width: 0 }, { height: -2 }]) {
    const fresh = context(); assert.equal(drawXenoTrialsTransitArtV239(fresh, { ...good, ...bad }), null);
    assert.deepEqual(fresh.calls, []);
  }
});

test('the optional image loader requests once, caches only while alive and returns the actual image', async () => {
  const images = new Map(), image = readyImage(); let requests = 0, ready = 0;
  const get = createXenoTrialsTransitImagesV239(images, async path => {
    assert.equal(path, art.path); requests++; return image;
  }, () => true, () => ready++);
  assert.equal(get(), null); assert.equal(get(), null); await settle();
  assert.equal(requests, 1); assert.equal(ready, 1); assert.equal(get(), image);
});

test('stopped, failed or late image requests never revive a runtime or retry every frame', async () => {
  for (const reject of [false, true]) {
    const images = new Map(); let live = true, resolve, requests = 0, ready = 0;
    const get = createXenoTrialsTransitImagesV239(images, () => {
      requests++; return reject ? Promise.reject(new Error('fixture image unavailable'))
        : new Promise(done => { resolve = done; });
    }, () => live, () => ready++);
    get(); await settle();
    if (!reject) { live = false; resolve(readyImage()); }
    await settle(); assert.equal(get(), null); await settle();
    assert.equal(requests, 1); assert.equal(ready, 0); assert.equal(images.size, 0);
  }
  let calls = 0;
  const stopped = createXenoTrialsTransitImagesV239(new Map(), () => { calls++; }, () => false);
  assert.equal(stopped(), null); await settle(); assert.equal(calls, 0);
});
