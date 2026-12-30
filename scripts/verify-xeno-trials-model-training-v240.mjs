import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsAlternateSignatureV208 } from '../src/xeno-trials-signature-kit-v208.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V235, getXenoTrialsAdvancedTrainingConfigV235,
  createXenoTrialsAdvancedTrainingObserverV235 } from '../src/xeno-trials-advanced-training-v235.js';
import { getXenoTrialsModelCurriculumV240 as curriculum, getXenoTrialsModelTrainingCatalogV240 as catalog,
  getXenoTrialsModelTrainingSelectionV240 as selection, getXenoTrialsModelTrainingConfigV240 as config,
  createXenoTrialsModelTrainingObserverV240 as observer, getXenoTrialsAdvancedTrainingConfigV240,
  createXenoTrialsAdvancedTrainingObserverV240, normalizeXenoTrialsModelTrainingMarksV240 as normalize,
  getModelTrainingMarkerV240 as marker, validCompletionV240 as validCompletion } from '../src/xeno-trials-model-training-v240.js';
import { renderXenoTrialsAdvancedTrainingBoardV240 as board,
  readXenoTrialsAdvancedTrainingSelectionV240 as read } from '../src/xeno-trials-model-training-ui-v240.js';

const DT = 1 / 120;
// Legitimate initial fixture: the selected fighter is already owned. Every
// course starts at createMatch's unmodified native spawns with ordinary HP,
// stamina and zero meter. All subsequent changes come from public controls.
function launch(id = 'warrior', supplied = {}, options = {}) {
  const profile = { unlocked: [id] }, settings = config(profile, supplied); assert.ok(settings);
  const match = createXenoTrialsMatchV96(settings), teacher = observer(match, options); assert.ok(teacher);
  const player = match.fighters[0], opponent = match.fighters[1], course = curriculum(id);
  const initial = structuredClone(match), receipts = [], stages = [];
  function step(input = {}, other, activeTick = true, dt = DT) {
    const beforeTeacher = JSON.stringify(match), taught = teacher.opponentInput(input);
    assert.equal(JSON.stringify(match), beforeTeacher, 'dummy emits ordinary controls without mutating native state');
    const beforeTick = match.tick;
    stepXenoTrialsMatchV96(match, dt, input, other ?? taught ?? {});
    const beforeObserve = JSON.stringify(match);
    teacher.observe(input, activeTick && match.tick > beforeTick);
    assert.equal(JSON.stringify(match), beforeObserve, 'observer never writes HP, positions, stamina, meter, events or outcome');
    for (const row of match.events) if (!receipts.some(old => old.id === row.id)) receipts.push(structuredClone(row));
    stages.push({ tick: match.tick, index: teacher.view().index, meter: player.superMeterV148 || 0 });
  }
  function control() {
    const view = teacher.view(), exercise = course.exercises[view.index];
    if (!exercise || view.releaseRequired) return {};
    if (exercise.observerId) {
      if (view.defenseIndex === 1) return { light: true };
      const spec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
      return { parry: opponent.attack?.kind === 'heavy' && opponent.attack.age >= spec.startup - .04 };
    }
    if (!exercise.kind) return {};
    return getXenoTrialsBodyGapV105(player, opponent, player.facing) > 5
      ? opponent.x > player.x ? { right: true } : { left: true }
      : { [exercise.input]: !player.attack };
  }
  function until(predicate, inputs = control, budget = 4000) {
    while (!predicate() && budget-- > 0 && !match.result) step(inputs());
    assert.ok(predicate(), `${id}: ${JSON.stringify(teacher.view())}`);
  }
  return { profile, match, teacher, player, opponent, course, initial, receipts, stages, step, control, until };
}

test('224-model projection chooses exact admitted signatures and distinguishes catalogue from completed courses', () => {
  const first = catalog(), second = catalog();
  assert.equal(first.length, 224); assert.deepEqual(first, second);
  assert.deepEqual(first.map(row => row.modelId), XENO_TRIALS_FIGHTERS_V96.map(row => row.id));
  const signatureIds = new Set(), sacrificial = [];
  for (const row of first) {
    assert.equal(row.coverage, 'native-capability-projection'); assert.equal(Object.isFrozen(row), true);
    const exercise = row.exercises.find(entry => entry.id === 'model-signature');
    const native = getXenoTrialsAlternateSignatureV208(getXenoTrialsFighterV96(row.modelId), exercise.kind);
    assert.equal(exercise.signatureId, native.id); assert.deepEqual(exercise.spec, native.spec);
    signatureIds.add(exercise.signatureId);
    assert.equal(row.exercises.length, row.sacrificial ? 3 : 4);
    if (getXenoTrialsFighterV96(row.modelId).flightV251) {
      assert.equal(row.exercises[2].kind,'air-dive-v252');
      assert.equal(row.exercises[2].input,'special');
    } else assert.ok(row.exercises.some(entry => entry.observerId === 'parry-punish'));
    assert.equal(exercise.spec.projectileStyleV211, undefined); assert.notEqual(exercise.spec.contactBandV207, 'anti-air');
    assert.equal(row.credits, 0); assert.equal(row.xp, 0);
    if (row.sacrificial) sacrificial.push(row.modelId);
  }
  assert.equal(signatureIds.size, 224);
  assert.deepEqual(sacrificial, ['import-game-afe2-exploder', 'synth-detonator']);
  assert.equal(curriculum('unknown'), null);
  assert.equal(curriculum({ id: 'warrior', profileId: 'another-body' }), null);
  assert.notEqual(curriculum('runner').signatureId, curriculum('synth-trooper').signatureId);
});

test('owned model, exact palette and explicit dummy choices form an ordinary zero-loan exhibition', () => {
  assert.equal(config({ unlocked: [] }), null); assert.equal(config({ unlocked: ['warrior'] }, null), null);
  assert.equal(config({ unlocked: ['warrior'] }, { player0: 'queen::' }), null);
  assert.equal(selection({ unlocked: ['warrior', 'runner'] }, { opponent0: 'runner::' }).reason, 'matching-owned-mirror-required');
  assert.equal(selection({ unlocked: ['warrior'] }, { modelDummy: 'invented' }).reason, 'native-dummy-required');
  const profile = { unlocked: ['arachnoid', 'runner'] }, before = JSON.stringify(profile);
  const settings = config(profile, { player0: 'arachnoid::purple', modelDummy: 'local', practice: true, superMeterV148: 100 });
  assert.equal(JSON.stringify(profile), before); assert.equal(settings.playerId, 'arachnoid'); assert.equal(settings.opponentId, 'arachnoid');
  assert.equal(settings.playerVariant, 'purple'); assert.equal(settings.opponentVariant, 'purple');
  assert.equal(settings.exhibitionV232.controls, 'local'); assert.equal(settings.exhibitionV232.assists, false);
  assert.equal(settings.rulesV119.initialHp, null); assert.equal(settings.rulesV119.noSpecial, false);
  for (const key of ['practice', 'training', 'superMeterV148', 'activityV119', 'hordeV180', 'operationV188', 'coopV234'])
    assert.equal(Object.hasOwn(settings, key), false);
  assert.equal(config(profile, { player0: 'arachnoid::unowned-colour' }), null);
});

test('wrappers retain all seven existing workshop builders and native observers', () => {
  const owned = { unlocked: ['warrior', 'runner', 'spitter'] };
  for (const entry of XENO_TRIALS_ADVANCED_TRAINING_V235) {
    const old = getXenoTrialsAdvancedTrainingConfigV235(entry.id, owned);
    assert.deepEqual(getXenoTrialsAdvancedTrainingConfigV240(entry.id, owned), old);
    const match = createXenoTrialsMatchV96(old);
    assert.deepEqual(createXenoTrialsAdvancedTrainingObserverV240(entry.id, match).view(),
      createXenoTrialsAdvancedTrainingObserverV235(entry.id, match).view());
  }
  assert.equal(getXenoTrialsAdvancedTrainingConfigV240('unknown', owned), null);
  assert.equal(createXenoTrialsAdvancedTrainingObserverV240('unknown', createXenoTrialsMatchV96()), null);
});

// Full courses are explicitly representative native journeys, not proof that
// the entire projected catalogue has been played or manually certified.
for (const [id, variant] of [['warrior'], ['runner'], ['synth-trooper'], ['defender'], ['spitter'], ['razor-claws'],
  ['boiler'], ['synth-automated-powerloader'], ['drive-v123-neca-snake-series13-v14'], ['arachnoid', 'grey'], ['arachnoid', 'purple']]) {
  test(`${id}${variant ? ` ${variant}` : ''}: own signature, native heavy parry and released recovery finish from real spawns`, () => {
    const f = launch(id, variant ? { player0: `${id}::${variant}` } : {});
    assert.equal(f.player.superMeterV148 || 0, 0); assert.equal(f.player.hp, getXenoTrialsFighterV96(id).hp);
    f.until(() => f.teacher.view().state !== 'active');
    assert.equal(f.teacher.view().state, 'complete'); assert.equal(f.teacher.view().index, 4);
    assert.equal(f.match.result, null, 'course success does not fabricate a combat win');
    assert.equal(f.player.hp, f.initial.fighters[0].hp); assert.ok(f.player.stamina <= getXenoTrialsFighterV96(id).stamina);
    const nativeSignature = f.receipts.find(row => row.type === 'attack' && row.side === 'player' && row.signatureIdV208 === f.course.signatureId);
    assert.ok(nativeSignature); assert.ok(f.receipts.some(row => row.type === 'parry-v208' && row.side === 'player'));
    assert.equal(f.receipts.filter(row => row.type === 'hit' && row.attacker === 'player').length, 3);
    assert.equal(f.player.attack, null); assert.equal(f.player.guard, false); assert.equal(f.player.stun, 0);
    const receipt = f.teacher.completion(); assert.ok(validCompletion(receipt, f.profile));
    assert.equal(receipt.variant, variant || null); assert.equal(receipt.completedExercises, 4);
    assert.equal(receipt.credits, 0); assert.equal(receipt.xp, 0); assert.equal(f.teacher.retry(), false);
  });
}

for (const id of ['import-game-afe2-exploder', 'synth-detonator']) {
  test(`${id}: terminal native detonation requires actual contact and preserves its losing outcome`, () => {
    const f = launch(id); f.until(() => f.teacher.view().state !== 'active');
    assert.equal(f.teacher.view().state, 'complete'); assert.equal(f.teacher.view().index, 3);
    assert.equal(f.player.hp, 0); assert.equal(f.match.result.winner, 'opponent'); assert.ok(f.opponent.hp > 0);
    const blast = f.receipts.find(row => ['synth-detonation', 'xeno-detonation'].includes(row.type) && row.side === 'player');
    assert.equal(blast.signatureIdV208, f.course.signatureId);
    assert.ok(f.receipts.some(row => row.type === 'hit' && row.attacker === 'player' && row.tick === blast.tick));
    assert.ok(validCompletion(f.teacher.completion(), f.profile));
    assert.equal(f.teacher.completion().credits, 0); assert.equal(f.teacher.completion().xp, 0);
  });
}

test('a sacrificial miss consumes the model but never grants completion', () => {
  const f = launch('synth-detonator');
  f.until(() => f.teacher.view().exerciseId === 'model-signature'); f.step();
  f.until(() => getXenoTrialsBodyGapV105(f.player, f.opponent, f.player.facing) > 400, () => ({ left: true }));
  f.step({ signature2: true }); f.until(() => Boolean(f.match.result), () => ({}));
  assert.equal(f.teacher.view().state, 'retry'); assert.equal(f.teacher.completion(), null);
  assert.match(f.teacher.view().retryCue, /Signature sans contact/); assert.equal(f.player.hp, 0);
  assert.equal(f.teacher.retry(), false, 'terminal retry requires a fresh exhibition, not restored HP');
});

test('miss explanations and reset require release and discard the prior attempt', () => {
  const f = launch();
  f.step({ light: true }); f.until(() => f.teacher.view().state === 'retry', () => ({ light: true }));
  assert.match(f.teacher.view().retryCue, /Légère sans contact/); assert.equal(f.teacher.completion(), null);
  const before = JSON.stringify(f.match); assert.equal(f.teacher.retry(), true); assert.equal(JSON.stringify(f.match), before);
  for (let tick = 0; tick < 5; tick++) f.step({ light: true });
  assert.equal(f.teacher.view().releaseRequired, true); assert.equal(f.teacher.view().index, 0);
  f.step(); assert.equal(f.teacher.view().releaseRequired, false);
  f.until(() => f.teacher.view().state !== 'active'); assert.equal(f.teacher.view().state, 'complete');
});

test('guard alone and a late punish do not replace V235 native parry opening', () => {
  const f = launch(); f.until(() => f.teacher.view().exerciseId === 'parry-punish');
  f.step(); f.until(() => f.player.stats.blocks > 0, () => ({ guard: true }));
  assert.equal(f.teacher.view().defenseIndex, 0); assert.equal(f.teacher.completion(), null);
  f.step(); f.until(() => f.teacher.view().defenseIndex === 1);
  for (let tick = 0; tick < 50; tick++) f.step({ parry: true });
  f.step();
  assert.equal(f.teacher.view().state, 'retry'); assert.match(f.teacher.view().retryCue, /Ouverture/);
  assert.equal(f.teacher.completion(), null);
});

test('held controls cannot skip the signature boundary or validate recovered neutral', () => {
  const f = launch(); f.until(() => f.teacher.view().index === 1);
  for (let tick = 0; tick < 45; tick++) f.step({ signature2: true });
  assert.equal(f.teacher.view().index, 1); assert.equal(f.teacher.view().releaseRequired, true);
  f.step(); f.until(() => f.teacher.view().exerciseId === 'neutral-return');
  for (let tick = 0; tick < 100; tick++) f.step({ right: true });
  assert.equal(f.teacher.view().index, 3); assert.equal(f.teacher.completion(), null);
  f.until(() => f.teacher.view().state !== 'active', () => ({})); assert.equal(f.teacher.view().state, 'complete');
});

test('local dummy emits no teacher inputs; passive local play cannot inherit the scripted defense', () => {
  const f = launch('warrior', { modelDummy: 'local' });
  assert.equal(f.teacher.opponentInput({ light: true }), undefined);
  f.until(() => f.teacher.view().exerciseId === 'parry-punish');
  for (let tick = 0; tick < 300; tick++) f.step({}, {});
  assert.equal(f.teacher.view().index, 2); assert.equal(f.teacher.completion(), null);
  assert.equal(f.opponent.stats.hits, 0); assert.equal(f.teacher.view().dummy, 'local');
  const manual = createXenoTrialsAdvancedTrainingObserverV235('parry-punish', f.match);
  assert.ok(manual);
  for (let tick = 0; tick < 1000 && f.teacher.view().state === 'active'; tick++) {
    const input = f.control(); f.step(input, manual.opponentInput(input));
  }
  assert.equal(f.teacher.view().state, 'complete', 'actual controls from the second operator can perform the defensive lesson');
});

test('pause, inactive witness calls, owner changes and stop prevent inherited completion', () => {
  const paused = launch(); setXenoTrialsPausedV96(paused.match, true); const view = paused.teacher.view();
  for (let tick = 0; tick < 30; tick++) paused.step({ light: true, signature2: true, parry: true }, {}, false, .25);
  assert.deepEqual(paused.teacher.view(), view); assert.equal(paused.teacher.retry(), false);
  setXenoTrialsPausedV96(paused.match, false);
  const stale = launch();
  for (let tick = 0; tick < 1000 && stale.player.stats.hits === 0; tick++) {
    const input = stale.control();
    stepXenoTrialsMatchV96(stale.match, DT, input, stale.teacher.opponentInput(input)); stale.teacher.observe(input, false);
  }
  assert.ok(stale.player.stats.hits > 0); stale.teacher.observe({}, true);
  assert.equal(stale.teacher.view().index, 0); assert.equal(stale.teacher.completion(), null);
  let currentOwner = true;
  const owner = launch('warrior', {}, { isCurrentOwner: () => currentOwner }); owner.until(() => owner.teacher.view().index === 1);
  currentOwner = false; owner.step(); assert.equal(owner.teacher.view().state, 'stopped'); assert.equal(owner.teacher.completion(), null);
  const stopped = launch(); stopped.until(() => stopped.teacher.view().state === 'complete');
  stopped.teacher.stop(); assert.equal(stopped.teacher.completion(), null); assert.deepEqual(stopped.teacher.opponentInput(), {});
});

test('observer refuses modified resource rules, unrelated mirrors, practice and non-exhibition formats', () => {
  assert.equal(observer(createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'warrior' })), null);
  for (const change of [{ rulesV119: { initialHp: 1 } }, { rulesV119: { noSpecial: true } }]) {
    assert.equal(observer(createXenoTrialsMatchV96({ ...config({ unlocked: ['warrior'] }), ...change })), null);
  }
  // Native createMatch discards unknown practice/invalid activity fields. Test
  // the observer's configuration admission with an explicit invalid fixture;
  // no position, HP, stamina, meter, event or result is injected.
  for (const forbidden of ['practiceV207', 'activityV119', 'coopV234']) {
    const invalid = createXenoTrialsMatchV96(config({ unlocked: ['warrior'] })); invalid.config[forbidden] = {};
    assert.equal(observer(invalid), null);
  }
  const mismatch = config({ unlocked: ['warrior', 'runner'] }); mismatch.opponentId = 'runner'; mismatch.exhibitionV232.opponentTeam[0].id = 'runner';
  assert.equal(observer(createXenoTrialsMatchV96(mismatch)), null);
});

test('marks and completion receipts remain exact, owned and zero economy', () => {
  const f = launch(); f.until(() => f.teacher.view().state === 'complete'); const receipt = f.teacher.completion();
  assert.equal(validCompletion(receipt, { unlocked: ['runner'] }), false);
  for (const patch of [{ marker: 'forged' }, { credits: 1 }, { xp: 1 }, { nativeTicks: 0 }, { completedExercises: 3 },
    { profileId: 'wrong-body' }, { variant: 'purple' }]) assert.equal(validCompletion({ ...receipt, ...patch }, f.profile), false);
  assert.deepEqual(normalize([receipt.marker, receipt.marker, 'forged', marker('runner'), marker('arachnoid', 'grey')]),
    [receipt.marker, marker('runner'), marker('arachnoid', 'grey')]);
  assert.equal(marker('warrior', 'purple'), null); assert.equal(marker('arachnoid'), null); assert.equal(marker('unknown'), null);
});

test('board shows one selected native course, seven existing workshops and exact model marks', () => {
  const profile = { unlocked: ['runner', 'arachnoid'], modelTrainingClearedV240: [marker('arachnoid', 'purple')] };
  const before = JSON.stringify(profile), html = board(profile, { player0: 'arachnoid::purple', modelDummy: 'local' });
  assert.equal(JSON.stringify(profile), before); assert.equal((html.match(/data-xt-advanced-card=/g) || []).length, 8);
  assert.match(html, /data-xt-advanced-card="model-mastery" data-xt-advanced-state="complete"/);
  assert.match(html, /second opérateur contrôle le miroir/); assert.match(html, /data-xt-advanced-selection="modelDummy"/);
  assert.doesNotMatch(html, /<option value="queen::/);
  assert.match(board(profile, { player0: 'arachnoid::grey' }), /data-xt-advanced-card="model-mastery" data-xt-advanced-state="available"/);
  assert.match(board({ unlocked: [] }), /data-xt-advanced-card="model-mastery" data-xt-advanced-state="locked"/);
  assert.deepEqual(read({ player0: 'runner::', player1: 'arachnoid::grey', clash: 'auto', modelDummy: 'local', opponent0: 'queen::' }),
    { player0: 'runner::', player1: 'arachnoid::grey', clash: 'auto', modelDummy: 'local' });
});

for (const model of XENO_TRIALS_FIGHTERS_V96.filter(f=>f.importRevision===251)) {
  test(model.id+' completes its four exercises from the native mirror spawns',()=>{
    const f=launch(model.id);
    f.until(()=>f.teacher.view().state!=='active',()=>{
      const next=f.control();
      return next.special && f.player.specialCooldown>0 ? {} : next;
    });
    assert.equal(f.teacher.view().state,'complete',JSON.stringify(f.teacher.view()));
    assert.ok(validCompletion(f.teacher.completion(),f.profile));
    assert.equal(f.receipts.filter(e=>e.type==='hit' && e.attacker==='player').length,3);
    if(model.flightV251) {
      assert.ok(f.receipts.some(e=>e.type==='attack' && e.kind==='air-dive-v252'));
      assert.ok(f.player.y>0 && !f.player.vy);
    } else assert.ok(f.receipts.some(e=>e.type==='parry-v208'));
  });
}
