import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SHIP_MODULES as source,MODULE_USES_V188} from '../src/ship-neuro-figures-v188.js';
import {BOARD_SYSTEMS as cards,HOME_HULL,HULLS,createShipyard,boardLoad} from '../src/spee/game/shipyard.mjs';
import {DECK_SERVICE,circuit,moduleInfo,missionSupport} from '../src/spee/game/board-services.mjs';
import {boardFacts,boardLabel,boardLabelPlate} from '../src/spee/game/board-ports.mjs';
import {createHubSite,createNav} from '../src/spee/game/site.mjs';
import {createCareer,loadCareer,saveCareer} from '../src/spee/game/career.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {fixtures,aimedFixture,factsOf,workFixture,createDesk} from '../src/spee/game/aboard.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';

const clone=q=>JSON.parse(JSON.stringify(q));
const k=n=>'module-'+String(n).padStart(3,'0');
const graduate=c=>{for(const t of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])assert.ok(c.hubTask(t).ok);return c;};
const almost=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
test('V226 158 systems use the corrected V188 duties, both sockets and a live mission link',()=>{
 assert.equal(cards.length,158);
 const stat=new Set(),families=new Set();
 for(const [i,q] of cards.entries()){
  const original=source[i];assert.equal(q.id,original.id);
  assert.deepEqual([q.category,q.effect],MODULE_USES_V188[q.family]);
  assert.equal(q.power,original.power);assert.equal(q.level,original.level);assert.equal(q.deck,original.deck);
  const a=moduleInfo(q,true),b=moduleInfo(q);
  for(const z of [a,b])assert.ok(z.label&&z.task&&z.impact&&z.description);
  stat.add(a.stat);families.add(q.family);
  for(const port of [0,1]){
   const y=createShipyard(null,{trial:true});
   const before=y.checkpoint();assert.ok(y.quote(q.id,{port}).ok);assert.deepEqual(y.checkpoint(),before);
   assert.ok(y.fit(q.id,{port}).ok);
   assert.equal(y.load.bays[q.deck][port],q.id);assert.equal(y.load.live,q.power);
   assert.equal(y.load.effects[q.effect],q.rating);
   assert.deepEqual(missionSupport(y.load),{});
   assert.ok(y.route(q.id,'link').ok);assert.equal(y.load.live,q.power+q.uplink);
   assert.deepEqual(y.load.online,[q.id]);
   const support=missionSupport(y.load);
   assert.ok(Number.isFinite(support[a.stat])&&support[a.stat]!==0);
   const duty={yard:y};
   const data=boardFacts(duty,q.deck,port);assert.equal(data.state,'linked');
   for(const en of [false,true]){
    assert.ok(boardLabel(data,en).includes(circuit(q.deck,port)));
    assert.ok(boardLabelPlate(data,en).lines[1][0].includes(q.id.slice(-3)));
   }
   assert.deepEqual(createShipyard(clone(y.checkpoint()),{trial:true}).load,y.load);
   assert.ok(y.route(q.id,'isolate').ok);assert.equal(y.load.live,0);
   assert.deepEqual(missionSupport(y.load),{});assert.equal(y.load.effects[q.effect],0);
   assert.ok(y.route(q.id,'isolate').ok);assert.deepEqual(y.load.online,[q.id]);
   assert.ok(y.fit(q.id,{port}).ok);assert.deepEqual(y.load.online,[]);
  }
 }
 assert.equal(families.size,10);assert.equal(stat.size,10);
});
test('V226 stable locations, replacement quotes, ownership, failed orders and cross-hull isolation',()=>{
 let cash=15;
 const y=createShipyard(null,{pay:n=>{if(cash<n)return false;cash-=n;return true;}});
 assert.ok(y.fit(k(1),{port:1}).ok);assert.equal(cash,0);assert.ok(y.route(k(1),'link').ok);
 assert.equal(y.fit(k(1),{port:0}).reason,'placed');
 assert.equal(y.fit(k(9),{port:1}).reason,'occupied');
 const before=clone(y.checkpoint()),swap={port:1,replace:true};
 const q=y.quote(k(9),swap);assert.equal(q.removed,k(1));assert.equal(q.cost,cards[8].cost);
 assert.equal(y.fit(k(9),swap).reason,'funds');assert.deepEqual(clone(y.checkpoint()),before);
 cash=300;
 assert.ok(y.fit(k(9),swap).ok);assert.ok(y.has(k(1)));assert.equal(y.load.online.length,0);
 assert.ok(y.fit(k(1),{port:0}).ok);assert.equal(cash,300-q.cost);
 assert.ok(y.route(k(1),'link').ok);assert.ok(y.route(k(9),'link').ok);
 assert.deepEqual(y.load.online,[k(9)]);assert.equal(missionSupport(y.load).heal,9);
 assert.equal(y.fit(k(5)).reason,'sockets');
 const x=y.fit(k(1));assert.ok(x.drop);
 x.next.push(k(5));x.load.bays[0][1]=null;
 assert.deepEqual(y.load.bays[0],[null,k(9)]);
 assert.deepEqual(createShipyard(clone(y.checkpoint())).load,y.load);
 const trial=createShipyard(null,{trial:true});
 for(const h of HULLS){
  if(h.avp)trial.crossover(true);
  assert.ok(trial.select(h.id));assert.equal(trial.rack.length,0);
  assert.ok(trial.fit(k(1),{port:1}).ok);assert.ok(trial.route(k(1),'link').ok);
 }
 const cp=clone(trial.checkpoint());assert.equal(cp.racks.length,HULLS.length);
 const fresh=createShipyard(cp,{trial:true});assert.ok(fresh.select(HOME_HULL.id));assert.deepEqual(fresh.load.online,[k(1)]);
});
test('V226 brownout respects load priority, preserves socket and returns support when the grid recovers',()=>{
 let reactor=100;
 const y=createShipyard(null,{trial:true,reactor:()=>reactor});
 for(const n of [17,18,15,16])assert.ok(y.fit(k(n)).ok);
 const bays=y.load.bays;
 assert.ok(y.route(k(16),'link').ok);
 reactor=0;assert.ok(y.load.offline.includes(k(16)));assert.equal(y.load.online.length,0);
 assert.ok(y.route(k(16),'priority').ok);assert.deepEqual(y.load.bays,bays);
 assert.deepEqual(y.load.online,[k(16)]);assert.ok(y.load.live<=y.load.budget);
 const off=y.load.offline[0];assert.equal(y.route(off,'link').reason,'offline');
 assert.ok(y.route(off,'isolate').ok);assert.equal(y.route(off,'isolate').reason,'power');
 assert.equal(y.route(off,'link').reason,'isolated');
 const after=y.checkpoint();assert.equal(y.fit(k(13)).reason,'power');
 assert.deepEqual(y.checkpoint(),after);
 reactor=100;assert.ok(y.route(off,'isolate').ok);assert.deepEqual(y.load.offline,[]);
 assert.equal(y.load.live,70+cards[15].uplink);
});
test('V226 legacy wiring migrates in installation order, illegal routes never enter a save',()=>{
 const raw={version:1,owned:[k(1),k(5)],racks:[[HOME_HULL.id,[k(5),k(1)]]],selected:HOME_HULL.id};
 const restored=createShipyard(raw);
 assert.deepEqual(restored.load.bays[0],[k(5),k(1)]);
 const invalid=[
  {ports:{[k(1)]:0,[k(5)]:0}},{ports:{[k(1)]:2}}, {ports:{[k(3)]:0}},
  {isolated:[k(2)]},{connected:[k(1),k(5)]},{connected:[k(5),k(5)]}
 ];
 for(const wiring of invalid){
  const q=clone(raw);q.racks[0].push(wiring);assert.throws(()=>createShipyard(q));
 }
 assert.throws(()=>boardLoad([k(1),k(1)]));
 assert.equal(restored.fit('toString').reason,'unknown');
 assert.equal(restored.route(k(3),'link').reason,'missing');
});

test('V226 eight terminals permit the same held action without seizing lift, locks or existing controls',()=>{
 const c=graduate(createCareer());
 let count=0;
 for(const d of 'ABCD'){
  const site=createHubSite(d),n=createNav(site),f=n.field(site.spawn.x,site.spawn.z),list=fixtures(d,c,createDesk()),sys=c.decks;
  const w=createWalker(site,{fixtures:list,access:sys.mount(site,list),systems:sys,lift:sys.lift});
  sys.board(w.player);
  const local=list.filter(q=>q.kind==='switchboard');assert.equal(local.length,2);
  for(const s of [...site.stations,...site.crew,...site.doors])assert.ok(f[n.snap(s.x,s.z)]>=0,d+s.id);
  for(const fx of local){
   const deck='ABCD'.indexOf(d),port=fx.act[2],code=circuit(deck,port);
   assert.ok(DECK_SERVICE[deck][port]);
   assert.equal(fx.id,'circuit:'+code);assert.ok(Math.abs(fx.x)>2.7&&fx.z>4);
   const p={x:fx.x,z:fx.z-1.6,yaw:0,pitch:Math.atan2(fx.y-1.66,1.6),vx:0,vz:0};
   assert.ok(f[n.cell(p.x,p.z)]>=0);
   Object.assign(w.player,p);assert.equal(w.focus()?.fx?.id,fx.id);
   assert.equal(aimedFixture(list,p).id,fx.id);
   const fire=[];
   for(let j=0;j<20;j++){
    const hit=w.work(.033,{use:true,usePressed:!j});
    if(hit)fire.push(hit);
   }
   assert.deepEqual(fire,[fx]);assert.ok(w.player.reach>0);
   assert.equal(w.access.active,null);assert.ok(!w.player.grip);
   assert.equal(workFixture(c,fx).journey,'circuit');assert.equal(factsOf(c,fx).state,'empty');
   w.work(.03,{});
   assert.ok(c.duty.fit(k(deck+1+port*4),{port}).ok);
   assert.equal(factsOf(c,fx).state,'live');count++;
  }
  // Facing the central landing from the spawn point still selects nothing on the side walls.
  assert.equal(aimedFixture(local,{x:0,z:3.47,pitch:-.05,yaw:0}),null);
  sys.leave();
 }
 assert.equal(count,8);
});
test('V226 linked stations reach actual operation and patrol without changing training or ammunition',()=>{
 const c=graduate(createCareer()),d=c.duty;
 const locker=c.arsenal.checkpoint();
 for(const n of [1,2,3,8]){assert.ok(d.fit(k(n)).ok);assert.ok(d.route(k(n),'link').ok);}
 assert.ok(c.accept('E01').ok);
 const options=c.fieldOptions();
 almost(options.perks.spread,.8*.88);almost(options.perks.revive,1.24);
 almost(options.roster.lindholm.aim,.56);
 assert.equal(options.perks.tracker,4);
 assert.deepEqual(c.arsenal.checkpoint(),locker);
 const op=createFieldOperation(options);
 op.enemies.push({hp:10,x:op.player.x+32,y:op.player.y,z:op.player.z,trackerSpeed:2});
 assert.ok(op.tracker().some(b=>b.d>=32));assert.ok(!op.tracker(30).some(b=>b.d>=32));op.enemies.pop();
 c.recordCheckpoint(op.checkpoint());
 const storage={},store={getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=v};
 saveCareer(store,'1',c);
 const r=loadCareer(store,'1');
 assert.deepEqual(r.duty.yard.load,d.yard.load);assert.deepEqual(r.fieldOptions().perks,options.perks);
 assert.equal(r.duty.route(k(1),'isolate').reason,'busy');
 assert.equal(r.duty.yard.fit(k(2)).reason,'busy');
 assert.equal(r.duty.yard.route(k(3),'link').reason,'busy');
 const t=graduate(createCareer());
 assert.ok(t.duty.fit(k(8)).ok);assert.ok(t.duty.route(k(8),'link').ok);
 assert.ok(t.accept('training-eva').ok);
 assert.equal(t.fieldOptions().perks.tracker,undefined);
 const p=createCareer();
 assert.ok(p.duty.fit(k(6)).ok);assert.ok(p.duty.route(k(6),'link').ok);
 const sim=p.duty.launch(HOME_HULL.id).patrol;almost(sim.s.tough,1.24);
 assert.equal(p.duty.yard.route(k(6),'priority').reason,'busy');
});

test('V226 the Sol bridge keeps its two controls and the installed modules stay locked until the return',()=>{
 const c=graduate(createCareer());
 assert.ok(c.duty.fit(k(1)).ok);
 assert.ok(c.travel('SOL').ok);
 assert.deepEqual(fixtures('A',c).map(q=>q.id),['globe','leave']);
 assert.equal(boardFacts(c.duty,0,0).id,k(1));
 assert.equal(c.duty.route(k(1),'isolate').reason,'busy');
 assert.ok(c.leaveSol().ok);
 assert.ok(c.duty.route(k(1),'isolate').ok);
 assert.equal(factsOf(c,fixtures('A',c).find(q=>q.id==='circuit:A1')).state,'isolated');
});
