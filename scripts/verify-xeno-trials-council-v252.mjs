import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V252 as routes } from '../src/xeno-trials-character-routes-v252.js';
import { createXenoTrialsProgressV96 as fresh } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96 as start, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as tick } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsCouncilV252 as read, getXenoTrialsCouncilLeadV252 as lead,
  getXenoTrialsCouncilMatchV252 as match, renderXenoTrialsCouncilV252 as render } from '../src/xeno-trials-council-v252.js';
import { createStandaloneTrialsStore } from '../src/xeno-trials-standalone-save.js';
import { terminal } from './xeno-trials-character-route-test-host.mjs';

function profile(counts) {
  const data = fresh(), cleared = data.modesV119.characterRoutesClearedV252 = {};
  counts.forEach((n, index) => {
    const route = routes[index];
    cleared[route.id] = route.chapters.slice(0, n).map(chapter => chapter.id);
    if (n === route.chapters.length) data.unlocked.push(route.fighterId);
  });
  return data;
}
const complete = () => profile(routes.map(() => 4));

test('the public identity roster cannot reveal an undiscovered pairing, stage or outcome, even in markup', () => {
  const data = fresh();
  data.unlocked = complete().unlocked;
  for (const language of ['fr', 'en']) {
    const secret = read(complete(), language);
    for (const before of [data, profile([1]), profile([4, 3])]) {
      const markup = render(before, language);
      const publicView = JSON.stringify(read(before, language)) + markup;
      for (const row of secret.cases) {
        for (const clue of [row.text, row.title, row.pair]) assert.ok(!publicView.includes(clue));
      }
      assert.ok(!/data-xt-council-play|xt190-|xt252-|<img|<audio|Audience finale|Final hearing/.test(markup));
      assert.equal(match(before, '1'), null);
    }
  }
  assert.equal(read(data).cases[0].status, 'sealed');
  assert.equal(read(profile([1])).cases[0].status, 'trace');
  assert.equal(read(profile([4, 4])).cases[0].status, 'open');
});

test('a lead resumes the furthest incomplete record, respects chapter order and cannot grant a loan', () => {
  assert.equal(lead(fresh(), '1'), routes[0].id);
  assert.equal(lead(profile([1, 2]), '1'), routes[1].id);
  assert.equal(lead(profile([1, 4]), '1'), routes[0].id);
  const data = complete();
  assert.equal(lead(data, '1'), null);
  data.unlocked = data.unlocked.filter(id => id !== routes[0].fighterId);
  assert.equal(match(data, '1'), null);
  assert.equal(match(data, '5'), null);
  assert.ok(match(data, '2'));
  data.modesV119.characterRoutesClearedV252[routes[1].id].shift();
  assert.equal(lead(data, '1'), routes[1].id);
  assert.equal(read(data).cases[0].count, 4);
});

test('the council refuses invented slots, outstanding tickets and active series', () => {
  for (const slot of ['0', '01', ' 1', 1, [1], 'constructor', {}, '6', null]) {
    assert.equal(lead(fresh(), slot), null);
    assert.equal(match(complete(), slot), null);
  }
  for (const key of ['ticket', 'series']) {
    const data = complete();
    if (key === 'ticket') data.pending = {};
    else data.modesV119.challengeRun = {};
    assert.equal(match(data, '1'), null);
    assert.equal(match(data, '5'), null);
    assert.equal(lead(data, '1'), null);
    assert.match(render(data), /data-xt-council-play="5" disabled/);
  }
});

test('all four duels and the tag finale take real inputs and leave the profile unchanged', () => {
  const data = complete(), before = structuredClone(data);
  for (const slot of ['1', '2', '3', '4', '5']) {
    const config = match(data, slot);
    assert.equal(config.exhibitionV232.mode, slot === '5' ? 'tag' : 'duel');
    assert.equal(config.exhibitionV232.assists, slot === '5');
    assert.equal(config.activityV119, undefined);
    assert.deepEqual(config, match(data, slot));
    const duel = start(config), x = duel.fighters[0].x;
    for (let i = 0; i < 30; i++) step(duel, tick, { right: true }, null);
    assert.ok(duel.fighters[0].x > x);
    assert.equal(duel.config.playerId, config.playerId);
    assert.equal(duel.config.opponentId, config.opponentId);
    assert.equal(duel.config.stageId, config.stageId);
  }
  assert.deepEqual(data, before);
});

test('the terminal follows a lead only from the route list and rechecks actual progress for every click', async () => {
  const { ui, el } = terminal(profile([4, 1]));
  assert.equal(await ui.councilActionV252({ xtCouncilFollow: '1' }), false);
  assert.equal(ui.chooseBranchV119('character-routes'), true);
  assert.equal(await ui.councilActionV252({ xtCouncilPlay: '1' }), false);
  assert.equal(await ui.councilActionV252({ xtCouncilFollow: '1' }), true);
  assert.equal(el('character-route-select').value, routes[1].id);
  const sealed = el('activity-board').innerHTML.match(/<article [^>]*data-xt-sealed>[\s\S]*?<\/article>/g);
  assert.equal(sealed.length, 2);
  for (const card of sealed) {
    assert.doesNotMatch(card, /xt-activity-reward|class="primary"|<img|<audio|\bPV\b|secondes par manche/);
    assert.match(card, /data-xt-activity="[^"]+" disabled/);
  }
  assert.equal(el('council').open, false);
  ui.canCommit = () => false;
  assert.equal(await ui.councilActionV252({ xtCouncilFollow: '2' }), false);
});

test('backup restores every vote, but refuses a skipped or unrecognized chapter without replacing the current profile', () => {
  const store = createStandaloneTrialsStore({ getItem: () => null, setItem() {} });
  const backup = { ...store.profile(), progress: complete() };
  store.importBackup(JSON.stringify(backup));
  assert.equal(read(store.progress()).final, true);
  const broken = structuredClone(backup);
  broken.progress.modesV119.characterRoutesClearedV252[routes[3].id][2] = 'missing';
  assert.throws(() => store.importBackup(JSON.stringify(broken)), /profile-incompatible/);
  assert.equal(read(store.progress()).final, true);
});
