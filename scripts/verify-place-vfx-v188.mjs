// V188 — effects of places (bible §38.11) and the player briefs of ten older chapters (owner rule RM-5).
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawPlacePieceFxV188, mireModelV188, silentExplosionV188, withPlaceVfxV188 } from '../src/place-vfx-v188.js';
import { PLAYER_BRIEFS_V188, playerBriefV188 } from '../src/player-briefs-v188.js';
import { CAMPAIGNS } from '../src/content.js';

function recorder() {
  const calls = []; const ctx = new Proxy({ calls }, { get: (t, key) => key in t ? t[key] : /^create(Radial|Linear)Gradient$/.test(String(key)) ? () => ({ addColorStop() {} }) : (...args) => { calls.push([key, ...args]); }, set: (t, key, value) => { t[key] = value; return true; } });
  return ctx;
}

test('the shuttle is aimed at, struck, then leaves light and debris in straight lines', () => {
  assert.equal(silentExplosionV188(-1).phase, 'waiting'); assert.equal(silentExplosionV188(1).phase, 'targeted'); assert.ok(silentExplosionV188(1.7).flash > .8);
  assert.equal(silentExplosionV188(9).phase, 'debris'); assert.equal(silentExplosionV188(9).spread - silentExplosionV188(8).spread, 1, 'no air: constant speed');
});

test('each effect stays with its own place, and balances the canvas state', () => {
  const draw = (piece, spec) => { const ctx = recorder(); drawPlacePieceFxV188(ctx, piece, 500, 600, 1, 200, 200, { time: 3, mission: { spec } }); return ctx.calls; };
  assert.equal(draw('orbit', { id: 'fever-3-4-reseau' }).length, 0); assert.ok(draw('orbit', { id: 'fever-3-1-feu' }).length > 10);
  assert.equal(draw('trunk', { art: 'jungle' }).length, 0); assert.equal(draw('shelf', {}).length, 0);
  for (const calls of [draw('trunk', { art: 'choir' }), draw('pour', {}), draw('furnace', {}), draw('orbit', { id: 'fever-3-1-feu' })]) assert.equal(calls.filter(c => c[0] === 'save').length, calls.filter(c => c[0] === 'restore').length);
});

test('a MIRE archive is assembled in three seconds, then shows only brief faults', () => {
  assert.equal(mireModelV188(0).missing, 1); assert.equal(mireModelV188(4).missing, 0); assert.equal(mireModelV188(8).fault, 0); assert.ok(mireModelV188(12.05).fault > .8); assert.equal(mireModelV188(13).fault, 0);
  class Base { start() { this.missionLevelRuntime = {}; this.camera = { x: 0, y: 0 }; } drawForeground() { return 'base'; } }
  const run = (campaign, reducedMotion = false) => { const engine = new (withPlaceVfxV188(Base))(); engine.reducedMotion = reducedMotion; engine.start({ campaign }); const ctx = recorder(); assert.equal(engine.drawForeground(ctx), 'base'); return ctx.calls.length; };
  assert.ok(run({ id: 'mire-fidele-acheron-1' }) > 100); assert.equal(run({ id: 'colony-c1' }), 0);
});

test('the player reads an order, the developer keeps the production note', () => {
  for (const [id, pair] of Object.entries(PLAYER_BRIEFS_V188)) {
    const campaign = CAMPAIGNS.find(entry => entry.id === id); assert.ok(campaign, id); assert.equal(pair.length, 2);
    assert.equal(playerBriefV188(campaign), pair[0]); assert.equal(playerBriefV188(campaign, true), campaign.description);
    for (const text of pair) assert.doesNotMatch(text, /adaptation|planche|illustr|partiel|produi(t|re)|placeholder|sprite/i);
  }
});
