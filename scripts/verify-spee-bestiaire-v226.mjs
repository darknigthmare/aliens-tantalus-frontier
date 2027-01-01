import test from 'node:test';
import assert from 'node:assert/strict';
import {MISSIONS,missionById,TRAINING,AVP_MISSION} from '../src/spee/game/catalog.mjs';
import {createFieldOperation,ENEMIES} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
const m08=missionById('ch08-solstice-hive'),m12=missionById('ch12-long-frontier');
const save=op=>JSON.parse(JSON.stringify(op.checkpoint()));
function floorRange(kind,d=6,opts={}){
 const op=createFieldOperation({mission:{...TRAINING[0],threat:{[kind]:1},weapons:undefined},seed:7,...opts});
 op.site.boxes.length=op.site.doors.length=0;op.site.indoor=false;op.site.ground=()=>0;
 Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});
 op.enemies.forEach((e,i)=>Object.assign(e,{x:i*3,y:0,z:d,yaw:Math.PI,mid:ENEMIES[e.kind].height*.55,hidden:false,awake:true,think:0,cool:0,attack:0}));
 op.drain();return op;
}
function tick(op,duration,inputs={},events=[]){
 for(let left=duration;left>1e-8&&op.status==='active';left-=.025){
  op.step(Math.min(.025,left),typeof inputs==='function'?inputs(op):inputs);
  events.push(...op.drain());
 }
 return events;
}
test('FID-06 · a telegraphed run locks its bearing. Stepping aside avoids it, shutters intercept it',()=>{
 for(const kind of ['crusher','praetorian','queen']){
  const live=floorRange(kind),e=live.enemies[0],a=tick(live,.36);
  assert.equal(e.casteAction.phase,'windup');assert.equal(live.player.health,100);
  assert.ok(a.some(q=>q.type==='casteCue'&&q.line==='charge'));
  const b=tick(live,1.56);
  assert.ok(live.player.health<100&&live.player.z<-.4,kind);
  assert.equal(b.filter(q=>q.type==='casteHit').length,1);
  const avoid=floorRange(kind);tick(avoid,.04);const old=avoid.enemies[0].yaw;
  const miss=tick(avoid,2.1,op=>{
   if(op.enemies[0].casteAction)assert.equal(op.enemies[0].yaw,old);
   return {side:1};
  });
  assert.equal(avoid.player.health,100);assert.ok(Math.abs(avoid.player.x)>2);
  assert.ok(miss.some(q=>q.type==='casteStop'&&q.why==='miss'));
  const blocked=floorRange(kind);tick(blocked,.45);
  blocked.site.boxes.push({id:'hatch',min:[-4,0,2],max:[4,3,2.4],mat:'wall'});
  const stop=tick(blocked,1.31);
  assert.ok(stop.some(q=>q.type==='casteStop'&&q.why==='wall'));
  assert.ok(blocked.enemies[0].z>2.65);assert.equal(blocked.player.health,100);
 }
});

test('FID-06 · frontal crests take the high shot, not a flanking bullet or a low shot',()=>{
 for(const kind of ['crusher','praetorian','queen']){
  const shot=(yaw,pitch=0)=>{
   const o=floorRange(kind,5),e=o.enemies[0];
   Object.assign(e,{yaw,cool:10});tick(o,.05,{fire:true,pitch});
   return {loss:e.max-e.hp,plate:e.shellMax-e.shell};
  };
  const front=shot(Math.PI),back=shot(0),legs=shot(Math.PI,-.24);
  assert.ok(front.loss>0&&front.plate>0&&front.loss<back.loss);
  assert.ok(Math.abs(back.loss-front.loss-front.plate)<1e-6);
  assert.ok(!legs.plate&&legs.loss===back.loss);
 }
});

test('FID-06 · the queen answers twice, accelerates and sweeps a sector without hitting through cover',()=>{
 const o=floorRange('queen',2.45,{squad:['mensah','lindholm']}),boss=o.enemies[0],p=o.player;
 const [a,b]=o.mates;
 Object.assign(a,{x:1.55,y:0,z:1});Object.assign(b,{x:-1.55,y:0,z:1});
 for(const m of o.mates)Object.assign(m,{reserve:0,rounds:0,cool:50});
 o.orderSquad?.('hold');o.site.boxes.push({min:[-.95,0,.7],max:[-.74,4,2.45]});
 boss.hp=boss.max*.65;
 const a1=tick(o,.92);assert.equal(boss.roars,1);assert.ok(a1.some(e=>e.type==='hiveCry'));
 boss.hp=boss.max*.31;
 const a2=tick(o,1.7);assert.equal(boss.roars,2);assert.ok(a2.some(e=>e.type==='hiveCry'));
 Object.assign(a,{x:1.55,y:0,z:1});Object.assign(b,{x:-1.55,y:0,z:1});
 const a3=tick(o,1.54);
 assert.ok(a3.some(q=>q.move==='sweep'));assert.ok(p.health<100);
 assert.ok(a3.some(q=>q.type==='casteHit'&&q.target===a.id));
 assert.ok(!a3.some(q=>q.type==='casteHit'&&q.target===b.id));
});

test('FID-06 · runner feints when watched, mutant ambushes, leap is interruptible mid-flight',()=>{
 for(const kind of ['runner','neomorph']){
  const o=floorRange(kind,4.3),e=o.enemies[0],events=[];
  tick(o,.03,{},events);
  assert.equal(e.casteAction.move,kind==='runner'?'juke':'leap');
  for(let i=0;i<80&&e.y<.28;i++)tick(o,.025,{},events);
  assert.ok(e.y>.27);assert.ok(e.mid>e.y);
  e.stun=.85;tick(o,.5,{},events);
  assert.equal(e.casteAction,null);assert.equal(e.y,0);assert.equal(o.player.health,100);
  assert.ok(events.some(q=>q.type==='casteStop'&&q.why==='stun'));
 }
});

test('FID-06 · facehugger crosses a real arc, retains break-free and rejects synthetic hosts',()=>{
 const o=floorRange('facehugger',3),e=o.enemies[0];tick(o,.50);
 assert.ok(e.y>1&&o.player.latched===null);tick(o,.25);
 assert.equal(o.player.latched.id,e.id);
 for(let i=0;i<7;i++)o.step(.033,{usePressed:true});
 assert.equal(o.player.latched,null);assert.equal(e.hp,0);
 const synthetic=floorRange('facehugger',2,{perks:{immune:true},squad:['alden3']}),m=synthetic.mates[0];
 Object.assign(m,{x:0,z:1.3,rounds:0,reserve:0,cool:90});
 const events=tick(synthetic,3);
 assert.ok(!events.some(a=>a.type==='latched'||a.move==='latch'));
 assert.equal(synthetic.player.health,100);assert.equal(m.hp,m.max);
 const dodge=floorRange('facehugger',3);tick(dodge,.04);tick(dodge,1,{side:1});
 assert.equal(dodge.player.latched,null);
});

test('FID-06 · story 12 the third wave, remaining seconds, casualties and crest return once on all difficulty levels',()=>{
 for(const difficulty of [0,1,2]){
  const opts={mission:m12,seed:2179,difficulty};
  let o=createFieldOperation(opts);
  Object.assign(o.player,o.site.points[0]);
  const advance=sec=>{
   for(let i=0;i<sec*20;i++){
    for(const e of o.enemies)e.stun=2;
    o.step(.05,{});o.drain();
   }
  };
  advance(51);const royal=o.enemies.find(q=>q.kind==='praetorian'),victim=o.enemies.find(q=>q.slot==='obj0:warrior:0');
  assert.ok(royal);royal.hp-=171;royal.shell-=3;victim.hp=0;victim.diedAt=o.time;
  const s=save(o),hold=o.holdLeft;
  assert.equal(s.defence.fired,3);assert.ok(hold>8.9&&hold<9.1);
  o=createFieldOperation({...opts,resume:s});
  assert.equal(o.holdLeft,hold);assert.equal(o.enemies.filter(q=>q.kind==='praetorian').length,1);
  assert.equal(o.enemies.at(-1).hp,royal.hp);assert.equal(o.enemies.at(-1).shell,royal.shell);
  Object.assign(o.player,o.site.points[0]);advance(1);
  const again=save(o);
  assert.equal(again.adaptationMemory.samples.find(q=>q.slot===victim.slot).hp,0);
  o=createFieldOperation({...opts,resume:again});
  assert.equal(o.enemies.filter(q=>q.kind==='praetorian').length,1);
  Object.assign(o.player,o.site.points[0]);advance(9);assert.equal(o.objectiveIndex,1);assert.ok(!save(o).defence);
  for(const damage of [
   q=>q.defence.fired=2,q=>q.defence.left=100,q=>q.defence.index=1,
   q=>q.adaptationMemory.samples.pop(),q=>q.adaptationMemory.samples.find(a=>a.kind==='praetorian').shell=1e5
  ]){
   const bad=structuredClone(s);damage(bad);const copy=structuredClone(bad);
   assert.throws(()=>createFieldOperation({...opts,resume:bad}),/Invalid field/);assert.deepEqual(bad,copy);
  }
 }
});

import {rangeOptions,loanGun} from '../src/spee/game/firing-range.mjs';
import {DRILL_SHEETS,ENCOUNTER_PROFILES} from '../src/spee/game/encounter-profiles.mjs';
import {createEncounterDrill} from '../src/spee/game/encounter-drill.mjs';
const practice=createCareer({name:'C-02'},null,{exercise:true});
const bench=(kind,weapon='m41a_pulse_rifle')=>rangeOptions(loanGun(weapon),practice.wardrobe,'contact-'+kind);
const chamber=(kind,weapon)=>createFieldOperation(bench(kind,weapon));
function fieldVolley(o,duration=34){
 const events=[];let release=false;
 tick(o,duration,op=>{
  const p=op.player;
  const e=op.enemies.filter(q=>q.hp>0&&!q.hidden&&!q.surrendered).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  const yaw=e?Math.atan2(e.x-p.x,e.z-p.z):0;
  const pitch=e?Math.atan2(e.mid-p.y-1.6,Math.hypot(e.x-p.x,e.z-p.z)):0;
  const fire=!!e&&!!op.arsenal.rounds()&&!p.latched&&op.time>.2;
  const usePressed=!!p.latched&&!release;release=usePressed;
  return {yaw,pitch,fire,aim:true,reload:!op.arsenal.rounds()&&!p.reloading,usePressed};
 },events);
 return events;
}
import {enemyCall} from '../tools/spee-preview/enemy-panel.mjs';
import {ARMORY} from '../src/spee/core/armory.mjs';

test('FID-06 · all eleven missing reference keys stay distinct, exercise-only and reject archive or crossover admission',()=>{
 const keys=['afe1/irradiated-spitter','afe1/three','afe1/pathogen-husk','afe1/maintenance-synth','afe1/overcharged-warden',
  'afe2/siren','afe2/gasbag','afe2/wey-yu-worker','dark-descent/titan','dark-descent/numinous','dark-descent/wy-private-security'];
 const rows=Object.values(DRILL_SHEETS);
 assert.equal(rows.length,55);
 assert.equal(Object.keys(ENCOUNTER_PROFILES).length,45);
 for(const key of keys){
  const found=rows.filter(q=>q.source===key);
  assert.equal(found.length,1,key);
  const p=found[0];assert.ok(!ENEMIES[p.id]);
  assert.ok(p.fr&&p.en&&p.hintFr&&p.hintEn);
  const trial=chamber(p.id);
  assert.equal(trial.mission.kind,'training');assert.equal(trial.mission.reward,0);
  assert.equal(trial.enemies[0].spec.source,key);
  assert.throws(()=>createFieldOperation({...bench(p.id),mission:{...bench(p.id).mission,archiveIsolated:true}}),/Invalid simulator/);
  assert.throws(()=>createFieldOperation({...bench(p.id),mission:{...bench(p.id).mission,avp:true}}),/Invalid simulator/);
  assert.throws(()=>createFieldOperation({...bench(p.id),mission:{...bench(p.id).mission,kind:'main'}}),/Invalid simulator/);
  assert.throws(()=>createFieldOperation({...bench(p.id),resume:save(trial)}),/Invalid simulator/);
 }
 assert.throws(()=>bench('constructor'),/Unknown practice/);
 assert.throws(()=>bench('yautja'),/Unknown practice/);
 const cross=loanGun(ARMORY.find(p=>p.avp).id,null,{crossover:true});
 assert.throws(()=>rangeOptions(cross,practice.wardrobe,'contact-runner'),/ordinary practice weapon/);
 const original=missionById('archive-sulaco');
 assert.equal(createFieldOperation({mission:original}).chamber,undefined);
 assert.ok(createFieldOperation({mission:AVP_MISSION}).enemies.every(e=>!e.spec));
 assert.ok(!MISSIONS.some(m=>m.encounter));
});

test('FID-06 · all 55 contact cards finish under real M41A fire, with no free rounds, career slots or earned XP',()=>{
 const rack=loanGun('m41a_pulse_rifle'),before=structuredClone(rack.checkpoint()),initial=practice.save();
 for(const row of Object.values(DRILL_SHEETS)){
  const opts=rangeOptions(rack,practice.wardrobe,'contact-'+row.id);
  const o=createFieldOperation(opts);
  const stock=o.arsenal.rounds()+o.arsenal.stock();
  assert.deepEqual(o.enemies.map(q=>q.kind),row.kinds);
  const events=fieldVolley(o);
  assert.equal(o.status,'complete',row.id);assert.ok(o.player.health>0,row.id);
  assert.equal(o.course.done,row.kinds.length,row.id);
  assert.ok(o.player.shots>0&&o.player.hits>0,row.id);
  assert.equal(o.arsenal.rounds()+o.arsenal.stock(),stock-o.player.shots,row.id);
  assert.ok(events.some(e=>e.type==='complete'));
  assert.equal(o.result().course.encounter,true);
  assert.equal(o.mission.reward,0);
  for(const a of events.filter(q=>q.type==='casteCue')){
   assert.ok(enemyCall(a,'fr')?.text);assert.ok(enemyCall(a,'en')?.text);
  }
  assert.deepEqual(rack.checkpoint(),before);
 }
 assert.deepEqual(practice.save(),initial);
});

test('FID-06 · visible split salvo flies as three physical shots and collides with newly raised cover',()=>{
 const r=chamber('splitSpit');
 tick(r,1.93);
 assert.equal(r.chamber.shots.length,3);
 const points=r.chamber.shots.map(q=>q.point[0]);
 assert.ok(points[0]!==points[1]&&points[1]!==points[2]);
 r.site.boxes.push({min:[-4,0,4],max:[4,3.8,4.3]});
 const a=tick(r,1.5);
 assert.equal(r.chamber.shots.length,0);
 assert.equal(a.filter(q=>q.type==='simImpact').length,3);
 assert.ok(r.pools.length>0&&r.pools.every(q=>q.z>4.29));
 assert.equal(r.player.health,100);
 const s=chamber('splitSpit');tick(s,4);
 assert.ok(s.player.health<100&&s.pools.some(p=>p.simPool));
 const gas=chamber('gasbag');tick(gas,3.9);
 assert.ok(gas.hostiles.obscurants.some(q=>q.simMist&&q.radius>1.3));
 assert.ok(gas.player.health<100);assert.ok(!gas.pools.some(p=>p.simPool));
});

test('FID-06 · neither a thermal jet nor a precision beam can turn through a bulkhead after wind-up',()=>{
 for(const [id,move] of [['marksman','beam'],['burner','torch'],['arcRelay','arc']]){
  const o=chamber(id);const e=o.enemies[0];
  const advance=()=>{for(let k=0;k<255&&!e.casteAction;k++)tick(o,.025);};
  advance();assert.equal(e.casteAction?.move,move);
  o.site.boxes.push({min:[-7,0,1.85],max:[7,4.2,2.1]});
  const ev=tick(o,1.9);
  const rays=ev.filter(q=>q.type==='simShot'&&q.id===e.id);
  assert.ok(rays.length>0);assert.ok(rays.every(q=>!q.hit));
  const live=chamber(id),a=tick(live,7);
  assert.ok(a.some(q=>q.type==='simShot'&&q.move===move&&q.hit),id);
 }
});

test('FID-06 · wounded machines use finite stock, hostile rally preserves surrender, gas never dispatches a service unit',()=>{
 const o=chamber('fitter'),[f,m]=o.enemies;
 const cap=f.stock;m.hp=24;const amount=m.hp;
 const ev=tick(o,10);
 assert.ok(ev.some(q=>q.type==='simSupport'&&q.move==='repair'));
 assert.ok(m.hp>amount&&f.stock<cap);
 assert.ok(Math.abs((m.hp-amount)-(cap-f.stock))<.0001);assert.equal(m.hp,m.ai.hp);
 assert.equal(f.ai.immuneGas,true);assert.notEqual(f.ai.archetype,'working_joe');
 const w=chamber('mentor'),[leader,h,g]=w.enemies;
 h.ai.morale=.61;g.ai.morale=.09;g.surrendered=true;
 const events=tick(w,.2);
 assert.ok(events.some(q=>q.type==='simSupport'&&q.move==='rally'&&q.count===1));
 assert.ok(h.ai.morale>.68);assert.equal(g.ai.morale,.09);assert.equal(g.surrendered,true);
 assert.equal(leader.spec.lineage,'human');
});

test('FID-06 · X-ray material classification and a placed jammer use the ground kit on real exercisers',()=>{
 for(const [id,label,emp] of [['worker','Synthetic',true],['spider','Automaton',true],['joe','Synthetic',true],['hunter3','Biological activity',false]]){
  const o=chamber(id),e=o.enemies[0],p=o.player;
  Object.assign(e,{x:0,z:4,y:0,mid:(ENCOUNTER_PROFILES[id]??ENEMIES[id]).height*.55,think:0,visible:true});
  p.pitch=Math.atan2(e.mid-1.6,e.z-p.z);
  o.step(.02,{instrument:'xray',pitch:p.pitch});
  assert.ok(o.instruments.note.en.startsWith(label),id);
  assert.equal(o.arsenal.state.torchBatteryPct,97);
  o.step(.05,{instrument:'jammer',yaw:Math.PI/2,pitch:0});o.step(.05,{});
  assert.equal(e.ai.mode==='emp_stunned',emp,id);assert.equal(e.stun>0,emp,id);
 }
});

test('FID-06 · Silene preserves royal clearance and never reattaches a released queen, including mid-windup saves',()=>{
 const opts={mission:m08,seed:7};
 const o=createFieldOperation(opts),e=o.enemies.find(q=>q.kind==='queen');
 const core=o.site.rooms.find(q=>q.id===o.site.broodRoom);
 const basic=createFieldOperation({...opts,mission:{...m08,boss:undefined}});
 assert.equal(core.id,o.site.points[0].room);
 assert.deepEqual(o.site.rooms.filter(r=>r.tall).map(r=>r.id),[core.id]);
 assert.ok(core.tall>ENEMIES.queen.height);
 assert.equal(o.site.height,5.7);assert.equal(core.tall,o.site.height);
 assert.equal(basic.site.height,3.4);
 assert.deepEqual(o.site.points,basic.site.points);
 assert.deepEqual(o.site.doors,basic.site.doors);
 assert.ok(o.site.lamps.some(l=>l.room===core.id&&l.y>ENEMIES.queen.height));
 assert.equal(e.anchored,true);
 tick(o,2);
 assert.deepEqual([e.x,e.z],[core.x,core.z]);assert.equal(e.anchored,true);
 const initial=save(o);
 Object.assign(o.player,{x:e.x,z:e.z+3});
 const ev=tick(o,.35);
 assert.ok(ev.some(v=>v.type==='casteStart'&&v.move==='release'&&v.id===e.id));
 assert.ok(ev.some(v=>v.type==='casteCue'&&v.line==='release'&&enemyCall(v,'en')&&enemyCall(v,'fr')));
 assert.equal(e.anchored,false);assert.equal(e.casteAction.move,'release');
 const resume=save(o),again=createFieldOperation({...opts,resume});
 const free=again.enemies.find(q=>q.kind==='queen');
 assert.equal(free.anchored,false);assert.equal(free.casteAction,undefined);
 assert.ok(!tick(again,.5).some(v=>v.move==='release'));
 for(const mode of ['guard','hurt']){
  const s=structuredClone(initial),samples=s.adaptationMemory.samples;
  if(mode==='guard')for(const q of samples.filter(q=>q.kind==='warrior'&&q.slot.startsWith('obj0:')))q.hp=0;
  if(mode==='hurt')samples.find(q=>q.kind==='queen').hp--;
  const other=createFieldOperation({...opts,resume:s});
  assert.equal(tick(other,.08).filter(v=>v.type==='casteStart'&&v.move==='release').length,1);
 }
 for(const sample of [q=>q.kind==='queen',q=>q.kind==='warrior']){
  const s=structuredClone(resume);
  s.adaptationMemory.samples.find(sample).anchored='1';
  const copy=structuredClone(s);
  assert.throws(()=>createFieldOperation({...opts,resume:s}),/Invalid field/);
  assert.deepEqual(s,copy);
 }
});

test('FID-06 · a real ch08 squad holds its ground to aim and extracts on normal without invulnerability',()=>{
 const o=createFieldOperation({mission:m08,difficulty:1,seed:2179,squad:['alden3','marceau','mensah']});
 const q=o.enemies.find(e=>e.kind==='queen'),c=o.site.rooms.find(e=>e.id===o.site.broodRoom);
 // V192 already walks, opens doors, turns towards a visible contact, fires and treats wounds.
 // Use the ordinary aimsight button while shooting. No actor, damage or mission state is overwritten.
 const control=Object.create(o,{step:{value:(dt,input)=>o.step(dt,input.fire?{...input,aim:true,forward:0,side:0}:input)}});
 const pilot=createAutopilot(control),moves=[];
 for(let i=0;i<3200&&o.status==='active';i++){
  pilot(.05);
  for(const a of o.drain()){
   if(a.type==='choice')o.choose(a.options[0][0]);
   if(a.id===q.id&&a.type==='casteStart')moves.push(a.move);
  }
  assert.ok(Math.max(Math.abs(q.x-c.x),Math.abs(q.z-c.z))<4,'queen crossed a 2.5 m lintel');
 }
 assert.ok(o.player.shots>95&&o.player.health>0&&o.player.health<100);
 assert.equal(moves.filter(x=>x==='release').length,1);
 assert.equal(moves.filter(x=>x==='call').length,2);
 assert.ok(moves.includes('charge'));assert.equal(q.hp,0);
 assert.equal(o.status,'complete');assert.equal(o.result().ok,true);
});

test('FID-06 · closed eggs ignore a synthetic Marine and sense a biological visitor in the same room',()=>{
 const o=createFieldOperation({mission:m08,seed:7,squad:['alden3']});
 const egg=o.eggs[0],m=o.mates[0];
 Object.assign(m,{x:egg.x,z:egg.z,cool:90});
 tick(o,.025);
 assert.equal(m.synthetic,true);assert.equal(egg.state,'closed');
 Object.assign(o.player,{x:egg.x,z:egg.z});
 const events=tick(o,.025);
 assert.ok(events.some(e=>e.type==='egg'));
 assert.equal(egg.state,'opening');assert.ok(egg.left>1);
});

test('FID-06 · zero supplies at the exercise entrance, no recurring bonus farm, defeat returns a report',()=>{
 const o=chamber('marksman');
 const meter=createEncounterDrill(o.mission,42);
 meter.populate(()=>({hp:1}),()=>0);
 assert.equal(meter.read(10,{stopped:16,interrupted:14,avoided:9,broken:0},o.player).score,65);
 tick(o,4);
 assert.ok(o.player.health<100);assert.equal(o.waypoint,null);
 assert.notEqual(o.player.prompt,'supply');assert.equal(o.checkpoint().supply,0);
 const reserve=o.arsenal.stock();
 o.step(.025,{usePressed:true});
 assert.equal(o.arsenal.stock(),reserve);
 tick(o,90);
 assert.equal(o.status,'failed');assert.equal(o.result().ok,false);assert.equal(o.course.done,0);
 const prey=chamber('lurker'),foe=prey.enemies[0];
 tick(prey,5);assert.ok(foe.still&&foe.trackerSpeed===0);assert.equal(prey.player.health,100);
 const ev=tick(prey,1.3,{forward:1});
 assert.ok(foe.revealed&&!foe.still&&ev.some(q=>q.move==='leap'));
});

test('FID-06 · group alarm accelerates only the live pack. A suppressed call never rallies on impact',()=>{
 for(const id of ['siren','harbinger']){
  const o=chamber(id);const [leader,...group]=o.enemies;
  const ev=tick(o,2.025);
  assert.ok(ev.some(q=>q.id===leader.id&&q.type==='hiveCry'));
  assert.ok(group.every(q=>q.urge>o.time&&q.rushAt>q.urge));
 }
 const interrupted=chamber('siren'),signal=interrupted.enemies[0];
 tick(interrupted,1.15);
 assert.equal(signal.casteAction?.move,'alarm');
 tick(interrupted,.125,{aim:true,yaw:0,pitch:0,fire:true});
 assert.ok(signal.hp<signal.max);
 signal.net=.95;
 const events=tick(interrupted,1.155);
 assert.ok(events.some(q=>q.type==='casteStop'&&q.move==='alarm'&&q.why==='stun'));
 assert.ok(!events.some(q=>q.type==='hiveCry'&&q.id===signal.id));
 assert.ok(interrupted.enemies.slice(1).every(q=>!q.urge));
});

test('FID-06 · three distinct attacks before recovery, visible moult, non-royal shockwave, no duplicate detonation',()=>{
 const volley=chamber('hunter3'),hits=tick(volley,8);
 assert.equal(hits.filter(v=>v.type==='casteStart'&&v.move==='leap').length,3);
 assert.equal(volley.enemies[0].combo,0);assert.ok(volley.enemies[0].combinationAt>volley.time);
 const husk=chamber('carapace'),u=husk.enemies[0];
 const change=tick(husk,.85,()=>u.shed?{}:{fire:true,yaw:0,pitch:-.054});
 assert.ok(u.hp>0&&u.hp<u.max/2&&u.shed&&u.urge>husk.time);
 assert.equal(u.shell,0);
 assert.equal(change.filter(v=>v.type==='casteCue'&&v.line==='shed').length,1);
 const tower=chamber('tower'),shock=tick(tower,8);
 assert.ok(shock.some(v=>v.type==='simImpact'&&v.move==='stomp'));
 assert.ok(!shock.some(v=>v.move==='call'||v.type==='hiveCry'));assert.equal(tower.enemies[0].roars,undefined);
 const boiler=chamber('boiler'),death=tick(boiler,.7,{fire:true,yaw:0,pitch:-.059});
 assert.equal(death.filter(q=>q.type==='simImpact'&&q.move==='detonate').length,1);
 assert.ok(boiler.pools.some(p=>p.simPool));assert.equal(boiler.course.interrupted,0);
});

test('FID-06 · a real jammer interrupts the timed charge. A worker can pin but has no service-unit grip',()=>{
 const o=chamber('fuse'),e=o.enemies[0];
 tick(o,3);assert.equal(e.casteAction.move,'detonate');
 const ev=tick(o,.025,{instrument:'jammer',yaw:.3,pitch:0});
 tick(o,1.4,{},ev);
 assert.ok(ev.some(v=>v.type==='casteStop'&&v.move==='detonate'&&v.why==='stun'));
 assert.equal(o.player.health,100);assert.ok(e.hp>0&&e.stun>0);
 const cargo=chamber('worker');const onset=tick(cargo,5.5);
 assert.ok(onset.some(v=>v.type==='simShot'&&v.move==='control'&&v.hit));
 assert.ok(cargo.player.pinnedUntil>cargo.time);assert.ok(!cargo.player.grabbedBy);
});

test('FID-06 · all 55 contacts with the M56 brought in, then deployed with the IR link and real harness fitted',()=>{
 const rack=loanGun('m56_smartgun',{parts:{optic:'optic-ir-smartgun',belt_harness:'tantalus-m56-harness'}});
 const start=rack.checkpoint();
 for(const kind of Object.keys(DRILL_SHEETS)){
  const op=createFieldOperation(rangeOptions(rack,practice.wardrobe,'contact-'+kind));
  const stock=op.arsenal.rounds()+op.arsenal.stock();
  op.step(.025,{smartgunBrace:true});
  tick(op,.35);
  assert.equal(op.smartMount.state,'tight',kind);
  tick(op,.25,{fire:true,aim:true});
  assert.equal(op.smartMount.state,'extending',kind);
  assert.equal(op.player.shots,0,kind);
  fieldVolley(op);
  assert.ok(op.player.shots>0&&op.player.hits>0,kind);
  assert.equal(op.arsenal.rounds()+op.arsenal.stock(),stock-op.player.shots,kind);
  assert.equal(op.status,'complete',kind);
  assert.deepEqual(rack.checkpoint(),start);
 }
});
