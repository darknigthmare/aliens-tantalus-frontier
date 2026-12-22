// V188 spec 022 — the sliding walls of MIRE-9 (bible §18): they shut on a cycle, stop for whoever stands under them, and stay open once jammed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { annexRun, playStep } from './annex-play-v188.mjs';
import { ANNEX_RULES_V188 as R } from '../src/annex-missions-v188.js';

const cycle = R.walls.open + R.walls.shut;
const steps = (engine, seconds, each) => { for (let i = 0; i < seconds * 20; i++) { engine.updateAnnexWallsV188(.05); each?.(); } };

test('a wall shuts, blocks, opens again; it never closes on anyone; jammed, it stays open', async () => {
  const run = await annexRun('bench-1-2-murs'), { engine, m } = run;
  run.place(run.at(.1)); engine.enemies = []; engine.updateAnnexWallsV188(.01);
  const [first, second] = m.walls; assert.equal(m.walls.length, 3);
  let solid = 0, open = 0; steps(engine, cycle * 2, () => { engine.walls.includes(first.body) ? solid++ : open++; });
  assert.ok(solid > 40 && open > solid, `${solid} / ${open}`);
  assert.ok(first.body.h > 150 && Math.abs(first.body.y + first.body.h - first.ground) < 1, 'from the floor up, too high to jump');
  // Under the wall: it waits.
  while (second.shut > 0) engine.updateAnnexWallsV188(.05);
  run.place(second.x); steps(engine, cycle * 2, () => assert.equal(engine.walls.includes(second.body), false));
  // The colonists being led are never cut off.
  run.place(run.at(.1)); m.progress.followers = [{ id: 'a', step: 'people', x: second.x + 60, state: 'follow' }];
  steps(engine, cycle * 2, () => assert.equal(second.shut, 0)); m.progress.followers = [];
  playStep(run); assert.ok(m.progress.done.includes('gate')); engine.enemies = []; run.place(run.at(.1));
  steps(engine, 2); steps(engine, cycle * 2, () => assert.equal(engine.walls.includes(first.body), false));
});

test('only the missions that speak of moving walls have them, and they can be finished', async () => {
  const run = await annexRun('bench-1-5-ouvrir'); run.engine.updateAnnexWallsV188(.01); assert.equal(run.m.walls.length, 3);
  playStep(run); playStep(run); steps(run.engine, cycle * 2); assert.ok(run.m.walls.every(wall => wall.jammed && wall.shut === 0));
  const other = await annexRun('bench-1-1-calme'); other.engine.updateAnnexWallsV188(.1); assert.equal(other.m.walls, undefined);
});
