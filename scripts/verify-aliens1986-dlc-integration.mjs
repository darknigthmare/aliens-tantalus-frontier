import './verify-aliens1986-sprite-pack-admission-v115.mjs';
import { findBuiltDevToolsPathV188, DEV_TOOLS_DEFAULT_PATH_V188 } from './build-dev-tools-v188.mjs';
import { TitleScreenController } from '../src/title-screen-v61.js';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import {
  ALIENS1986_ARCHIVE_SHA256, ALIENS1986_RECOVERY_ROOT, ALIENS1986_RECOVERY_MANIFEST,
  ALIENS1986_RECOVERY_MANIFEST_SHA256, ALIENS1986_RUNTIME_ROOT, ALIENS1986_RUNTIME_FILES,
  ALIENS1986_SOURCE_ONLY_FILES, ALIENS1986_SPRITE_SOURCE_ONLY_FILES_V115,
  ALIENS1986_RASTER_SOURCE_ONLY_FILES_V116, ALIENS1986_RASTER_SOURCE_SHA256_V116,
  ALIENS1986_RASTER_SOURCE_ONLY_FILES_V117, ALIENS1986_RASTER_SOURCE_SHA256_V117,
  ALIENS1986_RASTER_BASELINE_V117, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V117,
  ALIENS1986_RASTER_ASSET_ROOT_V117, ALIENS1986_RASTER_ASSET_FILES_V117,
  ALIENS1986_RASTER_ASSET_DIRECTORIES_V117,
  ALIENS1986_RASTER_SOURCE_ONLY_FILES_V118, ALIENS1986_RASTER_SOURCE_SHA256_V118,
  ALIENS1986_RASTER_BASELINE_V118, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V118,
  ALIENS1986_RASTER_ASSET_ROOT_V118, ALIENS1986_RASTER_ASSET_FILES_V118,
  ALIENS1986_RASTER_ASSET_DIRECTORIES_V118,
  ALIENS1986_RASTER_SOURCE_ONLY_FILES_V119, ALIENS1986_RASTER_SOURCE_SHA256_V119,
  ALIENS1986_RASTER_BASELINE_V119, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V119,
  ALIENS1986_RASTER_ASSET_ROOT_V119, ALIENS1986_RASTER_ASSET_FILES_V119,
  ALIENS1986_RASTER_ASSET_DIRECTORIES_V119,
  ALIENS1986_RASTER_SOURCE_ONLY_FILES_V120, ALIENS1986_RASTER_SOURCE_SHA256_V120,
  ALIENS1986_RASTER_BASELINE_V120, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V120,
  ALIENS1986_RASTER_ASSET_ROOT_V120, ALIENS1986_RASTER_ASSET_FILES_V120,
  ALIENS1986_RASTER_ASSET_DIRECTORIES_V120,
  ALIENS1986_RASTER_SOURCE_ONLY_FILES_V121, ALIENS1986_RASTER_SOURCE_SHA256_V121,
  ALIENS1986_RASTER_BASELINE_V121, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V121,
  ALIENS1986_RASTER_ASSET_ROOT_V121, ALIENS1986_RASTER_ASSET_FILES_V121,
  ALIENS1986_RASTER_ASSET_DIRECTORIES_V121,
  ALIENS1986_RASTER_SOURCE_ONLY_FILES_V122, ALIENS1986_RASTER_SOURCE_SHA256_V122,
  ALIENS1986_RASTER_BASELINE_V122, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V122,
  ALIENS1986_RASTER_ASSET_ROOT_V122, ALIENS1986_RASTER_ASSET_FILES_V122,
  ALIENS1986_RASTER_ASSET_DIRECTORIES_V122,
  ALIENS1986_RASTER_SOURCE_ONLY_FILES_V123, ALIENS1986_RASTER_SOURCE_SHA256_V123,
  ALIENS1986_RASTER_BASELINE_V123, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123,
  ALIENS1986_RASTER_ASSET_ROOT_V123, ALIENS1986_RASTER_ASSET_FILES_V123,
  ALIENS1986_RASTER_ASSET_DIRECTORIES_V123,
  ALIENS1986_RASTER_SOURCE_SHA256_V124, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V124, reviewedAliens1986RasterDigestV124,
  ALIENS1986_RASTER_SOURCE_SHA256_V125, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V125, reviewedAliens1986RasterDigestV125,
  ALIENS1986_RASTER_SOURCE_SHA256_V126, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V126, reviewedAliens1986RasterDigestV126,
  ALIENS1986_RASTER_SOURCE_SHA256_V127, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V127, reviewedAliens1986RasterDigestV127,
  ALIENS1986_RASTER_SOURCE_SHA256_V128, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V128, ALIENS1986_RASTER_SOURCE_ONLY_FILES_V128, reviewedAliens1986RasterDigestV128,
  ALIENS1986_RASTER_SOURCE_SHA256_V129, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V129, ALIENS1986_RASTER_SOURCE_ONLY_FILES_V129, reviewedAliens1986RasterDigestV129,
  ALIENS1986_RASTER_SOURCE_SHA256_V130, ALIENS1986_RASTER_SOURCE_SUCCESSORS_V130, reviewedAliens1986RasterDigestV130,
  ALIENS1986_RASTER_SOURCE_SUCCESSORS_V131, reviewedAliens1986RasterDigestV131, reviewedAliens1986RasterDigestV132,
  compileAliens1986RecoveryManifest, publicAliens1986DlcPathAdmission,
  reviewedAliens1986Recovery, verifyAliens1986DlcAdmissions, verifyAliens1986Runtime,
  verifyAliens1986RasterSourcesV116, reviewedAliens1986RasterDigestV117, reviewedAliens1986RasterDigestV118, reviewedAliens1986RasterDigestV119, reviewedAliens1986RasterDigestV120, reviewedAliens1986RasterDigestV121, reviewedAliens1986RasterDigestV122, reviewedAliens1986RasterDigestV123,
} from './public-aliens1986-dlc-admissions.mjs';
import { buildAliens1986Dlc } from './build-aliens1986-dlc.mjs';
import {
  renderAliens1986RasterV116, parseAliens1986RegistryV116, compileAliens1986RasterSupplementV117,
  MANIFEST_PATH_V116, MANIFEST_SHA256_V116, SUPPLEMENT_PATH_V117, SUPPLEMENT_IDS_V117,
  compileAliens1986RasterSupplementV118, SUPPLEMENT_SHA256_V117, SUPPLEMENT_PATH_V118, SUPPLEMENT_IDS_V118,
  compileAliens1986RasterSupplementV119, SUPPLEMENT_SHA256_V118, SUPPLEMENT_PATH_V119, SUPPLEMENT_IDS_V119,
  compileAliens1986RasterSupplementV120, SUPPLEMENT_SHA256_V119, SUPPLEMENT_PATH_V120, SUPPLEMENT_IDS_V120,
  compileAliens1986RasterSupplementV121, SUPPLEMENT_SHA256_V120, SUPPLEMENT_PATH_V121, SUPPLEMENT_IDS_V121,
  compileAliens1986RasterSupplementV122, SUPPLEMENT_SHA256_V121, SUPPLEMENT_PATH_V122, SUPPLEMENT_IDS_V122,
  compileAliens1986RasterSupplementV123, SUPPLEMENT_SHA256_V122, SUPPLEMENT_PATH_V123, SUPPLEMENT_IDS_V123,
  SUPPLEMENT_PATH_V124, SUPPLEMENT_PATH_V126, SUPPLEMENT_PATH_V127, SUPPLEMENT_PATH_V130,
} from './derive-aliens1986-raster-v116.mjs';
import { AVP_ALIENS_INCOMING_SOURCES_20261125, reviewedAliensIncomingDigest20261125 } from './audit-dlc-avp-2004-20261125.mjs';
import {
  TANTALUS_PRIORITIES_ALIENS1986_JOIN_V188, reviewedTantalusAliens1986DigestV188,
  TANTALUS_PRIORITIES_FIORINA_JOIN_V188, reviewedTantalusFiorinaDigestV188, verifyTantalusFiorinaV188,
  reviewedTantalusPrioritiesDigestV188, verifyTantalusAliens1986V188,
} from './audit-tantalus-priorities-v188.mjs';
import {
  XENO_TRIALS_ALIENS1986_JOIN_V206, reviewedXenoAliens1986DigestV206,
  XENO_TRIALS_FIORINA_JOIN_V206, reviewedXenoFiorinaDigestV206, verifyXenoFiorinaV206,
  reviewedXenoTrialsTantalusJoinV206, verifyXenoAliens1986V206, xenoTrialsTantalusJoinRuntimeSourcesV206,
} from './audit-xeno-production-assets-v206.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { publicReleasePathAdmissionV123, verifyPublicSourceTreeV123, PUBLIC_RUNTIME_MODULE_PATHS_V123 } from './public-release-admissions-v123.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sourceBytes = path => readFileSync(join(root, path));
const encoded = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const member = 'source.txt';
const original = Buffer.from('Preserved historical source.\r\n');
const fixtureManifest = () => ({ schema: 1, module: 'aliens-1986', version: '114.0.0-rc.1',
  sourceArchive: { sha256: ALIENS1986_ARCHIVE_SHA256 }, fileCount: 1, uncompressedBytes: original.length,
  files: [{ path: member, bytes: original.length, sha256: hash(original) }] });
async function temp(t) {
  const value = await mkdtemp(join(tmpdir(), 'aliens1986-distribution-'));
  t.after(() => rm(value, { recursive: true, force: true }));
  return value;
}
async function fixture(t) {
  const directory = await temp(t), manifest = encoded(fixtureManifest());
  await mkdir(join(directory, ALIENS1986_RECOVERY_ROOT), { recursive: true });
  await writeFile(join(directory, ALIENS1986_RECOVERY_MANIFEST), manifest);
  await writeFile(join(directory, ALIENS1986_RECOVERY_ROOT, member), original);
  await cp(join(root, ALIENS1986_RUNTIME_ROOT), join(directory, ALIENS1986_RUNTIME_ROOT), { recursive: true });
  return { directory, expectedSha256: hash(manifest) };
}

test('the two historical audit terminals agree on the exact integration changes, historical tests and inherited Fiorina sources', () => {
  assert.deepEqual(TANTALUS_PRIORITIES_ALIENS1986_JOIN_V188, XENO_TRIALS_ALIENS1986_JOIN_V206);
  assert.deepEqual(TANTALUS_PRIORITIES_FIORINA_JOIN_V188, XENO_TRIALS_FIORINA_JOIN_V206);
  assert.equal(hash(JSON.stringify(TANTALUS_PRIORITIES_ALIENS1986_JOIN_V188)), 'a3b94e4988cd47ad6f85742a83d2089b3c39120e133a0e60e38f5a692d5d5b7c');
  assert.equal(hash(JSON.stringify(TANTALUS_PRIORITIES_FIORINA_JOIN_V188)), 'e7bfefea0a97cb4809bce163157813bea77174cb10adca4dce5031a0774aa3be');
  const paths = ['index.html', 'package.json', 'scripts/build.mjs', 'scripts/build-dev-tools-v188.mjs',
    'scripts/verify-public-release-v86.mjs', 'src/title-screen-v61.js', 'scripts/verify-tantalus-priorities-v188.mjs',
    'scripts/verify-native-qa-resources-v187.mjs', 'scripts/verify-audit-continuation-v157.mjs',
    'scripts/verify-audit-continuation-v158.mjs', 'scripts/verify-black-cocoon-presentation-v158.mjs',
    'scripts/verify-audit-v143.mjs', 'scripts/verify-colony-crew-v188.mjs', 'scripts/verify-act5-endings-v188.mjs',
    'scripts/verify-xeno-arbiter-campaign-v190.mjs', 'src/i18n-en-catalog-v185.js'];
  const fiorinaPaths = ['src/app.js', 'src/content.js', 'src/game-production-runtime.js', 'src/special-operations-v131.js', 'sw.js'];
  for (const [join, expected] of [
    [TANTALUS_PRIORITIES_ALIENS1986_JOIN_V188, paths], [XENO_TRIALS_ALIENS1986_JOIN_V206, paths],
    [TANTALUS_PRIORITIES_FIORINA_JOIN_V188, fiorinaPaths], [XENO_TRIALS_FIORINA_JOIN_V206, fiorinaPaths],
  ]) {
    assert.equal(join.baseline, '001a20bdc0f9f1a3c835e84d8f3c9434bc159330');
    assert.deepEqual(Object.keys(join.successors), expected);
    if (expected === fiorinaPaths) assert.equal(join.sourceCommit, '38a4a2272ec48a9cd5011f8a0055caaca6ab0774');
    assert.ok(Object.isFrozen(join) && Object.isFrozen(join.successors));
    for (const [path, receipt] of Object.entries(join.successors)) {
      assert.ok(Object.isFrozen(receipt));
      assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
      assert.equal(AVP_ALIENS_INCOMING_SOURCES_20261125[path], receipt.currentSha256, path);
      assert.equal(hash(sourceBytes(path)), reviewedAliensIncomingDigest20261125(path, receipt.currentSha256), path);
      assert.notEqual(receipt.currentSha256, receipt.previousSha256, path);
    }
  }
  assert.equal(new Set([...paths, ...fiorinaPaths]).size, paths.length + fiorinaPaths.length);
});

test('the exact integration continuation rejects invented predecessors and reaches the title through both fallback paths', () => {
  const entries = TANTALUS_PRIORITIES_ALIENS1986_JOIN_V188.successors;
  for (const resolver of [reviewedTantalusAliens1986DigestV188, reviewedXenoAliens1986DigestV206]) {
    for (const [path, receipt] of Object.entries(entries)) {
      assert.equal(resolver(path, receipt.previousSha256), reviewedAliensIncomingDigest20261125(path, receipt.currentSha256), path);
      for (const bad of [receipt.currentSha256, '0'.repeat(64), undefined]) {
        assert.throws(() => resolver(path, bad), /Broken 001a20b-to-aliens1986 source chain/, path);
      }
    }
    for (const path of ['constructor', 'src/title-screen-v61.js/extra', 'src/unreviewed.js']) {
      assert.equal(resolver(path, 'unchanged'), 'unchanged', path);
    }
  }
  for (const resolver of [reviewedTantalusFiorinaDigestV188, reviewedXenoFiorinaDigestV206]) {
    for (const [path, receipt] of Object.entries(TANTALUS_PRIORITIES_FIORINA_JOIN_V188.successors)) {
      assert.equal(resolver(path, receipt.previousSha256), reviewedAliensIncomingDigest20261125(path, receipt.currentSha256), path);
      for (const bad of [receipt.currentSha256, '0'.repeat(64), undefined])
        assert.throws(() => resolver(path, bad), /Broken 001a20b-to-fiorina source chain/, path);
      const view = xenoTrialsTantalusJoinRuntimeSourcesV206({ [path]: receipt.previousSha256 });
      assert.deepEqual(view, { [path]: reviewedAliensIncomingDigest20261125(path, receipt.currentSha256) });
      assert.deepEqual(xenoTrialsTantalusJoinRuntimeSourcesV206(view), view);
      assert.throws(() => xenoTrialsTantalusJoinRuntimeSourcesV206({ [path]: '0'.repeat(64) }), /Incorrect .*runtime view predecessor/);
    }
    for (const path of ['constructor', 'src/app.js/extra', 'src/unreviewed.js'])
      assert.equal(resolver(path, 'unchanged'), 'unchanged', path);
  }
  const path = 'src/title-screen-v61.js', receipt = entries[path];
  for (const resolver of [reviewedTantalusPrioritiesDigestV188, reviewedXenoTrialsTantalusJoinV206]) {
    assert.equal(resolver(path, receipt.previousSha256), reviewedAliensIncomingDigest20261125(path, receipt.currentSha256));
    assert.throws(() => resolver(path, '0'.repeat(64)), /Broken merged-Tantalus-to-AVP host source chain/);
  }
  const view = xenoTrialsTantalusJoinRuntimeSourcesV206({ [path]: receipt.previousSha256, unrelated: 'historical' });
  assert.deepEqual(view, { [path]: reviewedAliensIncomingDigest20261125(path, receipt.currentSha256), unrelated: 'historical' });
  assert.deepEqual(xenoTrialsTantalusJoinRuntimeSourcesV206(view), view);
  assert.throws(() => xenoTrialsTantalusJoinRuntimeSourcesV206({ [path]: '0'.repeat(64) }), /Incorrect AVP host runtime view predecessor/);
});

test('both audit terminals reject a further changed byte in every integration successor', () => {
  for (const verify of [verifyTantalusAliens1986V188, verifyXenoAliens1986V206]) {
    assert.deepEqual(verify(), { baselineCommit: '001a20bdc0f9f1a3c835e84d8f3c9434bc159330', successors: 16,
      historicalResultsTransferred: false });
    for (const path of Object.keys(TANTALUS_PRIORITIES_ALIENS1986_JOIN_V188.successors)) {
      const changed = Buffer.from(sourceBytes(path)); changed[changed.length - 1] ^= 1;
      assert.throws(() => verify(candidate => candidate === path ? changed : sourceBytes(candidate)),
        error => error.message.includes('Unreviewed Aliens 1986 integration bytes: ' + path));
    }
  }
  for (const verify of [verifyTantalusFiorinaV188, verifyXenoFiorinaV206]) {
    assert.deepEqual(verify(), { baselineCommit: '001a20bdc0f9f1a3c835e84d8f3c9434bc159330',
      sourceCommit: '38a4a2272ec48a9cd5011f8a0055caaca6ab0774', successors: 5, historicalResultsTransferred: false });
    for (const path of Object.keys(TANTALUS_PRIORITIES_FIORINA_JOIN_V188.successors)) {
      const changed = Buffer.from(sourceBytes(path)); changed[changed.length - 1] ^= 1;
      assert.throws(() => verify(candidate => candidate === path ? changed : sourceBytes(candidate)),
        error => error.message.includes('Unreviewed inherited Fiorina bytes: ' + path));
    }
  }
});

test('the complete pre-integration declarations stay byte-identical and both historical chains use only the reviewed common terminal', () => {
  for (const [path, start, expected] of [
    ['scripts/audit-tantalus-priorities-v188.mjs', 'export const TANTALUS_PRIORITIES_BASELINE_V188',
      '193902152e4e5a352f8ee22503047d618a7d3e19001639dea6bdc2e22d704f0c'],
    ['scripts/audit-xeno-production-assets-v206.mjs', 'export const XENO_PRODUCTION_ASSETS_BASELINE_V206',
      '55e71be67a26c0e81b4196dbd0aa6a5e513a3ae5e9c00796eb3630d2b951e405'],
  ]) {
    const source = sourceBytes(path).toString();
    const first = source.indexOf(start), last = source.indexOf('// BEGIN ALIENS 1986 INTEGRATION RECEIPTS');
    assert.ok(first >= 0 && last > first, path);
    assert.equal(hash(source.slice(first, last)), expected, path);
    assert.deepEqual([...source.matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g)].map(match => match[1]),
      ['./audit-dlc-avp-2004-20261125.mjs']);
  }
});

test('the actual recovered corpus and runtime match all reviewed bytes', async () => {
  const result = await verifyAliens1986DlcAdmissions(root);
  assert.equal(result.recoveredFiles, 1159);
  assert.equal(result.recoveredBytes, 135643835);
  assert.equal(result.runtimeFiles, 2);
  assert.equal(result.manifestSha256, ALIENS1986_RECOVERY_MANIFEST_SHA256);
});

test('every recovered source file and directory is admitted only in source', () => {
  const inventory = reviewedAliens1986Recovery();
  for (const [path] of inventory.files) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
  }
  for (const path of inventory.directories) {
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), true, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true, built: true }), false, path);
  }
  for (const path of [...ALIENS1986_SOURCE_ONLY_FILES, ...ALIENS1986_SPRITE_SOURCE_ONLY_FILES_V115, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V116, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V117, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V118, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V119, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V120, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V121, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V122, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V123]) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
  }
});

test('the runtime admits exactly two HTML files without admitting private folders', () => {
  for (const path of ALIENS1986_RUNTIME_FILES) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), true, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
  }
  for (const path of [
    'modules/aliens-1986/unlisted.md', ALIENS1986_RECOVERY_ROOT + '/report/private.txt',
    ALIENS1986_RUNTIME_ROOT + '/report/qa.json', ALIENS1986_RUNTIME_ROOT + '/notes.html',
    ALIENS1986_RUNTIME_ROOT + '/index.html/child', 'modules/unknown/private.md',
    'docs/development/ALIENS_1986_GITHUB_INTEGRATION_20261125.private.json',
  ]) for (const built of [false, true]) {
    assert.equal(isPublicDistributionPathV86(path, { built }), false, path);
    assert.equal(isPublicDistributionPathV86(path, { built, directory: true }), false, path);
  }
  assert.equal(publicAliens1986DlcPathAdmission('src/app.js'), null);
});

test('V117 admits exactly seven PNGs and two child directories in source and build', async () => {
  const prefix = 'assets/dlc/aliens-1986/v117';
  assert.equal(ALIENS1986_RASTER_ASSET_ROOT_V117, prefix);
  assert.deepEqual(ALIENS1986_RASTER_ASSET_FILES_V117, [
    prefix + '/architecture/door-leaf-damaged.png',
    prefix + '/architecture/door-leaf-reinforced.png',
    prefix + '/architecture/door-leaf-breached.png',
    prefix + '/props/meal-tray-food.png',
    prefix + '/props/supply-case-medical-empty.png',
    prefix + '/props/supply-case-ammo-closed.png',
    prefix + '/props/supply-case-ammo-empty.png',
  ]);
  assert.deepEqual(ALIENS1986_RASTER_ASSET_DIRECTORIES_V117, [prefix, prefix + '/architecture', prefix + '/props']);
  for (const built of [false, true]) {
    for (const path of ALIENS1986_RASTER_ASSET_FILES_V117) {
      assert.equal(isPublicDistributionPathV86(path, { built }), true, path);
      assert.equal(isPublicDistributionPathV86(path, { built, directory: true }), false, path);
    }
    for (const path of ALIENS1986_RASTER_ASSET_DIRECTORIES_V117) {
      assert.equal(isPublicDistributionPathV86(path, { built, directory: true }), true, path);
      assert.equal(isPublicDistributionPathV86(path, { built }), false, path);
    }
    for (const path of [
      prefix + '/unreviewed.png', prefix + '/props/unreviewed.png', prefix + '/other/extra.webp',
      prefix + '/other', prefix + '/props/nested', prefix + '/props/door-leaf-damaged.png',
      prefix + '/architecture/door-leaf-damaged.webp', prefix + '/architecture/door-leaf-damaged.png/child',
      prefix + '/architecture/DOOR-LEAF-DAMAGED.png', prefix + '//props/meal-tray-food.png',
      prefix + '/props/./meal-tray-food.png', prefix + '/props/../meal-tray-food.png',
    ]) {
      assert.equal(publicAliens1986DlcPathAdmission(path, { built }), false, path);
      assert.equal(isPublicDistributionPathV86(path, { built }), false, path);
      assert.equal(isPublicDistributionPathV86(path, { built, directory: true }), false, path);
    }
    const base = JSON.parse(await readFile(join(root, MANIFEST_PATH_V116), 'utf8'));
    for (const asset of base.assets) assert.equal(isPublicDistributionPathV86(asset.path, { built }), true, asset.path);
  }
});

test('V118 admits only eight props and three available sentry images in source and build', () => {
  const prefix = 'assets/dlc/aliens-1986/v118';
  const expected = [
    'props/engineering-case-stocked.png', 'props/gateway-inquiry-display.png',
    'props/service-control-pedestal.png', 'props/medical-counter-terminal.png',
    'props/optics-calibration-terminal.png', 'props/valve-indicator-panel.png',
    'props/sulaco-briefing-terminal.png', 'props/operations-table-terminal.png',
    'equipment/sentry-aim-front-right.png', 'equipment/sentry-aim-rear-right.png',
    'equipment/sentry-aim-rear.png',
  ].map(path => prefix + '/' + path);
  assert.equal(ALIENS1986_RASTER_ASSET_ROOT_V118, prefix);
  assert.deepEqual(ALIENS1986_RASTER_ASSET_FILES_V118, expected);
  assert.deepEqual(ALIENS1986_RASTER_ASSET_DIRECTORIES_V118, [prefix, prefix + '/props', prefix + '/equipment']);
  for (const built of [false, true]) {
    for (const path of expected) {
      assert.equal(isPublicDistributionPathV86(path, { built }), true, path);
      assert.equal(isPublicDistributionPathV86(path, { built, directory: true }), false, path);
    }
    for (const path of ALIENS1986_RASTER_ASSET_DIRECTORIES_V118) {
      assert.equal(isPublicDistributionPathV86(path, { built, directory: true }), true, path);
      assert.equal(isPublicDistributionPathV86(path, { built }), false, path);
    }
    for (const path of [
      prefix + '/unreviewed.png', prefix + '/props/unreviewed.png', prefix + '/equipment/sentry-aim-front.png',
      prefix + '/props/sentry-aim-rear.png', prefix + '/equipment/gateway-inquiry-display.png',
      prefix + '/props/nested', prefix + '/other', prefix + '/props/gateway-inquiry-display.webp',
      prefix + '/props/GATEWAY-INQUIRY-DISPLAY.png', prefix + '//props/gateway-inquiry-display.png',
      prefix + '/props/./gateway-inquiry-display.png', prefix + '/props/../gateway-inquiry-display.png',
    ]) {
      assert.equal(publicAliens1986DlcPathAdmission(path, { built }), false, path);
      assert.equal(isPublicDistributionPathV86(path, { built }), false, path);
      assert.equal(isPublicDistributionPathV86(path, { built, directory: true }), false, path);
    }
  }
});

test('a modified manifest cannot authorize its own changed bytes', () => {
  const originalManifest = encoded(fixtureManifest());
  const changed = fixtureManifest(); changed.files[0].sha256 = 'f'.repeat(64);
  assert.throws(() => compileAliens1986RecoveryManifest(encoded(changed), hash(originalManifest)), /Unreviewed/);
});

test('unsafe paths, duplicates, directory collisions and wrong totals are rejected', () => {
  for (const path of ['../escape', '/absolute', 'dot/./file', 'empty//file', 'back\\slash', 'null\0byte']) {
    const manifest = fixtureManifest(); manifest.files[0].path = path;
    const bytes = encoded(manifest);
    assert.throws(() => compileAliens1986RecoveryManifest(bytes, hash(bytes)), /Unsafe/);
  }
  const duplicate = fixtureManifest(); duplicate.files.push({ ...duplicate.files[0] });
  const duplicateBytes = encoded(duplicate);
  assert.throws(() => compileAliens1986RecoveryManifest(duplicateBytes, hash(duplicateBytes)), /Duplicate/);
  const collision = fixtureManifest(); collision.files.push({ ...collision.files[0], path: member + '/child' });
  collision.fileCount = 2; collision.uncompressedBytes *= 2;
  const collisionBytes = encoded(collision);
  assert.throws(() => compileAliens1986RecoveryManifest(collisionBytes, hash(collisionBytes)), /collision/);
  for (const field of ['fileCount', 'uncompressedBytes']) {
    const manifest = fixtureManifest(); manifest[field] += 1; const bytes = encoded(manifest);
    assert.throws(() => compileAliens1986RecoveryManifest(bytes, hash(bytes)), /count differs/);
  }
});

test('a changed recovered file is rejected even if its size is unchanged', async t => {
  const { directory, expectedSha256 } = await fixture(t);
  await writeFile(join(directory, ALIENS1986_RECOVERY_ROOT, member), Buffer.alloc(original.length, 120));
  await assert.rejects(verifyAliens1986DlcAdmissions(directory, { expectedSha256 }), /Changed.*bytes/);
});

test('omissions and unlisted files cannot pass the recovery inventory', async t => {
  const { directory, expectedSha256 } = await fixture(t);
  const source = join(directory, ALIENS1986_RECOVERY_ROOT, member);
  await rm(source);
  await assert.rejects(verifyAliens1986DlcAdmissions(directory, { expectedSha256 }), /Missing/);
  await writeFile(source, original);
  await writeFile(join(directory, ALIENS1986_RECOVERY_ROOT, 'unlisted.md'), 'private fixture');
  await assert.rejects(verifyAliens1986DlcAdmissions(directory, { expectedSha256 }), /Unlisted/);
});

test('recovered file and directory symlinks are rejected', async t => {
  const { directory, expectedSha256 } = await fixture(t);
  const source = join(directory, ALIENS1986_RECOVERY_ROOT, member), outside = join(directory, 'outside.txt');
  await writeFile(outside, original); await rm(source); await symlink(outside, source);
  await assert.rejects(verifyAliens1986DlcAdmissions(directory, { expectedSha256 }), /symlink/);
  await rm(source); await writeFile(source, original);
  await symlink(dirname(outside), join(directory, ALIENS1986_RECOVERY_ROOT, 'linked'));
  await assert.rejects(verifyAliens1986DlcAdmissions(directory, { expectedSha256 }), /symlink/);
});

test('changed game bytes and an additional runtime file are rejected', async t => {
  const { directory } = await fixture(t);
  const game = join(directory, ALIENS1986_RUNTIME_ROOT, 'game.html');
  const originalGame = await readFile(game), changedGame = Buffer.from(originalGame);
  changedGame[changedGame.length - 1] ^= 1;
  await writeFile(game, changedGame);
  await assert.rejects(verifyAliens1986Runtime(directory), /Changed.*runtime bytes/);
  await writeFile(game, originalGame);
  await writeFile(join(directory, ALIENS1986_RUNTIME_ROOT, 'private.json'), '{}');
  await assert.rejects(verifyAliens1986Runtime(directory), /Unapproved/);
});

test('a built tree rejects the recovered corpus even when its files are valid', async t => {
  const { directory } = await fixture(t);
  await assert.rejects(verifyAliens1986DlcAdmissions(directory, { built: true }), /must not be present/);
  await rm(join(directory, 'modules'), { recursive: true });
  await assert.rejects(verifyAliens1986DlcAdmissions(directory, { built: true }), /Changed Aliens 1986 runtime/);
});

test('the builder binds presentation V132 with all 174 prior assets as an exact prefix', async t => {
  const output = await temp(t);
  const originalHtml = await readFile(join(root, ALIENS1986_RUNTIME_ROOT, 'game.html'));
  const derivative = await renderAliens1986RasterV116({ root });
  const result = await buildAliens1986Dlc(root, output);
  assert.equal(result.runtimeFiles, 2);
  assert.equal(result.rasterRevision, 116);
  assert.equal(result.rasterAssetRevision, 132);
  assert.equal(result.rasterExtensionRevision, 132);
  const registry131=parseAliens1986RegistryV116(derivative.html).registry;
  assert.equal(derivative.presentationExtensionRevision,132);
  assert.equal(registry131['v131/raster-furniture-v131.mjs'].source,await readFile(join(root,'modules/aliens-1986/v131/raster-furniture-v131.mjs'),'utf8'));
  assert.deepEqual(registry131['v131/raster-furniture-v131.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'});
  assert.equal(registry131['preview/renderer.mjs'].source.split('installRasterFurnitureV131(Renderer,').length,2);
  assert.ok(registry131['preview/renderer.mjs'].source.lastIndexOf('installRasterFurnitureV131(Renderer,')>registry131['preview/renderer.mjs'].source.lastIndexOf('installRasterDoorStatesV130(Renderer,'));
  assert.equal(result.rasterAssets, 183);
  assert.equal(result.rasterAssets, derivative.assets.length);
  assert.equal(result.gameSha256, derivative.sha256);
  assert.deepEqual((await readdir(output)).sort(), ['assets', 'dlc']);
  assert.deepEqual((await readdir(join(output, ALIENS1986_RUNTIME_ROOT))).sort(), ['game.html', 'index.html']);
  assert.deepEqual(await readFile(join(output, ALIENS1986_RUNTIME_ROOT, 'index.html')),
    await readFile(join(root, ALIENS1986_RUNTIME_ROOT, 'index.html')));
  assert.equal(await readFile(join(output, ALIENS1986_RUNTIME_ROOT, 'game.html'), 'utf8'), derivative.html);
  assert.deepEqual(await readFile(join(root, ALIENS1986_RUNTIME_ROOT, 'game.html')), originalHtml);
  for (const asset of derivative.assets) assert.equal(hash(await readFile(join(output, asset.path))), asset.sha256);
  const baseManifest = JSON.parse(await readFile(join(root, MANIFEST_PATH_V116), 'utf8'));
  assert.deepEqual(derivative.assets.slice(0, 123), baseManifest.assets.map(({ id, path, sha256, bytes }) => ({ id, path, sha256, bytes })));
  const previousManifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V117), 'utf8'));
  assert.deepEqual(derivative.assets.slice(123, 130), previousManifest.assets.map(({ id, path, sha256, bytes }) => ({ id, path, sha256, bytes })));
  const v118Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V118), 'utf8'));
  const v119Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V119), 'utf8'));
  assert.deepEqual(derivative.assets.slice(130, 141), v118Manifest.assets.map(({ id, path, sha256, bytes }) => ({ id, path, sha256, bytes })));
  assert.deepEqual(derivative.assets.slice(141, 147), v119Manifest.assets.map(({ id, path, sha256, bytes }) => ({ id, path, sha256, bytes })));
  const v120Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V120), 'utf8'));
  const v121Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V121), 'utf8'));
  assert.deepEqual(derivative.assets.slice(151,155),v121Manifest.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  assert.deepEqual(derivative.assets.slice(147, 151), v120Manifest.assets.map(({ id, path, sha256, bytes }) => ({ id, path, sha256, bytes })));
  const v122Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V122), 'utf8'));
  const v123Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V123), 'utf8'));
  assert.deepEqual(derivative.assets.slice(155,164),v122Manifest.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  assert.deepEqual(derivative.assets.slice(164,166),v123Manifest.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  const v124Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V124), 'utf8'));
  const v126Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V126), 'utf8'));
  assert.deepEqual(derivative.assets.slice(166,169),v124Manifest.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  assert.deepEqual(derivative.assets.slice(169,170),v126Manifest.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  const v127Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V127), 'utf8'));
  assert.deepEqual(derivative.assets.slice(170,172),v127Manifest.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  const v130Manifest = JSON.parse(await readFile(join(root, SUPPLEMENT_PATH_V130), 'utf8'));
  assert.equal(derivative.assets.slice(0, 172).length, 172);
  assert.deepEqual(derivative.assets.slice(172,174), v130Manifest.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  assert.deepEqual(derivative.assets.slice(172,174).map(asset=>asset.id), ['door-frame-damaged', 'door-frame-reinforced']);
  const frames = JSON.parse(await readFile(join(root,'docs/development/ALIENS1986_FRAMES_PASS16.json'),'utf8'));
  assert.deepEqual(derivative.assets.slice(174),frames.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  for (const asset of [derivative.assets[174],derivative.assets[172], derivative.assets[173], derivative.assets[0], derivative.assets[123], derivative.assets[130], derivative.assets[141], derivative.assets[147], derivative.assets[151], derivative.assets[155], derivative.assets[164], derivative.assets[166], derivative.assets[169], derivative.assets[170], derivative.assets[171]]) {
    const bytes = await readFile(join(output, asset.path));
    await writeFile(join(output, asset.path), Buffer.from('unreviewed raster change'));
    await assert.rejects(verifyAliens1986Runtime(output, { built: true }), /Changed Aliens 1986 raster bytes/);
    await writeFile(join(output, asset.path), bytes);
  }
  // Direct runtime verification must reject additions even when the global
  // distribution-path check is not called, for source and derived HTML alike.
  for (const built of [true, false]) {
    await writeFile(join(output, ALIENS1986_RUNTIME_ROOT, 'game.html'), built ? derivative.html : originalHtml);
    const extra = join(output, ALIENS1986_RASTER_ASSET_ROOT_V117, 'props/unreviewed.png');
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V117[0]), extra);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V117 raster member/);
    await rm(extra);
    const extraDirectory = join(output, ALIENS1986_RASTER_ASSET_ROOT_V117, 'other');
    await mkdir(extraDirectory);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V117 raster member/);
    await rm(extraDirectory, { recursive: true });
    const missing = join(output, ALIENS1986_RASTER_ASSET_FILES_V117[0]);
    await rm(missing);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Missing Aliens 1986 V117 raster member/);
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V117[0]), missing);
    const extraV118 = join(output, ALIENS1986_RASTER_ASSET_ROOT_V118, 'props/unreviewed.png');
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V118[0]), extraV118);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V118 raster member/);
    await rm(extraV118);
    const directoryV118 = join(output, ALIENS1986_RASTER_ASSET_ROOT_V118, 'other');
    await mkdir(directoryV118);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V118 raster member/);
    await rm(directoryV118, { recursive: true });
    const missingV118 = join(output, ALIENS1986_RASTER_ASSET_FILES_V118[0]);
    await rm(missingV118);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Missing Aliens 1986 V118 raster member/);
    await symlink(join(root, ALIENS1986_RASTER_ASSET_FILES_V118[0]), missingV118);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Aliens 1986 V118 raster symlink/);
    await rm(missingV118);
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V118[0]), missingV118);
    const extraV120 = join(output, ALIENS1986_RASTER_ASSET_ROOT_V120, 'furniture/unreviewed.png');
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V120[0]), extraV120);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V120 raster member/);
    await rm(extraV120);
    const directoryV120 = join(output, ALIENS1986_RASTER_ASSET_ROOT_V120, 'other');
    await mkdir(directoryV120);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V120 raster member/);
    await rm(directoryV120, { recursive: true });
    const missingV120 = join(output, ALIENS1986_RASTER_ASSET_FILES_V120[0]);
    await rm(missingV120);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Missing Aliens 1986 V120 raster member/);
    await symlink(join(root, ALIENS1986_RASTER_ASSET_FILES_V120[0]), missingV120);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Aliens 1986 V120 raster symlink/);
    await rm(missingV120);
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V120[0]), missingV120);
    const extraV121 = join(output, ALIENS1986_RASTER_ASSET_ROOT_V121, 'furniture/unreviewed.png');
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V121[0]), extraV121);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V121 raster member/);
    await rm(extraV121);
    const directoryV121 = join(output, ALIENS1986_RASTER_ASSET_ROOT_V121, 'other');
    await mkdir(directoryV121);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V121 raster member/);
    await rm(directoryV121, { recursive: true });
    const missingV121 = join(output, ALIENS1986_RASTER_ASSET_FILES_V121[0]);
    await rm(missingV121);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Missing Aliens 1986 V121 raster member/);
    await symlink(join(root, ALIENS1986_RASTER_ASSET_FILES_V121[0]), missingV121);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Aliens 1986 V121 raster symlink/);
    await rm(missingV121);
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V121[0]), missingV121);
    const extraV122 = join(output, ALIENS1986_RASTER_ASSET_ROOT_V122, 'exteriors/unreviewed.png');
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V122[0]), extraV122);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V122 raster member/);
    await rm(extraV122);
    const missingV122 = join(output, ALIENS1986_RASTER_ASSET_FILES_V122[0]);
    await rm(missingV122);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Missing Aliens 1986 V122 raster member/);
    await symlink(join(root, ALIENS1986_RASTER_ASSET_FILES_V122[0]), missingV122);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Aliens 1986 V122 raster symlink/);
    await rm(missingV122);
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V122[0]), missingV122);
    const extraV123 = join(output, ALIENS1986_RASTER_ASSET_ROOT_V123, 'equipment/unreviewed.png');
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V123[0]), extraV123);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Unapproved Aliens 1986 V123 raster member/);
    await rm(extraV123);
    const missingV123 = join(output, ALIENS1986_RASTER_ASSET_FILES_V123[1]);
    await rm(missingV123);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Missing Aliens 1986 V123 raster member/);
    await symlink(join(root, ALIENS1986_RASTER_ASSET_FILES_V123[1]), missingV123);
    await assert.rejects(verifyAliens1986Runtime(output, { built }), /Aliens 1986 V123 raster symlink/);
    await rm(missingV123);
    await cp(join(root, ALIENS1986_RASTER_ASSET_FILES_V123[1]), missingV123);
    assert.equal((await verifyAliens1986Runtime(output, { built })).rasterAssets, 183);
  }
});

test('the builder rejects a linked output before copying files through it', async t => {
  const parent = await temp(t), outside = await temp(t), output = join(parent, 'linked');
  await symlink(outside, output);
  await assert.rejects(buildAliens1986Dlc(root, output), /Invalid DLC build directory/);
  assert.deepEqual(await readdir(outside), []);
});


test('each reviewed presentation input rejects changed bytes without rewriting the original inventory', async t => {
  const output = await temp(t);
  const paths = [...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V116), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V117), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V118), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V119), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V120), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V121), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V122), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V123), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V124), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V125), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V126), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V127), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V128), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V129), ...Object.keys(ALIENS1986_RASTER_SOURCE_SHA256_V130)];
  for (const path of paths) {
    await mkdir(dirname(join(output, path)), { recursive: true });
    await cp(join(root, path), join(output, path));
  }
  assert.deepEqual(await verifyAliens1986RasterSourcesV116(output), { presentationSources: paths.length });
  for (const path of paths) {
    const original = await readFile(join(output, path));
    await writeFile(join(output, path), Buffer.concat([original, Buffer.from('\n/* unreviewed */')]));
    await assert.rejects(verifyAliens1986RasterSourcesV116(output), /Changed Aliens 1986 presentation source/);
    await writeFile(join(output, path), original);
  }
});

test('unknown V116/V117/V118 source siblings and built presentation sources are refused', () => {
  for (const path of [
    'modules/aliens-1986/v116/unreviewed.mjs',
    'docs/development/aliens-1986-sprites-v116/private.json',
    'docs/development/aliens-1986-sprites-v117/private.json',
    'docs/development/aliens-1986-sprites-v117/unreviewed/manifest.json',
    'modules/aliens-1986/v118/unreviewed.mjs',
    'docs/development/aliens-1986-sprites-v118/private.json',
    'docs/development/aliens-1986-sprites-v118/unreviewed/manifest.json',
  ]) {
    assert.equal(publicAliens1986DlcPathAdmission(path), false);
    assert.equal(publicAliens1986DlcPathAdmission(path, { built: true }), false);
  }
  for (const path of [...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V116, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V117, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V118, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V119, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V120, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V121, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V122, ...ALIENS1986_RASTER_SOURCE_ONLY_FILES_V123]) {
    assert.equal(publicAliens1986DlcPathAdmission(path, { built: true }), false);
  }
});

test('V117 continues only the derivation tool and keeps every historical V116 pin', async () => {
  assert.equal(ALIENS1986_RASTER_BASELINE_V117, '5f38b7bad2c6401424b23fda11aeb86068f0f354');
  const path = 'scripts/derive-aliens1986-raster-v116.mjs';
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V117), [path]);
  assert.equal(ALIENS1986_RASTER_SOURCE_SHA256_V116[path], '2dbd40d44678f028c865ea03bc99bfc020adce38b5f8465294949f745ad76434');
  for (const [member, previous] of Object.entries(ALIENS1986_RASTER_SOURCE_SHA256_V116)) {
    const expected = member === path ? '3b053e26bc98a62b9332554b31e28a7f40172e7e0337e94c45c9eab5551a328a' : hash(await readFile(join(root, member)));
    assert.equal(reviewedAliens1986RasterDigestV117(member, previous), expected);
  }
  for (const forged of ['0'.repeat(64), ALIENS1986_RASTER_SOURCE_SUCCESSORS_V117[path].currentSha256]) {
    assert.throws(() => reviewedAliens1986RasterDigestV117(path, forged), /Broken Aliens 1986 presentation predecessor/);
  }
  assert.equal(reviewedAliens1986RasterDigestV117('src/unrelated.js', 'unchanged'), 'unchanged');
});

test('V118 continues the V117 derivation receipt without rewriting either predecessor', async () => {
  const path = 'scripts/derive-aliens1986-raster-v116.mjs';
  assert.equal(ALIENS1986_RASTER_BASELINE_V118, '07ee99d56480780044c74d4f1eb11f31b07fef13');
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V118), [path]);
  assert.equal(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V118[path].previousSha256, '3b053e26bc98a62b9332554b31e28a7f40172e7e0337e94c45c9eab5551a328a');
  for (const [member, original] of Object.entries(ALIENS1986_RASTER_SOURCE_SHA256_V116)) {
    const predecessor = reviewedAliens1986RasterDigestV117(member, original);
    const expected = member === path ? 'd3eb1ff332474cb961e11bc9b97f37b4be25caba137a0afb7f06f62dd47b7433' : hash(await readFile(join(root, member)));
    assert.equal(reviewedAliens1986RasterDigestV118(member, predecessor), expected);
  }
  for (const forged of ['0'.repeat(64), ALIENS1986_RASTER_SOURCE_SHA256_V116[path], ALIENS1986_RASTER_SOURCE_SUCCESSORS_V118[path].currentSha256]) {
    assert.throws(() => reviewedAliens1986RasterDigestV118(path, forged), /Broken Aliens 1986 V118 presentation predecessor/);
  }
  assert.equal(reviewedAliens1986RasterDigestV118('src/unrelated.js', 'unchanged'), 'unchanged');
  assert.equal(hash(await readFile(join(root, SUPPLEMENT_PATH_V117))), SUPPLEMENT_SHA256_V117);
});

test('the seven V117 records extend the immutable V116 manifest without collisions or substitutions', async () => {
  const baseText = await readFile(join(root, MANIFEST_PATH_V116), 'utf8');
  const supplementText = await readFile(join(root, SUPPLEMENT_PATH_V117), 'utf8');
  const base = JSON.parse(baseText), supplement = JSON.parse(supplementText);
  const merged = compileAliens1986RasterSupplementV117(baseText, supplementText);
  assert.equal(hash(baseText), MANIFEST_SHA256_V116);
  assert.equal(merged.baseAssetCount, 123);
  assert.equal(merged.supplementAssetCount, 7);
  assert.equal(merged.entries.length, 130);
  assert.deepEqual(merged.assets.slice(0, 123), base.assets);
  assert.deepEqual(merged.assets.slice(123).map(asset => asset.id).sort(), [...SUPPLEMENT_IDS_V117].sort());
  assert.deepEqual(merged.assets.slice(123).map(asset => asset.path).sort(), [...ALIENS1986_RASTER_ASSET_FILES_V117].sort());
  assert.equal(new Set(merged.assets.map(asset => asset.id)).size, 130);
  assert.equal(new Set(merged.assets.map(asset => asset.path)).size, 130);
  assert.throws(() => compileAliens1986RasterSupplementV117(baseText + ' ', supplementText), /immutable hash/);
  for (const mutate of [
    value => { value.baseManifest.sha256 = '0'.repeat(64); },
    value => { value.counts.total++; },
    value => { value.assets[0].id = base.assets[0].id; },
    value => { value.assets[0].id = value.assets[1].id; },
    value => { value.assets[0].path = base.assets[0].path; },
    value => { value.assets[0].path = value.assets[1].path; },
    value => { value.assets[0].path = 'assets/dlc/aliens-1986/v117/../escape.png'; },
    value => { value.assets[0].path = 'assets/dlc/aliens-1986/v117//alias.png'; },
    value => { value.assets[0].runtimeEligible = false; },
    value => { value.assets[0].sha256 = 'unreviewed'; },
    value => { value.assets.pop(); },
  ]) {
    const changed = structuredClone(supplement); mutate(changed);
    assert.throws(() => compileAliens1986RasterSupplementV117(baseText, JSON.stringify(changed)));
  }
});

test('V118 appends eleven reviewed records to two byte-identical predecessor manifests', async () => {
  const baseText = await readFile(join(root, MANIFEST_PATH_V116), 'utf8');
  const previousText = await readFile(join(root, SUPPLEMENT_PATH_V117), 'utf8');
  const supplementText = await readFile(join(root, SUPPLEMENT_PATH_V118), 'utf8');
  const previous = compileAliens1986RasterSupplementV117(baseText, previousText);
  const supplement = JSON.parse(supplementText), merged = compileAliens1986RasterSupplementV118(baseText, previousText, supplementText);
  assert.equal(merged.baseAssetCount, 130); assert.equal(merged.supplementAssetCount, 11);
  assert.equal(merged.entries.length, 141);
  assert.deepEqual(merged.assets.slice(0, 130), previous.assets);
  assert.deepEqual(merged.assets.slice(130).map(asset => asset.id).sort(), [...SUPPLEMENT_IDS_V118].sort());
  assert.deepEqual(merged.assets.slice(130).map(asset => asset.path).sort(), [...ALIENS1986_RASTER_ASSET_FILES_V118].sort());
  assert.equal(new Set(merged.assets.map(asset => asset.id)).size, 141);
  assert.equal(new Set(merged.assets.map(asset => asset.path)).size, 141);
  assert.equal(merged.assets.some(asset => asset.id === 'sentry-aim-front'), false);
  assert.throws(() => compileAliens1986RasterSupplementV118(baseText + ' ', previousText, supplementText), /immutable hash/);
  assert.throws(() => compileAliens1986RasterSupplementV118(baseText, previousText + ' ', supplementText), /immutable hash/);
  for (const mutate of [
    value => { value.baseManifests[0].sha256 = '0'.repeat(64); },
    value => { value.baseManifests[1].sha256 = '0'.repeat(64); },
    value => { value.baseManifests.reverse(); },
    value => { value.baseManifests[1].assetCount = 8; },
    value => { value.baseManifests.pop(); },
    value => { value.counts.base = 123; },
    value => { value.counts.added = 12; },
    value => { value.counts.total = 142; },
    value => { value.presentationVersion = 116; },
    value => { value.assets[0].id = previous.assets[0].id; },
    value => { value.assets[0] = { ...value.assets[1] }; },
    value => { value.assets[0].path = previous.assets[0].path; },
    value => { value.assets[0].path = 'assets/dlc/aliens-1986/v118/equipment/engineering-case-stocked.png'; },
    value => { value.assets[0].path = 'assets/dlc/aliens-1986/v118/props/nested/engineering-case-stocked.png'; },
    value => { value.assets[0].id = 'sentry-aim-front'; value.assets[0].path = 'assets/dlc/aliens-1986/v118/equipment/sentry-aim-front.png'; },
    value => { value.assets[0].runtimeEligible = false; },
    value => { value.assets[0].sha256 = 'unreviewed'; },
    value => { value.assets[0].bytes = 0; },
    value => { value.assets[0].bbox = [0, 0, 0, 0]; },
    value => { value.assets.pop(); },
  ]) {
    const changed = structuredClone(supplement); mutate(changed);
    assert.throws(() => compileAliens1986RasterSupplementV118(baseText, previousText, JSON.stringify(changed)));
  }
});

// Focused lifecycle stubs complement the separate served-browser journey.
test('Aliens and Fleuve buttons remain optional, independent and available to keyboard navigation', () => {
  const button = () => ({ hidden: false, disabled: false });
  const context = { continueButton: button(), newButton: button(), forgeButton: button(), optionsButton: button() };
  const buttons = () => TitleScreenController.prototype.menuButtons.call(context);
  assert.deepEqual(buttons(), [context.continueButton, context.newButton, context.forgeButton, context.optionsButton]);
  context.riverOfPainButton = button();
  context.aliens1986Button = button();
  // Tantalus order: Fleuve before Frontier Forge, Aliens after it (merged title menu).
  assert.deepEqual(buttons(), [context.continueButton, context.newButton, context.riverOfPainButton, context.forgeButton, context.aliens1986Button, context.optionsButton]);
  context.aliens1986Button.hidden = true;
  assert.equal(buttons().includes(context.aliens1986Button), false);
  assert.equal(buttons().includes(context.riverOfPainButton), true);
  context.aliens1986Button.hidden = false;
  context.aliens1986Button.disabled = true;
  assert.equal(buttons().includes(context.aliens1986Button), false);
});

test('Aliens navigation cancels pending new-game confirmation and never calls the Fleuve action', t => {
  const calls = [], timer = setTimeout(() => {}, 60000);
  t.after(() => clearTimeout(timer));
  const context = {
    root: { hidden: false }, state: 'menu', confirmTimer: timer,
    confirmSave: { profile: 7 }, confirmRecovery: { profile: 7 },
    newButton: { dataset: { confirm: 'true' }, textContent: 'Confirmation fixture' },
    onRiverOfPain() { assert.fail('Aliens invoked the Fleuve callback'); },
    onDlc() { assert.fail('Aliens invoked the Extensions callback'); },
    onAliens1986() {
      assert.equal(this.confirmTimer, 0);
      assert.equal(this.confirmSave, null);
      assert.equal(this.confirmRecovery, null);
      assert.equal(this.newButton.dataset.confirm, 'false');
      calls.push('navigate');
    },
    cancelNewTimelineConfirmation() {
      calls.push('cancel');
      TitleScreenController.prototype.cancelNewTimelineConfirmation.call(this);
    },
  };
  assert.equal(TitleScreenController.prototype.openAliens1986.call(context), true);
  assert.deepEqual(calls, ['cancel', 'navigate']);
  for (const [state, hidden] of [['idle', false], ['menu', true], ['exiting', false]]) {
    context.state = state; context.root.hidden = hidden;
    assert.equal(TitleScreenController.prototype.openAliens1986.call(context), false);
  }
  assert.deepEqual(calls, ['cancel', 'navigate']);
  context.state = 'menu'; context.root.hidden = false;
  context.onAliens1986 = () => false;
  assert.equal(TitleScreenController.prototype.openAliens1986.call(context), false);
  assert.equal(context.state, 'menu');
  context.onAliens1986 = null;
  assert.equal(TitleScreenController.prototype.openAliens1986.call(context), false);
});


test('V119 keeps a closed six-image tree and excludes source documents from builds', () => {
  const prefix='assets/dlc/aliens-1986/v119';
  assert.equal(ALIENS1986_RASTER_ASSET_ROOT_V119,prefix);
  assert.equal(ALIENS1986_RASTER_ASSET_FILES_V119.length,6);
  for(const built of [false,true]) {
    for(const path of ALIENS1986_RASTER_ASSET_FILES_V119)assert.equal(publicAliens1986DlcPathAdmission(path,{built}),true);
    for(const path of ALIENS1986_RASTER_ASSET_DIRECTORIES_V119)assert.equal(publicAliens1986DlcPathAdmission(path,{built,directory:true}),true);
    for(const path of [prefix+'/furniture/extra.png',prefix+'/furniture/medlab-bed.png/extra',prefix+'/other'])assert.equal(publicAliens1986DlcPathAdmission(path,{built}),false);
  }
  for(const path of ALIENS1986_RASTER_SOURCE_ONLY_FILES_V119) {
    assert.equal(publicAliens1986DlcPathAdmission(path),true);
    assert.equal(publicAliens1986DlcPathAdmission(path,{built:true}),false);
  }
  for(const path of ['modules/aliens-1986/v119/extra.mjs','docs/development/aliens-1986-sprites-v119/private.json'])assert.equal(publicAliens1986DlcPathAdmission(path),false);
});

test('V119 preserves all three manifests and rejects substituted furniture or false fidelity claims',async()=>{
  const texts=await Promise.all([MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119].map(path=>readFile(join(root,path),'utf8')));
  assert.equal(hash(texts[2]),SUPPLEMENT_SHA256_V118);
  const previous=compileAliens1986RasterSupplementV118(...texts.slice(0,3));
  const current=compileAliens1986RasterSupplementV119(...texts);
  assert.deepEqual(current.assets.slice(0,141),previous.assets);
  assert.equal(current.entries.length,147);
  assert.deepEqual(current.assets.slice(141).map(a=>a.id),[...SUPPLEMENT_IDS_V119]);
  for(let i=0;i<3;i++) {
    const changed=[...texts];changed[i]+=' ';
    assert.throws(()=>compileAliens1986RasterSupplementV119(...changed),/immutable hash/);
  }
  for(const mutate of [
    x=>x.assets.pop(),x=>x.assets[1]=x.assets[0],x=>x.counts.total=200,
    x=>x.assets[0].path='assets/dlc/aliens-1986/v119/furniture/other.png',
    x=>x.assets[0].animated=true,x=>x.assets[0].filmFidelityValidated=true,
    x=>x.baseManifests[2].sha256='0'.repeat(64),x=>x.assets[0].bbox=[0,0,0,0],
  ]) {
    const value=JSON.parse(texts[3]);mutate(value);
    assert.throws(()=>compileAliens1986RasterSupplementV119(...texts.slice(0,3),JSON.stringify(value)));
  }
});

test('V119 continues the reviewed V118 derivative without rewriting earlier receipts',async()=>{
  const path='scripts/derive-aliens1986-raster-v116.mjs';
  assert.equal(ALIENS1986_RASTER_BASELINE_V119,'5ec98a99ea1bfea30159f11ab1a698b0106ae9de');
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V119),[path]);
  assert.equal(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V119[path].previousSha256,'d3eb1ff332474cb961e11bc9b97f37b4be25caba137a0afb7f06f62dd47b7433');
  const predecessor=reviewedAliens1986RasterDigestV118(path,reviewedAliens1986RasterDigestV117(path,ALIENS1986_RASTER_SOURCE_SHA256_V116[path]));
  assert.equal(reviewedAliens1986RasterDigestV119(path,predecessor),ALIENS1986_RASTER_SOURCE_SUCCESSORS_V120[path].previousSha256);
  assert.throws(()=>reviewedAliens1986RasterDigestV119(path,'0'.repeat(64)),/Broken Aliens 1986 V119 presentation predecessor/);
  assert.equal(reviewedAliens1986RasterDigestV119('unrelated','stable'),'stable');
});

test('V120 admits four new images and exact source-only evidence paths', () => {
  const prefix='assets/dlc/aliens-1986/v120';
  assert.equal(ALIENS1986_RASTER_ASSET_ROOT_V120,prefix);
  assert.equal(ALIENS1986_RASTER_ASSET_FILES_V120.length,4);
  for(const built of [false,true]) {
    for(const path of ALIENS1986_RASTER_ASSET_FILES_V120)assert.equal(publicAliens1986DlcPathAdmission(path,{built}),true);
    for(const path of ALIENS1986_RASTER_ASSET_DIRECTORIES_V120)assert.equal(publicAliens1986DlcPathAdmission(path,{built,directory:true}),true);
    for(const path of [prefix+'/furniture/extra.png',prefix+'/furniture/utility-storage-cabinet.png/extra',prefix+'/other'])assert.equal(publicAliens1986DlcPathAdmission(path,{built}),false);
  }
  for(const path of ALIENS1986_RASTER_SOURCE_ONLY_FILES_V120) {
    assert.equal(publicAliens1986DlcPathAdmission(path),true);
    assert.equal(publicAliens1986DlcPathAdmission(path,{built:true}),false);
  }
  for(const path of ['modules/aliens-1986/v120/extra.mjs','docs/development/aliens-1986-sprites-v120/private.json'])assert.equal(publicAliens1986DlcPathAdmission(path),false);
});

test('V120 preserves all four manifests and rejects duplicate assets, changed bounds and unsupported claims',async()=>{
  const texts=await Promise.all([MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119,SUPPLEMENT_PATH_V120].map(path=>readFile(join(root,path),'utf8')));
  assert.equal(hash(texts[3]),SUPPLEMENT_SHA256_V119);
  const previous=compileAliens1986RasterSupplementV119(...texts.slice(0,4));
  const current=compileAliens1986RasterSupplementV120(...texts);
  assert.deepEqual(current.assets.slice(0,147),previous.assets);
  assert.equal(current.entries.length,151);
  assert.deepEqual(current.assets.slice(147).map(a=>a.id),[...SUPPLEMENT_IDS_V120]);
  for(let i=0;i<4;i++) {
    const changed=[...texts];changed[i]+=' ';
    assert.throws(()=>compileAliens1986RasterSupplementV120(...changed),/immutable hash/);
  }
  for(const mutate of [
    x=>x.assets.pop(),x=>x.assets[1]=x.assets[0],x=>x.counts.total=153,
    x=>x.assets[0].path='assets/dlc/aliens-1986/v120/furniture/other.png',
    x=>x.assets[0].animated=true,x=>x.assets[0].filmFidelityValidated=true,
    x=>x.assets[0].runtimeEligible=false,x=>x.assets[0].frameCount=2,
    x=>x.baseManifests[3].sha256='0'.repeat(64),x=>x.assets[0].bbox=[0,0,0,0],
  ]) {
    const value=JSON.parse(texts[4]);mutate(value);
    assert.throws(()=>compileAliens1986RasterSupplementV120(...texts.slice(0,4),JSON.stringify(value)));
  }
});

test('V120 continues only the derivative while preserving the published V119 endpoint',async()=>{
  const path='scripts/derive-aliens1986-raster-v116.mjs';
  assert.equal(ALIENS1986_RASTER_BASELINE_V120,'168b6b489af1469bde620c108c8abed06d469f88');
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V120),[path]);
  assert.equal(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V120[path].previousSha256,'63175b7a507aa2409606da368b0f75935d107a06fe97c7f28f5d62b69463dddd');
  const predecessor=reviewedAliens1986RasterDigestV119(path,reviewedAliens1986RasterDigestV118(path,reviewedAliens1986RasterDigestV117(path,ALIENS1986_RASTER_SOURCE_SHA256_V116[path])));
  assert.equal(reviewedAliens1986RasterDigestV120(path,predecessor),ALIENS1986_RASTER_SOURCE_SUCCESSORS_V121[path].previousSha256);
  assert.throws(()=>reviewedAliens1986RasterDigestV120(path,'0'.repeat(64)),/Broken Aliens 1986 V120 presentation predecessor/);
  assert.equal(reviewedAliens1986RasterDigestV120('unrelated','stable'),'stable');
});

test('V121 admits four new images and exact source-only evidence paths', () => {
  const prefix='assets/dlc/aliens-1986/v121';
  assert.equal(ALIENS1986_RASTER_ASSET_ROOT_V121,prefix);
  assert.equal(ALIENS1986_RASTER_ASSET_FILES_V121.length,4);
  for(const built of [false,true]) {
    for(const path of ALIENS1986_RASTER_ASSET_FILES_V121)assert.equal(publicAliens1986DlcPathAdmission(path,{built}),true);
    for(const path of ALIENS1986_RASTER_ASSET_DIRECTORIES_V121)assert.equal(publicAliens1986DlcPathAdmission(path,{built,directory:true}),true);
    for(const path of [prefix+'/furniture/extra.png',prefix+'/furniture/conduit-valve-plinth.png/extra',prefix+'/other'])assert.equal(publicAliens1986DlcPathAdmission(path,{built}),false);
  }
  for(const path of ALIENS1986_RASTER_SOURCE_ONLY_FILES_V121) {
    assert.equal(publicAliens1986DlcPathAdmission(path),true);
    assert.equal(publicAliens1986DlcPathAdmission(path,{built:true}),false);
  }
  for(const path of ['modules/aliens-1986/v121/extra.mjs','docs/development/aliens-1986-sprites-v121/private.json'])assert.equal(publicAliens1986DlcPathAdmission(path),false);
});

test('V121 preserves all five manifests and rejects duplicate assets, changed bounds and unsupported claims',async()=>{
  const texts=await Promise.all([MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119,SUPPLEMENT_PATH_V120,SUPPLEMENT_PATH_V121].map(path=>readFile(join(root,path),'utf8')));
  assert.equal(hash(texts[4]),SUPPLEMENT_SHA256_V120);
  const previous=compileAliens1986RasterSupplementV120(...texts.slice(0,5));
  const current=compileAliens1986RasterSupplementV121(...texts);
  assert.deepEqual(current.assets.slice(0,151),previous.assets);
  assert.equal(current.entries.length,155);
  assert.deepEqual(current.assets.slice(151).map(a=>a.id),[...SUPPLEMENT_IDS_V121]);
  for(let i=0;i<texts.length-1;i++) {
    const changed=[...texts];changed[i]+=' ';
    assert.throws(()=>compileAliens1986RasterSupplementV121(...changed),/immutable hash/);
  }
  for(const mutate of [
    x=>x.assets.pop(),x=>x.assets[1]=x.assets[0],x=>x.counts.total--,
    x=>x.assets[0].path='assets/dlc/aliens-1986/v121/furniture/other.png',
    x=>x.assets[0].animated=true,x=>x.assets[0].filmFidelityValidated=true,
    x=>x.assets[0].runtimeEligible=false,x=>x.assets[0].frameCount=2,
    x=>x.baseManifests.at(-1).sha256='0'.repeat(64),x=>x.assets[0].bbox=[0,0,0,0],
  ]) {
    const value=JSON.parse(texts.at(-1));mutate(value);
    assert.throws(()=>compileAliens1986RasterSupplementV121(...texts.slice(0,5),JSON.stringify(value)));
  }
});

test('V121 continues only the derivative while preserving the published V120 endpoint',async()=>{
  const path='scripts/derive-aliens1986-raster-v116.mjs';
  assert.equal(ALIENS1986_RASTER_BASELINE_V121,'8454b22ad739a1fc2e97d0bae4ffb23cd48162d4');
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V121),[path]);
  assert.equal(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V121[path].previousSha256,'f89c27738cdf6dca374bb2f1b4aee9734199324c6c7f1e0242eda49d5b2af189');
  const predecessor=reviewedAliens1986RasterDigestV120(path,reviewedAliens1986RasterDigestV119(path,reviewedAliens1986RasterDigestV118(path,reviewedAliens1986RasterDigestV117(path,ALIENS1986_RASTER_SOURCE_SHA256_V116[path]))));
  assert.equal(reviewedAliens1986RasterDigestV121(path,predecessor),ALIENS1986_RASTER_SOURCE_SUCCESSORS_V122[path].previousSha256);
  assert.throws(()=>reviewedAliens1986RasterDigestV121(path,'0'.repeat(64)),/Broken Aliens 1986 V121 presentation predecessor/);
  assert.equal(reviewedAliens1986RasterDigestV121('unrelated','stable'),'stable');
});


test('V122 admits nine atlas images and exact source-only evidence paths', () => {
  const prefix='assets/dlc/aliens-1986/v122';
  assert.equal(ALIENS1986_RASTER_ASSET_ROOT_V122,prefix);
  assert.equal(ALIENS1986_RASTER_ASSET_FILES_V122.length,9);
  for(const built of [false,true]) {
    for(const path of ALIENS1986_RASTER_ASSET_FILES_V122)assert.equal(publicAliens1986DlcPathAdmission(path,{built}),true);
    for(const path of ALIENS1986_RASTER_ASSET_DIRECTORIES_V122)assert.equal(publicAliens1986DlcPathAdmission(path,{built,directory:true}),true);
    for(const path of [prefix+'/exteriors/derelict-exterior.png',prefix+'/environments/unreviewed.png'])assert.equal(publicAliens1986DlcPathAdmission(path,{built}),false);
  }
  for(const path of ALIENS1986_RASTER_SOURCE_ONLY_FILES_V122) {
    assert.equal(publicAliens1986DlcPathAdmission(path),true);
    assert.equal(publicAliens1986DlcPathAdmission(path,{built:true}),false);
  }
  for(const path of ['modules/aliens-1986/v122/extra.mjs','docs/development/aliens-1986-sprites-v122/private.json'])assert.equal(publicAliens1986DlcPathAdmission(path),false);
});

test('V122 preserves six manifests and rejects altered atlas bindings or fidelity claims',async()=>{
  const texts=await Promise.all([MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119,SUPPLEMENT_PATH_V120,SUPPLEMENT_PATH_V121,SUPPLEMENT_PATH_V122].map(path=>readFile(join(root,path),'utf8')));
  assert.equal(hash(texts[5]),SUPPLEMENT_SHA256_V121);
  const previous=compileAliens1986RasterSupplementV121(...texts.slice(0,6));
  const current=compileAliens1986RasterSupplementV122(...texts);
  assert.deepEqual(current.assets.slice(0,155),previous.assets);
  assert.equal(current.entries.length,164);
  assert.deepEqual(current.assets.slice(155).map(a=>a.id),[...SUPPLEMENT_IDS_V122]);
  for(let index=0;index<6;index++) {
    const changed=[...texts];changed[index]+=' ';
    assert.throws(()=>compileAliens1986RasterSupplementV122(...changed),/immutable hash/);
  }
  for(const mutate of [
    x=>x.assets[0].id=x.assets[1].id,
    x=>x.assets[0].path='assets/dlc/aliens-1986/v122/exteriors/other.png',
    x=>x.assets[0].bbox=[0,0,0,1],
    x=>x.assets[0].filmFidelityValidated=true,
    x=>x.filmFidelityValidated=true,
    x=>x.counts.total++,
    x=>x.atlasBindings[0].assetIds=['derelict-exterior'],
    x=>x.atlasBindings.push({locationId:'new-room',assetIds:['uss-sulaco']}),
  ]) {
    const value=JSON.parse(texts[6]);mutate(value);
    assert.throws(()=>compileAliens1986RasterSupplementV122(...texts.slice(0,6),JSON.stringify(value)));
  }
});

test('V122 continues only the derivative from the exact published V121 endpoint',async()=>{
  const path='scripts/derive-aliens1986-raster-v116.mjs';
  assert.equal(ALIENS1986_RASTER_BASELINE_V122,'fe6ad985cfc5ed7ac30b71121d11d505a6cfe03f');
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V122),[path]);
  assert.equal(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V122[path].previousSha256,'b194d54badfd1c30989397f1c6819ae609efab705c98925c9a4127ebb8ab79aa');
  assert.equal(reviewedAliens1986RasterDigestV122(path,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V121[path].currentSha256),ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123[path].previousSha256);
  assert.throws(()=>reviewedAliens1986RasterDigestV122(path,'0'.repeat(64)),/Broken Aliens 1986 V122 presentation predecessor/);
  assert.equal(reviewedAliens1986RasterDigestV122('unrelated','stable'),'stable');
});


test('V123 admits exactly two PNGs and its eight source-only documents', () => {
  const prefix='assets/dlc/aliens-1986/v123';
  assert.equal(ALIENS1986_RASTER_ASSET_ROOT_V123,prefix);
  assert.deepEqual(ALIENS1986_RASTER_ASSET_FILES_V123,[prefix+'/equipment/sentry-aim-front.png',prefix+'/creatures/warrior-walk-right.png']);
  for(const built of [false,true]) {
    for(const path of ALIENS1986_RASTER_ASSET_FILES_V123)assert.equal(publicAliens1986DlcPathAdmission(path,{built}),true);
    for(const path of ALIENS1986_RASTER_ASSET_DIRECTORIES_V123)assert.equal(publicAliens1986DlcPathAdmission(path,{built,directory:true}),true);
    for(const path of [prefix+'/equipment/sentry-fire-front.png',prefix+'/creatures/warrior-run-right.png',prefix+'/private.json'])assert.equal(publicAliens1986DlcPathAdmission(path,{built}),false);
  }
  for(const path of ALIENS1986_RASTER_SOURCE_ONLY_FILES_V123) {
    assert.equal(publicAliens1986DlcPathAdmission(path),true);
    assert.equal(publicAliens1986DlcPathAdmission(path,{built:true}),false);
  }
  assert.equal(ALIENS1986_RASTER_SOURCE_ONLY_FILES_V123.filter(path=>path.startsWith('docs/')).length,8);
  assert.equal(publicAliens1986DlcPathAdmission('docs/development/aliens-1986-sprites-v123/private.json'),false);
});

test('V123 preserves seven manifests and rejects altered geometry, count and fidelity claims',async()=>{
  const texts=await Promise.all([MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119,SUPPLEMENT_PATH_V120,SUPPLEMENT_PATH_V121,SUPPLEMENT_PATH_V122,SUPPLEMENT_PATH_V123].map(path=>readFile(join(root,path),'utf8')));
  assert.equal(hash(texts[6]),SUPPLEMENT_SHA256_V122);
  const previous=compileAliens1986RasterSupplementV122(...texts.slice(0,7));
  const current=compileAliens1986RasterSupplementV123(...texts);
  assert.deepEqual(current.assets.slice(0,164),previous.assets);
  assert.equal(current.entries.length,166);
  assert.deepEqual(current.assets.slice(164).map(a=>a.id),[...SUPPLEMENT_IDS_V123]);
  for(let index=0;index<7;index++) {
    const changed=[...texts];changed[index]+=' ';
    assert.throws(()=>compileAliens1986RasterSupplementV123(...changed),/immutable hash/);
  }
  for(const mutate of [
    x=>x.assets[0].id=x.assets[1].id,
    x=>x.assets[0].path='assets/dlc/aliens-1986/v123/equipment/other.png',
    x=>x.assets[0].bbox=[0,0,0,1],
    x=>x.assets[0].bboxStatus='full-image-unmeasured',
    x=>x.assets[0].alphaRange=[255,255],
    x=>x.assets[0].frameCount=8,
    x=>x.assets[0].animated=true,
    x=>x.assets[0].filmFidelityValidated=true,
    x=>x.filmFidelityValidated=true,
    x=>x.counts.total++,
    x=>x.baseManifests[6].sha256='0'.repeat(64),
  ]) {
    const value=JSON.parse(texts[7]);mutate(value);
    assert.throws(()=>compileAliens1986RasterSupplementV123(...texts.slice(0,7),JSON.stringify(value)));
  }
});

test('V123 through V130 continue only the derivative through their exact published predecessor endpoints',async()=>{
  const path='scripts/derive-aliens1986-raster-v116.mjs';
  assert.equal(ALIENS1986_RASTER_BASELINE_V123,'870a95c9f319f3caaa5f76498cbfb2e0f7be5dbf');
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123),[path]);
  assert.equal(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123[path].previousSha256,'6e356ed943bb6cf2b41ac31c5c7b77f306c46fb61430d36c9d5c9ff266fc5761');
  assert.equal(reviewedAliens1986RasterDigestV123(path,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V122[path].currentSha256),ALIENS1986_RASTER_SOURCE_SUCCESSORS_V124[path].previousSha256);
  const v124Endpoint=reviewedAliens1986RasterDigestV124(path,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123[path].currentSha256);
  assert.equal(v124Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V124[path].currentSha256);
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V125),[path]);
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V126),[path]);
  assert.equal(v124Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V125[path].previousSha256);
  const v125Endpoint=reviewedAliens1986RasterDigestV125(path,v124Endpoint);
  assert.equal(v125Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V125[path].currentSha256);
  assert.equal(v125Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V126[path].previousSha256);
  const v126Endpoint=reviewedAliens1986RasterDigestV126(path,v125Endpoint);
  assert.equal(v126Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V126[path].currentSha256);
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V127),[path]);
  assert.equal(v126Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V127[path].previousSha256);
  const v127Endpoint=reviewedAliens1986RasterDigestV127(path,v126Endpoint);
  assert.equal(v127Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V127[path].currentSha256);
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V128),[path]);
  assert.equal(v127Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V128[path].previousSha256);
  const v128Endpoint=reviewedAliens1986RasterDigestV128(path,v127Endpoint);
  assert.equal(v128Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V128[path].currentSha256);
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V129),[path]);
  assert.equal(v128Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V129[path].previousSha256);
  const v129Endpoint=reviewedAliens1986RasterDigestV129(path,v128Endpoint);
  assert.equal(v129Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V129[path].currentSha256);
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V130),[path]);
  assert.equal(v129Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V130[path].previousSha256);
  const v130Endpoint=reviewedAliens1986RasterDigestV130(path,v129Endpoint);
  assert.equal(v130Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V130[path].currentSha256);
  assert.deepEqual(Object.keys(ALIENS1986_RASTER_SOURCE_SUCCESSORS_V131),[path]);
  assert.equal(v130Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V131[path].previousSha256);
  const v131Endpoint=reviewedAliens1986RasterDigestV131(path,v130Endpoint);
  assert.equal(v131Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V131[path].currentSha256);
  assert.equal(reviewedAliens1986RasterDigestV132(path,v131Endpoint),hash(await readFile(join(root,path))));
  for(const ancestor of [ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123[path].currentSha256,v124Endpoint,v125Endpoint,v126Endpoint,v127Endpoint,v128Endpoint,v129Endpoint,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V131[path].currentSha256])
    assert.throws(()=>reviewedAliens1986RasterDigestV131(path,ancestor),/Broken Aliens 1986 V131 presentation predecessor/);
  for(const ancestor of [ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123[path].currentSha256,v124Endpoint,v125Endpoint,v126Endpoint,v127Endpoint,v128Endpoint])
    assert.throws(()=>reviewedAliens1986RasterDigestV130(path,ancestor),/Broken Aliens 1986 V130 presentation predecessor/);
  for(const ancestor of [ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123[path].currentSha256,v124Endpoint,v125Endpoint,v126Endpoint,v127Endpoint])
    assert.throws(()=>reviewedAliens1986RasterDigestV129(path,ancestor),/Broken Aliens 1986 V129 presentation predecessor/);
  for(const ancestor of [ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123[path].currentSha256,v124Endpoint,v125Endpoint,v126Endpoint])
    assert.throws(()=>reviewedAliens1986RasterDigestV128(path,ancestor),/Broken Aliens 1986 V128 presentation predecessor/);
  for(const ancestor of [ALIENS1986_RASTER_SOURCE_SUCCESSORS_V123[path].currentSha256,v124Endpoint,v125Endpoint])
    assert.throws(()=>reviewedAliens1986RasterDigestV127(path,ancestor),/Broken Aliens 1986 V127 presentation predecessor/);
  for(const [resolver,receipt,version] of [
    [reviewedAliens1986RasterDigestV125,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V125[path],125],
    [reviewedAliens1986RasterDigestV126,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V126[path],126],
    [reviewedAliens1986RasterDigestV127,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V127[path],127],
    [reviewedAliens1986RasterDigestV128,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V128[path],128],
    [reviewedAliens1986RasterDigestV129,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V129[path],129],
    [reviewedAliens1986RasterDigestV130,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V130[path],130],
  ]) {
    for(const bad of [receipt.currentSha256,'0'.repeat(64),undefined])
      assert.throws(()=>resolver(path,bad),new RegExp('Broken Aliens 1986 V'+version+' presentation predecessor'));
    assert.equal(resolver('unrelated','stable'),'stable');
  }
  assert.throws(()=>reviewedAliens1986RasterDigestV123(path,'0'.repeat(64)),/Broken Aliens 1986 V123 presentation predecessor/);
  assert.equal(reviewedAliens1986RasterDigestV123('unrelated','stable'),'stable');
});

test('the main V123 guard delegates only the exact Aliens V123 source paths and preserves build exclusion',()=>{
  const directory='docs/development/aliens-1986-sprites-v123';
  const docs=['README.md','bible.json','bible.md','index.html','manifest.json','references.md','generation-ledger.json','verification.json'].map(name=>directory+'/'+name);
  assert.deepEqual(ALIENS1986_RASTER_SOURCE_ONLY_FILES_V123.filter(path=>path.startsWith('docs/')).sort(),docs.sort());
  assert.equal(publicReleasePathAdmissionV123(directory,{directory:true}),true);
  assert.equal(publicReleasePathAdmissionV123(directory),false);
  assert.equal(publicReleasePathAdmissionV123(directory,{directory:true,built:true}),false);
  for(const path of ALIENS1986_RASTER_SOURCE_ONLY_FILES_V123) {
    assert.equal(publicReleasePathAdmissionV123(path),true,path);
    assert.equal(publicReleasePathAdmissionV123(path,{directory:true}),false,path);
    assert.equal(publicReleasePathAdmissionV123(path,{built:true}),false,path);
    assert.equal(isPublicDistributionPathV86(path,{built:true}),false,path);
  }
  for(const path of [directory+'/private.json',directory+'/extra',directory+'/extra/manifest.json',directory+'-unreviewed/README.md',
    'scripts/qa-aliens1986-unreviewed-v123.py','src/unreviewed-v123.js','docs/development/other-v123/manifest.json']) {
    for(const built of [false,true])for(const directory of [false,true])assert.equal(publicReleasePathAdmissionV123(path,{built,directory}),false,path);
  }
  for(const path of PUBLIC_RUNTIME_MODULE_PATHS_V123) {
    assert.equal(publicReleasePathAdmissionV123(path),true);
    assert.equal(publicReleasePathAdmissionV123(path,{built:true}),true);
  }
  assert.equal(publicReleasePathAdmissionV123('src/unrelated.js'),null);
});

test('the strict V123 source-tree stage accepts the actual DLC documents without needing unrelated media',async()=>{
  assert.deepEqual(await verifyPublicSourceTreeV123(root),{ok:true});
});

test('the strict V123 source-tree stage rejects built documents, intruders and symlinked evidence',async t=>{
  const directory=await temp(t),docs='docs/development/aliens-1986-sprites-v123';
  await mkdir(dirname(join(directory,docs)),{recursive:true});
  await cp(join(root,docs),join(directory,docs),{recursive:true});
  assert.deepEqual(await verifyPublicSourceTreeV123(directory),{ok:true});
  await assert.rejects(verifyPublicSourceTreeV123(directory,{built:true}),/Unapproved V123 source: docs\/development\/aliens-1986-sprites-v123/);
  const intruder=join(directory,docs,'private.json');await writeFile(intruder,'{}');
  await assert.rejects(verifyPublicSourceTreeV123(directory),/Unapproved V123 source: .*private\.json/);await rm(intruder);
  const subdirectory=join(directory,docs,'extra');await mkdir(subdirectory);
  await assert.rejects(verifyPublicSourceTreeV123(directory),/Unapproved V123 source: .*\/extra/);await rm(subdirectory,{recursive:true});
  const evidence=join(directory,docs,'README.md');await rm(evidence);await symlink(join(root,docs,'README.md'),evidence);
  await assert.rejects(verifyPublicSourceTreeV123(directory),/README\.md/);
});

// These focused title tests use button, lifecycle and Location stubs. They do
// not simulate a rendered page or replace the independent browser journey.
function stubLocation(t, assign) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'location');
  Object.defineProperty(globalThis, 'location', { configurable: true, value: { assign } });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'location', previous);
    else delete globalThis.location;
  });
}

test('the Aliens 1986 title button is optional and joins keyboard navigation when available', () => {
  const button = () => ({ hidden: false, disabled: false });
  const context = { continueButton: button(), newButton: button(), forgeButton: button(), optionsButton: button() };
  const buttons = () => TitleScreenController.prototype.menuButtons.call(context);
  assert.deepEqual(buttons(), [context.continueButton, context.newButton, context.forgeButton, context.optionsButton]);
  context.aliens1986Button = button();
  assert.deepEqual(buttons(), [context.continueButton, context.newButton, context.forgeButton, context.aliens1986Button, context.optionsButton]);
  context.aliens1986Button.hidden = true;
  assert.equal(buttons().includes(context.aliens1986Button), false);
  context.aliens1986Button.hidden = false; context.aliens1986Button.disabled = true;
  assert.equal(buttons().includes(context.aliens1986Button), false);
});

test('opening the DLC is refused while the title is idle or hidden', t => {
  const unexpected = () => assert.fail('A refused DLC action changed the title lifecycle.');
  stubLocation(t, unexpected);
  for (const [state, hidden] of [['idle', false], ['menu', true], ['exiting', false]]) {
    const context = { root: { hidden }, state, cancelNewTimelineConfirmation: unexpected, suspendInput: unexpected };
    TitleScreenController.prototype.openAliens1986.call(context);
  }
});

test('opening the DLC from the menu cancels new-game confirmation before suspending and navigating', t => {
  const calls = [], timer = setTimeout(() => {}, 60000);
  t.after(() => clearTimeout(timer));
  const context = {
    root: { hidden: false }, state: 'menu', confirmTimer: timer,
    confirmSave: { profile: 7 }, confirmRecovery: { profile: 7 },
    newButton: { dataset: { confirm: 'true' }, textContent: 'Confirmation fixture' },
    onAliens1986: () => globalThis.location.assign('/dlc/aliens-1986/'),
    cancelNewTimelineConfirmation() {
      calls.push('cancel');
      TitleScreenController.prototype.cancelNewTimelineConfirmation.call(this);
    },
    suspendInput() {
      assert.equal(this.confirmTimer, 0);
      assert.equal(this.confirmSave, null);
      assert.equal(this.confirmRecovery, null);
      assert.equal(this.newButton.dataset.confirm, 'false');
      calls.push('suspend');
    },
  };
  stubLocation(t, path => {
    assert.equal(path, '/dlc/aliens-1986/');
    assert.deepEqual(calls, ['cancel', 'suspend']);
    calls.push('navigate');
  });
  TitleScreenController.prototype.openAliens1986.call(context);
  assert.deepEqual(calls, ['cancel', 'suspend', 'navigate']);
});


test('a published DLC is not mistaken for hidden developer tools while unknown directories still fail', async t => {
  const output = await temp(t);
  for (const path of ['src', 'assets', 'dlc', DEV_TOOLS_DEFAULT_PATH_V188]) await mkdir(join(output, path));
  assert.equal(await findBuiltDevToolsPathV188(output), DEV_TOOLS_DEFAULT_PATH_V188);
  await mkdir(join(output, 'unexpected-folder'));
  await assert.rejects(findBuiltDevToolsPathV188(output), /exactly one hidden directory/);
});


test('V128 admits only its exact source files and nine documents, with no new PNG tree or build-time source leakage',()=>{
  const dir='docs/development/aliens-1986-field-equipment-v128';
  const docs=['README.md','bible.md','bible.json','manifest.json','index.html','references.md','binding-ledger.json','verification.json','scope-audit.md'].map(name=>dir+'/'+name);
  assert.deepEqual(ALIENS1986_RASTER_SOURCE_ONLY_FILES_V128.filter(path=>path.startsWith('docs/')).sort(),docs.sort());
  assert.equal(ALIENS1986_RASTER_SOURCE_ONLY_FILES_V128.length,13);
  for(const path of ALIENS1986_RASTER_SOURCE_ONLY_FILES_V128){assert.equal(publicAliens1986DlcPathAdmission(path),true,path);assert.equal(publicAliens1986DlcPathAdmission(path,{built:true}),false,path);assert.equal(publicAliens1986DlcPathAdmission(path,{directory:true}),false,path);}
  for(const path of ['modules/aliens-1986/v128','modules/aliens-1986/v128/qa',dir]){assert.equal(publicAliens1986DlcPathAdmission(path,{directory:true}),true);assert.equal(publicAliens1986DlcPathAdmission(path,{directory:true,built:true}),false);}
  for(const path of ['modules/aliens-1986/v128/private.mjs',dir+'/private.json',dir+'/unreviewed/file.json'])assert.equal(publicAliens1986DlcPathAdmission(path),false,path);
  for(const built of [false,true])for(const path of ['assets/dlc/aliens-1986/v128','assets/dlc/aliens-1986/v128/props','assets/dlc/aliens-1986/v128/props/medical-kit.png'])for(const directory of [false,true]){
    assert.equal(publicAliens1986DlcPathAdmission(path,{built,directory}),false,path);
    assert.equal(publicReleasePathAdmissionV123(path,{built,directory}),null,'V123 middleware defers raster paths; the global checker must still reject: '+path);
    assert.equal(isPublicDistributionPathV86(path,{built,directory}),false,path);
  }
});


test('V129 admits only its exact source files and nine documents while refusing every ungenerated raster sibling',()=>{
  const dir='docs/development/aliens-1986-door-frames-v129';
  const docs=['README.md','bible.md','bible.json','manifest.json','index.html','references.md','binding-ledger.json','verification.json','scope-audit.md'].map(name=>dir+'/'+name);
  assert.deepEqual(ALIENS1986_RASTER_SOURCE_ONLY_FILES_V129.filter(path=>path.startsWith('docs/')).sort(),docs.sort());
  assert.equal(ALIENS1986_RASTER_SOURCE_ONLY_FILES_V129.length,13);
  for(const path of ALIENS1986_RASTER_SOURCE_ONLY_FILES_V129){assert.equal(publicAliens1986DlcPathAdmission(path),true,path);assert.equal(publicAliens1986DlcPathAdmission(path,{built:true}),false,path);assert.equal(publicAliens1986DlcPathAdmission(path,{directory:true}),false,path);}
  for(const path of ['modules/aliens-1986/v129','modules/aliens-1986/v129/qa',dir]){assert.equal(publicAliens1986DlcPathAdmission(path,{directory:true}),true);assert.equal(publicAliens1986DlcPathAdmission(path,{directory:true,built:true}),false);}
  for(const path of ['modules/aliens-1986/v129/private.mjs',dir+'/private.json',dir+'/unreviewed/file.json'])assert.equal(publicAliens1986DlcPathAdmission(path),false,path);
  for(const built of [false,true])for(const path of ['assets/dlc/aliens-1986/v129','assets/dlc/aliens-1986/v129/architecture','assets/dlc/aliens-1986/v129/architecture/door-frame.png'])for(const directory of [false,true]){
    assert.equal(publicAliens1986DlcPathAdmission(path,{built,directory}),false,path);
    assert.equal(publicReleasePathAdmissionV123(path,{built,directory}),null,'V123 middleware defers raster paths; global must reject: '+path);
    assert.equal(isPublicDistributionPathV86(path,{built,directory}),false,path);
  }
});
