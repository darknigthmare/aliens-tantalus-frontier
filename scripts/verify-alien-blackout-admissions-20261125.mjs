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
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
async function temp(t) {
  const path = await mkdtemp(join(tmpdir(), 'blackout-'));
  t.after(() => rm(path, { recursive: true, force: true })); return path;
}

test('the recovered Blackout files keep their exact bytes in source', async () => {
  assert.equal(ALIEN_BLACKOUT_RECOVERY_FILES_20261125.length, 78);
  // 78 recovery records plus the host return frame admitted on 2026-12-06 (RM-7).
  assert.deepEqual(await verifyAlienBlackoutRecovery20261206(root), { ok: true, built: false, files: 79 });
});

test('Blackout paths are source-only except the playable page and its return frame (RM-7)', () => {
  const shipped = new Set(ALIEN_BLACKOUT_PUBLIC_FILES_20261206.map(row => row.path));
  assert.deepEqual([...shipped].sort(), ['dlc/alien-blackout/expedition.html', 'dlc/alien-blackout/index.html']);
  for (const { path } of [...ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ...ALIEN_BLACKOUT_PUBLIC_FILES_20261206]) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), shipped.has(path), path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
  }
  for (const path of ALIEN_BLACKOUT_ROOTS_20261125) {
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), true, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true, built: true }), path === 'dlc/alien-blackout', path);
  }
  for (const path of ALIEN_BLACKOUT_TOOLING_20261206) {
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
  assert.equal((await verifyAlienBlackoutRecovery20261206(dir)).files, 79);
  const target = join(dir, 'dlc/alien-blackout/index.html');
  await writeFile(target, 'changed');
  await assert.rejects(verifyAlienBlackoutRecovery20261206(dir), /Changed Alien: Blackout recovery/);
  await cp(join(root, 'dlc/alien-blackout/index.html'), target);
  await writeFile(join(dir, 'dlc/alien-blackout/extra.html'), 'x');
  await assert.rejects(verifyAlienBlackoutRecovery20261206(dir), /Unapproved Alien: Blackout recovery member/);
  await rm(join(dir, 'dlc/alien-blackout/extra.html'));
  await rm(target); await symlink(join(root, 'dlc/alien-blackout/index.html'), target);
  await assert.rejects(verifyAlienBlackoutRecovery20261206(dir), /symlink/);
  await rm(target);
  await assert.rejects(verifyAlienBlackoutRecovery20261206(dir), /Missing Alien: Blackout recovery member/);
  await assert.rejects(verifyAlienBlackoutRecovery20261206(dir, { built: true }), /not admitted in a build|must not be present|Incomplete/);
  const empty = await temp(t);
  assert.deepEqual(await verifyAlienBlackoutRecovery20261206(empty, { built: true }), { ok: true, built: true, files: 0 });
});

test('a build ships exactly the playable page and its return frame, byte for byte (RM-7)', async t => {
  const output = await temp(t);
  assert.equal(await copyAlienBlackoutPublicFiles20261206(root, output), 2);
  assert.deepEqual(await verifyAlienBlackoutRecovery20261206(output, { built: true }), { ok: true, built: true, files: 2 });
  await writeFile(join(output, 'dlc/alien-blackout/extra.html'), 'x');
  await assert.rejects(verifyAlienBlackoutRecovery20261206(output, { built: true }), /not admitted in a build/);
  await rm(join(output, 'dlc/alien-blackout/extra.html'));
  await writeFile(join(output, 'dlc/alien-blackout/expedition.html'), 'changed');
  await assert.rejects(verifyAlienBlackoutRecovery20261206(output, { built: true }), /Changed Alien: Blackout public/);
  await rm(join(output, 'dlc/alien-blackout/expedition.html'));
  await assert.rejects(verifyAlienBlackoutRecovery20261206(output, { built: true }), /Incomplete/);
  await mkdir(join(output, 'modules/alien-blackout'), { recursive: true });
  await rm(join(output, 'dlc'), { recursive: true });
  await assert.rejects(verifyAlienBlackoutRecovery20261206(output, { built: true }), /must not be present/);
});
