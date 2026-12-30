import { buildAlienEarthDlc } from './build-alien-earth-dlc.mjs';
import { copyRiverOfPainRuntime } from './river-of-pain-distribution.mjs';
import { buildCovenantDlcV011 } from './build-covenant-v011.mjs';
import { buildAlienIsolationDlc } from './build-alien-isolation-dlc.mjs';
import { verifyAvpBundle } from './build-dlc-avp-2004.mjs';
import { verifyFiorinaSpriteAdmissionsV115 } from './public-fiorina-sprite-admissions-v115.mjs';
import { copyHorsDesOmbresRuntimeV010 } from './hors-des-ombres-admission-v010.mjs';
import { verifyXenoVisualAdmissionsV205 } from './public-xeno-visual-admissions-v205.mjs';
import { buildAliens1986Dlc } from './build-aliens1986-dlc.mjs';
import { verifyXenoPriorityAdmissionsV204 } from './public-xeno-priority-admissions-v204.mjs';
import { verifyXenoPriorityAdmissionsV203 } from './public-xeno-priority-admissions-v203.mjs';
import { verifyXenoPriorityAdmissionsV202 } from './public-xeno-priority-admissions-v202.mjs';
import { verifyXenoPriorityAdmissionsV201 } from './public-xeno-priority-admissions-v201.mjs';
import { verifyXenoSuperAdmissionsV200 } from './public-xeno-super-admissions-v200.mjs';
import { verifyXenoActionAdmissionsV199 } from './public-xeno-action-admissions-v199.mjs';
import { verifyXenoPriorityStageAdmissionsV198 } from './public-xeno-priority-stage-admissions-v198.mjs';
import { verifyXenoSpriteAdmissionsV197 } from './public-xeno-sprite-admissions-v197.mjs';
import { verifyXenoReferencedStageAdmissionsV196 } from './public-xeno-referenced-stage-admissions-v196.mjs';
import { verifyXenoIconicStageAdmissionsV194 } from './public-xeno-iconic-stage-admissions-v194.mjs';
import { verifyXenoOriginalArenaAdmissionsV193 } from './public-xeno-original-arena-admissions-v193.mjs';
import { verifyXenoFranchiseStageAdmissionsV192 } from './public-xeno-franchise-stage-admissions-v192.mjs';
import { verifyArbiterImageAdmissionsV190 } from './public-xeno-arbiter-admissions-v190.mjs';
import { verifyXenoSpriteAdmissionsV191 } from './public-xeno-sprite-admissions-v191.mjs';
import { verifyXenoSpriteAdmissionsV189 } from './public-xeno-sprite-admissions-v189.mjs';
import { verifyXenoSpriteAdmissionsV188 } from './public-xeno-sprite-admissions-v188.mjs';
import { verifyPublicAdmissionsV163 } from './public-release-admissions-v163.mjs';
import { access, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { RELEASE, validateContent } from '../src/content.js';
import { createBuildAssetFilter, EXCLUDED_BUILD_ASSET_PATHS } from './build-asset-filter.mjs';
import { copyMerDesChagrinsRuntime20261125 } from './mer-des-chagrins-admission-20261125.mjs';
import { MER_CATALOG_20261206 } from './mer-des-chagrins-catalog-20261206.mjs';
import { copyExpeditionVoicePublicFiles20261206 } from './public-expedition-voice-20261206.mjs';
import { copyExpeditionEnglishPublicFiles20261206 } from './public-expedition-english-20261206.mjs';
import { copySiteIcon20261206 } from './public-site-icon-20261206.mjs';
import { copyAlienBlackoutPublicFiles20261206 } from './public-alien-blackout-admissions-20261206.mjs';
import { resolveSafeBuildOutput } from './build-output-guard.mjs';
import { writeAudioManifestV77 } from './audio-scan-v77.mjs';
import { verifyPublicAdmissionsV119 } from './public-release-admissions-v119.mjs';
import { verifyPublicAdmissionsV120 } from './public-release-admissions-v120.mjs';
import { verifyPublicAdmissionsV121 } from './public-release-admissions-v121.mjs';
import { verifyPublicAdmissionsV122 } from './public-release-admissions-v122.mjs';
import { verifyPublicAdmissionsV123 } from './public-release-admissions-v123.mjs';

const root = process.cwd();
await verifyFiorinaSpriteAdmissionsV115(root);
await verifyAvpBundle(root);
await verifyPublicAdmissionsV163(root);
await verifyXenoSpriteAdmissionsV188(root);
await verifyXenoSpriteAdmissionsV189(root);
await verifyArbiterImageAdmissionsV190(root);
await verifyXenoSpriteAdmissionsV191(root);
await verifyXenoSpriteAdmissionsV197(root);
await verifyXenoActionAdmissionsV199(root);
await verifyXenoSuperAdmissionsV200(root);
await verifyXenoPriorityAdmissionsV201(root);
await verifyXenoPriorityAdmissionsV202(root);
await verifyXenoPriorityAdmissionsV203(root);
await verifyXenoPriorityAdmissionsV204(root);
await verifyXenoVisualAdmissionsV205(root);
await verifyXenoFranchiseStageAdmissionsV192(root);
await verifyXenoOriginalArenaAdmissionsV193(root);
await verifyXenoIconicStageAdmissionsV194(root);
await verifyXenoReferencedStageAdmissionsV196(root);
await verifyXenoPriorityStageAdmissionsV198(root);
await verifyPublicAdmissionsV119(root);
await verifyPublicAdmissionsV120(root);
await verifyPublicAdmissionsV121(root);
await verifyPublicAdmissionsV122(root);
await verifyPublicAdmissionsV123(root);
await writeAudioManifestV77(root);
const assetFilter = createBuildAssetFilter(root);
const output = resolveSafeBuildOutput(root, process.env.ATF_BUILD_OUTPUT || 'dist');
const validation = validateContent();
if (!validation.ok) throw new Error(`Content contract failed: ${validation.failures.join(', ')}`);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const path of ['index.html', 'game-launcher.css', 'styles.css', 'styles-v50.css', 'sprite-gallery.css', 'hub-level.css', 'runtime-level.css', 'title-screen-v61.css', 'title-scene-v79.css', 'hub-stations-v61.css', 'catalog-v62.css', 'mission-insertion-v62.css', 'alien-survival-v70.css', 'bioforge-v80.css', 'player-onboarding-v84.css', 'crew-v85.css', 'placeables-v86.css', 'xeno-trials-v96.css', 'manifest.webmanifest', 'sw.js', 'LICENSE_NOTICE.md']) {
  await cp(join(root, path), join(output, path));
}
// Authoring documentation and browser fixtures are repository tooling only.
for (const directory of ['src', 'assets']) {
  await cp(join(root, directory), join(output, directory), { recursive: true, filter: assetFilter });
}
await buildAliens1986Dlc(root, output);
await buildCovenantDlcV011(root, output);
await buildAlienIsolationDlc(root, output);
// The standalone chronicle has one HTML entry and seven exact runtime sources.
// Its historical archives and QA remain source-only, outside the public build.
await copyHorsDesOmbresRuntimeV010(root, output);
// The DLC is an independently saved campaign; only its reviewed runtime ships.
await copyMerDesChagrinsRuntime20261125(root, output, { catalog: MER_CATALOG_20261206 });
// Owner decision 2026-12-06 (RM-7): Blackout's reviewed playable page and its return frame (exact pins).
await copyAlienBlackoutPublicFiles20261206(root, output);
// Owner decisions 2026-12-06 (RM-5-b-2, RM-7-b, RM-7-c): the expedition voice frame and Blackout in English (exact pins).
await copyExpeditionVoicePublicFiles20261206(root, output);
// Owner decision 2026-12-06 (RM-5-b-3): the expeditions' English copies (exact pins, dlc/expedition-english/).
await copyExpeditionEnglishPublicFiles20261206(root, output);
// Owner decision 2026-12-06 (RM-5-b-4): /favicon.ico, derived from the game icon (Covenant opened directly has none).
await copySiteIcon20261206(root, output);
await cp(join(root, 'user-reference-library-v100.css'), join(output, 'user-reference-library-v100.css'));
await cp(join(root, 'specimen-bench-v106.css'), join(output, 'specimen-bench-v106.css'));
await cp(join(root, 'command-v110.css'), join(output, 'command-v110.css'));
await cp(join(root, 'campaign-convoy-history-v162.css'), join(output, 'campaign-convoy-history-v162.css'));
await cp(join(root, 'campaign-lethe-continuity-v163.css'), join(output, 'campaign-lethe-continuity-v163.css'));
await cp(join(root, 'xeno-arbiter-v190.css'), join(output, 'xeno-arbiter-v190.css'));
await cp(join(root, 'echo9-v110.css'), join(output, 'echo9-v110.css'));
await cp(join(root, 'player-appearance-v126.css'), join(output, 'player-appearance-v126.css'));
await cp(join(root, 'xeno-trials-fullscreen-v119.css'), join(output, 'xeno-trials-fullscreen-v119.css'));
// Owner decision 2026-12-06 (XT-250-a): the standalone Xeno Trials page ships with the main build too;
// scripts/build-xeno-trials-v207.mjs then packages it alone in dist-xeno-trials/.
for (const path of ['xeno-trials.html', 'xeno-trials-standalone.css']) {
  await cp(join(root, path), join(output, path));
}
// QA masters, production intermediates and superseded duplicate atlases remain local, never deployed.
await rm(join(output, 'assets', 'openai', 'sprites', 'raw'), { recursive: true, force: true });
await rm(join(output, 'assets', 'openai', 'sprites', 'normalized', 'equipment'), { recursive: true, force: true });
await rm(join(output, 'assets', 'openai', 'sprites', 'frames', 'v64'), { recursive: true, force: true });
await rm(join(output, 'assets', 'openai', 'sprites', 'reference-masters', 'v64'), { recursive: true, force: true });
await rm(join(output, 'assets', 'openai', 'sprites', 'previews', 'v64'), { recursive: true, force: true });
await rm(join(output, 'assets', 'openai', 'sprites', 'metadata', 'v64'), { recursive: true, force: true });
const assertBuildExclusion = async (...segments) => {
  const excludedPath = join(output, ...segments);
  try {
    await access(excludedPath);
  } catch (error) {
    if (error?.code === 'ENOENT') return;
    throw error;
  }
  throw new Error(`Excluded build artifact is still present: ${excludedPath}`);
};
for (const excludedPath of EXCLUDED_BUILD_ASSET_PATHS) {
  await assertBuildExclusion(...excludedPath.split('/'));
}
await copyRiverOfPainRuntime(root, output);
await buildAlienEarthDlc(root, output);
const index = await readFile(join(output, 'index.html'), 'utf8');
if (!index.includes('/src/app.js') || !index.includes('game-canvas') || !index.includes('hub-canvas') || !index.includes('bioforge-canvas-v80')) throw new Error('Built shell is incomplete.');
await writeFile(join(output, 'build-info.json'), JSON.stringify({
  name: RELEASE.name, version: RELEASE.version, sourceVersion: RELEASE.sourceVersion,
  builtAt: new Date().toISOString(), content: validation.counts, artProvider: 'OpenAI ImageGen and reviewed user-provided originals',
  driveImportV123: await verifyPublicAdmissionsV123(output, { strict: true })
}, null, 2));
await verifyPublicAdmissionsV119(output, { strict: true });
await verifyPublicAdmissionsV120(output, { strict: true });
await verifyPublicAdmissionsV121(output, { strict: true });
await verifyPublicAdmissionsV122(output, { strict: true });
await verifyFiorinaSpriteAdmissionsV115(output);
console.log(`Built ${RELEASE.name} ${RELEASE.version} with ${Object.values(validation.counts).reduce((a, b) => a + b, 0)} catalog entries.`);

await verifyXenoSpriteAdmissionsV188(output);

await verifyXenoSpriteAdmissionsV189(output);

await verifyArbiterImageAdmissionsV190(output);
await verifyXenoSpriteAdmissionsV191(output);
await verifyXenoSpriteAdmissionsV197(output);
await verifyXenoActionAdmissionsV199(output);
await verifyXenoSuperAdmissionsV200(output);
await verifyXenoPriorityAdmissionsV201(output);
await verifyXenoPriorityAdmissionsV202(output);
await verifyXenoPriorityAdmissionsV203(output);
await verifyXenoPriorityAdmissionsV204(output);
await verifyXenoVisualAdmissionsV205(output);
await verifyXenoFranchiseStageAdmissionsV192(output);
await verifyXenoOriginalArenaAdmissionsV193(output);
await verifyXenoIconicStageAdmissionsV194(output);
await verifyXenoReferencedStageAdmissionsV196(output);
await verifyXenoPriorityStageAdmissionsV198(output);
