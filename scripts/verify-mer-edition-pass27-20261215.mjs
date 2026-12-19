/* Verify the links between the registry, actual images and separate
 * in-game, cadence and gallery observations for visual edition 0.10.23. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { readReviewedBytes, readReviewedSource } from './completion-pass20.mjs';
import { merVisualPathAdmission20261126 as admit, reviewedMerVisual20261126 } from './mer-des-chagrins-visual-admission-20261126.mjs';

const root = 'dlc/sea-of-sorrows-visual/';
const docs = 'docs/mer-des-chagrins-20261126/';
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const json = path => JSON.parse(read(path));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fingerprint = data => sha(JSON.stringify(data));
const version = '0.10.23';
const parentCommit = 'f00403fbb2a1fa42fbca68bd60bc02da033062d9';
// Recover the complete 0.10.23 records, including the original poses and
// production history. Confirm every published PNG still exists in the pack.
const bible = readReviewedSource(docs + 'BIBLE_COMPLETION_20261126.json',
  '038d44d52022f9701cec4c383b88dbbcb9ea50ddc81e3da817d8cf4dc883915e');
const { currentEdition: edition, currentWorkLedger: ledger, editionHistory: [previous, ...history] } = bible;
const receipt = json(docs + 'VALIDATION_0_10_23.json');
const generated = json(docs + 'GENERATION_0_10_23.json');
const publishedFile = path => readReviewedSource(path, receipt.inputs.find(input => input.path === path).sha256);
const manifest = publishedFile(root + 'SPRITE_MANIFEST.json');
const runtime = publishedFile(root + 'RUNTIME_MANIFEST.json');
const publishedBytes = path => readReviewedBytes(path, runtime.files.find(row => row.path === path).sha256);
const { rooms } = json('dlc/sea-of-sorrows/data/campaign.json');
const { creatures, motion, galleryCreatures: gallery } = receipt;
const resolved = 'resolved-for-declared-scope';
const partial = 'partially-implemented';
const kinds = ['adult', 'queen', 'facehugger', 'captureAdult'];
const work = new Map(kinds.map(kind => ['MER-PERS-' + kind + (kind === 'facehugger' ? '-W01' : '-W02'), kind]));
const form = kind => kind === 'captureAdult' ? 'adult' : kind;
const poses = kind => ({
  adult: ['step-2', 'ready', 'reach', 'fold'],
  facehugger: ['step-1', 'step-2', 'ready', 'reach', 'fold'],
  queen: ['reach', 'fold']
})[form(kind)].map(name => 'creatures/' + form(kind) + '-' + name);

test('La Mer • onze poses complètent quatre fiches, les 239 fiches antérieures se reconstituent', () => {
  assert.equal(previous.version, '0.10.22');
  assert.equal(previous.publishedCommit, parentCommit);
  assert.equal(fingerprint(previous), '6166fce8f58d1c56f4b01a5f8675a5a8a7d2763c1080f10225a0723d708cfc04');
  assert.equal(fingerprint(history), 'cc8b1b3baaffb51a1bdeb66333bb0576fd95412f4305b941ae84fc379946ff68');
  assert.equal(fingerprint(bible.productionSpecification), 'c670c1f78280100ddbe5b336a29edfb54aafedd9eb28ea47c735b26536e16cad');
  assert.equal(fingerprint(bible.sources), '95f8634ffac96926590fd1f1375954e5eb2d5af1e70c7b5b8c1c6deceb2fea56');
  const entries = structuredClone(bible.entries);
  assert.equal(new Set(entries.map(e => e.id)).size, 239);
  for (const [id, kind] of work) {
    const entry = entries.find(e => e.id === 'MER-PERS-' + kind);
    assert.equal(entry.missingWork.find(w => w.id === id).domain, 'animation');
    const now = entry.currentProduction, prior = entry.productionHistory.pop();
    assert.equal(now.version, version);
    assert.equal(now.canonicalOneToOneCertified, false);
    assert.deepEqual(now.continuationAssetIds, [...prior.continuationAssetIds, ...poses(kind)]);
    assert.deepEqual(now.scopeNotes, [ledger.items.find(row => row.id === id).note]);
    assert.deepEqual(now.assetStages, { ...prior.assetStages, ...Object.fromEntries(poses(kind).map(key => [key, edition.stage])) });
    entry.currentProduction = prior;
  }
  assert.equal(fingerprint(entries), 'b29e548f5ccf9723efd1e7cbc2b697d3ce102575120485ca8b67287b786a126f');
});

test('La Mer • chaque statut des 576 travaux correspond à son historique et à sa catégorie', () => {
  const old = previous.currentWorkLedger;
  assert.equal(ledger.version, version);
  assert.equal(ledger.historicalWorkItemsSha256, old.historicalWorkItemsSha256);
  assert.equal(ledger.items.length, 576);
  assert.deepEqual(ledger.items.map(row => row.id), old.items.map(row => row.id));
  const counts = {};
  for (const [index, row] of ledger.items.entries()) {
    const prior = old.items[index];
    counts[row.status] = (counts[row.status] ?? 0) + 1;
    if (!work.has(row.id)) {
      assert.deepEqual(row, prior, row.id);
      continue;
    }
    const kind = work.get(row.id);
    assert.equal(row.entryId, prior.entryId);
    assert.equal(prior.status, kind === 'facehugger' ? 'open' : partial);
    assert.equal(row.status, resolved);
    assert.equal(row.evidenceVersion, version);
    const { evidenceHistory = [], ...priorFacts } = prior;
    assert.deepEqual(row.evidenceHistory, [...evidenceHistory, priorFacts]);
    assert.deepEqual(row.assetIds, poses(kind));
  }
  assert.deepEqual(counts, { [resolved]: 541, [partial]: 9, open: 26 });
  assert.deepEqual(ledger.counts, counts);
  assert.deepEqual(ledger.resolvedByEvidenceVersion, { ...old.resolvedByEvidenceVersion, [version]: 4 });
  assert.deepEqual(receipt.workLedger, { itemCount: 576, counts, priorResolved: 537, changedToResolved: 4, updatedPartial: 0 });
  const pending = ledger.items.filter(item => item.status !== resolved).map(item => item.id);
  assert.deepEqual(edition.remainingPriorities.flatMap(group => group.workIds).sort(), pending.sort());
  const groups = {
    characters: new Set(ledger.items.filter(item => item.entryId.startsWith('MER-PERS-')).map(item => item.id)),
    animation: new Set(bible.entries.flatMap(e => e.missingWork.filter(w => w.domain === 'animation').map(w => w.id))),
    creatureAnimation: work
  };
  for (const [key, ids] of Object.entries(groups)) {
    const done = l => l.items.filter(item => ids.has(item.id) && item.status === resolved).length;
    assert.deepEqual(receipt.coverage[key], { before: done(old), after: done(ledger), total: ids.size });
  }
});

test('La Mer • le pack conserve les 276 images publiées et adapte quatre références du projet', () => {
  const { files } = reviewedMerVisual20261126();
  assert.equal(runtime.revision, version);
  assert.equal(runtime.files.length, 308);
  assert.equal(manifest.assets.length, 287);
  assert.deepEqual(json(root + 'SPRITE_MANIFEST.json').assets.slice(0, 287), manifest.assets);
  assert.equal(fingerprint(manifest.assets.slice(0, 276)), 'ed3861f117646010c72806630a5997a32801bea33398b9ca39578a7289627b21');
  assert.deepEqual(bible.currentEditionAssetIndex, manifest.assets.slice(276));
  assert.equal(edition.previousCompleteAssetRowsSha256, manifest.priorEdition0_10_22Integrity.completeAssetRowsSha256);
  assert.equal(edition.previousCompleteAssetRowsSha256, receipt.metadata.previousEditionAssetRowsSha256);
  assert.equal(receipt.metadata.previousEditionPngAndMetadataUnchanged, 276);
  assert.equal(receipt.metadata.verifiedPngFiles, manifest.assets.length);
  assert.equal(receipt.metadata.verifiedBytes, manifest.counts.bytes);
  assert.equal(edition.totalPngBytes, manifest.counts.bytes);
  assert.equal(edition.totalPngBytes, previous.currentEdition.totalPngBytes + edition.newPngBytes);
  assert.equal(edition.newPngBytes, generated.assets.reduce((sum, a) => sum + a.sizeBytes, 0));
  assert.equal(new Set(manifest.assets.map(a => a.sha256)).size, 287);
  assert.equal(manifest.assets.filter(a => a.runtimeSurfaces.includes('world-renderer')).length, 259);
  assert.equal(manifest.coverage.interfaceOnlyAssets, 28);
  const context = {};
  vm.runInNewContext(publishedBytes(root + 'src/art-pack.js').toString('utf8'), context);
  const pack = JSON.parse(JSON.stringify(context.SoSArtPack));
  assert.equal(pack.spriteCount, 287);
  assert.deepEqual(new Set(edition.assetIds), new Set(kinds.flatMap(poses)));
  assert.deepEqual(edition.newWorldIntegratedAssetIds, edition.assetIds);
  assert.deepEqual(edition.bindings.map(b => b.assetId), edition.assetIds);
  assert.deepEqual(generated.assets.map(a => a.id), edition.assetIds);
  for (const [index, row] of generated.assets.entries()) {
    const asset = bible.currentEditionAssetIndex[index], binding = edition.bindings[index];
    const kindsForPose = kinds.filter(kind => poses(kind).includes(row.id));
    const scenes = rooms.filter(r => r.enemySpawns.some(e => kindsForPose.includes(e.kind)));
    assert.deepEqual(binding.entryIds, kindsForPose.map(kind => 'MER-PERS-' + kind));
    assert.deepEqual(binding.roomIds, scenes.map(r => r.id));
    assert.deepEqual(binding.hybridPresentationModes, Object.fromEntries(scenes.map(r => [r.id, r.mode])));
    assert.deepEqual(asset.metadata.kindScope, kindsForPose);
    assert.deepEqual(asset.metadata.sceneScope, binding.roomIds);
    assert.deepEqual(asset.runtimeSurfaces, ['gallery', 'world-renderer']);
    assert.deepEqual(asset.metadata, pack.assets.creatures[row.id.split('/')[1]]);
    assert.equal(asset.id, row.id);
    assert.equal(asset.path, root + asset.metadata.src);
    assert.equal(asset.path, row.path);
    assert.equal(asset.sha256, sha(read(row.path)));
    assert.equal(asset.sha256, row.sha256);
    assert.equal(files.get(row.path).sha256, asset.sha256);
    assert.equal(admit(row.path, { built: true }), true);
    assert.equal(asset.provenance.promptId, row.id);
    assert.equal(asset.provenance.promptSource, docs + edition.generationRecord);
    const reference = row.id === 'creatures/adult-step-2' ? 'creatures/adult-step-1' : asset.metadata.stateSource;
    assert.equal(row.referenceSourcePath, root + 'sprites/' + reference + '.png');
    assert.equal(row.referenceSha256, sha(read(row.referenceSourcePath)));
    assert.ok(row.prompt.length > 100 && row.originalBytesPreserved && !row.reused);
  }
  assert.equal(new Set(generated.assets.map(a => a.referenceSha256)).size, 4);
});

test('La Mer • le reçu identifie les sources, le rendu et les scripts de vérification', () => {
  for (const review of [generated, receipt, edition]) {
    assert.equal(review.version, version);
    assert.equal(review.parentCommit, parentCommit);
    assert.equal(review.canonicalOneToOneCertified, false);
  }
  assert.equal(generated.pixelEditing, false);
  assert.equal(generated.admittedPngs, 11);
  assert.equal(generated.successfulImageCalls, 11);
  assert.deepEqual(generated.refusedRequests, []);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.originalCampaignChanged, false);
  assert.equal(edition.completeAnimationCyclesCertified, false);
  assert.equal(receipt.generationRecord, edition.generationRecord);
  assert.equal(manifest.validation.receipt, docs + edition.validationRecord);
  for (const input of [...receipt.inputs, ...generated.projectSources]) assert.equal(sha(readReviewedBytes(input.path, input.sha256)), input.sha256, input.path);
  const paths = new Set(receipt.inputs.map(input => input.path));
  for (const name of ['creatures', 'galerie', 'motion']) assert.ok(paths.has('scripts/qa-mer-' + name + '-pass27.py'));
  assert.ok(paths.has('scripts/mer-encounters-pass27.cjs'));
  for (const path of [docs + edition.validationRecord, docs + edition.generationRecord]) {
    assert.equal(admit(path), true);
    assert.equal(admit(path, { built: true }), false);
  }
  const { files } = reviewedMerVisual20261126();
  for (const name of ['index.html', 'galerie.html', 'src/art-pack.js', 'src/equipment-ui.css', 'src/png-renderer.js', 'src/gallery.js']) {
    assert.ok(admit(root + name, { built: true }));
    assert.equal(sha(publishedBytes(root + name)), runtime.files.find(row => row.path === root + name).sha256, name);
    assert.equal(sha(read(root + name)), files.get(root + name).sha256, name);
  }
});

test('La Mer • les quatre rôles atteignent leurs poses dans chaque présentation, avec des issues distinctes', () => {
  for (const mode of ['HYBRID', 'CLASSIC']) {
    for (const kind of kinds) {
      const views = creatures.views.filter(v => v.mode === mode && v.kind === kind);
      assert.equal(views.filter(v => v.source === 'approach').length, 3);
      const frames = views.flatMap(v => v.frames);
      for (const key of poses(kind)) {
        assert.ok(frames.some(f => f.asset === key), [mode, kind, key].join(' / '));
        assert.ok(Object.values(gallery.sequences).some(sequence => sequence.includes(key)));
      }
      const tour = views.find(v => v.source === 'tour');
      const outcome = tour.frames.at(-1);
      if (kind === 'captureAdult') {
        assert.ok(tour.frames.some(f => f.phase === 'held' && f.asset === 'creatures/adult-fold'));
        assert.equal(outcome.phase, 'captured');
        assert.equal(outcome.asset, null);
        assert.ok(frames.every(f => f.asset !== 'corpses/adult'));
      } else {
        assert.ok(tour.frames.some(f => f.phase === 'fall' && f.asset === 'creatures/' + kind + '-fold'));
        assert.equal(outcome.phase, 'ground');
        assert.equal(outcome.asset, 'corpses/' + kind);
      }
      const rates = motion.cases.filter(c => c.mode === mode && c.kind === kind);
      assert.deepEqual(rates.map(c => c.fps).sort((a, b) => a - b), motion.rates);
      assert.ok(rates.every(c => c.sameState && c.saveSha256 === creatures.saveSources[mode][kind]));
    }
  }
});

test('La Mer • décomptes indépendants des passages en jeu, des cadences et de la galerie', () => {
  for (const part of [creatures, gallery, motion]) {
    assert.deepEqual(part.errors, []);
    assert.equal(part.chromium, receipt.browser.version);
  }
  assert.deepEqual(receipt.coverage.galleryCreatures, gallery.coverage);
  assert.deepEqual(receipt.coverage.motion, motion.coverage);
  const cases = {
    creatureApproaches: creatures.views.filter(v => v.source === 'approach').length,
    creatureTourViews: creatures.views.filter(v => v.source === 'tour').length,
    creatureFallbacks: creatures.fallback.length,
    cadenceComparisons: motion.cases.length,
    galleryCycles: gallery.views.reduce((n, view) => n + view.played.length, 0)
  };
  assert.deepEqual(receipt.browser.cases, cases);
  assert.equal(Object.values(cases).reduce((n, count) => n + count, 0), receipt.browser.nativeBrowserChecks);
  assert.equal(receipt.browser.nativeBrowserChecks, bible.verificationForThisDocument.currentEditionNativeBrowserChecks);
  assert.equal(receipt.browser.nativeBrowserChecks, 152);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.equal(edition.validation.continuousBrowserCampaign, false);
  assert.equal(edition.validation.continuousEngineCampaigns, 2);
  assert.equal(edition.validation.browserEngineTours, 2);
  assert.deepEqual(receipt.engineJourneys.map(j => j.presentation), ['HYBRID', 'CLASSIC']);
  for (const journey of receipt.engineJourneys) {
    const tour = creatures.tours.find(t => t.mode === journey.presentation);
    assert.equal(journey.resumeEach, false);
    assert.equal(journey.passed, true);
    assert.equal(journey.objectives, 33);
    assert.equal(new Set(journey.rooms).size, 50);
    assert.deepEqual([tour.rooms, tour.objectives, tour.tick], [50, journey.objectives, journey.ticks]);
  }
});
