import test from 'node:test';
import assert from 'node:assert/strict';
import { readXenoTrialsVitalsV257 as look, updateXenoTrialsVitalsV257 as paint } from '../src/xeno-trials-vitals-v257.js';
const sample = (last,tick,hp,view={},actor={})=>look(last,{tick,round:1,phase:'active',...view},
  {id:'warrior',hp,...actor},100,0);

test('Écho • actual lost health is held for 48 ticks, drains over 54, never depends on wall time', () => {
  const full = sample(null,0,100), hit = sample(full,1,87);
  assert.equal(hit.loss,13);
  assert.equal(hit.edge,.87);
  const frozen = sample(hit,1,87,{paused:true});
  assert.deepEqual(hit,frozen);
  const follow = sample(frozen,30,75);
  assert.equal(follow.loss,25);
  let now=follow;
  for (let t=31;t<=132;t++) {
    now=sample(now,t,75);
    if(t<=78) assert.equal(now.span,.25);
    if(t===105) assert.equal(now.span,.125);
    assert.ok(now.span + now.edge <= 1);
  }
  assert.equal(now.span,0);
  assert.equal(now.loss,0);
});

test('Écho • a heal, player swap, rewind, jump, wave or round never presents a fictitious hit', () => {
  const last=sample(sample(null,8,100),20,80);
  for(const [tick,hp,view,actor] of [[21,95],[21,60,{}, {id:'runner'}],[21,75,{}, {variant:'other'}],
    [19,70],[120,65],[22,56,{hordeV180:{wave:2}}],[26,50,{round:2}],[24,20,{phase:'intro'}],
    [22,69,{presentation:{blocksSimulation:true}}]]) {
    const fresh=sample(last,tick,hp,view,actor);
    assert.equal(fresh.loss,0);
    assert.equal(fresh.span,0);
  }
  const pre=sample(null,0,100,{replayV232:{position:92}});
  assert.equal(sample(pre,1,81,{replayV232:{position:40}}).loss,0);
  assert.equal(sample(pre,1,64,{replayV232:{position:145}}).loss,0);
});

function display() {
  const nodes=new Map();
  function el(id) {
    if (!nodes.has(id)) {
      const node={max:100,setAttribute:(key,val)=>node[key]=val,style:{setProperty:(key,val)=>node[key]=val}};
      nodes.set(id,node);
    }
    return nodes.get(id);
  }
  return {el};
}
test('Écho • two native slots, mirrored round marks, optional loss text, single HP and reduced motion',()=>{
  const ui=display(), op=ui.el('opponent-rounds'), left=ui.el('player-trace');
  const state={tick:1,round:2,config:{roundsToWin:2},phase:'active',wins:{player:1,opponent:0}};
  const fighters=[{id:'warrior',hp:1},{id:'runner',hp:100}];
  ui.el('player-hp').max=1;
  paint(ui,state,fighters,'fr');
  assert.equal(left['--lost-start'],'100%');
  assert.equal(ui.el('player-rounds').textContent,'◆◇');
  fighters[1].hp=73;
  state.tick=10;
  paint(ui,state,fighters,'fr');
  assert.equal(op.textContent,'◇◇  −27 PV');
  ui.getReducedMotion=()=>true;
  for(const tick of [40,65,80])paint(ui,{...state,tick},fighters,'en');
  assert.equal(ui.el('opponent-trace')['--lost-length'],'27%');
  assert.equal(op.textContent,'◇◇  −27 HP');
  ui.showLossV257=false;
  paint(ui,{...state,tick:80,paused:true},fighters,'fr');
  assert.equal(op.textContent,'◇◇');
  assert.ok(left.hidden);
  assert.equal(ui.el('hud-loss')['aria-pressed'],'false');
  paint(ui,{...state,hordeV180:{wave:1}},fighters.slice(0,1),'fr');
  assert.equal(ui.vitalsV257.length,1);
  assert.equal(ui.el('player-rounds').textContent,'');
});
