/* Verify the links between the registry, actual images and separate
 * passage, map and gallery observations for visual edition 0.10.25. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { merVisualPathAdmission20261126 as admit, reviewedMerVisual20261126 } from './mer-des-chagrins-visual-admission-20261126.mjs';

const root = 'dlc/sea-of-sorrows-visual/';
const docs = 'docs/mer-des-chagrins-20261126/';
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const json = path => JSON.parse(read(path));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fingerprint = data => sha(JSON.stringify(data));
const version = '0.10.25';
const parentCommit = '6a34213d720a29b429d72488dee18e5fabbe63d1';
const bible = json(docs + 'BIBLE_COMPLETION_20261126.json');
const { currentEdition: edition, currentWorkLedger: ledger, editionHistory: [previous, ...history] } = bible;
const receipt = json(docs + 'VALIDATION_0_10_25.json');
const generated = json(docs + 'GENERATION_0_10_25.json');
const manifest = json(root + 'SPRITE_MANIFEST.json');
const { rooms } = json('dlc/sea-of-sorrows/data/campaign.json');
const { cross, doors, galleryCross: gallery, supplementaryReferences: references } = receipt;
const resolved = 'resolved-for-declared-scope';
const partial = 'partially-implemented';
const workId = 'MER-PERS-decker-W02';
const poses = ['lift', 'stride', 'land'].map(phase => 'characters/decker-cross-' + phase);
const links = ['link-01', 'link-03', 'link-04', 'link-05', 'link-06', 'link-07', 'link-08'];
const passages = rooms.flatMap(room => room.doors.map(d => ({ from: room.id, ...d })));
const arrivals = passages.filter(d => links.includes(d.pair));
const modes = ['HYBRID', 'CLASSIC'];

test('La Mer • trois poses enrichissent la fiche de Decker, les 239 fiches antérieures se reconstituent', () => {
  assert.equal(previous.version, '0.10.24');
  assert.equal(previous.publishedCommit, parentCommit);
  assert.equal(fingerprint(previous), 'cda572cb55b165fe95acc1aa3b6e1194eba4c0215ba086222013ee27d830e94f');
  assert.equal(fingerprint(history), 'd5c8fceb02d755d7f1ac54662dc5a7f94086547e99806d787dac9a1fbf6318cb');
  assert.equal(fingerprint(bible.productionSpecification), 'c670c1f78280100ddbe5b336a29edfb54aafedd9eb28ea47c735b26536e16cad');
  assert.equal(fingerprint(bible.sources), '95f8634ffac96926590fd1f1375954e5eb2d5af1e70c7b5b8c1c6deceb2fea56');
  const entries = structuredClone(bible.entries);
  assert.equal(new Set(entries.map(e => e.id)).size, 239);
  const entry = entries.find(e => e.id === 'MER-PERS-decker');
  assert.equal(entry.missingWork.find(w => w.id === workId).domain, 'animation');
  const now = entry.currentProduction, prior = entry.productionHistory.pop();
  assert.equal(now.version, version);
  assert.equal(now.completeForCategory, false);
  assert.equal(now.canonicalOneToOneCertified, false);
  assert.deepEqual(now.continuationAssetIds, [...prior.continuationAssetIds, ...poses]);
  assert.deepEqual(now.scopeNotes, [ledger.items.find(row => row.id === workId).note]);
  assert.deepEqual(now.assetStages, { ...prior.assetStages, ...Object.fromEntries(poses.map(key => [key, edition.stage])) });
  entry.currentProduction = prior;
  assert.equal(fingerprint(entries), '0b21c35fabb5b3224a5de85e14c8343c2427ec04d97e14682746ffbec042404c');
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
    const review = references.reviews.find(r => r.workId === row.id);
    if (row.id !== workId && (!review || review.status === 'open')) {
      assert.deepEqual(row, prior, row.id);
      continue;
    }
    assert.equal(row.entryId, prior.entryId);
    assert.equal(prior.status, partial);
    assert.equal(row.status, prior.status);
    assert.notEqual(row.note, prior.note);
    if (review) assert.equal(row.note, review.findings + ' ' + review.limits);
    assert.equal(row.evidenceVersion, version);
    const { evidenceHistory = [], ...priorFacts } = prior;
    assert.deepEqual(row.evidenceHistory, [...evidenceHistory, priorFacts]);
    assert.deepEqual(row.assetIds, row.id === workId ? poses : prior.assetIds);
  }
  assert.deepEqual(counts, { [resolved]: 542, [partial]: 9, open: 25 });
  assert.deepEqual(ledger.counts, counts);
  assert.deepEqual(ledger.resolvedByEvidenceVersion, old.resolvedByEvidenceVersion);
  assert.equal(ledger.items.filter(row => row.evidenceVersion === version).length, 6);
  assert.deepEqual(receipt.workLedger, { itemCount: 576, counts, priorResolved: 542, changedToResolved: 0, updatedPartial: 6 });
  const pending = ledger.items.filter(item => item.status !== resolved).map(item => item.id);
  assert.deepEqual(edition.remainingPriorities.flatMap(group => group.workIds).sort(), pending.sort());
  const groups = {
    characters: new Set(ledger.items.filter(item => item.entryId.startsWith('MER-PERS-')).map(item => item.id)),
    animation: new Set(bible.entries.flatMap(e => e.missingWork.filter(w => w.domain === 'animation').map(w => w.id)))
  };
  for (const [key, ids] of Object.entries(groups)) {
    const done = l => l.items.filter(item => ids.has(item.id) && item.status === resolved).length;
    assert.deepEqual(receipt.coverage[key], { before: done(old), after: done(ledger), total: ids.size });
  }
});

test('La Mer • le pack conserve les 296 images publiées et reprend la marche de Decker', () => {
  const { files, manifest: runtime } = reviewedMerVisual20261126();
  assert.equal(runtime.revision, version);
  assert.equal(runtime.files.length, 321);
  assert.equal(manifest.assets.length, 299);
  assert.equal(fingerprint(manifest.assets.slice(0, 296)), '9ea9c6aa51a026e9bdecd7b23188bbfb9829a4f942ec021d2cb0dc344b25cfac');
  assert.deepEqual(bible.currentEditionAssetIndex, manifest.assets.slice(296));
  assert.equal(edition.previousCompleteAssetRowsSha256, manifest.priorEdition0_10_24Integrity.completeAssetRowsSha256);
  assert.equal(edition.previousCompleteAssetRowsSha256, receipt.metadata.previousEditionAssetRowsSha256);
  assert.equal(receipt.metadata.previousEditionPngAndMetadataUnchanged, 296);
  assert.equal(receipt.metadata.verifiedPngFiles, manifest.assets.length);
  assert.equal(receipt.metadata.verifiedBytes, manifest.counts.bytes);
  assert.equal(edition.totalPngBytes, manifest.counts.bytes);
  assert.equal(edition.totalPngBytes, previous.currentEdition.totalPngBytes + edition.newPngBytes);
  assert.equal(edition.newPngBytes, generated.assets.reduce((sum, a) => sum + a.sizeBytes, 0));
  assert.equal(new Set(manifest.assets.map(a => a.sha256)).size, 299);
  assert.equal(manifest.assets.filter(a => a.runtimeSurfaces.includes('world-renderer')).length, 271);
  assert.equal(manifest.coverage.interfaceOnlyAssets, 28);
  const context = {};
  vm.runInNewContext(read(root + 'src/art-pack.js').toString('utf8'), context);
  const pack = JSON.parse(JSON.stringify(context.SoSArtPack));
  assert.equal(pack.spriteCount, 299);
  assert.deepEqual(edition.assetIds, poses);
  assert.deepEqual(edition.newWorldIntegratedAssetIds, edition.assetIds);
  assert.deepEqual(edition.bindings.map(b => b.assetId), edition.assetIds);
  assert.deepEqual(generated.assets.map(a => a.id), edition.assetIds);
  for (const [index, row] of generated.assets.entries()) {
    const asset = bible.currentEditionAssetIndex[index], binding = edition.bindings[index];
    const scenes = rooms.filter(room => arrivals.some(d => d.to === room.id));
    assert.deepEqual(binding.entryIds, ['MER-PERS-decker']);
    assert.deepEqual(binding.roomIds, scenes.map(r => r.id));
    assert.deepEqual(binding.hybridPresentationModes, Object.fromEntries(scenes.map(r => [r.id, r.mode])));
    assert.equal(asset.metadata.stateSource, 'characters/decker');
    assert.equal(asset.metadata.unarmedOnly, true);
    assert.equal(asset.metadata.pose, 'cross');
    assert.equal(asset.metadata.phase, poses[index].split('-').at(-1));
    assert.deepEqual(asset.metadata.portalScope, links);
    assert.deepEqual(asset.metadata.sceneScope, binding.roomIds);
    assert.deepEqual(asset.runtimeSurfaces, ['gallery', 'world-renderer']);
    const [category, name] = row.id.split('/');
    assert.deepEqual(asset.metadata, pack.assets[category][name]);
    assert.equal(asset.id, row.id);
    assert.equal(asset.path, root + asset.metadata.src);
    assert.equal(asset.path, row.path);
    assert.equal(asset.sha256, sha(read(row.path)));
    assert.equal(asset.sha256, row.sha256);
    assert.equal(files.get(row.path).sha256, asset.sha256);
    assert.equal(admit(row.path, { built: true }), true);
    assert.equal(asset.provenance.promptId, row.id);
    assert.equal(asset.provenance.promptSource, docs + edition.generationRecord);
    const reference = 'characters/decker-walk-a';
    assert.equal(row.referenceSourcePath, root + 'sprites/' + reference + '.png');
    assert.equal(row.referenceSha256, sha(read(row.referenceSourcePath)));
    assert.ok(row.prompt.length > 100 && row.originalBytesPreserved && !row.reused);
  }
  assert.equal(new Set(generated.assets.map(a => a.referenceSha256)).size, 1);
});

test('La Mer • le reçu identifie les sources, le rendu et les scripts de vérification', () => {
  for (const review of [generated, receipt, edition]) {
    assert.equal(review.version, version);
    assert.equal(review.parentCommit, parentCommit);
    assert.equal(review.canonicalOneToOneCertified, false);
  }
  assert.equal(generated.pixelEditing, false);
  assert.equal(generated.admittedPngs, 3);
  assert.equal(generated.successfulImageCalls, 3);
  assert.equal(edition.selectedGeneratedImages, generated.assets.length);
  assert.equal(edition.supersededCandidateImages, 0);
  assert.deepEqual(generated.supersededCandidates, []);
  assert.deepEqual(generated.refusedRequests, []);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.originalCampaignChanged, false);
  assert.equal(edition.completeAnimationCyclesCertified, false);
  assert.equal(receipt.generationRecord, edition.generationRecord);
  assert.equal(manifest.validation.receipt, docs + edition.validationRecord);
  for (const input of [...receipt.inputs, ...generated.projectSources]) assert.equal(sha(read(input.path)), input.sha256, input.path);
  const paths = new Set(receipt.inputs.map(input => input.path));
  for (const name of ['cross', 'galerie', 'doors']) assert.ok(paths.has('scripts/qa-mer-' + name + '-pass29.py'));
  assert.ok(paths.has(docs + 'VALIDATION_0_10_24.json'));
  for (const path of [docs + edition.validationRecord, docs + edition.generationRecord]) {
    assert.equal(admit(path), true);
    assert.equal(admit(path, { built: true }), false);
  }
  const { files } = reviewedMerVisual20261126();
  for (const name of ['index.html', 'galerie.html', 'src/art-pack.js', 'src/equipment-ui.js', 'src/equipment-ui.css', 'src/png-renderer.js', 'src/gallery.js']) {
    assert.ok(admit(root + name, { built: true }));
    assert.equal(sha(read(root + name)), files.get(root + name).sha256, name);
  }
});

test('La Mer • six relectures et dix-huit repères conservent la distinction entre les sources', () => {
  const { sources, reviews } = references;
  const ids = [...bible.sources, ...sources].map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(sources.map(s => s.id), ['NOVEL-EN-PROLOGUE', 'AVPC-ROLLINS', 'AVPC-MANNING', 'AVPC-SUPER']);
  assert.deepEqual(bible.currentSourceReview.primarySourcesReopened, [sources[0]]);
  assert.equal(sources[0].tier, 'primary-authorized-excerpt');
  assert.ok(sources.slice(1).every(s => s.tier === 'secondary'));
  for (const s of sources) {
    assert.ok(s.verifiedInThisPass && s.scope && s.limits);
    assert.equal(s.verification.status, 200);
    assert.match(s.verification.sha256, /^[a-f0-9]{64}$/);
  }
  assert.deepEqual(reviews.map(r => r.workId), [
    'MER-PERS-parasite-normal-W01', 'MER-PERS-parasite-royal-W01',
    'MER-PLANETE-lv178-W02', 'MER-PLANETE-earth-W02', 'MER-LIEU-s37-W04', 'MER-VEH-tram-W01'
  ]);
  assert.equal(bible.currentSourceReview.additionalReferenceReviews, reviews.length);
  assert.equal(bible.currentSourceReview.referenceReceipt, edition.validationRecord + '#/supplementaryReferences');
  for (const review of reviews) {
    const item = ledger.items.find(w => w.id === review.workId);
    assert.equal(item.status, review.status);
    assert.equal(review.status, review.workId === 'MER-VEH-tram-W01' ? 'open' : partial);
    assert.ok(review.findings && review.limits && review.sourceIds.every(id => ids.includes(id)));
    assert.deepEqual(new Set(review.locators.map(l => l.sourceId)), new Set(review.sourceIds));
  }
  assert.equal(new Set(reviews.flatMap(r => r.locators.map(fingerprint))).size, 18);
});

test('La Mer • les arrivées suivent les liaisons du moteur et les trois poses de la galerie', () => {
  const series = ['characters/decker', ...poses, 'characters/decker'];
  assert.deepEqual(gallery.sequences['decker/cross'], series);
  const animated = series.slice(1).map(s => s.split('/')[1]);
  const rest = animated.map(() => 'decker');
  assert.equal(arrivals.length, 12);
  for (const mode of modes) {
    const rows = cross.cases.filter(row => row.mode === mode);
    assert.deepEqual(new Set(rows.map(row => row.id)), new Set(arrivals.map(a => a.id)));
    for (const row of rows) {
      const door = arrivals.find(d => d.id === row.id);
      assert.deepEqual([row.from, row.to, row.pair], [door.from, door.to, door.pair]);
      assert.deepEqual(row.before.slice(1), rest);
      const frames = row.frames.slice(1);
      assert.deepEqual(frames.map(f => f.pose), animated);
      assert.ok(frames.every(f => f.room === door.to && f.margin >= 0 && f.error <= .01));
    }
    const local = doors.modes[mode];
    assert.equal(local.rooms, 50);
    assert.equal(local.doors.length, 113);
    assert.deepEqual(new Set(local.doors.map(d => d.id)), new Set(passages.map(d => d.id)));
    for (const row of local.doors) {
      const door = passages.find(d => d.id === row.id);
      assert.deepEqual([row.room, row.to, row.mount, row.type], [door.from, door.to, door.portal.mount, door.portal.type]);
      assert.equal(row.status, row.barrier ? 'blocked' : !row.points ? 'unreachable' : row.open ? 'open' : 'locked');
    }
  }
  assert.ok(doors.views.every(view => view.mark && view.clear && view.unchanged));
  for (const view of cross.views) {
    assert.deepEqual(view.frames.slice(1).map(f => f.pose), view.reduced ? rest : animated);
  }
  assert.ok(cross.medical.every(row => row.frame.room === 's03' && row.frame.pose === 'decker-medical-seated'));
  assert.deepEqual(cross.fallback.slice(1).map(f => f.pose), rest);
});

test('La Mer • les passages, les formats de contrôle et les parcours moteur se comptent séparément', () => {
  for (const [name, part] of Object.entries({ cross, doors, galleryCross: gallery })) {
    assert.deepEqual(part.errors, []);
    assert.equal(part.chromium, receipt.browser.version);
    assert.deepEqual(receipt.coverage[name], part.coverage);
  }
  assert.equal(cross.afterFiles[root + 'src/art-pack.js'], gallery.files['src/art-pack.js']);
  assert.deepEqual(cross.blocked, [root + 'sprites/characters/decker-cross-stride.png']);
  const cases = {
    cross: cross.cases.length,
    crossViews: cross.views.length,
    crossInterruptions: cross.interrupted.length,
    crossMedical: cross.medical.length,
    crossFallbacks: cross.blocked.length,
    doors: Object.values(doors.modes).reduce((n, mode) => n + mode.doors.length, 0),
    doorViews: doors.views.length,
    galleryCycles: gallery.views.reduce((n, view) => n + view.played.length, 0)
  };
  assert.deepEqual(receipt.browser.cases, cases);
  assert.deepEqual(Object.values(cases), [24, 40, 4, 2, 1, 226, 4, 4]);
  assert.equal(Object.values(cases).reduce((n, count) => n + count, 0), receipt.browser.nativeBrowserChecks);
  assert.equal(receipt.browser.nativeBrowserChecks, bible.verificationForThisDocument.currentEditionNativeBrowserChecks);
  assert.equal(receipt.browser.nativeBrowserChecks, 305);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.equal(edition.validation.continuousBrowserCampaign, false);
  assert.equal(edition.validation.continuousEngineCampaigns, 2);
  assert.equal(edition.validation.browserEngineTours, 0);
  assert.deepEqual(receipt.engineJourneys.map(j => j.presentation), modes);
  for (const journey of receipt.engineJourneys) {
    assert.equal(journey.resumeEach, false);
    assert.equal(journey.passed, true);
    assert.equal(journey.objectives, 33);
    assert.equal(new Set(journey.rooms).size, 50);
  }
});
