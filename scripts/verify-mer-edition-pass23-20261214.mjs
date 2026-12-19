/* La Mer des Chagrins 0.10.20. Verify the two inventory measures against
 * the complete preceding edition and the assets actually admitted to play.
 * The effects and reception tests check their separate Chromium traces. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { readReviewedBytes, readReviewedSource } from './completion-pass20.mjs';
import { merVisualPathAdmission20261126 as admit, reviewedMerVisual20261126 } from './mer-des-chagrins-visual-admission-20261126.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fingerprint = data => sha(JSON.stringify(data));
const source = 'docs/mer-des-chagrins-20261126/';
const root = 'dlc/sea-of-sorrows-visual/';
const doc = name => JSON.parse(read(source + name + '.json'));
const bible = doc('BIBLE_COMPLETION_20261126');
const index = bible.editionHistory.findIndex(row => row.version === '0.10.20');
assert.ok(index >= 0);
const [published, previous, ...history] = bible.editionHistory.slice(index);
const { currentEdition: edition, currentWorkLedger: ledger } = published;
const receipt = doc('VALIDATION_0_10_20');
const generated = doc('GENERATION_0_10_20');
// Read the exact inputs of the archived run while keeping the public PNG
// checks on the live distribution. Every inverse step validates both digests.
const publishedFile = path => readReviewedSource(path, receipt.inputs.find(input => input.path === path).sha256);
const manifest = publishedFile(root + 'SPRITE_MANIFEST.json');
const runtime = publishedFile(root + 'RUNTIME_MANIFEST.json');
const entries = new Map(bible.entries.map(e => [e.id, e]));
const admitted = new Map(manifest.assets.map(a => [a.id, a]));
const version = '0.10.20';
const resolved = 'resolved-for-declared-scope';
const effects = ['flame', 'foam', 'impact', 'muzzle'];
const additions = new Map(effects.map(name => [
  'MER-PROP-effects-' + name + '-W02', ['rise', 'fade'].map(phase => 'effects/' + name + '-' + phase)
]));
additions.set('MER-PERS-worker-W02', ['characters/worker']);

test('La Mer • les 263 fiches graphiques et les 576 travaux antérieurs restent consultables', () => {
  assert.equal(edition.version, version);
  assert.equal(previous.version, '0.10.19');
  assert.equal(previous.publishedCommit, '41a1f07184c3d79f42addbb9c81969a4e33b39ed');
  assert.equal(fingerprint(previous), '5de5f438a8bc55945dc4189712c4b92fc2ff0b1bc798bea7536a7d1333a59460');
  assert.equal(fingerprint(history), '277b6333be203abf1bd8219221198b7e9242890c09305ea9b4c0f3442f0daa88');
  assert.equal(fingerprint(bible.entries.map(e => e.missingWork)), 'f7c6bbcd88a72eadebe71042209d94335948b20dbdc9b968191c3c8592092b75');
  assert.equal(entries.size, 239);
  const old = previous.currentWorkLedger;
  assert.equal(ledger.historicalWorkItemsSha256, old.historicalWorkItemsSha256);
  assert.equal(old.items.length, 576);
  assert.deepEqual(ledger.items.map(item => item.id), old.items.map(item => item.id));
  const counts = {};
  for (const [i, row] of ledger.items.entries()) {
    const prior = old.items[i];
    counts[row.status] = (counts[row.status] ?? 0) + 1;
    if (!additions.has(row.id)) {
      assert.deepEqual(row, prior);
      continue;
    }
    assert.equal(prior.status, 'open');
    assert.equal(row.status, resolved);
    assert.deepEqual(row.evidenceHistory, [prior]);
    assert.equal(row.evidenceVersion, version);
    assert.equal(row.entryId, prior.entryId);
    assert.deepEqual(row.assetIds, additions.get(row.id));
    const { currentProduction: current, productionHistory } = entries.get(row.entryId);
    assert.equal(current.version, version);
    assert.notEqual(productionHistory.at(-1).version, version);
    assert.deepEqual(current.continuationAssetIds, row.assetIds);
    assert.ok(current.scopeNotes.includes(row.note));
    assert.equal(current.canonicalOneToOneCertified, false);
  }
  assert.deepEqual(counts, { [resolved]: 525, 'partially-implemented': 14, open: 37 });
  assert.deepEqual(ledger.counts, counts);
  assert.deepEqual(ledger.resolvedByEvidenceVersion, { ...old.resolvedByEvidenceVersion, [version]: additions.size });
  assert.deepEqual(receipt.workLedger, { itemCount: 576, counts, priorResolved: 520, changedToResolved: 5 });
  const pending = ledger.items.filter(item => item.status !== resolved).map(item => item.id);
  assert.deepEqual(edition.remainingPriorities.flatMap(group => group.workIds).sort(), pending.sort());
});

test('La Mer • neuf images distinctes enrichissent le jeu, les justificatifs restent privés', () => {
  const { files } = reviewedMerVisual20261126();
  const context = {};
  const artPack = runtime.files.find(f => f.path === root + 'src/art-pack.js');
  vm.runInNewContext(readReviewedBytes(artPack.path, artPack.sha256).toString('utf8'), context);
  const pack = JSON.parse(JSON.stringify(context.SoSArtPack));
  assert.equal(runtime.revision, version);
  assert.equal(admitted.size, 272);
  assert.equal(pack.spriteCount, admitted.size);
  assert.deepEqual(published.currentEditionAssetIndex, manifest.assets.slice(263));
  assert.deepEqual(JSON.parse(read(root + 'SPRITE_MANIFEST.json')).assets.slice(0, 272), manifest.assets);
  assert.equal(edition.previousCompleteAssetRowsSha256, receipt.metadata.previousEditionAssetRowsSha256);
  assert.equal(receipt.metadata.previousEditionPngAndMetadataUnchanged, 263);
  assert.equal(receipt.metadata.verifiedPngFiles, admitted.size);
  assert.equal(receipt.metadata.uniquePngHashes, admitted.size);
  assert.equal(receipt.metadata.verifiedBytes, manifest.counts.bytes);
  assert.equal(new Set(manifest.assets.map(a => a.sha256)).size, admitted.size);
  assert.equal(edition.newPngBytes, generated.assets.reduce((n, a) => n + a.sizeBytes, 0));
  assert.equal(edition.totalPngBytes, previous.currentEdition.totalPngBytes + edition.newPngBytes);
  assert.equal(edition.totalPngBytes, manifest.counts.bytes);
  assert.equal(edition.parentCommit, previous.publishedCommit);
  for (const review of [generated, receipt, edition, manifest]) assert.equal(review.canonicalOneToOneCertified, false);
  for (const review of [generated, receipt]) {
    assert.equal(review.parentCommit, edition.parentCommit);
    assert.equal(review.version, version);
  }
  assert.equal(receipt.originalCampaignChanged, false);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.equal(generated.pixelEditing, false);
  assert.equal(generated.newOriginalPngs, 9);
  assert.deepEqual(generated.assets.map(a => a.id).sort(), [...additions.values()].flat().sort());
  assert.deepEqual(edition.assetIds, generated.assets.map(a => a.id));
  assert.deepEqual(edition.bindings.map(binding => binding.assetId), edition.assetIds);
  for (const input of [...receipt.inputs, ...generated.projectSources]) assert.equal(sha(readReviewedBytes(input.path, input.sha256)), input.sha256, input.path);
  for (const row of generated.assets) {
    const entry = admitted.get(row.id);
    const [category, key] = row.id.split('/');
    assert.deepEqual(entry.metadata, pack.assets[category][key]);
    assert.equal(row.path, root + entry.metadata.src);
    assert.equal(entry.provenance.promptSource, source + edition.generationRecord);
    assert.equal(entry.provenance.promptId, row.id);
    assert.ok(row.prompt.length > 100 && row.originalBytesPreserved && !row.reused);
    assert.equal(row.referenceSha256, sha(read(row.referenceSourcePath)));
    assert.notEqual(row.referenceSha256, row.sha256);
    assert.equal(row.sha256, sha(read(row.path)));
    assert.equal(entry.sha256, row.sha256);
    assert.equal(files.get(row.path).sha256, row.sha256);
    assert.ok(admit(row.path, { built: true }));
    assert.deepEqual(entry.runtimeSurfaces, ['gallery', 'world-renderer']);
    const binding = edition.bindings.find(b => b.assetId === row.id);
    assert.deepEqual(binding.entryIds, ledger.items.filter(w => w.assetIds?.includes(row.id)).map(w => w.entryId));
  }
  for (const path of [source + edition.generationRecord, source + edition.validationRecord,
    'scripts/qa-mer-effects-pass23-20261214.py', 'scripts/qa-mer-personnel-pass23-20261214.py']) {
    assert.ok(read(path).length > 0);
    assert.equal(admit(path), true);
    assert.equal(admit(path, { built: true }), false);
  }
});

test('La Mer • les profils disposent de 17 illustrations et les six effets de leurs trois phases', () => {
  const profiles = new Set(bible.entries.map(e => e.characterId).filter(Boolean));
  const keys = bible.entries.filter(e => e.id.startsWith('MER-PROP-effects-')).map(e => e.id.slice('MER-PROP-'.length).replace('-', '/'));
  const historical = new Set(manifest.assets.slice(0, 263).map(a => a.id));
  const humans = set => [...profiles].filter(id => set.has('characters/' + id));
  const cycles = set => keys.filter(id => ['', '-rise', '-fade'].every(phase => set.has(id + phase)));
  assert.deepEqual(humans(admitted).filter(id => !humans(historical).includes(id)), ['worker']);
  assert.deepEqual(cycles(admitted).filter(id => !cycles(historical).includes(id)).sort(), effects.map(id => 'effects/' + id));
  assert.equal(profiles.size, 17);
  assert.equal(keys.length, 6);
  assert.deepEqual(receipt.coverage.humanProfiles,
    { before: humans(historical).length, after: humans(admitted).length, total: profiles.size });
  assert.deepEqual(receipt.coverage.effectCycles,
    { before: cycles(historical).length, after: cycles(admitted).length, total: keys.length });
  assert.equal(humans(admitted).length, profiles.size);
  assert.equal(cycles(admitted).length, keys.length);
  assert.equal(entries.get('MER-PERS-worker').evidence.status, 'original-composite');
  assert.deepEqual(entries.get('MER-PERS-worker').authoredCastPlacements, []);
  assert.equal(edition.validation.continuousEngineCampaigns, 2);
  assert.deepEqual(receipt.engineJourneys.map(r => r.presentation), ['HYBRID', 'CLASSIC']);
  for (const run of receipt.engineJourneys) {
    assert.equal(run.passed, true);
    assert.equal(new Set(run.rooms).size, 50);
    assert.equal(run.objectives, 33);
  }
});

test('La Mer • chaque commande visible passe le contrôle de cadrage sur onze écrans', () => {
  const { hud } = receipt;
  assert.equal(sha(readReviewedBytes(hud.path, hud.sha256)), hud.sha256);
  assert.equal(hud.beforeSha256, 'f5e12a8b91479e63409f2f3829aed313cb6f56da0c6b0afe499cabc5ee26a0ab');
  assert.equal(hud.rows.length, 11);
  assert.equal(new Set(hud.rows.map(r => [r.width, r.height].join('x'))).size, 11);
  for (const field of ['before', 'after', 'total']) {
    assert.equal(hud[field], hud.rows.reduce((sum, item) => sum + item[field], 0));
  }
  assert.deepEqual([hud.before, hud.after, hud.total], [118, 127, 127]);
  for (const row of hud.rows) {
    assert.ok(0 < row.before && row.before <= row.total);
    assert.equal(row.after, row.total);
  }
});
