// V188 — the body shows its effort (src/body-effort-v188.js): strong wind and dedicated held gestures, on the real
// production engine. Fixtures: seed 7, each mission's own level. Injections, declared: position (`place`), contacts
// removed, held keys, the prompt text of the gesture scenes, a squad casualty carried through the ordinary order.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tick } from './engine-host-v188.mjs';
import { annexRun } from './annex-play-v188.mjs';
import { WIND_WALK_V188 as W, windOnGroundV188, holdGestureForV188 } from '../src/body-effort-v188.js';
import { resolvePlayerActionStateV127 } from '../src/player-action-rig-v127.js';
import { humanGaitStrideV133 } from '../src/player-gait-v133.js';

const open = async id => { const run = await annexRun(id); run.clear(); tick(run.engine, .2); return run; };
const start = run => { run.place(run.engine.player.x + 60); tick(run.engine, .3); };

test('wind: only a strong one, never in a vacuum; the storm lifts a weaker one', () => {
  assert.equal(windOnGroundV188({ wind: .8 }), 0); assert.equal(windOnGroundV188({ wind: 1.7 }), 1.7); assert.equal(windOnGroundV188({ wind: 2, airless: true }), 0);
  assert.equal(windOnGroundV188({ wind: .8 }, true), W.storm); assert.equal(windOnGroundV188(null), 0);
});

test('against the wind: leaning, slower, shorter steps, same height and same bones; with it: upright', async () => {
  const run = await open('site-acheron'), { engine } = run, p = engine.player; start(run);
  assert.ok(engine.windHereV188() >= W.strong, 'dust storm in the open'); const h = p.h;
  const walk = (code, seconds) => { engine.keys.add(code); const x = p.x; for (let t = 0; t < seconds; t += .1) { run.clear(); p.health = 100; tick(engine, .1); } engine.keys.delete(code); return Math.abs(p.x - x); };
  walk('KeyD', .6); const facingWind = p.bodyPoseV188.tilt, vx = Math.abs(p.vx); assert.equal(p.windWalkV188.against, true); assert.ok(facingWind > .12 && facingWind < .22, `lean ${facingWind}`); assert.equal(p.h, h);
  const rig = engine.resolvePlayerAppearanceBodyV126(p), legs = rig.locomotionV129.legs, d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const side of ['near', 'far']) assert.ok(Math.abs(d(legs[side].hip, legs[side].knee) - legs[side].upper) < .01 && Math.abs(d(legs[side].knee, legs[side].ankle) - legs[side].lower) < .01);
  assert.equal(p.gaitStrideScaleV188, W.stride); assert.ok(humanGaitStrideV133(p, 'run', .5) < humanGaitStrideV133({ ...p, gaitStrideScaleV188: 1 }, 'run', .5));
  tick(engine, .6); walk('KeyA', .6); assert.equal(p.windWalkV188.against, false); assert.ok(Math.abs(p.bodyPoseV188.tilt) < .05, 'with the wind: upright'); assert.ok(Math.abs(p.vx) > vx * 1.1, `${Math.abs(p.vx)} against ${vx}`);
});

test('planted boots do not slide against the wind', async () => {
  const run = await open('site-acheron'), { engine } = run, p = engine.player; start(run); engine.keys.add('KeyD'); let last = null, worst = 0, seen = 0;
  for (let i = 0; i < 90; i++) { run.clear(); tick(engine, 1 / 60); const feet = engine.resolvePlayerAppearanceBodyV126(p).locomotionV129?.contacts.feet; if (!feet) continue;
    if (last) for (const side of ['near', 'far']) if (feet[side].planted && last[side].planted && feet[side].phase >= last[side].phase) { seen++; worst = Math.max(worst, Math.abs(feet[side].point.x - last[side].point.x)); }
    last = feet; }
  assert.ok(seen > 15); assert.ok(worst < 1.2, `slides ${worst.toFixed(2)} px per frame at ${Math.round(p.vx)} px/s`);
});

test('indoors and in a calm place nothing changes', async () => {
  const { engine } = await open('mire-renaissance-1'), p = engine.player; engine.keys.add('KeyD'); tick(engine, .5); assert.equal(p.windWalkV188 ?? null, null); assert.equal(p.bodyPoseV188 ?? null, null); assert.equal(engine.windHereV188(), 0);
});

test('gestures are read from the words on screen, French and English', () => {
  for (const [words, mode] of [['FERMER LA VANNE A', 'valve-turn'], ['CLOSE VALVE A', 'valve-turn'], ['COMMANDER LE TREUIL', 'lever-pull'], ['WORK THE WINCH', 'lever-pull'], ['COUPER LE DISJONCTEUR 1', 'lever-pull'], ['COUPER LA GRAVITÉ', 'lever-pull'],
    ['SCANNER LE CAISSON 0212', 'scanner-hold'], ['SCAN POD 0212', 'scanner-hold'], ['SOUDER LA PORTE 1', 'cutting-torch'], ['WELD DOOR 1', 'cutting-torch'], ['COPIER LA FICHE', 'control-use'], ['', 'control-use']]) assert.equal(holdGestureForV188(words), mode, words);
});

test('a held action shows its gesture for as long as the key, never holds back a shot, and both hands reach', async () => {
  const run = await annexRun('mire-fidele-renaissance-4'), { engine, m, at } = run, p = engine.player; m.progress.done.push('chip'); m.phase = 1; run.place(at(.32)); run.clear(); tick(engine, .1);
  engine.keys.add('KeyE'); assert.equal(engine.interact(p), true); tick(engine, 1.5); assert.equal(p.holdGestureV188.mode, 'lever-pull'); assert.ok(p.holdGestureV188.elapsed > 1);
  engine.paused = true; const held = p.holdGestureV188.elapsed; tick(engine, 1); engine.paused = false; assert.equal(p.holdGestureV188.elapsed, held, 'pause freezes it');
  assert.equal(resolvePlayerActionStateV127({ actor: p }).source, 'held-gesture');
  for (const mode of ['valve-turn', 'lever-pull', 'scanner-hold', 'control-use', 'cutting-torch', 'carry-casualty']) for (const elapsed of [0, .2, .7, 1.1, 1.6, 2.4]) {
    p.holdGestureV188 = { schema: 188, mode, elapsed }; const rig = engine.resolvePlayerAppearanceActionV127(p);
    assert.equal(rig.eligible, true, `${mode}@${elapsed}: ${rig.reason}`); assert.ok(Math.max(rig.arms.near.reachError, rig.arms.far.reachError) <= .01, mode); }
  p.ammo = 40; const ammo = p.ammo; engine.keys.add('KeyF'); tick(engine, .5); assert.ok(p.ammo < ammo, 'the shot leaves'); assert.equal(p.holdGestureV188, null, 'the weapon is back in the hands'); engine.keys.delete('KeyF');
  engine.keys.delete('KeyE'); tick(engine, .2); assert.equal(p.holdGestureV188, null);
});
