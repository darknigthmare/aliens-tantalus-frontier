// V188 spec 021 — the faithful MIRE archives: Hadley's Hope (after Aliens, 1986), then Sevastopol, Renaissance, LV-223, Katanga and the Auriga.
// Fixtures: annexRun / playMission (scripts/annex-play-v188.mjs, real engine, headless canvas), constructed saves.
// Injections: the phase is set through the engine's own restore; the operator's place is written before a strike.
import test from 'node:test';
import assert from 'node:assert/strict';
import { annexRun, playMission } from './annex-play-v188.mjs';
import { CAMPAIGNS, WORLDS } from '../src/content.js';
import { createDefaultSave } from '../src/save.js';
import { WORLD_FAITHFUL_V188 } from '../src/world-faithful-v188.js';
import { WORLD_FAITHFUL_WORKS_V188 } from '../src/world-faithful-works-v188.js';
import { resolveHeldWeaponProfileV125 } from '../src/held-weapon-profiles-v125.js';
import { worldMissionLockV188 } from '../src/world-missions-state-v188.js';
import { classifyMissionV188, applyMireArchiveRewardV188, mireArchivePlanNoticeV188 } from '../src/mission-classes-v188.js';
import { dropshipHandoverPolicyV188 } from '../src/mission-dropship-handover-v188.js';

const id = n => `mire-fidele-acheron-${n}`, CHAPTERS = [1, 2, 3, 4, 5, 6];
const atPhase = (engine, name) => {
  const m = engine.annexMissionV188, phase = m.spec.phases.findIndex(entry => entry.id === name), progress = structuredClone(m.progress);
  assert.ok(phase >= 0, name);
  progress.done = m.spec.phases.slice(0, phase).flatMap(entry => entry.steps.map(step => step.key));
  engine.restoreAnnexPhaseV188({ phase, progress }, { reposition: true });
};

test('six chapters in the order of the film, all in both languages, all of the faithful class', () => {
  assert.deepEqual(WORLD_FAITHFUL_V188.map(spec => spec.id), CHAPTERS.map(id));
  WORLD_FAITHFUL_V188.forEach((spec, i) => {
    assert.equal(spec.after || null, i ? id(i) : null);
    assert.ok(spec.title.fr && spec.title.en && spec.brief.fr && spec.brief.en);
    assert.equal(classifyMissionV188(CAMPAIGNS.find(c => c.id === spec.id), WORLDS).classId, 'mire-faithful');
  });
});

test('played from the console: no orbit needed, each chapter waits for the one before', () => {
  const save = createDefaultSave();
  assert.equal(worldMissionLockV188(save, id(1)), null);
  assert.equal(worldMissionLockV188(save, id(2)).reason, 'previous');
  save.galaxy.completedCampaignIds = [id(1)];
  assert.equal(worldMissionLockV188(save, id(2)), null);
});

test('one reward for the whole archive, paid at the sixth chapter', () => {
  const save = createDefaultSave();
  for (const n of [1, 2, 3, 4, 5]) assert.equal(applyMireArchiveRewardV188(save, { success: true, campaignId: id(n) }), null);
  assert.ok(applyMireArchiveRewardV188(save, { success: true, campaignId: id(6) }));
  assert.equal(applyMireArchiveRewardV188(save, { success: true, campaignId: id(6) }), null);
  assert.match(mireArchivePlanNoticeV188(createDefaultSave(), id(2), 'fr'), /2/);
});

for (const n of CHAPTERS) test(`chapter ${n} plays from arrival to the end`, async () => {
  const run = await annexRun(id(n)); run.option = 0;
  assert.equal(playMission(run).finished, true);
});

test('weapons, squad and uniforms: the marines of the film are there, drawn, and leave when the film takes them', async () => {
  const two = (await annexRun(id(2))).engine;
  assert.equal(two.weaponRuntime.id, 'weapon-194-hicks-ithaca-37-shotgun');
  const { engine: four } = await annexRun(id(4)), first = four.squadActors.length;
  atPhase(four, 'burkedoor');
  assert.ok(first === 0 || !four.squadActors.some(actor => actor.crewId === 'mire-hudson'));
  const five = (await annexRun(id(5))).engine;
  assert.equal(five.weaponRuntime.id, 'weapon-266-ripley-m41a-m240-combination'); assert.equal(five.squadActors.length, 0);
});

test('the loader: strikes the Queen, softens her blows, and she is beaten back, not killed', async () => {
  const run = await annexRun(id(6)), { engine } = run; atPhase(engine, 'duel'); run.place(run.at(.52));
  for (let i = 0; i < 600 && !engine.annexMissionV188.runtime.boss; i++) engine.update(1 / 60);
  const queen = engine.annexMissionV188.runtime.boss; assert.ok(queen); assert.ok(engine.annexLoaderV188());
  // Nothing low stands between them: a crate used to hold her in place for the whole duel.
  const p = engine.annexMissionV188.places;
  for (const o of [...engine.walls, ...engine.covers]) assert.ok(!(o.h <= 60 && o.y + o.h > p.groundAt(o.x + o.w / 2) - 4 && o.x + o.w > p.at(.45) && o.x < p.at(.85)), o.id);
  const from = queen.x; for (let i = 0; i < 480; i++) engine.update(1 / 60);
  assert.ok(Math.abs(queen.x - from) > 60, 'she comes');
  let strikes = 0;
  for (let i = 0; i < 4000 && engine.annexPhaseV188().id === 'duel'; i++) {
    engine.player.health = 100; engine.player.x = queen.x - 120; engine.player.facing = 1;
    if (engine.fire(engine.player)) strikes += 1;
    engine.update(1 / 60);
  }
  assert.notEqual(engine.annexPhaseV188().id, 'duel'); assert.ok(strikes >= 5, `${strikes} strikes`);
  assert.ok(queen.health > 0);
});

test('inside means inside: no weather in the closed chapters, and no dropship once it has crashed', async () => {
  for (const n of [2, 3, 4, 5]) assert.equal((await annexRun(id(n))).engine.annexIndoorsV188(), true, id(n));
  assert.equal((await annexRun(id(1))).engine.annexIndoorsV188(), false);
  const policy = n => dropshipHandoverPolicyV188({ insertionHandoverV188: { mode: 'foot' }, missionLevel: {}, campaign: { id: id(n) } });
  assert.equal(policy(1).insertion, true); assert.equal(policy(3).insertion, false); assert.equal(policy(3).extraction, false); assert.equal(policy(4).extraction, true);
});

// —— The five other works ——
const WORKS = { sevastopol: 6, renaissance: 5, lv223: 5, katanga: 5, auriga: 5 }, of = (work, n) => `mire-fidele-${work}-${n}`;
test('the five other archives: chapters in order, both languages, one reward each, no Tantalus dropship in another age', () => {
  assert.deepEqual(WORLD_FAITHFUL_WORKS_V188.map(spec => spec.id), Object.entries(WORKS).flatMap(([work, count]) => Array.from({ length: count }, (_, i) => of(work, i + 1))));
  const save = createDefaultSave();
  for (const [work, count] of Object.entries(WORKS)) for (let n = 1; n <= count; n++) {
    const spec = WORLD_FAITHFUL_WORKS_V188.find(entry => entry.id === of(work, n));
    assert.equal(spec.after || null, n > 1 ? of(work, n - 1) : null);
    for (const text of [spec.title, spec.summary, spec.brief, spec.returned, ...spec.phases.flatMap(ph => [ph.label, ...ph.steps.map(step => step.message)])]) assert.ok(text.fr && text.en && (text.fr !== text.en || /^[A-Z][\w -]*$/.test(text.fr)), `${spec.id}: ${text.fr}`);
    assert.equal(classifyMissionV188(CAMPAIGNS.find(c => c.id === spec.id), WORLDS).classId, 'mire-faithful');
    const paid = applyMireArchiveRewardV188(save, { success: true, campaignId: spec.id });
    assert.equal(Boolean(paid), n === count, spec.id);
    if (work !== 'katanga') { const policy = dropshipHandoverPolicyV188({ insertionHandoverV188: { mode: 'foot' }, missionLevel: {}, campaign: { id: spec.id } }); assert.deepEqual([policy.insertion, policy.extraction], [false, false]); }
  }
  assert.ok(WORLD_FAITHFUL_WORKS_V188.filter(spec => spec.id.includes('auriga')).every(spec => /hors chronologie/i.test(spec.summary.fr) && /out of chronology/i.test(spec.summary.en)));
});

for (const [work, count] of Object.entries(WORKS)) for (let n = 1; n <= count; n++) test(`${work} ${n} plays from arrival to the end`, async () => {
  const run = await annexRun(of(work, n)); run.option = 0;
  assert.equal(playMission(run).finished, true);
});

test('each character wears the clothes and carries the weapon of the work', async () => {
  for (const [id, costume, weapon] of [['sevastopol-3', 'franchise-amanda-working', 'weapon-196-sevastopol-flamethrower'], ['renaissance-3', 'franchise-rain-jacket', 'weapon-281-rain-jacksons-star-pulse-rifle'],
    ['renaissance-5', 'franchise-rain-pressure', null], ['lv223-1', 'franchise-prometheus-expedition', null], ['auriga-1', 'franchise-ripley8', null]]) {
    const { engine } = await annexRun(`mire-fidele-${id}`); assert.equal(engine.player.costumeId, costume); if (weapon) assert.equal(engine.weaponRuntime.id, weapon);
  }
  const { engine } = await annexRun(of('katanga', 1)); assert.equal(engine.player.costumeId, null);
});

test('every weapon handed out has a picture to be held with', async () => {
  for (const spec of [...WORLD_FAITHFUL_V188, ...WORLD_FAITHFUL_WORKS_V188].filter(entry => entry.env.weapon)) {
    const { engine } = await annexRun(spec.id), profile = resolveHeldWeaponProfileV125(engine.heldWeaponDescriptorV125(engine.player));
    assert.ok(profile?.path, `${spec.id}: ${spec.env.weapon}`); assert.equal(engine.weaponRuntime.id, spec.env.weapon);
  }
});

test('the creature of Sevastopol is not killed: fire makes it give ground, then it comes back', async () => {
  const run = await annexRun(of('sevastopol', 3)), { engine } = run; run.place(run.at(.88)); atPhase(engine, 'eject'); run.place(run.at(.8)); engine.update(1 / 60);
  const hunter = engine.annexMissionV188.runtime.hunter; assert.ok(hunter);
  engine.player.x = hunter.x - 200; engine.player.facing = 1;
  const ammo = engine.player.ammo; for (let i = 0; i < 60 && engine.player.ammo === ammo; i++) { engine.fire(engine.player); engine.update(1 / 60); }
  assert.ok(engine.player.ammo < ammo); const at = hunter.x; for (let i = 0; i < 60; i++) engine.update(1 / 60);
  assert.ok(hunter.x > at + 40, 'it backs away');
  for (let i = 0; i < 240; i++) engine.update(1 / 60);
  assert.ok(hunter.x < at + 200, 'it comes back');
});

test('the flooded galley: the body floats, the air runs out, the surface gives it back', async () => {
  const { engine } = await annexRun('mire-fidele-auriga-3'), p = engine.player, m = engine.annexMissionV188, step = seconds => { for (let i = 0; i < seconds * 30; i++) engine.updateAnnexBreathV188(1 / 30); };
  assert.equal(engine.annexUnderwaterV188(), false, 'dry at the start');
  p.x = m.places.at(.3); p.y = m.places.groundAt(p.x) - p.h;
  assert.equal(engine.annexUnderwaterV188(), true);
  step(20); assert.ok(m.progress.breath > 5 && m.progress.breath < 7);
  assert.ok(engine.annexHudLinesV188().some(line => /^(SOUFFLE|AIR) 6 s$/.test(line)));
  const hurt = []; engine.damagePlayer = (_, amount, info) => hurt.push([amount, info.source]);
  step(8.2); assert.deepEqual(hurt, [[14, 'breath-v188'], [14, 'breath-v188']]);
  p.y -= 260; assert.equal(engine.annexUnderwaterV188(), false, 'head above the surface');
  step(3); assert.equal(m.progress.breath, 26);
});
