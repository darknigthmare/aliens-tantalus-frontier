import assert from 'node:assert/strict';
import test from 'node:test';
import { getArbiterLogV251 } from '../src/xeno-trials-arbiter-log-v251.js';
import { XENO_TRIALS_CAMPAIGN_V119 as campaign, resolveXenoTrialsActivityV119 } from '../src/xeno-trials-modes-v119.js';
import { ARBITER_MISSIONS_V190 } from '../src/xeno-arbiter-campaign-v190.js';
import { createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';

test('isolated AB-40 readings track all 19 real briefings without awarding tickets or mission returns', () => {
  const progress = createXenoTrialsProgressV96();
  for (let i = 0; i <= campaign.length; i++) {
    const before = structuredClone(progress);
    const log = getArbiterLogV251(progress);
    const english = getArbiterLogV251(progress, 'en');
    assert.equal(log.completed, i);
    assert.equal(log.records.length, i === 19 ? 8 : 1 + Math.floor(i / 3));
    assert.equal(log.nextRecord, [3, 6, 9, 12, 15, 18, 19].find(n => n > i) ?? null);
    assert.deepEqual(log.records.map(r => r.id), english.records.map(r => r.id));
    assert.ok(log.records.every((r, j) => r.text !== english.records[j].text));
    assert.deepEqual(progress, before);
    if (i === campaign.length) {
      assert.deepEqual(log.records.slice(1, -1).map(r => r.id), ARBITER_MISSIONS_V190.map(m => m.id));
      assert.deepEqual(log.target, { branch: 'arbiter-archives' });
    } else {
      assert.equal(log.target.id, campaign[i].id);
      assert.equal(resolveXenoTrialsActivityV119(log.target, progress.modesV119)?.opponentId, campaign[i].opponentId);
      progress.modesV119.campaignCleared.push(campaign[i].id);
    }
  }
});

test('out-of-order records, duplicate wins, a pending fight or an active gauntlet cannot bypass progression', () => {
  const progress = createXenoTrialsProgressV96();
  progress.modesV119.campaignCleared = [...campaign.slice(1).map(m => m.id), campaign[2].id, 'unrecognized'];
  const log = getArbiterLogV251(progress);
  assert.equal(log.completed, 18);
  assert.equal(log.target.id, campaign[0].id);
  assert.equal(log.records.length, 1);
  assert.equal(getArbiterLogV251({ ...progress, pending: { matchId: 'xt96-1' } }).target, null);
  progress.modesV119.challengeRun = { id: 'gauntlet', bout: 1, playerId: 'runner' };
  assert.equal(getArbiterLogV251(progress).target, null);
});
