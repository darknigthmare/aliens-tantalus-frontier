import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, cp, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { HUB_DECOR_PUBLIC_PINS_V195, HUB_DECOR_SOURCE_PATHS_V195, HUB_DECOR_RUNTIME_PATHS_V195, HUB_DECOR_RETAINED_VEHICLE_PINS_V195,
  publicHubDecorPathAdmissionV195, verifyPublicHubDecorV195 } from './public-hub-decor-admissions-v195.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const assetRoot = 'assets/openai/hub/fidelity-v195';

test('V195 scenery admission closes its asset folder and source records in every build', () => {
  for (const { path } of HUB_DECOR_PUBLIC_PINS_V195) {
    assert.equal(publicHubDecorPathAdmissionV195(path), true, path);
    assert.equal(publicHubDecorPathAdmissionV195(path, { built: true }), true, path);
    assert.equal(publicHubDecorPathAdmissionV195(path, { directory: true }), false, path);
  }
  for (const path of HUB_DECOR_SOURCE_PATHS_V195) {
    assert.equal(publicHubDecorPathAdmissionV195(path), true, path);
    assert.equal(publicHubDecorPathAdmissionV195(path, { built: true }), false, path);
  }
  for (const { path } of HUB_DECOR_RETAINED_VEHICLE_PINS_V195) {
    assert.equal(publicHubDecorPathAdmissionV195(path), true);
    assert.equal(publicHubDecorPathAdmissionV195(path, { built: true }), true);
    assert.equal(publicHubDecorPathAdmissionV195(path, { directory: true }), false);
  }
  for (const path of [`${assetRoot}/candidate.png`, `${assetRoot}/floor-kit.webp`,
    `${assetRoot}/floor-kit.png/extra.png`, `${assetRoot}-private/floor-kit.png`,
    `${assetRoot}/../candidate.png`, `${assetRoot}\\candidate.png`,
    'docs/development/tantalus-fidelity-v195/extra.json'])
    assert.equal(publicHubDecorPathAdmissionV195(path), false, path);
  assert.equal(publicHubDecorPathAdmissionV195('docs/development/tantalus-fidelity-v195', { directory: true }), true);
  assert.equal(publicHubDecorPathAdmissionV195('docs/development/tantalus-fidelity-v195', { directory: true, built: true }), false);
});

test('admitted scenery bytes are genuine RGBA originals and a changed byte fails closed', async () => {
  const result = await verifyPublicHubDecorV195(project, { strict: true });
  assert.equal(result.sceneryPngs, HUB_DECOR_PUBLIC_PINS_V195.length);
  assert.equal(result.approved1to1, 0);
  const fixture = await mkdtemp(join(tmpdir(), 'atf-decor-admission-'));
  try {
    await mkdir(join(fixture, 'assets/openai/hub'), { recursive: true });
    await cp(join(project, assetRoot), join(fixture, assetRoot), { recursive: true });
    await mkdir(join(fixture, 'src'));
    for (const path of HUB_DECOR_RUNTIME_PATHS_V195) await cp(join(project, path), join(fixture, path));
    await mkdir(join(fixture, 'assets/openai/hub/fidelity-v194'));
    for (const name of ['torrens-walls.png', 'sevastopol-services.png']) await cp(join(project, 'assets/openai/hub/fidelity-v194', name), join(fixture, 'assets/openai/hub/fidelity-v194', name));
    for (const { path } of HUB_DECOR_RETAINED_VEHICLE_PINS_V195) {
      await mkdir(dirname(join(fixture, path)), { recursive: true }); await cp(join(project, path), join(fixture, path));
    }
    await verifyPublicHubDecorV195(fixture, { strict: true });
    const path = join(fixture, HUB_DECOR_PUBLIC_PINS_V195[0].path);
    const original = await readFile(path), changed = Buffer.from(original);
    changed[changed.length - 20] ^= 1;
    await writeFile(path, changed);
    await assert.rejects(verifyPublicHubDecorV195(fixture), /Changed scenery pixels/);
    await writeFile(path, original);
    await writeFile(join(fixture, assetRoot, 'candidate.png'), original);
    await assert.rejects(verifyPublicHubDecorV195(fixture, { strict: true }), /Unreviewed scenery entry/);
    await rm(join(fixture, assetRoot, 'candidate.png'));
    await rm(path);
    await symlink(join(project, HUB_DECOR_PUBLIC_PINS_V195[0].path), path);
    await assert.rejects(verifyPublicHubDecorV195(fixture), /Linked scenery input/);
  } finally { await rm(fixture, { recursive: true, force: true }); }
});
