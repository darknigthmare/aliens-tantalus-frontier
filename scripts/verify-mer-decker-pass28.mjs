import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { readReviewedBytes } from './completion-pass20.mjs';
import simulation from '../dlc/sea-of-sorrows/src/core.js';
import pilot from '../dlc/sea-of-sorrows/qa/tactical.cjs';

const read = path => readFileSync(new URL('../'+path,import.meta.url));
const sha = value => createHash('sha256').update(value).digest('hex');
const visual = 'dlc/sea-of-sorrows-visual/src/';
const actions = new Map([['run','s02'],['o01-01','s02'],['o03-01','s04'],['o03-02','s06'],['o04-02','s09']]);
const stride = ['a','pass-a','b','pass-b'].map(id=>'decker-run-'+id);
const reaches = ['lift','reach','lift'].map(id=>'decker-interact-'+id);
const docs = 'docs/mer-des-chagrins-20261126/';

function receipt() {
  return JSON.parse(read(docs+'VALIDATION_0_10_24.json')).deckerActions;
}

test('Mer · les six dessins civils conservent leurs ancrages et leur périmètre',()=>{
  const scope = {};
  runInNewContext(read(visual+'art-pack.js').toString(),scope);
  const pack = scope.SoSArtPack.assets.characters;
  const report = receipt();
  assert.equal(report.baseline,'e276bc6abd28a598b2f005a534ed986200bf7e91');
  for (const name of ['png-renderer.js','art-pack.js']) {
    for (const files of [report.beforeFiles, report.afterFiles]) {
      const path = visual + name;
      assert.equal(sha(readReviewedBytes(path, files[path])), files[path]);
    }
    assert.notEqual(report.beforeFiles[visual+name],report.afterFiles[visual+name]);
  }
  assert.deepEqual(report.errors,[]);
  assert.equal(report.cases.length,10);
  assert.equal(Object.keys(report.captures).length,24);
  assert.equal(new Set(Object.values(report.captures)).size,24);
  const originals = new Set();
  for (const id of new Set([...stride,...reaches])) {
    const pose = pack[id];
    assert.equal(pose.src,'sprites/characters/'+id+'.png');
    assert.equal(pose.unarmedOnly,true);
    assert.equal(pose.stateSource,'characters/decker');
    assert.equal(pose.facing,'right');
    assert.ok(!pose.sceneScope.includes('s03'));
    assert.equal(pose.pose,stride.includes(id)?'run':'interact');
    if (pose.pose==='run') assert.equal(pose.phase,stride.indexOf(id));
    else assert.deepEqual([...pose.actionScope].sort(),[...actions.keys()].slice(1).sort());
    const [x,y,w,h]=pose.crop;
    assert.ok(pose.pivot[0]>=x && pose.pivot[0]<x+w);
    assert.ok(Math.abs(y+h-pose.pivot[1])<8);
    const png=read('dlc/sea-of-sorrows-visual/'+pose.src);
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[pose.width,pose.height,6]);
    originals.add(sha(png));
  }
  assert.equal(originals.size,6);
});

for (const mode of ['HYBRID','CLASSIC']) test('Mer · '+mode+' · cinq relectures des actions civiles à partir du parcours complet',()=>{
  const saves = new Map();
  const tour = pilot.traverse(mode,false,'exploration',{
    fullTour:true,defensive:true,fieldFeatures:true,storageTour:true,sensorTour:true,
    lightingTour:true,pursuitTour:true,
    observe(g) {
      const job=g.current, n=g.nearby();
      if (!job || g.state.inventory.pistol || n?.id!==job.id || !g.operation(n)) return;
      if (!g.activeWork && !g.rs.work[n.id] && g.validate(g.state)) saves.set(n.id,g.exportSave());
    }
  });
  assert.ok(tour.passed);
  assert.equal(new Set(tour.rooms).size,50);
  const report = receipt();
  for (const [action,room] of actions) {
    const row=report.cases.find(c=>c.mode===mode && c.action===action);
    const running=action==='run';
    const raw=saves.get(running?'o01-01':action);
    assert.equal(sha(raw),row.saveSha256);
    assert.equal(row.room,room);
    assert.ok(row.completed && row.sameState && row.paused && row.reduced);
    assert.ok(row.before.length && !row.before.some(p=>stride.includes(p)||reaches.includes(p)));
    const g=new simulation.Game();
    g.importSave(raw);
    g.drainEvents();
    if (running) {
      assert.equal(row.frames,42);
      for (const dir of [-1,1]) assert.deepEqual(row.directions[dir].slice(0,4),stride);
      assert.equal(row.after.at(-1),'decker');
      assert.ok(row.after.at(-2).startsWith('decker-walk'));
    } else {
      assert.equal(row.frames,Math.round(g.current.operation.duration*30));
      assert.deepEqual(row.after.slice(1,6),['decker',...reaches,'decker']);
    }
    for (const pose of new Set(running?stride:reaches))
      assert.match(report.captures[mode+'-'+action+'-'+pose+'.png'],/^[0-9a-f]{64}$/);
    for(let i=0;i<row.frames;i++) {
      const input=running ? {left:i<18,right:i>=18 && i<41,run:i<36} : {use:true};
      g.step(1/30,input);
      g.drainEvents();
    }
    assert.ok(!g.state.failed && g.validate(g.state));
    assert.equal(sha(g.exportSave()),row.stateSha256);
  }
});
