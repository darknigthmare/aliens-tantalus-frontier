import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = 'assets/story/qz17-v188';
export const PUBLIC_DOSSIER_ART_V188 = Object.freeze([
  Object.freeze({ id: 'priority-1843', path: `${root}/priority-1843.png`, bytes: 2656950,
    sha256: 'e7c1c5afce09c26ff9717d0127106949a87bf689899d328b67111e1040bdb3e6' }),
  Object.freeze({ id: 'bishop-directive', path: `${root}/bishop-directive.png`, bytes: 2565338,
    sha256: 'f6488f25f05c1f844cd6782d1e0b92b182f5fa20941de75a6a42c62bc90e6f34' }),
  Object.freeze({ id: 'depot-cradles', path: `${root}/depot-cradles.png`, bytes: 2703685,
    sha256: 'c09c4badab27edc07886bfcbab147397747a5c0267361da8963a37d394dfc3ce' })
]);
const files = new Set(PUBLIC_DOSSIER_ART_V188.map(row => row.path));

export function publicStoryDossierArtPathAdmissionV188(path, { directory = false } = {}) {
  if (typeof path !== 'string' || path.startsWith('/') || path.includes('\\')
    || path.split('/').some(part => !part || part === '.' || part === '..')) return false;
  if (path === 'assets/story' || path === root) return directory;
  if (!path.startsWith(root + '/')) return null;
  return !directory && files.has(path);
}

export async function verifyPublicStoryDossierArtV188(projectRoot) {
  const stat = await lstat(join(projectRoot, root));
  assert.equal(stat.isSymbolicLink(), false);
  assert.equal(stat.isDirectory(), true);
  assert.deepEqual((await readdir(join(projectRoot, root))).sort(),
    PUBLIC_DOSSIER_ART_V188.map(row => row.path.split('/').at(-1)).sort());
  for (const asset of PUBLIC_DOSSIER_ART_V188) {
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
  return { illustrations: 3, approved1to1: 0 };
}
