import {reviewedLauncherSourceBytes20261230} from './audit-launcher-source-fixtures-20261230.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { AUDIT_PREDECESSOR_DOCUMENTS_V157, verifyAuditSuccessionV157 } from './audit-succession-v157.mjs';
import { verifyQueenMotherChoirRegistryContinuationV188, projectFiorinaHistoricalRegistryV188 } from './audit-tantalus-priorities-v188.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { XENO_TRIALS_FIGHTERS_V96 as roster } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_RIGS_V154 as rigs } from '../src/xeno-trials-rig-v154.js';
import { XENO_TRIALS_SEQUENCES_V156 as sequences, XENO_TRIALS_EXIT_V157 as spatialExit,
  XENO_TRIALS_LANDING_V157 as landing } from '../src/xeno-trials-sequences-v155.js';
import { SPECIAL_OPERATIONS_V131 as operations, SPECIAL_OPERATION_COUNTS_V131 as operationCounts } from '../src/special-operations-v131.js';
import { HUB_ANNEX_NPC_DUTIES_V141 as baseDuties, HUB_ANNEX_NPC_ROTATIONS_V157 as rotations,
  HUB_ANNEX_NPC_DEFERRED_V157 as deferred } from '../src/hub-annex-npc-life-v141.js';
import { HUB_ANNEXES_V137 as annexes } from '../src/hub-annex-registry-v137.js';
import { FORGE_NARRATIVE_LIMITS_V157 as narrativeExtensions } from '../src/forge-narrative-v156.js';
import { FORGE_CHECKPOINT_LIMITS_V157 as checkpointLimits,
  FORGE_CHECKPOINT_STORAGE_KEY_V157 as checkpointKey } from '../src/forge-playtest-checkpoint-v157.js';
import { EXCEL_SOURCE_V61 as excelMetadata, EXCEL_WEAPON_BRIDGE_V61 as excelWeapons,
  EXCEL_VEHICLE_BRIDGE_V61 as excelVehicles } from '../src/excel-content-bridge-v61.js';
import { CATALOG_COUNTS_V62 as liveCatalogueCounts } from '../src/catalog-runtime-v62.js';
import { WEAPON_ADDITION_IDS_V188 as CORE_ADDITION_IDS_V188 } from '../src/weapon-catalog-additions-v188.js';
import { WEAPON_LOT_D_IDS_V188 } from '../src/weapon-catalog-lot-d-v188.js';
import { ENEMY_CATALOG_ADDITIONS_V188 } from '../src/content-core-v50.js';
// The V157 record is historical: the V188 pending-plaque weapons (spec 014) and the « Rampant » caste (LD-1,
// 2026-11-29) came later.
const WEAPON_ADDITION_IDS_V188 = [...CORE_ADDITION_IDS_V188, ...WEAPON_LOT_D_IDS_V188]; // spec 023: lot D as well
const gameCatalogueCounts = { ...liveCatalogueCounts, weapons: liveCatalogueCounts.weapons - WEAPON_ADDITION_IDS_V188.length,
  enemies: liveCatalogueCounts.enemies - ENEMY_CATALOG_ADDITIONS_V188.length,
  total: liveCatalogueCounts.total - WEAPON_ADDITION_IDS_V188.length - ENEMY_CATALOG_ADDITIONS_V188.length };

const prefix = 'docs/forge/xeno-trials/';
const read = path => reviewedLauncherSourceBytes20261230(path, readFileSync(new URL('../' + path, import.meta.url)));
const bytes = name => read(prefix + name);
const current = JSON.parse(bytes('progress-v157.json'));
const previous = JSON.parse(bytes('progress-v156.json'));
const sha = value => createHash('sha256').update(value).digest('hex');
const clone = value => JSON.parse(JSON.stringify(value));
const ids = table => table.rows.map(row => row[0]);

test('V157 preserves all 40 presentation, 28 ART153 and 189 roster identities with no artistic closure', () => {
  assert.equal(current.lot, 'V157');
  assert.equal(current.applicationVersion, '143.0.0');
  assert.equal(current.saveSchema, 52);
  assert.equal(current.approved1to1, 0);
  assert.equal(current.fullArtTasksClosed, 0);
  assert.equal(current.newOriginalSpriteFiles, 0);
  assert.equal(current.newPresentationMappings, 0);
  assert.deepEqual(current.inheritedPresentationIds, previous.inheritedPresentationIds);
  assert.deepEqual(current.inheritedArt153Ids, previous.inheritedArt153Ids);
  assert.deepEqual(current.rosterIds, previous.rosterIds);
  assert.deepEqual(current.rosterIds, roster.map(row => row.id));
  assert.deepEqual(ids(current.tables['01_Presentations']), previous.inheritedPresentationIds);
  assert.deepEqual(ids(current.tables['02_ART153']), previous.inheritedArt153Ids);
  assert.equal(current.rosterIds.length, 189);
  for (const row of current.tables['01_Presentations'].rows) {
    assert.equal(row[3], 'Partiel');
    assert.equal(row[6], 0);
    assert.equal(row[7], 0);
  }
  for (const row of current.tables['02_ART153'].rows) {
    assert.equal(row[7], 0);
    assert.doesNotMatch(row[4], /clos|terminé|certifi/i);
  }
});

test('V157 retains 40 historical sequences and 200 keys while declaring spatial exits separately', () => {
  assert.equal(current.rigCount, rigs.length);
  assert.equal(rigs.length, 4);
  assert.equal(current.sequences, sequences.length);
  assert.equal(sequences.length, 40);
  assert.deepEqual(current.sequenceIds, sequences.map(row => row.id));
  assert.equal(current.keyframes, sequences.reduce((sum, row) => sum + row.keys.length, 0));
  assert.equal(current.keyframes, 200);
  assert.deepEqual(current.tables['03_Sequences'], previous.tables['03_Sequences']);
  assert.equal(current.tables['12_TrialsSortie'].rows.length, 4);
  assert.deepEqual(ids(current.tables['12_TrialsSortie']), rigs.map(row => row.fighterId));
  assert.deepEqual(current.runtimeContracts.spatialExit.configuration, spatialExit);
  assert.deepEqual(current.runtimeContracts.spatialExit.rigIds, rigs.map(row => row.fighterId));
  assert.equal(current.runtimeContracts.spatialExit.gameplayCoordinatesChanged, false);
  assert.equal(current.runtimeContracts.spatialExit.camera, 'frozen-terminal-camera');
  assert.equal(spatialExit.canonExact, false);
  assert.equal(spatialExit.fullLocomotion, false);
  const renderedLanding = current.runtimeContracts.spatialExit.landing;
  assert.deepEqual(renderedLanding.configuration, landing);
  assert.equal(landing.minMs, 180);
  assert.equal(landing.maxMs, 600);
  assert.equal(landing.canonExact, false);
  assert.equal(renderedLanding.scope, 'four-admitted-native-rigs-only');
  assert.equal(renderedLanding.renderedY, 'terminal-y-to-zero-monotone');
  assert.deepEqual(renderedLanding.capturedInputs, ['terminal-y', 'terminal-vy']);
  assert.equal(renderedLanding.startVy, 'archived-only');
  assert.equal(renderedLanding.physicalCoordinatesChanged, false);
  assert.equal(renderedLanding.physicalLanding, false);
  assert.equal(renderedLanding.historicalGroundedParticipantsUnchanged, true);
  assert.equal(renderedLanding.twoAirborne, 'dedicated-v157-match-and-terminal-tick');
  assert.ok(!current.runtimeContracts.spatialExit.fallbacks.includes('unrigged-or-airborne-participant'));
});

test('current annex and Forge capabilities match their versioned exports without rewriting historical contracts', () => {
  const annex = current.runtimeContracts.annexes;
  assert.deepEqual(annex.baseDuties, baseDuties);
  assert.deepEqual(annex.rotations, rotations);
  assert.deepEqual(annex.deferred, deferred);
  const covered = [...new Set([...baseDuties, ...rotations].map(row => row.roomId))].sort();
  assert.deepEqual(annex.coveredRoomIds, covered);
  assert.deepEqual(annex.roomIds, annexes.map(row => row.id));
  assert.equal(covered.length, 19);
  assert.equal(deferred.length, 0);
  assert.equal(annex.newCrewIdentities, 0);
  assert.equal(annex.interRoomWalking, false);
  assert.equal(current.tables['04_Annexes'].rows.filter(row => row[6] === 'Affectation technique conditionnelle').length, 19);
  assert.deepEqual(current.runtimeContracts.forge.narrativeExtensions.limits, narrativeExtensions);
  assert.equal(current.runtimeContracts.forge.narrativeExtensions.inventoryScope, 'authored-story-tokens-only');
  assert.equal(current.runtimeContracts.forge.narrativeExtensions.clock, 'admitted-simulation-only');
  assert.equal(current.runtimeContracts.forge.interSessionProgress, true);
  assert.equal(current.runtimeContracts.forge.sessionPersistence, 'session-memory-plus-explicit-local-checkpoint');
  assert.equal(current.runtimeContracts.forge.cloud, false);
  assert.equal(current.runtimeContracts.forge.freeScripts, false);
  const checkpoint = current.runtimeContracts.forge.checkpoint;
  assert.deepEqual(checkpoint.limits, checkpointLimits);
  assert.equal(checkpoint.storageKey, checkpointKey);
  assert.equal(checkpoint.scope, 'forge-local-playtest');
  assert.equal(checkpoint.explicitCommands, true);
  assert.equal(checkpoint.projectIdentity, 'strict-project-real-loadout-and-starting-vehicle');
  assert.equal(checkpoint.startingVehicleFingerprint, true);
  assert.equal(checkpoint.applicationVehicleNormalization, true);
  assert.equal(checkpoint.applicationVehicleSwapReproduced, false);
  assert.deepEqual(checkpoint.commandsAccessibleIn, ['normal-layout', 'fullscreen-16:9', 'mobile-viewport']);
  assert.deepEqual(checkpoint.presenceCache, { pollReadsPayload: false,
    refreshAfter: ['mount', 'checkpoint-action', 'relevant-storage-event'], destroyRemovesListener: true });
  assert.deepEqual(checkpoint.focusWhileBusy, { requiresOriginalActionFocus: true, target: 'summary',
    timing: 'synchronous-before-busy-and-disabled-update', keyIsolationDuringPendingAction: true,
    keys: ['D', 'F', 'E', 'Escape'], ownedSummaryAcceptedForRestoration: true,
    closedDisclosureRestoresSummary: true });
  assert.deepEqual(checkpoint.asyncFocus, { requiresOriginalActionFocus: true,
    targets: ['enabled-visible-action', 'summary-fallback'], allowedFocusLoss: ['body', 'documentElement', 'null'],
    guards: ['same-engine', 'same-session', 'visible-connected-panel', 'document-not-defocused', 'no-intervening-focus', 'not-destroyed'],
    preserveCanvasAndOtherControlFocus: true, staleCompletionRestoresFocus: false });
  assert.equal(checkpoint.cloud, false);
  assert.equal(checkpoint.campaignSave, false);
});

test('eleven historical workbooks and four native source plates retain their exact reviewed bytes', () => {
  assert.deepEqual(current.historyWorkbooks, [...previous.historyWorkbooks,
    { path: prefix + previous.workbook, sha256: previous.workbookSha256 }]);
  assert.equal(current.historyWorkbooks.length, 11);
  for (const entry of current.historyWorkbooks) assert.equal(sha(read(entry.path)), entry.sha256, entry.path);
  assert.deepEqual(current.sourcePlates, previous.sourcePlates);
  for (const plate of current.sourcePlates) assert.equal(sha(read(plate.path.slice(1))), plate.sourceSha256, plate.path);
  for (const [path, expected] of Object.entries(AUDIT_PREDECESSOR_DOCUMENTS_V157)) assert.equal(sha(read(path)), expected, path);
});

test('the succession bridge declares every changed inherited module and verifies all current source bytes', () => {
  const result = verifyAuditSuccessionV157(previous, current);
  assert.equal(result.inherited, 18);
  assert.ok(result.changed > 0);
  assert.equal(result.current, Object.keys(current.runtimeSourceSha256).length);
  assert.ok(Object.hasOwn(current.runtimeSourceSha256, 'src/forge-editor-v130.css'));
  const expectedRows = [...current.runtimeSuccession.transitions, ...current.runtimeSuccession.addedSources]
    .map(row => [row.path, row.previousSha256 ?? 'Non épinglé en V156', row.currentSha256, row.reason, row.verifiers.join(' ; ')]);
  assert.deepEqual(current.tables['11_Succession'].rows, expectedRows);
});

test('the succession bridge rejects missing, duplicate and misleading old/new transitions', () => {
  const first = current.runtimeSuccession.transitions[0];
  assert.ok(first);
  const fabricatedPrevious = clone(previous), fabricatedTransition = clone(current);
  fabricatedPrevious.runtimeSourceSha256[first.path] = '0'.repeat(64);
  fabricatedTransition.runtimeSuccession.transitions[0].previousSha256 = '0'.repeat(64);
  assert.throws(() => verifyAuditSuccessionV157(fabricatedPrevious, fabricatedTransition));
  for (const change of [
    c => c.runtimeSuccession.transitions.shift(),
    c => c.runtimeSuccession.transitions.push(clone(first)),
    c => { c.runtimeSuccession.transitions[0].previousSha256 = '0'.repeat(64); },
    c => { c.runtimeSuccession.transitions[0].currentSha256 = '0'.repeat(64); },
    c => { c.runtimeSuccession.transitions[0].reason = 'mise à jour'; },
    c => { c.runtimeSuccession.transitions[0].verifiers = []; },
    c => { delete c.runtimeSourceSha256[first.path]; },
    c => { c.runtimeSourceSha256['src/unreviewed.css'] = '0'.repeat(64); }
  ]) {
    const bad = clone(current);
    change(bad);
    assert.throws(() => verifyAuditSuccessionV157(previous, bad));
  }
});

test('the succession bridge rejects changed runtime bytes and changed immutable predecessor documents', () => {
  const module = Object.keys(current.runtimeSourceSha256)[0];
  assert.throws(() => verifyAuditSuccessionV157(previous, current,
    path => path === module ? Buffer.concat([read(path), Buffer.from('\n// unreviewed mutation')]) : read(path)));
  const stylesheet = 'src/forge-editor-v130.css';
  assert.throws(() => verifyAuditSuccessionV157(previous, current,
    path => path === stylesheet ? Buffer.concat([read(path), Buffer.from('\n/* unreviewed overlay */')]) : read(path)));
  const historical = Object.keys(AUDIT_PREDECESSOR_DOCUMENTS_V157)[0];
  assert.throws(() => verifyAuditSuccessionV157(previous, current,
    path => path === historical ? Buffer.concat([read(path), Buffer.from('\n')]) : read(path)));
  const bad = clone(current);
  bad.runtimeSuccession.predecessorDocuments[historical] = '0'.repeat(64);
  assert.throws(() => verifyAuditSuccessionV157(previous, bad));
});

test('the operations appendix retains V157 while guard presentation preserves the three reviewed registry deltas', () => {
  const historicalCounts = current.runtimeContracts.operations.counts;
  const registry = verifyQueenMotherChoirRegistryContinuationV188(operations, operationCounts);
  assert.deepEqual(historicalCounts, registry.historicalCounts);
  assert.deepEqual(registry.changedIds, ['cargo-brutal', 'broodstorm', 'queen-mother-song']);
  assert.equal(registry.unchangedOperations, 18);
  assert.equal(historicalCounts.total, 21);
  assert.equal(historicalCounts.playable, 21);
  assert.equal(historicalCounts.missing, 0);
  assert.equal(historicalCounts.partial, 20);
  assert.equal(historicalCounts.effective, 1);
  const historicalRegistry = projectFiorinaHistoricalRegistryV188(operations, operationCounts);
  assert.deepEqual(ids(current.tables['10_Operations']), historicalRegistry.operations.map(row => row.id));
  assert.match(current.runtimeContracts.operations.scope, /19.*2/);
  assert.match(current.runtimeContracts.operations.limitations.join(' '), /partiel/i);
});

test('V157 tables and notes distinguish implemented scope, pending verification and missing source material', () => {
  assert.equal(Object.keys(current.tables).length, 12);
  for (const [name, table] of Object.entries(current.tables)) {
    assert.ok(table.headers.length && table.rows.length, name);
    assert.equal(new Set(table.headers).size, table.headers.length, name);
    assert.equal(new Set(ids(table)).size, table.rows.length, name);
    for (const row of table.rows) assert.equal(row.length, table.headers.length, name);
  }
  for (const row of current.tables['07_Recette'].rows) {
    assert.match(row[2], /à exécuter|à vérifier|prépublication/i);
    assert.doesNotMatch(row[2], /réussi|passed|succès|verte/i);
  }
  assert.match(current.limitations.join(' '), /185/);
  assert.match(current.limitations.join(' '), /cloud/i);
  assert.match(current.limitations.join(' '), /absent/i);
  const availability = current.runtimeContracts.sourceAvailability;
  assert.equal(availability.encyclopediaRawWorkbookRecovered, false);
  assert.deepEqual(availability.excelMetadata, excelMetadata);
  assert.equal(excelMetadata.globalEntities, 2363);
  assert.equal(excelMetadata.localSource, null);
  assert.deepEqual(availability.excelBridgeLinks, { weapons: excelWeapons.length, vehicles: excelVehicles.length });
  assert.deepEqual(availability.gameCatalogueCounts, gameCatalogueCounts);
  const notes = bytes('V157-CONTINUATION.md').toString('utf8');
  assert.match(notes, /prépublication/i);
  assert.match(notes, /V67/);
  assert.match(notes, /21/);
  assert.match(notes, /1:1/);
  assert.match(notes, /métadonnées/i);
  assert.match(notes, /1 329/);
  assert.doesNotMatch(notes, /CI verte|CI réussie|tout est terminé|21 campagnes finies/i);
});

test('all V157 workbook cells and thirteen actual formula caches mirror their reviewed JSON', () => {
  assert.equal(sha(bytes(current.workbook)), current.workbookSha256);
  const result = JSON.parse(execFileSync('python3', [
    fileURLToPath(new URL('./verify-audit-workbook-v157.py', import.meta.url)),
    fileURLToPath(new URL('../' + prefix, import.meta.url))
  ], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }));
  assert.equal(result.ok, true);
  assert.equal(result.sheets, 13);
  assert.equal(result.tables, 12);
  assert.equal(result.formulas, 13);
  assert.equal(result.formulaErrors, 0);
  assert.ok(result.sourceCells > 2000);
});

test('the stdlib generator reproduces the exact workbook without refreshing source pins or historical bytes', () => {
  const directory = mkdtempSync(join(tmpdir(), 'atf-audit-v157-'));
  try {
    const document = join(directory, 'progress-v157.json');
    copyFileSync(fileURLToPath(new URL('../' + prefix + 'progress-v157.json', import.meta.url)), document);
    for (const entry of current.historyWorkbooks) {
      copyFileSync(fileURLToPath(new URL('../' + entry.path, import.meta.url)), join(directory, basename(entry.path)));
    }
    const command = [fileURLToPath(new URL('./generate-audit-continuation-v157.py', import.meta.url)), directory];
    for (let attempt = 0; attempt < 2; attempt++) {
      const output = JSON.parse(execFileSync('python3', command,
        { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }));
      assert.equal(output.sha256, current.workbookSha256);
      assert.deepEqual(readFileSync(join(directory, current.workbook)), bytes(current.workbook));
      assert.deepEqual(JSON.parse(readFileSync(document)), current);
      for (const entry of current.historyWorkbooks) {
        assert.equal(sha(readFileSync(join(directory, basename(entry.path)))), entry.sha256, entry.path);
      }
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('only the three reviewed V157 documents are admitted as sources and excluded from distribution', () => {
  for (const name of [current.workbook, 'progress-v157.json', 'V157-CONTINUATION.md']) {
    assert.equal(isPublicDistributionPathV86(prefix + name), true, name);
    assert.equal(isPublicDistributionPathV86(prefix + name, { built: true }), false, name);
  }
  assert.equal(isPublicDistributionPathV86(prefix + 'unreviewed-v157.xlsx'), false);
  assert.equal(isPublicDistributionPathV86(prefix + 'unreviewed-v157.json'), false);
  assert.deepEqual(readdirSync(new URL('../' + prefix, import.meta.url)).filter(name => /v157/i.test(name)).sort(),
    ['V157-CONTINUATION.md', 'XENO_TRIALS_SUIVI_V157.xlsx', 'progress-v157.json'].sort());
});
