import test from 'node:test';
import assert from 'node:assert/strict';
import { readXenoTrialsManifestV258 as read, renderXenoTrialsManifestV258 as render,
  followXenoTrialsManifestV258 as follow } from '../src/xeno-trials-manifest-ui-v258.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V258 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V258 as files,
  XENO_TRIALS_MANIFEST_GROUPS_V258 as groups } from '../src/xeno-trials-character-routes-v258.js';
import { settleXenoTrialsActivityV258 as settle } from '../src/xeno-trials-character-route-modes-v258.js';
import { createXenoTrialsProgressV96 as fresh } from '../src/xeno-trials-progress-v96.js';
import { terminal } from './xeno-trials-character-route-test-host.mjs';

const key = 'characterRoutesClearedV258';
const ids = route => route.chapters.map(c => c.id);
const filled = list => ({ modesV119: { [key]: Object.fromEntries(list.map(route => [route.id, ids(route)])) } });

test('the shuttle opens the nine inaugural stops without requiring a recruitment or showing sealed readings', () => {
  const profile = fresh(), board = read(profile);
  assert.deepEqual([board.visited,board.totalSites,board.available.length,board.chapters],[0,132,69,48]);
  assert.equal(board.next.id,files[0].id);
  assert.deepEqual(board.available.slice(0,9).map(s=>s.stage.id),files.slice(0,9).map(f=>f.chapters[0].stageId));
  for (const lang of ['fr','en']) {
    const html = render(profile,lang);
    assert.equal(html.match(/data-manifest-route=/g).length,13);
    assert.equal(html.match(/<option /g).length,69);
    for (const file of files) for (const c of file.chapters.slice(1)) {
      assert.ok(!html.includes(c.id));
      assert.ok(!html.includes(c.event) && !html.includes(c.eventEn));
    }
    assert.match(html,lang==='en'? /Eight names on board/ : /Huit noms à bord/);
  }
});

test('the register ignores foreign, sparse, out-of-order and duplicate readings, regardless of unlocked models', () => {
  const first=files[0], second=files[1];
  const state = { ...fresh(), unlocked:files.map(r=>r.fighterId) };
  const modes=state.modesV119;
  for (const values of [ids(second), ids(first).reverse(), [null,ids(first)[1]], 'won', new Array(4)]) {
    modes[key] = { [first.id]:values, missing:ids(second) };
    assert.equal(read(state).visited,0);
  }
  modes[key] = { [first.id]:[ids(first)[0],ids(first)[0]], [second.id]:ids(second).slice(0,2) };
  const board = read(state);
  assert.deepEqual([board.visited,board.victories,board.complete],[3,3,0]);
  assert.equal(board.next.id,second.id);
  assert.equal(board.available.at(-1).won,true);
});

test('each group needs four completed files, and the terminal closes the case only after the final one', () => {
  const partial=filled(files.slice(0,4));
  for (const en of [false,true]) {
    const lang = en?'en':'fr', column = en?'conclusionEn':'conclusion';
    const html = render(partial,lang);
    for (const [i,group] of groups.entries()) assert.equal(html.includes(group[column]), i===0);
    const complete = render(filled(files),lang);
    assert.equal(complete.match(/data-manifest-route=/g).length,12);
    assert.match(complete,en?/Manifest restored/ : /Manifeste reconstitué/);
  }
  const board = read(filled(files));
  assert.deepEqual([board.visited,board.victories,board.complete,board.next],[48,48,12,undefined]);
});

test('all series contribute to the same unique arena total, preserved by JSON round trip', () => {
  // Catalog fixture. Mode receipts exercise every prefix without playing the older duels.
  const profile = fresh();
  for (const route of routes) for (const {branch,id} of route.chapters) {
    profile.modesV119 = settle(profile.modesV119, {activityV119:{branch,id}}, {winner:'player'}).modes;
  }
  const board = read(JSON.parse(JSON.stringify(profile)));
  assert.equal(board.visited,132);
  assert.equal(new Set(board.available.map(a=>a.stage.id)).size,132);
  assert.ok(board.available.every(a=>a.won && a.chapter.open && a.chapter.cleared));
});

function host(profile, dataset) {
  const { ui, el } = terminal(profile);
  ui.chooseBranchV119('character-routes');
  ui.renderActivitiesV119(ui.state());
  const panel = el('manifest'), button={dataset};
  panel.open = true;
  panel.contains = b => b===button;
  const select = {};
  panel.querySelector = () => select;
  let focused;
  el('activity-board').querySelector = selector => ({ focus() { focused=selector; } });
  return { ui,el,panel,button,select,focused:()=>focused };
}

test('destination finder directs keyboard focus to the exact open chapter without starting a match', () => {
  const profile=fresh(), before=structuredClone(profile);
  const {ui,panel,button,select,focused} = host(profile,{manifestSite:''});
  const closed = files[0].chapters[1];
  select.value = 'missing';
  assert.equal(follow(ui,button),false);
  for (const entry of read(profile).available) {
    panel.open = true;
    select.value = entry.stage.id;
    assert.equal(follow(ui,button),true);
    assert.equal(ui.characterRouteV232,entry.route.id);
    assert.equal(focused(), '[data-xt-activity="'+entry.chapter.id+'"]');
    assert.notEqual(entry.chapter.id,closed.id);
    assert.equal(ui.activityV119,null);
    assert.equal(panel.open,false);
  }
  assert.deepEqual(profile,before);
});

test('only active route controls can follow a record and pending progress takes priority', () => {
  const {ui,el,panel,button} = host(fresh(),{manifestRoute:files[0].id});
  const get = ui.state.bind(ui);
  ui.state = () => ({...get(),pending:{}});
  assert.equal(follow(ui,button),false);
  assert.match(render(ui.state(),'fr'),/data-manifest-site disabled/);
  ui.state = get;
  assert.equal(follow(ui,{...button}),false);
  for (const [k,v] of [['active',false],['branchV119','horde'],['canCommit',()=>false],['isRunning',()=>true],
      ['selectionStep','combat'],['unsavedResult',{}],['activityV119',{}]]) {
    const old = ui[k]; ui[k] = v;
    assert.equal(follow(ui,button),false,k);
    ui[k] = old;
  }
  panel.open=false;
  assert.equal(follow(ui,button),false);
  panel.open=true;
  button.dataset.manifestRoute = routes[0].id;
  assert.equal(follow(ui,button),false);
  button.dataset.manifestRoute = files[1].id;
  assert.ok(follow(ui,button));
  assert.equal(el('character-route-select').value,files[1].id);
  assert.ok(!panel.open);
});
