import test from 'node:test';
import fieldReport from '../docs/forge/xeno-trials/reference-field-tests-v253.json' with {type:'json'};
import { xenoThreatViewV253 as warningText } from '../src/xeno-trials-access-v253.js';
import assert from 'node:assert/strict';
import { XENO_TRIALS_REFERENCE_ESCAPE_OPERATIONS_V252 as operations } from '../src/xeno-trials-reference-escape-v252.js';
import { XENO_TRIALS_REFERENCE_ROUTES_V253 as routes } from '../src/xeno-trials-reference-routes-v253.js';
import { getXenoTrialsBodyBoundsV105 as bounds } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsThreatV253 as threat, chooseXenoReferenceTacticsV253 as tactic } from '../src/xeno-trials-reference-tactics-v253.js';
import { createXenoTrialsMatchV96, getXenoTrialsSnapshotV96 as snapshot, stepXenoTrialsMatchV96, setXenoTrialsPausedV96,
  restoreXenoTrialsHordeMatchV180 as restore } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsHordeCheckpointV186 as checkpoint } from '../src/xeno-trials-horde-checkpoint-v186.js';
import { begin, playUntil, step } from './xeno-reference-play-v253.mjs';
import { XENO_TRIALS_REFERENCE_SIGNATURES_V253 as techniques } from '../src/xeno-trials-reference-signatures-v253.js';
import { getXenoTrialsAlternateSignatureV208 } from '../src/xeno-trials-signature-kit-v208.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';

for (const entry of operations) test(entry.id + ' · ouverture, annonce verrouillée, trois phases et reprise exacte', t => {
  const { match, ticket } = begin(entry);
  playUntil(match,m => threat(m)?.state === 'warning');
  const first = threat(match), boss = match.fighters[1];
  assert.equal(first.stage,1);
  assert.equal(first.kind,entry.id.endsWith('-king') ? 'special' : 'air-dive-v252');
  assert.ok(first.ticks >= 90);
  const initial = snapshot(match);
  const saved = checkpoint(initial,ticket.config);
  assert.ok(saved);
  const resumed = restore(structuredClone(saved.snapshot));
  assert.ok(resumed);
  assert.deepEqual(threat(resumed),first);
  setXenoTrialsPausedV96(resumed,false);
  for (let i = 0; i < first.ticks; i++) {
    assert.equal(threat(match).state,'warning');
    assert.equal(threat(match).ticks,first.ticks - i);
    step(match,{guard:true}); step(resumed,{guard:true});
  }
  assert.equal(boss.attack?.kind,first.kind);
  assert.equal(threat(match).state,'startup');
  assert.deepEqual(resumed.fighters,match.fighters);
  for (const patch of [{action:'super'},{phase:2},{tick:initial.tick+1},{phase:0},{extra:true},{tick:-1}]) {
    const bad=structuredClone(initial);
    Object.assign(bad.fighters[1].aiV180.intentV253,patch);
    assert.equal(checkpoint(bad,ticket.config),null);
    assert.equal(restore(bad),null);
  }
  // Controlled HP boundary probes only after earning the encounter and
  // checking its unmodified save. No simulated hit writes to production state.
  const attacks = [];
  for (const stage of [1,2,3]) {
    const copy=structuredClone(initial), enemy=copy.fighters[1], player=copy.fighters[0];
    enemy.hp = Math.floor(enemy.maxHpV180 * (4-stage) / 3);
    const locked=threat(copy);
    assert.equal(locked.stage,stage);
    assert.equal(locked.kind,first.kind); assert.equal(locked.ticks,first.ticks);
    enemy.x = player.x + 98;
    for(let i=0;i<locked.ticks;i++) step(copy,{guard:true});
    assert.equal(enemy.attack?.kind,first.kind);
    let recovery=false, warning=null;
    for(let i=0;i<1100&&!copy.result;i++) {
      const current=threat(copy);
      if (current?.state==='recovery') recovery=true;
      if (current?.state==='warning') { warning=current;break; }
      step(copy,{guard:true});
    }
    assert.ok(recovery);
    assert.ok(warning?.ticks >= 48);
    assert.equal(warning.stage,stage);
    assert.equal(warning.kind,[first.kind,'heavy','light'][stage-1]);
    for(let i=0;i<warning.ticks;i++) step(copy,{guard:true});
    assert.equal(enemy.attack?.kind,warning.kind);
    attacks.push([warning.phaseName,warning.label,warning.ticks]);
  }
  assert.equal(new Set(attacks.map(a=>a[0])).size,3);
  t.diagnostic(JSON.stringify(attacks));
});

test('robot wingman protects a single attack lane and takes the next turn',()=>{
  const {match}=begin(operations[0]);
  const [player,a,b]=match.fighters;
  a.x=player.x+85;b.x=player.x-85;
  const order=actor=>tactic(match,actor,player,{heavy:true},true,true);
  assert.equal(order(a).heavy,true);assert.equal(order(b).guard,true);
  match.tick=151;assert.equal(order(b).heavy,true);assert.equal(order(a).guard,true);
  a.attack={kind:'light'};assert.equal(order(b).guard,true);
});

test('two snakes can enter opposite lanes by a native jump, then hold tail distance',()=>{
  const {match}=begin(operations[0]);
  const [player,a,b]=match.fighters;
  a.id='reference-v194-xeno-serpentine';b.id='reference-v194-xeno-albino-serpentine';
  a.x=player.x+125;b.x=player.x+86;
  const order=tactic(match,b,player,{},true,true);
  assert.equal(order.jump,true);assert.equal(order.left,true);
  b.x=player.x-86;
  assert.equal(tactic(match,b,player,{},true,true).special,true);
  b.specialCooldown=1.1;assert.equal(tactic(match,b,player,{},true,true).left,true);
});

test('a bunched pair of serpents physically clears the player from either side, with a resumable apex',()=>{
  for(const direction of [1,-1]){
    const {match,ticket}=begin(routes[0]);
    playUntil(match,m=>m.hordeV180.wave===2);
    const [player,front,flank]=match.fighters;
    player.x=600;front.x=600+direction*380;flank.x=600+direction*220;
    const advance=()=>step(match,{});
    for(let i=0;i<300&&(flank.x-player.x)*direction>0;i++)advance();
    assert.ok((flank.x-player.x)*direction<=0);
    assert.ok(flank.y>bounds(player).pushTop);
    const saved=checkpoint(snapshot(match),ticket.config);
    assert.ok(saved);
    const copy=restore(structuredClone(saved.snapshot));
    assert.ok(copy);setXenoTrialsPausedV96(copy,false);
    for(let i=0;i<140&&flank.y>0;i++){advance();step(copy,{});}
    assert.equal(flank.y,0);
    assert.ok((flank.x-player.x)*(front.x-player.x)<0);
    assert.deepEqual(copy.fighters.map(f=>[f.id,f.x,f.y]),match.fighters.map(f=>[f.id,f.x,f.y]));
  }
});

for (const slug of ['xeno-elephant','dinho-variant']) test(slug + ' charges under native CPU reaction and cooldown rules',()=>{
  const config={playerId:'runner',opponentId:'reference-v194-'+slug,introSeconds:0,roundSeconds:90};
  const match=createXenoTrialsMatchV96(config);
  const enemy=match.fighters[1];
  playUntil(match,m=>Boolean(m.fighters[1].attack),()=>({}));
  assert.equal(enemy.attack.kind,'special');
  const at=enemy.x;
  playUntil(match,m=>!m.fighters[1].attack,()=>({}));
  assert.ok(enemy.x<at-20);assert.ok(enemy.specialCooldown>0);
  const direct=createXenoTrialsMatchV96(config);
  for(let i=0;i<60;i++)stepXenoTrialsMatchV96(direct,.1,{},{});
  assert.equal(direct.fighters[1].stats.specials,0);
  assert.equal(direct.fighters[1].x,690);
});

for (const slug of ['xeno-flying-azure','xeno-flying-crown']) test(slug + ' breaks away and climbs after a real dive',()=>{
  const match=createXenoTrialsMatchV96({playerId:'runner',opponentId:'reference-v195-'+slug,introSeconds:0});
  const enemy=match.fighters[1];
  playUntil(match,m=>m.fighters[1].attack?.kind==='air-dive-v252',()=>({}));
  playUntil(match,m=>!m.fighters[1].attack,()=>({}));
  const {x,y}=enemy;
  for(let i=0;i<35;i++)step(match,{});
  assert.ok(enemy.x>x && enemy.y>y);assert.equal(enemy.stats.specials,1);
});

test('each of the 44 techniques earns its native hit once, including airborne thrusts and low sweeps',()=>{
  assert.equal(techniques.length,44);
  assert.equal(new Set(techniques.map(move=>move.id)).size,44);
  for(const move of techniques) {
    const {fighterId:id,kind}=move, definition=getXenoTrialsFighterV96(id);
    assert.equal(getXenoTrialsAlternateSignatureV208(definition,kind),move);
    assert.equal(getXenoTrialsAlternateSignatureV208({...definition,profileId:'wrong'},kind),null);
    const match=createXenoTrialsMatchV96({playerId:id,opponentId:id,seed:253,introSeconds:0,roundSeconds:180,
      exhibitionV232:{mode:'duel',controls:'local',assists:false}});
    const [player,target]=match.fighters;
    const advance=input=>stepXenoTrialsMatchV96(match,1/120,input,{});
    for(let i=0;i<800 && (!match.tick || bounds(target).left-bounds(player).right>3);i++)advance({right:true});
    const held={[kind==='signature-2'?'signature2':'signature3']:true};
    advance(held);assert.equal(player.attack?.kind,kind,move.id);
    assert.equal(match.events.at(-1).signatureIdV208,move.id);
    assert.equal(player.stamina,definition.stamina-move.spec.cost);
    const operation=begin(operations[0],id);
    stepXenoTrialsMatchV96(operation.match,1/120,held,null);
    setXenoTrialsPausedV96(operation.match,true);
    const saved=checkpoint(snapshot(operation.match),operation.ticket.config);
    assert.ok(saved,move.id+' startup');
    assert.equal(restore(saved.snapshot)?.fighters[0].attack?.kind,kind,move.id);
    for(let i=0;i<260;i++)advance(held);
    assert.equal(match.events.filter(e=>e.type==='hit').length,1,move.id);
    assert.equal(player.stats.specials,1,move.id);
    assert.equal(player.attack,null);
    assert.equal(player.y>0,Boolean(definition.flightV251));
  }
});

for (const entry of operations) test(entry.id + ' · trois alertes obtenues en combat sans modifier les points de vie', () => {
  const {match,ticket}=begin(entry);
  const dive=entry.id.endsWith('-queen');
  const kinds=[dive?'air-dive-v252':'special','heavy','light'];
  for(const [index,kind] of kinds.entries()){
    playUntil(match,m=>{
      const cue=threat(m);
      return cue?.stage===index+1 && cue.state==='warning' && cue.kind===kind;
    });
    const cue=threat(match), saved=checkpoint(snapshot(match),ticket.config);
    assert.ok(saved);
    const observe=controls=>{
      const copy=restore(structuredClone(saved.snapshot));
      setXenoTrialsPausedV96(copy,false);
      assert.deepEqual(threat(copy),cue);
      const player=copy.fighters[0],{hp,stats:{blocks}}=player;
      for(let elapsed=0;elapsed<300;elapsed++){
        if(threat(copy)?.state==='recovery')return {loss:hp-player.hp,blocked:player.stats.blocks-blocks};
        step(copy,controls);
      }
      assert.fail('L’attaque doit ouvrir une fenêtre de riposte');
    };
    const idle=observe({}), guard=observe({guard:true}), retreat=observe({[cue.where==='Droite'?'left':'right']:true});
    assert.ok(idle.loss>0);assert.equal(retreat.loss,0);
    assert.deepEqual([cue.label,cue.stage,cue.ticks,idle.loss,guard.loss,retreat.loss],
      fieldReport.bossResponses[dive?'queen':'king'][index]);
    const player=match.fighters[0],fr=warningText(cue,player,false),en=warningText(cue,player,false,true);
    assert.ok(fr.caption.includes(cue.label) && !en.caption.includes(cue.label));
    assert.notEqual(fr.phase,en.phase);
    assert.ok(fr.short.includes('recul')||fr.short.includes('Reculez')||fr.short.includes('Sortez'));
    if(!guard.blocked){
      assert.doesNotMatch(fr.caption,/bloquez/i);
      assert.doesNotMatch(en.short,/block|guard/i);
    }
    if(index===2){
      assert.match(fr.caption,/endurance/i); assert.match(en.caption,/stamina/i);
      assert.ok(guard.loss>=idle.loss);
    }
    if((!dive&&index===0)||(dive&&index===1)){
      assert.match(fr.caption,/bloquez/i);assert.equal(guard.blocked,1);
      assert.ok(guard.loss<idle.loss);
    }
  }
  playUntil(match,m=>!!m.result);
  assert.equal(match.result.winner,'player');
});

test('Les avertissements courts et détaillés proposent une action possible en vol et avec peu d’endurance',()=>{
  const base={where:'Gauche',state:'warning',ticks:54,stage:3,label:'Serres',phaseName:'Chasse basse',
    id:'reference-v195-queen-four-wings-flying',kind:'light',counter:'Bloquez puis ripostez'};
  const actor={id:'reference-v195-robot-xeno-obsidian',stamina:100};
  assert.ok(warningText(base,actor,false).short.includes('Garde puis riposte'));
  const empty={...actor,stamina:0};
  const dive={...base,kind:'air-dive-v252',counter:'Reculez ou utilisez l’anti-air',label:'Piqué royal'};
  assert.doesNotMatch(warningText(dive,empty,false).caption,/anti-air/);
  assert.match(warningText(dive,empty,true).caption,/montez/);
  assert.match(warningText(dive,empty,true,true).short,/climb/i);
  assert.equal(warningText({...base,state:'recovery',counter:'Ripostez',label:'Ouverture'},empty,false).short,'← · Ouverture · Ripostez');
  assert.equal(warningText(null,actor,false).caption,'');
});
