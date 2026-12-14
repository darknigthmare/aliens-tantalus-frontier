import test from 'node:test';
import assert from 'node:assert/strict';
import { readXenoTrialsEchoV257 as read, renderXenoTrialsEchoV257 as render,
  sampleXenoTrialsEchoV257 as sample, followXenoTrialsEchoV257 as follow } from '../src/xeno-trials-echo-ui-v257.js';
import { XENO_TRIALS_ECHO_GROUPS_V257 as groups, XENO_TRIALS_NEW_CHARACTER_ROUTES_V257 as files } from '../src/xeno-trials-character-routes-v257.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
const id = name => files.find(route => route.id === name);
const keys = (route, n) => route.chapters.slice(0, n).map(ch => ch.id);
const unlock = entries => ({ modesV119: { characterRoutesClearedV257: Object.fromEntries(entries.map(([file,n]) => [file.id, keys(file,n)])) } });
const first = groups.map(g => id(g.routeIds[0]));
const open = unlock(first.map(file => [file,1]));
const correct = [2,4,1,3];

test('Écho • an empty profile sees every dossier but no timestamps or classified text', () => {
  const board = read({});
  assert.deepEqual([board.total, board.chapters, board.closed, board.victories], [24,96,0,0]);
  assert.equal(board.next.id, first[0].id);
  for (const lang of ['fr','en']) {
    const html = render({}, lang);
    assert.equal(html.match(/data-complete="false"/g).length,24);
    assert.doesNotMatch(html,/03∶17∶\d|data-echo-key|manifest|undefined/);
    assert.ok(html.includes(lang === 'fr' ? 'La minute manquante' : 'The missing minute'));
    for (const g of groups) assert.ok(!html.includes(g.conclusion) && !html.includes(g.conclusionEn));
  }
});

test('Écho • only an ordered local prefix grants readings, not a roster unlock or inherited data', () => {
  const p = unlock([[first[1],1],[first[2],3]]);
  const save = p.modesV119.characterRoutesClearedV257;
  Object.setPrototypeOf(save, { [first[0].id]:keys(first[0],4) });
  save[first[3].id] = keys(first[1],4);
  save[first[1].id].push(first[1].chapters[3].id);
  p.unlocked = files.map(f => f.fighterId);
  const b = read(p);
  assert.deepEqual(b.channels.map(c=>c.second),[null,12,57,null]);
  assert.equal(b.next.id,first[2].id);
  assert.equal(b.victories,4);
  assert.ok(!sample(b,correct,'en').solved);
  assert.ok(!render(p).includes('data-echo-key'));
});

test('Écho • all 24 timestamp permutations, holes and repeats reject any shortcut', () => {
  const b = read(open), before = JSON.stringify(b);
  const walk = (path, rest) => rest.length ? rest.flatMap(n=>walk([...path,n],rest.filter(x=>x!==n))) : [path];
  const all = walk([],[1,2,3,4]);
  assert.equal(all.length,24);
  assert.deepEqual(all.filter(p=>sample(b,p).solved),[correct]);
  for (const bad of [[2,2],[2,4,3],['2'],[2, ,1,3],new Array(4),[...correct,4],null]) {
    const result = sample(b,bad);
    assert.ok(!result.valid && !result.solved && !result.accepted.length);
    assert.doesNotMatch(result.message,/manifeste/);
  }
  assert.match(sample(b,correct).message,/manifeste de la navette/);
  assert.match(sample(b,correct,'en').message,/outgoing shuttle manifest/);
  assert.equal(JSON.stringify(b),before);
});

test('Écho • the four conclusions require six completed routes each, no cross-channel benefit', () => {
  const p = unlock(groups[1].routeIds.map(k=>[id(k),4]));
  const board = read(p,'en');
  assert.deepEqual(board.channels.map(c=>c.conclusion),['',groups[1].conclusionEn,'','']);
  assert.equal(board.closed,6);
  const full = read(unlock(files.map(f=>[f,4])));
  assert.equal(full.next,undefined);
  assert.equal(full.closed,24);
  assert.equal(full.victories,96);
});

test('Écho • a simulated DOM can select a dossier without starting it, and cannot disturb a pending fight', () => {
  const op = {dataset:{echoRoute:first[1].id}};
  const echo = {open:true,contains:x=>x===op};
  const elements = {echo, evidence:{}, council:{}, recorder:{}, shift:{}, 'character-route-picker':{},
    'character-route-select':{focus(){this.focused=true;}}};
  const p = {pending:{config:{}}};
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {active:true,selecting:false,
    selectionStep:'activities',branchV119:'character-routes',canCommit:()=>true,isRunning:()=>false,
    el:k=>elements[k],state:()=>p,renderActivitiesV119:view=>assert.equal(view,p)});
  assert.equal(follow(ui,op),false);
  assert.equal(render(p).split(' disabled').length-1,25);
  delete p.pending;
  for (const [prop,value] of [['active',false],['selectionStep','combat'],['isRunning',()=>true],
    ['activityV119',{}],['unsavedResult',{}],['branchV119','horde'],['canCommit',()=>false]]) {
    const prior=ui[prop];ui[prop]=value;assert.equal(follow(ui,op),false);ui[prop]=prior;
  }
  assert.equal(follow(ui,{...op}),false);
  assert.equal(follow(ui,op),true);
  assert.equal(ui.characterRouteV232,first[1].id);
  assert.ok(elements['character-route-select'].focused);
  assert.equal(echo.open,false);
  assert.deepEqual(p,{});
});
