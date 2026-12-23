// V188 bible §16.1, §38.12 — deciphering with a confidence index: murals (hold longer, know more), star map (blows cost signs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { tick } from './engine-host-v188.mjs';
import { annexRun, playMission, playStep } from './annex-play-v188.mjs';
import { DECIPHER_RULES_V188 as R, decipherConfidenceV188, decipherDebriefV188, decipherMapConfidenceV188 } from '../src/decipher-v188.js';
import { annexMissionSpecV188 } from '../src/annex-missions-v188.js';

test('rules: the index grows, never reaches certainty, and blows lower the map', () => {
  assert.equal(decipherConfidenceV188(0), 0); assert.equal(decipherConfidenceV188(1), R.quick); assert.equal(decipherConfidenceV188(9), R.full); assert.ok(R.full < 100);
  assert.equal(decipherMapConfidenceV188(0), R.map); assert.equal(decipherMapConfidenceV188(3), 61); assert.equal(decipherMapConfidenceV188(50), R.floor);
});
test('murals: letting go early gives the general sense, staying gives more; the debriefing tells which', async () => {
  const read = async patient => { const run = await annexRun('builders-3-2-fresques'), { engine, m, at, place, clear, key } = run;
    for (const mural of ['m1', 'm2', 'm3']) { const step = engine.annexOpenStepV188(); assert.equal(step.key, mural); clear(); place(at(step.at)); tick(engine, .05); key(true); engine.interact(engine.player);
      for (let t = 0; t < (patient ? 7.6 : 3.3); t += .1) { clear(); tick(engine, .1, 30); if (!patient && t > 1 && t < 3) assert.match(engine.getInteractionPrompt(engine.player), /CONFIANCE \d+ %|CONFIDENCE \d+ %/); }
      if (!patient) assert.ok(!m.progress.done.includes(mural), 'still reading while the key is down'); key(false); tick(engine, .1); assert.ok(m.progress.done.includes(mural) || m.phase > 0); }
    playMission(run); return engine.annexMissionResultV188().record; };
  const quick = await read(false), full = await read(true); assert.ok(quick.confidence >= R.quick && quick.confidence < R.low, String(quick.confidence)); assert.equal(full.confidence, R.full);
  const text = annexMissionSpecV188('builders-3-2-fresques').returned; assert.match(decipherDebriefV188('builders-3-2-fresques', text.fr, full, 'fr'), /traduction : 91 %.*« si »/s); assert.match(decipherDebriefV188('builders-3-2-fresques', text.en, quick, 'en'), new RegExp(`confidence: ${quick.confidence}%.*not certain`, 's')); assert.equal(decipherDebriefV188('builders-3-2-fresques', text.fr, {}, 'fr'), text.fr);
});
test('star map: each blow taken while DAVID-8R reads costs signs', async () => {
  const run = await annexRun('builders-1-4-pilote'), { engine, m, at, place, clear } = run; while (engine.annexOpenStepV188().kind !== 'defend') playStep(run); const step = engine.annexOpenStepV188();
  for (let i = 0; i < 2; i++) { clear(); place(at(step.at)); tick(engine, 1.4, 30); engine.player.invulnerableUntil = 0; engine.player.invulnerable = 0; engine.damagePlayer(engine.player, 5, { source: 'enemy' }); }
  assert.equal(m.runtime.defence.hits, 2); playMission(run); assert.equal(engine.annexMissionResultV188().record.confidence, decipherMapConfidenceV188(2));
  assert.match(decipherDebriefV188('builders-1-4-pilote', annexMissionSpecV188('builders-1-4-pilote').returned.fr, { confidence: 88 }), /88 %.*ampoules/s);
});
