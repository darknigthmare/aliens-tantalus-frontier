// Historical fixtures only. No current-source admission and no Git at runtime.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
export const CI_WORKFLOW_FIXTURES_PASS5 = Object.freeze({
  ".github/workflows/full-release-v143.yml": {
    "currentSha256": "1c0bf66495624bdbe6011d2f4d5a0966c84f3a3d9fa6134023986f6284eb3c37",
    "publishedSha256": "16ef2b6b1b1b1c5268b278ccfc703cb7316b09fe2089a9820c5e3f96aa81982b",
    "edits": [
      [
        0,
        733
      ],
      "      - name: All registered Node suites with complete media\n",
      [
        794,
        987
      ],
      "          npm run test:all 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/node-tests.log\"\n",
      [
        987,
        1699
      ],
      "      - name: Real worker offline and account-isolation checks\n        run: python scripts/qa-service-worker-v143.py --output \"$RUNNER_TEMP/atf-release-qa/worker\"\n      - name: Production Forge checkpoint and real reload\n        id: forge_checkpoint\n",
      [
        1797,
        1832
      ],
      "          set -o pipefail\n          python -m http.server 4173 --bind 127.0.0.1 --directory dist > \"$RUNNER_TEMP/atf-release-qa/http-checkpoint.log\" 2>&1 &\n          checkpoint_server=$!\n          trap 'kill \"$checkpoint_server\"' EXIT\n          for i in {1..30}; do curl --fail --silent http://127.0.0.1:4173/build-info.json > /dev/null && break; sleep 1; done\n          export ATF_BASE_URL=http://127.0.0.1:4173\n          export ATF_CHROMIUM_EXECUTABLE=\"$(python -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')\"\n          python scripts/qa-forge-playtest-checkpoint-v157.py --output \"$RUNNER_TEMP/atf-release-qa/forge-checkpoint-v157\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/forge-checkpoint-v157.log\"\n      - name: Production player controls and modular costumes\n        id: player_journey\n        if: ${{ !cancelled() && (steps.forge_checkpoint.outcome == 'success' || steps.forge_checkpoint.outcome == 'failure') }}\n        shell: bash\n        run: |\n          set -o pipefail\n          python -m http.server 4173 --bind 127.0.0.1 --directory dist > \"$RUNNER_TEMP/atf-release-qa/http-player.log\" 2>&1 &\n          player_server=$!\n          trap 'kill \"$player_server\"' EXIT\n          for i in {1..30}; do curl --fail --silent http://127.0.0.1:4173/build-info.json > /dev/null && break; sleep 1; done\n",
      [
        2210,
        2362
      ],
      "          export ATF_PLAYER_QA_OUTPUT=\"$RUNNER_TEMP/atf-release-qa/player\"\n          export ATF_CHROMIUM_EXECUTABLE=\"$(python -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')\"\n          node scripts/qa-player-browser-v124.mjs 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/player.log\"\n      - name: Production V160 anatomy, motion detector and campaign journeys\n        id: continuation_v160\n        if: ${{ !cancelled() && (steps.forge_checkpoint.outcome == 'success' || steps.forge_checkpoint.outcome == 'failure') && (steps.player_journey.outcome == 'success' || steps.player_journey.outcome == 'failure') }}\n        shell: bash\n        run: |\n          set -o pipefail\n          python -m http.server 4173 --bind 127.0.0.1 --directory dist > \"$RUNNER_TEMP/atf-release-qa/http-continuation-v160.log\" 2>&1 &\n          continuation_server=$!\n          trap 'kill \"$continuation_server\"' EXIT\n          for i in {1..30}; do curl --fail --silent http://127.0.0.1:4173/build-info.json > /dev/null && break; sleep 1; done\n          export ATF_BASE_URL=http://127.0.0.1:4173\n          export ATF_PLAYWRIGHT_MODULE=\"$RUNNER_TEMP/atf-browser/node_modules/playwright/index.mjs\"\n          export ATF_CHROMIUM_EXECUTABLE=\"$(python -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')\"\n          # Run every V160 profile in order, retaining each report on failure.\n          status=0\n          python scripts/qa-player-anatomy-v160.py --base \"$ATF_BASE_URL\" --comparison-stage after --output \"$RUNNER_TEMP/atf-release-qa/player-anatomy-v160\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/player-anatomy-v160.log\" || { status=1; echo '::error title=Browser QA::qa-player-anatomy-v160.py failed; inspect its retained report.'; }\n          python scripts/qa-motion-tracker-v160.py --base \"$ATF_BASE_URL\" --output \"$RUNNER_TEMP/atf-release-qa/motion-tracker-v160\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/motion-tracker-v160.log\" || { status=1; echo '::error title=Browser QA::qa-motion-tracker-v160.py failed; inspect its retained report.'; }\n          python scripts/qa-campaign-story-v160.py --base \"$ATF_BASE_URL\" --output \"$RUNNER_TEMP/atf-release-qa/campaign-story-v160\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/campaign-story-v160.log\" || { status=1; echo '::error title=Browser QA::qa-campaign-story-v160.py failed; inspect its retained report.'; }\n          exit \"$status\"\n      - name: Production V161 Forge campaign, convoy story and crew service journeys\n        id: continuation_v161\n        if: ${{ !cancelled() && (steps.continuation_v160.outcome == 'success' || steps.continuation_v160.outcome == 'failure') }}\n        shell: bash\n        run: |\n          set -o pipefail\n          python -m http.server 4173 --bind 127.0.0.1 --directory dist > \"$RUNNER_TEMP/atf-release-qa/http-continuation-v161.log\" 2>&1 &\n          continuation_server=$!\n          trap 'kill \"$continuation_server\"' EXIT\n          for i in {1..30}; do curl --fail --silent http://127.0.0.1:4173/build-info.json > /dev/null && break; sleep 1; done\n          export ATF_BASE_URL=http://127.0.0.1:4173\n          export ATF_CHROMIUM_EXECUTABLE=\"$(python -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')\"\n          status=0\n          python scripts/qa-forge-campaign-v161.py --output \"$RUNNER_TEMP/atf-release-qa/forge-campaign-v161\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/forge-campaign-v161.log\" || { status=1; echo '::error title=Browser QA::qa-forge-campaign-v161.py failed; inspect its retained report.'; }\n          python scripts/qa-campaign-convoy-v161.py --output \"$RUNNER_TEMP/atf-release-qa/campaign-convoy-v161\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/campaign-convoy-v161.log\" || { status=1; echo '::error title=Browser QA::qa-campaign-convoy-v161.py failed; inspect its retained report.'; }\n          python scripts/qa-npc-service-routes-v161.py --output \"$RUNNER_TEMP/atf-release-qa/npc-service-routes-v161\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/npc-service-routes-v161.log\" || { status=1; echo '::error title=Browser QA::qa-npc-service-routes-v161.py failed; inspect its retained report.'; }\n          exit \"$status\"\n      - name: Remaining production menu and tactical gameplay journeys\n        if: ${{ !cancelled() && (steps.forge_checkpoint.outcome == 'success' || steps.forge_checkpoint.outcome == 'failure') && (steps.player_journey.outcome == 'success' || steps.player_journey.outcome == 'failure') && (steps.continuation_v160.outcome == 'success' || steps.continuation_v160.outcome == 'failure') }}\n        shell: bash\n        run: |\n          set -o pipefail\n          python -m http.server 4173 --bind 127.0.0.1 --directory dist > \"$RUNNER_TEMP/atf-release-qa/http.log\" 2>&1 &\n          server=$!\n          trap 'kill \"$server\"' EXIT\n          for i in {1..30}; do curl --fail --silent http://127.0.0.1:4173/build-info.json > /dev/null && break; sleep 1; done\n          export ATF_BASE_URL=http://127.0.0.1:4173\n          export ATF_PLAYWRIGHT_MODULE=\"$RUNNER_TEMP/atf-browser/node_modules/playwright/index.mjs\"\n          export ATF_PLAYER_QA_OUTPUT=\"$RUNNER_TEMP/atf-release-qa/player\"\n          export ATF_CHROMIUM_EXECUTABLE=\"$(python -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')\"\n          # Preserve every scenario's evidence even when another one fails.\n          # pipefail plus the final exit keep any failed assertion blocking CI.\n          status=0\n          python scripts/qa-save-profiles-v144.py --output \"$RUNNER_TEMP/atf-release-qa/profiles\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/profiles.log\" || { status=1; echo '::error title=Browser QA::qa-save-profiles-v144.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-v145.py --output \"$RUNNER_TEMP/atf-release-qa/trials\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/trials.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-v145.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-signatures-v147.py --output \"$RUNNER_TEMP/atf-release-qa/signatures\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/signatures.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-signatures-v147.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-controls-v150.py --root dist --output \"$RUNNER_TEMP/atf-release-qa/controls\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/controls.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-controls-v150.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-grapple-v153.py --output \"$RUNNER_TEMP/atf-release-qa/grapple\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/grapple.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-grapple-v153.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-rig-v154.py --output \"$RUNNER_TEMP/atf-release-qa/rigs\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/rigs.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-rig-v154.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-sequences-v155.py --output \"$RUNNER_TEMP/atf-release-qa/sequences\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/sequences.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-sequences-v155.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-presentations-v156.py --output \"$RUNNER_TEMP/atf-release-qa/presentations-v156\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/presentations-v156.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-presentations-v156.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-restraint-v156.py --output \"$RUNNER_TEMP/atf-release-qa/restraint-v156\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/restraint-v156.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-restraint-v156.py failed; inspect its retained report.'; }\n          python scripts/qa-forge-narrative-v156.py --output \"$RUNNER_TEMP/atf-release-qa/forge-narrative-v156\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/forge-narrative-v156.log\" || { status=1; echo '::error title=Browser QA::qa-forge-narrative-v156.py failed; inspect its retained report.'; }\n          ATF_ANNEX_POPULATION_QA_OUTPUT=\"$RUNNER_TEMP/atf-release-qa/annexes-v156\" node scripts/qa-hub-annex-population-v156.mjs 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/annexes-v156.log\" || { status=1; echo '::error title=Browser QA::qa-hub-annex-population-v156.mjs failed; inspect its retained report.'; }\n          python scripts/qa-forge-conditions-v157.py --output \"$RUNNER_TEMP/atf-release-qa/forge-conditions-v157\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/forge-conditions-v157.log\" || { status=1; echo '::error title=Browser QA::qa-forge-conditions-v157.py failed; inspect its retained report.'; }\n          ATF_ANNEX_SERVICE_QA_OUTPUT=\"$RUNNER_TEMP/atf-release-qa/annex-service-v157\" node scripts/qa-hub-annex-service-v157.mjs 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/annex-service-v157.log\" || { status=1; echo '::error title=Browser QA::qa-hub-annex-service-v157.mjs failed; inspect its retained report.'; }\n          ATF_COCOON_QA_OUTPUT=\"$RUNNER_TEMP/atf-release-qa/black-cocoon-presentation-v158\" node scripts/qa-black-cocoon-browser-v158.mjs 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/black-cocoon-presentation-v158.log\" || { status=1; echo '::error title=Browser QA::qa-black-cocoon-browser-v158.mjs failed; inspect its retained report.'; }\n          python scripts/qa-npc-circulation-v158.py --output \"$RUNNER_TEMP/atf-release-qa/npc-circulation-v158\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/npc-circulation-v158.log\" || { status=1; echo '::error title=Browser QA::qa-npc-circulation-v158.py failed; inspect its retained report.'; }\n          python scripts/qa-npc-annex-circulation-v159.py --output \"$RUNNER_TEMP/atf-release-qa/npc-annex-circulation-v159\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/npc-annex-circulation-v159.log\" || { status=1; echo '::error title=Browser QA::qa-npc-annex-circulation-v159.py failed; inspect its retained report.'; }\n          python scripts/qa-forge-npcs-v158.py --output \"$RUNNER_TEMP/atf-release-qa/forge-npcs-v158\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/forge-npcs-v158.log\" || { status=1; echo '::error title=Browser QA::qa-forge-npcs-v158.py failed; inspect its retained report.'; }\n          python scripts/qa-xeno-trials-capture-reception-v158.py --output \"$RUNNER_TEMP/atf-release-qa/xeno-trials-capture-reception-v158\" 2>&1 | tee \"$RUNNER_TEMP/atf-release-qa/xeno-trials-capture-reception-v158.log\" || { status=1; echo '::error title=Browser QA::qa-xeno-trials-capture-reception-v158.py failed; inspect its retained report.'; }\n          exit \"$status\"\n",
      [
        13958,
        14291
      ]
    ]
  },
  ".github/workflows/non-forge-regression-v163.yml": {
    "currentSha256": "932b9dec917a1cf6135bf9ea643a808e9f05cc12469957fe2ffd3b372698d871",
    "publishedSha256": "3db6cc53887a07224afacb2a0e15df9889d4bd09319d2cf3b2ff91767463e518",
    "edits": [
      [
        0,
        11866
      ],
      "              python scripts/qa-reload-branches-v163.py --base \"$ATF_BASE_URL\" --stage after --output \"$RUNNER_TEMP/atf-gameplay-v163/reloads\" 2>&1 | tee \"$RUNNER_TEMP/atf-gameplay-v163/reloads.log\" || { status=1; annotate_failure scripts/qa-reload-branches-v163.py \"$RUNNER_TEMP/atf-gameplay-v163/reloads/report.json\"; }\n",
      [
        13205,
        16769
      ]
    ]
  }
});
Object.values(CI_WORKFLOW_FIXTURES_PASS5).forEach(Object.freeze);
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
function publishedCiWorkflowBeforeR8Pass5(path, bytes) {
  if (!Object.hasOwn(CI_WORKFLOW_FIXTURES_PASS5,path)) return bytes;
  const row=CI_WORKFLOW_FIXTURES_PASS5[path];
  assert.ok(Buffer.isBuffer(bytes),'Workflow fixture must receive real bytes: '+path);
  assert.equal(sha(bytes),row.currentSha256,'Unreviewed current CI workflow fixture: '+path);
  const old=Buffer.concat(row.edits.map(edit=>{
    if(typeof edit==='string')return Buffer.from(edit);
    assert.ok(Array.isArray(edit)&&edit.length===2&&Number.isSafeInteger(edit[0])&&Number.isSafeInteger(edit[1])&&edit[0]>=0&&edit[0]<edit[1]&&edit[1]<=bytes.length,'Invalid CI fixture span: '+path);
    return bytes.subarray(edit[0],edit[1]);
  }));
  assert.equal(sha(old),row.publishedSha256,'Historical CI workflow must recover exact ad140b3a bytes: '+path);
  return old;
}

// BEGIN STRICT CI WORKFLOW R8 20261210
// Only this exact R8 successor may enter the unchanged historical adapter.
export const CI_WORKFLOW_SUCCESSORS_R8_20261210 = Object.freeze({
  ".github/workflows/full-release-v143.yml": Object.freeze({
    previousSha256: "1c0bf66495624bdbe6011d2f4d5a0966c84f3a3d9fa6134023986f6284eb3c37",
    currentSha256: "0375eb19952e233eb56bcad746384d38d801cb00b848290f75a28e4d149797c4",
    edits: Object.freeze([[0,289],"    timeout-minutes: 45\n",[469,14447]].map(edit=>Array.isArray(edit)?Object.freeze(edit):edit)),
  }),
});
export function ciWorkflowBeforeR8_20261210(path, bytes) {
  if (!Object.hasOwn(CI_WORKFLOW_SUCCESSORS_R8_20261210,path)) return bytes;
  const row=CI_WORKFLOW_SUCCESSORS_R8_20261210[path];
  assert.ok(Buffer.isBuffer(bytes),'Workflow fixture must receive real bytes: '+path);
  assert.equal(sha(bytes),row.currentSha256,'Unreviewed current CI workflow fixture: '+path);
  assert.equal(row.previousSha256,CI_WORKFLOW_FIXTURES_PASS5[path].currentSha256,'Broken R8-to-ca7 CI fixture predecessor: '+path);
  const previous=Buffer.concat(row.edits.map(edit=>{
    if(typeof edit==='string')return Buffer.from(edit,'utf8');
    assert.ok(Array.isArray(edit)&&edit.length===2&&Number.isSafeInteger(edit[0])&&Number.isSafeInteger(edit[1])&&edit[0]>=0&&edit[0]<edit[1]&&edit[1]<=bytes.length,'Invalid R8 CI fixture span: '+path);
    return bytes.subarray(edit[0],edit[1]);
  }));
  assert.equal(sha(previous),row.previousSha256,'R8 CI fixture must recover exact ca7 bytes: '+path);
  return previous;
}
// END STRICT CI WORKFLOW R8 20261210

// The title matrix now runs independently. The previous two parallel jobs
// and their coverage verifier retain their exact command lines and deadline.
export function ciWorkflowBeforeTitleSplitPass25(path, bytes) {
  if (path !== '.github/workflows/non-forge-regression-v163.yml') return bytes;
  assert.ok(Buffer.isBuffer(bytes), 'Workflow fixture must receive real bytes: ' + path);
  assert.equal(sha(bytes), 'beec8c34e764b92c82155bed02044713d2f367d13bb407a78248548b76854973', 'Unreviewed current CI workflow fixture: ' + path);
  const previous = Buffer.from(bytes.toString('utf8')
    .replace('        include:\n          - workstream: title-compositions\n', '')
    .replace('              ;;\n            title-compositions)\n', ''));
  assert.equal(sha(previous), CI_WORKFLOW_FIXTURES_PASS5[path].currentSha256, 'Broken title split predecessor: ' + path);
  return previous;
}
export function publishedCiWorkflowPass5(path, bytes) {
  const beforeSplit = ciWorkflowBeforeTitleSplitPass25(path, bytes);
  return publishedCiWorkflowBeforeR8Pass5(path, ciWorkflowBeforeR8_20261210(path, beforeSplit));
}
