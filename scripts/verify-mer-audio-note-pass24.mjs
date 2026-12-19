/* Compare the optional S05 map record with its declared audio source, actual
 * package and browser observations. Screenshots are evidence of UI behavior. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const root = 'dlc/sea-of-sorrows-visual/';
const docs = 'docs/mer-des-chagrins-20261126/';
const key = 'decor/audio-tranquillizer';
const manifest = JSON.parse(read(root + 'SPRITE_MANIFEST.json'));
const image = manifest.assets.find(a => a.id === key);
const bible = JSON.parse(read(docs + 'BIBLE_COMPLETION_20261126.json'));
const { audio } = JSON.parse(read(docs + 'VALIDATION_0_10_21.json'));
const hash = /^[a-f0-9]{64}$/;
const modes = ['HYBRID', 'CLASSIC'];
const context = {};
vm.runInNewContext(read(root + 'src/art-pack.js').toString(), context);

test('Mer · l’étui de S05 reste une illustration de la variante audio, sans placement en campagne', () => {
  const prop = bible.entries.find(e => e.id === 'MER-PROP-audio-tranquillizer');
  const source = bible.sources.find(e => e.id === 'AUDIO-SAMPLE');
  assert.equal(prop.audioVariant.includeInNovelCampaign, false);
  assert.deepEqual(prop.audioVariant.sceneCandidates, ['s05']);
  assert.equal(prop.evidence.canonicalOneToOneCertified, false);
  assert.equal(audio.asset, key);
  assert.deepEqual(audio.scope, ['s05']);
  assert.equal(audio.sourceId, source.id);
  const review = audio.sourceReview;
  assert.equal(review.sourceId, prop.audioVariant.evidenceSource);
  assert.equal(review.url, source.url);
  assert.equal(review.sha256, '3d252bbf72131b4b6e8ab5c934a7d0318467fb43a7baa8e2dc8f8dfd50441845');
  assert.deepEqual([review.scene, review.pdfPage, review.printedPage], [3, 4, 3]);
  assert.match(review.fact, /sifflement/);
  assert.match(review.interpretation, /étui médical fermé/);
  const { currentWorkLedger } = bible.editionHistory.find(e => e.version === '0.10.21') ?? bible;
  const work = currentWorkLedger.items.find(e => e.id === prop.id + '-W02');
  assert.equal(work.status, 'resolved-for-declared-scope');
  assert.equal(work.evidenceVersion, '0.10.21');
  assert.deepEqual(work.assetIds, [key]);
  assert.equal(work.evidenceHistory.at(-1).status, 'open');
  const campaign = read('dlc/sea-of-sorrows/data/campaign.json').toString();
  assert.equal(JSON.parse(campaign).rooms.find(r => r.id === 's05').name, 'Appartement de Decker');
  assert.ok(!campaign.includes('audio-tranquillizer'));
  assert.ok(!read(root + 'src/png-renderer.js').includes('audio-tranquillizer'));
});

test('Mer · le PNG, son échelle et les deux surfaces de lecture correspondent au paquet', () => {
  const art = image.metadata;
  assert.deepEqual(JSON.parse(JSON.stringify(context.SoSArtPack.assets.decor['audio-tranquillizer'])), art);
  assert.equal(art.mapNoteOnly, true);
  assert.equal(art.continuity, 'audio_dirk_maggs_optional');
  assert.equal(art.continuity, audio.sourceReview.continuity);
  assert.deepEqual(art.sceneScope, ['s05']);
  assert.deepEqual(image.runtimeSurfaces, ['gallery', 'map']);
  assert.equal(art.src, 'sprites/' + key + '.png');
  assert.equal(image.path, root + art.src);
  const png = read(image.path);
  assert.equal(png.length, image.sizeBytes);
  assert.equal(createHash('sha256').update(png).digest('hex'), image.sha256);
  assert.equal(audio.pngSha256, image.sha256);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[24], png[25]], [art.width, art.height, 8, 6]);
  assert.ok(image.transparentPixelCount > 0 && image.visiblePixelCountAlpha8 > 0);
  const [x, y, w, h] = art.crop;
  assert.deepEqual(art.pivot, [x + w / 2, y + h / 2]);
  assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= art.width && y + h <= art.height);
  assert.equal(art.worldHeight, context.SoSArtPack.assets.decor['audio-hood'].worldHeight);
  assert.deepEqual(audio.gallery, { title: art.label, download: 'decor-audio-tranquillizer.png',
    size: [art.width, art.height] });
});

test('Mer · six sauvegardes par mode, ouverture à la demande au clavier et au toucher', () => {
  assert.deepEqual(audio.errors, []);
  assert.equal(audio.views.length, 8);
  const rooms = { s01: ['crawler'], s04: [], s05: ['tranquillizer', 'hood'], s06: [], s07: ['hood'], s08: ['chair'] };
  for (const mode of modes) {
    assert.deepEqual(audio.checks[mode], rooms);
    const saves = audio.saveSources[mode];
    assert.deepEqual(Object.keys(saves).sort(), Object.keys(rooms));
    for (const digest of Object.values(saves)) assert.match(digest, hash);
    for (const [width, height] of [[1366, 768], [390, 844], [320, 700], [844, 390]]) {
      const row = audio.views.find(v => v.mode === mode && v.width === width);
      assert.deepEqual(row, { width, height, mode, source: image.metadata.src, size: audio.gallery.size,
        requests: 1, taps: width === 1366 ? 0 : 3, visible: true, fits: true, attributed: true });
      assert.match(audio.captures['audio-' + width + '-HYBRID.png'], hash);
    }
  }
  assert.equal(new Set(Object.values(audio.saveSources).flatMap(Object.values)).size, 12);
});

test('Mer · chemin, dimensions, continuité et image indisponible conservent le repli prévu', () => {
  assert.deepEqual(audio.blocked, ['audio-tranquillizer.png']);
  assert.deepEqual(audio.fallback, {
    missing: 'unavailable', wrongFile: 'textOnly', unsafe: 'textOnly', invalidSize: 'textOnly',
    scope: 'absent', continuity: 'absent', world: 'absent', wrongSize: 'unavailable',
  });
});
