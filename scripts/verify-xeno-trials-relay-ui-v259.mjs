import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_CHARACTER_ROUTES_V259 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V259 as files,
  XENO_TRIALS_RELAY_LINES_V259 as lines } from '../src/xeno-trials-character-routes-v259.js';
import { readXenoTrialsRelayV259 as read, getXenoTrialsRelayViewsV259 as views,
  renderXenoTrialsRelayV259 as render } from '../src/xeno-trials-relay-ui-v259.js';
import { readXenoTrialsManifestV258 as manifest, followXenoTrialsManifestV258 as follow } from '../src/xeno-trials-manifest-ui-v258.js';
import { createXenoTrialsProgressV96 as fresh } from '../src/xeno-trials-progress-v96.js';
import { settleXenoTrialsActivityV259 as settle } from '../src/xeno-trials-character-route-modes-v259.js';
import { terminal } from './xeno-trials-character-route-test-host.mjs';

const fill = (profile,r,n=4) => {
  profile.modesV119.characterRoutesClearedV259 ??= {};
  profile.modesV119.characterRoutesClearedV259[r.id]=r.chapters.slice(0,n).map(c=>c.id);
};

test('All 132 missing-stamp jumps target different opening chapters in exactly 132 steps',()=>{
  const profile=fresh(), places=new Set();
  for (let i=0;i<132;i++) {
    const board=read(profile);
    const c=board.next.chapters[0];
    assert.ok(c.open && !c.cleared && !places.has(c.stageId));
    assert.equal(board.visited,i);
    places.add(c.stageId);
    profile.modesV119=settle(profile.modesV119,{activityV119:{branch:c.branch,id:c.id}},{winner:'player'}).modes;
  }
  const board=read(profile);
  assert.deepEqual([board.visited,board.won,board.next],[132,132,undefined]);
  assert.ok(manifest(profile,views(profile)).available.every(a=>a.won));
  assert.match(render(profile,'en'),/All arenas won/);
});

test('The directory paginates 202 unique routes, including the entire previous catalog',()=>{
  const profile=fresh();
  for (const [scope,total] of [['relay',76],['all',202],...lines.map(l=>[l.id,19])]) {
    const matches=new Set(), {pages,size}=read(profile,{scope});
    assert.equal(size,total);
    for (let page=0;page<pages;page++) for (const {route,chapter} of read(profile,{scope,page}).entries) {
      assert.ok(chapter.open && chapter.id===route.chapters[0].id);
      matches.add(route.id);
    }
    assert.equal(matches.size,total);
    if (scope==='all') assert.deepEqual(matches,new Set(routes.map(r=>r.id)));
  }
});

test('A query cannot expose a sealed title. Progress filters survive a partial save',()=>{
  const profile=fresh(), first=files[0], second=first.chapters[1];
  const query=second.titleEn;
  assert.ok(!read(profile,{query}).entries.some(e=>e.chapter.id===second.id));
  fill(profile,first,1);
  assert.ok(read(profile,{query}).entries.some(e=>e.chapter.id===second.id));
  fill(profile,files[1],3);
  fill(profile,files[2]);
  for (const [state,n] of [['started',2],['final',1],['new',73],['done',1]]) assert.equal(read(profile,{state}).size,n);
  assert.match(render(profile,'fr',{query:'"><bad>'}),/value="&quot;&gt;&lt;bad&gt;"/);
  assert.equal(read(profile,{query:'sonnerie de cabine'}).entries[0].chapter.id,first.chapters[0].id);
  assert.ok(read(profile,{query:'albinos'}).size);
});

test('Each line depends on 19 complete files. Final testimony requires every line in both languages',()=>{
  const profile=fresh();
  for (const [i,l] of lines.entries()) {
    for (const r of l.files) fill(profile,r);
    for (const lang of ['fr','en']) {
      const html=render(profile,lang);
      assert.equal((html.match(/data-relay-finding/g)||[]).length,i+1);
      assert.equal(html.includes('data-relay-end'),i===3);
    }
  }
  assert.equal(read(profile).relayWon,304);
  const partial=profile.modesV119.characterRoutesClearedV259[files[0].id];
  partial.splice(1,1);
  assert.equal(read(profile).relayWon,301);
  assert.doesNotMatch(render(profile,'fr'),/data-relay-end/);
});

test('Only a visible open Relay card can move focus. No action issues a ticket or grants a loan',()=>{
  const profile=fresh(), before=structuredClone(profile), {ui,el}=terminal(profile);
  ui.chooseBranchV119('character-routes');
  const panel=el('relay'), button={dataset:{}}, target={closest:()=>button};
  panel.contains=b=>b===button;
  panel.open=true;
  let focus;
  el('activity-board').querySelector=s=>({focus(){focus=s;}});
  button.dataset.relayChapter=files[0].chapters[1].id;
  panel.click({target});
  assert.equal(focus,undefined);
  button.dataset.relayChapter=files[0].chapters[0].id;
  const get=ui.state.bind(ui);
  ui.state=()=>({...get(),pending:{}});
  panel.click({target});
  assert.equal(focus,undefined);
  ui.state=get;
  panel.click({target});
  assert.equal(focus,'[data-xt-activity="'+button.dataset.relayChapter+'"]');
  assert.equal(ui.activityV119,null);
  assert.deepEqual(profile,before);
});

test('Manifest links also resolve the 63 new destinations from the live roster',()=>{
  const profile=fresh(), {ui,el}=terminal(profile);
  ui.chooseBranchV119('character-routes');
  const panel=el('manifest'), button={dataset:{manifestSite:''}};
  panel.contains=b=>b===button;
  const select={};
  panel.querySelector=()=>select;
  let focus;
  el('activity-board').querySelector=s=>({focus(){focus=s;}});
  const older=new Set(manifest(profile).available.map(a=>a.stage.id));
  const added=manifest(profile,views(profile)).available.filter(a=>!older.has(a.stage.id));
  assert.equal(added.length,63);
  for (const row of added) {
    panel.open=true;
    select.value=row.stage.id;
    assert.ok(follow(ui,button,views));
    assert.equal(focus,'[data-xt-activity="'+row.chapter.id+'"]');
  }
});

test('The signed archive needs every individual chapter, even after all Relay and arena stamps are complete',()=>{
  // Synthetic receipts let this boundary be tested independently of CPU balance.
  const profile=fresh();
  const claim=c=>{profile.modesV119=settle(profile.modesV119,{activityV119:{branch:c.branch,id:c.id}},{winner:'player'}).modes;};
  const last=routes[0].chapters.at(-1);
  for (const r of routes) for (const c of r.chapters) if (c!==last) claim(c);
  const before=read(profile);
  assert.deepEqual([before.completed,before.visited,before.won,before.relayWon],[201,132,807,304]);
  assert.doesNotMatch(render(profile,'fr'),/data-relay-archive/);
  claim(last);
  assert.match(render(profile,'fr'),/202 \/ 202 · Tous les dossiers sont clos/);
  assert.match(render(profile,'en'),/202 \/ 202 · All records closed/);
});
