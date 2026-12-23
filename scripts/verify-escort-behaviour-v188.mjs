// V188 (bible §38.10) — escorted civilians: planted boots, constant bones, bounded fear, unchanged escort rules; stretcher carried by two.
// Production engine (scripts/engine-host-v188.mjs, scripts/annex-play-v188.mjs). Injections declared: position of the marine and of
// creatures, contacts removed, health refilled, shot counter of the marine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCivilianBodyV188, stepCivilianBodyV188, civilianSkeletonV188, civilianUpperV188 } from '../src/civilian-rig-v188.js';
import { ESCORT_NERVES_V188 as N, stepNervesV188, escortMindV188, escortBodyV188, carriedGroupV188, CARRIED_V188 } from '../src/escort-behaviour-v188.js';
import { annexRun, playStep, playMission } from './annex-play-v188.mjs';
import { tick } from './engine-host-v188.mjs';

const near = (a, b, eps, text) => assert.ok(Math.abs(a - b) <= eps, `${text}: ${a} / ${b}`);
test('legs: a boot on the ground does not slide, thigh and shin keep their length, at every speed, on the crouch and on the turn', () => {
  for (const rate of [30, 60, 144]) for (const scale of [1, .68]) for (const speed of [60, 105, 134, 178, 230]) {
    const body = createCivilianBodyV188(0, 1); let x = 0, steps = 0, flight = 0, frames = 0, before = null, facing = 1;
    for (let t = 0; t < 7; t += 1 / rate) {
      const walking = t < 3 || (t > 4.6 && t < 6.3); if (t > 4.6) facing = -1;
      if (walking) x += facing * speed / rate;
      stepCivilianBodyV188(body, { x, facing, dt: 1 / rate, low: t > 3 && t < 4.4 ? 1 : 0, scale });
      const s = civilianSkeletonV188(body, { feetY: 500, scale });
      for (const side of ['near', 'far']) {
        const leg = s.legs[side];
        near(Math.hypot(leg.knee.x - leg.hip.x, leg.knee.y - leg.hip.y), s.lengths.thigh, .01, 'thigh'); near(Math.hypot(leg.ankle.x - leg.knee.x, leg.ankle.y - leg.knee.y), s.lengths.shin, .01, `shin at ${speed}`);
        frames++; if (!leg.planted && body.swing?.side !== side) flight++;
        if (before?.[side].planted && leg.planted) assert.equal(leg.x, before[side].x, `planted boot at ${speed} px/s, ${rate} Hz`);
        if (before && before[side].planted && !leg.planted) steps++;
        assert.ok(leg.ankle.y <= 500 + .01 && leg.knee.y < 500, 'nothing under the floor');
      }
      before = s.legs;
    }
    if (speed < 150 && scale === 1) assert.ok(flight / frames < .03, `no flight in a walk at ${speed}: ${flight}/${frames}`); else assert.ok(flight / frames < .3, `flight ${speed} ${scale} ${flight / frames}`);
    assert.ok(steps >= 6, `${speed}: ${steps} steps`);
  }
});
test('legs: standing still settles, a teleport replaces the body without a stride, the drawing follows the state', () => {
  const body = createCivilianBodyV188(0, 1); let x = 0;
  for (let i = 0; i < 90; i++) stepCivilianBodyV188(body, { x: x += 105 / 60, dt: 1 / 60 });
  assert.ok(['walk', 'idle'].includes(civilianUpperV188(body)));
  for (let i = 0; i < 90; i++) stepCivilianBodyV188(body, { x, dt: 1 / 60 });
  assert.equal(body.swing, null); const still = { ...body.feet }; for (let i = 0; i < 60; i++) stepCivilianBodyV188(body, { x, dt: 1 / 60 }); assert.deepEqual(body.feet, still);
  for (let i = 0; i < 90; i++) stepCivilianBodyV188(body, { x, dt: 1 / 60, low: 1 }); assert.equal(civilianUpperV188(body), 'crouch'); assert.ok(body.low > .99);
  stepCivilianBodyV188(body, { x: x + 900, dt: 1 / 60 }); assert.equal(body.swing, null); near(body.feet.near, x + 900, 12, 'boots under the body');
});
test('nerves: bounded crouch, a rest between two frights, a total budget, broken off when the marine leaves', () => {
  const mind = { mode: 'calm', clock: 0, rest: 0, spent: 0, alarm: 0 }; let down = 0, longest = 0, run = 0;
  for (let t = 0; t < 180; t += 1 / 60) { const pace = stepNervesV188(mind, { dt: 1 / 60, alarm: true, rank: 1 }); if (!pace) { down += 1 / 60; run += 1 / 60; longest = Math.max(longest, run); } else run = 0; }
  assert.ok(longest <= N.crouchMax + .05, `${longest}`); assert.ok(down <= N.budget + .05 && down > N.budget * .8, `${down}`);
  const other = { mode: 'calm', clock: 0, rest: 0, spent: 0, alarm: 0 }; for (let i = 0; i < 20; i++) stepNervesV188(other, { dt: 1 / 60, alarm: true }); assert.equal(other.mode, 'crouch');
  assert.ok(stepNervesV188(other, { dt: 1 / 60, alarm: true, gap: N.breakAway + 1 }) > 1); assert.equal(other.mode, 'hurry');
});

async function toEscort(id, key) { const run = await annexRun(id); for (let i = 0; i < 40; i++) { const open = run.engine.annexOpenStepV188(); if (open?.kind === 'escort' && (!key || open.key === key)) return { run, step: open }; playStep(run); } throw Error('no escort'); }
const people = (run, step) => run.m.progress.followers.filter(f => f.step === step.key && f.state === 'follow');
const creature = (run, x) => { const { engine } = run, enemy = { id: 'qa-near', name: 'QA', kind: 'drone', x: x - 30, y: run.m.places.groundAt(x) - 60, w: 60, h: 60, alive: true, health: 50, maxHealth: 50, facing: -1, vx: 0, vy: 0, speed: 0, dormant: false }; engine.enemies = [enemy]; return enemy; };

test('annex escort: a creature close by makes them crouch, they get up when it is gone, and walk on faster; pause is frozen', async () => {
  const { run, step } = await toEscort('synth-1-1-caravane'), { engine } = run, group = people(run, step), lead = group[0];
  run.place(lead.x + 120); run.clear(); tick(engine, .4); assert.equal(escortMindV188(lead).mode, 'calm');
  const update = engine.updateEnemy; engine.updateEnemy = () => {}; creature(run, lead.x + 200); tick(engine, .5); engine.player.health = 100;
  assert.ok(group.every(person => escortMindV188(person).mode === 'crouch'), group.map(person => escortMindV188(person).mode).join());
  const at = group.map(person => person.x); tick(engine, .3); assert.deepEqual(group.map(person => person.x), at, 'crouched people do not move'); assert.ok(escortBodyV188(lead).low > .8);
  const frozen = JSON.stringify([escortMindV188(lead), escortBodyV188(lead)]); engine.paused = true; engine.draw(run.ctx); assert.equal(JSON.stringify([escortMindV188(lead), escortBodyV188(lead)]), frozen);
  engine.paused = false; engine.enemies = []; engine.updateEnemy = update; run.place(lead.x + 260); tick(engine, 1.2);
  assert.equal(escortMindV188(lead).mode, 'hurry'); const x = lead.x; run.place(lead.x + 260); tick(engine, .5); assert.ok(Math.abs(lead.x - x) > 105 * .5 * 1.1, `${lead.x - x}`);
});
test('annex escort: a shot of the marine nearby makes them crouch; far away it does not; a synthetic does not flinch', async () => {
  const { run, step } = await toEscort('synth-1-1-caravane'), { engine } = run, lead = people(run, step)[0];
  run.clear(); run.place(lead.x + 100); tick(engine, .3); engine.player.shots = (engine.player.shots || 0) + 1; engine.player.fireClock = .1; tick(engine, .3); assert.equal(escortMindV188(lead).mode, 'crouch');
  const calm = await toEscort('synth-a-echoa'), unit = people(calm.run, calm.step)[0]; assert.equal(calm.step.actor, 'synthetic');
  calm.run.clear(); calm.run.place(unit.x + 100); tick(calm.run.engine, .2); calm.run.engine.player.shots = (calm.run.engine.player.shots || 0) + 1; tick(calm.run.engine, .3); assert.equal(escortMindV188(unit).mode, 'calm');
});
test('stretcher: two bearers and the one they carry keep their distance, crouch together, board together; the patient gets up if a bearer falls', async () => {
  const { run, step } = await toEscort('orig-clemence-1'), { engine } = run; assert.equal(step.carried, 'litter'); let mine = people(run, step); assert.equal(mine.length, 4);
  run.clear(); run.place(mine[0].x + 200);
  for (let t = 0; t < 3; t += .1) { run.clear(); run.place(mine[0].x + 200); tick(engine, .1); near(Math.abs(mine[0].x - mine[2].x), CARRIED_V188.litter * 2, .01, 'poles'); near(mine[1].x, (mine[0].x + mine[2].x) / 2, .01, 'patient in the middle'); }
  assert.equal(escortMindV188(mine[0]), escortMindV188(mine[2])); engine.draw(run.ctx); assert.equal(run.stack.length, 0);
  mine[2].state = 'lost'; assert.equal(carriedGroupV188(mine, 'litter'), null); const from = mine[1].x; for (let t = 0; t < 2; t += .1) { run.clear(); run.place(mine[0].x + 300); tick(engine, .1); } assert.ok(Math.abs(mine[1].x - from) > 40, 'the patient walks');
});
for (const id of ['synth-1-1-caravane', 'orig-clemence-1', 'fever-a-szabo']) test(`${id}: still playable to the extraction, everyone counted`, async () => {
  const run = await annexRun(id); playMission(run); const escorts = run.m.spec.phases.flatMap(phase => phase.steps).filter(step => step.kind === 'escort');
  for (const step of escorts) assert.equal(run.m.progress.counts[step.key], run.m.progress.followers.filter(f => f.step === step.key).length, step.key);
});
test('escort under constant threat: the time lost stays under the budget and the walk still arrives', async () => {
  const { run, step } = await toEscort('synth-1-1-caravane'), { engine } = run, goal = step.to <= 0 ? run.m.places.dropship : run.at(step.to), quiet = Math.abs(people(run, step)[0].x - goal) / 105; let t = 0;
  engine.updateEnemy = () => {};
  for (; t < quiet + 40 && people(run, step).length && run.engine.annexOpenStepV188()?.key === step.key; t += .1) { const mine = people(run, step), side = Math.sign(goal - mine[0].x) || 1; run.place(mine[0].x + side * 200); creature(run, mine[0].x + side * 160); engine.enemies[0].health = 50; tick(engine, .1, 30); }
  assert.ok(!people(run, step).length, 'everyone arrived'); assert.ok(t < quiet + N.budget + 6, `${t.toFixed(1)} s for ${quiet.toFixed(1)} s without fright`);
});
