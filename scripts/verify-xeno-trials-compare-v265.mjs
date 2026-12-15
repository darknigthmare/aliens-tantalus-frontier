import test from 'node:test';
import assert from 'node:assert/strict';
import { compareXenoTrialsMotionsV265 as compare } from '../src/xeno-trials-motion-compare-v265.js';
import { prepareXenoTrialsMotionV264 as prepare } from '../src/xeno-trials-motion-v264.js';
import { getXenoTrialsStrikeCoverageV265 as roster } from '../src/xeno-trials-strike-v265.js';

const attack = (id, kind) => prepare({ id }, kind, new Map());
test('comparison stops independently and never samples the end of a clip', () => {
  const a = attack('mecha', 'heavy'), b = attack('cryo-joe', 'light');
  assert.equal(compare(null, b), null);
  assert.equal(compare(a, null), null);
  assert.ok(a.duration > b.duration);
  const pair = compare(a, b);
  assert.equal(pair.duration, a.duration);
  assert.equal(pair.readyDelta, a.duration - b.duration);
  assert.equal(pair.startupDelta, a.times[0] - b.times[0]);
  assert.equal(compare(b,a).readyDelta, -pair.readyDelta);
  assert.equal(compare(a,a).startupDelta, 0);
  for (const ms of [-1, a.duration+1, NaN, Infinity, null]) assert.equal(pair.at(ms), null);
  assert.equal(pair.at(b.duration)[0].ready, false);
  assert.deepEqual(pair.at(b.duration)[1], { ready: true, phase: -1, sample: b.duration-1 });
  assert.ok(pair.at(a.duration).every(p => p.ready && p.phase === -1));
});

test('all 812 previews stay on the correct phase on both sides of every boundary', () => {
  const other = attack('afe2-huntsman', 'heavy');
  let visits = 0;
  for (const model of roster()) for (const kind of ['light', 'heavy', 'low', 'anti-air']) {
    const clip = prepare(model, kind, new Map()), pair = compare(clip, other);
    const [start, active] = clip.times;
    for (const [i, t] of [0, start, start + active].entries()) {
      for (const ms of [t, t + clip.times[i] - 1]) {
        const [a,b] = pair.at(ms);
        assert.deepEqual(a, { ready:false, phase:i, sample:ms });
        assert.equal(b.phase, other.phaseAt(ms));
        assert.ok(b.sample < other.duration);
      }
    }
    visits++;
  }
  assert.equal(visits,812);
});
