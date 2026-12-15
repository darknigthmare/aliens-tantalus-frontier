import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V265 as frames } from '../src/xeno-trials-painted-atlas-v265.js';
import { guard, play } from './xeno-trials-runtime-checks-v265.mjs';

// Drive both local input maps, including down + light and a jumping opponent.
for (const slot of [0, 1]) {
  for (const frame of frames.filter(f => f.kind === 'guard')) {
    const id = frame.fighterId;
    test(`V265 P${slot + 1} ${id} enters and releases its own guard`, t => guard(t, frame, slot));
    for (const kind of ['light', 'heavy', 'low', 'anti-air']) {
      test(`V265 P${slot + 1} ${id} ${kind} in play and inspection`, async t => {
        const result = await play(t, frames, id, kind, slot);
        if (kind === 'heavy') assert.deepEqual(await play(t, frames, id, kind, slot, true), result);
      });
    }
  }
}
