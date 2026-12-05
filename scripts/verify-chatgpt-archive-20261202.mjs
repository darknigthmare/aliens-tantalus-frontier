import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { CHATGPT_ARCHIVE_FILES_20261202 as files, publicChatgptArchiveAdmission20261202 as admit,
  reviewedChatgptArchive20261202 as reviewed } from './public-chatgpt-archive-20261202.mjs';

test('all 215 historical documents retain exact bytes and stay outside distribution', async () => {
  assert.equal(files.length, 215);
  for (const row of files) {
    const bytes = await readFile(new URL('../' + row.path, import.meta.url));
    assert.equal(admit(row.path), true);
    assert.equal(admit(row.path, { built: true }), false);
    assert.equal(reviewed(row.path, bytes), true, row.path);
    assert.equal(reviewed(row.path, Buffer.concat([bytes, Buffer.from('\n')])), false);
  }
  assert.equal(admit('archives/chatgpt-2026-12/unlisted.md'), false);
  assert.equal(admit('archives/chatgpt-2026-12/../outside.md'), false);
  assert.equal(admit('archives/chatgpt-2026-12', { directory: true, built: true }), false);
});
