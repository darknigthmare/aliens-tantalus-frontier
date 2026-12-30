import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createCareer} from '../src/spee/game/career.mjs';
import {fixtures,factsOf,workFixture,createDesk,COLONY_ORDERS,PALLET} from '../src/spee/game/aboard.mjs';
import {GOODS,HOLD_UNITS} from '../src/spee/game/service.mjs';
const settled=(edit=()=>{})=>{const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);const s=c.save();edit(s);return createCareer({},s);};
const at=(c,deck,id,desk)=>fixtures(deck,c,desk).find(q=>q.id===id);
test('V209 five handles work on the colony shown, and each says what stands in its way',()=>{
 const c=settled(),desk=createDesk(),fx=k=>at(c,'A','colony:'+k,desk),w=()=>desk.colony(c);for(const k of COLONY_ORDERS)assert.ok(fx(k),k);
 const first=w().worldId;workFixture(c,at(c,'A','colony:next',desk));assert.notEqual(w().worldId,first);for(let i=1;i<c.war.state.colonies.length;i++)workFixture(c,at(c,'A','colony:next',desk));assert.equal(w().worldId,first);
 const ore=JSON.stringify(w().industry);assert.ok(workFixture(c,fx('industry')).ok);assert.notEqual(JSON.stringify(w().industry),ore);assert.equal(factsOf(c,fx('industry')).why,'busy');assert.equal(workFixture(c,fx('industry')).ok,false);
 assert.equal(factsOf(c,fx('fleet')).why,'calm');c.war.triggerCrisis(first,'upp_raider',1);assert.ok(workFixture(c,fx('fleet')).ok);assert.equal(w().crisis,null);
});
test('V209 what a plate promises is what the handle does, for every colony and every order',()=>{
 for(const [i] of settled().war.state.colonies.entries())for(const k of COLONY_ORDERS){const c=settled(s=>{s.war.colonies[i].crisis=i%2?{kind:'wy_blockade',severity:2,startedTick:0}:null;s.war.colonies[i].oxygenReserve=60;}),desk=createDesk();desk.showColony(c,c.war.state.colonies[i].worldId);const fx=at(c,'A','colony:'+k,desk),can=factsOf(c,fx).can;assert.equal(workFixture(c,fx).ok,can,i+k);}
});
test('V209 an incident is answered by a handle; stepping in becomes the order in force',()=>{
 const c=settled(),fx=k=>at(c,'A','incident:'+k,createDesk());assert.equal(workFixture(c,fx('report')).ok,false);
 c.incidents.spawnNextIncident({seed:5});assert.ok(workFixture(c,fx('report')).ok);assert.equal(c.incidents.state.active,null);
 c.incidents.spawnNextIncident({seed:6});const r=workFixture(c,fx('intervene'));assert.ok(r.ok&&r.did==='order');assert.equal(c.save().active,r.mission.id);
});
test('V209 the garrison handle holds to its rules',()=>{
 const c=settled(),desk=createDesk(),fx=()=>at(c,'A','garrison',desk);assert.equal(factsOf(c,fx()).why,'theirs');assert.equal(workFixture(c,fx()).ok,false);const a=desk.base(c).id;workFixture(c,at(c,'A','garrison:next',desk));assert.notEqual(desk.base(c).id,a);
});
test('V209 the hold: a pallet in, a pallet out, never past the hold, the purse or an embargo',()=>{
 const c=settled(),fx=(w,k)=>at(c,'C',w+':'+k);for(const k of Object.keys(GOODS))assert.ok(fx('load',k)&&fx('unload',k));assert.equal(factsOf(c,fx('unload','ore')).why,'none');
 const before=c.state.wallet.credits,q=factsOf(c,fx('load','water'));if(q.can){const r=workFixture(c,fx('load','water'));assert.ok(r.ok&&r.units<=PALLET);assert.equal(c.state.wallet.credits,before-q.units*q.price);assert.equal(c.state.cargo.water,q.units);workFixture(c,fx('unload','water'));assert.equal(c.state.cargo.water,0);assert.ok(c.state.wallet.credits<=before);}
 for(let i=0;i<30;i++)workFixture(c,fx('load','water'));assert.ok(c.state.hold<=HOLD_UNITS&&c.state.wallet.credits>=0);
 const e=settled(s=>{s.standing={...s.standing};for(const k of Object.keys(s.standing))s.standing[k]=-100;});assert.equal(factsOf(e,at(e,'C','load:ore')).why,'embargo');
});
test('V209 no window gives these orders any more',()=>{
 const src=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');for(const k of ['theatreScreen','tradeScreen','outpostScreen','.orderColony(','.reinforceOutpost(','.trade('])assert.ok(!src.includes(k),k);
});
