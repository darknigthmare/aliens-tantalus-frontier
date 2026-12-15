import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_FIGHTERS_V96 as fighters } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsStrikeCoverageV263 as coverage, getXenoTrialsStrikeDataV263 as strikes } from '../src/xeno-trials-strike-v263.js';
import { getXenoTrialsAttackV147 as attack } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 as defaults } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsProgressV96 as fresh } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsReplayPlayerV232 as player, prepareXenoTrialsReviewV263 as analyze,
  hashXenoTrialsReplayStateV232 as digest, XENO_TRIALS_REPLAY_RATES_V262 as rates } from '../src/xeno-trials-replay-v232.js';
import { createXenoTrialsHighlightIndexV263 as tracker, highlightLabelV263 as label, highlightDetailV263 as detail } from '../src/xeno-trials-highlights-v263.js';
import { createXenoTrialsTournamentSessionV233 as create, advanceXenoTrialsTournamentV260 as advance,
  getXenoTrialsTournamentReplayV262 as review } from '../src/xeno-trials-tournament-v233.js';

const context = { ownerId: 'standalone:signal-263', yieldFrame() {} };
const profile = fresh();
const settings = {
  nativeBracket: true, playerId: 'warrior', playerVariant: null, seed: 260, difficulty: 'easy',
  stageIds: ['containment-deck','reactor-ring','hive-vault'], roundsToWin: 1, roundSeconds: 15, record: false,
  opponents: ['runner','prowler','mantis','albino-runner','afe2-huntsman','panther','user-antilope']
    .map(id => ({ id, variant: null }))
};

async function generate(options = settings) {
  const before = digest(profile);
  const session = await advance(create(options,profile,context),profile,context);
  const untouched = digest(session);
  let index;
  const tape = await review(session,'qf-2',profile,{...context,onHighlightsV263: value => { index = value; }});
  assert.ok(tape?.complete);
  assert.equal(index.id,tape.id);
  assert.equal(digest(profile),before);
  assert.equal(digest(session),untouched);
  return {session,index,tape};
}
let pending;
const fixture = () => pending ??= generate();

test('The strike sheet follows each native definition, including signature heavy overrides', () => {
  for (const f of fighters) {
    const moves = strikes(f.id);
    assert.deepEqual(moves.map(move=>move.kind),['light','heavy','low','anti-air']);
    for (const {kind,times,cost} of moves) {
      const native = attack(f,kind,defaults[kind]);
      assert.deepEqual(times,[native.startup,native.active,native.recovery].map(x=>Math.round(1000*x)));
      assert.equal(cost,native.cost);
      assert.ok(times.every(x=>Number.isInteger(x)&&x>0));
      assert.ok(Number.isFinite(cost) && cost>=0);
    }
  }
  assert.deepEqual(strikes('nonexistent'),[]);
});

test('The four basic strikes are counted per playable variant and per phase across the two registries', () => {
  const old = coverage(true), current = coverage();
  assert.equal(old.length,203);
  assert.equal(old.flatMap(f=>f.actions).length,186);
  assert.deepEqual([0,1,2,3,4].map(n=>old.filter(x=>x.actions.length===n).length),[123,30,17,10,23]);
  assert.deepEqual(current.map(({id,variant})=>[id,variant]),old.map(({id,variant})=>[id,variant]));
  for (const [i,f] of current.entries()) {
    const previous = old[i].actions;
    assert.ok(previous.every(k=>f.actions.includes(k)));
    assert.equal(new Set(f.actions).size,previous.length>=2 ? 4 : previous.length,f.id);
  }
  assert.deepEqual(current.find(f=>f.id==='arachnoid'&&f.variant==='purple').actions,[]);
  assert.equal(current.flatMap(f=>f.actions).length,230);
});

test('Every marker from a verified tournament also resolves to the actual native event in archive playback',async()=>{
  const {index,tape,session} = await fixture();
  assert.ok(Object.isFrozen(index)&&Object.isFrozen(index.moments)&&index.moments.every(Object.isFrozen));
  assert.deepEqual(index,await analyze(tape,context));
  const read = player(tape,{index:true});
  assert.equal(read.getHighlightsV263(),null);
  const before = digest(tape);
  let last = 0;
  assert.ok(index.moments.some(m=>m.kind==='first'));
  assert.equal(index.moments.at(-1).kind,'end');
  for (const m of index.moments) {
    assert.ok(m.position>=last && m.from<=m.position && m.position<=m.to && m.to<=tape.operations);
    if (m.position>last) assert.ok(read.step(m.position-last));
    last=m.position;
    const state=read.getState();
    assert.equal(state.round,m.round);
    if (m.kind==='first'||m.kind==='peak') assert.ok(state.events.some(e=>['hit','guard-break'].includes(e.type)
      && e.damage===m.damage && e.attacker===m.side));
    if (m.kind==='first') {
      const player=m.side==='player'?1:2;
      assert.equal(detail(m,false),`J${player} inflige ${m.damage} dégâts`);
      assert.equal(detail(m,true),`P${player} dealt ${m.damage} damage`);
    }
    assert.match(label(m,false),/^M1 · \d+:\d\d · /);
    assert.match(label(m,true),/^R1 · \d+:\d\d · /);
  }
  assert.deepEqual(read.getHighlightsV263(),index);
  assert.equal(read.getDigest(),tape.finalHash);
  assert.equal(read.getVerdict().rewardEligible,false);
  assert.equal(digest(tape),before);
  let callbacks = 0;
  assert.equal(await review(session,'qf-2',profile,{...context,ownerId:'other',onHighlightsV263(){callbacks++;}}),null);
  assert.equal(callbacks,0);
});

test('A selected exchange stops on the same precise operation at all five rates and resumes to the same verdict',async()=>{
  const {tape,index} = await fixture();
  const mark = index.moments.find(m=>m.kind==='first');
  const expected=player(tape);
  assert.ok(expected.seek(mark.to));
  assert.ok(mark.from<mark.position && mark.position<mark.to && mark.to<tape.operations);
  for (const rate of rates) {
    const read = await analyze(tape,{...context,position:mark.from});
    assert.ok(read.setRate(rate));
    assert.equal(read.play(mark.from),false);
    assert.equal(read.play(tape.operations+1),false);
    assert.ok(read.play(mark.to));
    for(let i=0;i<500&&!read.getView().paused;i++) assert.ok(read.advanceTime(.17));
    assert.equal(read.getView().position,mark.to);
    assert.equal(read.getView().paused,true);
    assert.equal(read.getView().verified,false);
    assert.equal(read.getDigest(),expected.getDigest());
    assert.ok(read.play() && read.advance(tape.operations));
    assert.equal(read.getDigest(),tape.finalHash);
  }
  const back=await analyze(tape,{...context,position:mark.to-1});
  assert.ok(back.step());
  assert.equal(back.getDigest(),expected.getDigest());
});

test('Three native rounds include zero-time transitions exactly once and an exchange never leaks into the next round',async()=>{
  const opponents=[...settings.opponents];
  opponents.splice(1,2,{id:'synth-detonator',variant:null},{id:'import-game-afe2-exploder',variant:null});
  const {tape,index}=await generate({...settings,opponents,difficulty:'hard',seed:234});
  const starts=index.moments.filter(m=>m.kind==='start'), ends=index.moments.filter(m=>m.kind==='end');
  assert.deepEqual(starts.map(m=>m.round),[1,2,3]);
  assert.deepEqual(ends.map(m=>m.round),[1,2,3]);
  for(const mark of index.moments){
    assert.ok(mark.from>=starts[mark.round-1].position && mark.to<=ends[mark.round-1].position);
    if(mark.kind==='start'&&mark.round>1) assert.ok(mark.position>ends[mark.round-2].position);
  }
  assert.ok(Math.abs(ends.at(-1).seconds-tape.durationSeconds)<.00001);
  const again=player(tape,{index:true});
  assert.ok(again.seek(tape.operations));
  assert.deepEqual(again.getHighlightsV263(),index);
  assert.ok(again.restart());
  assert.equal(again.getHighlightsV263(),null);
});

test('Cancellation while suspended releases the job, rejects corrupt recordings and leaves the active viewer untouched',async()=>{
  const {tape}=await fixture();
  const original=player(tape), controller=new AbortController();
  assert.ok(original.seek(30));
  const before=original.getDigest(),updates=[];
  const result=analyze(tape,{signal:controller.signal,onProgress:(n,total)=>updates.push([n,total]),yieldFrame:()=>new Promise(()=>{})});
  controller.abort();
  await assert.rejects(result,{name:'AbortError'});
  assert.equal(updates.length,1);
  assert.equal(updates[0][1],tape.operations);
  assert.equal(original.getDigest(),before);
  assert.equal(await analyze({...tape,finalHash:'0'.repeat(64)},context),null);
  for(const position of [-1,0.5,tape.operations+1])assert.equal(await analyze(tape,{position}),null);
});

test('The event reducer keeps first, strongest, parry, switch, clash, break and stage change once despite a rolling log',()=>{
  // Unit fixture only. The full recordings above never inject combat events.
  const index=tracker({ id:'fixture',operations:10,runs:[[3,.1],['release','player',0],[6,.2]] });
  const events=[];
  for(const [i,type] of ['hit','parry-v208','hit','clash-end-v233','tag-auto-v232','tag-change-v232',
    'guard-break','stage-link-arrive-v239','hit','round-end'].entries()){
    events.push({id:i+1,type,damage:i===2?32:8,attacker:'player'});
    index.observe({events,serial:i+1},i+1);
  }
  const marks=index.finish().moments;
  assert.deepEqual(marks.map(m=>m.kind),['start','first','parry','peak','clash','tag','break','transit','end']);
  assert.equal(marks[3].seconds,marks[4].seconds);
  assert.equal(marks[3].damage,32);
});
