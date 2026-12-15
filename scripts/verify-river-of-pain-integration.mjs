import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile, symlink, mkdir, copyFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RIVER_OF_PAIN_MANIFEST as manifest, RIVER_OF_PAIN_ROOT as dlc,
  RIVER_OF_PAIN_RUNTIME as runtime, riverOfPainPathAdmission,
  RIVER_OF_PAIN_VISUAL_ROOT as visualRoot, RIVER_OF_PAIN_VISUAL_ASSETS as visualAssets,
  riverOfPainVisualAssetRows, riverOfPainPlaneRows, riverOfPainPlaneStudy, RIVER_OF_PAIN_PLANES as planes,
  riverOfPainPortraitRows, riverOfPainPortraitStudy, RIVER_OF_PAIN_PORTRAITS as portraits,
  verifyRiverOfPainRecovery, copyRiverOfPainRuntime, verifyRiverOfPainRuntime } from './river-of-pain-distribution.mjs';
import { isPublicDistributionPathV86, isPublicDistributionTextV86 } from './verify-public-release-v86.mjs';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
async function sparseScripts() {
  const folder = await mkdtemp(join(tmpdir(), 'atf-rop-sparse-'));
  await mkdir(join(folder, 'scripts'));
  for (const name of ['river-of-pain-distribution.mjs', 'river-of-pain-manifest.json',
    'build-river-of-pain-visuals.mjs', 'build-river-of-pain-sprite-gallery.mjs']) {
    await copyFile(join(root, 'scripts', name), join(folder, 'scripts', name));
  }
  return folder;
}
function isolatedAdmission(folder, assertions) {
  const url = pathToFileURL(join(folder, 'scripts/river-of-pain-distribution.mjs')).href;
  return spawnSync(process.execPath, ['--input-type=module', '-e',
    "import assert from 'node:assert/strict';\nconst admission = await import(" + JSON.stringify(url) + ');\n' + assertions],
  { cwd: folder, encoding: 'utf8', timeout: 15000 });
}
test('sparse host imports admit only the indexed PNGs without loading any DLC; a build still requires its source', async () => {
  const folder = await sparseScripts();
  try {
    const result = isolatedAdmission(folder, `
      const rows = admission.RIVER_OF_PAIN_VISUAL_ASSETS;
      assert.equal(rows.length, ${visualAssets.length});
      assert.equal(admission.riverOfPainPathAdmission(rows[0].path, { built: true }), true);
      assert.equal(admission.riverOfPainPathAdmission('${visualRoot}/assets/unlisted.png', { built: true }), false);
      assert.equal(admission.riverOfPainPathAdmission('${visualRoot}/assets/../private.png'), false);
      assert.equal(admission.riverOfPainPathAdmission('src/app.js'), null);
      await assert.rejects(admission.copyRiverOfPainRuntime(process.cwd(), process.cwd() + '/output'), { code: 'ENOENT' });
      await assert.rejects(admission.verifyRiverOfPainRuntime(process.cwd()), { code: 'ENOENT' });
    `);
    assert.equal(result.status, 0, result.stderr || String(result.error));
    await assert.rejects(readFile(join(folder, 'output', dlc, 'JOUER.html')), { code: 'ENOENT' });
  } finally { await rm(folder, { recursive: true, force: true }); }
});
test('visual admission rejects malformed indexes and every mismatch with the real manifest before copying', async () => {
  const folder = await sparseScripts(), original = JSON.parse(JSON.stringify(manifest));
  const manifestPath = join(folder, 'scripts/river-of-pain-manifest.json');
  const verify = expression => isolatedAdmission(folder, expression);
  const writeIndex = value => writeFile(manifestPath, JSON.stringify(value));
  try {
    for (const changed of [
      { ...original, visualManifestSha256: 'a'.repeat(64) },
      { ...original, visualAssets: original.visualAssets.map((row, index) => index
        ? row : { ...row, path: visualRoot + '/assets/unlisted.png' }) }
    ]) {
      await writeIndex(changed);
      const result = verify(`
        await assert.rejects(admission.verifyRiverOfPainVisualSource(${JSON.stringify(root)}), /admitted hash|admission index/);
        await assert.rejects(admission.copyRiverOfPainRuntime(${JSON.stringify(root)}, process.cwd() + '/output'), /admitted hash|admission index/);
      `);
      assert.equal(result.status, 0, result.stderr || String(result.error));
    }
    for (const invalid of [
      { path: visualRoot + '/assets/../private.png' },
      { path: visualRoot + '/assets//unlisted.png' },
      { path: 'assets/unlisted.png' },
      { sha256: 'not-a-hash' },
      { extra: true }
    ]) {
      await writeIndex({ ...original, visualAssets: [{ ...original.visualAssets[0], ...invalid }] });
      const result = verify('');
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /Visual admission|Unexpected visual admission/);
    }
    await writeIndex({ ...original, visualAssets: [original.visualAssets[0], original.visualAssets[0]] });
    const duplicate = verify('');
    assert.notEqual(duplicate.status, 0);
    assert.match(duplicate.stderr, /Duplicate visual admission path/);
    await writeIndex(original);
    const visualDirectory = join(folder, visualRoot);
    await mkdir(visualDirectory, { recursive: true });
    const visualManifest = await readFile(join(root, manifest.visualManifest));
    await writeFile(join(folder, manifest.visualManifest), Buffer.concat([visualManifest, Buffer.from('\n')]));
    let result = verify(`await assert.rejects(admission.verifyRiverOfPainVisualSource(process.cwd()), /admitted hash/);`);
    assert.equal(result.status, 0, result.stderr || String(result.error));
    await writeFile(join(folder, manifest.visualManifest), visualManifest);
    await symlink(join(root, visualRoot, 'sprite-loader.js'), join(visualDirectory, 'sprite-loader.js'));
    result = verify(`await assert.rejects(admission.verifyRiverOfPainVisualSource(process.cwd()), /Symbolic link/);`);
    assert.equal(result.status, 0, result.stderr || String(result.error));
    await assert.rejects(readFile(join(folder, 'output', dlc, 'JOUER.html')), { code: 'ENOENT' });
  } finally { await rm(folder, { recursive: true, force: true }); }
});
test('recovery inventory preserves all 222 source files and nine original archives', async () => {
  assert.equal(manifest.sourceFiles.length, 222);
  assert.equal(manifest.archives.length, 9);
  assert.equal(manifest.archives.reduce((sum, row) => sum + row.bytes, 0), 208383968);
  assert.equal(new Set(manifest.sourceFiles.map(row => row.path)).size, 222);
  assert.equal(manifest.version, '0.9.0-candidate.1');
  assert.deepEqual(await verifyRiverOfPainRecovery(root), { files: 222, archives: 9, version: manifest.version });
});
test('every recovered source is explicitly admitted only in its intended distribution', async () => {
  for (const row of [...manifest.sourceFiles, ...manifest.archives]) {
    assert.equal(isPublicDistributionPathV86(row.path), true, row.path);
    assert.equal(isPublicDistributionPathV86(row.path, { built: true }), runtime.includes(row.path), row.path);
    if (/\.(?:js|mjs|py|json|css|html|md|webmanifest)$/i.test(row.path)) {
      assert.equal(isPublicDistributionTextV86(await readFile(join(root, row.path), 'utf8')), true, row.path);
    }
  }
});
test('source-only policies never admit arbitrary files, traversal, secrets, or directories as files', () => {
  for (const path of [dlc + '/extra.js', dlc + '/.env', dlc + '/../private.json',
    '/' + dlc + '/JOUER.html', dlc + '//JOUER.html', dlc + '\\JOUER.html',
    'archives/river-of-pain/unreviewed.zip', dlc + '/docs/new-report.md',
    visualRoot + '/assets/unlisted.png', visualRoot + '/assets/report.json',
    visualRoot + '/assets/../sprite-manifest.json', visualRoot + '/private-notes.md']) {
    assert.equal(riverOfPainPathAdmission(path), false, path);
    assert.equal(riverOfPainPathAdmission(path, { built: true }), false, path);
  }
  assert.equal(riverOfPainPathAdmission(dlc), false);
  assert.equal(riverOfPainPathAdmission(dlc, { directory: true, built: true }), true);
  assert.equal(riverOfPainPathAdmission('src/app.js'), null);
  assert.equal(isPublicDistributionPathV86('docs/development/RIVER_OF_PAIN_INTEGRATION.md'), true);
  assert.equal(isPublicDistributionPathV86('docs/development/RIVER_OF_PAIN_INTEGRATION.md', { built: true }), false);
});
test('visual tooling and standalone metadata stay source-only and satisfy the shared text privacy guard', async () => {
  // These four exact provenance documents are already pinned by the source-only
  // metadata receipts in verify-public-release-v86.mjs. Native generation names
  // remain intact; their UUIDs must still fail the general public-text scanner.
  const sourceOnlyMetadata = new Map([
    ['dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json', '4fd7858e8ebbc33487998fb53fb18ef58b42c3cee7bbfdb4e14c950d7ec36e78'],
    ['dlc/fleuve-de-la-douleur/visual-v1/bible/EDITORIAL_NOTES.json', '11ec53b29cf8bdec71af9758a0f8ca64e88f6c00fcd8cd02872c02c9f692c2ca'],
    ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json', 'e2dbe6869dff18f4f98753ca3d2531a3145d1f2fce7d058cfde69f3761817c59'],
    ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html', '44203027506d409273f49548793349922d6d3b57ef542bca67f5db68287f2e73']
  ]);
  const currentSourceOnlyMetadata = new Map([
    ['dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json', '740aa2d13e36cb3f4a97a460daad23b2990277e96e2070f295cb7fc557c25251'],
    ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html', '88576ca6ab41b2ac427c171049374f987f25d701b1c6fffa25c5b7197c6e2e13'],
    ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json', '35d88ec53a5f655148966d81b3b7eb99708c975c92da3579f26a36e973f25253']
  ]);
  const pass5SourceOnlyMetadata = new Map([
  ['dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json', 'cad66927f749d859af740182505e1ce3c162f2e7ab15bb66c1d6e7b547daf15c'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html', '6fe366b2b21f04b49a8642c935ba2ad10e950de45ec109d53b28fb19838d3158'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json', '1c84d255c3e7278b2a2d9f6b875147c32f529e2ea88305a1d0e86dc352955aad'],
  ]);
  const pass6SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "2c1c3cc6b3a9e3cc9d6dbc9f1f53f8f9e1fb6eb32dc509404ce19de31d984be9"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "1b9a5792cb64b2762633abca0c8f25654314b446c9080eac52943e7d9e79c3b1"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "1f90764dd5acd2244cc35dc4e7446f36e47466d1b64ad4910034833bdbdc86db"],
  ]);
  const pass7SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "06683a82cbfd031c5b4d80ac191153a9922ef84f4abafb5e1b73cdb60a9ff4db"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "c26168ee2c48c56fc04eeb2c3f33530d4e06e9f193a3f5194bda0f8063eb8d89"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "ec2b748cdbf13e3fbee8538c181bdb414ab13ce208158fba946c99f7b324ff14"],
  ]);
  const pass8SourceOnlyMetadata = new Map([
  ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "976b8590b38cbc7a6af7abba0ba5923ef405e7da80df3ad2e627331a65153e89"],
  ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "a200a9636d998e811ccae2af4f15e85c49cfb9bd530a92d0b078a454e182d1b8"],
  ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "372307d8122f1daa293eb4af831d84c17b35f8393017a06a88636589b5d30fd5"],
  ]);
  const pass9SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "29f7cc489fba9e24ba64ecf37bbe9f32b733198c8d89776fee910894806d65f1"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "026784e4e213f40cb2212b7170e6c65ed284c6a4c28265edfe6f6855f3452d1d"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "55d90c59d582900c386737a81e2ded4d4ac4ecd6266834f96f7f999253434435"],
  ]);
  const pass10SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "639809a71d936012b80182f9267b86d969396d91d0c895470362d82567e2eae5"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "b1ce68de4466f1a1c8aa1657480b30280efb0e114a0d0e6562610ae61aae79d5"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "b245ea9733c9477d8242bc3bbf8c84309c76fb63b337804cf3e7032aa1dfa595"],
  ]);
  const pass11SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "d5183653d3c52715720005458be8cb9476496bbee3ea9f26feb656936529f8af"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "617316898753f9c2a0a8d3e0eac97990620fb6b234397d08a208c4a2424e6c48"],
  ]);
  const pass12SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "1ea17d4759460cb2b6c21361dc53c31408e46f83f4bf80524c622718948009ac"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "db5aa79fa20926b3d58285e5cc6379e98a196df3d64c29a07ff43b9d70f0626d"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "8083502f67facd5eb9bbda03dcba6ef739f4f19fcb9ad298c14fdfe58331ace1"],
  ]);
  const pass13SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "d1664e1e5b2745d2511f8bf076d0e04092fa75f8f97fb83abfc9a6643903988e"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "e21fef62bb98a523ab1b265a5a85a749137d7461694afb53a4a9cece8edba8f1"],
  ]);
  const pass14SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "2e85291a550745a32eb4ae87c098e44c6c2d1951ebc15c54356a72b1b9682c7d"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "367ca3f615d0177bde666035b80ff6918cfbcfc6784f0717bec50f98bb13925b"],
  ]);
  const pass18SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "840ec1e50c1f98b16351e22fa2436b5b4cc1cdbc92207875d2c5865f4126a3aa"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "134b72e139d7e63e435c76f1a5c60dbe9afc6e4bc94e4b2a77819523529c0376"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "2cf1eb9871fa5174c1c2abf3ac2627705f97260d569a56538685457ce5ef0430"],
  ]);
  const pass25SourceOnlyMetadata = new Map([
    ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "1c15c6edf92946d17db6dad030b2691d4f0327d84133b1c149a1734645eb9198"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "8f0d60a31aa293bd4d2e08f31170f38b7b3919cc8fe6bf63d31c17fe96c316f9"],
    ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "fc611a53c3637310e9c9031ef4231f1df71eea52d6cb2181e6dbfef72f61631f"],
  ]);
  for (const path of [...manifest.visualSourceFiles,
    'docs/development/RIVER_OF_PAIN_SPRITE_INVENTORY.md',
    'docs/development/RIVER_OF_PAIN_SPRITE_REFERENCES.md',
    'docs/development/RIVER_OF_PAIN_SPRITE_QA.md',
    'scripts/inspect-river-of-pain-sprites.py', 'scripts/build-river-of-pain-visuals.mjs',
    'scripts/build-river-of-pain-sprite-gallery.mjs',
    'scripts/verify-river-of-pain-sprites.mjs', 'scripts/verify-river-of-pain-sprites-browser.py']) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
    if (/\.(?:js|mjs|py|json|css|html|md|webmanifest)$/i.test(path)) {
      const bytes = await readFile(join(root, path));
      if (sourceOnlyMetadata.has(path)) {
        assert.equal(createHash('sha256').update(bytes).digest('hex'), pass25SourceOnlyMetadata.get(path) || pass18SourceOnlyMetadata.get(path) || pass14SourceOnlyMetadata.get(path) || pass13SourceOnlyMetadata.get(path) || pass12SourceOnlyMetadata.get(path) || pass11SourceOnlyMetadata.get(path) || pass10SourceOnlyMetadata.get(path) || pass9SourceOnlyMetadata.get(path) || pass8SourceOnlyMetadata.get(path) || pass7SourceOnlyMetadata.get(path) || pass6SourceOnlyMetadata.get(path) || pass5SourceOnlyMetadata.get(path) || currentSourceOnlyMetadata.get(path) || sourceOnlyMetadata.get(path),
          'Changed exact source-only provenance: ' + path);
        assert.equal(isPublicDistributionTextV86(bytes.toString('utf8')), false,
          'Generation UUIDs must remain rejected by the public-text scanner: ' + path);
        assert.equal(isPublicDistributionPathV86(path, { built: true }), false,
          'Generation provenance must remain excluded from the build: ' + path);
      } else {
        assert.equal(isPublicDistributionTextV86(bytes.toString('utf8')), true,
          'Private metadata in visual source file: ' + path);
      }
    }
  }
  for (const row of [...visualAssets, ...planes]) {
    assert.equal(riverOfPainPathAdmission(row.path), true, row.path);
    assert.equal(riverOfPainPathAdmission(row.path, { built: true }), true, row.path);
  }
  for (const path of [visualRoot + '/JOUER.html', visualRoot + '/GALLERY.html']) {
    assert.equal(riverOfPainPathAdmission(path, { built: true }), true, path);
  }
});
test('visual admission deduplicates explicit PNG reuse and rejects conflicting hashes or paths', () => {
  const asset = { id: 'test-person', file: 'assets/test-person.png', category: 'person',
    targetIds: ['newt'], pose: 'idle', state: 'normal', facing: 1, height: 51,
    bounds: { x: 1, y: 1, w: 10, h: 20 }, anchor: { x: 6, y: 21 }, weapon: 'none',
    sha256: 'a'.repeat(64), fidelity: { status: 'test-fixture', note: 'No production image.' } };
  const reused = { ...asset, id: 'test-reuse', targetIds: ['tim'] };
  const input = assets => ({ schema: 1, id: 'river-of-pain-visual-v1', assets });
  assert.deepEqual(riverOfPainVisualAssetRows(input([asset, reused])), [
    { path: visualRoot + '/assets/test-person.png', sha256: asset.sha256 }
  ]);
  assert.throws(() => riverOfPainVisualAssetRows(input([asset, { ...reused, sha256: 'b'.repeat(64) }])),
    /Conflicting sprite hashes/);
  for (const file of ['assets/../private.png', 'assets/private.json', '/assets/private.png',
    'https://example.test/private.png', 'assets//private.png']) {
    assert.throws(() => riverOfPainVisualAssetRows(input([{ ...asset, file }])), /relative PNG files/);
  }
});
test('the build copies the exact public manifest and rejects an injected report', async () => {
  const output = await mkdtemp(join(tmpdir(), 'atf-rop-distribution-'));
  try {
    await copyRiverOfPainRuntime(root, output);
    const result = await verifyRiverOfPainRuntime(output);
    assert.equal(result.files, runtime.length);
    assert.equal(result.visual.assets, visualAssets.length);
    assert.equal(result.visual.entry, '/' + visualRoot + '/JOUER.html');
    assert.equal(result.playableSha256, '91ae538879b939018cea5dc3ba2eb9e45faea7693fdd952efbe8531b33cdfced');
    for (const path of manifest.visualSourceFiles) {
      await assert.rejects(readFile(join(output, path)), { code: 'ENOENT' }, path);
    }
    await writeFile(join(output, dlc, 'unexpected-report.md'), 'source-only');
    await assert.rejects(verifyRiverOfPainRuntime(output), /unapproved or missing files/);
  } finally { await rm(output, { recursive: true, force: true }); }
});
test('the public build rejects changed derived HTML and changed declared PNG bytes', async () => {
  const output = await mkdtemp(join(tmpdir(), 'atf-rop-visual-integrity-'));
  try {
    await copyRiverOfPainRuntime(root, output);
    const htmlPath = join(output, visualRoot, 'JOUER.html');
    const originalHtml = await readFile(htmlPath);
    await writeFile(htmlPath, Buffer.concat([originalHtml, Buffer.from('\n') ]));
    await assert.rejects(verifyRiverOfPainRuntime(output), /differs from its canonical build/);
    await writeFile(htmlPath, originalHtml);
    assert.ok(visualAssets.length > 0, 'The visual release must contain at least one admitted PNG.');
    const imagePath = join(output, visualAssets[0].path);
    await writeFile(imagePath, Buffer.concat([await readFile(imagePath), Buffer.from('corruption-test')]));
    await assert.rejects(verifyRiverOfPainRuntime(output), /PNG differs from its declared hash/);
  } finally { await rm(output, { recursive: true, force: true }); }
});
test('the public build refuses a symbolic link in its DLC', async () => {
  const output = await mkdtemp(join(tmpdir(), 'atf-rop-link-'));
  try {
    await mkdir(join(output, dlc), { recursive: true });
    await symlink(join(root, dlc, 'JOUER.html'), join(output, dlc, 'JOUER.html'));
    await assert.rejects(verifyRiverOfPainRuntime(output), /Symbolic link/);
  } finally { await rm(output, { recursive: true, force: true }); }
});
test('unknown DLC routes cannot become the Frontier HTML fallback', async () => {
  const config = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'));
  const fallback = config.rewrites.find(row => row.destination === '/index.html');
  const pattern = new RegExp('^' + fallback.source + '$');
  assert.equal(pattern.test('/dlc/fleuve-de-la-douleur/missing'), false);
  assert.equal(pattern.test('/archives/river-of-pain/missing'), false);
  assert.equal(pattern.test('/hub'), true);
});

test('painted backgrounds require approved study bytes, room, dimensions and runtime path', () => {
  assert.equal(planes.length, 47);
  for (const row of planes) {
    const source = riverOfPainPlaneStudy(row.room);
    assert.equal(riverOfPainPathAdmission(source), true, source);
    assert.equal(riverOfPainPathAdmission(source, { built: true }), false, source);
  }
  for (const invalid of [{ path: visualRoot + '/planes/../pad.png' }, { room: 'outside' },
    { width: planes[0].width + 1 }, { sha256: '0'.repeat(64) }, { extra: 'invalid' }]) {
    assert.throws(() => riverOfPainPlaneRows([{ ...planes[0], ...invalid }, ...planes.slice(1)]));
  }
  assert.throws(() => riverOfPainPlaneRows([planes[1], ...planes.slice(1)]), /Duplicate background/);
  assert.throws(() => riverOfPainPlaneRows(planes.slice(1)), /Expected 47/);
});

test('costume studies document context only and V115 references keep their original subject and bytes', async () => {
  const bible = JSON.parse(await readFile(join(root, visualRoot, 'bible/BIBLE_FLEUVE_DOULEUR.json')));
  const records = new Map(bible.records.map(r => [r.id, r]));
  const outfits = bible.production.assets.filter(a => a.kind === 'costume_study');
  assert.equal(outfits.length, 14);
  assert.equal(new Set(outfits.map(a => a.sha256)).size, outfits.length);
  assert.equal(new Set(outfits.map(a => a.targets[0].recordId)).size, outfits.length);
  for (const a of outfits) {
    const r = records.get(a.targets[0].recordId);
    assert.equal(r.category, 'personnages');
    assert.deepEqual(a.targets, [{ recordId: r.id, role: 'context' }]);
    assert.equal(r.productionStatus.generation, 'illustration_present');
    assert.ok(r.menuPortrait);
    assert.equal(r.productionAssets.filter(a => a.relation === 'subject').length, 1);
    assert.equal(r.status.integration, 'absent');
    assert.equal(r.assetIds.length, 0);
    assert.equal(a.validation.fidelity1to1, 'not_certified');
    assert.equal(riverOfPainPathAdmission(a.file, { built: true }), false);
    assert.equal(createHash('sha256').update(await readFile(join(root, a.file))).digest('hex'), a.sha256);
  }
  const references = new Map([
    ['rop:personnages:burke', 'characters/burke-idle-right.png'],
    ['rop:personnages:ripley', 'variants/ripley-gateway.png'],
    ['rop:vehicules:p5000', 'vehicles/p5000-right.png']
  ]);
  for (const [id, file] of references) {
    const r = records.get(id);
    assert.equal(r.status.integration, 'absent');
    const copy = r.productionAssets.find(a => a.generation.reusedOn && a.relation === 'subject');
    assert.equal(copy.generation.projectSource.path, 'assets/dlc/aliens-1986/v115/' + file);
    const original = await readFile(join(root, copy.generation.projectSource.path));
    assert.equal(createHash('sha256').update(original).digest('hex'), copy.sha256);
    assert.ok(original.equals(await readFile(join(root, copy.file))));
    assert.equal(riverOfPainPathAdmission(copy.file, { built: true }), false);
  }
});

test('PASS25 adds three illustrated furnishings at six map positions and preserves the earlier 190 sprites', async () => {
  const raw = await readFile(join(root, visualRoot, 'sprite-manifest.json'), 'utf8');
  const sprites = JSON.parse(raw);
  const log = JSON.parse(await readFile(join(root, visualRoot, 'GENERATION_LOG.json')));
  const bible = JSON.parse(await readFile(join(root, visualRoot, 'bible/BIBLE_FLEUVE_DOULEUR.json')));
  const batch = log.batches.find(item => item.id === 'pass25-20261215');
  const additions = new Map([
    ['prop-briefing-case', ['briefing-detail-1']],
    ['prop-briefing-shelf', ['briefing-set-1']],
    ['prop-storage-cabinet', ['armory-v09-0', 'armory-v09-2', 'armory-v09-5', 'armory-v09-7']],
  ]);
  const sha = content => createHash('sha256').update(content).digest('hex');
  // Use the original prefix. Some earlier dimensions have significant
  // formatting differences between the JS and Python serialisers.
  const marker = ',\n    {\n      "id": "prop-briefing-case"';
  assert.equal(raw.split(marker).length, 2);
  const prior = raw.slice(0, raw.indexOf(marker)) + '\n  ]\n}\n';
  assert.equal(sha(prior), '6e87a9528fc54ffa3ab326ad570d0808839b015dae9e734cf084766505a6452b');
  assert.equal(batch.historicalManifestSha256, sha(prior));
  assert.equal(bible.baseline.currentSourceHashes.manifest, sha(raw));
  assert.equal(bible.revision, '2026-12-15.25');
  assert.deepEqual(sprites.assets.slice(0, 190), JSON.parse(prior).assets);
  assert.deepEqual(sprites.assets.slice(190).map(a => a.id), [...additions.keys()]);
  assert.deepEqual(batch.assets, [...additions.keys()]);
  assert.equal(batch.newOriginalPngs, 3);
  const records = bible.records.filter(r => r.category === 'props');
  assert.equal(records.length, 112);
  assert.equal(records.filter(r => r.assets.length).length, 95);
  assert.equal(records.filter(r => !r.assets.length && r.productionAssets.some(a => a.relation === 'subject')).length, 17);
  assert.equal(bible.summary.recordsWithoutDedicatedPng, 8);
  assert.equal(bible.summary.confirmed1to1Records, 0);
  const hashes = new Set(sprites.assets.slice(0, 190).map(a => a.sha256));
  let bytes = 0;
  for (const [id, placements] of additions) {
    const asset = sprites.assets.find(a => a.id === id);
    assert.equal(asset.file, 'assets/' + id + '.png');
    assert.equal(asset.pose, 'static');
    assert.equal(asset.category, 'prop');
    assert.equal(asset.targetIds.length, 1);
    const entries = records.filter(r => r.assetIds.includes(id));
    assert.equal(entries.length, 1);
    const [record] = entries;
    assert.equal(record.placement.nativeKind, asset.targetIds[0]);
    assert.deepEqual(record.placement.allowedDecorativeIds, placements);
    assert.deepEqual(record.placement.instances.map(p => p.id), placements);
    assert.ok(record.placement.instances.every(p => !p.collidable && !p.footprint));
    assert.equal(record.status.integration, 'png_decoratif_selectif');
    assert.equal(record.status.fidelity1to1, 'not_certified');
    const path = visualRoot + '/' + asset.file;
    assert.equal(riverOfPainPathAdmission(path, { built: true }), true);
    const original = await readFile(join(root, path));
    assert.equal(original[25], 6);
    assert.equal(sha(original), asset.sha256);
    assert.ok(!hashes.has(asset.sha256));
    hashes.add(asset.sha256);
    const row = log.assets.find(a => a.id === id);
    assert.equal(row.file, asset.file);
    assert.equal(row.sha256, asset.sha256);
    assert.deepEqual(row.bounds, asset.bounds);
    assert.deepEqual(row.anchor, asset.anchor);
    assert.equal(row.bytes, original.length);
    assert.deepEqual(row.pixels, {width:original.readUInt32BE(16), height:original.readUInt32BE(20)});
    assert.equal(row.referenceSourcePath, visualRoot + '/assets/prop-crate.png');
    assert.equal(row.referenceSourceSha256, sha(await readFile(join(root, row.referenceSourcePath))));
    assert.equal(row.pixelEditing, 'none');
    assert.equal(row.exact, false);
    assert.equal(record.assets[0].sha256, asset.sha256);
    bytes += original.length;
  }
  assert.equal(bytes, batch.newOriginalBytes);
});

test('portrait sheets retain both costume references, menu order and bytes without adding playable sprites', async () => {
  const bible = JSON.parse(await readFile(join(root, visualRoot, 'bible/BIBLE_FLEUVE_DOULEUR.json')));
  const renderer = await readFile(join(root, visualRoot, 'actors-props-png.js'), 'utf8');
  const menu = JSON.parse(renderer.match(/const studies = (\[[\s\S]*?\n    \]);/)[1]);
  assert.equal(menu.length, 14);
  assert.equal(bible.summary.portraitSubjects, menu.length);
  assert.equal(bible.summary.portraitStudies, portraits.length);
  assert.equal(bible.summary.recordsWithDedicatedPng, 271);
  assert.equal(bible.summary.recordsWithProductionContextOnly, 0);
  assert.equal(bible.summary.confirmed1to1Records, 0);
  assert.equal(bible.summary.pngFiles, 193);
  for (const [index, sheet] of portraits.entries()) {
    const source = riverOfPainPortraitStudy(sheet.key);
    assert.equal(riverOfPainPathAdmission(source), true);
    assert.equal(riverOfPainPathAdmission(source, { built: true }), false);
    assert.equal(riverOfPainPathAdmission(sheet.path, { built: true }), true);
    const original = await readFile(join(root, source));
    assert.ok(original.equals(await readFile(join(root, sheet.path))));
    assert.equal(createHash('sha256').update(original).digest('hex'), sheet.sha256);
    for (const [side, id] of sheet.ids.entries()) {
      const r = bible.records.find(r => r.id === 'rop:personnages:' + id);
      const card = menu[index * 2 + side];
      assert.deepEqual([card.id, card.name, card.side, visualRoot + '/' + card.file], [id, r.name, side, sheet.path]);
      const portrait = r.productionAssets.find(a => a.kind === 'portrait_study');
      const outfit = r.productionAssets.find(a => a.kind === 'costume_study');
      assert.deepEqual(portrait.generation.projectSources[side], { recordId: r.id, path: outfit.file, sha256: outfit.sha256 });
      assert.equal(outfit.relation, 'context');
      assert.equal(portrait.relation, 'subject');
      assert.equal(portrait.file, source);
      assert.equal(portrait.sha256, sheet.sha256);
      assert.equal(portrait.panelLocation, side ? 'à droite' : 'à gauche');
      assert.equal(r.menuPortrait.side, side ? 'right' : 'left');
      assert.equal(r.menuPortrait.productionAssetId, portrait.id);
      assert.equal(r.status.integration, 'absent');
      assert.equal(r.assetIds.length, 0);
    }
  }
  const [first, ...rest] = portraits;
  for (const invalid of [{ path: visualRoot + '/portraits/../private.png' }, { key: 'other' },
    { ids: first.ids.slice().reverse() }, { ids: [first.ids[0], first.ids[0]] }, { ids: [first.ids[0]] },
    { height: first.height + 1 }, { sha256: '0'.repeat(64) }, { extra: 'invalid' }]) {
    assert.throws(() => riverOfPainPortraitRows([{ ...first, ...invalid }, ...rest]));
  }
  assert.throws(() => riverOfPainPortraitRows([rest[0], ...rest]), /Duplicate portrait sheet/);
  assert.throws(() => riverOfPainPortraitRows(rest), /Expected seven/);
});

test('walking sheets identify four distinct unarmed phases per traveller and a separate low pose for Anne', async () => {
  const bible = JSON.parse(await readFile(join(root, visualRoot, 'bible/BIBLE_FLEUVE_DOULEUR.json')));
  const generation = JSON.parse(await readFile(join(root, visualRoot, 'GENERATION_LOG.json')));
  const sprites = JSON.parse(await readFile(join(root, visualRoot, 'sprite-manifest.json')));
  const walkers = bible.records.filter(r => r.walkCycle);
  assert.deepEqual(walkers.map(r => r.nativeId).sort(), ['anne', 'brackett', 'newt', 'paris']);
  const phases = walkers.flatMap(r => {
    const rows = r.assets.filter(a => a.state === 'normal' && a.pose.startsWith('walk'));
    assert.deepEqual(rows.map(a => a.pose), ['walk1', 'walk2', 'walk3', 'walk4']);
    assert.deepEqual(rows.map(a => a.id), r.walkCycle.frames);
    assert.equal(r.walkCycle.stairsOnly, ['paris', 'brackett'].includes(r.nativeId));
    return r.walkCycle.frames;
  });
  const newt = walkers.find(r => r.nativeId === 'newt');
  assert.equal(newt.walkCycle.phaseLimit, 2);
  assert.equal(newt.lateWalkCycle.phaseStart, 3);
  assert.deepEqual(newt.lateWalkCycle.chapters, [15, 16]);
  assert.deepEqual(newt.lateWalkCycle.frames,
    newt.assets.filter(a => a.state === 'late' && a.pose.startsWith('walk')).map(a => a.id));
  assert.equal(bible.summary.walkCycles, 5);
  assert.equal(bible.summary.walkFrames, phases.length + newt.lateWalkCycle.frames.length);
  assert.equal(bible.summary.lateWardrobeSprites, 14);
  assert.equal(bible.summary.crouchWalkCycles, 3);
  assert.equal(bible.summary.crouchWalkFrames, 12);
  assert.deepEqual(newt.wardrobeComparison.map(p => p.pose),
    ['idle', 'walk1', 'walk2', 'walk3', 'walk4', 'crouch', 'sneak1', 'sneak2', 'sneak3', 'sneak4',
      'run1', 'run2', 'run3', 'run4']);
  for (const pair of newt.wardrobeComparison) {
    const early = newt.assets.find(a => a.id === pair.early);
    const late = newt.assets.find(a => a.id === pair.late);
    assert.deepEqual([early.state, late.state], ['normal', 'late']);
    assert.deepEqual([early.pose, late.pose], [pair.pose, pair.pose]);
    assert.notEqual(early.sha256, late.sha256);
  }
  for (const cycle of newt.crouchWalkCycles) {
    assert.deepEqual(cycle.frames, newt.wardrobeComparison.filter(row => row.pose.startsWith('sneak')).map(row => row[cycle.wardrobe]));
  }
  const added = newt.assets.filter(a => (a.state === 'late' || a.pose.startsWith('sneak')) && !a.pose.startsWith('run')).map(a => a.id);
  assert.equal(added.length, 14);
  const anne = walkers.find(r => r.nativeId === 'anne');
  const low = anne.assets.filter(a => a.pose.startsWith('sneak'));
  assert.deepEqual(low.map(a => a.pose), ['sneak1', 'sneak2', 'sneak3', 'sneak4']);
  assert.deepEqual(anne.crouchWalkCycles, [{ wardrobe: 'normal', frames: low.map(a => a.id) }]);
  assert.equal(bible.summary.runCycles, 3);
  assert.equal(bible.summary.runFrames, 12);
  const runs = [anne, newt].flatMap(actor => actor.runCycles.flatMap(cycle => {
    const state = cycle.wardrobe === 'late' ? 'late' : 'normal';
    const frames = actor.assets.filter(a => a.state === state && a.pose.startsWith('run'));
    assert.deepEqual(frames.map(a => a.pose), ['run1', 'run2', 'run3', 'run4']);
    assert.deepEqual(frames.map(a => a.id), cycle.frames);
    assert.deepEqual(frames.map(a => !!a.groundClearance), [true, false, true, false]);
    if (actor === newt)
      assert.deepEqual(cycle.frames, newt.wardrobeComparison.slice(-4).map(pair => pair[cycle.wardrobe]));
    return cycle.frames;
  }));
  assert.equal(new Set(runs).size, 12);
  assert.deepEqual(generation.batches.find(batch => batch.id === 'pass18-20261214').assets.toSorted(), runs.toSorted());
  const ids = [...phases, 'anne-crouch-right', ...added, ...low.map(a => a.id), ...runs];
  const hashes = new Set();
  for (const id of ids) {
    const row = generation.assets.find(a => a.id === id);
    const sprite = sprites.assets.find(a => a.id === id);
    const source = sprites.assets.find(a => visualRoot + '/' + a.file === row.referenceSourcePath);
    assert.deepEqual(source.targetIds, sprite.targetIds);
    assert.equal(source.sha256, row.referenceSourceSha256);
    if (sprite.pose.startsWith('run')) {
      assert.equal(source.pose, sprite.pose.replace('run', 'walk'));
      assert.equal(source.state, sprite.state);
      assert.equal(row.groundClearance, sprite.groundClearance || 0);
      assert.equal(row.nativeBytesPreserved, true);
    }
    assert.equal(sprite.weapon, 'none');
    assert.equal(row.sha256, sprite.sha256);
    assert.equal(row.exact, false);
    assert.equal(row.pixelEditing, 'none');
    assert.deepEqual(row.bounds, sprite.bounds);
    assert.deepEqual(row.anchor, sprite.anchor);
    assert.equal(sprite.anchor.y, sprite.bounds.y + sprite.bounds.h);
    assert.equal(createHash('sha256').update(await readFile(join(root, visualRoot, sprite.file))).digest('hex'), sprite.sha256);
    hashes.add(sprite.sha256);
  }
  assert.equal(hashes.size, 47);
});
