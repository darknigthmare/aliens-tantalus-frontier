import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, getXenoTrialsSnapshotV96, stepXenoTrialsMatchV96,
  setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsBodyGapV105, XENO_TRIALS_ARENA_V105 as ARENA } from '../src/xeno-trials-geometry-v105.js';
import { validXenoTrialsFlightV251 } from '../src/xeno-trials-flight-v251.js';
import { XENO_TRIALS_AIR_COMBAT_V252 as entries, XENO_TRIALS_AIR_DIVE_V252 as KIND,
  getXenoTrialsAirCombatV252, getXenoTrialsAirAttackPhaseV252 } from '../src/xeno-trials-air-combat-v252.js';
import { createXenoTrialsProgressV96, beginXenoTrialsV96, checkpointXenoTrialsDuelV197,
  normalizeXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 } from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsHordeCheckpointV186 } from '../src/xeno-trials-horde-checkpoint-v186.js';
const DT=1/120, clone=value=>JSON.parse(JSON.stringify(value));
const step=(match,a={},b={})=>stepXenoTrialsMatchV96(match,DT,a,b);
function duel(id,opponentId='runner') {
  const progress=createXenoTrialsProgressV96();progress.unlocked.push(id);
  const ticket=beginXenoTrialsV96(progress,{playerId:id,opponentId,difficulty:'easy',roundSeconds:180,
    activityV119:{branch:'on-demand',id:'on-demand',rules:{}}});
  assert.equal(ticket.applied,true);
  return {ticket,match:createXenoTrialsMatchV96({...ticket.config,introSeconds:0,holdRoundTransition:true})};
}
function approach(match,gap=75,opponent={}) {
  let budget=1800;
  while(getXenoTrialsBodyGapV105(match.fighters[0],match.fighters[1],1)>gap) {
    assert.ok(budget-->0,'Native movement must reach contact range.');step(match,{right:true},opponent);
  }
  step(match,{},opponent);
}

test('three exact identities own distinct contact attacks, while their V251 special clocks stay unchanged',()=>{
  assert.equal(entries.length,3);assert.equal(new Set(entries.map(e=>e.id)).size,3);
  for(const entry of entries){
    const definition=getXenoTrialsFighterV96(entry.fighterId);
    assert.equal(getXenoTrialsAirCombatV252(definition),entry);
    assert.equal(getXenoTrialsAirCombatV252({...definition,profileId:'wrong'}),null);
    assert.equal(getXenoTrialsAttackV147(definition,KIND),entry.spec);
    assert.deepEqual(getXenoTrialsAttackV147(definition,'special',XENO_TRIALS_ATTACKS_V96.special),XENO_TRIALS_ATTACKS_V96.special);
  }
  for(const id of ['runner','reference-v195-robot-xeno-obsidian','reference-v194-xeno-serpentine'])
    assert.equal(getXenoTrialsAttackV147(getXenoTrialsFighterV96(id),KIND),null);
});

for(const entry of entries){
  test(`${entry.id}: native approach and one L produce one real contact, resource debit and vulnerable recovery`,()=>{
    const {match:m}=duel(entry.fighterId);approach(m);
    const [actor,target]=m.fighters, hp=target.hp, stamina=actor.stamina;
    step(m,{special:true});assert.equal(actor.attack?.kind,KIND);assert.equal(actor.stats.specials,1);
    assert.equal(actor.stamina,stamina-entry.spec.cost);assert.equal(actor.specialCooldown,entry.spec.cooldown);
    const phases=new Set();let hitAge=null;
    for(let i=0;i<220;i++){
      const before=target.hp;step(m,{special:true});
      const phase=getXenoTrialsAirAttackPhaseV252(actor);if(phase)phases.add(phase.phase);
      if(target.hp<before){assert.equal(phase?.phase,'dive');hitAge=actor.attack.age;}
      assert.equal(validXenoTrialsFlightV251(actor,ARENA),true);
    }
    assert.deepEqual(phases,new Set(['windup','dive','recovery']));
    assert.ok(hitAge>=entry.spec.startup);assert.equal(actor.stats.hits,1);
    assert.equal(target.hp,hp-Math.round(entry.spec.damage*getXenoTrialsFighterV96(actor.id).power));
    for(let i=0;i<450;i++)step(m,{special:true});
    assert.equal(actor.stats.specials,1,'Holding through recovery and cooldown cannot retrigger.');
    step(m);step(m,{special:true});assert.equal(actor.stats.specials,2);
  });
  test(`${entry.id}: anticipation is harmless, misses consume the native cost and front guard reduces contact`,()=>{
    const far=duel(entry.fighterId).match,[actor,target]=far.fighters,hp=target.hp;
    step(far,{special:true});
    for(let i=0;i<Math.floor(entry.spec.startup*120)-1;i++){
      step(far);assert.equal(target.hp,hp);assert.equal(actor.stats.hits,0);
    }
    for(let i=0;i<210;i++)step(far);
    assert.equal(target.hp,hp);assert.equal(actor.stats.specials,1);
    const guarded=duel(entry.fighterId).match;approach(guarded,75,{guard:true});
    const defender=guarded.fighters[1],before=defender.hp;
    step(guarded,{special:true},{guard:true});for(let i=0;i<220;i++)step(guarded,{}, {guard:true});
    assert.equal(defender.stats.blocks,1);assert.ok(before-defender.hp<entry.spec.damage/2);
    assert.equal(guarded.fighters[0].stats.hits,1);
  });
  test(`${entry.id}: all three action phases survive strict JSON checkpoints and reject forged action state`,()=>{
    for(const phase of ['windup','dive','recovery']){
      const {match:m,ticket}=duel(entry.fighterId,'synth-containment');step(m,{special:true},null);
      let budget=220;
      while(getXenoTrialsAirAttackPhaseV252(m.fighters[0])?.phase!==phase){assert.ok(budget-->0);step(m,{},null);}
      const snapshot=getXenoTrialsSnapshotV96(m),save=checkpointXenoTrialsDuelV197(ticket.state,snapshot);
      assert.equal(save.applied,true,phase);
      const loaded=normalizeXenoTrialsProgressV96(clone(save.state)),restored=loaded.pending?.duelCheckpointV197?.snapshot;
      assert.ok(restored);setXenoTrialsPausedV96(restored,false);
      for(let i=0;i<20;i++){step(m,{},null);step(restored,{},null);}
      assert.deepEqual(restored,m);
      for(const mutate of [s=>s.fighters[0].attack.age+=.001,s=>s.fighters[0].attack.extra=true,
        s=>s.fighters[0].vy=123,s=>s.fighters[0].attack.emitted=true]){
        const forged=clone(snapshot);mutate(forged);assert.equal(createXenoTrialsDuelCheckpointV197(forged,ticket.config),null);
      }
    }
  });
  test(`${entry.id}: native CPU chooses its own piqué and reaches a small ground target`,()=>{
    const m=createXenoTrialsMatchV96({playerId:'runner',opponentId:entry.fighterId,introSeconds:0,roundSeconds:180,difficulty:'normal'});
    const [target,cpu]=m.fighters, hp=target.hp;let budget=1600;
    while(target.hp===hp&&budget-->0){
      const specials=cpu.stats.specials,decisions=m.ai.decisions;step(m,{},null);
      if(cpu.stats.specials>specials)assert.ok(m.ai.decisions>decisions,'The CPU respects its native reaction clock.');
    }
    assert.ok(target.hp<hp);assert.equal(cpu.stats.specials,1);
    assert.ok(m.events.some(e=>e.type==='attack'&&e.kind===KIND));
    assert.equal(validXenoTrialsFlightV251(cpu,ARENA),true);
  });
  test(`${entry.id}: a CPU piqué checkpoints under its actual opponent identity`,()=>{
    const progress=createXenoTrialsProgressV96();
    const ticket=beginXenoTrialsV96(progress,{playerId:'runner',opponentId:entry.fighterId,
      activityV119:{branch:'on-demand',id:'on-demand',rules:{}}});
    assert.equal(ticket.applied,true);
    const m=createXenoTrialsMatchV96({...ticket.config,introSeconds:0,holdRoundTransition:true});
    let budget=1800;while(m.fighters[1].attack?.kind!==KIND){assert.ok(budget-->0);step(m,{},null);}
    assert.ok(createXenoTrialsDuelCheckpointV197(m,ticket.config));
    const forged=clone(m);forged.fighters[1].attack.age+=.001;
    assert.equal(createXenoTrialsDuelCheckpointV197(forged,ticket.config),null);
  });
  test(`${entry.id}: real anti-air contact interrupts low-hover anticipation and native KO cancels the action`,()=>{
    for(const oneHp of [false,true]){
      const m=createXenoTrialsMatchV96({playerId:entry.fighterId,opponentId:'runner',introSeconds:0,
        holdRoundTransition:true,roundsToWin:1,roundSeconds:180,...(oneHp?{rulesV119:{initialHp:1}}:{})});
      for(let i=0;i<30;i++)step(m,{guard:true});
      approach(m,25);step(m,{special:true},{antiAir:true});
      let budget=60;const actor=m.fighters[0],hp=actor.hp;
      while(actor.hp===hp&&budget-->0)step(m,{special:true},{antiAir:true});
      assert.ok(actor.hp<hp);assert.equal(actor.attack,null);assert.equal(actor.stats.hits,0);
      if(oneHp){
        assert.equal(actor.hp,0);const position={x:actor.x,y:actor.y};
        for(let i=0;i<120;i++)step(m,{special:true});assert.deepEqual({x:actor.x,y:actor.y},position);
      }
    }
  });
  test(`${entry.id}: native movement and dive serialize identically at30/60/120 render calls`,()=>{
    const runs=[30,60,120].map(hz=>{
      const m=createXenoTrialsMatchV96({playerId:entry.fighterId,opponentId:'runner',introSeconds:0,roundSeconds:180,seed:252});
      for(let frame=0;frame<hz*3;frame++)stepXenoTrialsMatchV96(m,1/hz,{right:frame<hz,special:frame>=hz&&frame<hz*2},{});
      return getXenoTrialsSnapshotV96(m);
    });
    assert.deepEqual(runs[0],runs[1]);assert.deepEqual(runs[1],runs[2]);
  });
  test(`${entry.id}: pause freezes an accepted dive and a physical release is needed before another action`,()=>{
    const {match:m}=duel(entry.fighterId);step(m,{special:true});
    for(let i=0;i<40;i++)step(m,{special:true});
    setXenoTrialsPausedV96(m,true);const before=getXenoTrialsSnapshotV96(m);
    for(let i=0;i<120;i++)step(m,{special:true});assert.deepEqual(getXenoTrialsSnapshotV96(m),before);
    setXenoTrialsPausedV96(m,false);for(let i=0;i<600;i++)step(m,{special:true});
    assert.equal(m.fighters[0].stats.specials,1);step(m);step(m,{special:true});
    assert.equal(m.fighters[0].stats.specials,2);
  });
  test(`${entry.id}: no-special rules reject held L without consuming stamina or replaying it on release`,()=>{
    const m=createXenoTrialsMatchV96({playerId:entry.fighterId,opponentId:'runner',introSeconds:0,
      rulesV119:{noSpecial:true},roundSeconds:180});
    for(let i=0;i<120;i++)step(m,{special:true});
    assert.equal(m.fighters[0].attack,null);assert.equal(m.fighters[0].stats.specials,0);
    assert.equal(m.fighters[0].stamina,getXenoTrialsFighterV96(entry.fighterId).stamina);
  });
  test(`${entry.id}: an active native horde piqué produces an admissible instance-aware checkpoint`,()=>{
    const progress=createXenoTrialsProgressV96();progress.unlocked.push(entry.fighterId);
    const ticket=beginXenoTrialsV96(progress,{playerId:entry.fighterId,activityV119:{branch:'horde',id:'xth180-incoming-1'}});
    assert.equal(ticket.applied,true);
    const m=createXenoTrialsMatchV96({...ticket.config,introSeconds:0,holdRoundTransition:true});
    step(m,{special:true},null);assert.equal(m.fighters[0].attack?.kind,KIND);
    assert.ok(createXenoTrialsHordeCheckpointV186(m,ticket.config));
    assert.ok(m.events.some(e=>e.type==='attack'&&e.kind===KIND&&e.attackerInstanceV180==='player'));
  });
}
