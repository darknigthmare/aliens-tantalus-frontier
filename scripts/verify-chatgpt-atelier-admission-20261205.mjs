import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile, cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { CHATGPT_ATELIER_20261205_ROOT as root, CHATGPT_ATELIER_20261205_FILES as rows, publicChatgptAtelier20261205Admission as admit, verifyChatgptAtelier20261205 as verify } from './public-chatgpt-atelier-admission-20261205.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));

test('the 24 archived files keep their exact bytes and stay source-only', async () => {
  assert.equal(rows.length, 24);
  assert.deepEqual(await verify(project), { ok: true, built: false, files: 24 });
  for (const row of rows) {
    assert.equal(admit(row.path), true, row.path);
    assert.equal(admit(row.path, { built: true }), false, row.path);
    assert.equal(isPublicDistributionPathV86(row.path), true, row.path);
    assert.equal(isPublicDistributionPathV86(row.path, { built: true }), false, row.path);
  }
  assert.equal(isPublicDistributionPathV86(root, { directory: true }), true);
  assert.equal(isPublicDistributionPathV86(root, { directory: true, built: true }), false);
  for (const path of [root + '/unlisted.md', root + '/../outside.md', root + '/nested/extra.png'])
    assert.equal(admit(path), false, path);
});

test('an added, changed or missing member is refused and a build must not contain the subtree', async t => {
  const temp = await mkdtemp(join(tmpdir(), 'exact-archive-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  await cp(join(project, root), join(temp, root), { recursive: true });
  assert.equal((await verify(temp)).files, 24);
  await writeFile(join(temp, root, 'extra.txt'), 'x');
  await assert.rejects(verify(temp), /Unapproved archive member/);
  await rm(join(temp, root, 'extra.txt'));
  await writeFile(join(temp, rows[0].path), 'changed');
  await assert.rejects(verify(temp), /Changed archive/);
  await rm(join(temp, rows[0].path));
  await assert.rejects(verify(temp), /Missing archive member/);
  await assert.rejects(verify(temp, { built: true }), /must not be present/);
  const empty = join(temp, 'built'); await mkdir(empty);
  assert.deepEqual(await verify(empty, { built: true }), { ok: true, built: true, files: 0 });
});
