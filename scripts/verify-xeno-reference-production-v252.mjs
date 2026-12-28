import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { XENO_REFERENCE_ASSETS_V251 as sources } from '../src/xeno-reference-assets-v251.js';
import { XENO_REFERENCE_ANIMATIONS_V252 as animations } from '../src/xeno-reference-animation-v252.js';
import { ENEMY_REFERENCE_VARIANTS_V251 as profiles, XENO_TRIALS_REFERENCE_VARIANTS_V251 as references } from '../src/enemy-reference-variants-v251.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { BIOFORGE_TERRESTRIAL_ROSTER_V80 as laboratory } from '../src/bioforge-session-v80.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { createBuildAssetFilter } from './build-asset-filter.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { PUBLIC_REFERENCE_MOTION_ROOT_V252 as folder, PUBLIC_REFERENCE_MOTION_PATHS_V252 as paths,
  REFERENCE_PRODUCTION_SOURCE_ONLY_V252 as sourceOnly, verifyReferenceProductionAdmissionsV252 } from './public-xeno-reference-production-v252.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root, path));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

test('all 22 motion atlases are admitted by exact path and kept apart from source evidence', async () => {
  assert.deepEqual(await verifyReferenceProductionAdmissionsV252(root), { atlases:22, poses:88, sourceOnlyFiles:sourceOnly.size });
  const filter = createBuildAssetFilter(root), shell = read('sw.js').toString('utf8');
  for (const path of paths) {
    assert.equal(filter(resolve(root, path)), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built:true }), true, path);
    assert.ok(shell.includes(`'/${path}'`), path);
  }
  for (const path of sourceOnly) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built:true }), false, path);
    assert.equal(filter(resolve(root, path)), false, path);
  }
  for (const name of ['candidate.png', 'xeno-serpentine-old.png', 'nested/xeno-hri.png', 'manifest.json']) {
    assert.equal(filter(resolve(root, folder, name)), false, name);
    assert.equal(isPublicDistributionPathV86(`${folder}/${name}`), false, name);
  }
  for (const path of ['src/xeno-reference-animation-v252.js', 'src/xeno-reference-animation-data-v252.js',
    'src/xeno-trials-air-combat-v252.js', 'src/xeno-trials-reference-escape-v252.js']) assert.ok(shell.includes(`'/${path}'`), path);
});

test('the 22 animated identities preserve their V251 source PNGs, pivots, geometry and roster placement', () => {
  assert.equal(sha(read('src/xeno-reference-assets-v251.js')), 'e884d297e01a9744e4d6985acf9c77625697cf74e0c1e5ddb3d37d612b80c4ba');
  const previous = JSON.parse(read('docs/forge/xeno-trials/reference-variants-v251.json'));
  assert.equal(previous.variants.length, 22);
  assert.equal(profiles.length, 22); assert.equal(references.length, 22); assert.equal(animations.length, 22);
  assert.equal(fighters.length, 224); assert.equal(new Set(fighters.map(row => row.id)).size, 224);
  assert.equal(laboratory.length, 384);
  assert.deepEqual(fighters.slice(202).map(row => row.id), previous.variants.map(row => row.fighterId));
  for (const source of sources) {
    const before = previous.variants.find(row => row.slug === source.slug);
    const profile = profiles.find(row => row.id === before.id), motion = animations.find(row => row.profileId === before.id);
    for (const key of ['path', 'sha256', 'sourceWidth', 'sourceHeight', 'alphaBounds', 'pivot', 'sourceFacing']) assert.deepEqual(source[key], before[key], `${source.slug}:${key}`);
    assert.equal(sha(read(source.path.slice(1))), source.sha256);
    for (const key of ['bodyWidth', 'bodyHeight', 'targetOpaqueHeight']) assert.equal(profile[key], before[key], `${source.slug}:${key}`);
    assert.equal(profile.visualRevision, 251); assert.equal(references.find(row => row.profileId === profile.id).importRevision, 251);
    assert.equal(profile.canonExact, false); assert.equal(profile.identityVerified, false);
    assert.equal(profile.animationStatus, 'four-pose-adaptation');
    assert.equal(profile.animationRevision, 252); assert.equal(profile.animationFrames, 4); assert.equal(profile.frames, 1);
    assert.equal(motion.sourcePoseSha256, source.sha256); assert.equal(motion.frames.length, 4);
    assert.equal(profile.automaticEncounter, false); assert.equal(profile.acid, 0); assert.equal(profile.rangedBehavior, 'melee');
  }
});

test('balance evidence covers both seats and every declared matchup for all 22 current fighters', () => {
  const report = JSON.parse(read('docs/forge/xeno-trials/reference-balance-v252.json'));
  assert.equal(report.schema, 252); assert.equal(report.coverage, 22);
  assert.deepEqual(report.references, ['warrior', 'runner', 'royal-guard']);
  assert.deepEqual(report.seeds, [25201, 25217]); assert.equal(report.sides, 2);
  assert.equal(report.rows.length, 264); assert.equal(report.summary.length, 22);
  assert.equal(report.beforeRounds.length, 264); assert.equal(report.beforeSummary.length, 22);
  assert.equal(report.harnessSha256, sha(read('scripts/measure-reference-balance-v252.mjs')));
  const historical = sha(JSON.stringify(fighters.slice(0, 202)));
  assert.equal(historical, '70b18a847ef97697b13e92d70611ce45a41496990c81d33a4bf23577378e20e0');
  assert.equal(report.historical202.beforeSha256, historical);
  assert.equal(report.historical202.afterSha256, historical);
  const expected = new Set(references.flatMap(fighter => report.references.flatMap(opponent =>
    report.seeds.flatMap(seed => [0, 1].map(slot => `${fighter.id}:${opponent}:${seed}:${slot}`)))));
  for (const group of [report.rows, report.beforeRounds]) {
    assert.deepEqual(new Set(group.map(row => `${row.id}:${row.opponent}:${row.seed}:${row.slot}`)), expected);
    for (const row of group) {
      assert.match(row.traceSha256, /^[a-f0-9]{64}$/);
      assert.ok(row.ticks > 0 && row.hp >= 0 && row.opponentHp >= 0);
      assert.ok(['candidate', 'benchmark', 'draw'].includes(row.winner));
    }
  }
  for (const fighter of references) {
    const summary = report.summary.find(row => row.id === fighter.id), current = getXenoTrialsFighterV96(fighter.id);
    for (const key of ['hp', 'speed', 'power', 'reach']) assert.equal(summary[key], current[key], `${fighter.id}:${key}`);
    const rows = report.rows.filter(row => row.id === fighter.id);
    assert.equal(summary.rounds, 12);
    assert.equal(summary.wins, rows.filter(row => row.winner === 'candidate').length);
    assert.equal(summary.draws, rows.filter(row => row.winner === 'draw').length);
  }
});

test('all 22 references retain their V251 maximum HP and full-health native spawns', () => {
  // Exact ordered HP at a2b3e255: lowering a maximum would invalidate a saved full-health fighter.
  const maximumHp = [235,250,310,365,280,215,305,295,240,250,255,290,265,260,245,270,240,220,270,295,340,355];
  assert.deepEqual(references.map(row => row.hp), maximumHp);
  for (const [index, reference] of references.entries()) {
    const actor = createXenoTrialsMatchV96({ playerId:reference.id, opponentId:'warrior', introSeconds:0 }).fighters[0];
    assert.equal(getXenoTrialsFighterV96(actor.id).hp, maximumHp[index], reference.id);
    assert.equal(actor.hp, maximumHp[index], reference.id);
  }
});
