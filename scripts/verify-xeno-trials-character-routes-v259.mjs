import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { XENO_TRIALS_CHARACTER_ROUTES_V258 as prior } from '../src/xeno-trials-character-routes-v258.js';
import { XENO_TRIALS_CHARACTER_ROUTES_V259 as routes, XENO_TRIALS_NEW_CHARACTER_ROUTES_V259 as files,
  XENO_TRIALS_RELAY_LINES_V259 as lines, getXenoTrialsCharacterRouteViewV259 as view,
  normalizeXenoTrialsCharacterRouteClearsV259 as normalize } from '../src/xeno-trials-character-routes-v259.js';
import { settleXenoTrialsActivityV259 as settle, resolveXenoTrialsActivityV259 as resolve } from '../src/xeno-trials-character-route-modes-v259.js';
import { XENO_TRIALS_FIGHTERS_V96 as roster, XENO_TRIALS_STAGES_V96 as stages, XENO_TRIALS_FACTIONS_V96 as factions } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as start,
  normalizeXenoTrialsProgressV96 as load, abandonXenoTrialsV96 as abandon } from '../src/xeno-trials-progress-v96.js';
import { createStandaloneTrialsStore as store } from '../src/xeno-trials-standalone-save.js';
import { createXenoTrialsMatchV96 as create } from '../src/xeno-trials-engine-v96.js';
import { displayXenoTrialsRouteEntryV231 as card } from '../src/xeno-trials-character-route-ui-v231.js';
import { verifyRoutePicker, verifyNativeRoute } from './xeno-trials-character-route-test-host.mjs';

const key='characterRoutesClearedV259';
const ticket = c=>({playerId:c.forcedPlayerId,activityV119:{branch:c.branch,id:c.id}});
const ids = list=>list.map(c=>c.id);
const all = files.flatMap(r=>r.chapters);

test('Relay adds exactly one four-chapter file for every previously unrepresented model',()=>{
  assert.deepEqual(routes.slice(0,126),prior);
  assert.deepEqual(files.map(r=>r.fighterId),roster.filter(f=>!prior.some(r=>r.fighterId===f.id)).map(f=>f.id));
  assert.deepEqual(lines.map(l=>l.files.length),[19,19,19,19]);
  assert.equal(all.length,304);
  assert.equal(new Set(ids(routes)).size,202);
  assert.equal(new Set(routes.flatMap(r=>ids(r.chapters))).size,808);
  assert.deepEqual(new Set(routes.map(r=>r.fighterId)),new Set(ids(roster)));
  const startSites = data=>new Set(data.map(r=>r.chapters[0].stageId));
  assert.equal(startSites(prior).size,69);
  assert.deepEqual(startSites(routes),new Set(ids(stages)));
});

for (const line of lines) test('Relay '+line.id+' · localized evidence, valid loans and distinct matchups',()=>{
  const chapters=line.files.flatMap(r=>r.chapters);
  for (const field of ['title','titleEn','briefing','briefingEn','event','eventEn'])
    assert.equal(new Set(chapters.map(c=>c[field].trim())).size,76,field);
  for (const r of line.files) {
    assert.ok(r.sourceWork && r.sourceUrls.every(file=>existsSync(file)),r.id);
    for (const field of ['label','prologue','epilogue']) assert.ok(r[field]?.trim() && r[field+'En']?.trim());
    assert.deepEqual(r.chapters.map(c=>c.reward),[120,160,200,300]);
    assert.deepEqual(r.chapters.map(c=>c.difficulty),['easy','normal','normal','hard']);
    for (const field of ['stageId','opponentId']) assert.equal(new Set(r.chapters.map(c=>c[field])).size,4,r.id);
    for (const [i,c] of r.chapters.entries()) {
      assert.equal(c.id,'xt259-'+r.id+'-'+(i+1));
      assert.ok(c.id.length<=64);
      assert.ok(Object.isFrozen(c) && Object.isFrozen(c.rules));
      assert.ok(factions.find(f=>f.id===c.factionId)?.roster.includes(c.opponentId),c.id);
      assert.notEqual(c.opponentId,r.fighterId);
      assert.equal(c.forcedPlayerId,r.fighterId);
      assert.equal(c.unlockId,i===3?r.fighterId:undefined);
      assert.ok(stages.some(s=>s.id===c.stageId),c.id);
    }
  }
});

test('The native picker, loan and launch controls resolve all 202 dossiers',()=>verifyRoutePicker(routes));

test('808 real match configurations and full progress survive a native export and reload',()=>{
  // Catalog exercise. Only the fixture for the preceding receipts is synthetic.
  let modes=fresh().modesV119;
  for (const route of routes) for (const c of route.chapters) {
    const req=ticket(c), opened=start({...fresh(),modesV119:modes},req);
    assert.ok(opened.applied,c.id);
    const loaded=load(opened.state);
    assert.deepEqual(loaded.pending?.config,opened.config,c.id);
    const match=create(loaded.pending.config);
    assert.deepEqual(ids(match.fighters),[route.fighterId,c.opponentId],c.id);
    assert.equal(match.config.stageId,c.stageId);
    assert.equal(match.config.factionId,c.factionId);
    assert.equal(match.config.difficulty,c.difficulty);
    if (files.includes(route)) {
      assert.equal(match.config.roundsToWin,2);
      assert.equal(match.config.roundSeconds,c.rules.timeLimitSeconds);
      assert.deepEqual(match.config.rulesV119,{initialHp:null,noSpecial:false,specialLockSeconds:0,goal:'eliminate',...c.rules});
      assert.equal(settle(modes,opened.config,{winner:'opponent'}).receipt.bonus,0);
    }
    const paid=settle(modes,opened.config,{winner:'player'});
    modes=paid.modes;
    if (files.includes(route)) {
      assert.equal(paid.receipt.bonus,c.reward);
      const repeated=settle(modes,opened.config,{winner:'player'});
      assert.equal(repeated.receipt.bonus,0);
      assert.equal(repeated.receipt.unlockId,null);
    }
  }
  const memory=()=>store({ getItem:()=>null, setItem(){} });
  const a=memory(), b=memory();
  a.commitProgress({...fresh(),modesV119:modes});
  b.importBackup(a.exportBackup());
  for (const r of routes) assert.equal(view(r.id,b.progress().modesV119).clearedCount,4,r.id);
});

test('All Relay chapters are sequential, bilingual and shielded from forged or sparse receipts',()=>{
  for (const r of files) {
    const [first,second,third]=r.chapters;
    assert.equal(start(fresh(),ticket(second)).applied,false);
    assert.equal(start(fresh(),{...ticket(first),playerId:first.opponentId}).applied,false);
    assert.deepEqual(normalize({[r.id]:[first.id,third.id]}),{[r.id]:[first.id]});
    assert.deepEqual(normalize(Object.create({[r.id]:ids(r.chapters)})),{});
    const opened=start(fresh(),ticket(first));
    const forged=structuredClone(opened.state);
    forged.pending.config.stageId=second.stageId;
    assert.equal(load(forged).pending,null);
    const stopped=abandon(opened.state);
    assert.deepEqual(stopped.state.unlocked,fresh().unlocked);
    assert.equal(view(r.id,stopped.state.modesV119).clearedCount,0);
    for (let n=0;n<=4;n++) {
      const modes={[key]:{[r.id]:ids(r.chapters).slice(0,n)}};
      const data=view(r.id,modes);
      assert.equal(data.nextChapterId,r.chapters[n]?.id ?? null);
      for (const [i,c] of data.chapters.entries()) {
        assert.equal(!!resolve(ticket(c).activityV119,modes),i<=n);
        for (const lang of ['fr','en']) {
          const shown=card(c,lang);
          if (i<=n) assert.equal(shown.title,lang==='fr'?c.title:c.titleEn);
          else assert.deepEqual([shown.stageId,shown.opponentId,shown.event],[null,null,'']);
        }
      }
    }
  }
});

test('A fresh Relay dossier plays through four CPU duels and pays a single unlock after reload',()=>{
  verifyNativeRoute(files[0],view,key);
});
