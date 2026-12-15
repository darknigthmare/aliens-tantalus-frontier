import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V264 as frames } from '../src/xeno-trials-painted-atlas-v264.js';
import { play } from './xeno-trials-runtime-checks-v265.mjs';

for (const slot of [0, 1]) {
  for (const [id, kind] of [['import-engineer-wararmor', 'light'], ['import-engineer-woman', 'heavy'],
    ['import-green-alien-king', 'light'], ['import-alien-king-from-alien-extemrination', 'low'],
    ['import-xeno-kingrogue', 'low'], ['import-xeno-spacejokeygiant', 'anti-air']]) {
    const fallback = kind === 'heavy';
    test(`V264 P${slot + 1} ${id} ${kind} in play and pause${fallback ? ' with and without the sheet' : ''}`, async t => {
      const baseline = await play(t, frames, id, kind, slot);
      if (fallback) assert.deepEqual(await play(t, frames, id, kind, slot, true), baseline);
    });
  }
}
