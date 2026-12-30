import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_REFERENCE_ESCAPE_OPERATIONS_V252 as operations,
 XENO_TRIALS_REFERENCE_ESCAPE_PROTOCOLS_V252 as protocols, XENO_TRIALS_REFERENCE_LOANS_V252 as loans,
 isXenoTrialsReferenceLoanV252 } from '../src/xeno-trials-reference-escape-v252.js';
import { createXenoTrialsProgressV96, beginXenoTrialsV96, normalizeXenoTrialsProgressV96,
 checkpointXenoTrialsV186, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, getXenoTrialsSnapshotV96,
 restoreXenoTrialsHordeMatchV180, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsOperationV188, validateXenoTrialsOperationSnapshotV188 } from '../src/xeno-trials-operations-v188.js';
import { getXenoTrialsHordeProtocolV180 } from '../src/xeno-trials-horde-v180.js';
import { getXenoTrialsBodyBoundsV105, getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { canUseXenoTrialsCharacterRouteFighterV231 } from '../src/xeno-trials-character-route-ui-v231.js';
import { createXenoTrialsHordeCheckpointV186 } from '../src/xeno-trials-horde-checkpoint-v186.js';
import { getXenoTrialsOperationHudV188 } from '../src/xeno-trials-operation-presentation-v188.js';

const DT=1/120,clone=value=>JSON.parse(JSON.stringify(value));
function begin(operation,playerId='reference-v195-robot-xeno-obsidian'){
 const progress=createXenoTrialsProgressV96();
 const ticket=beginXenoTrialsV96(progress,{playerId,activityV119:{branch:'operations',id:operation.id}});
 assert.equal(ticket.applied,true);
 return{ticket,match:createXenoTrialsMatchV96({...ticket.config,introSeconds:0,holdRoundTransition:true})};
}
// Every successful journey below starts at native spawns. Only real input is
// supplied: no HP, clocks, position, objective or outcome mutation.
function inputFor(match,operation){
 const own=match.fighters[0],body=getXenoTrialsBodyBoundsV105(own),input={};
 const living=match.fighters.slice(1).filter(f=>f.hp>0).sort((a,b)=>Math.abs(a.x-own.x)-Math.abs(b.x-own.x));
 if(living.length){
  const target=living[0],enemy=getXenoTrialsBodyBoundsV105(target),direction=enemy.center>=body.center?1:-1;
  const gap=Math.max(0,getXenoTrialsBodyGapV105(own,target,direction));
  if(gap>12)input[direction>0?'right':'left']=true;
  if(match.tick%42===0&&gap<130)input.light=true;
  if(match.tick%84===24&&gap<150)input.heavy=true;
  if(match.tick%240===60&&gap<170)input.special=true;
 }else{
  const objective=operation.objectives[match.operationV188.completed.findIndex(done=>!done)];
  if(objective){
   if(Math.abs(body.center-objective.x)>45)input[objective.x>body.center?'right':'left']=true;
   input.interact=true;
  }
 }
 return input;
}

test('two authored operations reuse the native boards and cover all eight robots and distinct royal finales',()=>{
 assert.equal(operations.length,2);assert.equal(loans.length,22);
 for(const [index,entry]of operations.entries()){
  const p=protocols[index];assert.equal(getXenoTrialsOperationV188(entry.id),entry);assert.equal(getXenoTrialsHordeProtocolV180(p.id),p);
  assert.equal(p.waves[0].enemySlotsV186.length,8);
  assert.equal(new Set(p.waves[0].opponentIds).size,8);assert.ok(p.waves[0].opponentIds.every(id=>id.includes('robot-xeno-')));
  assert.equal(p.waves.length,3);assert.equal(p.totalEnemies,21);
  assert.equal(p.waves.at(-1).enemySlotsV186[0].rank,'boss');
  assert.equal(p.canonExact,false);assert.equal(entry.canonExact,false);
  const {match}=begin(entry),hud=getXenoTrialsOperationHudV188(match);
  assert.equal(hud.target.locked,true);assert.match(hud.instruction,/NEUTRALISEZ LES CONTACTS/);
  assert.doesNotMatch(hud.instruction,/MAINTENEZ INTERAGIR/);
 }
 assert.equal(new Set(protocols.flatMap(p=>p.opponentIds)).size,22);
});

test('the 22 loans issue valid native tickets without unlocking or charging the ordinary roster',()=>{
 for(const entry of operations)for(const id of loans){
  const {ticket,match}=begin(entry,id);
  assert.equal(ticket.state.credits,150);assert.equal(ticket.state.unlocked.includes(id),false);
  assert.equal(match.fighters[0].id,id);assert.equal(match.fighters[0].hp>0,true);
  assert.equal(normalizeXenoTrialsProgressV96(clone(ticket.state)).pending?.config.playerId,id);
  assert.equal(canUseXenoTrialsCharacterRouteFighterV231(ticket.state,id,{branch:'operations',id:entry.id}),true);
  assert.equal(isXenoTrialsReferenceLoanV252({branch:'operations',id:'xto252-not-real'},id),false);
  assert.equal(beginXenoTrialsV96(createXenoTrialsProgressV96(),{playerId:id,activityV119:{branch:'on-demand',id:'on-demand'}}).applied,false);
 }
});

for(const operation of operations)test(`${operation.id}: native escape, gated waves, checkpoint, pause and single payment`,t=>{
 const {ticket,match}=begin(operation),seen=new Set(),checkpoints=[];
 let saved=ticket.state,paused=false,restored=false,attackRestored=false;
 while(!match.result&&match.tick<operation.roundSeconds*120){
  for(const enemy of match.fighters.slice(1))seen.add(enemy.id);
  const priorWave=match.hordeV180.wave;
  stepXenoTrialsMatchV96(match,DT,inputFor(match,operation),null);
  if(match.hordeV180.wave>priorWave)assert.equal(match.operationV188.completed[priorWave-1],true);
  if(!paused&&match.hordeV180.phase==='intermission'){
   setXenoTrialsPausedV96(match,true);const snap=getXenoTrialsSnapshotV96(match);
   for(let i=0;i<30;i++)stepXenoTrialsMatchV96(match,DT,{right:true,interact:true},null);
   assert.deepEqual(getXenoTrialsSnapshotV96(match),snap);setXenoTrialsPausedV96(match,false);paused=true;
   for(let i=0;i<180;i++)stepXenoTrialsMatchV96(match,DT,{},null);
   assert.equal(match.hordeV180.wave,1);assert.equal(match.hordeV180.phase,'intermission');
   assert.equal(match.operationV188.completed[0],false);assert.ok(match.hordeV180.nextWaveTick>match.tick);
  }
  if(!restored&&match.hordeV180.phase==='intermission'&&match.tick>match.hordeV180.nextWaveTick-2){
   const snapshot=getXenoTrialsSnapshotV96(match),save=checkpointXenoTrialsV186(saved,snapshot);
   assert.equal(save.applied,true);saved=normalizeXenoTrialsProgressV96(clone(save.state));
   const resumed=restoreXenoTrialsHordeMatchV180(saved.pending.checkpointV186.snapshot,saved.pending.config);
   assert.ok(resumed);setXenoTrialsPausedV96(resumed,false);
   for(let i=0;i<20;i++){
    stepXenoTrialsMatchV96(resumed,DT,inputFor(resumed,operation),null);
    stepXenoTrialsMatchV96(match,DT,inputFor(match,operation),null);
   }
   assert.deepEqual(resumed.fighters,match.fighters);assert.deepEqual(resumed.operationV188,match.operationV188);
   checkpoints.push({tick:snapshot.tick,wave:snapshot.hordeV180.wave});restored=true;
  }
  if(operation.id.endsWith('-queen')&&!attackRestored&&match.fighters.some(f=>f.enemyRankV186==='boss'&&f.attack?.kind==='air-dive-v252')){
   const snapshot=getXenoTrialsSnapshotV96(match),save=checkpointXenoTrialsV186(saved,snapshot);
   assert.equal(save.applied,true);saved=normalizeXenoTrialsProgressV96(clone(save.state));
   const resumed=restoreXenoTrialsHordeMatchV180(saved.pending.checkpointV186.snapshot,saved.pending.config);
   assert.ok(resumed);setXenoTrialsPausedV96(resumed,false);
   for(let i=0;i<20;i++){
    stepXenoTrialsMatchV96(resumed,DT,inputFor(resumed,operation),null);
    stepXenoTrialsMatchV96(match,DT,inputFor(match,operation),null);
   }
   assert.deepEqual(resumed.fighters,match.fighters);attackRestored=true;
  }
 }
 assert.ok(match.result,'Native combat must finish within the authored time.');
 assert.equal(match.result.winner,'player',JSON.stringify({result:match.result,hp:match.fighters[0].hp,state:match.operationV188}));
 assert.equal(match.result.reason,'operation-complete');assert.equal(seen.size,21);
 assert.equal(match.hordeV180.wavesCleared,3);assert.equal(match.operationV188.completed.every(Boolean),true);
 assert.equal(paused,true);assert.equal(restored,true);assert.equal(checkpoints.length,1);
 if(operation.id.endsWith('-queen'))assert.equal(attackRestored,true,'Native boss dive must survive a strict JSON checkpoint.');
 assert.equal(validateXenoTrialsOperationSnapshotV188(match.operationV188,match.config,match),true);
 const settled=settleXenoTrialsV96(saved,match.result);assert.equal(settled.applied,true);
 assert.ok(settled.state.modesV119.operationsCleared.includes(operation.id));
 assert.equal(settled.state.unlocked.includes(match.fighters[0].id),false,'Loan does not become a permanent unlock.');
 const twice=settleXenoTrialsV96(settled.state,match.result);assert.equal(twice.applied,false);assert.equal(twice.state.credits,settled.state.credits);
 t.diagnostic(JSON.stringify({operation:operation.id,ticks:match.tick,remainingHp:match.fighters[0].hp,
  contacts:seen.size,kills:match.hordeV180.totalKills,credits:settled.state.credits,attackCheckpoint:attackRestored}));
});

test('a forged early terminal or a later wave without its real release cannot become a checkpoint',()=>{
 const {ticket,match}=begin(operations[0]);
 for(let i=0;i<5;i++)stepXenoTrialsMatchV96(match,DT,{},null);
 const early=clone(getXenoTrialsSnapshotV96(match));
 early.operationV188.progress[0]=operations[0].objectives[0].requiredTicks;early.operationV188.completed[0]=true;
 assert.equal(createXenoTrialsHordeCheckpointV186(early,ticket.config),null);
});
