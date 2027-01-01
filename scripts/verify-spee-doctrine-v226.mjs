// #102. Exercise the ship's actual career and the field actors through a
// full JSON round trip. No test-only abilities or synthetic inventory.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation,GRENADE_FLIGHT} from '../src/spee/game/field-sim.mjs';
import {createSquad3dRuntime} from '../src/spee/core/squad-3d-runtime.mjs';
import {KITS,RALLY} from '../src/spee/core/squad.mjs';
import {SPECIALTIES,REPLACEMENT_DAYS,RECRUIT_PLACES} from '../src/spee/game/service.mjs';
import {COMMAND,FIELD_KITS,TRADES,tune} from '../src/spee/game/field-doctrine.mjs';
import {REGIONS,readWounds,localInjury,strideOf,aimOf,gripOf,shockOf} from '../src/spee/game/crew-injuries.mjs';
import {factsOf,workFixture,fixtures} from '../src/spee/game/aboard.mjs';

const copy=q=>JSON.parse(JSON.stringify(q));
const load=c=>createCareer({},copy(c.save()));
const cp=o=>copy(o.checkpoint());
const rifle='m41a_pulse_rifle',pistol='m4a3_service_pistol',sniper='m42a_scope_rifle';
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,`${x} ≠ ${y}`);
function fresh(opts={}){
 const c=createCareer({name:'Thorne',seed:219,...opts});
 for(const stage of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(stage);
 return c;
}
function step(o,n,input={}){
 for(let i=0;i<Math.round(n*20);i++)o.step(.05,input);
}
function deploy({c=fresh(),kit=null,weapon=null,squad=['mensah','lindholm','marceau'],trade={},quiet=true,turret=false}={}){
 const p=c.program;
 if(kit)assert.ok(p.edit(kit).ok);
 for(const [id,t] of Object.entries(trade))assert.ok(p.book('qualify',id,t).ok);
 if(Object.keys(trade).length)c.advance(Object.keys(trade).length*.5);
 if(weapon)assert.ok(c.arsenal.equipWeapon(weapon).ok);
 c.setSquad(squad);
 assert.ok(c.accept('ch02-silent-colony').ok);
 const op=createFieldOperation({...c.fieldOptions(),turret});
 if(quiet)op.enemies.length=0;
 op.drain();return {c,o:op,t:op.fireteam.skills};
}
function reload(c,o,quiet=true){
 c.recordCheckpoint(cp(o));const a=load(c),b=createFieldOperation(a.fieldOptions());
 if(quiet)b.enemies.length=0;return {c:a,o:b,t:b.fireteam.skills};
}

test('Two command channels keep the eight service professions and the seven kits independent',()=>{
 assert.deepEqual(Object.keys(FIELD_KITS),KITS);assert.equal(KITS.length,7);
 assert.equal(Object.keys(SPECIALTIES).length,8);
 assert.deepEqual(Object.keys(TRADES),['sergeant','gunner','medic','recon','tecker']);
 assert.equal(RECRUIT_PLACES,4);assert.equal(REPLACEMENT_DAYS,9);
 const c=fresh({specialty:'technician'}),before=copy(c.save()),p=c.program;
 assert.ok(!before.program);assert.deepEqual(load(c).save(),c.save());
 assert.equal(p.edit('sergeant').reason,'invalid');assert.ok(p.edit('recon').ok);
 assert.equal(p.book('qualify','alden3','medic').reason,'invalid');
 assert.ok(p.book('qualify','mensah','recon').ok);c.advance(.5);
 assert.equal(c.mate('mensah').cls,'technician');assert.equal(c.mate('mensah').qualification,'recon');
 const {o}=deploy({c});assert.equal(o.player.turrets,1);
 assert.equal(o.fireteam.skills.state.kit.id,'recon');
 assert.equal(o.fireteam.skills.state.trades[0].id,'recon');
 const {c:a}=reload(c,o);assert.equal(a.program.edit('gunner').reason,'busy');
 assert.equal(a.program.book('study','doc').reason,'busy');
 assert.equal(a.state.specialty,before.profile.specialty);
 a.abandon();
 for(const kind of ['archive','training']){
  const e=a.missions().find(q=>q.mission.kind===kind&&q.available);
  assert.ok(e&&a.accept(e.mission.id).ok);
  const x=createFieldOperation(a.fieldOptions());
  assert.equal(x.fireteam.skills,null);assert.ok(x.mates.every(q=>!q.qualification&&!q.wounds));
  const memory=copy(a.program.state);a.abandon(x.checkpoint());assert.deepEqual(a.program.state,memory);
 }
});
test('Three shipboard lanes issue once, finish in order and survive the delivery boundary',()=>{
 const source=fresh().save();source.cargo.parts=1;source.cargo.medical=1;
 source.injured.marceau=source.day+5;
 source.condition.marceau={stress:52,fatigue:48,xp:3,wounds:{...readWounds(),head:45}};
 let c=createCareer({},source),p=c.program;const req=c.state.wallet.req;
 assert.equal(p.book('care','lindholm').reason,'healthy');
 const badge=p.book('qualify','mensah','gunner'),study=p.book('study','doc'),
 shield=p.book('shield','phalanx'),care=p.book('care','marceau');
 assert.deepEqual([badge.left,study.left,shield.left,care.left],[12,30,18,12]);
 assert.equal(shield.stock,'parts');assert.equal(care.stock,'medical');
 assert.equal(c.state.cargo.parts,0);assert.equal(c.state.cargo.medical,0);
 const due=req-study.req-badge.req;
 assert.equal(c.state.wallet.req,due);
 for(const q of [badge,study,shield,care])assert.equal(p.book(q.type,q.target,q.trade).reason,'pending');
 c.advance(.49);c=load(c);assert.equal(c.program.role('mensah'),null);
 c.advance(.01);c=load(c);p=c.program;
 assert.equal(c.mate('marceau').wounds.head,13);assert.equal(c.state.injured.marceau,source.day+4);
 assert.equal(p.role('mensah'),'gunner');assert.equal(p.book('qualify','mensah','gunner').reason,'invalid');
 c.advance(0);assert.equal(c.mate('marceau').wounds.head,13);
 assert.equal(c.state.injured.marceau,source.day+4);
 c.advance(.25);assert.equal(p.state.shield,true);assert.equal(p.state.kits.doc.rank,0);
 c=load(c);c.advance(.5);assert.equal(c.program.state.kits.doc.rank,1);
 assert.equal(c.program.state.pending.length,0);assert.equal(c.state.wallet.req,due);
 assert.equal(c.state.cargo.parts,0);assert.equal(c.state.cargo.medical,0);
 const old=c.state.injured.marceau;c.tend('marceau');const revised=c.state.injured.marceau;
 assert.ok(revised<old);c.tend('marceau');assert.equal(c.state.injured.marceau,revised);
 assert.deepEqual(load(c).program.state,c.program.state);
});
test('Queue limits, bad receipts, clocks and unknown actors cannot create unlocks or charges',()=>{
 const c=fresh(),p=c.program;
 for(const id of KITS.slice(0,3))assert.ok(p.book('study',id).ok);
 const before=c.save();assert.equal(p.book('study',KITS[4]).reason,'full');
 assert.equal(p.book('care','unknown').reason,'invalid');
 assert.deepEqual(c.save(),before);
 for(const change of [s=>s.pending.push({...s.pending[0]}),s=>s.pending[0].tick=s.tick,
  s=>s.skills.fake='medic',s=>s.pending[0].target='fake',s=>s.kit='__proto__',s=>s.tick++,
  s=>s.kits.doc.grid=[{id:'economy',at:0}],s=>s.pending[0].stock='parts']){
  const bad=copy(before);change(bad.program);assert.throws(()=>createCareer({},bad),/Invalid squad/);
 }
 assert.deepEqual(c.save(),before);
 const zero=fresh().save();zero.spent.req+=fresh().state.wallet.req;const poor=createCareer({},zero);
 assert.equal(poor.program.book('study','recon').reason,'funds');
 assert.equal(poor.program.state.pending.length,0);assert.equal(poor.state.wallet.req,0);
});
test('Modules have shapes, costs, rank gates, compatibility, a preview, a reset and per-kit memory',()=>{
 const c=fresh(),p=c.program;p.edit('doc');
 assert.equal(p.preview('duration',0).reason,'incompatible');
 assert.equal(p.move('cycle',2).reason,'edge');
 assert.equal(p.move('boost',0).reason,'level');
 assert.ok(p.move('cycle',3).ok);p.edit('gunner');
 assert.deepEqual(p.state.kits.gunner.grid,[]);
 assert.ok(p.preview('duration',0).ok);assert.equal(p.state.kits.gunner.grid.length,0);
 assert.ok(p.move('duration',0).ok);assert.equal(p.move('cycle',0).reason,'overlap');
 assert.equal(p.move('cycle',1).reason,'capacity');
 assert.equal(p.book('fit','gunner').reason,'tour');
 p.book('study','gunner');c.advance(.75);
 assert.ok(p.move('cycle',1).ok);assert.equal(p.move('economy',4).reason,'capacity');
 const v=tune('gunner',p.state.kits.gunner.grid);
 assert.ok(v.seconds>FIELD_KITS.gunner.seconds&&v.reload<FIELD_KITS.gunner.reload);
 p.edit('doc');assert.deepEqual(p.state.kits.doc.grid,[{id:'cycle',at:3}]);
 const r=load(c),w=r.state.wallet.req;
 r.program.move(null);assert.equal(r.program.state.kits.doc.grid.length,0);
 assert.equal(r.program.state.kits.gunner.grid.length,2);assert.equal(r.state.wallet.req,w);
});

test('The seven kits behave differently, charge real inventory, and require compatible equipment',()=>{
 const shots=[];
 for(const id of [null,'gunner']){
  const {o,t}=deploy({kit:id});
  if(id){
   const before=o.arsenal.trackerCharge;assert.ok(t.use().ok);
   assert.equal(t.use().reason,'cool');assert.equal(o.arsenal.trackerCharge,before-4);
  }
  const n=o.arsenal.rounds();o.step(.05,{fire:true,aim:true});
  assert.equal(o.arsenal.rounds(),n-1);
  const event=o.drain().find(e=>e.type==='shot');
  shots.push(Math.hypot(...event.direction.slice(0,2)));
 }
 assert.ok(shots[1]<shots[0]*.71);
 const recoil=[];
 for(const id of [null,'lancer']){
  const {o,t}=deploy({weapon:sniper,kit:id});
  if(id)assert.ok(t.use().ok);
  step(o,.05,{fire:true});assert.equal(o.player.shots,1);
  recoil.push(o.player.recoil);
 }
 near(recoil[1],recoil[0]*.45);
 assert.equal(deploy({kit:'lancer'}).t.use().reason,'heavy');
 const arcs=[];
 for(const id of [null,'demolisher']){
  const {o,t}=deploy({kit:id});
  if(id)assert.ok(t.use().ok);
  const n=o.arsenal.state.grenades30mm;
  step(o,.05,{grenade:true,yaw:0,pitch:-.085});
  assert.equal(o.arsenal.state.grenades30mm,n-1);
  const proj=o.projectiles[0];assert.equal(proj.kind,'m40');
  const rise=proj.vy+proj.age*GRENADE_FLIGHT.gravity;
  near(Math.hypot(proj.vx,proj.vz,rise),GRENADE_FLIGHT.speed);
  arcs.push(rise);
 }
 assert.ok(arcs[1]>arcs[0]+.5&&arcs[1]<0);
 const work=[];
 for(const kit of [null,'technician']){
  const {o,t}=deploy({kit});if(kit)assert.ok(t.use().ok);
  Object.assign(o.player,{x:0,z:3.4});step(o,1.8,{use:true,yaw:0,pitch:-.25});
  assert.ok(o.arsenal.state.welderFuelPct<100);work.push(o.site.doors[0].welded);
 }
 assert.deepEqual(work,[false,true]);
 const {o,t}=deploy({kit:'recon'}),m=o.mates[0];
 Object.assign(m,{x:o.player.x,z:o.player.z+36,trackerSpeed:1});
 assert.ok(o.tracker().every(q=>q.d<35));assert.ok(t.use().ok);assert.ok(o.player.tracker);
 assert.equal(o.arsenal.trackerCharge,92);assert.ok(o.tracker().some(q=>q.d===36));
 m.trackerSpeed=0;assert.ok(o.tracker().every(q=>q.d<35));
 step(o,15);assert.equal(t.active,null);assert.ok(t.state.kit.cool>0);
});
test('A workshop screen uses front plate life, blocks a real line behind the Marine and leaves flanks open',()=>{
 const c=fresh();c.program.edit('phalanx');const before=c.state.wallet.req;
 assert.equal(deploy({c,kit:'phalanx',weapon:pistol}).t.use().reason,'build');
 c.abandon();c.program.book('shield','phalanx');c.advance(.75);
 assert.equal(c.state.wallet.req,before-32);
 const {o,t}=deploy({c,weapon:pistol,kit:'phalanx'});
 assert.ok(t.use().ok);assert.equal(o.arsenal.torchCharge,94);
 step(o,.2,{aim:true,yaw:0});assert.ok(t.shield);
 const point={x:0,y:0,z:2},front=o.protection.hp('front'),m=o.mates[0];
 Object.assign(m,{x:o.player.x,z:o.player.z-1});
 const received=t.guard(m,20,point,'ballistic');
 near(received,7.2);assert.ok(o.protection.hp('front')<front);
 const now=o.protection.hp('front');
 m.x+=2;assert.equal(t.guard(m,20,point,'claw'),20);
 assert.equal(t.guard(o.player,20,{x:-3,z:-2},'claw'),20);
 assert.equal(t.guard(o.player,20,point,'acid'),20);
 assert.equal(o.protection.hp('front'),now);
 step(o,.05,{aim:false});assert.equal(t.guard(o.player,20,point,'claw'),20);
 const a=reload(c,o);a.c.abandon(cp(a.o));
 assert.ok(a.c.state.armor<100);assert.ok(a.c.arsenal.torchCharge<=94);
});
test('One dressing treats one nearby casualty, never pays for a second free heal or a revival',()=>{
 const {o,c,t}=deploy({kit:'doc',squad:['mensah','alden3']}),[m,a]=o.mates;
 a.hp-=20;assert.equal(t.use().reason,'healthy');
 assert.equal(o.player.medkits,3);m.hp-=60;m.wounds.leftLeg=44;m.wounds.head=15;
 m.z=o.player.z-4;assert.equal(t.use().reason,'healthy');
 Object.assign(m,{x:o.player.x,z:o.player.z-1});assert.equal(t.use().target,m.id);
 assert.equal(m.hp,m.max-32);assert.equal(m.wounds.leftLeg,16);assert.equal(m.wounds.head,15);
 assert.equal(o.player.medkits,2);assert.equal(t.use().reason,'cool');
 const b=reload(c,o);assert.equal(b.o.player.medkits,2);assert.equal(b.t.use().reason,'cool');
 assert.equal(b.o.mates[0].hp,m.hp);assert.deepEqual(b.o.mates[0].wounds,m.wounds);
 step(b.o,26.1);const q=b.o.mates[0];q.down=1;q.hp=0;
 assert.equal(b.t.use().reason,'healthy');assert.equal(b.o.player.medkits,2);
});
test('A solo action, its cell charge and cooldown outlive a save. Forged phases and timers are refused',()=>{
 const {o,c,t}=deploy({kit:'gunner',squad:[]});
 assert.ok(t.use().ok);step(o,2);
 const a=reload(c,o);near(a.t.active.left,6);
 assert.equal(a.o.mates.length,0);assert.equal(a.o.arsenal.trackerCharge,96);assert.equal(a.t.use().reason,'cool');
 const base=a.c.fieldOptions();
 for(const change of [s=>s.own.left=80,s=>s.own.cool=0,s=>s.own.uses=-1,s=>s.points=10,s=>s.kit='recon',s=>s.weapon='not-real',s=>s.weapon=null,s=>s.weapon=pistol,s=>s.own.cool=10]){
  const resume=copy(base.resume);change(resume.fireteam.skills);
  assert.throws(()=>createFieldOperation({...base,resume}),/Invalid squad ability/);
 }
 assert.deepEqual(a.c.fieldOptions().resume,base.resume);
 step(a.o,28);assert.ok(a.t.use().ok);assert.equal(a.o.arsenal.trackerCharge,92);
});

test('The sergeant must actually be present, a spent rally cannot be repeated after reloading V190',()=>{
 const rt=createSquad3dRuntime();assert.equal(rt.stabilizeSquadByLeader().reason,'steady');
 rt.stepPressure(5,{threatLevel:1,darkness:true});
 const before=rt.state.members.find(m=>m.id==='lindholm').stress;
 assert.ok(rt.stabilizeSquadByLeader().ok);
 assert.equal(rt.state.members.find(m=>m.id==='lindholm').stress,before-RALLY.recovery);
 const same=createSquad3dRuntime(copy(rt.checkpoint()));
 assert.equal(same.stabilizeSquadByLeader().reason,'cooldown');
 for(const dt of [10,10,5])same.stepPressure(dt,{threatLevel:1});
 assert.equal(same.state.rallyLeft,1);same.stepPressure(1,{threatLevel:1});
 assert.ok(same.stabilizeSquadByLeader().ok);
 const absent=rt.checkpoint();absent.squad.members.find(m=>m.id==='lindholm').status='evacuated';
 const alone=createSquad3dRuntime(absent);assert.equal(alone.stabilizeSquadByLeader().reason,'leader');
 assert.throws(()=>createSquad3dRuntime({...absent,rallyLeft:-4}),/rally/);
});
test('On foot, pressure follows physical leadership. A far, fallen or shaken commander cannot steady the line',()=>{
 const measure=({specialty,far,fallen,shaken})=>{
  const {o}=deploy({c:fresh({specialty}),squad:specialty?['mensah']:['mensah','lindholm']});
  const [m,lead]=o.mates;
  o.site.dark=true;o.player.torch=false;
  if(far)m.z+=14;
  if(fallen){lead.hp=0;lead.down=1;lead.safe=true;}
  if(shaken)lead.nerve=65;
  step(o,.1);
  return [m.nerve,m.leadershipBonus];
 };
 const [base]=measure({specialty:'rifleman'}),[leader,nearby]=measure({specialty:'leader'});
 near(leader,base*.5);assert.ok(nearby);
 near(measure({specialty:'leader',far:true})[0],base);
 near(measure({})[0],base*.65);
 for(const opts of [{far:true},{fallen:true},{shaken:true}])near(measure(opts)[0],base);
 const {o,c}=deploy({squad:['mensah']});o.mates[0].nerve=82;
 o.command('regroup');assert.equal(o.mates[0].nerve,47);
 const saved=reload(c,o),m=saved.o.mates[0];
 saved.o.command('regroup');assert.equal(m.nerve,47);assert.equal(m.steadied,26);
 step(saved.o,25.9);m.nerve=50;saved.o.command('regroup');assert.equal(m.nerve,50);
 step(saved.o,.1);m.nerve=50;saved.o.command('regroup');assert.equal(m.nerve,15);
});
test('Command reserve is shared. Specialists spend one charge, recharge under command, respect lost links and cannot duplicate it',()=>{
 const {o,t,c}=deploy({trade:{lindholm:'sergeant',mensah:'gunner',marceau:'medic'}});
 const [tech,leader,medic]=o.mates;
 assert.equal(t.state.points,COMMAND.capacity);assert.equal(t.use('marceau').reason,'healthy');
 const dressings=medic.dressings;tech.hp-=40;
 assert.ok(t.use('lindholm').ok);assert.equal(t.state.points,2);
 assert.ok(t.use('mensah').ok);assert.equal(t.state.points,0);
 assert.equal(t.use('marceau').reason,'points');assert.equal(medic.dressings,dressings);
 assert.equal(t.use('mensah').reason,'cool');
 o.command('regroup');assert.equal(t.state.points,0);
 step(o,6);
 const saved=reload(c,o);near(saved.t.state.progress,6/COMMAND.leaderSeconds);
 assert.equal(saved.t.state.points,0);
 step(saved.o,7.2);assert.equal(saved.t.state.points,1);
 const [m,l,d]=saved.o.mates;
 Object.assign(m,{x:d.x,z:d.z+.75});
 const life=m.hp;assert.ok(saved.t.use('marceau').ok);
 assert.equal(m.hp,life+26);assert.equal(d.dressings,dressings-1);
 assert.equal(saved.t.use('marceau').reason,'cool');
 l.down=1;l.hp=0;l.safe=true;step(saved.o,.2);assert.equal(saved.t.state.seconds,COMMAND.seconds);
 for(const q of saved.o.mates)Object.assign(q,{down:1,hp:0,safe:true});
 const held=saved.t.state.progress;step(saved.o,1);near(saved.t.state.progress,held);
 assert.ok(leader.skill.uses===1);assert.equal(saved.t.state.points,0);
});
test('A trained combat technician spends actual fuel and completes a close-and-weld order sooner',()=>{
 const rates=[];
 for(const enhanced of [false,true]){
  const {o,t}=deploy({trade:{mensah:'tecker'},squad:['mensah']});
  if(enhanced)assert.ok(t.use('mensah').ok);
  assert.ok(o.fireteam.issue({type:'weld_airlock',assigneeId:'mensah'}).ok);
  let ticks=0;while(o.fireteam.task&&ticks++<140)step(o,.05);
  assert.ok(o.site.doors[0].welded);
  assert.ok(o.mates[0].welderFuel<100);assert.equal(o.arsenal.state.welderFuelPct,100);
  rates.push(ticks);
 }
 assert.ok(rates[1]<rates[0]-8);
});
test('A gunner really expends extra ammunition. A circular sweep only reports moving echoes and debits its own tracker',()=>{
 const ammunition=[];
 for(const active of [false,true]){
  const {o,t}=deploy({trade:{mensah:'gunner'},squad:['mensah'],quiet:false}),m=o.mates[0];
  const e=o.enemies[0];o.enemies.length=1;
  Object.assign(e,{x:0,z:3,y:0,awake:true,think:99,range:{x:0,index:0,travel:0},visible:false,hidden:false,hp:500,max:500});
  Object.assign(m,{x:0,z:-2.7});Object.assign(o.player,{x:2,z:0});
  if(active)assert.ok(t.use('mensah').ok);
  const old=m.rounds;step(o,1.3);
  assert.equal(o.drain().filter(q=>q.type==='allyShot').length,old-m.rounds);
  ammunition.push(old-m.rounds);
 }
 assert.ok(ammunition[1]>ammunition[0]);
 const {o,t,c}=deploy({squad:['mensah'],trade:{mensah:'recon'}}),m=o.mates[0];
 assert.ok(t.use('mensah').ok);assert.equal(m.trackerBattery,92);
 assert.equal(o.arsenal.trackerCharge,100);step(o,.05);
 assert.equal(m.watch.count,0);
 step(o,.65,{side:1});assert.ok(m.watch.count>0);
 assert.deepEqual(Object.keys(m.watch).sort(),['count','range']);
 const saved=reload(c,o);assert.equal(saved.o.mates[0].trackerBattery,92);
 assert.equal(saved.t.use('mensah').reason,'cool');
});
test('A qualified rescuer without a medic’s own stock must borrow a kit within reach, with no free healing',()=>{
 const {o,t}=deploy({squad:['mensah'],trade:{mensah:'medic'}}),m=o.mates[0];
 m.hp-=32;
 assert.equal(m.dressings,0);assert.equal(m.medic,false);
 m.z=o.player.z+3;assert.equal(t.use(m.id).reason,'kits');
 Object.assign(m,{x:o.player.x,z:o.player.z+1});
 const r=t.use(m.id);assert.ok(r.ok&&r.borrow);
 assert.equal(o.player.medkits,2);assert.equal(m.dressings,0);assert.equal(m.hp,m.max-6);
});

test('Actual blows accumulate by region and affect sight, shock, grip and locomotion until shipboard recovery',()=>{
 const probe={id:'mensah',x:0,z:0,yaw:0,hp:90,impactCount:0,wounds:readWounds()};
 for(let i=0;i<80;i++)localInjury(probe,6,null);
 assert.ok(REGIONS.every(k=>probe.wounds[k]>0));
 assert.ok(strideOf(probe.wounds)<1&&aimOf(probe.wounds)<1&&gripOf(probe.wounds)<1&&shockOf(probe.wounds)>1);
 const {o,c}=deploy({quiet:false,squad:['mensah','lindholm']}),[m]=o.mates;
 const e=o.enemies[0];o.enemies.length=1;
 Object.assign(e,{x:m.x,z:m.z,hidden:false,visible:true,awake:true,think:99,cool:0,attack:0,climb:0});
 step(o,.05);assert.ok(m.hp<m.max&&m.impactCount===1);
 const k=REGIONS.find(k=>m.wounds[k]>0);assert.ok(k);
 const wound=m.wounds[k],a=reload(c,o);near(a.o.mates[0].wounds[k],wound);
 a.c.abandon(cp(a.o));near(a.c.mate('mensah').wounds[k],wound);
 const conditional=a.c.mate('mensah');conditional.wounds[k]=100;
 near(a.c.mate('mensah').wounds[k],wound);
 const another=deploy({c:a.c,squad:['mensah']});near(another.o.mates[0].wounds[k],wound);
 another.c.abandon(cp(another.o));another.c.rest(2);
 near(another.c.mate('mensah').wounds?.[k]??0,Math.max(0,wound-8));
 const save=another.c.save();save.condition.mensah.wounds={...readWounds(),head:-1};
 assert.throws(()=>createCareer({},save),/Invalid squad wounds/);
 const broken=cp(o);broken.fireteam.members[0].wounds.bad=99;
 assert.throws(()=>createFieldOperation({...c.fieldOptions(),resume:broken}),/Invalid squad wounds/);
});
test('Hands leave a charge in the chamber and loose magazines on the ground, while the serial, customization and paid cells survive return',()=>{
 const {o,c,t}=deploy({kit:'gunner'});assert.ok(t.use().ok);
 const n=o.arsenal.rounds();const stock=o.arsenal.stock(rifle);
 step(o,.05,{fire:true});step(o,.3);step(o,.05,{reload:true,dropMag:true});step(o,.75);
 assert.ok(o.player.reloading>0);assert.equal(o.arsenal.rounds(),1);assert.equal(o.arsenal.feeds.size,1);
 assert.equal(o.arsenal.feeds.ground[0].rounds,n-2);const service=o.arsenal.service(rifle);
 assert.ok(o.dropWeapon());assert.ok(o.arsenal.droppedIds.includes(rifle));
 const a=reload(c,o);assert.ok(a.o.arsenal.isDropped(rifle));
 assert.equal(a.t.active,null);assert.ok(a.t.state.kit.cool>0);
 const state=cp(a.o);a.c.abandon(state);const b=load(a.c);
 assert.equal(b.arsenal.feeds.size,0);assert.equal(b.arsenal.dropCount,0);
 assert.deepEqual(b.rack.filter(id=>id===rifle),[rifle]);assert.ok(!b.arsenal.state.carriedWeapons.includes(rifle));
 assert.equal(b.arsenal.stock(rifle),stock);assert.equal(b.arsenal.state.loaded[rifle],1);
 assert.equal(b.arsenal.trackerCharge,96);assert.deepEqual(b.arsenal.service(rifle),service);
 const snapshot=b.save();b.abandon(state);assert.deepEqual(b.save(),snapshot);
 assert.ok(b.take(rifle).ok);assert.equal(b.arsenal.state.carriedWeapons.filter(id=>id===rifle).length,1);
 const q=deploy({c:b,weapon:rifle});step(q.o,.05,{reload:true});step(q.o,3);
 assert.ok(q.o.arsenal.rounds()>1);
 assert.equal(q.o.arsenal.stock(rifle)+q.o.arsenal.rounds(),stock+1);
});
test('A field evacuation survives withdrawal. Surgery and bedside visits apply once and block incompatible duties',()=>{
 const {o,c}=deploy({squad:['mensah','lindholm']}),[m]=o.mates;
 Object.assign(m,{hp:0,down:1,x:o.site.exit.x,z:o.site.exit.z+5,nerve:48});
 m.wounds.rightArm=70;o.command('evacuate');step(o,5);
 assert.ok(m.safe);const b=reload(c,o);b.c.abandon(cp(b.o));
 const r=b.c;assert.equal(r.state.injured.mensah-r.state.day,4);
 assert.equal(r.mate('mensah').stress,m.nerve);assert.equal(r.mate('mensah').wounds.rightArm,70);
 assert.ok(!r.state.squad.includes('mensah'));
 const balance=r.state.wallet.req,q=r.program.book('care','mensah');assert.ok(q.ok);
 assert.ok(!r.setSquad(['mensah']).length);
 assert.equal(r.program.book('qualify','mensah','medic').reason,'pending');
 const screen=fixtures('B',r).find(k=>k.id==='squad-recovery');
 assert.equal(workFixture(r,screen).page,'care');
 const board=fixtures('C',r).find(k=>k.id==='squad-program');assert.equal(workFixture(r,board).page,'kits');
 const marine=fixtures('C',r).find(k=>k.id==='crew:mensah');assert.equal(factsOf(r,marine).can,false);
 const a=load(r);a.advance(.5);near(a.mate('mensah').wounds.rightArm,38);
 assert.equal(a.state.wallet.req,balance-q.req);
 a.tend('mensah');const d=a.state.injured.mensah;
 const z=load(a);z.tend('mensah');assert.equal(z.state.injured.mensah,d);
 z.rest(3);assert.ok(z.setSquad(['mensah']).includes('mensah'));
 assert.equal(z.program.state.pending.length,0);
});
test('The assigned kit works through a full live operation and earns its workshop upgrade, not a resupply',async()=>{
 const {createAutopilot}=await import('../src/spee/game/autopilot.mjs');
 const c=fresh({difficulty:0});c.program.edit('gunner');assert.ok(c.program.book('study','gunner').ok);c.advance(.75);
 assert.ok(c.program.move('boost',0).ok);
 let {o,t}=deploy({c,kit:'gunner',quiet:false,trade:{mensah:'gunner',lindholm:'sergeant'}});
 assert.ok(t.use().ok);assert.ok(t.use('lindholm').ok);assert.ok(t.use('mensah').ok);
 const bot=createAutopilot(o);
 for(let i=0;i<12000&&o.status==='active';i++)bot(1/30);
 const result=o.result();
 assert.equal(o.status,'complete',result.reason);
 assert.equal(result.kit.id,'gunner');assert.equal(result.kit.uses,1);
 assert.ok(result.shots>0&&result.kills>0);
 const report=c.finish(result);assert.ok(report.ok);
 assert.equal(c.program.state.kits.gunner.tours,1);
 assert.ok(c.program.book('fit','gunner').ok);const a=load(c);a.advance(1);
 assert.equal(a.program.state.kits.gunner.rank,2);assert.ok(a.program.move('respite',2).ok);
 assert.equal(a.mate('mensah').xp,1);
 assert.equal(a.arsenal.trackerCharge,result.arsenal.m314BatteryPct);
 assert.equal(a.arsenal.state.loaded[rifle],result.arsenal.loaded[rifle]);
});

test('Actual signals, cells and blocked hands gate activations without charging rejected calls',()=>{
 const {o,t}=deploy({kit:'gunner',trade:{lindholm:'sergeant'}});
 step(o,.05,{instrument:'jammer',yaw:.3,pitch:0});
 assert.equal(o.instruments.signal,false);const battery=o.arsenal.trackerCharge;
 assert.equal(t.use().reason,'emp');assert.equal(o.arsenal.trackerCharge,battery);
 const m=o.mates.find(q=>q.id==='lindholm');m.z=o.player.z+10;
 assert.equal(t.use(m.id).reason,'radio');assert.equal(t.state.points,COMMAND.capacity);
 assert.equal(t.state.trades[0].uses,0);assert.equal(t.state.kit.cool,0);
 const b=deploy({kit:'recon'});b.o.arsenal.drainTacticalBattery('m314',92);
 assert.equal(b.t.use().reason,'cell');assert.equal(b.o.arsenal.trackerCharge,8);
 assert.equal(b.t.state.kit.uses,0);assert.equal(b.t.state.kit.cool,0);
 assert.equal(b.o.player.tracker,false);
 const s=deploy({squad:['mensah'],trade:{mensah:'recon'}});s.o.mates[0].trackerBattery=8;
 assert.equal(s.t.use('mensah').reason,'cell');assert.equal(s.o.mates[0].trackerBattery,8);
 assert.equal(s.t.state.points,COMMAND.capacity);
 const r=deploy({kit:'gunner'});step(r.o,.05,{fire:true});step(r.o,.16);step(r.o,.05,{reload:true});
 assert.ok(r.o.player.reloading>0);assert.equal(r.t.use().reason,'busy');
 assert.equal(r.o.arsenal.trackerCharge,100);
});
test('A visible casualty and the Marine who needs a dressing both require an unobstructed physical path',()=>{
 const {o,t}=deploy({kit:'doc',squad:['mensah'],trade:{mensah:'medic'}}),m=o.mates[0],p=o.player;
 Object.assign(m,{x:p.x,z:p.z+1.5,hp:m.max-40});
 assert.ok(t.state.kit.ok);assert.ok(t.state.trades[0].ok);
 o.site.boxes.push({mat:'glass',min:[p.x-.9,-.05,p.z+.65],max:[p.x+.9,2.4,p.z+.75]});
 assert.equal(t.use().reason,'healthy');assert.equal(t.use(m.id).reason,'kits');
 assert.equal(p.medkits,3);assert.equal(t.state.points,COMMAND.capacity);assert.equal(m.hp,m.max-40);
 o.site.boxes.pop();
 assert.ok(t.use().ok);assert.equal(p.medkits,2);assert.equal(m.hp,m.max-12);
});
test('Manual control preserves the same leg wound and stride penalty through a save',()=>{
 const {o,c}=deploy({squad:['mensah']}),m=o.mates[0];
 const stride=(op,actor)=>{
  assert.ok(op.fireteam.take(actor.id,2));assert.ok(op.fireteam.drive(2,{yaw:0,forward:1}));
  step(op,.05);assert.ok(op.fireteam.release(2));return actor.pace;
 };
 const healthy=stride(o,m);near(healthy,4.2);
 m.wounds.leftLeg=60;const speed=stride(o,m);near(speed,healthy*strideOf(m.wounds));assert.ok(speed<healthy*.8);
 const r=reload(c,o);near(stride(r.o,r.o.mates[0]),speed);
});
test('A historical site, training exercise or loaned rifle cannot inherit active duties through an injected loadout',()=>{
 const c=fresh();c.program.edit('gunner');assert.ok(c.program.book('qualify','mensah','gunner').ok);
 c.advance(.5);c.setSquad(['mensah']);assert.ok(c.accept('ch02-silent-colony').ok);
 const options=c.fieldOptions();
 for(const special of [{kind:'training'},{kind:'archive'},{avp:true},{homageSite:true},{weapons:[rifle]},{unarmed:true}]){
  const o=createFieldOperation({...options,mission:{...options.mission,...special}});
  assert.equal(o.fireteam.skills,null);assert.ok(o.mates.every(q=>!q.qualification&&!q.wounds));
 }
});

test('The locker keeps a completed qualification and screen until the suspended mission has actually returned',()=>{
 const c=fresh();c.program.edit('phalanx');
 assert.ok(c.program.book('qualify','mensah','gunner').ok);c.advance(.5);
 assert.ok(c.program.book('qualify','mensah','medic').ok);
 assert.ok(c.program.book('shield','phalanx').ok);
 const {o,t}=deploy({c,weapon:pistol,squad:['mensah']});assert.ok(t.use('mensah').ok);
 step(o,.05);c.recordCheckpoint(cp(o));const balance=c.state.wallet.req;c.advance(1);
 const r=load(c);assert.equal(r.program.state.handover.length,2);
 assert.ok(r.program.state.pending.every(q=>q.left===0));
 const q=createFieldOperation(r.fieldOptions()),s=q.fireteam.skills;
 assert.equal(s.state.trades[0].id,'gunner');assert.equal(s.state.trades[0].uses,1);
 assert.equal(s.use().reason,'build');assert.equal(s.state.points,1);
 const bad=r.save();bad.program.handover[0].target='lindholm';
 assert.throws(()=>createCareer({},bad),/Invalid squad programme/);
 r.abandon(q.checkpoint());const a=load(r);
 assert.equal(a.program.role('mensah'),'medic');assert.ok(a.program.state.shield);
 assert.equal(a.program.state.pending.length,0);assert.equal(a.state.wallet.req,balance);
 const next=deploy({c:a,weapon:pistol,squad:['mensah']});
 assert.equal(next.t.state.trades[0].id,'medic');assert.ok(next.t.use().ok);
});
