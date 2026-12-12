// The existing V188 host supplies DOM/image stubs with real file dimensions and
// removes enemies, hazards and companions. No changes to player position or saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { fixture } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { DEPOT_MEDIA_PASS9, DEPOT_FRAMES_PASS9, loadDepotArtPass9, drawDepotPropPass9 } from '../src/route-depot-art-pass9.js';
import { drawRouteDepotPropV188 } from '../src/route-depot-exterior-v188.js';
import { publicRouteDepotArtPathAdmissionPass9 as admit, verifyPublicRouteDepotArtPass9 } from './public-route-depot-art-pass9.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
async function start(id, resumeState) {
  const campaign = CAMPAIGNS.find(c => c.id === id), world = WORLDS.find(w => w.id === campaign.worldId);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  return fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: {}, resumeState } });
}

test('depot road: raw PNG hashes, alpha models, frame bounds, source and distribution paths', async () => {
  assert.deepEqual(await verifyPublicRouteDepotArtPass9(root, { strict: true }), { originals: 12, approved1to1: 0 });
  for (const { path } of Object.values(DEPOT_MEDIA_PASS9)) {
    assert.equal(admit(path.slice(1), { built: true }), true);
    for (const bad of [path, path.slice(1) + '.bak', path.slice(1).toUpperCase(), path.slice(1).replace('/story/', '/story/../story/')])
      assert.equal(admit(bad), false, bad);
  }
  assert.equal(admit('scripts/verify-route-depot-art-pass9.mjs', { built: true }), false);
  assert.equal(admit('assets/story/route-depot-pass9', { directory: true }), true);
  assert.equal(admit('assets/story/other.png'), null);
});

test('depot road: native layers paint every art slot and keep the original colliders, grille, save and resume', async () => {
  const { engine, ctx, draws, stack, text } = await start('story-route-depot');
  const layout = engine.routeDepotRoadV188;
  const before = engine.captureResumeState();
  assert.equal(engine.routeDepotImagesPass9.size, 12);
  engine.drawBackdrop(ctx);
  // A normal viewport at the entrance and a second one over the drainage channel.
  engine.drawFloors(ctx);
  const oldX = engine.camera.x;
  engine.camera.x = layout.ditch.x;
  engine.drawFloors(ctx);
  engine.camera.x = oldX;
  for (const c of engine.covers) engine.drawWorldProp(ctx, c.art, c.x, c.y + c.h, c.h, c.w);
  engine.drawWall(ctx, engine.walls[0]);
  const frames = draws.filter(d => d.path.includes('route-depot-pass9/'));
  assert.deepEqual(new Set(frames.map(d => d.path)), new Set(Object.values(DEPOT_MEDIA_PASS9).map(d => d.path)));
  for (const [slot, [key, ...source]] of Object.entries(DEPOT_FRAMES_PASS9)) {
    const matches = frames.filter(d => d.path === DEPOT_MEDIA_PASS9[key].path && source.every((v, i) => v === d.args[i]));
    assert.ok(matches.length, slot);
    if (slot.includes('wreck-')) {
      const expected = layout.wrecks.filter(c => c.art === slot);
      assert.equal(matches.length, expected.length);
      assert.equal(matches[0].args[6], expected[0].w);
      assert.equal(matches[0].args[5] + matches[0].args[7], 0);
    }
  }
  assert.ok(text.some(line => line.includes('ACCÈS INTERDIT') || line.includes('NO ENTRY')));
  assert.deepEqual(engine.covers.map(c => [c.x, c.y, c.w, c.h]), layout.wrecks.map(c => [c.x, c.y, c.w, c.h]));
  assert.equal(stack.length, 0);
  assert.deepEqual(engine.captureResumeState(), before);
  engine.stop();
  assert.equal(engine.routeDepotImagesPass9, null);
  const resumed = (await start('story-route-depot', before)).engine;
  assert.equal(resumed.lastResumeResult.applied, true);
  assert.equal(resumed.routeDepotImagesPass9.size, 12);
  assert.deepEqual(resumed.routeDepotRoadV188.ditch, layout.ditch);
  resumed.stop();
  const other = (await start('story-moyeu')).engine;
  assert.equal(other.routeDepotImagesPass9, null);
  other.stop();
});

test('depot road: unavailable or wrong image falls back independently, with balanced context on a failed draw', () => {
  const media = DEPOT_MEDIA_PASS9.cart, slot = 'route-depot-wreck-cart';
  let depth = 0, calls = 0, fills = 0;
  const ctx = { save() { depth++; }, restore() { depth--; }, translate() {}, drawImage() { calls++; throw Error('decode'); },
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, arc() {}, fillRect() {}, fill() { fills++; } };
  const failed = loadDepotArtPass9(class { constructor() { throw Error('unavailable'); } });
  assert.equal(failed.size, 0);
  const valid = { complete: true, src: media.path, naturalWidth: media.width, naturalHeight: media.height };
  for (const change of [{ complete: false }, { naturalHeight: 1 }, { naturalWidth: 0 }, { currentSrc: media.path + '?wrong' }, {}]) {
    const images = new Map([['cart', { ...valid, ...change }]]);
    assert.equal(drawRouteDepotPropV188(ctx, slot, 10, 636, 46, 92, { images }), true);
    assert.equal(depth, 0);
  }
  assert.equal(calls, 1);
  assert.equal(fills, 15);
  assert.equal(drawDepotPropPass9(ctx, failed, 'other', 0, 0, 1, 1), false);
});
