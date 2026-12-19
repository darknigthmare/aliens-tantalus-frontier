/* Verify the links between the registry, actual images and separate
 * in-game, audio and gallery observations for visual edition 0.10.24. */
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
const version = '0.10.24';
const parentCommit = 'e276bc6abd28a598b2f005a534ed986200bf7e91';
// Audit the published 0.10.24 ledger and artwork independently of newer
// editions. All of the original PNGs must also remain available today.
const bible = readReviewedSource(docs + 'BIBLE_COMPLETION_20261126.json',
  '4e95ee0864069dee4fd696b09f14b0e51672ff20e82cb8164e19a5ff120d0302');
const { currentEdition: edition, currentWorkLedger: ledger, editionHistory: [previous, ...history] } = bible;
const receipt = json(docs + 'VALIDATION_0_10_24.json');
const generated = json(docs + 'GENERATION_0_10_24.json');
const publishedFile = path => readReviewedSource(path, receipt.inputs.find(input => input.path === path).sha256);
const manifest = publishedFile(root + 'SPRITE_MANIFEST.json');
const runtime = publishedFile(root + 'RUNTIME_MANIFEST.json');
const publishedBytes = path => readReviewedBytes(path, runtime.files.find(row => row.path === path).sha256);
const { rooms } = json('dlc/sea-of-sorrows/data/campaign.json');
const { brood, broodFeedback: audio, deckerActions: actions, galleryActions: gallery } = receipt;
const resolved = 'resolved-for-declared-scope';
const partial = 'partially-implemented';
const kinds = ['egg', 'decker'];
const work = new Map(kinds.map(kind => ['MER-PERS-' + kind + '-W02', kind]));
const egg = ['tense', 'opening', 'open'].map(name => 'organic/egg-' + name);
const run = ['a', 'pass-a', 'b', 'pass-b'].map(name => 'characters/decker-run-' + name);
const interaction = ['lift', 'reach'].map(name => 'characters/decker-interact-' + name);
const jobs = ['o01-01', 'o03-01', 'o03-02', 'o04-02'];
const poses = kind => kind === 'egg' ? egg : [...run, ...interaction];
const operations = new Map(rooms.flatMap(room => room.interactables.map(site => [site.id, site])));
const modes = ['HYBRID', 'CLASSIC'];

test('La Mer • neuf poses enrichissent deux fiches, les 239 fiches antérieures se reconstituent', () => {
  assert.equal(previous.version, '0.10.23');
  assert.equal(previous.publishedCommit, parentCommit);
  assert.equal(fingerprint(previous), '849b6d40565d8aeb5ab73cc9fb70ddf4d1451d92948a3e27cbe8b50e1b94c43f');
  assert.equal(fingerprint(history), '97af87be1bfd11cc9044f8ded56c243ac6a4297bd8777445f1613b5dcf47b5c3');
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
  assert.equal(fingerprint(entries), 'cb654d7e0ad747f1a653306669242d653a43610f6a2716b2936304be26f94a19');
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
    assert.equal(prior.status, kind === 'egg' ? 'open' : partial);
    assert.equal(row.status, kind === 'egg' ? resolved : partial);
    assert.equal(row.evidenceVersion, version);
    const { evidenceHistory = [], ...priorFacts } = prior;
    assert.deepEqual(row.evidenceHistory, [...evidenceHistory, priorFacts]);
    assert.deepEqual(row.assetIds, poses(kind));
  }
  assert.deepEqual(counts, { [resolved]: 542, [partial]: 9, open: 25 });
  assert.deepEqual(ledger.counts, counts);
  assert.deepEqual(ledger.resolvedByEvidenceVersion, { ...old.resolvedByEvidenceVersion, [version]: 1 });
  assert.deepEqual(receipt.workLedger, { itemCount: 576, counts, priorResolved: 541, changedToResolved: 1, updatedPartial: 1 });
  const pending = ledger.items.filter(item => item.status !== resolved).map(item => item.id);
  assert.deepEqual(edition.remainingPriorities.flatMap(group => group.workIds).sort(), pending.sort());
  const groups = {
    characters: new Set(ledger.items.filter(item => item.entryId.startsWith('MER-PERS-')).map(item => item.id)),
    animation: new Set(bible.entries.flatMap(e => e.missingWork.filter(w => w.domain === 'animation').map(w => w.id))),
    eggAnimation: new Set(['MER-PERS-egg-W02'])
  };
  for (const [key, ids] of Object.entries(groups)) {
    const done = l => l.items.filter(item => ids.has(item.id) && item.status === resolved).length;
    assert.deepEqual(receipt.coverage[key], { before: done(old), after: done(ledger), total: ids.size });
  }
});

test('La Mer • le pack conserve les 287 images publiées et adapte quatre références du projet', () => {
  const { files } = reviewedMerVisual20261126();
  assert.equal(runtime.revision, version);
  assert.equal(runtime.files.length, 318);
  assert.equal(manifest.assets.length, 296);
  assert.deepEqual(json(root + 'SPRITE_MANIFEST.json').assets.slice(0, 296), manifest.assets);
  assert.equal(fingerprint(manifest.assets.slice(0, 287)), '579357149253e299d466c9453e2940527cee3ada2171e724a1baf5953d36a041');
  assert.deepEqual(bible.currentEditionAssetIndex, manifest.assets.slice(287));
  assert.equal(edition.previousCompleteAssetRowsSha256, manifest.priorEdition0_10_23Integrity.completeAssetRowsSha256);
  assert.equal(edition.previousCompleteAssetRowsSha256, receipt.metadata.previousEditionAssetRowsSha256);
  assert.equal(receipt.metadata.previousEditionPngAndMetadataUnchanged, 287);
  assert.equal(receipt.metadata.verifiedPngFiles, manifest.assets.length);
  assert.equal(receipt.metadata.verifiedBytes, manifest.counts.bytes);
  assert.equal(edition.totalPngBytes, manifest.counts.bytes);
  assert.equal(edition.totalPngBytes, previous.currentEdition.totalPngBytes + edition.newPngBytes);
  assert.equal(edition.newPngBytes, generated.assets.reduce((sum, a) => sum + a.sizeBytes, 0));
  assert.equal(new Set(manifest.assets.map(a => a.sha256)).size, 296);
  assert.equal(manifest.assets.filter(a => a.runtimeSurfaces.includes('world-renderer')).length, 268);
  assert.equal(manifest.coverage.interfaceOnlyAssets, 28);
  const context = {};
  vm.runInNewContext(publishedBytes(root + 'src/art-pack.js').toString('utf8'), context);
  const pack = JSON.parse(JSON.stringify(context.SoSArtPack));
  assert.equal(pack.spriteCount, 296);
  assert.deepEqual(new Set(edition.assetIds), new Set(kinds.flatMap(poses)));
  assert.deepEqual(edition.newWorldIntegratedAssetIds, edition.assetIds);
  assert.deepEqual(edition.bindings.map(b => b.assetId), edition.assetIds);
  assert.deepEqual(generated.assets.map(a => a.id), edition.assetIds);
  for (const [index, row] of generated.assets.entries()) {
    const asset = bible.currentEditionAssetIndex[index], binding = edition.bindings[index];
    const kindsForPose = kinds.filter(kind => poses(kind).includes(row.id));
    const isEgg = egg.includes(row.id), isRun = run.includes(row.id);
    const scope = isEgg ? [operations.get('o12-02').room] : isRun
      ? ['s01', 's02', 's04', 's05', 's06', 's07', 's08', 's09']
      : jobs.map(id => operations.get(id).room);
    const scenes = rooms.filter(room => scope.includes(room.id));
    assert.deepEqual(binding.entryIds, kindsForPose.map(kind => 'MER-PERS-' + kind));
    assert.deepEqual(binding.roomIds, scenes.map(r => r.id));
    assert.deepEqual(binding.hybridPresentationModes, Object.fromEntries(scenes.map(r => [r.id, r.mode])));
    assert.equal(asset.metadata.stateSource, isEgg ? 'organic/egg' : 'characters/decker');
    if (isEgg) assert.equal(asset.metadata.operationId, 'o12-02');
    else {
      assert.equal(asset.metadata.unarmedOnly, true);
      assert.equal(asset.metadata.pose, isRun ? 'run' : 'interact');
      if (!isRun) assert.deepEqual(asset.metadata.actionScope, jobs);
    }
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
    const reference = isRun ? (name === 'decker-run-b' ? 'characters/decker-walk-b' : 'characters/decker-walk-a')
      : asset.metadata.stateSource;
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
  assert.equal(generated.admittedPngs, 9);
  assert.equal(generated.successfulImageCalls, 10);
  assert.equal(edition.selectedGeneratedImages, generated.assets.length);
  assert.equal(edition.supersededCandidateImages, 1);
  assert.equal(generated.supersededCandidates.length, 1);
  const [discarded] = generated.supersededCandidates;
  assert.equal(discarded.id, 'characters/decker-run-b');
  assert.equal(discarded.admitted, false);
  assert.equal(discarded.referenceSourcePath, root + 'sprites/characters/decker-walk-a.png');
  assert.ok(manifest.assets.every(asset => asset.sha256 !== discarded.sha256));
  assert.deepEqual(generated.refusedRequests, []);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.originalCampaignChanged, false);
  assert.equal(edition.completeAnimationCyclesCertified, false);
  assert.equal(receipt.generationRecord, edition.generationRecord);
  assert.equal(manifest.validation.receipt, docs + edition.validationRecord);
  for (const input of [...receipt.inputs, ...generated.projectSources]) assert.equal(sha(readReviewedBytes(input.path, input.sha256)), input.sha256, input.path);
  const paths = new Set(receipt.inputs.map(input => input.path));
  for (const name of ['brood', 'decker', 'feedback', 'galerie']) assert.ok(paths.has('scripts/qa-mer-' + name + '-pass28.py'));
  assert.ok(paths.has(docs + 'VALIDATION_0_10_23.json'));
  for (const path of [docs + edition.validationRecord, docs + edition.generationRecord]) {
    assert.equal(admit(path), true);
    assert.equal(admit(path, { built: true }), false);
  }
  const { files } = reviewedMerVisual20261126();
  for (const name of ['index.html', 'galerie.html', 'src/art-pack.js', 'src/brood-feedback.js', 'src/png-renderer.js', 'src/gallery.js']) {
    assert.ok(admit(root + name, { built: true }));
    assert.equal(sha(publishedBytes(root + name)), runtime.files.find(row => row.path === root + name).sha256, name);
    assert.equal(sha(read(root + name)), files.get(root + name).sha256, name);
  }
});

test('La Mer • l’ouverture suit le repérage en s32 et ses sous-titres dans les deux présentations', () => {
  const site = operations.get('o12-02');
  assert.deepEqual([site.room, site.flag, site.operation.duration], ['s32', 'brood_seen', 2.5]);
  assert.deepEqual(brood.scope, [site.room]);
  assert.equal(brood.operationId, site.id);
  const series = ['organic/egg', ...egg];
  assert.deepEqual(gallery.sequences['egg/open'], series);
  for (const [i, key] of series.entries()) {
    assert.equal(brood.sources[audio.cases[i].phase], sha(read(root + 'sprites/' + key + '.png')));
  }
  for (const mode of modes) {
    const interruption = brood.interruptions[mode];
    assert.equal(interruption.before.asset, 'organic/egg-opening');
    for (const stage of ['released', 'paused', 'resumed']) {
      assert.equal(interruption[stage].elapsed, interruption.before.elapsed);
      assert.equal(interruption[stage].asset, interruption.before.asset);
    }
    assert.ok(interruption.completed.complete && interruption.completed.asset === 'organic/egg-open');
    for (const reduced of [false, true]) {
      const views = brood.views.filter(view => view.mode === mode && view.reduced === reduced);
      assert.equal(new Set(views.map(view => view.width)).size, 5);
      for (const { frames } of views) {
        const active = frames.slice(1, 5);
        assert.deepEqual(active.map(f => f.asset), reduced ? Array(4).fill(series[0]) : series);
        assert.deepEqual(active.map(f => f.caption), audio.cases.map(cue => cue.caption));
        assert.ok(active.every(f => f.working && !f.complete));
        assert.ok(frames.every(f => f.room === site.room && f.error <= .01 && Math.min(...f.edges) >= 0));
        assert.ok(frames.every(f => f.enemyCount === frames[0].enemyCount && f.liveCount === frames[0].liveCount));
        assert.ok(frames.at(-1).complete && frames.at(-1).asset === series.at(-1));
      }
    }
    assert.deepEqual(brood.guards[mode].map(g => [g.room, g.scene]), [['s32', [series.at(-1)]], ['s33', []]]);
  }
});

test('La Mer • les deux directions de course et les quatre interventions reprennent les dessins de la galerie', () => {
  const names = keys => keys.map(key => key.split('/')[1]);
  assert.deepEqual(gallery.sequences['decker/run'], run);
  const gestures = [...interaction, interaction[0]];
  assert.deepEqual(gallery.sequences['decker/interact'], ['characters/decker', ...gestures, 'characters/decker']);
  for (const mode of modes) {
    const rows = actions.cases.filter(row => row.mode === mode);
    assert.deepEqual(rows.map(row => row.action), ['run', ...jobs]);
    for (const row of rows) {
      assert.ok(row.sameState && row.completed && row.paused && row.reduced);
      assert.ok(row.before.every(name => !poses('decker').includes('characters/' + name)));
      if (row.action === 'run') {
        assert.equal(row.room, 's02');
        for (const facing of [-1, 1]) assert.deepEqual(row.directions[facing].slice(0, 4), names(run));
      } else {
        assert.equal(row.room, operations.get(row.action).room);
        assert.deepEqual(row.after.filter(name => name.startsWith('decker-interact-')), names(gestures));
      }
      assert.ok(row.after.includes('decker', row.after.lastIndexOf(row.action === 'run' ? 'decker-run-a' : 'decker-interact-lift')));
    }
  }
});

test('La Mer • les essais et les parcours moteur se comptent séparément', () => {
  for (const [name, part] of Object.entries({ brood, broodFeedback: audio, deckerActions: actions, galleryActions: gallery })) {
    assert.deepEqual(part.errors, []);
    assert.equal(part.chromium, receipt.browser.version);
    if (part !== brood) assert.deepEqual(receipt.coverage[name], part.coverage);
  }
  assert.equal(audio.moduleSha256, gallery.files['src/brood-feedback.js']);
  assert.equal(actions.afterFiles[root + 'src/art-pack.js'], gallery.files['src/art-pack.js']);
  assert.deepEqual(brood.blocked, ['egg-opening.png']);
  assert.equal(brood.fallback.at(-1).asset, 'organic/egg-open');
  const cases = {
    broodViews: brood.views.length,
    broodInterruptions: Object.keys(brood.interruptions).length,
    broodFallbacks: brood.blocked.length,
    broodGuards: Object.values(brood.guards).flat().length,
    galleryCycles: gallery.views.reduce((n, view) => n + view.played.length, 0),
    deckerActions: actions.cases.length,
    broodCues: audio.cases.length,
    broodEcho: Number(audio.echo.after && !audio.echo.before)
  };
  assert.deepEqual(receipt.browser.cases, cases);
  assert.equal(Object.values(cases).reduce((n, count) => n + count, 0), receipt.browser.nativeBrowserChecks);
  assert.equal(receipt.browser.nativeBrowserChecks, bible.verificationForThisDocument.currentEditionNativeBrowserChecks);
  assert.equal(receipt.browser.nativeBrowserChecks, 54);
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
