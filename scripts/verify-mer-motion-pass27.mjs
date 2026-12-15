import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readReviewedBytes } from './completion-pass20.mjs';
import { encounters } from './mer-encounters-pass27.cjs';
import simulation from '../dlc/sea-of-sorrows/src/core.js';

const read = path => readFileSync(new URL('../'+path,import.meta.url));
const sha = value => createHash('sha256').update(value).digest('hex');
const {motion} = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_23.json'));
const rates = [20,24,25,30,50,60,90,120,144];

test('Les mesures de cadence portent sur les deux éditions du rendu',()=>{
  assert.equal(motion.baseline,'f00403fbb2a1fa42fbca68bd60bc02da033062d9');
  assert.deepEqual(motion.beforeFiles,{
    'dlc/sea-of-sorrows-visual/src/art-pack.js':'abf3e76247c3550b0f011a1da95277b2a97337b7a473ffe9aa20f921f6449a2a',
    'dlc/sea-of-sorrows-visual/src/png-renderer.js':'3bdc80d5ce47341765d6dd03f1e2b14cabde7702da558ffe7ddcb8a9582d2593'
  });
  for (const files of [motion.beforeFiles, motion.afterFiles]) {
    for (const path of Object.keys(motion.beforeFiles)) {
      assert.equal(sha(readReviewedBytes(path, files[path])), files[path]);
    }
  }
  assert.deepEqual(motion.errors,[]);
  assert.deepEqual(motion.rates,rates);
  assert.deepEqual(motion.coverage,{before:0,after:72,total:72});
  assert.equal(motion.cases.length,72);
});

for (const mode of ['HYBRID','CLASSIC']) test(mode+' · les 36 relectures reproduisent les sauvegardes de Chromium',()=>{
  const scenes = encounters(mode);
  assert.deepEqual(scenes.map(s=>s.kind),['adult','facehugger','queen','captureAdult']);
  for (const scene of scenes) for (const fps of rates) {
    const {kind,enemyId,room,save} = scene;
    const row = motion.cases.find(r=>r.mode===mode && r.kind===kind && r.fps===fps);
    assert.ok(row,mode+' '+kind+' '+fps);
    assert.deepEqual([row.room,row.enemyId,row.saveSha256],[room,enemyId,sha(save)]);
    assert.equal(row.frames,Math.ceil(scene.frames*fps/30));
    assert.equal(row.fullScene,fps===30);
    assert.equal(row.offsets[0],0);
    assert.equal(row.offsets.length,row.after.length);
    assert.ok(row.offsets.every((n,i,a)=>Number.isInteger(n) && n<row.frames && (!i || n>a[i-1])));
    const game = new simulation.Game();
    game.importSave(save);
    game.drainEvents();
    for (let i=0;i<row.frames;i++) {
      game.step(1/fps,{});
      game.drainEvents();
    }
    assert.equal(row.sameState,true);
    assert.equal(sha(game.exportSave()),row.stateSha256);
  }
});
