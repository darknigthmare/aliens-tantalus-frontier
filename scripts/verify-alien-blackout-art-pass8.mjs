import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { ALIEN_BLACKOUT_RECOVERY_FILES_20261125 } from './public-alien-blackout-admissions-20261125.mjs';
import { ALIEN_BLACKOUT_PUBLIC_ART_PASS8, copyAlienBlackoutPublicArtPass8, publicAlienBlackoutArtPathAdmissionPass8, verifyAlienBlackoutArtPass8 } from './public-alien-blackout-art-pass8.mjs';
import { deriveBlackoutArtPass8 } from './build-alien-blackout-art-pass8.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fixture = async () => {
  const path = await mkdtemp(join(tmpdir(), 'atf-blackout-pass8-'));
  const paths = new Set([...ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ...ALIEN_BLACKOUT_PUBLIC_ART_PASS8].map(row => row.path));
  paths.add('dlc/expedition-voice/alien-blackout-en.html');
  for (const relative of paths) { await mkdir(dirname(join(path, relative)), { recursive: true }); await copyFile(join(root, relative), join(path, relative)); }
  return path;
};

test('one image factory changes while both French/English originals and all78 recovery bytes stay pinned', async () => {
  for (const row of ALIEN_BLACKOUT_RECOVERY_FILES_20261125) {
    const bytes = await readFile(join(root, row.path)); assert.equal(bytes.length, row.bytes); assert.equal(sha(bytes), row.sha256);
  }
  for (const [source, output, english] of [['dlc/alien-blackout/index.html', 'dlc/alien-blackout/visual-pass8.html', false], ['dlc/expedition-voice/alien-blackout-en.html', 'dlc/alien-blackout/visual-pass8-en.html', true]]) {
    const before = await readFile(join(root, source)), after = await readFile(join(root, output));
    assert.deepEqual(after, deriveBlackoutArtPass8(before, { english }));
    const a = before.toString().split(/(<script>[\s\S]*?<\/script>)/), b = after.toString().split(/(<script>[\s\S]*?<\/script>)/);
    assert.equal(a.length, b.length); assert.equal(a.filter((part, i) => part !== b[i]).length, 1);
    assert.ok(after.includes("if(k==='screenwide')")); assert.ok(after.includes("raster.src='./art-pass8/screenwide.png'"));
    await assert.rejects(async () => deriveBlackoutArtPass8(Buffer.concat([before, Buffer.from(' ')]), { english }));
  }
  const result = await verifyAlienBlackoutArtPass8(root); assert.equal(result.files, 82); assert.equal(result.recoveredFiles, 78);
});

test('closed delivery admits five public files, denies aliases/private sources, and independently pins the raw RGBA', async () => {
  const path = await mkdtemp(join(tmpdir(), 'atf-blackout-built-'));
  try {
    assert.equal(await copyAlienBlackoutPublicArtPass8(root, path), 5); assert.equal((await verifyAlienBlackoutArtPass8(path, { built: true })).files, 5);
    for (const alias of ['dlc/alien-blackout/art-pass8/other.png', 'dlc/alien-blackout/art-pass8/../screenwide.png', 'dlc/alien-blackout/visual-pass8.HTML', 'dlc/alien-blackout/art-pass8/%2e%2e/screenwide.png', 'modules/alien-blackout/assets/screenwide.svg']) assert.equal(publicAlienBlackoutArtPathAdmissionPass8(alias, { built: true }), false);
    assert.equal(publicAlienBlackoutArtPathAdmissionPass8('scripts/public-alien-blackout-art-pass8.mjs', { built: true }), false);
    const asset = 'dlc/alien-blackout/art-pass8/screenwide.png', bytes = await readFile(join(path, asset)); bytes[bytes.length - 1] ^= 1; await writeFile(join(path, asset), bytes);
    await assert.rejects(verifyAlienBlackoutArtPass8(path, { built: true }), /changed bytes/);
  } finally { await rm(path, { recursive: true, force: true }); }
});

test('source additions, missing members and a changed native save/render source are refused', async () => {
  const path = await fixture();
  try {
    assert.equal((await verifyAlienBlackoutArtPass8(path)).files, 82);
    await writeFile(join(path, 'dlc/alien-blackout/art-pass8/unknown.png'), 'unknown'); await assert.rejects(verifyAlienBlackoutArtPass8(path), /unapproved file/); await rm(join(path, 'dlc/alien-blackout/art-pass8/unknown.png'));
    const native = join(path, 'modules/alien-blackout/src/engine.js'); await writeFile(native, (await readFile(native)) + '\n'); await assert.rejects(verifyAlienBlackoutArtPass8(path), /changed size/);
    await copyFile(join(root, 'modules/alien-blackout/src/engine.js'), native); await rm(join(path, 'dlc/alien-blackout/visual-pass8-en.html')); await assert.rejects(verifyAlienBlackoutArtPass8(path), /missing source record/);
  } finally { await rm(path, { recursive: true, force: true }); }
});

test('source-only leakage, incomplete public output and symbolic asset directories are refused', async () => {
  const path = await mkdtemp(join(tmpdir(), 'atf-blackout-denials-'));
  try {
    await copyAlienBlackoutPublicArtPass8(root, path);
    await mkdir(join(path, 'scripts')); await writeFile(join(path, 'scripts/qa-alien-blackout-art-pass8.py'), 'private'); await assert.rejects(verifyAlienBlackoutArtPass8(path, { built: true }), /source-only/); await rm(join(path, 'scripts'), { recursive: true });
    await rm(join(path, 'dlc/alien-blackout/visual-pass8-en.html')); await assert.rejects(verifyAlienBlackoutArtPass8(path, { built: true }), /incomplete/);
    await rm(join(path, 'dlc/alien-blackout/art-pass8'), { recursive: true }); await mkdir(join(path, 'outside')); await symlink(join(path, 'outside'), join(path, 'dlc/alien-blackout/art-pass8'));
    await assert.rejects(copyAlienBlackoutPublicArtPass8(root, path), /symbolic output/);
    await symlink(path, join(path, 'root-link'));
    await assert.rejects(verifyAlienBlackoutArtPass8(join(path, 'root-link'), { built: true }), /symbolic or non-directory root/);
    await assert.rejects(copyAlienBlackoutPublicArtPass8(root, join(path, 'root-link')), /symbolic output root/);
  } finally { await rm(path, { recursive: true, force: true }); }
});
