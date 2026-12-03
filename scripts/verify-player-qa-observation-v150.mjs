import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Test the actual expression shipped in the browser journey, not a duplicate.
// VM and JSHandle substitutes isolate serialization; Chromium remains required
// to validate the real canvas. No production engine state is edited by this test.
const source = readFileSync(new URL('./qa-player-browser-v124.mjs', import.meta.url), 'utf8');
const start = source.indexOf('const observeActionFrameV150 = ');
const end = source.indexOf('\n  const capture = ', start);
assert.ok(start >= 0 && end > start);
const expression = source.slice(start + 'const observeActionFrameV150 = '.length, end).trim().replace(/;$/, '');
const transitStart = source.indexOf('const observeTransitFrameV157 = ');
const transitEnd = source.indexOf('\n  const walkTo = ', transitStart);
assert.ok(transitStart >= 0 && transitEnd > transitStart);
const transitPrelude = source.lastIndexOf('let transitObserverSerialV157 = 0;', transitStart);
assert.ok(transitPrelude > end && transitPrelude < transitStart, 'Extract the real observer together with its per-invocation serial.');
const transitExpression = `(() => { ${source.slice(transitPrelude, transitEnd)} return observeTransitFrameV157; })()`;
function fixture(actor, fail = false, observationExpression = expression, beforeJsonValue = () => {}) {
  const context = { __ATF_GAME__: { player: actor }, intruded: false };
  let disposed = 0, sampled;
  function reader(includeCanvas) {
    return { canvasPng: includeCanvas ? 'data:image/png;base64,fixture' : null,
      player: globalThis.__ATF_GAME__.player };
  }
  const page = { waitForFunction(body, arg, options) {
    if (typeof body === 'function') {
      assert.equal(options.timeout, 15000); assert.equal(options.polling, undefined);
      const acknowledged = runInNewContext(`(${body.toString()})(__ackToken)`, { ...context, __ackToken: arg }, { timeout: 1000 });
      assert.equal(acknowledged, true, 'An ACK must read the marker set by the real installed predicate.');
      return Promise.resolve({ dispose: async () => { disposed++; } });
    }
    assert.equal(typeof body, 'string');
    assert.equal(options.polling, 'raf'); assert.equal(options.timeout, 15000);
    sampled = runInNewContext(body, context, { timeout: 1000 });
    return Promise.resolve({ jsonValue: async () => {
      beforeJsonValue();
      if (fail) throw new Error('serialization failure');
      return sampled;
    }, dispose: async () => { disposed++; } });
  } };
  return { observe: new Function('page', 'readLiveState', `return (${observationExpression});`)(page, reader),
    context, get disposed() { return disposed; }, get sampled() { return sampled; } };
}
const actor = () => ({ meleeClock: .2, meleeKind: 'rifle-bash', health: 90,
  playerAppearanceVisualV126: { drawn: true }, playerActionVisualV127: { kind: 'rifle-bash', elapsed: .1 } });

test('observer expression returns false, not a truthy function, until a drawn melee exists', async () => {
  for (const state of [null, { ...actor(), meleeClock: 0 },
    { ...actor(), playerActionVisualV127: { kind: 'medical' } },
    { ...actor(), playerAppearanceVisualV126: { drawn: false } }]) {
    const h = fixture(state);
    assert.equal(await h.observe('player', 'contextual-melee'), false);
    assert.equal(h.disposed, 1);
  }
});
test('accepted melee frame and actor values are detached in the same observation', async () => {
  const current = actor(), h = fixture(current);
  const result = await h.observe('player', 'contextual-melee');
  assert.equal(typeof result, 'object'); assert.equal(result.canvasPng, 'data:image/png;base64,fixture');
  assert.equal(result.player.health, 90); assert.equal(result.player.playerActionVisualV127.kind, 'rifle-bash');
  current.health = 0; current.playerActionVisualV127.kind = 'hurt';
  assert.equal(result.player.health, 90); assert.equal(result.player.playerActionVisualV127.kind, 'rifle-bash');
  assert.equal(h.disposed, 1);
});
test('observer encodes its role and action as data rather than executable expression text', async () => {
  const h = fixture(actor());
  assert.equal(await h.observe('player"}; globalThis.intruded = true; //', 'contextual-melee'), false);
  assert.equal(h.context.intruded, false); assert.equal(h.disposed, 1);
});
test('failed handle serialization still disposes the observation handle', async () => {
  const h = fixture(actor(), true);
  await assert.rejects(h.observe('player', 'contextual-melee'), /serialization failure/);
  assert.equal(h.disposed, 1);
});
test('accepted drawn revive remains detached when a real hurt pose supersedes it before handle serialization', async () => {
  const current = { ...actor(), alive: true, downed: false, health: 35,
    playerActionVisualV127: null, playerTransitVisualV128: { kind: 'revive', drawn: true, progress: .1 } };
  const h = fixture(current, false, transitExpression, () => {
    current.health = 33.345;
    current.playerTransitVisualV128 = null;
    current.playerActionVisualV127 = { kind: 'hurt', elapsed: .02 };
  });
  const result = await h.observe('player', 'revive');
  assert.equal(current.playerTransitVisualV128, null);
  assert.equal(current.playerActionVisualV127.kind, 'hurt');
  assert.equal(result.canvasPng, 'data:image/png;base64,fixture');
  assert.equal(result.player.health, 35);
  assert.equal(result.player.playerTransitVisualV128.kind, 'revive');
  assert.equal(result.player.playerTransitVisualV128.drawn, true);
  assert.equal(result.player.playerActionVisualV127, null);
  assert.equal(h.disposed, 2, 'The detached-frame and ACK handles are both released.');
});

// Controlled protocol stand-in: selectors remain pending until an explicitly
// requested browser poll accepts their actual source expression. Fixture actor
// updates below stand in for native frames; no engine or browser state is used.
function pendingTransitFixture(current) {
  const context = { __ATF_GAME__: { player: current } }, requests = [];
  let disposed = 0;
  function reader(includeCanvas) {
    return { canvasPng: includeCanvas ? 'data:image/png;base64,fixture' : null,
      player: globalThis.__ATF_GAME__.player };
  }
  const page = { waitForFunction(body, arg, options) {
    assert.equal(options.timeout, 15000);
    if (typeof body === 'string') assert.equal(options.polling, 'raf');
    else { assert.equal(typeof body, 'function'); assert.equal(options.polling, undefined); }
    return new Promise((resolve, reject) => requests.push({ body, arg, resolve, reject, settled: false }));
  } };
  const observe = new Function('page', 'readLiveState', `return (${transitExpression});`)(page, reader);
  const poll = index => {
    const request = requests[index]; assert.ok(request && !request.settled);
    const value = typeof request.body === 'string'
      ? runInNewContext(request.body, context, { timeout: 1000 })
      : runInNewContext(`(${request.body.toString()})(${JSON.stringify(request.arg)})`, context, { timeout: 1000 });
    if (value) {
      request.settled = true;
      request.resolve({ jsonValue: async () => value, dispose: async () => { disposed++; } });
    }
    return value;
  };
  return { observe, poll, context, requests, get disposed() { return disposed; } };
}
const reviveActor = () => ({ ...actor(), alive: true, downed: false, health: 35,
  playerActionVisualV127: null, playerTransitVisualV128: { kind: 'revive', drawn: true, progress: .1 } });

test('revive ACK stays pending until the real predicate is installed, without accepting an absent frame', async () => {
  const current = { ...reviveActor(), playerTransitVisualV128: null }, h = pendingTransitFixture(current);
  const observed = h.observe('player', 'revive');
  let armed = false, accepted = false;
  observed.armed.then(() => { armed = true; }); observed.then(() => { accepted = true; });
  assert.equal(h.poll(1), false); await Promise.resolve();
  assert.equal(armed, false); assert.equal(accepted, false);
  assert.equal(h.poll(0), false); assert.equal(h.poll(1), true);
  await observed.armed; assert.equal(armed, true); assert.equal(accepted, false);
  assert.equal(h.disposed, 1, 'The ACK handle is released before input could proceed.');
  current.playerTransitVisualV128 = { kind: 'revive', drawn: true, progress: .1 };
  const acceptedFrame = h.poll(0);
  current.health = 0; current.playerTransitVisualV128 = null;
  const result = await observed;
  assert.equal(result, acceptedFrame); assert.equal(result.player.health, 35);
  assert.equal(result.player.playerTransitVisualV128.kind, 'revive');
  assert.equal(h.disposed, 2);
});

test('overlapping transit observers require their own installation ACK rather than another invocation marker', async () => {
  const h = pendingTransitFixture({ ...reviveActor(), playerTransitVisualV128: null });
  const first = h.observe('player', 'revive'), second = h.observe('player', 'revive');
  assert.equal(h.poll(0), false); assert.equal(h.poll(1), true); await first.armed;
  assert.equal(h.poll(3), false, 'The first installation cannot acknowledge the second.');
  assert.equal(h.poll(2), false); assert.equal(h.poll(3), true); await second.armed;
  assert.notEqual(h.requests[1].arg, h.requests[3].arg);
  h.context.__ATF_GAME__.player.playerTransitVisualV128 = { kind: 'revive', drawn: true, progress: .1 };
  h.poll(0); h.poll(2); await Promise.all([first, second]);
  assert.equal(h.disposed, 4);
});

test('transit ACK cleanup handles an unawaited ACK rejection and still propagates an explicitly awaited failure', async () => {
  const h = pendingTransitFixture(reviveActor()), observed = h.observe('player', 'revive');
  const failure = new Error('ACK protocol failure');
  h.requests[1].reject(failure);
  await new Promise(resolve => setImmediate(resolve));
  await assert.rejects(observed.armed, error => error === failure);
  h.poll(0); assert.equal((await observed).player.playerTransitVisualV128.kind, 'revive');
  assert.equal(h.disposed, 1);
});

test('transit serialization failure still releases both accepted-frame and ACK handles', async () => {
  const h = fixture(reviveActor(), true, transitExpression), observed = h.observe('player', 'revive');
  await observed.armed;
  await assert.rejects(observed, /serialization failure/);
  assert.equal(h.disposed, 2);
});
