import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, mkdir, rm, writeFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALIEN_BLACKOUT_ROOTS_20261125, ALIEN_BLACKOUT_RECOVERY_FILES_20261125, publicAlienBlackoutPathAdmission20261125,
} from './public-alien-blackout-admissions-20261125.mjs';
// Owner decision 2026-12-06 (RM-7): additive successor; the published 2026-11-25 module keeps its bytes.
import {
  ALIEN_BLACKOUT_PUBLIC_FILES_20261206, ALIEN_BLACKOUT_TOOLING_20261206, copyAlienBlackoutPublicFiles20261206,
  publicAlienBlackoutPathAdmission20261206, verifyAlienBlackoutRecovery20261206,
} from './public-alien-blackout-admissions-20261206.mjs';
import { ALIEN_BLACKOUT_PUBLIC_ART_PASS8, ALIEN_BLACKOUT_ART_SOURCE_ONLY_PASS8, copyAlienBlackoutPublicArtPass8, publicAlienBlackoutArtPathAdmissionPass8, verifyAlienBlackoutArtPass8 } from './public-alien-blackout-art-pass8.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
async function temp(t) {
  const path = await mkdtemp(join(tmpdir(), 'blackout-'));
  t.after(() => rm(path, { recursive: true, force: true })); return path;
}

test('the recovered Blackout files keep their exact bytes in source', async () => {
  assert.equal(ALIEN_BLACKOUT_RECOVERY_FILES_20261125.length, 78);
  // The78 immutable recovery records plus the revised host, two derived pages and one new raster.
  assert.deepEqual(await verifyAlienBlackoutArtPass8(root), { ok: true, built: false, files: 82, recoveredFiles: 78, generatedSprites: 1 });
});

test('Blackout paths are closed to the five current visual public files; all recovery sources stay private', () => {
  const shipped = new Set(ALIEN_BLACKOUT_PUBLIC_ART_PASS8.map(row => row.path));
  assert.deepEqual([...shipped].sort(), ['dlc/alien-blackout/art-pass8/screenwide.png', 'dlc/alien-blackout/expedition.html', 'dlc/alien-blackout/index.html', 'dlc/alien-blackout/visual-pass8-en.html', 'dlc/alien-blackout/visual-pass8.html']);
  for (const { path } of [...ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ...ALIEN_BLACKOUT_PUBLIC_ART_PASS8]) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), shipped.has(path), path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
  }
  for (const path of ALIEN_BLACKOUT_ROOTS_20261125) {
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), true, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true, built: true }), path === 'dlc/alien-blackout', path);
  }
  for (const path of ALIEN_BLACKOUT_ART_SOURCE_ONLY_PASS8) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
  }
  for (const path of ['dlc/alien-blackout/extra.html', 'modules/alien-blackout/src/unreviewed.js',
    'modules/alien-blackout/other', 'docs/alien-blackout/recovery-20261125/private.json'])
    assert.equal(publicAlienBlackoutPathAdmission20261206(path, { directory: path.endsWith('other') }), false, path);
  assert.equal(publicAlienBlackoutPathAdmission20261206('src/app.js'), null);
});

test('the 2026-12-06 successor extends, and does not rewrite, the published 2026-11-25 admission', () => {
  const frame = 'dlc/alien-blackout/expedition.html';
  assert.equal(publicAlienBlackoutPathAdmission20261125(frame), false, 'the published module never admitted the frame');
  assert.equal(publicAlienBlackoutPathAdmission20261206(frame), true);
  assert.equal(ALIEN_BLACKOUT_PUBLIC_FILES_20261206[1], ALIEN_BLACKOUT_RECOVERY_FILES_20261125.find(row => row.path === 'dlc/alien-blackout/index.html'));
  for (const { path } of ALIEN_BLACKOUT_RECOVERY_FILES_20261125) {
    assert.equal(publicAlienBlackoutPathAdmission20261206(path), publicAlienBlackoutPathAdmission20261125(path), path);
    assert.equal(publicAlienBlackoutPathAdmission20261125(path, { built: true }), false, path);
  }
});

test('changed, added, missing or linked members are rejected; a build must not contain them', async t => {
  const dir = await temp(t);
  for (const top of ALIEN_BLACKOUT_ROOTS_20261125) {
    await mkdir(join(dir, top, '..'), { recursive: true });
    await cp(join(root, top), join(dir, top), { recursive: true });
  }
  await mkdir(join(dir, 'dlc/expedition-voice'), { recursive: true });
  await cp(join(root, 'dlc/expedition-voice/alien-blackout-en.html'), join(dir, 'dlc/expedition-voice/alien-blackout-en.html'));
  assert.equal((await verifyAlienBlackoutArtPass8(dir)).files, 82);
  const target = join(dir, 'dlc/alien-blackout/index.html');
  await writeFile(target, 'changed');
  await assert.rejects(verifyAlienBlackoutArtPass8(dir), /Blackout changed/);
  await cp(join(root, 'dlc/alien-blackout/index.html'), target);
  await writeFile(join(dir, 'dlc/alien-blackout/extra.html'), 'x');
  await assert.rejects(verifyAlienBlackoutArtPass8(dir), /Blackout unapproved file/);
  await rm(join(dir, 'dlc/alien-blackout/extra.html'));
  await rm(target); await symlink(join(root, 'dlc/alien-blackout/index.html'), target);
  await assert.rejects(verifyAlienBlackoutArtPass8(dir), /symbolic/);
  await rm(target);
  await assert.rejects(verifyAlienBlackoutArtPass8(dir), /Blackout missing source record/);
  await assert.rejects(verifyAlienBlackoutArtPass8(dir, { built: true }), /Blackout unapproved directory|Blackout unapproved file|Blackout incomplete/);
  const empty = await temp(t);
  assert.deepEqual(await verifyAlienBlackoutArtPass8(empty, { built: true }), { ok: true, built: true, files: 0, recoveredFiles: 0, generatedSprites: 0 });
});

test('a build ships exactly the five public visual files, byte for byte', async t => {
  const output = await temp(t);
  assert.equal(await copyAlienBlackoutPublicArtPass8(root, output), 5);
  assert.deepEqual(await verifyAlienBlackoutArtPass8(output, { built: true }), { ok: true, built: true, files: 5, recoveredFiles: 0, generatedSprites: 1 });
  await writeFile(join(output, 'dlc/alien-blackout/extra.html'), 'x');
  await assert.rejects(verifyAlienBlackoutArtPass8(output, { built: true }), /Blackout unapproved file/);
  await rm(join(output, 'dlc/alien-blackout/extra.html'));
  await writeFile(join(output, 'dlc/alien-blackout/expedition.html'), 'changed');
  await assert.rejects(verifyAlienBlackoutArtPass8(output, { built: true }), /Blackout changed/);
  await rm(join(output, 'dlc/alien-blackout/expedition.html'));
  await assert.rejects(verifyAlienBlackoutArtPass8(output, { built: true }), /Blackout incomplete/);
  await mkdir(join(output, 'modules/alien-blackout'), { recursive: true });
  await rm(join(output, 'dlc'), { recursive: true });
  await assert.rejects(verifyAlienBlackoutArtPass8(output, { built: true }), /Blackout unapproved directory/);
});
