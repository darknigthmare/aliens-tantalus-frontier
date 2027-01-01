// Input bridge only: the published Pass5 constructor and receipt table stay intact.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {publishedCiWorkflowPass5 as historical} from './ci-workflow-fixtures-pass5.mjs';
export {CI_WORKFLOW_FIXTURES_PASS5} from './ci-workflow-fixtures-pass5.mjs';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export function publishedCiWorkflowPass5(path,bytes){
 if(path==='.github/workflows/full-release-v143.yml'&&Buffer.isBuffer(bytes)&&sha(bytes)==="c503898bf3deaa2da107ac35a4393c0cb9ff62a036bafa40891878328f773642"){
  const edits=[[0, 378], [388, 2971], [3032, 12086], [12091, 12093], "{lane}_", [12093, 12098], [12322, 12495], [12504, 14694], "bo", [14698, 14700], [14703, 14945], "Bo", [14949, 14951], [14954, 15057]];
  bytes=Buffer.concat(edits.map(e=>typeof e==='string'?Buffer.from(e):bytes.subarray(...e)));
  assert.equal(sha(bytes),"c618a1b10cbeed3d5b68558301e0a83c0ec1b249db1417b01be3a9dc42618c76",'Partitioned Node input must recover the exact pre-partition release workflow');
 }
 if(path==='.github/workflows/non-forge-regression-v163.yml'&&Buffer.isBuffer(bytes)&&sha(bytes)==="c5d6de6349ecee340c5c66b16907e7dc8aeec0d59cad75774cbfea2633fbb7d7"){
  const edits=[[0, 418], "        workstream: [campaign, crew-lifts, crew-leases, weapons-title, trials, player-v165, ship-v165, costumes-v165, rigs-v165, workposts-v165, cal-v165, david-v165, inez-v165, maksim-v165, jun-v165]\n", [628, 11943], "            weapons-title)\n", [11972, 13311], [13347, 16911]];
  bytes=Buffer.concat(edits.map(e=>typeof e==='string'?Buffer.from(e):bytes.subarray(...e)));
  assert.equal(sha(bytes),"cecd1fe1b22f2c15ae38c8acc6c50008bfd9e7ef656028ddd5628adbae49f438",'Isolated title input must recover the exact pre-split native workflow');
 }
 if(path==='.github/workflows/full-release-v143.yml'&&Buffer.isBuffer(bytes)&&sha(bytes)==="c618a1b10cbeed3d5b68558301e0a83c0ec1b249db1417b01be3a9dc42618c76"){
  const edits=[[0, 252], "  release:\n", [388, 482], [521, 1973], "      - name: Complete Node suite and native journeys in parallel\n", [2013, 12152], [12310, 12361], "          # Each lane owns its own process group. Node opens no fixed browser port;\n          # only the serial native lane owns4173. Internal synthetic servers use port0.\n          setsid bash -c 'run_lane node' &\n          node_pid=$!\n          setsid bash -c 'run_lane native' &\n          native_pid=$!\n          cleanup_lanes() {\n            kill -TERM -- \"-$node_pid\" \"-$native_pid\" 2>/dev/null || true\n            kill -KILL -- \"-$node_pid\" \"-$native_pid\" 2>/dev/null || true\n            wait \"$node_pid\" 2>/dev/null || true\n            wait \"$native_pid\" 2>/dev/null || true\n", [12716, 12780], "            cleanup_lanes\n            printf '{\"status\":\"cancelled\"}\\n' > \"$QA_DIR/orchestration.json\"\n", [12910, 12943], "          trap cleanup_lanes EXIT\n", [12976, 13010], "          # Waiting for both is deliberate: one failure never discards sibling evidence.\n", [13010, 13027], "          wait \"$node_pid\"; node_status=$?\n          wait \"$native_pid\"; native_status=$?\n", [13070, 13269], "          for lane in node native; do\n            if [[ ! -s \"$QA_DIR/${lane}-exit.txt\" ]]; then\n              echo \"::error title=Release QA::Missing ${lane} exit receipt.\"\n              identity_status=1\n            fi\n          done\n          printf '{\"node\":%s,\"native\":%s,\"identity\":%s}\\n' \"$node_status\" \"$native_status\" \"$identity_status\" > \"$QA_DIR/orchestration.json\"\n          [[ \"$node_status\" == 0 ]] || echo '::error title=Node QA::Full Node suite failed; inspect node-tests.log.'\n          [[ \"$native_status\" == 0 ]] || echo '::error title=Browser QA::Native journeys failed; inspect retained reports.'\n", [13727, 13839], "          [[ \"$node_status\" == 0 && \"$native_status\" == 0 && \"$identity_status\" == 0 ]]\n", [13902, 14084], "          name: full-release-evidence\n", [14141, 14254]];
  bytes=Buffer.concat(edits.map(e=>typeof e==='string'?Buffer.from(e):bytes.subarray(...e)));
  assert.equal(sha(bytes),"33642cd285facdaec82993eb921b71e3befa29a26a17c10d405606d799eb6db9",'Isolated release input must recover the exact pre-isolation workflow');
 }
 if(path==='.github/workflows/full-release-v143.yml'&&Buffer.isBuffer(bytes)&&sha(bytes)==='33642cd285facdaec82993eb921b71e3befa29a26a17c10d405606d799eb6db9'){
  let text=bytes.toString('utf8');
  for(const flag of [' --native-profile current-v230',' --native-profile current-v224']){
   assert.equal(text.split(flag).length,2,'Reviewed workflow flag must occur exactly once');text=text.replace(flag,'');
  }
  bytes=Buffer.from(text);
  assert.equal(sha(bytes),'d662bfab2240fe94c55601a6fd0faf7fcdf6b59a45f99da9433441e8c7dbdbe1','Reviewed workflow must recover the exact pre-profile input');
 }
 return historical(path,bytes);
}

// Exact earlier matrix input for the unchanged two-lane contract reader only.
export function previousReleaseMatrixInput20270103(bytes){
 assert.ok(Buffer.isBuffer(bytes),'Matrix witness requires source bytes');
 const digest=sha(bytes);
 if(digest==="c618a1b10cbeed3d5b68558301e0a83c0ec1b249db1417b01be3a9dc42618c76")return Buffer.from(bytes);
 assert.equal(digest,"c503898bf3deaa2da107ac35a4393c0cb9ff62a036bafa40891878328f773642",'Unreviewed release matrix witness input');
 const edits=[[0, 378], [388, 2971], [3032, 12086], [12091, 12093], "{lane}_", [12093, 12098], [12322, 12495], [12504, 14694], "bo", [14698, 14700], [14703, 14945], "Bo", [14949, 14951], [14954, 15057]];
 const previous=Buffer.concat(edits.map(e=>typeof e==='string'?Buffer.from(e):bytes.subarray(...e)));
 assert.equal(sha(previous),"c618a1b10cbeed3d5b68558301e0a83c0ec1b249db1417b01be3a9dc42618c76",'Matrix witness must restore the exact earlier source');
 return previous;
}
