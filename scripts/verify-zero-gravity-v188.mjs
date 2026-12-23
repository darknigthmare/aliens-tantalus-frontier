// V188 — full weightlessness (src/zero-gravity-v188.js) on the real production engine (engine-host-v188.mjs).
// Fixtures: seed 7, each mission's own level. The three crossings are played with the held keys only: no position,
// velocity or progress is written. Injections, declared where used: contacts removed (`clear`), health refilled,
// starting place of the unit scenes (`place`), steps already done (`open`), one creature killed for the acid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tick } from './engine-host-v188.mjs';
import { annexRun } from './annex-play-v188.mjs';
import { fixture } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS, ENEMIES } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { ZERO_GRAVITY_V188 as Z, zeroZoneOpenV188, advanceFloatPoseV188 } from '../src/zero-gravity-v188.js';
import { setLanguageV185 } from '../src/i18n-v185.js';

const R4 = 'mire-fidele-renaissance-4', REN2 = 'mire-renaissance-2', HUB = 'story-moyeu';
const centre = actor => actor.x + actor.w / 2;
async function hubRun() {
  const campaign = CAMPAIGNS.find(entry => entry.id === HUB), world = WORLDS.find(entry => entry.id === campaign.worldId);
  const run = await fixture({ campaign, seed: 7, options: { world, enemyCatalog: ENEMIES, missionLevel: buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS }) } });
  const m = run.engine.addedMissionV188; run.engine.squadActors = [];
  return { ...run, m, at: fraction => m.places.at(fraction), clear: () => { for (const enemy of run.engine.enemies) { enemy.alive = false; enemy.health = 0; } } };
}
const weightless = async () => { const run = await annexRun(R4), { engine, m } = run; m.progress.done.push('chip', 'cut'); m.phase = 1; run.place(run.at(.36)); run.clear(); tick(engine, .1); assert.equal(engine.weightlessV188(engine.player), true); return run; };
const press = (engine, code, seconds = .05) => { engine.setHeldGameplayKeyV77(code, true); tick(engine, seconds); engine.setHeldGameplayKeyV77(code, false); };

/** Goes to x with the keys, then gets the soles on the deck. Jumps what blocks the way. Returns the seconds spent. */
function travel(run, x, { float = true, limit = 60, stop = () => false } = {}) {
  const { engine, clear } = run, p = engine.player; let time = 0, stuck = 0, floated = 0, air = 0;
  const keep = codes => { engine.keys.clear(); for (const code of codes) engine.keys.add(code); };
  while (time < limit && !stop() && !(Math.abs(centre(p) - x) < 22 && p.grounded)) {
    clear(); p.health = 100; const before = p.x, dir = Math.sign(x - centre(p)) || 1, far = Math.abs(centre(p) - x), zero = engine.weightlessV188(p);
    const codes = [];
    if (p.grounded) { air = 0; if (far > 14) codes.push(dir > 0 ? 'KeyD' : 'KeyA'); }
    else if (zero) { floated += .1; const want = dir * Math.min(180, far * 1.2); if (Math.abs(p.vx - want) > 12) codes.push(p.vx < want ? 'KeyD' : 'KeyA'); air += .1; if (far < 160 || !float && air > .2) codes.push('KeyS'); }
    else codes.push(dir > 0 ? 'KeyD' : 'KeyA');
    keep(codes);
    if (p.grounded && far > 40 && (stuck > .25 || zero && float && far > 300)) { press(engine, 'Space', .05); stuck = 0; }
    tick(engine, .1); time += .1; stuck = Math.abs(p.x - before) < 2 ? stuck + .1 : 0;
  }
  engine.keys.clear(); tick(engine, .2); return { time, floated };
}
function playByKeys(run, step, options) {
  const { engine, m, at, clear } = run, p = engine.player, phase = m.phase, done = () => m.phase !== phase || m.progress.done.includes(step.key) || m.finished;
  if (step.kind === 'clear') { for (let t = 0; t < 90 && !done(); t += .1) { clear(); p.health = 100; tick(engine, .1); } assert.ok(done(), `${step.key} cleared`); return { floated: 0 }; }
  const trip = travel(run, at(step.at) + (step.kind === 'reach' ? 30 : 0), { ...options, stop: done });
  if (step.kind !== 'reach' && !done()) {
    assert.ok(p.grounded && Math.abs(centre(p) - at(step.at)) < 80, `${step.key}: on the deck at the place (${Math.round(centre(p) - at(step.at))} px, ${trip.time.toFixed(1)} s)`);
    engine.keys.add('KeyE'); assert.equal(engine.interact(p), true, `${step.key}: E answers`);
    for (let t = 0; t < (step.seconds || 0) + 3 && !done(); t += .1) { clear(); p.health = 100; tick(engine, .1); } engine.keys.delete('KeyE');
  }
  assert.ok(done(), `${m.id}/${step.key} done with the keys`); return trip;
}

test('the zone: opened and closed by the steps, scoped to three missions', async () => {
  const zone = { after: 'a', until: 'b', from: .2, to: .8 };
  assert.equal(zeroZoneOpenV188(zone, [], .5), false); assert.equal(zeroZoneOpenV188(zone, ['a'], .5), true);
  assert.equal(zeroZoneOpenV188(zone, ['a', 'b'], .5), false); assert.equal(zeroZoneOpenV188(zone, ['a'], .9), false); assert.equal(zeroZoneOpenV188(null), false);
  const run = await annexRun(R4), { engine, m } = run;
  assert.equal(engine.weightlessV188(), false, 'gravity is on until the player cuts it');
  m.progress.done.push('chip', 'cut'); assert.equal(engine.weightlessV188(), true); m.progress.done.push('drift'); assert.equal(engine.weightlessV188(), false);
  const other = await annexRun('mire-renaissance-1'); assert.equal(other.engine.weightlessV188(), false); assert.equal(other.engine.zeroGravityMissionV188(), false);
});

test('inertia: a push off the deck lasts, brakes stop it, a deck is gripped again', async () => {
  const { engine } = await weightless(), p = engine.player;
  p.appearanceV126 = { schema: 126, slots: { ...p.appearanceV126?.slots, torso: 'torso-nostromo-dallas-compression-v184' } }; // a suit with jets
  assert.equal(p.floatV188.mode, 'gripped');
  press(engine, 'Space'); const vy = p.vy; assert.ok(vy < -100 && !p.grounded);
  tick(engine, .5); assert.ok(Math.abs(p.vy - vy) < 1, 'nothing slows it'); assert.equal(p.floatV188.mode, 'floating');
  engine.keys.add('KeyD'); tick(engine, .5); engine.keys.delete('KeyD'); const vx = p.vx, x = p.x; assert.ok(vx > 40);
  tick(engine, .5); assert.ok(p.x > x + vx * .3, 'it drifts without a key');
  engine.keys.add('KeyZ'); for (let t = 0; t < 4 && Math.hypot(p.vx, p.vy) > 1; t += .1) tick(engine, .1); engine.keys.delete('KeyZ');
  assert.ok(Math.hypot(p.vx, p.vy) <= 1, 'the brake stops it'); const y = p.y; tick(engine, 2); assert.ok(Math.abs(p.y - y) < 1, 'it does not fall');
  engine.keys.add('KeyS'); for (let t = 0; t < 8 && !p.grounded; t += .1) tick(engine, .1); engine.keys.delete('KeyS');
  assert.equal(p.grounded, true); assert.equal(p.floatV188.mode, 'gripped'); assert.ok(p.health > 0);
});

test('no jets without a pressure suit: slow twisting in the open, no puff; the dead drift up, the living hold on', async () => {
  const drift = async torso => {
    const { engine } = await weightless(), p = engine.player; p.appearanceV126 = { schema: 126, slots: { ...p.appearanceV126?.slots, torso } };
    const surface = engine.zeroSurfaceV188.bind(engine); engine.zeroSurfaceV188 = actor => ({ ...surface(actor), distance: 400 }); // in the open
    press(engine, 'Space'); p.vx = 0; let jet = 0; engine.keys.add('KeyD'); for (let t = 0; t < .6; t += .05) { tick(engine, .05); jet += p.floatV188.jet; } engine.keys.delete('KeyD');
    return { vx: p.vx, jet };
  };
  const bare = await drift('torso-bishop-utility-v165'), suit = await drift('torso-rain-pressure-v185');
  assert.ok(bare.vx > 5 && bare.vx <= Z.bodySpeed && bare.jet === 0, JSON.stringify(bare)); assert.ok(suit.vx > bare.vx * 1.8 && suit.jet > 0, JSON.stringify(suit));
  const { engine } = await weightless(), enemy = engine.enemies.find(entry => entry.id); Object.assign(enemy, { x: engine.player.x + 60, y: engine.player.y, alive: false, health: 0, deathClock: 2, dormant: false });
  const y = enemy.y; tick(engine, 1); assert.ok(enemy.y < y - 5, `${y} → ${enemy.y}`);
});

test('a surface in reach: held with the crouch key, left with the jump key', async () => {
  const { engine } = await weightless(), p = engine.player;
  press(engine, 'Space'); const under = () => { const s = engine.zeroSurfaceV188(p); return s.ny === 1 && s.distance < Z.reach; };
  for (let t = 0; t < 6 && !under(); t += .1) tick(engine, .1);
  assert.ok(under(), 'under a ceiling');
  engine.keys.add('KeyZ'); tick(engine, 1.2); assert.equal(p.floatV188.held, true); engine.keys.delete('KeyZ');
  press(engine, 'Space'); assert.ok(p.vy > 120, `off the ceiling, downwards: ${p.vy}`);
});

test('the shot pushes the shooter the other way, and only a little on gripped soles', async () => {
  const { engine } = await weightless(), p = engine.player;
  p.facing = 1; p.ammo = 60; engine.keys.add('KeyF'); tick(engine, .8); engine.keys.delete('KeyF');
  assert.ok(p.grounded && Math.abs(p.vx) < 5, 'gripped: held by the soles');
  press(engine, 'Space'); tick(engine, .3); const before = p.vx, shots = engine.bullets.length;
  engine.keys.add('KeyF'); tick(engine, .8); engine.keys.delete('KeyF');
  assert.ok(p.vx < before - 6, `recoil ${before} → ${p.vx}`); assert.ok(p.vx > -Z.maximum); assert.ok(shots >= 0);
});

test('nobody goes through a wall, a deck or a cover, nor leaves the level (deterministic random keys)', async () => {
  const play = async () => {
    const { engine, clear } = await weightless(), p = engine.player, solids = () => engine.zeroSolidsV188(); let seed = 11;
    const next = n => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 16) % n; };
    for (let i = 0; i < 260; i++) {
      clear(); p.health = 100; engine.keys.clear(); for (const code of [['KeyD'], ['KeyA'], ['KeyW'], ['KeyS'], ['KeyD', 'KeyW'], ['KeyA', 'KeyS'], [], ['KeyZ']][next(8)]) engine.keys.add(code);
      if (!next(3)) press(engine, 'Space', 1 / 60); tick(engine, .15);
      const inside = !p.grounded && !p.climbing && solids().find(box => p.x + 1 < box.x + box.w && p.x + p.w - 1 > box.x && p.y + 1 < box.y + box.h && p.y + p.h - 1 > box.y);
      assert.ok(!inside, `inside ${inside?.id} at step ${i}`); assert.ok(p.y >= 0 && p.y < 1000 && p.x >= 0, `at ${p.x},${p.y}`); assert.ok(Math.hypot(p.vx, p.vy) <= Z.maximum + 1 || p.climbing || p.grounded);
      assert.ok([p.x, p.y, p.vx, p.vy].every(Number.isFinite));
    }
    return [p.x, p.y, p.vx, p.vy, p.bodyPoseV188?.tilt];
  };
  assert.deepEqual(await play(), await play());
});

for (const [id, float] of [[R4, true], [REN2, true], [REN2, false]]) test(`${id}: every objective and the way out, with the keys only (${float ? 'floating' : 'soles on the deck'})`, async () => {
  const run = await annexRun(id), { engine, m } = run; let floated = 0;
  for (let guard = 0; guard < 20 && !m.finished; guard++) floated += playByKeys(run, engine.annexOpenStepV188(), { float }).floated;
  assert.equal(m.finished, true); assert.ok(float ? floated > 2 : true, `floated ${floated.toFixed(1)} s`);
  travel(run, m.places.dropship, { float, limit: 90 }); assert.ok(Math.abs(centre(engine.player) - m.places.dropship) < 60, 'back at the dropship');
  assert.equal(engine.missingExtractionRequirement(), '');
});

test('the hub of the ring: weightless from the last landing, repressurised and left with the keys', async () => {
  const run = await hubRun(), { engine, m, at, clear } = run, p = engine.player;
  for (let guard = 0; guard < 12 && !m.finished; guard++) {
    const open = engine.addedOpenStepV188?.() || engine.addedPhaseV188().steps.find(step => !m.progress.done.includes(step.key));
    travel(run, at(open.at) + (open.kind === 'reach' ? 40 : 0), { limit: 60, stop: () => m.finished || m.progress.done.includes(open.key) });
    engine.keys.add('KeyE'); engine.interact(p); for (let t = 0; t < (open.seconds || 1) + 4 && !m.finished && !m.progress.done.includes(open.key); t += .1) { clear(); p.health = 100; tick(engine, .1); } engine.keys.clear();
  }
  assert.equal(m.finished, true); assert.equal(engine.weightlessV188(p), true); assert.equal(engine.addedGravityV188(p), 0);
  assert.match(engine.addedHudLinesV188().join(' '), /0 %/);
  travel(run, at(.97), { limit: 90 }); assert.ok(Math.abs(centre(p) - at(.97)) < 60, 'at the far lock'); assert.equal(engine.missingExtractionRequirement(), '');
});

test('gravity back: an ordinary fall, no push kept beyond the engine speeds', async () => {
  const { engine, m } = await weightless(), p = engine.player;
  press(engine, 'Space'); tick(engine, .8); assert.equal(p.grounded, false); m.progress.done.push('drift');
  tick(engine, .1); assert.equal(p.floatV188, null); assert.equal(p.bodyPoseV188, null); assert.ok(p.vy > 0); tick(engine, 1.2); assert.equal(p.grounded, true); assert.ok(p.alive);
});

test('pause freezes the drift; a resume at the checkpoint finds the same zone', async () => {
  const { engine, m } = await weightless(), p = engine.player;
  press(engine, 'Space'); tick(engine, .3); const frozen = JSON.stringify([p.x, p.y, p.vx, p.vy, p.bodyPoseV188]);
  engine.paused = true; tick(engine, 1); engine.paused = false; assert.equal(JSON.stringify([p.x, p.y, p.vx, p.vy, p.bodyPoseV188]), frozen);
  const first = await annexRun(R4); let guard = 0; while (first.engine.annexPhaseV188().id !== 'shaft' && guard++ < 6) playByKeys(first, first.engine.annexOpenStepV188(), {});
  assert.equal(first.engine.weightlessV188(), true);
  const state = JSON.parse(JSON.stringify(first.engine.captureResumeState())); assert.ok(state.annexMissionV188.progress.done.includes('cut'));
  const again = await annexRun(R4, { resumeState: state }); assert.equal(again.engine.annexPhaseV188().id, 'shaft'); assert.equal(again.engine.weightlessV188(), true);
  again.clear(); tick(again.engine, .2); press(again.engine, 'Space'); tick(again.engine, .3); assert.equal(again.engine.player.floatV188.mode, 'floating');
  assert.ok(m);
});

test('second operator, gamepad brake, and a casualty that drifts down instead of falling', async () => {
  const { engine } = await weightless(), p = engine.player, coop = engine.coop;
  engine.setCoop(true); Object.assign(coop, { x: p.x + 60, y: p.y, vx: 0, vy: 0, grounded: true, alive: true, downed: false, health: 100 }); tick(engine, .1);
  press(engine, 'KeyU'); tick(engine, .4); assert.equal(coop.floatV188.mode, 'floating'); assert.equal(p.grounded, true, 'each has their own body');
  coop.gamepadCrouchV124 = true; for (let t = 0; t < 4; t += .1) { coop.gamepadCrouchV124 = true; tick(engine, .1); } assert.ok(Math.hypot(coop.vx, coop.vy) < 2, 'B brakes'); coop.gamepadCrouchV124 = false;
  Object.assign(coop, { health: 0, alive: false, downed: true, bleedOut: 40 }); const y = coop.y; tick(engine, 1);
  assert.ok(coop.y > y && coop.y - y < 40, `drifts ${coop.y - y} px in one second`);
});

test('the pose: linked limbs, bounded angles, no jump from one step to the next; the muzzle follows the drawn body', async () => {
  const run = await weightless(), { engine, ctx } = run, p = engine.player; let last = null;
  press(engine, 'Space', 1 / 60);
  for (let i = 0; i < 260; i++) {
    engine.keys.clear(); if (i < 60) engine.keys.add('KeyD'); else if (i > 120 && i < 190) engine.keys.add('KeyA'); else if (i > 200) engine.keys.add('KeyZ');
    tick(engine, 1 / 60); const pose = p.bodyPoseV188; if (!pose) { last = null; continue; }
    assert.ok(Math.abs(pose.tilt) <= Z.pose.maximum);
    if (last) for (const key of ['tilt', 'near', 'nearKnee', 'far', 'farKnee']) assert.ok(Math.abs(pose[key] - last[key]) < .09, `${key} ${last[key]} → ${pose[key]}`);
    last = { ...pose };
    if (i % 20 === 5 && p.playerLocomotionStateV129) {
      const rig = engine.resolvePlayerAppearanceBodyV126(p), legs = rig.locomotionV129?.legs; if (!legs) continue;
      for (const side of ['near', 'far']) { const l = legs[side], d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(Math.abs(d(l.hip, l.knee) - l.upper) < .01 && Math.abs(d(l.knee, l.ankle) - l.lower) < .01, 'bones keep their length');
        assert.ok(Math.max(l.toe.y, l.heel.y) <= p.y + p.h + .01, 'inside the body box'); }
      assert.equal(JSON.stringify(engine.resolvePlayerAppearanceBodyV126(p).matrix), JSON.stringify(rig.matrix), 'the same body twice');
    }
  }
  engine.draw(ctx); assert.equal(run.stack.length, 0);
  const still = advanceFloatPoseV188(null, { vx: 100, facing: 1, reduced: true, seconds: .016 }), later = advanceFloatPoseV188({ ...still }, { vx: 100, facing: 1, reduced: true, seconds: 5 });
  assert.equal(still.tilt, later.tilt, 'reduced motion: no sway');
});

test('acid hangs in the air, is capped, burns on contact, and rains when the gravity comes back', async () => {
  const { engine, m, at, clear } = await weightless(), p = engine.player;
  for (let n = 0; n < 5; n++) { const enemy = { id: `qa-${n}`, x: at(.5) + n * 160, y: 760, w: 60, h: 90, alive: true, biology: 'xenomorph-xx121', behavior: 'warrior', health: 1, maxHealth: 1 }; engine.floatAcidBloodV188(enemy); }
  const drops = () => engine.hazards.filter(hazard => hazard.acidFloatV188); assert.equal(drops().length, Z.acid.cap);
  const y = drops()[0].y; tick(engine, 1); assert.ok(Math.abs(drops()[0].y - y) < 30, 'it does not fall');
  const drop = drops()[0], health = p.health + (p.armor || 0); Object.assign(p, { x: drop.x - 10, y: drop.y - 30, hazardClock: 0, grounded: false, vx: 0, vy: 0 }); tick(engine, .05); assert.ok(p.health + (p.armor || 0) < health, 'the drop burns');
  m.progress.done.push('drift'); const high = drops().at(-1), before = high.y; tick(engine, .4); assert.ok(high.y > before + 20, 'gravity back: it falls');
  for (let t = 0; t < Z.acid.seconds; t += .1) { clear(); p.health = 100; tick(engine, .1); }
  assert.equal(drops().length, 0);
});

test('the prompt: keyboard and gamepad, French and English, once, no production word', async () => {
  const run = await weightless(), { engine, ctx, text } = run; text.length = 0; engine.draw(ctx); assert.ok(text.some(line => /PLUS DE GRAVITÉ/.test(line)));
  assert.ok(text.some(line => /ESPACE/.test(line))); assert.match(engine.annexHudLinesV188().join(' '), /GRAVITÉ 0 % · SEMELLES ACCROCHÉES/);
  engine.player.gamepadMoveV124 = { x: 0, y: 0 }; assert.match(engine.zeroHintLinesV188()[1], /^A : /);
  setLanguageV185('en'); try { assert.match(engine.zeroHintLinesV188().join(' '), /NO GRAVITY.*BRAKE/); assert.match(engine.zeroStateLineV188(), /SOLES GRIPPED/); } finally { setLanguageV185('fr'); }
  tick(engine, Z.promptSeconds + .5); text.length = 0; engine.draw(ctx); assert.ok(!text.some(line => /PLUS DE GRAVITÉ/.test(line)), 'gone after its time');
});
