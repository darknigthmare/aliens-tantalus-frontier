// V188 — owner decisions of 2026-12-06 (review D: Xeno Trials standalone, DLC voice and English, the depot ditch).
//  1. XT-250-a — Xeno Trials stays in the main game and gets its standalone edition (page, own save key, build, CI
//     build/test only);   2. Q-IF-4-c — « La route du dépôt » gets a playable trench below the road: one entry, one
//     exit, its own shelters, out of sight of the road; logical access, physical passage, round trip and resume;
//  3. RM-7-c — the Hors des ombres title offers a direct way back to the Tantalus;   4. RM-5-b-2 / RM-7-b — the
//     expeditions speak in the universe's voice and follow the game's English setting (voice layer);   5. the dev
//     launcher carries the game language into its isolated session.
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs) on the mission's own level (LEVEL_SEEDS,
// seed 7). Declared injections: the player placed on the road next to a step (as in verify-review-decisions-c), health
// kept full during the walks, a resume capture fed back to a fresh engine. Movement through the trench uses the real
// movement and climb keys (ArrowDown / ArrowUp, ArrowLeft / ArrowRight). Values marked [PROPOSÉ] in the sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { ROUTE_DEPOT_DITCH_SLOTS_V188, ROUTE_DEPOT_DITCH_RULES_V188, routeDepotRoadLayoutV188, drawRouteDepotDitchV188,
  inRouteDepotDitchV188 } from '../src/route-depot-exterior-v188.js';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const centre = actor => actor.x + actor.w / 2;
const feet = actor => actor.y + actor.h;

// ---------------------------------------------------------------- Q-IF-4-c the depot ditch
async function road(extra = {}) {
  const campaign = CAMPAIGNS.find(entry => entry.id === 'story-route-depot'), world = WORLDS.find(entry => entry.id === campaign.worldId);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: {}, ...extra } });
  const engine = run.engine, p = engine.addedMissionV188.places;
  const place = x => Object.assign(engine.player, { x: x - engine.player.w / 2, y: p.floorY - engine.player.h, vx: 0, vy: 0, grounded: true, depthZ: 0, facing: 1 });
  const use = fraction => { place(p.at(fraction)); const ok = engine.interact(engine.player); tick(engine, .2); return ok; };
  const phase = () => engine.addedPhaseV188()?.id;
  /** Holds the given keys until `until()` or the time runs out; health kept full (declared injection). */
  const press = (codes, until, seconds = 30) => {
    for (const code of codes) engine.keys.add(code);
    let s = 0;
    for (; s < seconds && !until(); s += 1 / 30) { engine.player.health = engine.player.maxHealth || 100; tick(engine, 1 / 30); }
    for (const code of codes) engine.keys.delete(code);
    tick(engine, .2); return s;
  };
  return { ...run, engine, p, place, use, phase, press };
}

test('Q-IF-4-c: the trench layout — named slots, deeper than a jump and a body, one way in, one way out [PROPOSÉ]', () => {
  assert.deepEqual(ROUTE_DEPOT_DITCH_SLOTS_V188, ['route-depot-ditch', 'route-depot-ditch-ladder', 'route-depot-ditch-shelter']);
  const layout = routeDepotRoadLayoutV188({ floorY: 636, x0: 55, x1: 5045 }), ditch = layout.ditch;
  assert.ok(ditch.bottom - ditch.floorY > 116 + 20, 'no jumping out of it');
  assert.ok(ditch.bottom - ditch.floorY - 92 > 40, 'a standing body passes under the road wrecks');
  assert.deepEqual(ditch.ladders.map(ladder => ladder.role), ['in', 'out']);
  assert.equal(ditch.ladders[0].x, layout.culverts[0].x + ROUTE_DEPOT_DITCH_RULES_V188.mouthOffset, 'the way in is the first culvert mouth');
  assert.equal(ditch.ladders[1].x, layout.culverts[1].x - ROUTE_DEPOT_DITCH_RULES_V188.mouthOffset, 'the way out is the second');
  const under = layout.wrecks.filter(wreck => wreck.x > ditch.x && wreck.x + wreck.w < ditch.x + ditch.w);
  assert.deepEqual(under.map(wreck => wreck.id), ['route-depot-wreck-4'], 'the trench passes under one road wreck');
  assert.equal(ditch.shelters.length, 2);
  for (const shelter of ditch.shelters) assert.ok(shelter.y + shelter.h === ditch.bottom && shelter.h >= 28, `${shelter.id} stands in the trench`);
  const calls = [], ctx = new Proxy({ save() {}, restore() {} }, { get: (object, name) => name in object ? object[name] : (...args) => calls.push(name) });
  assert.equal(drawRouteDepotDitchV188(ctx, ditch, { time: 3 }), true);
  assert.ok(calls.length > 20);
  // This suite is admitted by exact path in the source tree, and stays out of the built distribution.
  assert.equal(isPublicDistributionPathV86('scripts/verify-review-decisions-d-20261206-v188.mjs'), true);
  assert.equal(isPublicDistributionPathV86('scripts/verify-review-decisions-d-20261206-v188.mjs', { built: true }), false);
});

test('Q-IF-4-c: physical passage — down the first mouth, along the trench under a wreck, up the second; the silent way', async () => {
  const run = await road(), { engine, p, use, phase, press, place } = run, ditch = engine.routeDepotRoadV188.ditch;
  // The template lists stay those of the road (the trench is the road's own terrain).
  assert.equal(engine.platforms.length, 1); assert.equal(engine.ladders.length, 0);
  use(.12); use(.24); use(.38); use(.46); assert.equal(phase(), 'patrol');
  place(ditch.entryX);
  press(['ArrowDown'], () => engine.player.grounded && feet(engine.player) >= ditch.bottom - 1, 6);
  assert.equal(Math.round(feet(engine.player)), ditch.bottom, 'down in the trench');
  assert.equal(inRouteDepotDitchV188(ditch, engine.player), true);
  // A jump does not take the player out: the trench is deeper than a jump.
  engine.setHeldGameplayKeyV77('Space', true); tick(engine, 1 / 30); engine.setHeldGameplayKeyV77('Space', false); tick(engine, 1);
  assert.equal(Math.round(feet(engine.player)), ditch.bottom, 'landed back in the trench');
  // Along the trench, under the fourth wreck, past the patrol's line: no patrol is drawn.
  press(['ArrowRight'], () => centre(engine.player) >= ditch.exitX - 4, 20);
  assert.ok(Math.abs(centre(engine.player) - ditch.exitX) < 30, `at the far mouth (${Math.round(centre(engine.player))})`);
  assert.equal(engine.addedMissionV188.runtime.patrol, undefined, 'the patrol is not drawn from the trench');
  assert.equal(engine.enemies.filter(enemy => enemy.alive && enemy.addedMissionV188?.tag === 'patrol').length, 0);
  // The far bank closes it: walking on does not leave the trench.
  press(['ArrowRight'], () => false, 1.5);
  assert.ok(engine.player.x + engine.player.w <= ditch.x + ditch.w + 1 && inRouteDepotDitchV188(ditch, engine.player), 'stopped by the bank');
  press(['ArrowLeft'], () => Math.abs(centre(engine.player) - ditch.exitX) < 10, 3);
  press(['ArrowUp'], () => phase() === 'grille', 6);
  assert.equal(phase(), 'grille', 'climbing out at the second mouth completes the approach');
  assert.equal(Math.round(feet(engine.player)), p.floorY, 'back on the road');
  assert.equal(engine.addedMissionV188.progress.values.approach, 'drain');
  engine.stop?.();
});

test('Q-IF-4-c: hiding and the round trip — out of sight from the road, back up the same mouth, resume on the road', async () => {
  const run = await road(), { engine, p, use, phase, press, place } = run, ditch = engine.routeDepotRoadV188.ditch;
  use(.12); use(.24); use(.38); use(.46);
  place(ditch.entryX);
  press(['ArrowDown'], () => engine.player.grounded && feet(engine.player) >= ditch.bottom - 1, 6);
  // Hidden: an enemy on the road does not perceive a body in the trench; the shelter gives cover in it.
  const enemy = { x: ditch.entryX + 40, y: p.floorY - 60, w: 40, h: 60, alive: true };
  assert.equal(engine.enemyTargetPerceivedV130(enemy, engine.player), false);
  const shelter = ditch.shelters[0];
  press([shelter.x > engine.player.x ? 'ArrowRight' : 'ArrowLeft'], () => Math.abs(centre(engine.player) - (shelter.x + shelter.w / 2)) < 20, 10);
  assert.equal(engine.findCover(engine.player)?.id, shelter.id, 'the trench has its own cover');
  // Resume while in the trench: the capture brings the player back on the road at the phase checkpoint.
  const capture = engine.captureResumeState();
  // Round trip: back to the first mouth and up it, onto the road, the step still open.
  press(['ArrowLeft'], () => Math.abs(centre(engine.player) - ditch.entryX) < 10, 10);
  press(['ArrowUp'], () => !engine.player.climbing && Math.round(feet(engine.player)) === p.floorY, 6);
  assert.equal(Math.round(feet(engine.player)), p.floorY, 'back on the road at the way in');
  assert.equal(phase(), 'patrol', 'turning back does not complete the approach');
  engine.stop?.();
  const resumed = await road({ resumeState: capture });
  assert.equal(resumed.engine.lastResumeResult?.applied, true);
  assert.equal(resumed.phase(), 'patrol');
  assert.equal(Math.round(feet(resumed.engine.player)), p.floorY, 'resumed on the road');
  assert.equal(inRouteDepotDitchV188(resumed.engine.routeDepotRoadV188.ditch, resumed.engine.player), false);
  resumed.engine.stop?.();
});
