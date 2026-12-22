// V188 spec 022 — live capture in an annex mission: wear the animal down, spare it, take it on the pole (production engine).
import test from 'node:test';
import assert from 'node:assert/strict';
import { annexRun, playStep } from './annex-play-v188.mjs';
import { tick } from './engine-host-v188.mjs';
import { ANNEX_RULES_V188 as R } from '../src/annex-missions-v188.js';

async function reachSpecimen() {
  const run = await annexRun('builders-l-capture'); playStep(run); playStep(run);
  const { engine } = run; assert.equal(engine.annexOpenStepV188().live, true);
  const wait = () => { for (let i = 0; i < 200 && !(engine.annexSpecimenV188() && !(engine.annexSpecimenV188().annexGraceV188 > 0)); i++) { run.place(run.at(.56) - 420); tick(engine, .1, 30); } return engine.annexSpecimenV188(); };
  const beside = body => { run.place(body.x + body.w / 2 - 60); body.vx = 0; };
  return { ...run, wait, beside };
}

test('a healthy animal cannot be caged; a spent one is, with the pole held three seconds, alive', async () => {
  const { engine, m, wait, beside, key } = await reachSpecimen(), events = [], body = wait(); engine.onEvent = event => events.push(event.type);
  assert.ok(body, 'the bait works'); beside(body); assert.equal(engine.annexSpecimenV188(engine.player), null, 'too strong for the pole');
  assert.ok(engine.annexHudLinesV188().some(line => /AFFAIBLIR SANS TUER/.test(line)));
  // The squad cannot kill it, whatever it fires.
  for (let i = 0; i < 40; i++) engine.applyEnemyDamage(body, 500, { owner: { id: 'teammate' } });
  assert.equal(body.alive, true); assert.ok(body.health >= body.maxHealth * R.capture.spare - 1); assert.equal(body.annexV188.weak, true);
  assert.ok(engine.annexHudLinesV188().some(line => /À BOUT/.test(line)));
  beside(body); const target = engine.selectInteractionTargetV188(engine.player); assert.match(target.prompt, /PERCHE/);
  key(true); assert.equal(engine.interact(engine.player), true);
  for (let i = 0; i < 60 && !m.progress.done.includes('specimen'); i++) { engine.enemies = engine.enemies.filter(enemy => enemy === body); beside(body); tick(engine, .1, 30); }
  key(false); assert.ok(m.progress.done.includes('specimen')); assert.ok(events.includes('annex-specimen-captured-v188'));
  assert.ok(m.statues.some(statue => statue.caged), 'the cage stays in the scene');
});

test('killed by the marine, it does not count: another one comes', async () => {
  const { engine, m, wait } = await reachSpecimen(), first = wait();
  engine.applyEnemyDamage(first, 99999, { owner: engine.player }); assert.equal(first.alive, false);
  tick(engine, .2, 30); assert.equal(m.progress.done.includes('specimen'), false);
  const second = wait(); assert.ok(second && second !== first);
});
