/* La Mer des Chagrins 0.10.22. The four dedicated suites exercise the
 * operation, audio, gallery and citations. Here their evidence must agree
 * with each registered change and leave every earlier record recoverable. */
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
const version = '0.10.22';
const parentCommit = '0d37f37fe72997dc2fb9bad21cce218146956715';
// Reconstruct the complete reviewed entries, including the state of their
// production histories before the following edition added new artwork.
const bible = readReviewedSource(docs + 'BIBLE_COMPLETION_20261126.json',
  'ec43c9ffb8c88df381728f679d0bcbabe47cc508f5d369372618bfa52437fdad');
const { currentEdition: edition, currentWorkLedger: ledger, editionHistory: [previous, ...history] } = bible;
const receipt = json(docs + 'VALIDATION_0_10_22.json');
const generated = json(docs + 'GENERATION_0_10_22.json');
const publishedFile = path => readReviewedSource(path, receipt.inputs.find(input => input.path === path).sha256);
const manifest = publishedFile(root + 'SPRITE_MANIFEST.json');
const runtime = publishedFile(root + 'RUNTIME_MANIFEST.json');
const publishedBytes = path => readReviewedBytes(path, runtime.files.find(row => row.path === path).sha256);
const { chantier, siteFeedback, galleryPlayer, civilReferences } = receipt;
const poses = ['decor/excavator-lower', 'decor/excavator-curl'];
const workId = 'MER-VEH-excavator-W02';
const resolved = 'resolved-for-declared-scope';
const partial = 'partially-implemented';
const closures = [workId, 'MER-PERS-check-markowitz-W01', 'MER-PERS-check-herschel-W01'];
const notes = ['MER-PLANETE-lv178-W02', 'MER-PLANETE-earth-W02'];

test('La Mer • les 239 fiches, les contrats et les éditions publiées se reconstituent intégralement', () => {
  assert.equal(previous.version, '0.10.21');
  assert.equal(previous.publishedCommit, parentCommit);
  assert.equal(fingerprint(previous), '2d12df32c62d2cb2ad130c011ec397be5228094b3484fa6f514f29e7fbcb1788');
  assert.equal(fingerprint(history), 'ed7812e461b5f9dec5b819ceb22f1f17b3a7463e2802b6ab9b94237bff91d4b2');
  assert.equal(fingerprint(bible.productionSpecification), 'c670c1f78280100ddbe5b336a29edfb54aafedd9eb28ea47c735b26536e16cad');
  assert.equal(fingerprint(bible.sources.slice(0, 17)), 'b275893ef44177e02fb3405d55c402dde601061edce0d7f2409677452f1b5122');
  assert.deepEqual(bible.sources.slice(17), civilReferences.sources);
  const entries = structuredClone(bible.entries);
  assert.equal(new Set(entries.map(e => e.id)).size, 239);
  for (const review of civilReferences.reviews) {
    const entry = entries.find(e => e.id === review.workId.slice(0, -4));
    assert.equal(entry.civilReferenceReview.workId, review.workId);
    delete entry.civilReferenceReview;
  }
  const machine = entries.find(e => e.id === 'MER-VEH-excavator');
  assert.equal(machine.currentProduction.version, version);
  assert.equal(machine.currentProduction.canonicalOneToOneCertified, false);
  assert.deepEqual(machine.currentProduction.continuationAssetIds, poses);
  assert.deepEqual(machine.currentProduction.scopeNotes, [ledger.items.find(row => row.id === workId).note]);
  machine.currentProduction = machine.productionHistory.pop();
  assert.equal(fingerprint(entries), '4dcc6bc9963fa7d7e1722853b244650f045da6974ad01dd1aee4cd99ddeaf502');
});

test('La Mer • trois résolutions et deux compléments de preuve parmi 576 travaux', () => {
  const old = previous.currentWorkLedger;
  assert.equal(ledger.version, version);
  assert.equal(ledger.historicalWorkItemsSha256, old.historicalWorkItemsSha256);
  assert.equal(ledger.items.length, 576);
  assert.deepEqual(ledger.items.map(row => row.id), old.items.map(row => row.id));
  const counts = {};
  for (const [index, row] of ledger.items.entries()) {
    const prior = old.items[index];
    counts[row.status] = (counts[row.status] ?? 0) + 1;
    if (!closures.includes(row.id) && !notes.includes(row.id)) {
      assert.deepEqual(row, prior, row.id);
      continue;
    }
    assert.equal(row.entryId, prior.entryId);
    assert.equal(prior.status, row.id === workId ? 'open' : partial);
    assert.equal(row.status, closures.includes(row.id) ? resolved : partial);
    assert.equal(row.evidenceVersion, version);
    const { evidenceHistory = [], ...priorFacts } = prior;
    assert.deepEqual(row.evidenceHistory, [...evidenceHistory, priorFacts]);
    assert.deepEqual(row.assetIds, row.id === workId ? poses : []);
    if (row.id !== workId) {
      const review = civilReferences.reviews.find(r => r.workId === row.id);
      assert.equal(row.note, review.note + ' ' + review.limits);
    }
  }
  assert.deepEqual(counts, { [resolved]: 537, [partial]: 12, open: 27 });
  assert.deepEqual(ledger.counts, counts);
  assert.deepEqual(ledger.resolvedByEvidenceVersion, { ...old.resolvedByEvidenceVersion, [version]: 3 });
  assert.deepEqual(receipt.workLedger, { itemCount: 576, counts, priorResolved: 534, changedToResolved: 3, updatedPartial: 2 });
  const pending = ledger.items.filter(item => item.status !== resolved).map(item => item.id);
  assert.deepEqual(edition.remainingPriorities.flatMap(group => group.workIds).sort(), pending.sort());
  for (const [name, prefix] of [['vehicles', 'MER-VEH-'], ['characters', 'MER-PERS-'], ['rescueReferences', 'MER-PERS-check-']]) {
    const rows = l => l.items.filter(item => item.entryId.startsWith(prefix));
    const done = l => rows(l).filter(item => item.status === resolved).length;
    assert.deepEqual(receipt.coverage[name], { before: done(old), after: done(ledger), total: rows(ledger).length });
  }
});

test('La Mer • le manifeste conserve 274 images et admet les deux poses de la fouille', () => {
  const { files } = reviewedMerVisual20261126();
  assert.equal(runtime.revision, version);
  assert.equal(runtime.files.length, 297);
  assert.equal(manifest.assets.length, 276);
  assert.deepEqual(json(root + 'SPRITE_MANIFEST.json').assets.slice(0, 276), manifest.assets);
  assert.equal(fingerprint(manifest.assets.slice(0, 274)), '4c13093d19278169b86d0931b5118c2e3e646c55cdd7626ec9e924afaf2b38ec');
  assert.deepEqual(bible.currentEditionAssetIndex, manifest.assets.slice(274));
  assert.equal(edition.previousCompleteAssetRowsSha256, manifest.priorEdition0_10_21Integrity.completeAssetRowsSha256);
  assert.equal(edition.previousCompleteAssetRowsSha256, receipt.metadata.previousEditionAssetRowsSha256);
  assert.equal(receipt.metadata.previousEditionPngAndMetadataUnchanged, 274);
  assert.equal(receipt.metadata.verifiedPngFiles, manifest.assets.length);
  assert.equal(receipt.metadata.verifiedBytes, manifest.counts.bytes);
  assert.equal(edition.totalPngBytes, manifest.counts.bytes);
  assert.equal(edition.totalPngBytes, previous.currentEdition.totalPngBytes + edition.newPngBytes);
  assert.equal(edition.newPngBytes, generated.assets.reduce((sum, a) => sum + a.sizeBytes, 0));
  assert.equal(new Set(manifest.assets.map(a => a.sha256)).size, 276);
  assert.equal(manifest.assets.filter(a => a.runtimeSurfaces.includes('world-renderer')).length, 248);
  assert.equal(manifest.coverage.interfaceOnlyAssets, 28);
  const context = {};
  vm.runInNewContext(publishedBytes(root + 'src/art-pack.js').toString('utf8'), context);
  const pack = JSON.parse(JSON.stringify(context.SoSArtPack));
  assert.equal(pack.spriteCount, 276);
  assert.deepEqual(edition.assetIds, poses);
  assert.deepEqual(edition.newWorldIntegratedAssetIds, poses);
  assert.deepEqual(edition.bindings.map(b => b.assetId), poses);
  assert.deepEqual(generated.assets.map(a => a.id), poses);
  for (const [index, row] of generated.assets.entries()) {
    const asset = bible.currentEditionAssetIndex[index];
    const binding = edition.bindings[index];
    assert.deepEqual(binding.entryIds, ['MER-VEH-excavator']);
    assert.deepEqual(binding.roomIds, ['s21']);
    assert.deepEqual(asset.runtimeSurfaces, ['gallery', 'world-renderer']);
    assert.deepEqual(asset.metadata, pack.assets.decor[row.id.split('/')[1]]);
    assert.equal(asset.metadata.operationId, chantier.operationId);
    assert.equal(asset.path, row.path);
    assert.equal(asset.sha256, sha(read(row.path)));
    assert.equal(asset.sha256, row.sha256);
    assert.equal(files.get(row.path).sha256, asset.sha256);
    assert.equal(admit(row.path, { built: true }), true);
    assert.equal(asset.provenance.promptId, row.id);
    assert.equal(asset.provenance.promptSource, docs + edition.generationRecord);
    assert.equal(row.referenceSourcePath, root + 'sprites/decor/excavator.png');
    assert.equal(row.referenceSha256, sha(read(row.referenceSourcePath)));
    assert.ok(row.prompt.length > 100 && row.originalBytesPreserved && !row.reused);
  }
});

test('La Mer • les sources et les contrôles restent privés, les fichiers jouables sont vérifiés', () => {
  for (const review of [generated, receipt, edition]) {
    assert.equal(review.version, version);
    assert.equal(review.parentCommit, parentCommit);
    assert.equal(review.canonicalOneToOneCertified, false);
  }
  assert.equal(generated.pixelEditing, false);
  assert.equal(generated.admittedPngs, 2);
  assert.equal(generated.successfulImageCalls, 2);
  assert.deepEqual(generated.refusedRequests, []);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.originalCampaignChanged, false);
  assert.equal(edition.completeAnimationCyclesCertified, false);
  assert.equal(receipt.generationRecord, edition.generationRecord);
  assert.equal(manifest.validation.receipt, docs + edition.validationRecord);
  for (const input of [...receipt.inputs, ...generated.projectSources]) assert.equal(sha(readReviewedBytes(input.path, input.sha256)), input.sha256, input.path);
  const inputPaths = new Set(receipt.inputs.map(input => input.path));
  for (const name of ['chantier', 'galerie', 'feedback']) assert.ok(inputPaths.has('scripts/qa-mer-' + name + '-pass26.py'));
  for (const path of [docs + edition.validationRecord, docs + edition.generationRecord, ...[...inputPaths].filter(p => p.startsWith('scripts/'))]) {
    assert.equal(admit(path), true);
    assert.equal(admit(path, { built: true }), false);
  }
  const { files } = reviewedMerVisual20261126();
  for (const name of ['index.html', 'galerie.html', 'src/art-pack.js', 'src/equipment-ui.js', 'src/png-renderer.js', 'src/gallery.js', 'src/site-feedback.js']) {
    assert.ok(admit(root + name, { built: true }));
    assert.equal(sha(publishedBytes(root + name)), runtime.files.find(row => row.path === root + name).sha256, name);
    assert.equal(sha(read(root + name)), files.get(root + name).sha256, name);
  }
});

test('La Mer • les observations Chromium et les deux traversées du moteur sont comptées séparément', () => {
  for (const part of [chantier, galleryPlayer, siteFeedback]) {
    assert.deepEqual(part.errors, []);
    assert.equal(part.chromium, receipt.browser.version);
  }
  assert.deepEqual(receipt.coverage.galleryPlayer, galleryPlayer.coverage);
  assert.deepEqual(receipt.coverage.siteFeedback, siteFeedback.coverage);
  const cases = {
    excavatorCycles: chantier.views.length, excavatorInterruption: Number(chantier.interruption.done.complete),
    excavatorReducedMotion: Number(chantier.reduced.at(-1).complete), excavatorFallback: Number(chantier.fallback.at(-1).complete),
    feedbackCues: siteFeedback.cases.length, galleryCycles: galleryPlayer.views.reduce((n, view) => n + view.played.length, 0)
  };
  assert.deepEqual(receipt.browser.cases, cases);
  assert.equal(Object.values(cases).reduce((n, count) => n + count, 0), 127);
  assert.equal(receipt.browser.nativeBrowserChecks, bible.verificationForThisDocument.currentEditionNativeBrowserChecks);
  assert.equal(receipt.browser.nativeBrowserChecks, 127);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.equal(edition.validation.continuousBrowserCampaign, false);
  assert.equal(edition.validation.continuousEngineCampaigns, 2);
  assert.deepEqual(receipt.engineJourneys.map(j => j.presentation), ['HYBRID', 'CLASSIC']);
  for (const journey of receipt.engineJourneys) {
    assert.equal(journey.resumeEach, false);
    assert.equal(journey.passed, true);
    assert.equal(journey.objectives, 33);
    assert.equal(new Set(journey.rooms).size, 50);
  }
});
