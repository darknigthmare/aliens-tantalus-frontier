import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import '../dlc/sea-of-sorrows/src/data.js';
import '../dlc/sea-of-sorrows/src/core.js';
import '../dlc/sea-of-sorrows/src/soundscape.js';
import '../dlc/sea-of-sorrows/src/render.js';
import '../dlc/sea-of-sorrows-visual/src/art-pack.js';
import '../dlc/sea-of-sorrows-visual/src/png-renderer.js';
import '../dlc/sea-of-sorrows-visual/src/site-feedback.js';

const read = file => readFileSync(new URL('../'+file, import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const {CueBus, site} = globalThis.SoSSoundscape;
const phases = ['start','lower','curl','return'];

function trench() {
  const g = new SoSCore.Game();
  g.state.objectiveIndex = SoSCore.objectiveOrder.indexOf('o07-02');
  g.enter('s21');
  Object.assign(g.p,{x:g.current.x,z:g.current.z});
  assert.equal(g.nearby().id,'o07-02');
  return g;
}

test('Le balisage émet une seule légende par mouvement, quel que soit le débit',()=>{
  for (const fps of [20,30,60,144]) {
    const game = trench(), bus = new CueBus(), cues = [];
    for (let i=0;i<3*fps;i++) {
      game.state.stats.time += 1/fps;
      game.advanceWork(1/fps);
      const saved = JSON.stringify(game.state);
      bus.update(game);
      assert.equal(JSON.stringify(game.state), saved);
      const batch = bus.drain();
      assert.ok(!batch.some(c=>c.kind==='work'));
      cues.push(...batch.filter(c=>c.kind==='excavator' && c.phase).map(c=>c.phase));
      const visible = bus.captionsAt(game.state.stats.time).filter(c=>c.kind==='excavator');
      assert.equal(visible.length,game.activeWork ? 1 : 0);
      if (game.activeWork) assert.equal(visible[0].phase,cues.at(-1));
    }
    assert.deepEqual(cues,phases);
    assert.equal(game.state.flags.dig_seen,true);
  }
});

test('Arrêt, reprise et changement de salle ne rejouent pas le début de la fouille',()=>{
  const game = trench(), bus = new CueBus();
  game.advanceWork(.8);
  bus.update(game);
  assert.equal(bus.drain()[0].phase,'lower');
  game.activeWork = null;
  bus.update(game);
  assert.equal(bus.drain()[0].phase,null);
  assert.equal(bus.captionsAt(0).length,0);
  game.advanceWork(.02);
  bus.update(game);
  assert.equal(bus.drain()[0].phase,'lower');
  bus.push('low',0);
  assert.equal(bus.captionsAt(0)[0].kind,'low');
  game.enter('s22');
  game.activeWork = {id:'another', label:'Autre opération'};
  bus.update(game);
  assert.deepEqual(bus.drain().map(c=>c.kind),['work']);
  assert.deepEqual(bus.captionsAt(0).map(c=>c.text),['Autre opération']);
});

test('Les quatre signaux correspondent aux échantillons PCM et aux légendes de Chromium',()=>{
  const {siteFeedback:r} = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_22.json'));
  assert.equal(sha(read('dlc/sea-of-sorrows-visual/src/site-feedback.js')),r.moduleSha256);
  assert.deepEqual(r.coverage,{before:0,after:4,total:4});
  assert.deepEqual(r.cases.map(c=>c.phase), phases);
  assert.deepEqual(r.errors,[]);
  assert.equal(r.sampleRate,48000);
  assert.equal(r.encoding,'PCM_S16LE');
  for (const key of ['sameState','muted','paused','audible','reducedMotion','completed','captionsCleared'])
    assert.equal(r.checks[key],true,key);
  const game = trench(), bus = new CueBus();
  for (const [i,record] of r.cases.entries()) {
    game.advanceWork([.2,.6,1,.9][i]);
    bus.update(game);
    const cue = bus.drain()[0];
    assert.deepEqual([cue.text,cue.phase],[record.caption,record.phase]);
    const pcm = site.samples(cue.phase,r.sampleRate);
    assert.equal(pcm.length,record.samples);
    const data = Buffer.alloc(2*pcm.length);
    let peak=0, squares=0;
    for (let i=0;i<pcm.length;i++) {
      const sample = Math.round(32767*pcm[i]);
      data.writeInt16LE(sample,2*i);
      peak=Math.max(peak,Math.abs(sample));
      squares+=sample*sample;
    }
    assert.equal(sha(data),record.sha256);
    assert.ok(Math.abs(peak/32767-record.peak)<1e-6 && record.peak<.2);
    assert.ok(Math.abs(Math.sqrt(squares/pcm.length)/32767-record.rms)<1e-6 && record.rms>.005);
  }
});
