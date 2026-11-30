import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, mkdir, rm, writeFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALIEN_BLACKOUT_ROOTS_20261125, ALIEN_BLACKOUT_RECOVERY_FILES_20261125, ALIEN_BLACKOUT_TOOLING_20261125,
  publicAlienBlackoutPathAdmission20261125, verifyAlienBlackoutRecovery20261125,
} from './public-alien-blackout-admissions-20261125.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
async function temp(t) {
  const path = await mkdtemp(join(tmpdir(), 'blackout-'));
  t.after(() => rm(path, { recursive: true, force: true })); return path;
}

test('the recovered Blackout files keep their exact bytes in source', async () => {
  assert.equal(ALIEN_BLACKOUT_RECOVERY_FILES_20261125.length, 78);
  assert.deepEqual(await verifyAlienBlackoutRecovery20261125(root), { ok: true, built: false, files: 78 });
});

test('every Blackout path is source-only and nothing else is admitted', () => {
  for (const { path } of ALIEN_BLACKOUT_RECOVERY_FILES_20261125) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
  }
  for (const path of ALIEN_BLACKOUT_ROOTS_20261125) {
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), true, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true, built: true }), false, path);
  }
  for (const path of ALIEN_BLACKOUT_TOOLING_20261125) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
  }
  for (const path of ['dlc/alien-blackout/extra.html', 'modules/alien-blackout/src/unreviewed.js',
    'modules/alien-blackout/other', 'docs/alien-blackout/recovery-20261125/private.json'])
    assert.equal(publicAlienBlackoutPathAdmission20261125(path, { directory: path.endsWith('other') }), false, path);
  assert.equal(publicAlienBlackoutPathAdmission20261125('src/app.js'), null);
});

test('changed, added, missing or linked members are rejected; a build must not contain them', async t => {
  const dir = await temp(t);
  for (const top of ALIEN_BLACKOUT_ROOTS_20261125) {
    await mkdir(join(dir, top, '..'), { recursive: true });
    await cp(join(root, top), join(dir, top), { recursive: true });
  }
  assert.equal((await verifyAlienBlackoutRecovery20261125(dir)).files, 78);
  const target = join(dir, 'dlc/alien-blackout/index.html');
  await writeFile(target, 'changed');
  await assert.rejects(verifyAlienBlackoutRecovery20261125(dir), /Changed Alien: Blackout recovery/);
  await cp(join(root, 'dlc/alien-blackout/index.html'), target);
  await writeFile(join(dir, 'dlc/alien-blackout/extra.html'), 'x');
  await assert.rejects(verifyAlienBlackoutRecovery20261125(dir), /Unapproved Alien: Blackout recovery member/);
  await rm(join(dir, 'dlc/alien-blackout/extra.html'));
  await rm(target); await symlink(join(root, 'dlc/alien-blackout/index.html'), target);
  await assert.rejects(verifyAlienBlackoutRecovery20261125(dir), /symlink/);
  await rm(target);
  await assert.rejects(verifyAlienBlackoutRecovery20261125(dir), /Missing Alien: Blackout recovery member/);
  await assert.rejects(verifyAlienBlackoutRecovery20261125(dir, { built: true }), /must not be present/);
  const empty = await temp(t);
  assert.deepEqual(await verifyAlienBlackoutRecovery20261125(empty, { built: true }), { ok: true, built: true, files: 0 });
});
