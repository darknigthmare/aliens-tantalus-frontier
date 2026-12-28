import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, getXenoTrialsSnapshotV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V105 as ARENA } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_FLYERS_V251 as flyers, hasXenoTrialsFlightV251, getXenoTrialsFlightLimitsV251, validXenoTrialsFlightV251 } from '../src/xeno-trials-flight-v251.js';
import { beginXenoTrialsV96, createXenoTrialsProgressV96, checkpointXenoTrialsDuelV197, normalizeXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 } from '../src/xeno-trials-duel-checkpoint-v197.js';
import { getXenoTrialsTagViewV232 } from '../src/xeno-trials-tag-v232.js';
import { XENO_TRIALS_OPERATIONS_V188, createXenoTrialsOperationStateV188, stepXenoTrialsOperationV188 } from '../src/xeno-trials-operations-v188.js';
import { getXenoTrialsOperationHudV188 } from '../src/xeno-trials-operation-presentation-v188.js';
const DT=1/120, clone=value=>JSON.parse(JSON.stringify(value));
function duel(id){
  const progress=createXenoTrialsProgressV96();progress.unlocked.push(id);
  const ticket=beginXenoTrialsV96(progress,{playerId:id,opponentId:'runner',difficulty:'easy',roundSeconds:30,
    activityV119:{branch:'on-demand',id:'on-demand',rules:{}}});
  assert.equal(ticket.applied,true);
  const match=createXenoTrialsMatchV96({...ticket.config,introSeconds:0,holdRoundTransition:true});
  return {match,ticket};
}
const advance=(m,n,input={})=>{for(let i=0;i<n&&!m.result;i++)stepXenoTrialsMatchV96(m,DT,input,null);};

test('only the three measured reference flyers receive native flight',()=>{
  assert.equal(flyers.length,3);
  for(const id of flyers)assert.equal(hasXenoTrialsFlightV251(id),true,id);
  for(const id of ['runner','reference-v194-xeno-serpentine','reference-v195-robot-xeno-obsidian','reference-v195-xeno-flying-copy'])
    assert.equal(hasXenoTrialsFlightV251({id,flightV251:true}),false,id);
});
for(const id of flyers){
  test(`${id}: either relay side can exchange a hovering flyer and receive it at its native altitude`,()=>{
    for(const side of ['player','opponent']){
      const team=[{id},{id:'warrior'}], other=[{id:'runner'},{id:'warrior'}];
      const m=createXenoTrialsMatchV96({playerId:side==='player'?id:'runner',opponentId:side==='opponent'?id:'runner',
        introSeconds:0,roundSeconds:180,exhibitionV232:{mode:'tag',controls:'local',
          playerTeam:side==='player'?team:other,opponentTeam:side==='opponent'?team:other}});
      const step=(ticks,controls={})=>{for(let i=0;i<ticks;i++)stepXenoTrialsMatchV96(m,DT,
        side==='player'?controls:{},side==='opponent'?controls:{});};
      step(60,{tag:true});
      assert.equal(getXenoTrialsTagViewV232(m).teams[side].activeIndex,1);
      assert.equal(getXenoTrialsTagViewV232(m).teams[side].changes,1);
      step(480);step(60,{tag:true});
      const view=getXenoTrialsTagViewV232(m).teams[side],actor=m.fighters[side==='player'?0:1];
      assert.equal(view.activeIndex,0);assert.equal(view.changes,2);
      assert.equal(actor.id,id);assert.equal(validXenoTrialsFlightV251(actor,ARENA),true);
      assert.equal(actor.y,getXenoTrialsFlightLimitsV251(actor,ARENA).cruiseAltitude);
    }
  });
  test(`${id}: low stationary hover reaches an operation terminal, ascent and high hover do not`,()=>{
    const entry=XENO_TRIALS_OPERATIONS_V188.find(op=>op.kind==='relay');
    const config={matchId:'flight-operation-251',seed:251,playerId:id,stageId:entry.stageId,
      activityV119:{branch:'operations',id:entry.id},operationV188:{id:entry.id}};
    const state=createXenoTrialsOperationStateV188(entry.id,config),actor=duel(id).match.fighters[0];
    // Declared terminal-position fixture; work uses the real objective logic.
    actor.x=entry.objectives[0].x;
    const match={config,tick:0,phase:'active',paused:false,timeRemaining:entry.roundSeconds,fighters:[actor],operationV188:state};
    const step=()=>{match.tick++;stepXenoTrialsOperationV188(state,match,DT,{interact:true});};
    step();assert.equal(state.progress[0],1);
    assert.match(getXenoTrialsOperationHudV188(match).instruction,/MAINTENEZ INTERAGIR/);
    actor.y=100;step();assert.equal(state.progress[0],0);
    assert.doesNotMatch(getXenoTrialsOperationHudV188(match).instruction,/MAINTENEZ INTERAGIR/);
    actor.y=44;actor.vy=170;step();assert.equal(state.progress[0],0);
    actor.vy=0;step();assert.equal(state.progress[0],1);
  });
  test(`${id}: ascent, descent, complete wing confinement and pause use the native engine`,()=>{
    const {match:m}=duel(id),f=m.fighters[0],initial=f.y;
    assert.equal(validXenoTrialsFlightV251(f,ARENA),true);
    advance(m,30,{jump:true});assert.ok(f.y>initial);assert.equal(f.guard,false);
    advance(m,30,{guard:true});assert.ok(f.y<=initial+1e-7);assert.equal(f.guard,false);
    advance(m,360,{left:true,jump:true});assert.equal(validXenoTrialsFlightV251(f,ARENA),true);
    const paused=getXenoTrialsSnapshotV96(m);setXenoTrialsPausedV96(m,true);
    const frozen=getXenoTrialsSnapshotV96(m);advance(m,60,{right:true,guard:true});assert.deepEqual(getXenoTrialsSnapshotV96(m),frozen);
    setXenoTrialsPausedV96(m,false);advance(m,1,{});assert.equal(m.tick,paused.tick+1);
  });
  test(`${id}: a real ticket/checkpoint round-trip keeps altitude and rejects forged positions`,()=>{
    const {match:m,ticket}=duel(id);advance(m,12,{jump:true});
    const snapshot=getXenoTrialsSnapshotV96(m), saved=checkpointXenoTrialsDuelV197(ticket.state,snapshot);
    assert.equal(saved.applied,true);
    const loaded=normalizeXenoTrialsProgressV96(clone(saved.state));
    const restored=loaded.pending?.duelCheckpointV197?.snapshot;assert.ok(restored);
    assert.equal(validXenoTrialsFlightV251(restored.fighters[0],ARENA),true);
    assert.deepEqual(restored.fighters,snapshot.fighters);
    setXenoTrialsPausedV96(restored,false);advance(m,10,{guard:true});advance(restored,10,{guard:true});
    assert.deepEqual(restored.fighters,m.fighters);
    // A forgery must also lie outside the source bounds retained for legacy V251 checkpoints.
    const limits=getXenoTrialsFlightLimitsV251(snapshot.fighters[0],ARENA,true);
    for(const [key,value]of [['y',limits.maximumAltitude+1],['y',limits.minimumAltitude-1],['x',limits.minimumX-1]]){
      const forged=clone(snapshot);forged.fighters[0][key]=value;
      assert.equal(createXenoTrialsDuelCheckpointV197(forged,ticket.config),null,`${key}:${value}`);
    }
  });
  test(`${id}: the small Runner can hit the actual aerial contact body`,()=>{
    const {match:m}=duel(id),fly=m.fighters[0],runner=m.fighters[1];
    advance(m,30,{guard:true});
    // Declared placement fixture: native geometry/attack/damage remain intact.
    const body=getXenoTrialsBodyBoundsV105(fly);runner.x=body.left-10;runner.facing=1;fly.facing=-1;
    const hp=fly.hp;for(let i=0;i<240&&fly.hp===hp;i++)stepXenoTrialsMatchV96(m,DT,{}, {right:true,light:i%30<2});
    assert.ok(fly.hp<hp,'A decorative wing must not prevent contact with the torso.');
  });
}
