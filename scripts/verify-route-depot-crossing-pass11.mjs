// Production engine and physical level. Seed 7. The locked keyboard run walks from spawn. Other runs inject
// the four preliminary
// inspection positions, the start at the ladder and failures are injected.
// From the first ladder onward movement, climbing and all timers run normally.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { setLanguageV185 } from '../src/i18n-v185.js';

async function road(t, resumeState, walkIn = false) {
  const campaign = CAMPAIGNS.find(c => c.id === 'story-route-depot');
  const world = WORLDS.find(w => w.id === campaign.worldId);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: {}, resumeState } });
  const { engine: e } = run, p = e.player, m = e.addedMissionV188, d = e.routeDepotRoadV188.ditch;
  t.after(() => e.stop());
  const phase = () => e.addedPhaseV188().id, x = () => p.x + p.w / 2, feet = () => p.y + p.h;
  const place = cx => Object.assign(p, { x: cx - p.w / 2, y: d.floorY - p.h, grounded: true, vx: 0, vy: 0, depthZ: 0 });
  const key = (code, down, touch = false) => e.setHeldGameplayKeyV77(code, down, touch ? 'touch-' + code : 'keyboard');
  function press(code, until, seconds = 12, touch = false) {
    key(code, true, touch);
    if (!touch && code === 'KeyE') e.dispatchActionKeyV188(code);
    for (let i = 0; i < seconds * 60 && !until(); i++) tick(e, 1 / 60);
    key(code, false, touch);
    assert.ok(until(), [code, phase(), x(), feet(), p.climbing, p.grounded, m.runtime.crossingPass11].join(' / '));
    tick(e, .15);
  }
  const tap = (code, touch = false) => { key(code, true, touch); key(code, false, touch); };
  const followRoad = (target, touch = false) => {
    press(touch ? 'KeyD' : 'ArrowRight', () => {
      if (p.grounded && e.covers.some(c => Math.abs(c.x - x() - p.w / 2) < 4)) tap('Space', touch);
      return x() >= target - 12;
    }, 12, touch);
  };
  const enter = (touch = false) => press(touch ? 'KeyS' : 'ArrowDown', () => p.grounded && feet() === d.bottom, 4, touch);
  const walk = (touch = false) => press(touch ? 'KeyD' : 'ArrowRight', () => x() >= d.exitX - 8, 12, touch);
  const leave = (touch = false) => press(touch ? 'KeyW' : 'ArrowUp', () => phase() === 'grille', 4, touch);
  if (!resumeState) {
    for (const fraction of [.12, .24, .38, .46]) {
      if (walkIn) followRoad(m.places.at(fraction));
      else place(m.places.at(fraction));
      assert.equal(e.interact(p), true); tick(e, .2);
    }
    if (walkIn) followRoad(d.entryX); else place(d.entryX);
  } else assert.equal(e.lastResumeResult?.applied, true);
  assert.equal(phase(), 'patrol');
  return { ...run, e, p, m, d, x, feet, phase, key, press, tap, enter, walk, leave, place, followRoad };
}

function assertClear({ e, m, phase, events }) {
  assert.equal(phase(), 'grille');
  assert.equal(m.progress.values.approach, 'drain');
  assert.equal(m.runtime.patrol, undefined);
  assert.equal(e.enemies.filter(enemy => enemy.addedMissionV188?.tag === 'patrol').length, 0);
  assert.equal(events.filter(ev => ev.type === 'added-mission-step-v188' && ev.step === 'approach').length, 1);
  assert.equal('crossingPass11' in e.captureResumeState().addedMissionV188, false);
}

test('PASS11 · free choice still supports both the 3 s shortcut and the full quiet walk', async t => {
  const first = await road(t);
  first.key('KeyE', true); first.e.dispatchActionKeyV188('KeyE'); tick(first.e, 2.9);
  assert.equal(first.phase(), 'patrol');
  tick(first.e, .2); first.key('KeyE', false);
  assertClear(first);
  const second = await road(t);
  second.key('KeyE', true); second.e.dispatchActionKeyV188('KeyE'); tick(second.e, 1);
  second.enter(); second.key('KeyE', false);
  assert.equal(second.m.progress.holdProgress.approach, undefined);
  second.walk(); second.leave();
  assertClear(second);
});

test('PASS11 · keyboard lock rejects shortcut, stale progress, repeats and the road, then ends at the far ladder', async t => {
  const run = await road(t, null, true), { key, tap, e, m, d, x, phase, events } = run;
  key('KeyE', true); e.dispatchActionKeyV188('KeyE'); tick(e, 1);
  assert.ok(m.progress.holdProgress.approach > .3);
  key('ArrowUp', true); key('ArrowUp', true); tap('KeyW', true); key('ArrowUp', false);
  assert.equal(m.runtime.crossingPass11, 'road');
  assert.equal(m.progress.holdProgress.approach, undefined);
  assert.equal(e.addedCandidatesV188(e.player).length, 0);
  e.interact(); tick(e, 3.2); key('KeyE', false);
  key('ArrowRight', true); tap('Space'); tick(e, 2); key('ArrowRight', false);
  assert.ok(Math.abs(x() - d.entryX) < 46);
  assert.equal(m.runtime.patrol, undefined); assert.equal(phase(), 'patrol');
  run.enter(); run.walk(); run.leave(); assertClear(run);
  assert.equal(events.filter(ev => ev.type === 'objective-action' && /Fossé/.test(ev.action)).length, 3);
  run.followRoad(m.places.at(.9));
  run.press('KeyE', () => m.finished, 5);
  assert.equal(e.addedMissionResultV188().record.approach, 'drain');
});

test('PASS11 · the first ascent is a retreat, a fresh tap restores choices, touch E starts on contact', async t => {
  const run = await road(t), { tap, key, m, e, d, phase, feet, p } = run;
  tap('KeyW', true); run.enter(true);
  key('KeyW', true, true); tick(e, 1.6); key('KeyW', true, true); key('KeyW', false, true);
  assert.equal(m.runtime.crossingPass11, 'road');
  assert.equal(feet(), d.floorY); assert.equal(phase(), 'patrol');
  tap('KeyW', true); assert.equal('crossingPass11' in e.captureResumeState().addedMissionV188, false);
  key('KeyE', true, true); tick(e, 1); key('KeyE', false, true); e.interact(p);
  const partial = m.progress.holdProgress.approach;
  assert.ok(partial > .3 && partial < .34);
  tick(e, .6); assert.equal(m.progress.holdProgress.approach, partial);
  run.press('KeyE', () => phase() === 'grille', 2.2, true); assertClear(run);
  run.followRoad(m.places.at(.9), true);
  run.press('KeyE', () => m.finished, 4.2, true);
});

test('PASS11 · fresh engine and failed mission retries resume on safe landings, including mid-climb snapshots', async t => {
  let run = await road(t);
  run.tap('KeyW', true);
  for (const marker of ['road', 'entry', 'exit']) {
    if (marker === 'entry') run.enter(true);
    if (marker === 'exit') run.walk(true);
    const code = marker === 'road' ? 'KeyS' : 'KeyW';
    run.key(code, true, true); tick(run.e, .3); run.key(code, false, true);
    assert.ok(run.p.climbing);
    const snapshot = JSON.parse(JSON.stringify(run.e.captureResumeState()));
    assert.equal(snapshot.addedMissionV188.crossingPass11, marker);
    assert.equal(snapshot.addedMissionV188.schema, 188);
    assert.equal(snapshot.addedMissionV188.checkpoint, 'story-route-depot-patrol');
    const verify = () => {
      assert.equal(run.x(), marker === 'exit' ? run.d.exitX : run.d.entryX);
      assert.equal(run.feet(), marker === 'road' ? run.d.floorY : run.d.bottom);
      assert.equal(run.p.climbing, false); assert.equal(run.p.grounded, true);
      assert.equal(run.p.ladderId, null); assert.equal(run.p.vy, 0);
      assert.equal(run.m.runtime.crossingPass11, marker);
    };
    run.e.mission.state = 'failed'; assert.ok(run.e.restartFromCheckpoint()); verify();
    run = await road(t, snapshot); verify();
  }
  run.leave(true); assertClear(run);
});

test('PASS11 · legacy saves, corrupt markers and foreign checkpoints stay on the phase road', async t => {
  const run = await road(t); run.enter();
  const saved = run.e.captureResumeState();
  for (const extra of [{}, { crossingPass11: 'unknown' }, { crossingPass11: ['exit'] }, { crossingPass11: 'exit', checkpoint: 'elsewhere' }]) {
    const resumed = await road(t, { ...saved, addedMissionV188: { ...saved.addedMissionV188, ...extra } });
    assert.equal(resumed.m.runtime.crossingPass11, undefined);
    assert.equal(resumed.feet(), resumed.d.floorY);
  }
});

test('PASS11 · no lock while paused, aiming, away from the mouth, downed, or with a patrol already active', async t => {
  const { e, p, m, tap, key, place } = await road(t);
  e.paused = true; tap('KeyW', true); e.paused = false;
  key('ShiftLeft', true); tap('ArrowUp'); key('ShiftLeft', false);
  p.downed = true; tap('KeyW', true); p.downed = false;
  place(m.places.at(.52)); tap('ArrowUp');
  assert.equal(m.runtime.crossingPass11, undefined);
  place(m.places.at(.63)); tick(e, .2);
  assert.equal(e.enemies.filter(enemy => enemy.addedMissionV188?.tag === 'patrol').length, 3);
  place(m.places.at(.56)); tap('ArrowUp');
  assert.equal(m.runtime.crossingPass11, undefined);
  assert.equal(e.addedCandidatesV188(p).length, 0);
});

test('PASS11 · French and English HUD reflects the active choice without changing a capture', async t => {
  const { e, ctx, text, stack, tap } = await road(t);
  t.after(() => setLanguageV185('fr', { persist: false, document: null }));
  for (const [language, shortcut, lock, active, unlock] of [
    ['fr', 'RACCOURCI', 'Imposer', 'Traverser le fossé à pied', 'Rétablir'],
    ['en', 'SHORTCUT', 'Require', 'Cross the ditch on foot', 'Restore']
  ]) {
    setLanguageV185(language, { persist: false, document: null });
    const check = (expected) => {
      text.length = 0; const snapshot = e.captureResumeState(); e.drawHud(ctx);
      assert.deepEqual(e.captureResumeState(), snapshot);
      assert.equal(stack.length, 0);
      for (const token of expected) assert.ok(text.some(line => line.includes(token)), token);
    };
    check([shortcut, lock]); tap('ArrowUp'); check([unlock]);
    assert.equal(e.phaseLabel(), active.toUpperCase());
    assert.equal(e.objectivePanelContentV188(language).steps[2].label, active);
    tap('ArrowUp');
  }
});

test('PASS11 · a jump from the far ladder still needs a landing on the road', async t => {
  const run = await road(t);
  run.tap('ArrowUp'); run.enter(); run.walk();
  run.key('ArrowUp', true); tick(run.e, .8); run.key('ArrowUp', false);
  assert.ok(run.p.climbing);
  run.key('ArrowRight', true); run.tap('Space'); tick(run.e, .22);
  assert.equal(run.phase(), 'patrol');
  tick(run.e, .6); run.key('ArrowRight', false);
  assert.equal(run.feet(), run.d.floorY);
  assert.ok(run.x() > run.d.exitX + 46);
  assertClear(run);
});
