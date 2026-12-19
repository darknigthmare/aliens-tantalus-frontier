import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, cp, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { HUB_DECOR_PUBLIC_PINS_V196, HUB_DECOR_SOURCE_PATHS_V196, HUB_DECOR_RUNTIME_PATHS_V196, HUB_DECOR_RETAINED_PINS_V196,
  publicHubDecorPathAdmissionV196, verifyPublicHubDecorV196 } from './public-hub-decor-admissions-v196.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const assetRoot = 'assets/openai/hub/fidelity-v196';

test('V196 scenery admission closes its asset folder and source records in every build', () => {
  for (const { path } of HUB_DECOR_PUBLIC_PINS_V196) {
    assert.equal(publicHubDecorPathAdmissionV196(path), true, path);
    assert.equal(publicHubDecorPathAdmissionV196(path, { built: true }), true, path);
    assert.equal(publicHubDecorPathAdmissionV196(path, { directory: true }), false, path);
  }
  for (const path of HUB_DECOR_SOURCE_PATHS_V196) {
    assert.equal(publicHubDecorPathAdmissionV196(path), true, path);
    assert.equal(publicHubDecorPathAdmissionV196(path, { built: true }), false, path);
  }
  for (const path of [`${assetRoot}/candidate.png`, `${assetRoot}/floor-kit.webp`,
    `${assetRoot}/floor-kit.png/extra.png`, `${assetRoot}-private/floor-kit.png`,
    `${assetRoot}/../candidate.png`, `${assetRoot}\\candidate.png`,
    'docs/development/tantalus-fidelity-v196/extra.json'])
    assert.equal(publicHubDecorPathAdmissionV196(path), false, path);
  assert.equal(publicHubDecorPathAdmissionV196('docs/development/tantalus-fidelity-v196', { directory: true }), true);
  assert.equal(publicHubDecorPathAdmissionV196('docs/development/tantalus-fidelity-v196', { directory: true, built: true }), false);
});

test('admitted scenery bytes are genuine RGBA originals and a changed byte fails closed', async () => {
  const result = await verifyPublicHubDecorV196(project, { strict: true });
  assert.equal(result.newSceneryPngs, HUB_DECOR_PUBLIC_PINS_V196.length);
  assert.equal(result.approvedFranchise1to1, 0);
  const fixture = await mkdtemp(join(tmpdir(), 'atf-decor-admission-'));
  try {
    await mkdir(join(fixture, 'assets/openai/hub'), { recursive: true });
    await cp(join(project, assetRoot), join(fixture, assetRoot), { recursive: true });
    await mkdir(join(fixture, 'src'));
    for (const path of HUB_DECOR_RUNTIME_PATHS_V196) await cp(join(project, path), join(fixture, path));
    for (const { path } of HUB_DECOR_RETAINED_PINS_V196) {
      await mkdir(dirname(join(fixture, path)), { recursive: true }); await cp(join(project, path), join(fixture, path));
    }
    await verifyPublicHubDecorV196(fixture, { strict: true });
    const path = join(fixture, HUB_DECOR_PUBLIC_PINS_V196[0].path);
    const original = await readFile(path), changed = Buffer.from(original);
    changed[changed.length - 20] ^= 1;
    await writeFile(path, changed);
    await assert.rejects(verifyPublicHubDecorV196(fixture), /Changed scenery pixels/);
    await writeFile(path, original);
    await writeFile(join(fixture, assetRoot, 'candidate.png'), original);
    await assert.rejects(verifyPublicHubDecorV196(fixture, { strict: true }), /Unreviewed V196 entry/);
    await rm(join(fixture, assetRoot, 'candidate.png'));
    await rm(path);
    await symlink(join(project, HUB_DECOR_PUBLIC_PINS_V196[0].path), path);
    await assert.rejects(verifyPublicHubDecorV196(fixture), /Linked scenery input/);
  } finally { await rm(fixture, { recursive: true, force: true }); }
});
