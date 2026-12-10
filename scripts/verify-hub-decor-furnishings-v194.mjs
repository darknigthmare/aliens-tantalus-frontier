import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getHubNativePropPlacementV139 } from '../src/hub-prop-placements-v136.js';
import { HUB_DECKS } from '../src/hub-game.js';
import { cryoCapsulesV188 } from '../src/hub-prologue-rooms-v188.js';
import { HUB_DECOR_FURNISHING_ASSETS_V194, HUB_DECOR_FURNISHINGS_V194,
  getHubDecorFurnishingV194, resolveHubDecorFurnishingV194, getHubDecorFurnishingPlacementV194,
  drawHubDecorFurnishingV194, drawHubDecorCryoCapsuleV194 } from '../src/hub-decor-furnishings-v194.js';

const root = new URL('../', import.meta.url);
function png(bytes) {
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20), parts = [];
  assert.equal(bytes[24], 8); assert.equal(bytes[25], 6); assert.equal(bytes[28], 0);
  for (let cursor = 8; cursor < bytes.length;) {
    const length = bytes.readUInt32BE(cursor), type = bytes.toString('ascii', cursor + 4, cursor + 8);
    if (type === 'IDAT') parts.push(bytes.subarray(cursor + 8, cursor + 8 + length));
    cursor += length + 12;
  }
  const raw = inflateSync(Buffer.concat(parts)), stride = width * 4, pixels = Buffer.alloc(stride * height);
  const paeth = (a, b, c) => { const p = a + b - c, x = Math.abs(p-a), y = Math.abs(p-b), z = Math.abs(p-c); return x <= y && x <= z ? a : y <= z ? b : c; };
  for (let y = 0; y < height; y++) {
    const begin = y * (stride+1), filter = raw[begin]; assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const i = y * stride+x, a = x >= 4 ? pixels[i-4] : 0, b = y ? pixels[i-stride] : 0, c = y && x >= 4 ? pixels[i-stride-4] : 0;
      pixels[i] = (raw[begin+1+x] + (filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b : filter === 3 ? Math.floor((a+b)/2) : paeth(a,b,c))) & 255;
    }
  }
  return { width, height, alpha: (x, y) => pixels[(y*width+x)*4+3] };
}
function fixture() {
  const calls = [];
  const ctx = { save: () => calls.push(['save']), restore: () => calls.push(['restore']),
    translate: (...args) => calls.push(['translate', ...args]), scale: (...args) => calls.push(['scale', ...args]),
    drawImage: (...args) => calls.push(['drawImage', ...args]) };
  const images = new Map(HUB_DECOR_FURNISHING_ASSETS_V194.map(a => [a.path,
    { complete: true, naturalWidth: a.width, naturalHeight: a.height }]));
  return { ctx, images, calls };
}
const native = id => getHubNativePropPlacementV139({ id, asset: '/native-test-source.png',
  sourceSize: { width: 1254, height: 1254 }, renderHeight: 96, collider: { width: 110, height: 40 } });

test('all generated originals have their pinned bytes, measured crops and actual opaque feet', async () => {
  const decoded = new Map();
  for (const asset of HUB_DECOR_FURNISHING_ASSETS_V194) {
    const bytes = await readFile(new URL(asset.path.slice(1), root));
    assert.equal(bytes.length, asset.bytes); assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
    const im = png(bytes); assert.equal(im.width, asset.width); assert.equal(im.height, asset.height);
    assert.equal(asset.exact, false); assert.ok(im.alpha(0,0) < 16); decoded.set(asset.path, im);
  }
  for (const cell of Object.values(HUB_DECOR_FURNISHINGS_V194.cells)) {
    const im = decoded.get(cell.asset), s = cell.source;
    assert.ok(s.x >= 0 && s.y >= 0 && s.x+s.w <= im.width && s.y+s.h <= im.height);
    let opaqueBottom = 0;
    for (let y=0;y<s.h;y++) for(let x=0;x<s.w;x++) if(im.alpha(s.x+x,s.y+y)>=192) opaqueBottom=Math.max(opaqueBottom,y+1);
    assert.equal(opaqueBottom, cell.footSourceY, `${cell.id}: physical foot must exclude transparent padding`);
  }
});

test('six actual native station plans keep physical feet, worktop heights and supported collider lengths without stretching', () => {
  const { ctx, images, calls } = fixture();
  for (const id of ['bridge','combat-information','science-lab','workshop','mess','briefing']) {
    const plan = HUB_DECKS.flatMap(deck=>deck.rooms).find(room=>room.id===id).propPlacementV139;
    const before = structuredClone(plan), result = drawHubDecorFurnishingV194(ctx, images, plan, { roomId: id });
    assert.ok(result, id); assert.equal(result.footY, plan.opaqueFoot.y);
    assert.ok(Math.abs(result.surface.y-plan.usefulSurface.supportY)<1e-8, `${id}: props and one-way top must stay supported`);
    assert.ok(Math.abs(result.bounds.w/result.source.w-result.bounds.h/result.source.h)<1e-10);
    for (const collider of plan.colliders) {
      assert.ok(collider.x>=result.surface.x-.5 && collider.x+collider.w<=result.surface.x+result.surface.w+.5,
        `${id}: physical support cannot protrude beyond the visible tabletop`);
    }
    assert.deepEqual(plan,before); assert.equal(result.exact,false);
  }
  assert.equal(calls.filter(c=>c[0]==='drawImage').length,6);
  const sensor=HUB_DECKS.flatMap(deck=>deck.rooms).find(room=>room.id==='sensor-array').propPlacementV139;
  assert.equal(drawHubDecorFurnishingV194(ctx,images,sensor),null,'A wider real top must keep native art until a matching model is available.');
});

test('unsupported narrow counter and oblique sockets keep native art, as do functionally different beds and lockers', () => {
  const { ctx, images, calls } = fixture();
  const narrow = { kind:'work-counter',support:'rear-floor',x:10,y:578,w:56,h:46,contactYV139:624 };
  assert.equal(drawHubDecorFurnishingV194(ctx,images,narrow),null);
  assert.equal(resolveHubDecorFurnishingV194({ ...narrow,kind:'locker' }),null);
  assert.equal(resolveHubDecorFurnishingV194(native('medical')),null);
  assert.equal(resolveHubDecorFurnishingV194({ ...native('mess'),projectionDxPerY:19/12 }),null);
  assert.equal(resolveHubDecorFurnishingV194({ ...native('mess'),view:'parallel-oblique' }),null);
  assert.deepEqual(calls,[]);
});

test('missing, incomplete and wrong-size originals never suppress the native fallback', () => {
  const { ctx, images, calls } = fixture(), plan = native('mess'), asset = getHubDecorFurnishingV194('mess-round-table').asset;
  assert.equal(drawHubDecorFurnishingV194(ctx,new Map(),plan),null);
  images.get(asset).complete=false; assert.equal(drawHubDecorFurnishingV194(ctx,images,plan),null);
  images.get(asset).complete=true; images.get(asset).naturalWidth=1;
  assert.equal(drawHubDecorFurnishingV194(ctx,images,plan),null); assert.deepEqual(calls,[]);
});

test('closed near-floor capsules preserve their native number, length and feet while the open capsule stays native', () => {
  const { ctx, images, calls } = fixture(), capsules = cryoCapsulesV188(), before = structuredClone(capsules);
  for (const capsule of capsules) {
    const receipt = drawHubDecorCryoCapsuleV194(ctx,images,capsule);
    if(capsule.open) { assert.equal(receipt,null); continue; }
    assert.equal(receipt.number,capsule.number); assert.equal(receipt.footY,capsule.feetY);
    assert.equal(receipt.bounds.w,capsule.w); assert.ok(receipt.bounds.h < capsule.h);
    assert.ok(Math.abs(receipt.bounds.w/receipt.source.w-receipt.bounds.h/receipt.source.h)<1e-10);
  }
  assert.deepEqual(capsules,before); assert.equal(calls.filter(c=>c[0]==='drawImage').length,3);
});

test('mirroring changes only the presentation matrix around the preserved native socket', () => {
  const { ctx, images, calls } = fixture(), entry={ ...native('workshop'),mirroredV139:true };
  const before=structuredClone(entry), result=drawHubDecorFurnishingV194(ctx,images,entry);
  assert.ok(result); assert.deepEqual(calls.find(c=>c[0]==='scale'),['scale',-1,1]);
  assert.deepEqual(calls.find(c=>c[0]==='translate'),['translate',result.bounds.x+result.bounds.w,result.bounds.y]);
  assert.deepEqual(entry,before); assert.deepEqual(calls.at(-1),['restore']);
  assert.equal(getHubDecorFurnishingPlacementV194({ x:NaN,y:0,w:1,h:1 },getHubDecorFurnishingV194('mess-round-table')),null);
});
