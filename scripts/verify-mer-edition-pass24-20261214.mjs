/* La Mer des Chagrins 0.10.21. Keep the 576 work items stable. Check each
 * reference against the actual image, its metadata and the recorded render.
 * The rack, map, gallery and cadence suites exercise the separate surfaces. */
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
const index = bible.editionHistory.findIndex(row => row.version === '0.10.21');
assert.ok(index >= 0);
const [published, previous, ...history] = bible.editionHistory.slice(index);
const { currentEdition: edition, currentWorkLedger: ledger } = published;
const receipt = doc('VALIDATION_0_10_21');
const generated = doc('GENERATION_0_10_21');
// Replay exactly the reviewed manifests and pack. Live PNG paths, bytes
// and public admission remain under test independently of that replay.
const publishedFile = path => readReviewedSource(path, receipt.inputs.find(input => input.path === path).sha256);
const manifest = publishedFile(root + 'SPRITE_MANIFEST.json');
const runtime = publishedFile(root + 'RUNTIME_MANIFEST.json');
const entries = new Map(bible.entries.map(e => [e.id, e]));
const admitted = new Map(manifest.assets.map(a => [a.id, a]));
const version = '0.10.21';
const resolved = 'resolved-for-declared-scope';
const families = ['acid', 'flame', 'foam', 'impact', 'muzzle', 'spark'];
const referenceIds = new Map(families.map(name => [
  'MER-PROP-effects-' + name + '-W01', ['-rise', '', '-fade'].map(suffix => 'effects/' + name + suffix)
]));
const rack = 'equipment/armory-rack-stocked', audio = 'decor/audio-tranquillizer';
referenceIds.set('MER-PROP-equipment-armory-rack-W01', [rack, 'equipment/armory-rack']);
const visuals = new Map([
  ['MER-PROP-equipment-armory-rack-W02', [rack]],
  ['MER-PROP-audio-tranquillizer-W02', [audio]]
]);
const additions = new Map([...referenceIds, ...visuals]);

test('La Mer • neuf changements justifiés, archivage complet des 576 travaux antérieurs', () => {
  assert.equal(edition.version, version);
  assert.equal(previous.version, '0.10.20');
  assert.equal(previous.publishedCommit, '305503edb82039d5a943f4e13918205e30092c62');
  assert.equal(fingerprint(previous), '1b77160363c68793e0da4f0a02908bc74e35b0c2c45c50e9a9da158ed768c310');
  assert.equal(fingerprint(history), '3fb75e09a8cb994e58280026dfd2a494ad3bc9baaea663c2e30637aa411f31b1');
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
    if (referenceIds.has(row.id)) continue;
    const { currentProduction: current, productionHistory } = entries.get(row.entryId);
    assert.equal(current.version, version);
    assert.notEqual(productionHistory.at(-1).version, version);
    assert.deepEqual(current.continuationAssetIds, row.assetIds);
    assert.ok(current.scopeNotes.includes(row.note));
    assert.equal(current.canonicalOneToOneCertified, false);
  }
  assert.deepEqual(counts, { [resolved]: 534, 'partially-implemented': 14, open: 28 });
  assert.deepEqual(ledger.counts, counts);
  assert.deepEqual(ledger.resolvedByEvidenceVersion, { ...old.resolvedByEvidenceVersion, [version]: additions.size });
  assert.deepEqual(receipt.workLedger, { itemCount: 576, counts, priorResolved: 525, changedToResolved: 9 });
  const pending = ledger.items.filter(item => item.status !== resolved).map(item => item.id);
  assert.deepEqual(edition.remainingPriorities.flatMap(group => group.workIds).sort(), pending.sort());
});

test('La Mer • le meuble et la fiche audio utilisent deux nouveaux PNG distincts', () => {
  const { files } = reviewedMerVisual20261126();
  const context = {};
  const artPack = runtime.files.find(f => f.path === root + 'src/art-pack.js');
  vm.runInNewContext(readReviewedBytes(artPack.path, artPack.sha256).toString('utf8'), context);
  const pack = JSON.parse(JSON.stringify(context.SoSArtPack));
  assert.equal(runtime.revision, version);
  assert.equal(admitted.size, 274);
  assert.equal(pack.spriteCount, admitted.size);
  assert.deepEqual(published.currentEditionAssetIndex, manifest.assets.slice(272));
  assert.deepEqual(JSON.parse(read(root + 'SPRITE_MANIFEST.json')).assets.slice(0, 274), manifest.assets);
  assert.equal(edition.previousCompleteAssetRowsSha256, receipt.metadata.previousEditionAssetRowsSha256);
  assert.equal(receipt.metadata.previousEditionPngAndMetadataUnchanged, 272);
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
  assert.equal(generated.newOriginalPngs, 2);
  assert.deepEqual(generated.assets.map(a => a.id).sort(), [...visuals.values()].flat().sort());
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
    assert.deepEqual(entry.runtimeSurfaces, ['gallery', row.id === audio ? 'map' : 'world-renderer']);
    const binding = edition.bindings.find(b => b.assetId === row.id);
    assert.deepEqual(binding.entryIds, [...new Set(ledger.items.filter(w => w.assetIds?.includes(row.id)).map(w => w.entryId))]);
  }
  for (const path of [source + edition.generationRecord, source + edition.validationRecord,
    'scripts/qa-mer-rack-pass24.py', 'scripts/qa-mer-audio-note-pass24.py', 'scripts/qa-mer-cadence-pass24.py', 'scripts/qa-mer-gallery-pass24.py']) {
    assert.ok(read(path).length > 0);
    assert.equal(admit(path), true);
    assert.equal(admit(path, { built: true }), false);
  }
});

test('La Mer • le registre MER-PROP couvre ses 207 travaux, avec 90 visuels et 84 références', () => {
  const propWork = bible.entries.filter(e => e.id.startsWith('MER-PROP-')).flatMap(e => e.missingWork);
  const coverage = domain => {
    const ids = new Set(propWork.filter(row => !domain || row.domain === domain).map(row => row.id));
    const count = source => source.items.filter(row => ids.has(row.id) && row.status === resolved).length;
    return { before: count(previous.currentWorkLedger), after: count(ledger), total: ids.size };
  };
  assert.deepEqual(coverage(), { before: 198, after: 207, total: 207 });
  assert.deepEqual(coverage('visual'), { before: 88, after: 90, total: 90 });
  assert.deepEqual(coverage('reference'), { before: 77, after: 84, total: 84 });
  assert.deepEqual(receipt.coverage.propReferences, coverage('reference'));
  assert.deepEqual(receipt.coverage.propVisuals, coverage('visual'));
  assert.deepEqual(edition.newWorldIntegratedAssetIds, [rack]);
  assert.deepEqual(edition.newInterfaceAssetIds, [audio]);
  const { audioVariant } = entries.get('MER-PROP-audio-tranquillizer');
  assert.equal(audioVariant.includeInNovelCampaign, false);
  assert.equal(receipt.audio.sourceId, audioVariant.evidenceSource);
  assert.deepEqual(receipt.audio.scope, audioVariant.sceneCandidates);
  assert.deepEqual(receipt.audio.scope, admitted.get(audio).metadata.sceneScope);
  assert.equal(admitted.get(audio).metadata.mapNoteOnly, true);
  assert.equal(admitted.get(audio).metadata.continuity, 'audio_dirk_maggs_optional');
  assert.equal(published.currentSourceReview.fullNovelCompared, false);
  assert.equal(published.currentSourceReview.newCanonicalAppearanceFactsClaimed, false);
  assert.deepEqual(published.currentSourceReview.primarySourcesReopened, [receipt.audio.sourceReview]);
  assert.deepEqual(admitted.get(rack).metadata.sceneScope, entries.get('MER-PROP-equipment-armory-rack').runtime.roomIds);
  assert.equal(admitted.get(rack).metadata.stateSource, 'equipment/armory-rack');
  assert.deepEqual([manifest.coverage.runtimeWorldMappings, manifest.coverage.interfaceOnlyAssets], [246, 28]);
  assert.equal(receipt.metadata.previousEditionAssetRowsSha256, manifest.priorEdition0_10_20Integrity.completeAssetRowsSha256);
  assert.equal(fingerprint(manifest.assets.slice(0, 272)), '51f9ca1d237fdaeae0d4ca61c73d4c943e0b9c16acdd63beec09cee4d681eaae');
});

test('La Mer • vingt observations identifient le PNG et le rendu de chaque état', () => {
  const images = new Set(), facts = new Set();
  assert.deepEqual(receipt.referenceReviews.map(r => r.workId), [...referenceIds.keys()]);
  for (const [index, review] of receipt.referenceReviews.entries()) {
    const entry = entries.get(review.workId.slice(0, -4));
    assert.equal(entry.assetModuleId, review.id);
    assert.deepEqual(review.sourceIds, ['PROJECT-ART', 'PROJECT-RUNTIME']);
    assert.ok(review.sourceIds.every(id => entry.evidence.sourceIds.includes(id)));
    assert.equal(review.canonicalOneToOneCertified, false);
    assert.match(review.limit, /adaptation/);
    const work = ledger.items.find(row => row.id === review.workId);
    assert.deepEqual(entry.referenceReview, {version, receipt: edition.validationRecord + '#/referenceReviews/' + index, workId: work.id});
    assert.deepEqual(review.frames.map(frame => frame.assetId), work.assetIds);
    const isRack = review.id === 'equipment/armory-rack';
    const effect = review.id.split('/')[1];
    const record = ['acid', 'spark'].includes(effect) ? 'VALIDATION_0_10_19' : 'VALIDATION_0_10_20';
    assert.equal(review.receipt, isRack ? edition.validationRecord + '#/rack' : record + '.json#/vfx/captures');
    for (const frame of review.frames) {
      const row = admitted.get(frame.assetId);
      assert.equal(frame.sha256, sha(read(row.path)));
      assert.equal(frame.sha256, row.sha256);
      assert.deepEqual(frame.sourceSize, [row.width, row.height]);
      assert.deepEqual(frame.visibleBoundsAlpha8, row.visibleBoundsAlpha8);
      assert.equal(frame.visiblePixelsAlpha8, row.visiblePixelCountAlpha8);
      assert.deepEqual(frame.pivot, row.metadata.pivot);
      assert.equal(frame.worldHeight, row.metadata.worldHeight);
      assert.ok(frame.observedTrait.length > 30 && work.note.includes(frame.observedTrait));
      images.add(frame.sha256);
      facts.add(frame.observedTrait);
      if (isRack) {
        const name = frame.assetId.split('/')[1] + '.png';
        for (const view of receipt.rack.views)
          assert.ok(Object.values(view.samples).some(sample => sample.pictures.some(p => p.key === name)));
      } else {
        const { captures } = doc(record).vfx;
        const suffix = '-' + frame.assetId.split('/')[1] + '.png';
        assert.deepEqual(frame.captures, Object.fromEntries(Object.entries(captures).filter(([name]) => name.endsWith(suffix))));
        for (const mode of ['HYBRID','CLASSIC']) assert.ok(Object.keys(frame.captures).some(name => name.startsWith(mode+'-')));
      }
    }
  }
  assert.equal(images.size, 20);
  assert.equal(facts.size, images.size);
});

test('La Mer • six parcours de rendu par cadence, deux traversées continues du moteur', () => {
  const { cycles, rates } = receipt.vfx;
  const count = side => cycles.filter(row => row[side].length === 3).length;
  assert.equal(new Set(cycles.map(row => [row.effect, row.mode, row.fps].join('/'))).size, 6 * rates.length);
  assert.deepEqual(receipt.coverage.cadences, { before: count('before'), after: count('after'), total: cycles.length });
  assert.deepEqual(receipt.coverage.cadences, { before: 46, after: 54, total: 54 });
  for (const part of ['rack','audio','vfx','gallery']) assert.deepEqual(receipt[part].errors, []);
  assert.equal(edition.validation.continuousEngineCampaigns, 2);
  assert.deepEqual(receipt.engineJourneys.map(r => r.presentation), ['HYBRID', 'CLASSIC']);
  for (const run of receipt.engineJourneys) {
    assert.equal(run.resumeEach, false);
    assert.equal(run.passed, true);
    assert.equal(new Set(run.rooms).size, 50);
    assert.equal(run.objectives, 33);
  }
});
