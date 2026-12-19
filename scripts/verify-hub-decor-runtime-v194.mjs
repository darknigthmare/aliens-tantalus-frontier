import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HUB_DECKS } from '../src/hub-game.js';
import { withTantalusVolumeV193 } from '../src/tantalus-volume-runtime-v193.js';
import { withTantalusDecorV194, HUB_DECOR_ASSETS_V194 } from '../src/tantalus-decor-runtime-v194.js';
import { getHubCompartmentShellPlanV138 } from '../src/hub-compartment-shell-v138.js';
import { paintHubDecorWallV194, getHubDecorWallV194 } from '../src/hub-decor-walls-v194.js';

const calls = [];
const ctx = new Proxy({}, { get: (_, key) => (...args) => { if (key === 'drawImage') calls.push(args); } });
const images = new Map(HUB_DECOR_ASSETS_V194.map(a => [a.path, { complete: true, naturalWidth: a.width, naturalHeight: a.height }]));

test('Material failure preserves the native shell; reviewed special envelopes remain authored', () => {
  for (const room of HUB_DECKS.flatMap(d => d.rooms)) {
    calls.length = 0;
    assert.equal(paintHubDecorWallV194(ctx, new Map(), room), null);
    assert.equal(calls.length, 0);
  }
  for (const id of ['bridge', 'dropship-hangar', 'flight-control-cockpit', 'proving-ground', 'personal-refuge']) {
    assert.equal(getHubDecorWallV194({ id, world: { width: 1280, floorY: 624 } }), null);
  }
});

test('Human-scale bays keep isotropic sampling and the native world bounds when the room translates', () => {
  const room = HUB_DECKS[0].rooms.find(r => r.id === 'briefing');
  const before = structuredClone(room), native = getHubCompartmentShellPlanV138(room);
  const receipt = paintHubDecorWallV194(ctx, images, room, room.xStart);
  assert.ok(receipt?.nativeReady); assert.deepEqual(room, before);
  assert.deepEqual(receipt.wallBounds, native.wallBounds);
  for (const tile of receipt.nativeTiles) {
    assert.equal(tile.scaleX, tile.scaleY);
    assert.ok(tile.target.h <= 190.001);
    assert.ok(tile.target.x >= native.wallBounds.x && tile.target.x + tile.target.w <= native.wallBounds.x + native.wallBounds.w + 1e-6);
  }
  const offset = 777, moved = { ...room, xStart: room.xStart + offset };
  const translated = paintHubDecorWallV194(ctx, images, moved, room.xStart + offset);
  assert.equal(receipt.nativeTiles.length, translated.nativeTiles.length);
  receipt.nativeTiles.forEach((t, i) => {
    assert.ok(Math.abs(translated.nativeTiles[i].target.x - t.target.x - offset) < 1e-6);
    assert.ok(Math.abs(translated.nativeTiles[i].source.x - t.source.x) < 1e-6);
  });
});

test('Real volume guards prevent new scenery from leaking to editor, station, port or vent scenes', () => {
  class Base {
    constructor() { this.player = { x: 100, y: 532, w: 44, h: 92 }; this.state = { deck: 0 }; this.room = HUB_DECKS[0].rooms[1]; }
    currentRoom() { return this.room; }
    isVentActiveV62() { return this.vent; }
    isPortMeridienV90() { return this.port; }
    isAsphodeleV188() { return this.station; }
    getSnapshot() { return {}; }
  }
  const Game = withTantalusDecorV194(withTantalusVolumeV193(Base)), game = new Game();
  assert.equal(game.decorActiveV194(), true);
  game.hubDecorImagesV194 = images;
  for (const flag of ['editorPlaytest', 'forgeSessionV141', 'vent', 'port', 'station']) {
    game[flag] = true; calls.length = 0;
    assert.equal(game.paintHubDecorWallV194(ctx, game.room, 0), null);
    assert.equal(game.paintHubDecorFloorV194(ctx, game.room, { bounds: { x: 0, y: 628, w: 100, h: 92 } }), null);
    assert.equal(calls.length, 0); game[flag] = false;
  }
  const before = structuredClone({ player: game.player, state: game.state });
  assert.ok(game.paintHubDecorWallV194(ctx, game.room, 0));
  assert.deepEqual({ player: game.player, state: game.state }, before);
  assert.doesNotThrow(() => JSON.stringify(game.getSnapshot()));
});

test('Closed cryobeds paint on admitted native supports before actors while native pose and open capsule remain intact', () => {
  class Base {
    constructor() { this.player = { x: 4500, y: 532, w: 44, h: 92 }; this.state = { deck: 0 }; this.v51Vents = []; }
    currentTantalusVolumeV193() { return { id: 'cryo-bay' }; }
    prologueSceneryAllowedV188() { return true; }
    drawRoomModule() { return 'native-room'; }
    draw() { return this.drawRoomModule(ctx, HUB_DECKS[0].rooms.find(r => r.id === 'cryo-bay')); }
  }
  const game = new (withTantalusDecorV194(Base))(); game.hubDecorImagesV194 = images;
  const pose = structuredClone({ player: game.player, state: game.state });
  assert.equal(game.draw(), 'native-room');
  assert.deepEqual([...game.hubDecorCryoBackPaintedV194], [1, 2, 4]);
  for (const number of [1, 2, 4]) {
    const receipt = game.hubDecorReceiptsV194.get(`cryo:${number}`);
    const supportY = number === 4 ? 376 : 624;
    assert.equal(receipt.footY, supportY); assert.equal(receipt.bounds.w, 117);
    assert.ok(receipt.bounds.y < supportY && receipt.bounds.y + receipt.bounds.h < supportY + 1);
  }
  assert.ok(!game.hubDecorReceiptsV194.has('cryo:3'));
  assert.deepEqual({ player: game.player, state: game.state }, pose);
});
