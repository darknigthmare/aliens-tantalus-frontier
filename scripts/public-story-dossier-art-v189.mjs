import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = 'assets/story/qz17-v189';
export const PUBLIC_DOSSIER_ART_V189 = Object.freeze([
  Object.freeze({"id": "pda-email", "path": "assets/story/qz17-v189/pda-email.png", "bytes": 2748622, "sha256": "b5ddd6d74ebac0d74d11f26c73276d3ac1d86320862c381205685068db44464d"}),
  Object.freeze({"id": "written-order", "path": "assets/story/qz17-v189/written-order.png", "bytes": 2449377, "sha256": "772388bac8db13816b801feb76426706e01b40f9438ace80d4ac473522ff529f"})
]);
const files = new Set(PUBLIC_DOSSIER_ART_V189.map(row => row.path));

export function publicStoryDossierArtPathAdmissionV189(path, { directory = false } = {}) {
  if (typeof path !== 'string' || path.startsWith('/') || path.includes('\\')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === 'assets/story' || path === root) return directory;
  if (!path.startsWith(root + '/')) return null;
  return !directory && files.has(path);
}

export async function verifyPublicStoryDossierArtV189(projectRoot) {
  const stat = await lstat(join(projectRoot, root));
  assert.equal(stat.isSymbolicLink(), false);
  assert.equal(stat.isDirectory(), true);
  assert.deepEqual((await readdir(join(projectRoot, root))).sort(),
    PUBLIC_DOSSIER_ART_V189.map(row => row.path.split('/').at(-1)).sort());
  for (const asset of PUBLIC_DOSSIER_ART_V189) {
    let path = projectRoot;
    for (const segment of asset.path.split('/')) {
      path = join(path, segment);
      assert.equal((await lstat(path)).isSymbolicLink(), false, `Linked dossier illustration: ${asset.path}`);
    }
    const bytes = await readFile(path);
    assert.equal(bytes.length, asset.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1536, 1024]);
  }
  return { illustrations: 2, approved1to1: 0 };
}
