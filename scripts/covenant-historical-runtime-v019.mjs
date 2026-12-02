import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/** Historical production audits retain their original manifest and counts.
 * Before using that snapshot, prove that every historical binding and cycle
 * remains byte-for-byte identical inside the current cumulative manifest.
 * Current V019 behavior is checked separately by the runtime/integration QA.
 */
export async function preservedCovenantRuntimeV017(root) {
  const bytes = await readFile(join(root, 'docs/covenant/history/RUNTIME_V017.json'));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    'f43305542a68190d5f44b53305612e58664ddc556ee89e264735e5af9ec1046d');
  const historical = JSON.parse(bytes.toString('utf8'));
  const current = JSON.parse(await readFile(join(root, 'dlc/covenant/sprites-v011.json'), 'utf8'));
  for (const field of ['assets', 'cycles']) {
    const byId = new Map(current[field].map(row => [row.id, row]));
    for (const row of historical[field]) assert.deepEqual(byId.get(row.id), row,
      'Historical Covenant ' + field + ' changed: ' + row.id);
  }
  return { bytes, manifest: historical, current };
}

// V018's frozen receipt describes the pre-promotion renderer and bundle.
// Only these intentionally superseded files use their immutable snapshots;
// gameplay, source manifests, original PNGs and all other pins are still read
// directly from the current checkout by the historical audit.
export async function readCovenantHistoricalFileV018(root, path) {
  const snapshots = new Map([
    ['modules/covenant/dlc/covenant/sprite-art-v011.js', 'sprite-art-v017.js.txt'],
    ['modules/covenant/dlc/covenant/sprite-registry-v011.js', 'sprite-registry-v017.js.txt'],
    ['dlc/covenant/index.html', 'covenant-v017.html'],
    ['dlc/covenant/sprites-v011.json', 'RUNTIME_V017.json']
  ]);
  return readFile(join(root, snapshots.has(path) ? 'docs/covenant/history/' + snapshots.get(path) : path));
}
