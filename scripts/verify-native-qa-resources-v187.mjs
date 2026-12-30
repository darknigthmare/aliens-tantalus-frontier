import { reviewedLauncherSourceBytes20261230 } from './audit-launcher-source-fixtures-20261230.mjs';
import { TANTALUS_PRIORITIES_LEAD_CONTINUATION_V188, TANTALUS_PRIORITIES_XENO_TRIALS_JOIN_V188 } from './audit-tantalus-priorities-v188.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import {
  NATIVE_QA_RESOURCES_BASELINE_V187, NATIVE_QA_RESOURCES_SUCCESSORS_V187,
  NATIVE_QA_RESOURCES_SOURCE_ONLY_PATHS_V187, NATIVE_QA_DEPENDENCY_GUARD_SUCCESSOR_V187,
  NATIVE_QA_PRESERVED_SHA256_V187, reviewedNativeQaResourcesDigestV187,
  reviewedNativeQaDependencyGuardDigestV187, verifyNativeQaDependencyBodyV187,
  verifyNativeQaResourcesV187, OBSCURA_SOURCE_SHA256_20261115,
  OBSCURA_SOURCE_ONLY_PATHS_20261115, OBSCURA_VERIFIER_SUCCESSOR_20261115,
  reviewedObscuraDigest20261115, verifyObscuraSources20261115, reviewedRiverOfPainDigest20261125
} from './audit-native-qa-resources-v187.mjs';
import { verifyI18nMaintenanceV186 } from './audit-i18n-maintenance-v186.mjs';
import { verifyI18nV185 } from './audit-i18n-v185.mjs';
import { verifyAudioSlotsV184 } from './audit-audio-slots-v184.mjs';
import { verifyOriginalNamesV183 } from './audit-original-names-v183.mjs';
import { verifyQaBranchV181, QA_BRANCH_CONSTANTS_V181 } from './audit-pr-integration-v182.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { collectReleaseTestsV143 } from './test-release-v143.mjs';
import { AVP_HOST_SUCCESSORS_20261125, reviewedAvpHostDigest20261125 } from './audit-dlc-avp-2004-20261125.mjs';

const readRaw = path => readFileSync(new URL('../' + path, import.meta.url));
const read = path => reviewedLauncherSourceBytes20261230(path, readRaw(path));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

// An exact reversible workflow successor; no historical V187 receipt changes.
const RELOAD_WORKFLOW_PASS5 = Object.freeze({"previousSha256": "3db6cc53887a07224afacb2a0e15df9889d4bd09319d2cf3b2ff91767463e518", "currentSha256": "932b9dec917a1cf6135bf9ea643a808e9f05cc12469957fe2ffd3b372698d871", "previousBlock": "            weapons-title)\n              python scripts/qa-reload-branches-v163.py --base \"$ATF_BASE_URL\" --stage after --output \"$RUNNER_TEMP/atf-gameplay-v163/reloads\" 2>&1 | tee \"$RUNNER_TEMP/atf-gameplay-v163/reloads.log\" || { status=1; annotate_failure scripts/qa-reload-branches-v163.py \"$RUNNER_TEMP/atf-gameplay-v163/reloads/report.json\"; }\n              python scripts/qa-title-compositions-v163.py --base \"$ATF_BASE_URL\" --stage after --output \"$RUNNER_TEMP/atf-gameplay-v163/title\" 2>&1 | tee \"$RUNNER_TEMP/atf-gameplay-v163/title.log\" || { status=1; annotate_failure scripts/qa-title-compositions-v163.py \"$RUNNER_TEMP/atf-gameplay-v163/title/report.json\"; }\n              ;;\n", "currentBlock": "            weapons-title)\n              ( python -B scripts/qa-reload-branches-v163.py --base \"$ATF_BASE_URL\" --stage after --feeds box tank tube single --output \"$RUNNER_TEMP/atf-gameplay-v163/reloads-a\" 2>&1 | tee \"$RUNNER_TEMP/atf-gameplay-v163/reloads-a.log\" ) &\n              reloads_a_pid=$!\n              ( python -B scripts/qa-reload-branches-v163.py --base \"$ATF_BASE_URL\" --stage after --feeds drum cell cylinder belt --output \"$RUNNER_TEMP/atf-gameplay-v163/reloads-b\" 2>&1 | tee \"$RUNNER_TEMP/atf-gameplay-v163/reloads-b.log\" ) &\n              reloads_b_pid=$!\n              wait \"$reloads_a_pid\" || { status=1; annotate_failure scripts/qa-reload-branches-v163.py \"$RUNNER_TEMP/atf-gameplay-v163/reloads-a/report.json\"; }\n              wait \"$reloads_b_pid\" || { status=1; annotate_failure scripts/qa-reload-branches-v163.py \"$RUNNER_TEMP/atf-gameplay-v163/reloads-b/report.json\"; }\n              python -B scripts/verify-reload-ci-coverage-pass5.py --reports \"$RUNNER_TEMP/atf-gameplay-v163/reloads-a/report.json\" \"$RUNNER_TEMP/atf-gameplay-v163/reloads-b/report.json\" --source \"$source_head\" --output \"$RUNNER_TEMP/atf-gameplay-v163/reload-coverage.json\" 2>&1 | tee \"$RUNNER_TEMP/atf-gameplay-v163/reload-coverage.log\" || { status=1; annotate_failure scripts/verify-reload-ci-coverage-pass5.py \"$RUNNER_TEMP/atf-gameplay-v163/reload-coverage.json\"; }\n              python scripts/qa-title-compositions-v163.py --base \"$ATF_BASE_URL\" --stage after --output \"$RUNNER_TEMP/atf-gameplay-v163/title\" 2>&1 | tee \"$RUNNER_TEMP/atf-gameplay-v163/title.log\" || { status=1; annotate_failure scripts/qa-title-compositions-v163.py \"$RUNNER_TEMP/atf-gameplay-v163/title/report.json\"; }\n              ;;\n"});
function workflowBeforeParallelReloadsPass5(source) {
  const digest = sha(source);
  if (digest === RELOAD_WORKFLOW_PASS5.previousSha256) return source;
  assert.equal(digest, RELOAD_WORKFLOW_PASS5.currentSha256, 'Unreviewed parallel reload workflow bytes');
  assert.equal(source.split(RELOAD_WORKFLOW_PASS5.currentBlock).length - 1, 1);
  const previous = source.replace(RELOAD_WORKFLOW_PASS5.currentBlock, RELOAD_WORKFLOW_PASS5.previousBlock);
  assert.equal(sha(previous), RELOAD_WORKFLOW_PASS5.previousSha256);
  return previous;
}

test('parallel reload workflow has an exact idempotent inverse and rejects changed branches', () => {
  const current = read('.github/workflows/non-forge-regression-v163.yml').toString();
  const prior = workflowBeforeParallelReloadsPass5(current);
  assert.equal(sha(prior), RELOAD_WORKFLOW_PASS5.previousSha256);
  assert.equal(workflowBeforeParallelReloadsPass5(prior), prior);
  for (const altered of [current + '\n# unreviewed', current.replace('box tank tube single', 'box tank tube'),
    current.replace('timeout-minutes: 55', 'timeout-minutes: 56'),
    current.replace('wait "$reloads_b_pid"', ': "$reloads_b_pid"')])
    assert.throws(() => workflowBeforeParallelReloadsPass5(altered), /Unreviewed parallel reload workflow bytes/);
});

test('V187 verifies its exact QA sources, preserved scenario engine and historical V163 bytes', () => {
  assert.equal(NATIVE_QA_RESOURCES_BASELINE_V187, '8219837892fc8c5ede58f2c500a934192fea1ae0');
  assert.deepEqual(verifyNativeQaResourcesV187(read), { successors: 8, preserved: 7 });
  assert.deepEqual(verifyI18nMaintenanceV186(read), { successors: 5 });
  assert.deepEqual(verifyI18nV185(read), { successors: 9 });
  assert.deepEqual(verifyAudioSlotsV184(read), { successors: 6 });
  assert.deepEqual(verifyOriginalNamesV183(read), { successors: 12 });
  const current = JSON.parse(read('docs/forge/xeno-trials/progress-v163.json'));
  assert.equal(verifyQaBranchV181(current, read).workbookChanged, false);
});

test('V187 rejects mutated QA sources, changed historical bytes and unreviewed predecessor endpoints', () => {
  for (const [path, receipt] of Object.entries(NATIVE_QA_RESOURCES_SUCCESSORS_V187)) {
    assert.throws(() => verifyNativeQaResourcesV187(candidate => candidate === path
      ? Buffer.concat([read(candidate), Buffer.from('\n# unreviewed')]) : read(candidate)), /Unreviewed V187 source bytes/);
    assert.throws(() => reviewedNativeQaResourcesDigestV187(path, '0'.repeat(64)), /Broken V186-to-V187 source chain/);
    assert.throws(() => reviewedNativeQaResourcesDigestV187(path, receipt.currentSha256), /Broken V186-to-V187 source chain/);
  }
  for (const path of Object.keys(NATIVE_QA_PRESERVED_SHA256_V187)) {
    assert.throws(() => verifyNativeQaResourcesV187(candidate => candidate === path
      ? Buffer.concat([read(candidate), Buffer.from('\n# unreviewed')]) : read(candidate)), /V187 must preserve these source bytes/);
  }
});

test('V187 continues the exact V180 dependency guard instead of removing its immutable witness', () => {
  const old = QA_BRANCH_CONSTANTS_V181.V180_BASELINE_WITNESS.dependencyGuardSha256;
  assert.equal(old, '9af73552e83c35e292762e1d3ad2c00f491290d76c8669856b5937d903ce470a');
  assert.equal(NATIVE_QA_DEPENDENCY_GUARD_SUCCESSOR_V187.previousSha256, old);
  const guard = [...read('scripts/qa-npc-annex-service-routes-v163.py').toString()
    .matchAll(/^NATIVE_ASHA_DEPENDENCY_V163 = '''[\s\S]*?'''/gm)];
  assert.equal(guard.length, 1);
  assert.equal(reviewedNativeQaDependencyGuardDigestV187(old), sha(guard[0][0]));
  verifyNativeQaDependencyBodyV187(guard[0][0]);
  assert.throws(() => verifyNativeQaDependencyBodyV187(guard[0][0].replace('simSeconds<0', 'simSeconds<-1')),
    /Native prerequisite physical guard body changed/);
  for (const forged of ['0'.repeat(64), sha(guard[0][0]), sha(guard[0][0] + '\n// arbitrary')]) {
    assert.throws(() => reviewedNativeQaDependencyGuardDigestV187(forged), /Incorrect V180 prerequisite guard predecessor/);
  }
  assert.ok(Object.isFrozen(NATIVE_QA_DEPENDENCY_GUARD_SUCCESSOR_V187));
});

test('V187 resource selection and 55 minute job survive the exact V190 complete-history checkout addition', () => {
  const path = '.github/workflows/non-forge-regression-v163.yml';
  const workflow = workflowBeforeParallelReloadsPass5(read(path).toString());
  const option = ' --dependency-resource-profile ci-slow4';
  assert.equal(workflow.split(option).length - 1, 1);
  const sourceHistoryOption = '          fetch-depth: 0\n';
  assert.equal(workflow.split(sourceHistoryOption).length - 1, 1, 'V190 admits exactly one complete-history checkout option.');
  const historicalWorkflow = workflow.replace(sourceHistoryOption, '');
  assert.equal(sha(historicalWorkflow.replace(option, '')), NATIVE_QA_RESOURCES_SUCCESSORS_V187[path].previousSha256,
    'The V187 historical receipt still covers precisely one CLI selection; V190 separately admits only the complete-history checkout option.');
  assert.match(workflow.match(/crew-lifts\)[\s\S]*?;;/)[0], /--dependency-resource-profile ci-slow4/);
  assert.match(workflow, /^    timeout-minutes: 55$/m);
});

test('V187 audit and documentation stay source-only and the new audit test enters the release runner', () => {
  for (const path of NATIVE_QA_RESOURCES_SOURCE_ONLY_PATHS_V187) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
    read(path);
  }
  for (const path of ['scripts/audit-native-qa-unreviewed-v187.mjs',
    'docs/development/NATIVE_QA_UNREVIEWED_V187.md']) assert.equal(isPublicDistributionPathV86(path), false);
  const files = collectReleaseTestsV143(JSON.parse(readRaw('package.json')).scripts);
  assert.equal(files.filter(path => path === 'scripts/verify-native-qa-resources-v187.mjs').length, 1);
  const relay = read('scripts/audit-native-qa-resources-v187.mjs').toString();
  assert.match(relay, /from '\.\/audit-xeno-trials-completion-v186\.mjs'/);
  assert.match(relay, /from '\.\/audit-tantalus-priorities-v188\.mjs'/);
  assert.match(read('scripts/audit-xeno-trials-completion-v186.mjs').toString(), /from '\.\/audit-xeno-stage-operations-v188\.mjs'/);
  // Both historical chains may continue only through the exact AVP terminal.
  const avpAudit = 'scripts/audit-dlc-avp-2004-20261125.mjs';
  const relativeImports = source => [...source.matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g)].map(match => match[1]);
  for (const terminalPath of ['scripts/audit-tantalus-priorities-v188.mjs', 'scripts/audit-xeno-production-assets-v206.mjs']) {
    const terminal = read(terminalPath).toString();
    assert.deepEqual(relativeImports(terminal), ['./audit-dlc-avp-2004-20261125.mjs']);
  }
  assert.deepEqual(relativeImports(read(avpAudit).toString()), [], 'The AVP terminal must not import another audit.');
  assert.equal(Object.hasOwn(AVP_HOST_SUCCESSORS_20261125, avpAudit), false, 'The AVP terminal cannot admit its own bytes.');
  assert.equal(Object.hasOwn(NATIVE_QA_RESOURCES_SUCCESSORS_V187, 'scripts/audit-native-qa-resources-v187.mjs'), false);
  assert.equal(Object.keys(NATIVE_QA_RESOURCES_SUCCESSORS_V187).some(path => path.startsWith('src/')), false);
});


test('Obscura admits only its exact source directories and files, never a public build', () => {
  const files = new Set(Object.keys(OBSCURA_SOURCE_SHA256_20261115));
  assert.equal(files.size, 6);
  for (const path of OBSCURA_SOURCE_ONLY_PATHS_20261115) {
    const directory = !files.has(path);
    assert.equal(isPublicDistributionPathV86(path, { directory }), true, path);
    assert.equal(isPublicDistributionPathV86(path, { directory, built: true }), false, path);
  }
  for (const path of ['.agents/skills/unreviewed/SKILL.md', '.claude/skills/unreviewed/SKILL.md',
    '.agents/skills/obscura/hook.js', '.claude/skills/obscura/settings.json',
    '.ai-tools/obscura/private.json', '.ai-tools/obscura/../private.json']) {
    assert.equal(isPublicDistributionPathV86(path), false, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
  }
});

test('Obscura binds every skill, licence and guide byte without transferring old test receipts', () => {
  assert.deepEqual(verifyObscuraSources20261115(read),
    { sources: 6, runtimeChanged: false, historicalEvidenceTransferred: false });
  for (const path of Object.keys(OBSCURA_SOURCE_SHA256_20261115)) {
    assert.throws(() => verifyObscuraSources20261115(candidate => candidate === path
      ? Buffer.concat([read(candidate), Buffer.from('\nchanged')]) : read(candidate)), /Unreviewed Obscura source bytes/);
  }
});

test('Obscura continues the exact V187 verifier endpoint and refuses arbitrary predecessors', () => {
  const receipt = OBSCURA_VERIFIER_SUCCESSOR_20261115;
  assert.equal(receipt.previousSha256, NATIVE_QA_RESOURCES_SUCCESSORS_V187[receipt.path].currentSha256);
  // Main appended the Fleuve -> Aliens V116 -> Earth V12 -> merge links after Obscura.
  assert.equal(reviewedObscuraDigest20261115(receipt.path, receipt.previousSha256),
    reviewedRiverOfPainDigest20261125(receipt.path, receipt.currentSha256));
  // On the Tantalus branch the verifier also carries the V188 work: the lead continuation (after b6e01ef1)
  // reviews the main-merge bytes, then the Xeno Trials join (after 0d1d9950) reviews the merged bytes;
  // on main the Obscura endpoint is the file itself.
  const lead = TANTALUS_PRIORITIES_LEAD_CONTINUATION_V188.successors[receipt.path];
  const join = Object.hasOwn(TANTALUS_PRIORITIES_XENO_TRIALS_JOIN_V188.successors, receipt.path)
    ? TANTALUS_PRIORITIES_XENO_TRIALS_JOIN_V188.successors[receipt.path] : null;
  if (join) assert.equal(join.previousSha256, lead ? lead.currentSha256 : receipt.currentSha256);
  assert.equal(sha(read(receipt.path)), reviewedAvpHostDigest20261125(receipt.path,
    join ? join.currentSha256 : lead ? lead.currentSha256 : receipt.currentSha256));
  for (const forged of ['0'.repeat(64), receipt.currentSha256])
    assert.throws(() => reviewedObscuraDigest20261115(receipt.path, forged), /Broken V187-to-Obscura source chain/);
  assert.equal(reviewedObscuraDigest20261115('src/unreviewed.js', 'unchanged'), 'unchanged');
});

test('The Xeno Trials join resolves both V187 successor chains to the same merged bytes and refuses forged links', async () => {
  const { reviewedAfterNativeQaResourcesV187 } = await import('./audit-native-qa-resources-v187.mjs');
  const { reviewedCompletionDigestV186 } = await import('./audit-xeno-trials-completion-v186.mjs');
  const { reviewedTantalusPrioritiesDigestV188, verifyTantalusPrioritiesV188 } = await import('./audit-tantalus-priorities-v188.mjs');
  const { XENO_TRIALS_TANTALUS_JOIN_V206, reviewedXenoTrialsTantalusJoinV206, verifyXenoTrialsTantalusJoinV206 } =
    await import('./audit-xeno-production-assets-v206.mjs');
  const tantalusJoin = TANTALUS_PRIORITIES_XENO_TRIALS_JOIN_V188.successors, xenoJoin = XENO_TRIALS_TANTALUS_JOIN_V206.successors;
  let shared = 0;
  for (const [path, receipt] of Object.entries(NATIVE_QA_RESOURCES_SUCCESSORS_V187)) {
    const xeno = reviewedCompletionDigestV186(path, receipt.currentSha256);
    const tantalus = reviewedTantalusPrioritiesDigestV188(path, receipt.currentSha256);
    if (xeno !== receipt.currentSha256 && tantalus !== receipt.currentSha256) { shared++; assert.equal(xeno, tantalus, path); }
    assert.equal(reviewedAfterNativeQaResourcesV187(path, receipt.currentSha256), sha(read(path)), path);
  }
  assert.ok(shared > 0, 'at least one V187 successor is pinned by both chains');
  assert.equal(reviewedAfterNativeQaResourcesV187('src/unreviewed.js', 'unchanged'), 'unchanged');
  assert.deepEqual(Object.keys(verifyXenoTrialsTantalusJoinV206(read)).sort(), ['baselineCommit', 'successors']);
  for (const [path, receipt] of Object.entries(xenoJoin)) {
    assert.equal(sha(read(path)), reviewedAvpHostDigest20261125(path, receipt.currentSha256), path);
    for (const forged of ['0'.repeat(64), receipt.currentSha256])
      assert.throws(() => reviewedXenoTrialsTantalusJoinV206(path, forged), /Broken fa2d62fe-to-tantalus-join source chain/);
  }
  for (const [path, receipt] of Object.entries(tantalusJoin))
    assert.equal(sha(read(path)), reviewedAvpHostDigest20261125(path, receipt.currentSha256), path);
  const path = 'scripts/audit-native-qa-resources-v187.mjs';
  assert.ok(Object.hasOwn(tantalusJoin, path) && Object.hasOwn(xenoJoin, path), 'the relay itself is reviewed on both chains');
  const mutated = candidate => candidate === path ? Buffer.concat([read(candidate), Buffer.from('\n// unreviewed')]) : read(candidate);
  assert.throws(() => verifyXenoTrialsTantalusJoinV206(mutated), /Unreviewed tantalus-join source bytes/);
  assert.throws(() => verifyTantalusPrioritiesV188(mutated), /Unreviewed (?:V188|lead-continuation|xeno-trials-join) source bytes/);
  assert.throws(() => reviewedTantalusPrioritiesDigestV188(path, tantalusJoin[path].currentSha256), /Broken .* source chain/);
});
