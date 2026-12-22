// V188 spec 016 — shared player of the annex missions for Node tests: walks a mission from arrival to extraction in the
// production engine. Injections declared: positions of the marine, contacts removed (`clear`), health refilled.
import assert from 'node:assert/strict';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS, ENEMIES } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { ANNEX_RULES_V188 } from '../src/annex-missions-v188.js';

const centre = actor => actor.x + actor.w / 2;
const world = id => WORLDS.find(entry => entry.id === id);
export async function annexRun(id, extra = {}) {
  const campaign = CAMPAIGNS.find(entry => entry.id === id), options = { world: world(campaign.worldId), enemyCatalog: ENEMIES, ...extra };
  options.missionLevel = buildMissionLevelV52({ campaign, world: options.world, templateId: campaign.templateId, levelSeeds: LEVEL_SEEDS });
  const h = await fixture({ campaign, seed: 7, options }), { engine } = h, m = engine.annexMissionV188;
  assert.ok(m, `${id}: the annex layer took the mission`);
  const place = x => Object.assign(engine.player, { x: x - engine.player.w / 2, y: m.places.groundAt(x) - engine.player.h, vx: 0, vy: 0, grounded: true, onLadder: false, depthZ: 0, health: 100, armor: 100 });
  const clear = () => { engine.enemies = engine.enemies.filter(enemy => enemy.annexV188?.tag === 'boss'); for (const enemy of engine.enemies) { enemy.alive = false; enemy.health = 0; } };
  const key = down => engine.setHeldGameplayKeyV77('KeyE', down);
  return { ...h, m, place, clear, key, at: fraction => m.places.at(fraction) };
}
/** Plays the open step; returns what it was. */
export function playStep(run) {
  const { engine, m, place, clear, key, at } = run, step = engine.annexOpenStepV188(), phase = m.phase, done = () => m.phase !== phase || m.progress.done.includes(step.key) || m.finished;
  const until = (condition, seconds, each) => { for (let t = 0; t < seconds && !condition(); t += .1) { each?.(); tick(engine, .1, 30); } };
  const press = (prefix, seconds = .1) => {
    const choice = engine.selectInteractionTargetV188(engine.player);
    assert.equal(choice?.kind, 'annex-mission-v188', `${m.id}/${step.key}: the step is reachable by the ordinary interaction (got ${choice?.kind})`);
    if (prefix) assert.ok(choice.key.startsWith(prefix), `${m.id}/${step.key}: ${choice.key}`);
    assert.ok(engine.getInteractionPrompt(engine.player).length > 3); key(true); assert.equal(engine.interact(engine.player), true); until(done, seconds); key(false);
  };
  clear(); const prefer = () => { engine.player.health = 100; engine.player.armor = 100; };
  if (step.kind === 'look') { place(at(step.at)); tick(engine, .05); if (!done()) press(step.key); }
  else if (step.kind === 'hold') { place(at(step.at)); tick(engine, .05); clear(); press(step.key, step.seconds + 1); if (!done()) { clear(); place(at(step.at)); press(step.key, step.seconds + 1); } }
  else if (step.kind === 'choice') { const option = step.options[run.option % step.options.length]; place(at(option.at)); tick(engine, .05); press(step.key); assert.equal(m.progress.values[step.key], option.value); }
  else if (step.kind === 'reach') { place(at(step.at) + (step.back ? -8 : 8)); until(done, 1); }
  else if (step.kind === 'escort') { const goal = step.to <= 0 ? m.places.dropship : at(step.to); until(done, 90, () => { clear(); prefer(); const mine = m.progress.followers.filter(f => f.step === step.key && f.state === 'follow'); if (!mine.length) return; const x = mine.reduce((sum, f) => sum + f.x, 0) / mine.length, dir = Math.sign(goal - x) || 1; place(Math.abs(goal - x) < 420 ? goal : x + dir * 240); }); }
  else if (step.kind === 'defend') until(done, step.seconds + 8, () => { place(at(step.at)); clear(); });
  else if (step.kind === 'clear') until(done, 90, () => { place(at(step.at) - 60); if (!step.stopOnly) { clear(); return; } prefer(); for (const enemy of engine.enemies) if (enemy.alive && enemy.annexV188?.tag === step.key && !(enemy.annexGraceV188 > 0)) { m.runtime.waves[step.key].stopped = (m.runtime.waves[step.key].stopped || 0) + 1; enemy.alive = false; } engine.enemies = engine.enemies.filter(enemy => enemy.alive); });
  else if (step.kind === 'boss') until(done, 20, () => { place(at(step.at) - 60); if (m.runtime.boss) clear(); });
  else if (step.kind === 'triage') for (const person of m.progress.queue) {
    clear(); place(person.x); tick(engine, .05); press(`test:${person.id}`, ANNEX_RULES_V188.triage.seconds + .6); assert.equal(person.state, 'tested', `${m.id}: ${person.id} tested`);
    const isolate = person.result !== 'clear'; place(person.x + (isolate ? 1 : -1) * ANNEX_RULES_V188.triage.decisionOffset); tick(engine, .05); press(`${isolate ? 'isolate' : 'board'}:${person.id}`);
  }
  until(done, 1);
  assert.ok(done(), `${m.id}: phase ${m.spec.phases[phase].id}, step ${step.key} (${step.kind}) completes`);
  return step;
}
export function playMission(run) {
  const { engine, m, place, clear, draws } = run;
  for (let guard = 0; guard < 60 && !m.finished; guard++) { playStep(run); assert.equal(engine.mission.state, 'active', `${m.id}: still running after a step`); }
  assert.equal(m.finished, true, `${m.id}: every phase was played`);
  engine.draw(run.ctx); assert.equal(run.stack.length, 0, `${m.id}: the canvas state is balanced`); assert.ok(draws.length > 0);
  clear(); place(m.places.dropship); tick(engine, .3);
  assert.equal(engine.missingExtractionRequirement(), '', `${m.id}: nothing withholds the extraction`);
  return engine.annexMissionResultV188();
}
