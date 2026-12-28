import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_REFERENCE_ROUTES_V253 as routes } from '../src/xeno-trials-reference-routes-v253.js';
import { XENO_TRIALS_REFERENCE_LOANS_V252 as loans, isXenoTrialsReferenceLoanV252 } from '../src/xeno-trials-reference-escape-v252.js';
import { XENO_TRIALS_OPERATION_BOARD_V213 as board, getXenoTrialsOperationV188, validateXenoTrialsOperationSnapshotV188 } from '../src/xeno-trials-operations-v188.js';
import { getXenoTrialsOperationHudV188 as hud } from '../src/xeno-trials-operation-presentation-v188.js';
import { getXenoTrialsHordeProtocolV180 } from '../src/xeno-trials-horde-v180.js';
import { normalizeXenoTrialsProgressV96, checkpointXenoTrialsV186, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsSnapshotV96 as snapshot, restoreXenoTrialsHordeMatchV180 as restore, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { begin, playUntil, step } from './xeno-reference-play-v253.mjs';

test('six BIOFORGE paths, eight including royal escapes, no new permanent unlock or cross-mode loan',()=>{
  assert.equal(routes.length,6);
  assert.equal(new Set(routes.map(r=>r.stageId)).size,6);
  assert.equal(board.filter(r=>r.escapeV252||r.referenceV253).length,8);
  assert.equal(new Set(board.map(o=>o.id)).size,board.length);
  assert.equal(board[0].id,'xto218-bridge-relays');
  for (const route of routes) {
    assert.equal(getXenoTrialsOperationV188(route.id),route);
    assert.ok(board.includes(route));assert.ok(Object.isFrozen(route.objectives[0]));
    const protocol=getXenoTrialsHordeProtocolV180(route.hordeProtocolId);
    assert.equal(protocol.stageId,route.stageId);assert.equal(protocol.roundSeconds,route.roundSeconds);
    assert.ok(protocol.opponentIds.every(id=>loans.includes(id)));
    for(const id of loans) {
      const {ticket,match}=begin(route,id);
      assert.equal(match.fighters[0].id,id);assert.equal(ticket.state.unlocked.includes(id),false);
      assert.equal(isXenoTrialsReferenceLoanV252({branch:'horde',id:route.hordeProtocolId},id),false);
      assert.equal(normalizeXenoTrialsProgressV96(structuredClone(ticket.state)).pending?.config.playerId,id);
    }
  }
});

for (const route of routes) test(route.title + ' · objectifs physiques, sauvegarde intermédiaire et paiement unique',t=>{
  const {ticket,match}=begin(route);
  const started=m=>route.kind==='extraction'?m.operationV188.carrying>=0:route.kind==='escort'
    ?m.operationV188.progress[1]>36:m.operationV188.progress.some(p=>p>0);
  playUntil(match,started);
  assert.ok(hud(match).target);
  const active=snapshot(match);
  const saved=checkpointXenoTrialsV186(ticket.state,active);
  assert.equal(saved.applied,true);
  const durable=normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(saved.state)));
  const resumed=restore(durable.pending.checkpointV186.snapshot);
  assert.ok(resumed?.paused);
  const paused=snapshot(resumed);
  step(resumed);assert.deepEqual(resumed,paused);
  const wrong=structuredClone(paused);
  if (route.kind==='escort') wrong.operationV188.cargoX+=1;
  else if(route.kind==='extraction') wrong.operationV188.exitTicks=1;
  else wrong.operationV188.completed[0]=!wrong.operationV188.completed[0];
  assert.equal(restore(wrong),null);
  setXenoTrialsPausedV96(resumed,false);
  for(let i=0;i<42;i++){step(resumed);step(match);}
  assert.deepEqual(resumed.operationV188,match.operationV188);
  assert.deepEqual(resumed.fighters,match.fighters);
  playUntil(resumed,m=>!!m.result);
  assert.equal(resumed.result.winner,'player');assert.equal(resumed.result.reason,'operation-complete');
  assert.ok(resumed.operationV188.completed.every(Boolean));
  if (route.kind==='escort') assert.equal(resumed.operationV188.cargoX,route.cargoEndX);
  if (route.kind==='extraction') assert.ok(resumed.operationV188.delivered.every(Boolean));
  assert.equal(validateXenoTrialsOperationSnapshotV188(resumed.operationV188,resumed.config,resumed),true);
  const settled=settleXenoTrialsV96(durable,resumed.result);
  assert.equal(settled.applied,true);
  assert.ok(settled.state.modesV119.operationsCleared.includes(route.id));
  assert.equal(settled.state.unlocked.includes(resumed.fighters[0].id),false);
  assert.equal(settleXenoTrialsV96(settled.state,resumed.result).applied,false);
  t.diagnostic(JSON.stringify({id:route.id,ticks:resumed.tick,hp:resumed.fighters[0].hp,integrity:resumed.operationV188.integrity,credits:settled.state.credits}));
});

for (const route of routes.filter(r=>r.kind==='extraction')) test(route.title+' · abandon du sas, alerte puis échec au temps',()=>{
  const {ticket,match}=begin(route);
  playUntil(match,m=>m.operationV188.delivered.every(Boolean));
  playUntil(match,m=>m.timeRemaining<14,()=>({}));
  assert.match(hud(match).phase,/FERMETURE DU SAS/);
  playUntil(match,m=>!!m.result,()=>({}));
  assert.equal(match.result.reason,'operation-time');
  const settled=settleXenoTrialsV96(ticket.state,match.result);
  assert.equal(settled.applied,true);
  assert.ok(!settled.state.modesV119.operationsCleared.includes(route.id));
});
