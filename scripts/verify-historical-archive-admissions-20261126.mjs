import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { HISTORICAL_ARCHIVE_FILES_20261126 as files, verifyHistoricalArchiveSources20261126 as verify } from './historical-archive-admissions-20261126.mjs';
import { isPublicDistributionPathV86 as admitted } from './verify-public-release-v86.mjs';
import { EXCLUDED_BUILD_ASSET_PATHS } from './build-asset-filter.mjs';
import { DLC_ARCHIVE_FILES_20261126, verifyRecoveredDlcArchives20261126 } from './dlc-source-archive-admission-20261126.mjs';
import { fileURLToPath } from 'node:url';
// Historical receipts are preserved as archival evidence, not live host successors.
// The exact original verifier and audit are retained in the merge's first parent.
const baseline = '6b46eaf8f574871e39487e0a10ef46acfb1f41a6';
const previous = Object.freeze({
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '6c42dac3d674ebbfb07a3bb5953faa76d5d246f10b889b793d9d916031efcf3f',
    currentSha256: '8ab7c2ba51f873d74c652c91ffa9fa68d670ef4fc448b5f81419de272113a884',
  }),
});
const successors = Object.freeze({
  'scripts/verify-public-release-v86.mjs': Object.freeze({
    previousSha256: '8ab7c2ba51f873d74c652c91ffa9fa68d670ef4fc448b5f81419de272113a884',
    currentSha256: 'c3811e89de495ddd1b00eb4e7ef39637b944def0fb81ee58625dad6f6182454c',
  }),
});
function advance(path, sha) {
  if (!Object.hasOwn(successors, path)) return sha;
  assert.equal(sha, successors[path].previousSha256, 'Broken PR73-to-historical-archive source chain');
  return successors[path].currentSha256;
}
const root = new URL('../', import.meta.url);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('historical archive admission is closed, typed and excluded from public builds', () => {
  assert.ok(Object.isFrozen(files));
  assert.ok(Object.keys(files).length > 0);
  assert.ok(EXCLUDED_BUILD_ASSET_PATHS.includes('archives'));
  for (const [path, record] of Object.entries(files)) {
    assert.ok(Object.isFrozen(record));
    assert.match(record.sha256, /^[a-f0-9]{64}$/);
    assert.ok(Number.isSafeInteger(record.bytes) && record.bytes >= 0);
    assert.equal(admitted(path), true, path);
    assert.equal(admitted(path, { directory: true }), false, path);
    assert.equal(admitted(path, { built: true }), false, path);
    assert.equal(admitted(path + '.unreviewed'), false, path);
    const segments = path.split('/');
    for (let i = 1; i < segments.length; i++) {
      const directory = segments.slice(0, i).join('/');
      assert.equal(admitted(directory, { directory: true }), true, directory);
      assert.equal(admitted(directory, { directory: true, built: true }), false, directory);
    }
  }
  for (const path of ['archives/dlc-historical-recovery-20261126/unknown.zip', 'archives/dlc-historical-recovery-20261126/../escape', 'archives/dlc-historical-recovery-20261126/__proto__'])
    assert.equal(admitted(path), false, path);
});

test('historical archive validation rejects same-length changes, truncation and missing bytes', async () => {
  const first = Object.keys(files)[0];
  const original = readFileSync(new URL(first, root));
  assert.equal(hash(original), files[first].sha256);
  const altered = Buffer.from(original); altered[0] ^= 1;
  await assert.rejects(verify('', { readSource: async () => altered }), /Changed historical archive bytes/);
  await assert.rejects(verify('', { readSource: async () => original.subarray(1) }), /Changed historical archive size/);
  await assert.rejects(verify('', { readSource: async () => { throw new Error('missing source'); } }), /missing source/);
});

test('archived PR73 receipts preserve the original source-only endpoints, not the live host', () => {
  assert.equal(baseline, '6b46eaf8f574871e39487e0a10ef46acfb1f41a6');
  assert.equal(hash(JSON.stringify(previous)), '4ee82a5db250154a4e17802edefec0b27c837013dfc04cb225d958cf403e3e56');
  assert.deepEqual(Object.keys(successors), ['scripts/verify-public-release-v86.mjs']);
  for (const [path, receipt] of Object.entries(successors)) {
    assert.ok(Object.isFrozen(receipt));
    assert.equal(receipt.previousSha256, previous[path].currentSha256);
    assert.equal(receipt.currentSha256, 'c3811e89de495ddd1b00eb4e7ef39637b944def0fb81ee58625dad6f6182454c');
    assert.equal(advance(path, receipt.previousSha256), receipt.currentSha256);
    for (const wrong of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advance(path, wrong), /Broken PR73-to-historical-archive source chain/);
  }
  assert.equal(advance('scripts/audit-dlc-avp-2004-20261125.mjs', 'unchanged'), 'unchanged');
});

const recoveredRoot = 'archives/local-recovery-20261125';
const reconciliationPath = 'archives/dlc-historical-recovery-20261126/RECONCILIATION_20261126.json';

test('reconciliation admits exactly the 123 preserved source paths and keeps the two AVP records', () => {
  const receipt = JSON.parse(readFileSync(new URL(reconciliationPath, root), 'utf8'));
  const manifest = JSON.parse(readFileSync(new URL(recoveredRoot + '/MANIFEST.json', root), 'utf8'));
  assert.equal(receipt.source.commit, '6ed9b9210a097bbdf90ec3a22043a3fe5845e541');
  assert.equal(receipt.files.length, 123);
  assert.equal(receipt.archives.length, 16);
  assert.equal(Object.keys(files).length, 140);
  const expectedPaths = receipt.files.map(entry => entry.path).sort();
  assert.equal(new Set(expectedPaths).size, 123);
  assert.deepEqual(Object.keys(files).filter(path => path.startsWith(recoveredRoot + '/')).sort(), expectedPaths);
  const parts = manifest.archives.flatMap(archive => archive.parts.map(part => ({
    path: recoveredRoot + '/' + part.path,
    bytes: part.size_bytes,
    sha256: part.sha256,
    gitBlobSha1: part.git_blob_sha
  })));
  assert.equal(parts.length, 121);
  assert.deepEqual(parts.map(part => part.path).sort(),
    receipt.files.filter(entry => entry.archiveId).map(entry => entry.path).sort());
  for (const part of parts) {
    assert.deepEqual(files[part.path], { bytes: part.bytes, sha256: part.sha256 }, part.path);
    assert.equal(receipt.files.find(entry => entry.path === part.path).gitBlobSha1, part.gitBlobSha1, part.path);
  }
  for (const path of [recoveredRoot + '/PENDING_TRANSFER.json',
    recoveredRoot + '/avp-2004/original-standalone-v0.11.0.html']) {
    assert.equal(Object.hasOwn(files, path), false, 'AVP remains the owner of its original record');
    assert.equal(admitted(path), true, path);
    assert.equal(admitted(path, { directory: true }), false, path);
    assert.equal(admitted(path, { built: true }), false, path);
  }
  for (const path of [recoveredRoot + '/unreviewed.zip', recoveredRoot + '/alien-earth/extra.zip.part001',
    recoveredRoot + '/../escape', recoveredRoot + '/__proto__', recoveredRoot + '/MANIFEST.json/extra',
    recoveredRoot + '//MANIFEST.json', '/' + recoveredRoot + '/MANIFEST.json',
    recoveredRoot + '/alien-earth/../../private.txt']) {
    for (const directory of [false, true]) for (const built of [false, true])
      assert.equal(admitted(path, { directory, built }), false, path);
  }
});

test('reconciliation verifies all copied Git blobs, fragment hashes and 16 complete archive hashes', async () => {
  const receipt = JSON.parse(readFileSync(new URL(reconciliationPath, root), 'utf8'));
  const copied = new Map(receipt.files.map(entry => [entry.path, entry]));
  const archives = new Map(receipt.archives.map(entry => [entry.id,
    { expected: entry, hash: createHash('sha256'), bytes: 0, parts: 0 }]));
  let copiedFiles = 0;
  const result = await verify('', { readSource: async path => {
    const bytes = readFileSync(new URL(path, root));
    const expected = copied.get(path);
    if (expected) {
      assert.equal(bytes.length, expected.bytes, path);
      const gitBlob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
      assert.equal(gitBlob, expected.gitBlobSha1, 'Changed copied Git blob: ' + path);
      copiedFiles++;
      if (expected.archiveId) {
        const archive = archives.get(expected.archiveId);
        assert.ok(archive, 'Unknown recovered archive: ' + path);
        assert.equal(archive.bytes, expected.offset, 'Out-of-order recovered range: ' + path);
        archive.hash.update(bytes); archive.bytes += bytes.length; archive.parts++;
      }
    }
    return bytes;
  } });
  assert.equal(copiedFiles, 123);
  assert.equal(result.files, 140);
  assert.equal(result.bytes, Object.values(files).reduce((total, entry) => total + entry.bytes, 0));
  assert.equal(result.sourceOnly, true);
  for (const { expected, hash: archiveHash, bytes, parts } of archives.values()) {
    assert.equal(bytes, expected.bytes, expected.id);
    assert.equal(parts, expected.fragmentCount, expected.id);
    assert.equal(archiveHash.digest('hex'), expected.sha256, 'Changed reconstructed archive: ' + expected.id);
  }
});

test('reconciled source bytes cannot self-authorize mutation, truncation or absence', async () => {
  const path = recoveredRoot + '/MANIFEST.json';
  const original = readFileSync(new URL(path, root));
  const altered = Buffer.from(original); altered[0] ^= 1;
  const read = replacement => async requested => requested === path ? replacement : readFileSync(new URL(requested, root));
  await assert.rejects(verify('', { readSource: read(altered) }), /Changed historical archive bytes/);
  await assert.rejects(verify('', { readSource: read(original.subarray(1)) }), /Changed historical archive size/);
  await assert.rejects(verify('', { readSource: async requested => {
    if (requested === path) throw new Error('missing reconciled source');
    return readFileSync(new URL(requested, root));
  } }), /missing reconciled source/);
  let reads = 0;
  assert.deepEqual(await verify('', { built: true, readSource: async () => { reads++; throw new Error('archive read in build'); } }),
    { sourceOnly: true, files: 0 });
  assert.equal(reads, 0);
});

test('DLC archive source admission is exact, typed and excluded from builds', () => {
  const files = [
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/README_V12.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/src/dlc-prometheus/content.json",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/LICENSE_NOTICE.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/CODEX_PROMETHEUS_V12.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v8/README_V8.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v4/README.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v4/CODEX_PROMETHEUS_V4.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v5/README_V5.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/development/README.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/development/v6/README.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v1/content.json",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v1/README.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v3/README.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v3/CODEX_PROMETHEUS_V3.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v2/README.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v2/CODEX_PROMETHEUS_V2.md",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/RULES_V12.json",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/PORTAL_CLEARANCE_CHANGES.json",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/REFERENCE_MATRIX_V11.json",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/RULES_V11.json",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/QA_SUMMARY_V12.json",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/rules-v10.json",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/QA_SUMMARY_V11.json",
  "archives/dlc-source-recovery-20261126/prometheus/parts/ALIENS_TANTALUS_DLC_PROMETHEUS_V12.zip.part-000",
  "archives/dlc-source-recovery-20261126/prometheus/parts/ALIENS_TANTALUS_DLC_PROMETHEUS_V12.zip.part-001",
  "archives/dlc-source-recovery-20261126/prometheus/MANIFEST.json",
  "archives/dlc-source-recovery-20261126/prometheus/ZIP_CONTENTS.json",
  "archives/dlc-source-recovery-20261126/prometheus/IMAGE_CANDIDATES.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/NOTICE_ASSETS.md",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/README.md",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/audio-incarnation/manifest.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/concordance/manifest.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/incarnation/manifest.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/BASE_PROVENANCE.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/BASE_PROVENANCE_V18.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/BASE_PROVENANCE_V19.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/CAMPAGNE_ET_DIALOGUES_V20.md",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/REGISTRE_CONCORDANCE_V19.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/REGISTRE_CONVERGENCES_V20.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V14.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V15.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V17.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V18.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V19.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V20.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/SOURCES_V14.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/SOURCES_V18.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v13/ROMULUS_MANIFEST_V13.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v13/SOURCES_V13.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v15/SOURCES_V15.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/ROMULUS_MANIFEST_V16.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/SOURCES_V16.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa/ASSET_CONTINUITY_V16.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa/CAPTURES_V16.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa/PDF_LAYOUT_V16.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa/TEST_SCHEMA_CHANGES_V16.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v17/BASE_PROVENANCE_V17.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v17/SOURCES_V17.json",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/qa/fixtures/v13/manifest.json",
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-000",
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-001",
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-002",
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-003",
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-004",
  "archives/dlc-source-recovery-20261126/romulus/MANIFEST.json",
  "archives/dlc-source-recovery-20261126/romulus/ZIP_CONTENTS.json",
  "archives/dlc-source-recovery-20261126/romulus/IMAGE_CANDIDATES.json",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/CHANGELOG.md",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/README_FR.md",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/docs/CODEX_ISOLATION.md",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/docs/METRIQUES.json",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/docs/QA_RESUME.md",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/src/content.json",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-000",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-001",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-002",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-003",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-004",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-005",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-006",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-007",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-008",
  "archives/dlc-source-recovery-20261126/alien-isolation/MANIFEST.json",
  "archives/dlc-source-recovery-20261126/alien-isolation/ZIP_CONTENTS.json",
  "archives/dlc-source-recovery-20261126/alien-isolation/IMAGE_CANDIDATES.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/LIRE_DABORD.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/NOTICE.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/SHA256SUMS.txt",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/AUDIT_FIDELITE_V0_10.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_10.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_2.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_3.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_4.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_5.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_6.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_7.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_8.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_9.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CODEX_AVPR.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CODEX_V0_10.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CONTENT_MANIFEST.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/FIDELITY_CHANGES.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/FIDELITY_MANIFEST.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/STATUT_ET_SOURCES.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v03/content.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v04/content.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v05/content.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v06/content.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v07/content.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v08/content.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v09/content.json",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/tests-v09-original/README.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/rapport/ENVIRONNEMENT.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/rapport/HISTORIQUE_VALIDATION_0_10.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/rapport/QA.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/tests/fixtures/previous-v07/PROVENANCE.md",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/tests/fixtures/previous-v09/PROVENANCE.md",
  "archives/dlc-source-recovery-20261126/avpr/parts/ALIENS_TANTALUS_DLC_AVPR_V0_10.zip.part-000",
  "archives/dlc-source-recovery-20261126/avpr/parts/ALIENS_TANTALUS_DLC_AVPR_V0_10.zip.part-001",
  "archives/dlc-source-recovery-20261126/avpr/parts/ALIENS_TANTALUS_DLC_AVPR_V0_10.zip.part-002",
  "archives/dlc-source-recovery-20261126/avpr/parts/ALIENS_TANTALUS_DLC_AVPR_V0_10.zip.part-003",
  "archives/dlc-source-recovery-20261126/avpr/MANIFEST.json",
  "archives/dlc-source-recovery-20261126/avpr/ZIP_CONTENTS.json",
  "archives/dlc-source-recovery-20261126/avpr/IMAGE_CANDIDATES.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_10_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_2_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_3_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_4_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_5_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_6_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_7_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_8_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_9_0.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/NOTICE.txt",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/README.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/ADAPTATION.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/ASSETS_STATUS.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/CODEX_LEVEL_DESIGN.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/COUNTS.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/COUNTS_010.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/DOCUMENT_COUNTS.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/FIDELITY_RULES_010.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/INTEGRATION_CODEX.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/PROVENANCE.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/SOURCES.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/content-manifest.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/fidelity/REFERENCE_LEDGER.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/history-v09/CODEX_LEVEL_DESIGN_0_9.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/legacy/README.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/DIAGNOSTIC_HISTORY.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/QA_REPORT.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/history06/README.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/history08/DIAGNOSTIC_HISTORY_08.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/history08/README.md",
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-000",
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-001",
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-002",
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-003",
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-004",
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-005",
  "archives/dlc-source-recovery-20261126/colonial-marines/MANIFEST.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/ZIP_CONTENTS.json",
  "archives/dlc-source-recovery-20261126/colonial-marines/IMAGE_CANDIDATES.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/CHANGELOG_V11.md",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/LICENSE_NOTICE.md",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/README.md",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/AUDIT_FIDELITE_V11.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/CODEX_REGLES_V11.md",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/ROOMS_V11.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/base-v10-data.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/reference-corpus-v10.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/reference-corpus-v11.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/rules-v10.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/rules-v11.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/game/data.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/integration/README.md",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/qa/README.md",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/requirements-qa.txt",
  "archives/dlc-source-recovery-20261126/alien5-lazare/parts/DLC_ALIEN5_PROJET_LAZARE_V11_CANDIDAT.zip.part-000",
  "archives/dlc-source-recovery-20261126/alien5-lazare/MANIFEST.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/ZIP_CONTENTS.json",
  "archives/dlc-source-recovery-20261126/alien5-lazare/IMAGE_CANDIDATES.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/README.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/CHANGELOG.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/CODEX_COMPLET_v0.6.0.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/CODEX_COMPLET_v0.7.0.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/CONTENT_MANIFEST.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/INTEGRATION.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/KNOWN_LIMITS.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/REGISTRE_FIDELITE_V7.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SMOKE_TEST_MANUEL.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCES_ET_FIDELITE.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCE_PROVENANCE_V3_INHERITED.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCE_V4.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCE_V5.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCE_V7.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/content-v7.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/qa/REPRODUCIBILITE.md",
  "archives/blackout-source-recovery-20261126/alien-blackout/parts/ALIENS_TANTALUS_DLC_ALIEN_BLACKOUT_v0.7.0.zip.part-000",
  "archives/blackout-source-recovery-20261126/alien-blackout/parts/ALIENS_TANTALUS_DLC_ALIEN_BLACKOUT_v0.7.0.zip.part-001",
  "archives/blackout-source-recovery-20261126/alien-blackout/parts/ALIENS_TANTALUS_DLC_ALIEN_BLACKOUT_v0.7.0.zip.part-002",
  "archives/blackout-source-recovery-20261126/alien-blackout/parts/ALIENS_TANTALUS_DLC_ALIEN_BLACKOUT_v0.7.0.zip.part-003",
  "archives/blackout-source-recovery-20261126/alien-blackout/MANIFEST.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/ZIP_CONTENTS.json",
  "archives/blackout-source-recovery-20261126/alien-blackout/IMAGE_CANDIDATES.json",
  "archives/dlc-source-recovery-20261126/reconstruct.py",
  "archives/dlc-source-recovery-20261126/README.md"
];
  const directories = [
  "archives",
  "archives/blackout-source-recovery-20261126",
  "archives/blackout-source-recovery-20261126/alien-blackout",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs",
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/qa",
  "archives/blackout-source-recovery-20261126/alien-blackout/parts",
  "archives/dlc-source-recovery-20261126",
  "archives/dlc-source-recovery-20261126/alien-isolation",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/docs",
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/src",
  "archives/dlc-source-recovery-20261126/alien-isolation/parts",
  "archives/dlc-source-recovery-20261126/alien5-lazare",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/game",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/integration",
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/qa",
  "archives/dlc-source-recovery-20261126/alien5-lazare/parts",
  "archives/dlc-source-recovery-20261126/avpr",
  "archives/dlc-source-recovery-20261126/avpr/documents",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v03",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v04",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v05",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v06",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v07",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v08",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v09",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/tests-v09-original",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/rapport",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/tests",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/tests/fixtures",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/tests/fixtures/previous-v07",
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/tests/fixtures/previous-v09",
  "archives/dlc-source-recovery-20261126/avpr/parts",
  "archives/dlc-source-recovery-20261126/colonial-marines",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/fidelity",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/history-v09",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/legacy",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/history06",
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/history08",
  "archives/dlc-source-recovery-20261126/colonial-marines/parts",
  "archives/dlc-source-recovery-20261126/prometheus",
  "archives/dlc-source-recovery-20261126/prometheus/documents",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/development",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/development/v6",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v1",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v2",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v3",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v4",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v5",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v8",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/src",
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/src/dlc-prometheus",
  "archives/dlc-source-recovery-20261126/prometheus/parts",
  "archives/dlc-source-recovery-20261126/romulus",
  "archives/dlc-source-recovery-20261126/romulus/documents",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/audio-incarnation",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/concordance",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/incarnation",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v13",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v15",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v17",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/qa",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/qa/fixtures",
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/qa/fixtures/v13",
  "archives/dlc-source-recovery-20261126/romulus/parts"
];
  for (const path of files) {
    assert.equal(admitted(path), true, path);
    assert.equal(admitted(path, {directory:true}), false, path);
    assert.equal(admitted(path, {built:true}), false, path);
  }
  for (const path of directories) {
    assert.equal(admitted(path, {directory:true}), true, path);
    assert.equal(admitted(path), false, path);
    assert.equal(admitted(path, {directory:true,built:true}), false, path);
  }
  for (const root of ['archives/dlc-source-recovery-20261126', 'archives/blackout-source-recovery-20261126']) {
    for (const suffix of ['/unreviewed.zip', '/../private.txt', '/parts/extra', '/README.md/extra']) {
      assert.equal(admitted(root+suffix), false, root+suffix);
      assert.equal(admitted(root+suffix, {directory:true}), false, root+suffix);
    }
  }
});

test('all 347 recovered files retain exact independently pinned bytes, with original AVP records', async () => {
  assert.equal(Object.keys(DLC_ARCHIVE_FILES_20261126).length, 207);
  assert.equal(Object.keys(files).length, 140);
  const proof = await verifyRecoveredDlcArchives20261126(fileURLToPath(root));
  assert.deepEqual(proof, { ok: true, files: 347, bytes: 1535849919, built: false });
});
