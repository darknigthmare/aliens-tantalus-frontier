import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, mkdir, rm, writeFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CHATGPT_ARCHIVE_ROOTS_20261202, CHATGPT_ARCHIVE_FILES_20261202, CHATGPT_ARCHIVE_TOOLING_20261202,
  publicChatgptArchivePathAdmission20261202, verifyChatgptArchive20261202,
} from './public-chatgpt-archive-admissions-20261202.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
async function temp(t) {
  const path = await mkdtemp(join(tmpdir(), 'chatgpt-archive-'));
  t.after(() => rm(path, { recursive: true, force: true })); return path;
}

test('the recovered ChatGPT archive files keep their exact bytes in source', async () => {
  assert.equal(CHATGPT_ARCHIVE_FILES_20261202.length, 215);
  assert.deepEqual(await verifyChatgptArchive20261202(root), { ok: true, built: false, files: 215 });
});

test('every ChatGPT archive path is source-only and nothing else is admitted', () => {
  for (const { path } of CHATGPT_ARCHIVE_FILES_20261202) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
  }
  for (const path of CHATGPT_ARCHIVE_ROOTS_20261202) {
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), true, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true, built: true }), false, path);
  }
  for (const path of CHATGPT_ARCHIVE_TOOLING_20261202) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
  }
  for (const path of ['archives/chatgpt-2026-12/extra.md', 'archives/chatgpt-2026-12/unreviewed/notes.md',
    'archives/chatgpt-2026-12/other', 'archives/chatgpt-2026-12/private.json'])
    assert.equal(publicChatgptArchivePathAdmission20261202(path, { directory: path.endsWith('other') }), false, path);
  assert.equal(publicChatgptArchivePathAdmission20261202('src/app.js'), null);
});

test('changed, added, missing or linked members are rejected; a build must not contain them', async t => {
  const dir = await temp(t);
  for (const top of CHATGPT_ARCHIVE_ROOTS_20261202) {
    await mkdir(join(dir, top, '..'), { recursive: true });
    await cp(join(root, top), join(dir, top), { recursive: true });
  }
  assert.equal((await verifyChatgptArchive20261202(dir)).files, 215);
  const target = join(dir, 'archives/chatgpt-2026-12/ALIEN3_DLC_V88.md');
  await writeFile(target, 'changed');
  await assert.rejects(verifyChatgptArchive20261202(dir), /Changed ChatGPT December archive/);
  await cp(join(root, 'archives/chatgpt-2026-12/ALIEN3_DLC_V88.md'), target);
  await writeFile(join(dir, 'archives/chatgpt-2026-12/extra.md'), 'x');
  await assert.rejects(verifyChatgptArchive20261202(dir), /Unapproved ChatGPT December archive member/);
  await rm(join(dir, 'archives/chatgpt-2026-12/extra.md'));
  await rm(target); await symlink(join(root, 'archives/chatgpt-2026-12/ALIEN3_DLC_V88.md'), target);
  await assert.rejects(verifyChatgptArchive20261202(dir), /symlink/);
  await rm(target);
  await assert.rejects(verifyChatgptArchive20261202(dir), /Missing ChatGPT December archive member/);
  await assert.rejects(verifyChatgptArchive20261202(dir, { built: true }), /must not be present/);
  const empty = await temp(t);
  assert.deepEqual(await verifyChatgptArchive20261202(empty, { built: true }), { ok: true, built: true, files: 0 });
});
