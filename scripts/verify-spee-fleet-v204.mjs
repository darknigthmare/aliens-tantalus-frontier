import test from 'node:test';import assert from 'node:assert/strict';
import {createFleet,FLEET,HOME,YARD_DAYS} from '../src/spee/game/fleet.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {fixtures,factsOf,workFixture} from '../src/spee/game/aboard.mjs';
const run=(f,n,h)=>{const e=[];for(let i=0;i<n;i++)e.push(...f.day(h));return e;};
test('V204 a ship sails its lanes, is somewhere every day, wears out and is refitted at home',()=>{
 const f=createFleet();assert.equal(f.send('halde','OR-17',[['OR-12',2.4],['OR-17',3.5]]).days,7);assert.equal(f.send('halde','OR-12',[['OR-12',1]]).reason,'sailing');
 run(f,3);const p=f.place('halde');assert.deepEqual([p.a,p.b],['OR-12','OR-17']);assert.ok(p.t>0&&p.t<1);const e=run(f,4);assert.equal(e[0].kind,'arrived');assert.equal(f.ships[0].at,'OR-17');assert.equal(f.ships[0].hull,92);
 f.send('halde',HOME,[['OR-12',3.5],[HOME,2.4]]);const h=run(f,12,{refit:()=>true});assert.ok(h.some(q=>q.kind==='refitted'));assert.equal(f.ships[0].hull,100);
 assert.throws(()=>f.send('halde','OR-12',[['OR-14',1]]));
});
test('V204 the yard lays one hull at a time and a checkpoint brings everything back',()=>{
 const f=createFleet();assert.ok(f.build('tadorne').ok);assert.equal(f.build('brisant').reason,'yard');assert.equal(f.build('halde').ok,false);f.send('courlis','OR-12',[['OR-12',2.4]]);run(f,2);
 const g=createFleet(JSON.parse(JSON.stringify(f.checkpoint())));assert.deepEqual(g.ships,f.ships);assert.deepEqual(run(g,YARD_DAYS),run(f,YARD_DAYS));assert.ok(g.has('tadorne'));assert.throws(()=>createFleet({version:9}));
});
test('V204 in a career: orders from the table, real work in the theatre, old saves keep loading',()=>{
 const c=createCareer({name:'Vega'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);
 const old=c.save();delete old.fleet;assert.equal(createCareer({},old).fleet().ships.length,4);
 const save=c.save();save.war.colonies.find(q=>q.worldId==='OR-12').crisis={kind:'upp_raider',severity:2,startedTick:0};const d=createCareer({},save),list=fixtures('A',d),fx=id=>list.find(q=>q.id==='ship:'+id);
 assert.equal(list.filter(q=>q.kind==='ship').length,Object.keys(FLEET).length);assert.deepEqual([workFixture(d,fx('falaise')).journey,factsOf(d,fx('falaise')).state],['ship','idle']);
 const q=d.fleetQuote('falaise','OR-12');assert.ok(q.ok&&q.days>0);assert.ok(d.fleetSend('falaise','OR-12').ok);assert.equal(factsOf(d,fx('falaise')).state,'transit');const k=createCareer({},JSON.parse(JSON.stringify(d.save())));
 for(const w of [d,k]){w.rest(q.days);assert.equal(w.war.state.colonies.find(x=>x.worldId==='OR-12').crisis,null);assert.ok(w.fleet().ships.find(x=>x.id==='falaise').hull<100);assert.ok(w.state.log.some(l=>/Falaise/.test(l.fr)));}
 d.fleetSend('courlis','OR-12');const before=d.state.wallet.credits;d.rest(4);assert.ok(d.state.wallet.credits>=before+60);
 const poor=workFixture(createCareer({name:'V'}),fx('brisant'));assert.ok(poor.ok||poor.reason==='funds');
});
