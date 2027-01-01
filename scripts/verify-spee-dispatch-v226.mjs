import {test} from 'node:test';
import assert from 'node:assert/strict';
import {QUEST_MECHANICS,registerQuest,createQuestLedger,generateDistressMission} from '../src/spee/core/quests.mjs';
import {createCareer,saveCareer,loadCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {createApproach} from '../src/spee/game/approach.mjs';
import {createDesk,factsOf,fixtures,workFixture} from '../src/spee/game/aboard.mjs';
import {dispatchCard,DISPATCH_ROLES} from '../src/spee/game/dispatch-records.mjs';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {WORLDS} from '../src/spee/game/catalog.mjs';

const fresh=(seed=2002)=>{const c=createCareer({name:'Merle',seed,difficulty:0});while(c.nextTask())c.hubTask(c.nextTask());return c;};
const reload=c=>createCareer({},JSON.parse(JSON.stringify(c.save())));
const radio=c=>c.missions().map(q=>q.mission).filter(m=>m.dispatch);
const find=(c,role='dynamic_event')=>radio(c).find(m=>m.dispatch.role===role);
const launch=c=>fixtures('C',c).find(q=>q.id==='launch');
const arm=c=>{const r=c.dispatch.confirm();assert.ok(r.ok,r.reason);};
const dt=.05;
function drive(op,stop=()=>false,max=3600){
 const play=createAutopilot(op,{immortal:true});
 for(let i=0;i<max&&op.status==='active'&&!stop(op);i++)play(dt);
}
function pick(watch=0,role='dynamic_event',seed=2002){
 const c=fresh(seed);c.advance(watch*3);
 const m=find(c,role);
 assert.ok(c.accept(m.id).ok);
 if(c.state.location!==m.worldId)assert.ok(c.travel(m.worldId).ok);
 arm(c);return {c,m};
}
function opAt(watch,role,seed){
 const {c,m}=pick(watch,role,seed),op=createFieldOperation(c.fieldOptions());
 c.recordCheckpoint(op.checkpoint());
 return {c,m,op};
}
test('All four roles × six tasks run in a career, including the actual approach and one payment after extraction',()=>{
 const seen=new Set(),weather=new Set(),hostile=new Set(),flight=new Set();
 for(const role of DISPATCH_ROLES)for(let watch=0;watch<6;watch++){
  const {c,m}=pick(watch,role),sg=m.dispatch.signal;
  const game=reload(c),options=game.fieldOptions();
  const mode=['ship','station'].includes(m.env)?'dock':'descent';
  const flying=createApproach({mode,seed:options.seed,wind:.25+.5*m.hazardIntensity});flying.setAuto();
  for(let i=0;i<3000&&!flying.state.done;i++)flying.step(dt);
  assert.ok(flying.state.done,m.id);assert.equal(options.seed,sg.seed);
  const op=createFieldOperation(options);game.recordCheckpoint(op.checkpoint());
  const open=game.save().campaign.ledger.quests[m.id];
  assert.deepEqual(open.stages.map(q=>q.done),[true,true,false,false]);
  assert.equal(open.role,role);assert.equal(open.worldId,m.worldId);
  drive(op,o=>o.stage==='extract');
  assert.equal(op.stage,'extract',m.id+' '+op.objectiveIndex+' '+sg.threat+' '+op.player.prompt);
  game.recordCheckpoint(op.checkpoint());
  assert.deepEqual(game.save().campaign.ledger.quests[m.id].stages.map(q=>q.done),[true,true,true,false]);
  const before=game.save().campaign.ledger;
  drive(op,()=>false,2500);
  assert.equal(op.status,'complete',m.id);
  const result=op.result(),receipt=game.finish(result);
  assert.ok(receipt.ok,m.id);assert.equal(receipt.dispatch.sectors,6);
  assert.ok(receipt.dispatch.seconds>=9&&receipt.dispatch.seconds<=110);
  assert.equal(receipt.reward,Math.round(m.reward*receipt.dispatch.share));
  assert.equal(receipt.dispatch.effect.worldId,m.dispatch.network);
  const after=game.save().campaign.ledger,req=m.currency==='uscm_req';
  assert.equal(after.uscmRequisitions-before.uscmRequisitions,req?receipt.reward:0);
  assert.equal(after.civilCredits-before.civilCredits,req?0:receipt.reward);
  assert.equal(after.quests[m.id].status,'completed');assert.equal(after.settledIds.filter(k=>k===m.id).length,1);
  assert.equal(game.state.completed,1);assert.equal(game.state.active,null);assert.equal(game.state.op,null);
  assert.equal(game.state.stats.distress,1);assert.deepEqual(game.arsenal.state.loaded,result.arsenal.loaded);
  if(sg.objective.mechanic==='escort_protect')assert.equal(result.civiliansSaved,2);
  assert.equal(receipt.dispatch.how,result.dispatch.detected?'detected':'complete');
  if(sg.objective.mechanic==='stealth_infiltrate')assert.equal(receipt.dispatch.share,result.dispatch.detected?.6:1);
  assert.throws(()=>game.finish(result));const again=reload(game),saved=again.save();
  assert.throws(()=>again.finish(result));assert.deepEqual(again.save(),saved);
  seen.add(role+'/'+sg.objective.mechanic);weather.add(sg.hazard);hostile.add(sg.threat);flight.add(mode);
 }
 assert.equal(seen.size,24);assert.equal(weather.size,3);assert.equal(hostile.size,5);assert.equal(flight.size,2);
});

test('The journal remains compatible with original worlds and rejects unflagged physical homages',()=>{
 const record={id:'support',role:'main',worldId:'local:sample',mechanics:['diegetic_puzzle'],stages:[{id:'one'}],
  rewardCurrency:'uscm_req',rewardAmount:125};
 assert.ok(registerQuest(createQuestLedger(),record).quests.support);
 for(const id of ['LV-426','sevastopol-station','alien-galaxy-v1:9:88,-3,19']){
  assert.throws(()=>registerQuest(createQuestLedger(),{...record,worldId:id}),/homage/);
 }
 assert.throws(()=>generateDistressMission(123,{mechanic:'seventh'}),/mechanic/);
 assert.throws(()=>generateDistressMission(123,{weather:'lava'}),/weather/);
 const methods=new Set(Array.from({length:128},(_,seed)=>generateDistressMission(seed).objective.mechanic));
 assert.deepEqual(methods,new Set(QUEST_MECHANICS));
});
test('Bridge drawer, locked manifest, actual ammunition, suspended training and pre-flight release',()=>{
 const c=createCareer({name:'Merle',seed:2002}),d=createDesk();
 assert.ok(!d.kinds(c).includes('dispatch'));assert.equal(c.dispatch.confirm().ok,false);
 while(c.nextTask())c.hubTask(c.nextTask());
 d.show('dispatch');const f=fixtures('A',c,d).find(q=>q.id==='order:3');
 assert.equal(d.view(c).folders.length,4);assert.ok(f.hold>0);
 const m=factsOf(c,f).mission;assert.equal(m.dispatch.role,'dynamic_event');
 assert.ok(workFixture(c,f).ok);assert.equal(c.state.active,m.id);
 assert.equal(c.solWhy(),'busy');assert.equal(c.dispatch.review().phase,'orbital_descent');
 assert.equal(factsOf(c,launch(c)).state,'manifest');assert.equal(workFixture(c,launch(c)).ok,false);
 assert.throws(()=>c.fieldOptions(),/manifest/);
 const before=c.arsenal.checkpoint(),wallet=c.state.wallet;
 arm(c);const review=c.dispatch.review();
 assert.deepEqual(c.state.wallet,wallet);assert.deepEqual(c.arsenal.checkpoint(),before);
 assert.deepEqual(review.live.weapons.map(o=>o.id),before.carriedWeapons);
 for(const q of review.live.weapons){
  assert.equal(q.loaded,before.loaded[q.id]);assert.equal(q.reserve,before.reserve[q.id]);
 }
 assert.equal(factsOf(c,launch(c)).state,'ready');
 c.setSquad([]);assert.equal(c.dispatch.review().changed,true);assert.throws(()=>c.fieldOptions(),/manifest/);
 arm(c);assert.deepEqual(c.fieldOptions().squad,[]);
 c.arsenal.equipWeapon(before.carriedWeapons[1]);assert.equal(c.dispatch.review().prepared,false);
 arm(c);assert.equal(c.dispatch.review().live.selected,before.carriedWeapons[1]);
 assert.ok(c.accept('training-drill').ok);assert.equal(c.dispatch.review(),null);
 c.abandon();assert.equal(c.state.active,m.id);assert.equal(c.dispatch.review().prepared,true);
 const game=reload(c);
 game.abandon();assert.equal(game.dispatch.reports.length,0);assert.equal(game.state.active,null);
 assert.ok(game.accept(m.id).ok);assert.equal(game.dispatch.review().prepared,false);
 game.abandon();assert.ok(game.goSol().ok);assert.equal(radio(game).length,0);
 assert.deepEqual(fixtures('A',game).map(o=>o.id),['globe','leave']);
 assert.ok(!fixtures('A',game,d).some(q=>q.act[0]==='order'));
 assert.ok(game.leaveSol().ok);assert.equal(radio(game).length,4);
});
test('Three-day watch prunes stale incidents, keeps one reserved packet, and restores a V1 career',()=>{
 const c=fresh(),old=radio(c),ledger=()=>c.save().campaign.ledger;
 const v1=c.save();delete v1.campaign.ledger.radio;v1.campaign.ledger.incidents=[];
 const restored=createCareer({},v1);assert.deepEqual(radio(restored),old);
 const wallet=c.state.wallet;assert.deepEqual(restored.state.wallet,wallet);
 const m=old[3];assert.equal(m.dispatch.until,4);assert.ok(c.accept(m.id).ok);
 arm(c);c.advance(2.9);assert.equal(radio(c).length,4);
 c.advance(.2);
 assert.equal(radio(c).length,5);assert.equal(c.accept(old[1].id).ok,false);
 c.advance(6);
 assert.equal(ledger().incidents.length,1);assert.equal(ledger().incidents[0].id,'dispatch:3:dynamic_event');
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 saveCareer(storage,'1',c);const x=loadCareer(storage,'1');
 assert.equal(x.state.active,m.id);assert.deepEqual(x.fieldOptions().mission,m);
 assert.equal(x.dispatch.review().prepared,true);
 x.abandon();assert.equal(x.accept(m.id).ok,false);assert.equal(radio(x).length,4);
 const struck=fresh().save();struck.standing.seegson=-40;
 assert.equal(radio(createCareer({},struck)).some(q=>q.dispatch.role==='contract_bounty'),false);
});
test('A remote launch requires travel and a fuel-starved welding assignment cannot be validated',()=>{
 const c=fresh(),m=find(c,'main');assert.notEqual(m.worldId,c.state.location);
 assert.ok(c.accept(m.id).ok);arm(c);
 assert.equal(factsOf(c,launch(c)).state,'far');assert.throws(()=>c.fieldOptions(),/destination/);
 assert.ok(c.travel(m.worldId).ok);assert.equal(factsOf(c,launch(c)).state,'ready');
 const g=fresh();assert.ok(g.accept(find(g).id).ok);
 for(let i=0;i<3;i++)g.arsenal.drainTacticalBattery('welder',100);
 assert.equal(g.dispatch.confirm().reason,'welder');assert.throws(()=>g.fieldOptions(),/manifest/);
});

function idle(op,frames,input={}){
 for(let i=0;i<frames&&op.status==='active';i++){
  op.player.health=100;
  op.step(dt,input);
 }
}
function wrongHandle(op){
 const q=op.devices.find(v=>v.index===op.objectiveIndex&&v.value!==op.objective.correct);
 const r=1.36,x=q.x+Math.sin(q.yaw)*r,z=q.z+Math.cos(q.yaw)*r,yaw=Math.atan2(q.x-x,q.z-z);
 Object.assign(op.player,{x,z,yaw,pitch:0,vx:0,vz:0});
 for(let i=0;i<80&&op.dispatch.errors===0;i++)op.step(dt,{use:true,yaw,pitch:0});
}
test('Real sector levers trip on the wrong sequence or wrong pressure line. Re-entry preserves the trip',()=>{
 for(const [w,index] of [[4,1],[2,4]]){
  const {c,m,op}=opAt(w);
  drive(op,o=>o.objectiveIndex===index);
  if(w===2){
   const lines=m.objectives.filter(q=>q.reading);
   assert.deepEqual(lines.map(q=>q.reading).sort(),[17,96,96]);
   assert.equal(lines[Number(op.objective.correct)-1].reading,17);
  }else assert.equal(new Set(m.dispatch.target).size,3);
  assert.equal(op.choose('999'),false);assert.equal(op.choose(op.objective.correct),false);
  wrongHandle(op);
  assert.equal(op.dispatch.errors,1);assert.equal(op.objectiveIndex,index);
  assert.ok(op.dispatch.lock>3);assert.ok(op.drain().some(q=>q.type==='distress'&&q.what==='overload'));
  c.recordCheckpoint(op.checkpoint());const game=reload(c),resume=createFieldOperation(game.fieldOptions());
  assert.equal(resume.dispatch.lock,op.dispatch.lock);
  idle(resume,25,{use:true,yaw:op.player.yaw,pitch:0});
  assert.equal(resume.objectiveIndex,index);assert.equal(resume.dispatch.errors,1);
  drive(resume);assert.equal(resume.status,'complete');
  assert.equal(game.finish(resume.result()).dispatch.errors,1);
 }
});
test('Civilians saved under escort survive a real resume on foot, with and without a fireteam',()=>{
 for(const group of [true,false]){
  const {c}=pick(1);
  if(!group){c.setSquad([]);arm(c);}
  const op=createFieldOperation(c.fieldOptions());c.recordCheckpoint(op.checkpoint());
  drive(op,q=>q.joined);
  assert.equal(op.objectiveIndex,5);assert.equal(op.civilians.length,2);
  assert.ok(op.joined);c.recordCheckpoint(op.checkpoint());
  const game=reload(c),resume=createFieldOperation(game.fieldOptions());
  const positions=q=>q.civilians.map(({id,x,z,hp,safe,follow})=>[id,x,z,hp,safe,follow]);
  assert.deepEqual(positions(resume),positions(op));assert.ok(resume.joined);
  drive(resume);assert.equal(resume.status,'complete');
  const r=game.finish(resume.result());assert.equal(r.dispatch.saved,2);assert.equal(r.dispatch.share,1);
  assert.ok(r.dispatch.effect.delta.morale>0);
 }
});
test('Hold progress, stealth exposure and a nearby loud shot persist at the actual checkpoint',()=>{
 const {c,op}=opAt(0);drive(op,q=>q.objectiveIndex===5&&q.holdLeft<12);
 assert.ok(op.holdLeft>0&&op.holdLeft<12);
 c.recordCheckpoint(op.checkpoint());
 const resumed=createFieldOperation(reload(c).fieldOptions());
 assert.equal(resumed.holdLeft,op.holdLeft);drive(resumed);assert.equal(resumed.status,'complete');
 const {c:other}=pick(3);other.setSquad([]);arm(other);
 const stealth=createFieldOperation(other.fieldOptions()),p=stealth.player,foe=stealth.enemies[0];
 other.recordCheckpoint(stealth.checkpoint());
 Object.assign(foe,{x:p.x,z:p.z+3,yaw:Math.PI,hidden:false});
 idle(stealth,7);assert.ok(stealth.dispatch.exposure>0&&stealth.dispatch.exposure<1);
 idle(stealth,2,{fire:true,yaw:1.55});
 assert.ok(stealth.drain().some(q=>q.type==='distress'&&q.what==='alarm'&&q.kind==='noise'));
 assert.ok(stealth.dispatch.detected);other.recordCheckpoint(stealth.checkpoint());
 const game=reload(other),re=createFieldOperation(game.fieldOptions());assert.ok(re.dispatch.detected);
 drive(re);assert.equal(re.status,'complete');
 const r=game.finish(re.result());assert.equal(r.dispatch.share,.6);assert.equal(r.dispatch.effect.delta.security,1);
 assert.deepEqual(reload(game).dispatch.reports[0],r.dispatch);
});
test('Emergency boarding requires a held command. The clock, pressure waves and recovered crate survive JSON',()=>{
 const {c,m,op}=opAt(5);
 drive(op,o=>o.objectiveIndex===3);assert.ok(op.dispatch.loaded);
 assert.ok(op.withdraw());assert.equal(op.withdraw(),false);
 assert.equal(op.dispatch.phase,'pressured_extraction');assert.equal(op.dispatch.sectors,3);
 Object.assign(op.player,op.site.exit,{vx:0,vz:0});
 idle(op,80,{use:true});assert.equal(op.player.prompt,'ds_wait');assert.equal(op.dispatch.boarding,0);
 idle(op,140);assert.equal(op.player.prompt,'ds_board');assert.equal(op.dispatch.wave,1);
 c.recordCheckpoint(op.checkpoint());const game=reload(c),re=createFieldOperation(game.fieldOptions());
 assert.deepEqual(re.dispatch,op.dispatch);
 assert.deepEqual(re.checkpoint().dispatch.pose,op.checkpoint().dispatch.pose);
 assert.equal(factsOf(game,launch(game)).state,'resume');assert.equal(game.dispatch.confirm().ok,false);
 assert.equal(game.accept('training-drill').ok,false);
 idle(re,16,{use:true});assert.ok(re.dispatch.boarding>.6);
 idle(re,1);assert.equal(re.dispatch.boarding,0);
 idle(re,21,{use:true});assert.equal(re.status,'active');
 idle(re,8,{use:true});assert.equal(re.status,'complete');
 assert.equal(re.dispatch.phase,'extracted');
 const receipt=game.finish(re.result());
 assert.equal(receipt.reward,Math.round(m.reward/4));assert.equal(receipt.dispatch.share,.25);
 assert.equal(receipt.dispatch.how,'withdrawn');assert.equal(receipt.dispatch.effect.delta.security,-2);
 assert.equal(receipt.dispatch.stages,4);assert.deepEqual(reload(game).dispatch.reports,[receipt.dispatch]);
});
test('Missing the shuttle or abandoning after landing costs local security and never grants another payment',()=>{
 for(const quit of [true,false]){
  const {c,m,op}=opAt(0),was=c.save().campaign.ledger;
  if(quit)c.abandon(op.checkpoint());
  else{
   assert.ok(op.withdraw());idle(op,2310);
   assert.equal(op.status,'failed');assert.equal(op.result().reason,'ds_missed');
   assert.equal(op.dispatch.wave,3);assert.equal(op.dispatch.remaining,0);
   assert.equal(c.finish(op.result()).ok,false);
  }
  const game=reload(c),now=game.save().campaign.ledger;
  assert.equal(now.quests[m.id].status,'failed');
  assert.equal(now.uscmRequisitions,was.uscmRequisitions);assert.equal(now.civilCredits,was.civilCredits);
  assert.equal(game.dispatch.reports[0].amount,0);assert.equal(game.dispatch.reports[0].effect.delta.security,-5);
  assert.equal(game.accept(m.id).ok,false);
 }
});
test('Tampered signed orders, seed, stage, clock, pose and survivors are refused before settlement',()=>{
 const {c,m,op}=opAt(0);
 for(const edit of [
  (r,q)=>q.card.seed++, (r,q)=>q.rewardAmount++, (r,q)=>q.worldId='lv-426',
  (r,q)=>q.stages[3].done=true, (r,q)=>q.stages[0].id='extracted', r=>r.seed++,
  r=>r.dispatch.seed++,r=>r.dispatch.pose.x=4532,r=>r.dispatch.exposure=.5,
  r=>r.dispatch.phase='extracted',r=>r.dispatch.elapsed=20,r=>r.objective=6,
 ]){
  const v=c.save();edit(v.op,v.campaign.ledger.quests[m.id]);
  assert.throws(()=>createCareer({},v));
 }
 assert.throws(()=>c.recordCheckpoint({...op.checkpoint(),missionId:'training-drill'}));
 assert.ok(op.withdraw());const out=op.result();
 const old=c.save();assert.throws(()=>c.finish({...out,ok:true}));
 assert.throws(()=>c.finish({...out,civiliansSaved:9}));assert.deepEqual(c.save(),old);
});

test('The guarded network covers all 11 routed worlds, 12 chapters and 6 district layouts without changing story or biome',()=>{
 const aboard=new Set(['OR-11','OR-14','OR-27','OR-31','OR-38']),effects=new Set();
 for(const worldId of Object.keys(WORLDS)){
  for(let i=0;i<12;i++){
   const seed=371+i*29;
   const packet=dispatchCard(seed,i,'dynamic_event',i+1,worldId),d=packet.dispatch;
   const main=dispatchCard(seed,i,'main',i+1,worldId);
   assert.ok(main.dispatch.support);assert.ok(WORLDS[main.worldId]);assert.equal(main.chapter,undefined);
   assert.equal(packet.worldId,worldId);
   assert.equal(packet.objectives.length,6);
   if(aboard.has(worldId))assert.equal(packet.hazard,'clear');
   if(['OR-22','OR-17'].includes(worldId))assert.notEqual(packet.hazard,'acid_rain');
   assert.equal(packet.sky==='space',aboard.has(worldId));
   effects.add(d.network);
   const site=createMissionSite(packet,d.signal.seed),nav=createNav(site);
   assert.equal(site.rooms.length,10);assert.equal(site.lz,d.lz);
   const toward=nav.field(site.exit.x,site.exit.z);
   assert.equal(site.points.filter(p=>toward[nav.snap(p.x,p.z)]>0).length,6);
  }
 }
 assert.equal(effects.size,5);
});
test('Aid requested by Solstice affects the actual founded settlement as well as its supply network',()=>{
 const c=fresh();c.foundColony();
 const save=c.save();save.location='OR-41';
 const city=createCareer({},save);city.advance(3);
 const m=find(city);assert.equal(m.worldId,'OR-41');
 const start=city.cityView().morale;
 assert.ok(city.accept(m.id).ok);arm(city);const op=createFieldOperation(city.fieldOptions());city.recordCheckpoint(op.checkpoint());
 drive(op);assert.equal(op.status,'complete');
 const r=city.finish(op.result());assert.equal(r.dispatch.effect.solstice,5);
 assert.equal(r.dispatch.effect.worldId,'OR-36');
 assert.ok(reload(city).cityView().morale>start);
});
