import assert from 'node:assert/strict';
import test from 'node:test';
import { withTantalusHullV193, tantalusHullCameraXV193 } from '../src/tantalus-hull-runtime-v193.js';

// A rendering host double checks ownership and Canvas state only. It does not
// claim to validate movement, pixels, asset readiness or a campaign playthrough.
function fixture() {
  const events = []; let depth = 0;
  const ctx = new Proxy({ save() { depth++; }, restore() { assert.ok(depth > 0); depth--; },
    clip() { events.push({ type: 'clip', depth }); }, createLinearGradient() { return { addColorStop() {} }; }
  }, { get: (target, key) => key in target ? target[key] : () => {} });
  class Base {
    draw() { this.drawBackdrop(ctx); ctx.save(); try { this.drawWorld(ctx); } finally { ctx.restore(); }
      events.push({ type: 'hud', depth }); return 'draw-result'; }
    drawBackdrop() { events.push({ type: 'native-backdrop', depth }); return 'backdrop-result'; }
    drawWorld() { events.push({ type: 'native-world', depth, cameraX: this.camera.x });
      if (this.failWorld) throw Error('native world failure'); return 'world-result'; }
    getSnapshot() { return { cameraX: this.camera.x, roomId: 'bridge' }; }
    isAnnexActiveV71() { return this.annexActive; }
    currentAnnexV71() { return this.annex || null; }
    isVentActiveV62() { return this.ventActive; }
    isPortMeridienV90() { return this.portActive; }
    isAsphodeleV188() { return this.stationActive; }
  }
  const Hull = withTantalusHullV193(Base), hub = new Hull();
  Object.assign(hub, { state: { deck: 0, positionX: 24 }, player: { x: 24, y: 532, w: 44, h: 92 },
    camera: { x: 0 }, reducedMotion: true, animationTime: 0 });
  return { hub, Base, Hull, ctx, events, balanced: () => assert.equal(depth, 0) };
}

test('end framing reveals the hull continuously while the central corridor retains its native camera', () => {
  assert.equal(tantalusHullCameraXV193(1600, 2240), 1600);
  assert.ok(tantalusHullCameraXV193(0, 24) < -170);
  assert.ok(tantalusHullCameraXV193(3840, 5052) > 4010);
  assert.equal(tantalusHullCameraXV193(0, 640), 0);
  assert.ok(Math.abs(tantalusHullCameraXV193(0, 639.9) - tantalusHullCameraXV193(0, 640.1)) < .1);
  for (let x = 24; x <= 5052; x += 8) {
    const camera = tantalusHullCameraXV193(Math.max(0, Math.min(3840, x - 640)), x);
    assert.ok(camera >= -180 && camera <= 4020);
  }
  assert.equal(tantalusHullCameraXV193(NaN, 24), 0);
  assert.equal(tantalusHullCameraXV193(120, NaN), 120);
});

test('the whole inherited world is clipped inside the hull while the HUD stays outside the clip', () => {
  const { hub, events, balanced } = fixture();
  assert.equal(hub.draw(), 'draw-result'); balanced();
  assert.equal(events.some(event => event.type === 'native-backdrop'), false);
  const world = events.findIndex(event => event.type === 'native-world');
  assert.ok(events.slice(0, world).some(event => event.type === 'clip'));
  assert.equal(events[world].depth, 2);
  assert.equal(events.find(event => event.type === 'hud').depth, 0);
  assert.equal(hub.getSnapshot().tantalusHullV193.layers, 3);
});

test('drawing restores the native camera and leaves all saved actor coordinates untouched', () => {
  const { hub, events, balanced } = fixture(), state = structuredClone(hub.state), player = structuredClone(hub.player);
  hub.draw(); balanced();
  assert.ok(events.find(event => event.type === 'native-world').cameraX < 0);
  assert.equal(hub.camera.x, 0);
  assert.deepEqual(hub.state, state); assert.deepEqual(hub.player, player);
  assert.ok(hub.getSnapshot().cameraX < 0, 'Snapshot describes the visible view, not a fictional saved position.');
  assert.equal(hub.getSnapshot().roomId, 'bridge');
});

test('native rendering exceptions restore the Canvas clip and temporary camera', () => {
  const { hub, balanced } = fixture(); hub.failWorld = true;
  assert.throws(() => hub.draw(), /native world failure/); balanced();
  assert.equal(hub.camera.x, 0);
  assert.equal(hub.tantalusHullReceiptV193, null);
});

test('foreign scenes pass through their own backdrop/world and cannot retain a previous hull receipt', () => {
  for (const [key, value] of [
    ['editorPlaytest', true], ['forgeSessionV141', {}], ['annexActive', true], ['annex', { id: 'cockpit' }],
    ['ventActive', true], ['portActive', true], ['stationActive', true], ['state', { deck: 88 }]
  ]) {
    const { hub, events, balanced } = fixture(); hub.draw();
    events.length = 0; hub[key] = value;
    assert.equal(hub.isTantalusHullActiveV193(), false, key); hub.draw(); balanced();
    assert.equal(events.filter(event => event.type === 'native-backdrop').length, 1, key);
    assert.equal(events.filter(event => event.type === 'native-world').length, 1, key);
    assert.equal(events.filter(event => event.type === 'clip').length, 0, key);
    assert.deepEqual(hub.getSnapshot().tantalusHullV193, { active: false }, key);
    assert.equal(hub.camera.x, 0, key);
  }
});

test('the mixin is idempotent and selects each real deck without sharing stale receipts', () => {
  const { hub, Hull, balanced } = fixture();
  assert.equal(withTantalusHullV193(Hull), Hull);
  for (const [deck, id] of ['command', 'habitat', 'industrial', 'engineering'].entries()) {
    hub.state.deck = deck; hub.draw(); balanced();
    assert.equal(hub.getSnapshot().tantalusHullV193.deckId, id);
  }
});
