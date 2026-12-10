import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, cp, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { HUB_DECOR_PUBLIC_PINS_V194, HUB_DECOR_SOURCE_PATHS_V194, HUB_DECOR_RUNTIME_PATHS_V194,
  publicHubDecorPathAdmissionV194, verifyPublicHubDecorV194 } from './public-hub-decor-admissions-v194.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const assetRoot = 'assets/openai/hub/fidelity-v194';

test('Tantalus scenery admission closes its asset folder and source records in every build', () => {
  for (const { path } of HUB_DECOR_PUBLIC_PINS_V194) {
    assert.equal(publicHubDecorPathAdmissionV194(path), true, path);
    assert.equal(publicHubDecorPathAdmissionV194(path, { built: true }), true, path);
    assert.equal(publicHubDecorPathAdmissionV194(path, { directory: true }), false, path);
  }
  for (const path of HUB_DECOR_SOURCE_PATHS_V194) {
    assert.equal(publicHubDecorPathAdmissionV194(path), true, path);
    assert.equal(publicHubDecorPathAdmissionV194(path, { built: true }), false, path);
  }
  for (const path of [`${assetRoot}/candidate.png`, `${assetRoot}/floor-kit.webp`,
    `${assetRoot}/floor-kit.png/extra.png`, `${assetRoot}-private/floor-kit.png`,
    `${assetRoot}/../candidate.png`, `${assetRoot}\\candidate.png`,
    'docs/development/tantalus-fidelity-v194/extra.json'])
    assert.equal(publicHubDecorPathAdmissionV194(path), false, path);
  assert.equal(publicHubDecorPathAdmissionV194('docs/development/tantalus-fidelity-v194', { directory: true }), true);
  assert.equal(publicHubDecorPathAdmissionV194('docs/development/tantalus-fidelity-v194', { directory: true, built: true }), false);
});

test('admitted scenery bytes are genuine RGBA originals and a changed byte fails closed', async () => {
  const result = await verifyPublicHubDecorV194(project, { strict: true });
  assert.equal(result.sceneryPngs, HUB_DECOR_PUBLIC_PINS_V194.length);
  assert.equal(result.approved1to1, 0);
  const fixture = await mkdtemp(join(tmpdir(), 'atf-decor-admission-'));
  try {
    await mkdir(join(fixture, 'assets/openai/hub'), { recursive: true });
    await cp(join(project, assetRoot), join(fixture, assetRoot), { recursive: true });
    await mkdir(join(fixture, 'src'));
    for (const path of HUB_DECOR_RUNTIME_PATHS_V194) await cp(join(project, path), join(fixture, path));
    await verifyPublicHubDecorV194(fixture, { strict: true });
    const path = join(fixture, HUB_DECOR_PUBLIC_PINS_V194[0].path);
    const original = await readFile(path), changed = Buffer.from(original);
    changed[changed.length - 20] ^= 1;
    await writeFile(path, changed);
    await assert.rejects(verifyPublicHubDecorV194(fixture), /Changed scenery pixels/);
    await writeFile(path, original);
    await writeFile(join(fixture, assetRoot, 'candidate.png'), original);
    await assert.rejects(verifyPublicHubDecorV194(fixture, { strict: true }), /Unreviewed scenery entry/);
    await rm(join(fixture, assetRoot, 'candidate.png'));
    await rm(path);
    await symlink(join(project, HUB_DECOR_PUBLIC_PINS_V194[0].path), path);
    await assert.rejects(verifyPublicHubDecorV194(fixture), /Linked scenery input/);
  } finally { await rm(fixture, { recursive: true, force: true }); }
});
