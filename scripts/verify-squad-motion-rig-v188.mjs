import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openSync, readSync, closeSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GameEngine } from '../src/game-production-runtime.js';
import { WORLDS, CAMPAIGNS, WEAPONS, ENEMIES, CREW } from '../src/content.js';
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

// —— Squad mates on the modular rig (V188, owner decision Q-M4 of 2026-11-28) ——
// Fixture (declared): V85 recruits (createRecruitmentV85 seeds 85001/85002) in the Echo9 standard uniform;
// the first embodies the player, the others follow on a flat floor; the player walks right with KeyD, then
// stops. Injections: the switch is driven through engine.squadMotionSettingV188 (what app.js wires to the
// saved Options setting) and engine.squadRigDevOffV188 (what the dev panel sets).
import { createRecruitmentV85 } from '../src/crew-recruitment-v85.js';
import { squadRigEligibleIdentityV188, SQUAD_MOTION_RIG_V188 } from '../src/squad-motion-rig-v188.js';

// Named crew (Q-M5): the first catalogue entry is the embodied operator in this fixture; three named mates follow.
const NAMED_CREW = () => CREW.filter(member => ['crew-01-mara-vega', 'crew-05-bishop-9', 'crew-02-tamsin-velez', 'crew-13-pablo-reyes'].includes(member.id))
  .map(member => ({ ...member }));
const recruits = [...createRecruitmentV85(85001).candidates, ...createRecruitmentV85(85002).candidates]
  .map(profile => ({ id: profile.id, name: profile.name, recruitV85: profile, status: 'active', health: 100, stress: 0, fatigue: 0, specialty: 'assault' }));

function squadFixture({ enabled = true, devOff = false, reducedMotion = false, crew = recruits.slice(0, 4) } = {}) {
  const subject = fixture({ crew });
  subject.engine.squadMotionSettingV188 = { enabled: () => enabled };
  subject.engine.squadRigDevOffV188 = devOff;
  subject.engine.reducedMotion = reducedMotion;
  subject.engine.activeSquadActors().forEach((member, index) => Object.assign(member, { x: 60 - index * 50, y: 840, grounded: true }));
  return subject;
}
const squad = subject => subject.engine.activeSquadActors();
const gameplay = member => JSON.stringify({ x: member.x, y: member.y, vx: member.vx, vy: member.vy, w: member.w, h: member.h,
  facing: member.facing, health: member.health, shots: member.shots, action: member.action, grounded: member.grounded,
  hitbox: member.spriteHitbox || null, pivot: member.spritePivot || null });

async function drive(subject, steps) {
  const out = [];
  for (const [seconds, keys] of steps) {
    for (const code of keys) subject.key('keydown', code);
    for (let n = 0; n < Math.round(seconds * 60); n++) {
      advance(subject.engine, 1 / 60); await subject.flush();
      subject.drawing.reset();
      for (const member of squad(subject)) subject.engine.drawSquadActor(subject.drawing.ctx, member);
      subject.drawing.assertBalanced();
      out.push({ time: subject.engine.animationTime, draws: subject.drawing.draws.map(d => [d.source, d.args, d.matrix, d.alpha]),
        members: squad(subject).map(member => ({ gameplay: gameplay(member),
          visual: member.squadRigVisualV188 ? structuredClone(member.squadRigVisualV188) : null })) });
    }
    for (const code of keys) subject.key('keyup', code);
  }
  return out;
}
const WALK = [[.6, []], [1.4, ['KeyD']], [.8, []]];

test('the switch defaults ON and is an additive setting; the dev panel forces it OFF', async () => {
  const subject = squadFixture();
  assert.equal(SQUAD_MOTION_RIG_V188.defaultEnabled, true);
  delete subject.engine.squadMotionSettingV188;
  assert.equal(subject.engine.squadMotionRigEnabledV188(), true);
  subject.engine.squadRigDevOffV188 = true;
  assert.equal(subject.engine.squadMotionRigEnabledV188(), false);
  assert.ok(squad(subject).length >= 3 && squad(subject).every(squadRigEligibleIdentityV188), 'recruits wear the Echo9 uniform');
});

for (const [label, crew] of [['recruits', null], ['named crew (Q-M5)', NAMED_CREW]]) test(`ON: ${label} are drawn on the articulated rig with planted contacts, held weapons and unchanged gameplay`, async () => {
  const roster = () => crew ? { crew: crew() } : {};
  const on = await drive(squadFixture(roster()), WALK), off = await drive(squadFixture({ enabled: false, ...roster() }), WALK);
  assert.equal(on.length, off.length);
  let rigFrames = 0, worstStep = 0, worstKnee = 0, worstReach = 0, slide = 0;
  const flexion = leg => { const a = { x: leg.knee.x - leg.hip.x, y: leg.knee.y - leg.hip.y }, b = { x: leg.ankle.x - leg.knee.x, y: leg.ankle.y - leg.knee.y };
    return Math.acos(Math.max(-1, Math.min(1, (a.x * b.x + a.y * b.y) / Math.hypot(a.x, a.y) / Math.hypot(b.x, b.y)))) * 180 / Math.PI; };
  for (let n = 0; n < on.length; n++) {
    for (let m = 0; m < on[n].members.length; m++) {
      // AI, collision, health, shots and the atlas hit-box bookkeeping are identical with the switch on or off.
      assert.equal(on[n].members[m].gameplay, off[n].members[m].gameplay, `member ${m} gameplay at frame ${n}`);
      assert.equal(off[n].members[m].visual, null);
      const visual = on[n].members[m].visual, prior = n ? on[n - 1].members[m].visual : null;
      if (!visual) continue;
      rigFrames++;
      worstReach = Math.max(worstReach, visual.reachError);
      for (const side of ['near', 'far']) {
        worstKnee = Math.max(worstKnee, flexion(visual.legs[side]));
        if (prior && visual.contacts.feet[side].planted && prior.contacts.feet[side].planted)
          slide = Math.max(slide, Math.hypot(visual.contacts.feet[side].point.x - prior.contacts.feet[side].point.x,
            visual.contacts.feet[side].point.y - prior.contacts.feet[side].point.y));
        // A formation snap of the AI (the box jumps more than 8 px in one frame) is a gameplay discontinuity, not motion.
        // A profile turn mirrors the body in one frame (as for the player): measured apart.
        const jumped = n && (Math.abs(JSON.parse(on[n].members[m].gameplay).x - JSON.parse(on[n - 1].members[m].gameplay).x) > 8 || prior?.facing !== visual.facing);
        if (prior && !jumped) for (const joint of ["knee", "ankle"]) {
          const a = visual.legs[side], b = prior.legs[side];
          const step = Math.hypot(a[joint].x - a.hip.x - (b[joint].x - b.hip.x), a[joint].y - a.hip.y - (b[joint].y - b.hip.y));
          if (process.env.SQUAD_DEBUG && step > 12) console.log("# big", n, m, side, joint, step, visual.frame, prior.frame, on[n].members[m].gameplay, on[n-1].members[m].gameplay);
          worstStep = Math.max(worstStep, step);
        }
      }
    }
  }
  assert.ok(rigFrames > on.length, `${rigFrames} articulated squad frames`);
  assert.ok(worstReach < 1e-6, `hands on the weapon (${worstReach})`);
  assert.ok(worstKnee <= 150, `knee flexion ${worstKnee}`);
  assert.ok(slide < 1e-6, `planted contacts slid ${slide} px`);
  assert.ok(worstStep < 16, `joint step ${worstStep} px/frame relative to the hip`);
  if (process.env.SQUAD_DEBUG) console.log('# sources', JSON.stringify([...new Set(on.flatMap(f => f.draws.map(d => d[0])))]));
  assert.ok(on.some(frame => frame.draws.some(([source]) => /\/equipment\/|\/weapons\//.test(source || ''))), 'a held weapon is drawn');
  assert.ok(off.every(frame => frame.draws.every(([source]) => !/rig-v12|\/equipment\/|\/weapons\//.test(source || ''))), 'OFF draws the atlases only');
  if (crew) {
    // Every articulated named mate carries its own likeness and named slots; no atlas, bare head or Echo9 torso is painted.
    const likeness = on.flatMap(frame => frame.members.map(member => member.visual?.likeness).filter(Boolean));
    assert.equal(likeness.length, rigFrames);
    assert.ok(likeness.every(entry => /^crew-\d\d-/.test(entry.crewId) && entry.slots.head === `crew.${entry.crewId.replace(/^crew-\d\d-/, '')}.head.v188`));
    assert.ok(on.every(frame => frame.draws.every(([source]) => !/\/npcs\/|rig-v12[56]|colonial|costume/.test(source || ''))), 'ON paints the likeness, not the atlas or the Echo9 pieces');
    assert.ok(off.some(frame => frame.draws.some(([source]) => /\/npcs\//.test(source || ''))), 'OFF draws the named atlases');
  }
  console.log(`# squad rig (${label}): ${rigFrames} member-frames, knee <= ${worstKnee.toFixed(1)} deg, contact slide ${slide.toExponential(1)} px, joint step <= ${worstStep.toFixed(2)} px/frame, hand error ${worstReach.toExponential(1)} px`);
});

test('OFF (Options or dev panel): the old path draws byte for byte and writes no V188 field', async () => {
  for (const options of [{ enabled: false }, { devOff: true }, { enabled: false, crew: NAMED_CREW() }, { devOff: true, crew: NAMED_CREW() }]) {
    const subject = squadFixture(options);
    let proto = Object.getPrototypeOf(subject.engine);
    while (proto && !Object.hasOwn(proto, 'squadRigActiveV188')) proto = Object.getPrototypeOf(proto);
    const legacyDraw = Object.getPrototypeOf(proto).drawSquadActor;
    let compared = 0;
    for (const [seconds, keys] of WALK) {
      for (const code of keys) subject.key('keydown', code);
      for (let n = 0; n < Math.round(seconds * 60); n++) {
        advance(subject.engine, 1 / 60); await subject.flush();
        for (const member of squad(subject)) {
          const rendered = subject.engine.squadTelemetry.rendered;
          subject.drawing.reset(); subject.engine.drawSquadActor(subject.drawing.ctx, member);
          const current = JSON.stringify([subject.drawing.draws.map(d => [d.source, d.args, d.matrix, d.alpha]), subject.drawing.operations]);
          const after = gameplay(member);
          subject.drawing.reset(); legacyDraw.call(subject.engine, subject.drawing.ctx, member);
          const legacy = JSON.stringify([subject.drawing.draws.map(d => [d.source, d.args, d.matrix, d.alpha]), subject.drawing.operations]);
          assert.equal(current, legacy, 'same draw calls as the pre-decision renderer');
          assert.equal(gameplay(member), after);
          assert.equal(subject.engine.squadTelemetry.rendered, rendered + 2);
          for (const key of Object.keys(member)) assert.ok(!/^squadRig/.test(key) || member[key] == null, `no V188 state (${key})`);
          compared++;
        }
      }
      for (const code of keys) subject.key('keyup', code);
    }
    assert.ok(compared > 100);
  }
});

test('reduced motion: the rig draws without secondary motion or posture state; same inputs give the same frames', async () => {
  const reduced = squadFixture({ reducedMotion: true });
  const frames = await drive(reduced, [[.5, ['KeyD']]]);
  assert.ok(frames.some(frame => frame.members.some(member => member.visual)), 'still articulated');
  for (const member of squad(reduced)) {
    assert.equal(member.squadRigSecondaryV188, null);
    assert.equal(member.squadRigPostureV188, null);
  }
  const a = await drive(squadFixture(), WALK), b = await drive(squadFixture(), WALK);
  assert.equal(JSON.stringify(a), JSON.stringify(b), 'deterministic');
});

import { readFileSync } from 'node:fs';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { EN_CATALOG_V185 } from '../src/i18n-en-catalog-v185.js';

test('Options: additive saved setting (default ON, older saves ON, only false turns it off), FR/EN label, live wiring, dev toggle', () => {
  assert.equal(createDefaultSave().settings.squadRigV188, true);
  assert.equal(migrateSave({ schema: 52 }).settings.squadRigV188, true, 'older saves get the new motion');
  assert.equal(migrateSave({ schema: 52, settings: { squadRigV188: false } }).settings.squadRigV188, false);
  assert.equal(migrateSave({ schema: 52, settings: { squadRigV188: 'no' } }).settings.squadRigV188, true, 'only a real false turns it off');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<input id="setting-squad-rig-v188" type="checkbox"> Coéquipiers : mouvement articulé réaliste<\/label>/);
  assert.equal(EN_CATALOG_V185['Coéquipiers : mouvement articulé réaliste'], 'Squad mates: realistic articulated motion');
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /'setting-squad-rig-v188': \['squadRigV188', \(element\) => element\.checked\]/);
  assert.match(app, /engine\.squadMotionSettingV188 = \{ enabled: \(\) => saveSystem\.data\?\.settings\?\.squadRigV188 !== false \}/);
  const dev = readFileSync(new URL('../devtools/dev-session-v188.js', import.meta.url), 'utf8');
  assert.match(dev, /engine\.squadRigDevOffV188 = Boolean\(t\.squadLegacyAtlas\)/);
  assert.match(dev, /\['squadLegacyAtlas', 'Coéquipiers : ancien rendu \(atlas\)'\]/);
});
