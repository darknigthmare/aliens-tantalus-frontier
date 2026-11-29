// Posture transitions (V188, owner decisions Q-M1 and Q-M2 of 2026-11-28): numeric invariants on the
// production engine. Fixture (declared): GameEngine started on WORLDS[0]/CAMPAIGNS[0] with a flat QA floor,
// no enemies, the real keyboard (KeyS crouch, Space jump, KeyF fire). DOM, image loading and canvas drawing
// are observable hosts (same helpers as verify-player-weapon-rig-v125). Injection: the "before" runs replace
// only engine.observePlayerPostureV188 by a function returning null (the pre-decision behaviour).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openSync, readSync, closeSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GameEngine } from '../src/game-production-runtime.js';
import { WORLDS, CAMPAIGNS, WEAPONS, ENEMIES } from '../src/content.js';
import { resolveCombatAimV83 } from '../src/combat-aim-v83.js';
import { PLAYER_POSTURE_V188, advancePlayerPostureStateV188, samplePlayerPostureOffsetV188 } from '../src/player-posture-v188.js';

const repository = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const imageDimensions = new Map();
const ID = Object.freeze({ pistol: 'weapon-003-m4a3-service-pistol', rifle: 'weapon-001-m41a-pulse-rifle',
  pump: 'weapon-007-m37a2-pump-shotgun', vp70: 'weapon-004-vp70-combat-pistol' });
const RIGHT = resolveCombatAimV83({ x: 1, y: 0, facing: 1 });
const finitePoint = (point, label) => assert.ok(Number.isFinite(point?.x) && Number.isFinite(point?.y), `${label} must be a finite world point.`);
const near = (actual, expected, label, tolerance = 1e-7) => assert.ok(Math.abs(actual - expected) <= tolerance,
  `${label}: ${actual} differs from ${expected}.`);

function dimensions(source) {
  if (imageDimensions.has(source)) return imageDimensions.get(source);
  let descriptor;
  try {
    const path = new URL(source, 'http://qa.invalid').pathname;
    descriptor = openSync(resolve(repository, `.${path}`), 'r');
    const header = Buffer.alloc(24);
    readSync(descriptor, header, 0, header.length, 0);
    assert.equal(header.subarray(1, 4).toString(), 'PNG', `Unsupported fixture image ${path}.`);
    const value = { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
    imageDimensions.set(source, value);
    return value;
  } catch {
    return null;
  } finally {
    if (descriptor !== undefined) closeSync(descriptor);
  }
}

function canvasContext() {
  const draws = [], operations = [], stack = [];
  let matrix = [1, 0, 0, 1, 0, 0];
  const multiply = ([a, b, c, d, e, f]) => {
    const [aa, bb, cc, dd, ee, ff] = matrix;
    matrix = [aa * a + cc * b, bb * a + dd * b, aa * c + cc * d, bb * c + dd * d,
      aa * e + cc * f + ee, bb * e + dd * f + ff];
  };
  const gradient = { addColorStop() {} };
  const context = {
    globalAlpha: 1, globalCompositeOperation: 'source-over',
    save() { stack.push({ matrix: [...matrix], alpha: this.globalAlpha, composite: this.globalCompositeOperation }); },
    restore() { const state = stack.pop(); assert.ok(state, 'Balanced canvas save/restore.');
      matrix = state.matrix; this.globalAlpha = state.alpha; this.globalCompositeOperation = state.composite; },
    translate(x, y) { multiply([1, 0, 0, 1, x, y]); }, scale(x, y) { multiply([x, 0, 0, y, 0, 0]); },
    rotate(angle) { const c = Math.cos(angle), s = Math.sin(angle); multiply([c, s, -s, c, 0, 0]); },
    transform(...value) { multiply(value); },
    setTransform(...value) { matrix = value.length === 1 ? [value[0].a, value[0].b, value[0].c, value[0].d, value[0].e, value[0].f] : value; },
    resetTransform() { matrix = [1, 0, 0, 1, 0, 0]; },
    getTransform() { return Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'f'].map((key, index) => [key, matrix[index]])); },
    drawImage(image, ...args) { draws.push({ image, source: image?.src, args, matrix: [...matrix], alpha: this.globalAlpha,
      composite: this.globalCompositeOperation }); },
    createLinearGradient: () => gradient, createRadialGradient: () => gradient,
    measureText: text => ({ width: String(text).length * 7 }),
    getImageData: () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 })
  };
  const ctx = new Proxy(context, { get(target, property) {
    if (property in target) return target[property];
    return (...args) => operations.push({ method: property, args, matrix: [...matrix] });
  } });
  return { ctx, draws, operations, reset() { draws.length = 0; operations.length = 0; },
    assertBalanced() { assert.equal(stack.length, 0, 'A draw must restore the caller canvas state.'); } };
}

function browserHost({ holdImages = false } = {}) {
  const windowEvents = new EventTarget();
  for (const name of ['addEventListener', 'removeEventListener', 'dispatchEvent']) globalThis[name] = windowEvents[name].bind(windowEvents);
  globalThis.document = Object.assign(new EventTarget(), { hidden: false, activeElement: null, hasFocus: () => true });
  const images = [], requests = [];
  let deferred = holdImages;
  globalThis.Image = class extends EventTarget {
    complete = false; naturalWidth = 0; naturalHeight = 0; width = 0; height = 0;
    constructor() { super(); images.push(this); }
    set src(value) { this._src = String(value); requests.push(this._src); if (!deferred) this.finish(); }
    get src() { return this._src; }
    finish(failed = false) {
      const size = !failed && dimensions(this.src);
      this.complete = true;
      this.naturalWidth = this.width = size?.width || 0;
      this.naturalHeight = this.height = size?.height || 0;
      queueMicrotask(() => {
        const type = size ? 'load' : 'error', event = new Event(type);
        this.dispatchEvent(event); this[`on${type}`]?.(event);
      });
    }
    async decode() { if (!this.complete || !this.naturalWidth) throw new Error(`Image not ready: ${this.src}`); }
  };
  globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {};
  const drawing = canvasContext();
  const capturedPointers = new Set();
  const canvas = Object.assign(new EventTarget(), { width: 1280, height: 720, getContext: () => drawing.ctx,
    focus() { document.activeElement = this; }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
    setPointerCapture(id) { capturedPointers.add(id); }, hasPointerCapture(id) { return capturedPointers.has(id); },
    releasePointerCapture(id) { capturedPointers.delete(id); } });
  const key = (type, code) => {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, { code, repeat: false, ctrlKey: false, metaKey: false, altKey: false, isComposing: false });
    windowEvents.dispatchEvent(event);
  };
  return { canvas, drawing, key, images, requests,
    releaseImages() { deferred = false; for (const image of images) if (!image.complete) image.finish(); },
    failImages() { for (const image of images) if (!image.complete) image.finish(true); },
    async flush() { for (let count = 0; count < 4; count++) await Promise.resolve(); } };
}

function fixture(options = {}, hostOptions = {}) {
  const host = browserHost(hostOptions);
  const events = [], engine = new GameEngine(host.canvas, { onEvent: event => events.push(event) });
  const start = { world: WORLDS[0], campaign: CAMPAIGNS[0], weapon: WEAPONS[0], enemyCatalog: ENEMIES.slice(0, 1),
    equipment: [], crew: [], seed: 426, ...options };
  engine.start(start);
  Object.assign(engine, { platforms: [{ id: 'qa-floor', x: -200, y: 930, w: 6800, h: 200, floor: true }],
    ladders: [], lifts: [], walls: [], covers: [], doors: [], hazards: [], enemies: [], missionLevelRuntime: null });
  Object.assign(engine.player, { x: 160, y: 838, vx: 0, vy: 0, grounded: true, operatorId: 'echo-9' });
  Object.assign(engine.coop, { x: 110, y: 838, vx: 0, vy: 0, grounded: true, operatorId: 'bravo-2' });
  return { ...host, engine, actor: engine.player, start, events };
}

function advance(engine, seconds, rate = 120) {
  let remaining = seconds;
  while (remaining > 1e-10) { const delta = Math.min(1 / rate, remaining); engine.update(delta); remaining -= delta; }
}

function equipPickup(fixture) {
  const { engine, actor } = fixture;
  Object.assign(engine.weaponPickup, { x: actor.x, y: actor.y, taken: false });
  assert.equal(engine.interact(actor), true, 'The actual field pickup must equip the selected catalogue weapon.');
  assert.equal(actor.weaponMode, 'rifle');
  advance(engine, 0.7);
}

async function readyPose(fixture, actor = fixture.actor, aim = RIGHT, options = {}) {
  const { engine } = fixture;
  assert.equal(typeof engine.resolvePlayerWeaponRigV125, 'function');
  assert.equal(typeof engine.resolvePlayerWeaponPoseV125, 'function');
  assert.equal(typeof engine.drawPlayerWeaponRigV125, 'function');
  let pose;
  for (let count = 0; count < 4; count++) {
    engine.resolvePlayerWeaponRigV125(actor, options);
    pose = engine.resolvePlayerWeaponPoseV125(actor, aim, options);
    await fixture.flush();
    if (pose) break;
  }
  assert.ok(pose, 'The registered body and equipped-weapon images must resolve a production pose.');
  finitePoint(pose.grip, 'grip'); finitePoint(pose.muzzle, 'muzzle');
  return pose;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const JOINTS = ['hip', 'knee', 'ankle'];

/** One displayed frame: the production draw, then the pose the accepted-shot path would use now. */
function record(subject) {
  const { engine, actor, drawing } = subject;
  drawing.reset();
  engine.drawActor(drawing.ctx, actor);
  drawing.assertBalanced();
  const visual = actor.heldWeaponVisualV125;
  assert.ok(visual, 'the held weapon is drawn');
  const pose = engine.resolvePlayerWeaponPoseV125(actor, actor.combatAimV83, { requireReady: false });
  const legs = pose.bodyRig.locomotionV129.legs;
  return { time: engine.animationTime, frame: `${visual.bodySheetId}:${visual.bodyFrame}`, crouching: Boolean(actor.crouching),
    grounded: actor.grounded, box: { x: actor.x, y: actor.y, w: actor.w, h: actor.h },
    drawnMuzzle: { x: visual.muzzle.x, y: visual.muzzle.y }, shotMuzzle: { x: pose.muzzle.x, y: pose.muzzle.y },
    shoulder: { ...visual.nearShoulder }, reach: Math.max(visual.nearReachError, visual.farReachError),
    posture: pose.bodyRig.postureV188 || null,
    legs: Object.fromEntries(['near', 'far'].map(side => [side, Object.fromEntries([...JOINTS, 'sole'].map(j => [j, { ...legs[side][j] }]))])),
    contacts: Object.fromEntries(['near', 'far'].map(side => [side, { ...pose.bodyRig.locomotionV129.contacts.feet[side] }])) };
}

/** steps: [seconds, keys held] at 120 Hz simulation, one record per 1/60 s. */
async function run(steps, { posture = true, reducedMotion = false, weapon = ID.rifle } = {}) {
  const subject = fixture({ weapon: WEAPONS.find(item => item.id === weapon) });
  if (!posture) subject.engine.observePlayerPostureV188 = () => null;
  subject.engine.reducedMotion = reducedMotion;
  equipPickup(subject);
  Object.assign(subject.actor, { pointerAimV83: null, gamepadAimV83: null });
  await readyPose(subject);
  const held = new Set(), out = [];
  for (const [seconds, keys] of steps) {
    for (const code of held) if (!keys.includes(code)) { subject.key('keyup', code); held.delete(code); }
    for (const code of keys) if (!held.has(code)) { subject.key('keydown', code); held.add(code); }
    for (let n = 0; n < Math.round(seconds * 60); n++) {
      advance(subject.engine, 1 / 60);
      await subject.flush();
      out.push(record(subject));
    }
  }
  for (const code of held) subject.key('keyup', code);
  return { subject, frames: out };
}

/** Largest per-frame displacement of the drawn joints, relative to the (fixed) feet pivot. */
function jointSpeed(frames) {
  let worst = 0, where = null;
  for (let n = 1; n < frames.length; n++) {
    const a = frames[n - 1], b = frames[n];
    const pa = { x: a.box.x + a.box.w / 2, y: a.box.y + a.box.h }, pb = { x: b.box.x + b.box.w / 2, y: b.box.y + b.box.h };
    const rel = (p, q) => ({ x: p.x - q.x, y: p.y - q.y });
    // The muzzle is excluded: KeyS also aims down (input, immediate by design). It is checked against the shot origin.
    const points = [['shoulder', a.shoulder, b.shoulder],
      ...['near', 'far'].flatMap(side => JOINTS.map(j => [`${side}.${j}`, a.legs[side][j], b.legs[side][j]]))];
    for (const [name, p, q] of points) {
      const d = dist(rel(p, pa), rel(q, pb));
      if (d > worst) { worst = d; where = `${name} at ${b.time.toFixed(3)} s (${a.frame} -> ${b.frame})`; }
    }
  }
  return { worst, where };
}

const CROUCH = [[.5, []], [.5, ['KeyS']], [.6, []]];

test('crouch and stand: the state changes at once, the drawn torso and weapon blend within the owner range', async () => {
  const before = (await run(CROUCH, { posture: false })).frames, after = (await run(CROUCH)).frames;
  assert.equal(after.length, before.length);
  if (process.env.POSTURE_DEBUG) for (let n = 26; n < 40; n++) console.log(n, after[n].frame, after[n].crouching,
    JSON.stringify(after[n].shoulder), JSON.stringify(after[n].drawnMuzzle), '| before', JSON.stringify(before[n].shoulder), JSON.stringify(before[n].drawnMuzzle), JSON.stringify(after[n].posture));
  for (let n = 0; n < after.length; n++) {
    // Input response and frame choice are unchanged: same crouch flag, same torso image, same collision box.
    assert.equal(after[n].crouching, before[n].crouching, `crouch flag at frame ${n}`);
    assert.equal(after[n].frame, before[n].frame, `torso image at frame ${n}`);
    assert.deepEqual(after[n].box, before[n].box);
    // Shots leave from the drawn muzzle, during the transition too.
    assert.ok(dist(after[n].drawnMuzzle, after[n].shotMuzzle) < 1e-7, `muzzle at frame ${n}`);
    assert.ok(after[n].reach < 1e-6, `hands on the weapon at frame ${n}: ${after[n].reach}`);
    // Planted contacts do not slide while the pelvis moves.
    for (const side of ['near', 'far']) if (n && after[n].contacts[side].planted && after[n - 1].contacts[side].planted
      && before[n].contacts[side].planted && dist(before[n].contacts[side].point, before[n - 1].contacts[side].point) < 1e-9)
      assert.ok(dist(after[n].contacts[side].point, after[n - 1].contacts[side].point) < 1e-6, `${side} contact slid at frame ${n}`);
  }
  const switches = after.map((f, n) => n && f.crouching !== after[n - 1].crouching ? n : -1).filter(n => n > 0);
  assert.equal(switches.length, 2, 'one crouch and one stand');
  for (const at of switches) {
    // First frame of the new posture: the shoulder starts where it was drawn (± one frame of travel).
    const jump = dist(after[at].shoulder, after[at - 1].shoulder), old = dist(before[at].shoulder, before[at - 1].shoulder);
    assert.ok(jump < 8, `shoulder step at the switch ${jump}`);
    assert.ok(old > 15, `the old path snapped (${old})`);
    // Settled after the owner range (0.08–0.12 s): identical to the old registration.
    const settled = at + Math.ceil(PLAYER_POSTURE_V188.duration * 60) + 1;
    assert.ok(PLAYER_POSTURE_V188.duration >= .08 && PLAYER_POSTURE_V188.duration <= .12);
    assert.ok(dist(after[settled].shoulder, before[settled].shoulder) < 1e-6, 'transition ends on the unchanged pose');
    assert.equal(after[settled].posture, null);
  }
  const slow = jointSpeed(after), fast = jointSpeed(before);
  assert.ok(slow.worst < 10, `bounded joint velocity ${slow.worst.toFixed(2)} px/frame (${slow.where})`);
  assert.ok(fast.worst > 15, `old path ${fast.worst.toFixed(2)} px/frame`);
  console.log(`# crouch/stand per-frame joint step: ${fast.worst.toFixed(1)} px before (${fast.where}), ${slow.worst.toFixed(1)} px after (${slow.where})`);
});

test('fire from idle: the projectile leaves from the drawn muzzle while the torso blends to the aim image', async () => {
  // Q-M7 / Q-M8 (2026-11-29): the one-handed pistol grip and the M56 on its hip harness keep the same contract.
  for (const weapon of [ID.vp70, ID.rifle, 'weapon-005-m56-smartgun']) {
    const { subject } = await run([[.6, []]], { weapon });
    const { engine, actor } = subject;
    const idle = record(subject);
    assert.match(idle.frame, /locomotion/);
    const first = engine.bullets.length;
    assert.equal(engine.fire(actor), true, 'the shot is accepted at once');
    const bullet = engine.bullets.slice(first).find(entry => entry.owner === actor);
    const shot = record(subject);
    assert.match(shot.frame, /combat:3/, 'the aim image is chosen at once');
    assert.ok(dist(bullet, shot.drawnMuzzle) < 1e-7, `projectile at the drawn muzzle (${weapon})`);
    assert.ok(dist(shot.shoulder, idle.shoulder) < .5, `the shoulder starts where it was drawn ${JSON.stringify([idle.shoulder, shot.shoulder, shot.posture, idle.frame, shot.frame, actor.playerPostureStateV188])}`);
    let previous = shot, steps = 0;
    for (let n = 0; n < 12; n++) {
      advance(engine, 1 / 60); await subject.flush();
      const now = record(subject);
      assert.ok(dist(now.drawnMuzzle, now.shotMuzzle) < 1e-7);
      steps = Math.max(steps, dist(now.shoulder, previous.shoulder));
      if (n === 2) {
        // A second shot inside the transition also leaves from where the weapon is drawn.
        actor.fireClock = 0;
        const count = engine.bullets.length;
        assert.equal(engine.fire(actor), true);
        const again = engine.bullets.slice(count).find(entry => entry.owner === actor), drawn = record(subject);
        assert.ok(drawn.posture, 'still blending');
        assert.ok(dist(again, drawn.drawnMuzzle) < 1e-7, 'second projectile at the drawn muzzle');
      }
      previous = now;
    }
    assert.equal(previous.posture, null, 'settled');
    assert.ok(steps < 3, `shoulder step ${steps}`);
  }
});

test('jump (Q-M1): upright torso, shots higher than the former jump torso, feet and hitbox unchanged', async () => {
  const { frames } = await run([[.4, []], [.1, ['Space']], [.9, []]]);
  const ground = frames[20], air = frames.filter(frame => !frame.grounded);
  assert.ok(air.length > 20, `${air.length} airborne frames`);
  const height = frame => frame.box.y + frame.box.h - frame.drawnMuzzle.y;
  for (const frame of air) {
    assert.match(frame.frame, /locomotion:[0-3]$|combat:3$/, 'an upright torso image');
    assert.deepEqual([frame.box.w, frame.box.h], [ground.box.w, ground.box.h]);
    for (const side of ['near', 'far']) assert.ok(frame.legs[side].sole.y <= frame.box.y + frame.box.h - .5, 'boot above the hitbox bottom');
    assert.ok(Math.abs(height(frame) - height(ground)) < 6, `airborne muzzle height ${height(frame)} vs ${height(ground)}`);
    assert.ok(dist(frame.drawnMuzzle, frame.shotMuzzle) < 1e-7);
  }
  const take = jointSpeed(frames);
  assert.ok(take.worst < 8, `take-off/landing joint step ${take.worst} (${take.where})`);
  console.log(`# jump: muzzle ${height(ground).toFixed(1)} px above the feet line on the deck, ${Math.min(...air.map(height)).toFixed(1)}–${Math.max(...air.map(height)).toFixed(1)} px in the air; worst joint step ${take.worst.toFixed(1)} px/frame (${take.where})`);
});

test('reduced motion keeps no posture state and draws the former instantaneous change', async () => {
  const reduced = await run(CROUCH, { reducedMotion: true }), before = await run(CROUCH, { posture: false, reducedMotion: true });
  assert.equal(reduced.subject.actor.playerPostureStateV188, null);
  for (let n = 0; n < reduced.frames.length; n++) assert.equal(JSON.stringify(reduced.frames[n]), JSON.stringify(before.frames[n]));
  assert.equal(advancePlayerPostureStateV188(null, { x: 0, y: 0 }, 1, { reducedMotion: true }), null);
});

test('determinism and redraws: same inputs, same poses; a redraw advances nothing', async () => {
  const a = await run(CROUCH), b = await run(CROUCH);
  assert.equal(JSON.stringify(a.frames), JSON.stringify(b.frames));
  const subject = a.subject;
  subject.key('keydown', 'KeyS'); advance(subject.engine, 1 / 60); await subject.flush();
  const once = JSON.stringify(record(subject)), twice = JSON.stringify(record(subject));
  assert.equal(once, twice);
  subject.key('keyup', 'KeyS');
  // The state is plain data (finite numbers, strings, null): JSON and the Forge checkpoint encoder keep it.
  const state = subject.actor.playerPostureStateV188;
  assert.deepEqual(JSON.parse(JSON.stringify(state)), state);
  assert.equal(samplePlayerPostureOffsetV188(null, {}), null);
});

