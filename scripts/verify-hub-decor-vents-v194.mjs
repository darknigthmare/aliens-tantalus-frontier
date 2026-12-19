import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { HUB_VENT_TEXTURE_CROPS_V142 } from '../src/hub-vent-scene-v142.js';
import { HUB_DECOR_VENT_ASSETS_V194, HUB_DECOR_VENT_MATERIALS_V194,
  getHubDecorVentMaterialV194, paintHubDecorVentMaterialV194 } from '../src/hub-decor-vents-v194.js';

const root = new URL('../', import.meta.url);
function fixture() {
  const calls = [], stack = [];
  const ctx = { globalAlpha: .9, fillStyle: '#000',
    save() { stack.push({ globalAlpha: this.globalAlpha, fillStyle: this.fillStyle }); calls.push(['save']); },
    restore() { Object.assign(this, stack.pop()); calls.push(['restore']); },
    beginPath() {}, rect: (...args) => calls.push(['rect', ...args]), clip: () => calls.push(['clip']),
    fillRect: (...args) => calls.push(['fillRect', ...args, ctx.globalAlpha]),
    drawImage: (...args) => calls.push(['drawImage', ...args, ctx.globalAlpha]) };
  const images = new Map(HUB_DECOR_VENT_ASSETS_V194.map(asset => [asset.path,
    { complete: true, naturalWidth: asset.width, naturalHeight: asset.height, src: asset.path }]));
  return { ctx, images, calls, stack };
}

test('duct crops sample unchanged original closed material faces at the native logical aspect ratios', async () => {
  for (const asset of HUB_DECOR_VENT_ASSETS_V194) {
    const bytes = await fs.readFile(new URL(asset.path.slice(1), root));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), asset.width); assert.equal(bytes.readUInt32BE(20), asset.height);
    assert.equal(bytes[24], 8); assert.equal(bytes[25], 6);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
  }
  for (const role of ['wall', 'service']) {
    const material = getHubDecorVentMaterialV194(role), native = HUB_VENT_TEXTURE_CROPS_V142[role], source = material.source;
    assert.equal(material.exact, false); assert.deepEqual(material.logicalSource, { w: native.w, h: native.h });
    assert.equal(source.w / source.h, native.w / native.h);
    assert.ok(source.x >= 0 && source.y >= 0 && source.x + source.w <= 1254 && source.y + source.h <= 1254);
    assert.equal(material.maximumLogicalScale, .66); assert.ok(Object.isFrozen(material.source));
  }
  assert.equal(getHubDecorVentMaterialV194('ladder'), null, 'The historically unused ladder crop must not acquire a new consumer.');
});

test('native tile periods, uniform scale and bounds clip remain identical for segments and junctions', () => {
  const { ctx, calls, images } = fixture();
  for (const role of ['wall', 'service']) for (const h of [80, 130, 132, 500]) {
    calls.length = 0;
    const bounds = { x: -183.5, y: 120.25, w: 588, h }, before = structuredClone(bounds);
    const receipt = paintHubDecorVentMaterialV194(ctx, images, { role, bounds, opacity: .73 });
    const native = HUB_VENT_TEXTURE_CROPS_V142[role], scale = Math.min(.66, h / native.h);
    assert.equal(receipt.scale, scale); assert.equal(receipt.tileWidth, native.w * scale); assert.equal(receipt.tileHeight, native.h * scale);
    assert.deepEqual(calls[1], ['rect', bounds.x, bounds.y, bounds.w, bounds.h]);
    for (const tile of receipt.tiles) {
      assert.equal(tile.target.w / tile.source.w, scale); assert.equal(tile.target.h / tile.source.h, scale);
      assert.ok(tile.target.w <= native.w * .66 && tile.target.h <= native.h * .66);
    }
    assert.equal(receipt.tiles[0].target.x, bounds.x); assert.equal(receipt.tiles[0].target.y, bounds.y);
    assert.deepEqual(bounds, before); assert.equal(receipt.physicalGeometryChanged, false);
  }
});

test('opaque material backing precedes raster opacity and caller context is restored even on draw failure', () => {
  const { ctx, images, calls, stack } = fixture(), before = { globalAlpha: ctx.globalAlpha, fillStyle: ctx.fillStyle };
  const spec = { role: 'wall', bounds: { x: 10, y: 20, w: 100, h: 130 }, opacity: .82 };
  const receipt = paintHubDecorVentMaterialV194(ctx, images, spec);
  const backing = calls.find(call => call[0] === 'fillRect'), paint = calls.find(call => call[0] === 'drawImage');
  assert.equal(backing.at(-1), 1); assert.equal(paint.at(-1), before.globalAlpha * spec.opacity);
  assert.equal(receipt.solidBacking, HUB_DECOR_VENT_MATERIALS_V194.wall.backing);
  assert.equal(ctx.globalAlpha, before.globalAlpha); assert.equal(ctx.fillStyle, before.fillStyle); assert.equal(stack.length, 0);
  ctx.drawImage = () => { throw Error('fixture paint error'); };
  assert.throws(() => paintHubDecorVentMaterialV194(ctx, images, spec), /fixture paint error/);
  assert.equal(ctx.globalAlpha, before.globalAlpha); assert.equal(ctx.fillStyle, before.fillStyle); assert.equal(stack.length, 0);
});

test('missing or wrong-size images and invalid regions decline before painting for native fallback', () => {
  const { ctx, images, calls } = fixture(), spec = { role: 'wall', bounds: { x: 0, y: 0, w: 132, h: 132 } };
  assert.equal(paintHubDecorVentMaterialV194(ctx, new Map(), spec), false);
  assert.equal(paintHubDecorVentMaterialV194(ctx, images, { ...spec, role: 'invented-exit' }), false);
  assert.equal(paintHubDecorVentMaterialV194(ctx, images, { ...spec, bounds: { ...spec.bounds, h: 0 } }), false);
  assert.equal(paintHubDecorVentMaterialV194(ctx, images, { ...spec, opacity: NaN }), false);
  images.get(HUB_DECOR_VENT_ASSETS_V194[0].path).naturalHeight = 1;
  assert.equal(paintHubDecorVentMaterialV194(ctx, images, spec), false);
  assert.deepEqual(calls, []);
});
