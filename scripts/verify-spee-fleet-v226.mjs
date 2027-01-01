import test,{beforeEach} from 'node:test';
import {createFrontierWarSession} from '../src/spee/core/frontier-war.mjs';
import {createFleet} from '../src/spee/game/fleet.mjs';
import {createFleetVisit} from '../src/spee/game/fleet-visit.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {BERTH_ROSTER,dutyHull,createFleetWatch} from '../src/spee/game/fleet-watch.mjs';
import {unitCondition} from '../src/spee/game/patrol-motion.mjs';
import assert from 'node:assert/strict';
function fullWalk(id){
 const spec=dutyHull(id);
 const book={atPort:()=>true,ensure:()=>({stores:unitCondition(spec),medical:2}),
 describe:()=>({id,crew:[],role:spec.shape,status:'idle'}),day:()=>0};
 const q={unitId:id,endM:spec.size[0]*.5+5};
 let v=createFleetVisit(book,q);
 const restored=()=>v=createFleetVisit(book,q,structuredClone(v.w));
 for(let k=0;k<81;k++)v.step(.05,{});
 const consoles=v.ship.plan.decks.flatMap(d=>d.consoles);
 for(const target of consoles){
  const res=v.guide(target.id);
  if(res)throw Error(id+' '+target.id+' '+res);
  let t=0,saved=false;
  while(v.w.guide&&t++<2500){
   v.step(.05,{});
   if(v.ship.busy&&!saved){restored();saved=true;}
  }
  assert.equal(v.ship.target()?.id,target.id,id+'/'+target.id+' '+target.op+' from '+JSON.stringify(v.w.player)+' '+JSON.stringify(v.w.notice));
  restored();
 }
 v.requestExit();let exit=null;for(let t=0;!exit&&t<1900;t++)exit=v.step(.05,{});
 assert.equal(exit,'docked');return consoles.length;
}
import {createCareer} from '../src/spee/game/career.mjs';
import {UD4L} from '../src/spee/core/motor-pool.mjs';
let c;
const cmd=(id,value)=>{const a=q.command(id,value);if(!a.ok)throw Error(id+' '+JSON.stringify(value)+' '+a.reason);};
let q;
function launch(){
 const p=c.duty.launch(UD4L.id).patrol;p.command('cargo');p.command('board');for(let i=0;i<580;i++)p.step(.05);
 const f=c.duty.navigation.depart();if(!f.ok)throw Error(f.reason);
 q=f.flight;
}
function restore(){
 c=createCareer({},JSON.parse(JSON.stringify(c.save())));q=c.duty.navigation.restore();
}
const t=()=>q.traffic,s=()=>t().status(),f=()=>s()?.visitor?.fleet;
const step=(seconds,i={})=>{for(let k=0;k<Math.round(20*seconds);++k)q.step(.05,i);}
const job=(action,id)=>cmd('traffic',{action,id});
const next=()=>cmd('traffic');
const wait=(once=false)=>{
 for(let n=0;n<2800;n++){
  if(!q.s.plan&&!s()?.durationS&&!t().visitor?.guide&&!f()?.phase&&!f()?.order)return;
  q.step(.05);if(once&&n===4)restore();
 }
 throw Error('timeout '+JSON.stringify(s()).slice(0,320));
};
const go=id=>{job('go','fleet:'+id);wait();if(s().primary!=='attach')throw Error('wrong '+s().primary);next();wait();next();wait();};
const walk=k=>{job('guide',k);wait();if(s().visitor?.focus!==k)throw Error('guide '+k+' '+JSON.stringify(s().visitor?.fleet).slice(-350));};const team=id=>c.save().fleetWatch?.teams.find(a=>a.id===id);
const hull=id=>c.fleet().ships.find(a=>a.id===id);
const units=()=>c.war.state.colonies.map(q=>q.industry.alloy);
const scope=()=>q.observer({sky:false}).traffic.walk.military.view;
const consoleAt=(op,deck=0)=>scope().ship.plan.decks[deck].consoles.find(o=>o.op===op);
const use=(op,deck=0,course)=>{walk(consoleAt(op,deck).id);if(course)job("course",course);else next();wait();};

const copy=s=>JSON.parse(JSON.stringify(s));
beforeEach(()=>{c=createCareer({seed:2147});q=null;});
const T=()=>t().read().watch;
const depart=()=>{
 cmd('return');wait(true);assert.equal(q.s.mode,'berth');
};
const advance=days=>{
 cmd('warp',5000);
 const start=Math.floor(c.state.day);
 for(let n=0;n<days*200+100&&Math.floor(c.state.day)<start+days;n++)q.step(.1);
 cmd('warp',1);assert.equal(Math.floor(c.state.day),start+days);
};
test('V204 all 294 stations and six pressure cars, including save in lift and behind doors',()=>{
 assert.equal(BERTH_ROSTER.reduce((sum,id)=>sum+fullWalk(id),0),294);
});
test('V204 duty-only contacts reflect old table orders, with local-only clearance',()=>{
 const old=copy(c.save());delete old.fleetWatch;
 c=createCareer({},old);assert.equal(c.save().fleetWatch,undefined);
 assert.ok(c.fleetSend('courlis','OR-12').ok);launch();
 assert.deepEqual(T().units.map(o=>o.unitId),['halde','marguerite','falaise']);
 assert.equal(T().roster.find(a=>a.id==='courlis').status,'transit');
 assert.equal(q.command('traffic',{action:'go',id:'fleet:courlis'}).reason,'address');
 assert.equal(c.fleetSend('halde','OR-12').reason,'busy');
 assert.equal(c.fleetBuild('tadorne').reason,'busy');
 assert.equal(q.command('traffic',{action:'course',id:'OR-12'}).reason,'fleetTurn');
 assert.equal(q.command('travel',{systemId:'OR-12',targetId:'OR-12'}).ok,false);
 assert.equal(q.s.localOnly,true);restore();
 assert.equal(T().units.length,3);assert.equal(q.s.systemId,'OR-11');
 const free=createSpaceFlight({systemId:'OR-11',bodyId:'OR-11'});
 assert.equal(free.traffic.read().watch,undefined);
 assert.equal(free.command('traffic',{action:'go',id:'fleet:halde'}).reason,'address');
 free.dispose();
 c=createCareer({},null,{exercise:true});launch();
 assert.equal(q.traffic.read().watch,undefined);assert.equal(q.s.localOnly,false);
});
test('V111 cargo is sealed once when leaving. Transit precedes existing two-tick delivery and credit',()=>{
 launch();go('halde');assert.equal(q.command('traffic',{action:'course',id:'OR-12'}).reason,'fleetTurn');
 walk(consoleAt('destination').id);job('course','OR-12');step(.1);restore();wait();
 assert.equal(f().unit.draft.target,'OR-12');
 use('freight',2);assert.equal(f().unit.draft.load,5);
 use('watch',1);assert.equal(team('halde').watch,1);
 use('trim',3);assert.equal(f().unit.prepared,true);
 use('helm');assert.equal(team('halde').signed,true);restore();
 assert.equal(units()[0],20);assert.equal(c.war.state.freightRoutes.length,0);
 cmd('return');
 for(let i=0;i<1200&&s()?.phase!=='course';i++)q.step(.05);
 assert.equal(s().phase,'course');assert.equal(units()[0],20);restore();wait();
 assert.equal(q.s.mode,'berth');assert.equal(hull('halde').status,'transit');
 assert.equal(units()[0],15);assert.equal(units()[1],20);assert.equal(team('halde').order.units,5);
 assert.equal(T().units.some(a=>a.unitId==='halde'),false);
 const freight=()=>c.war.state.freightRoutes[0];
 assert.equal(freight().carrier,'halde');assert.equal(freight().etaTicks,2);
 const receipt=freight().id;
 c.war.stepTheater(6);
 assert.equal(c.war.state.freightRoutes.length,1);assert.equal(freight().etaTicks,2);assert.equal(units()[1],20);
 restore();advance(1);const p=hull('halde').place;
 assert.ok(p.t>0&&p.t<1&&p.a==='OR-11'&&p.b==='OR-12');
 assert.deepEqual(team('halde').fatigue,[0,0,14,14]);
 restore();advance(2);restore();
 assert.equal(c.state.day,4);assert.equal(q.s.traffic.credited,3*86400);
 assert.equal(hull('halde').at,'OR-12');assert.equal(hull('halde').hull,97);
 assert.equal(team('halde').order,null);assert.equal(freight().carrier,undefined);
 assert.equal(T().roster[0].last.pending,2);assert.equal(freight().etaTicks,2);
 assert.equal(units()[0],15);assert.equal(units()[1],20);
 const before=c.state.wallet.credits;
 c.war.stepTheater(1);restore();assert.equal(units()[1],20);
 c.war.stepTheater(1);restore();assert.equal(units()[1],25);
 assert.equal(T().roster[0].last.pending,0);
 assert.equal(c.war.releaseFleetLoad(receipt,'halde',true).ok,false);
 c.war.stepTheater(4);assert.equal(units()[1],25);
 assert.equal(c.state.wallet.credits,before+freight().netCredits);
 const returned=c.duty.navigation.recover();assert.ok(returned.ok);
 assert.ok(returned.patrol.command('leave').ok);for(let n=0;n<130;n++)returned.patrol.step(.05);
 assert.ok(c.duty.finish().ok);assert.ok(c.state.day>=4&&c.state.day<5);
});
test('V204 cancellation, lost thrust, rescue and subsequent reload never charge an unsigned load',()=>{
 launch();go('halde');
 use('freight',2);use('helm');restore();assert.ok(f().unit.signed);
 next();assert.equal(f().unit.signed,false);assert.equal(units()[0],20);
 next();restore();assert.ok(f().unit.signed);job('leave');wait();
 assert.equal(s().phase,'docked');job('release');wait();
 assert.equal(q.command('manual').reason,'signed');assert.equal(hull('halde').status,'idle');
 q.s.main.fuel=0;cmd('rescue');wait();restore();
 assert.equal(team('halde').signed,false);assert.equal(q.s.mode,'berth');
 assert.equal(hull('halde').status,'idle');assert.equal(units()[0],20);
 assert.equal(c.war.state.freightRoutes.length,0);
});
test('V204 invalid manifests and forged amounts cannot pass a save/restore boundary',()=>{
 launch();go('halde');
 use('destination',0,'OR-14');use('freight',2);
 assert.equal(f().unit.draft.load,0);assert.match(f().message[1],/No such load/);
 use('destination',0,'OR-12');use('freight',2);use('helm');depart();
 for(const corrupt of [
  a=>a.fleetWatch.teams[0].order.units=40,
  a=>a.fleetWatch.teams[0].order.receipt='missing',
  a=>a.fleetWatch.teams[0].stores.kits=77,
  a=>a.war.freightRoutes[0].units=8,
  a=>a.war.freightRoutes[0].carrier='marguerite',
  a=>a.war.freightRoutes.push(copy(a.war.freightRoutes[0])),
  a=>delete a.fleetWatch
 ]){
  const save=copy(c.save());corrupt(save);
  assert.throws(()=>createCareer({},save),/fleet watch/);
 }
 restore();assert.equal(units()[0],15);
});
test('V204 Marguerite charges 40 requisitions once and waits for physical delivery',()=>{
 const old=copy(c.save());old.war.colonies[1].oxygenReserve=30;c=createCareer({},old);
 launch();go('marguerite');const before=c.state.wallet.req;
 use('freight',2);assert.equal(f().unit.draft.load,15);use('helm');
 assert.equal(c.state.wallet.req,before);depart();
 const convoy=()=>c.war.state.convoys[0];
 assert.equal(c.state.wallet.req,before-40);assert.equal(convoy().carrier,'marguerite');
 restore();assert.equal(c.state.wallet.req,before-40);advance(3);restore();
 assert.equal(convoy().carrier,undefined);assert.equal(convoy().etaTicks,2);
 assert.equal(c.war.state.colonies[1].oxygenReserve,30);
 // Compare with simultaneous ordinary colony consumption.
 const control=copy(c.war.checkpoint());control.convoys.length=0;
 const base=createFrontierWarSession(control).stepTheater(2);
 c.war.stepTheater(2);assert.equal(convoy().delivered,true);
 assert.equal(c.war.state.colonies[1].oxygenReserve,base.colonies[1].oxygenReserve+15);
 assert.equal(c.war.state.convoys.length,1);
});
test('V204 welding advances the actual paid yard once per career day and never clones a ship',()=>{
 const before=c.state.wallet;
 assert.ok(c.fleetBuild('tadorne').ok);assert.equal(c.state.wallet.credits,before.credits-700);
 assert.equal(c.state.wallet.req,before.req-40);launch();assert.equal(T().units.length,5);
 go('tadorne');assert.equal(f().unit.status,'yard');
 assert.equal(q.command('traffic',{action:'guide',id:consoleAt('helm').id}).reason,'building');
 use('service');assert.equal(c.fleet().yard.left,11);restore();
 next();wait();assert.equal(c.fleet().yard.left,11);
 assert.match(f().message[1],/Welding shift complete/);
 job('leave');wait();assert.equal(s().phase,'docked');advance(1);
 next();wait();use('service');assert.equal(c.fleet().yard.left,9);
 assert.equal(c.fleet().ships.length,4);job('leave');wait();advance(9);restore();
 assert.equal(c.fleet().yard,null);assert.equal(c.fleet().ships.length,5);
 assert.equal(T().units.filter(a=>a.unitId==='tadorne').length,1);
 next();wait();assert.equal(f().unit.status,'idle');depart();
});

function rig(){
 const war=createFrontierWarSession(),fleet=createFleet();
 let req=60;
 const book=createFleetWatch(null,{fleet,war,location:()=>'OR-11',day:()=>1,wallet:()=>({req}),
  pay:n=>{if(req<n)return false;req-=n;return true;},weld:()=>null,note:()=>{},
  quote:(id,to)=>({...fleet.canSend(id,to),days:1,legs:[[to,.9]]})});
 return {book,fleet,war,get req(){return req;}};
}
test('V111 both ledgers roll back once if the fleet rejects a reserved departure',()=>{
 for(const throwing of [false,true]){
  const {book,fleet,war}=rig();
  const stock=()=>war.state.colonies[0].industry.alloy,req=()=>war.state.uscmRequisitions;
  const before=stock(),budget=req();
  assert.equal(book.prepare('halde','freight'),null);assert.equal(book.prepare('halde','helm'),null);
  fleet.send=()=>{if(throwing)throw Error('lane');return {ok:false,reason:'lane'};};
  if(throwing)assert.throws(()=>book.depart('halde'),/lane/);
  else assert.equal(book.depart('halde'),'lane');
  const route=war.state.freightRoutes[0];assert.ok(route.cancelled);assert.equal(stock(),before);
  assert.equal(war.releaseFleetLoad(route.id,'halde',true).ok,false);
  const a=war.launchSupplyConvoy('OR-11','OR-12',{carrier:'marguerite'});
  assert.equal(req(),budget-40);assert.ok(a.ok);
  assert.equal(war.dispatchFreightRoute('OR-11','OR-12',{carrier:'marguerite'}).reason,'manifest');
  assert.equal(war.releaseFleetLoad(a.convoy.id,'halde',true).ok,false);
  assert.equal(war.releaseFleetLoad(a.convoy.id,'marguerite',true).ok,true);
  assert.equal(war.releaseFleetLoad(a.convoy.id,'marguerite',true).ok,false);
  assert.equal(req(),budget);assert.equal(stock(),before);
  const restored=createFrontierWarSession(copy(war.checkpoint()));
  const credits=restored.state.civilCredits;
  restored.stepTheater(8);
  assert.equal(restored.state.civilCredits,credits);
  assert.equal(restored.state.colonies[1].industry.alloy,20);
  assert.ok(restored.state.convoys.every(a=>a.cancelled&&!a.delivered));
  assert.ok(restored.state.freightRoutes.every(a=>a.cancelled&&!a.delivered));
 }
});
test('V204 crew fitness and machine repairs use actual kits, propellant and ammunition',()=>{
 const economy=rig(),{book}=economy,id='falaise',crew=book.ensure(id);
 const act=k=>book.prepare(id,k);
 book.after({id,kind:'arrived',to:'OR-11',damage:70});
 assert.equal(crew.hp[1],30);assert.equal(crew.stores.systems.sensors,30);
 assert.equal(act('helm'),'watchRest');assert.equal(act('watch'),null);
 assert.equal(act('watch'),'watchRest');
 assert.equal(act('triage'),null);assert.equal(crew.hp[1],72);assert.equal(crew.medical,1);
 assert.equal(act('watch'),null);assert.equal(act('sensors'),null);
 assert.equal(crew.stores.kits,dutyHull(id).kits-1);
 assert.equal(crew.stores.systems.sensors,100);assert.equal(act('sensors'),'deckIntact');
 assert.equal(act('guard'),null);assert.equal(act('exercise'),'deckLive');
 assert.equal(crew.stores.fuel,dutyHull(id).tank-1);assert.equal(crew.stores.rounds,dutyHull(id).charge-20);
 assert.equal(act('service'),null);assert.equal(economy.req,42);assert.equal(act('service'),'serviceable');
 assert.equal(crew.medical,2);assert.equal(crew.stores.rounds,dutyHull(id).charge);
 assert.equal(act('helm'),null);assert.equal(act('watch'),'signed');
 assert.equal(book.depart(id),null);assert.equal(book.adjustWear(id),1);
 for(let i=0;i<6;i++)book.daily();
 assert.equal(crew.watch,1);assert.equal(act('service'),'fleetAway');
});
test('V204 paid early refit obeys the yard calendar and invoices damage only once',()=>{
 const cp=createFleet().checkpoint();cp.ships[0].hull=71;
 const fleet=createFleet(cp),before=copy(fleet.ships[0]);let points=0;
 const attempt=()=>fleet.refit('halde',{refit:n=>{points+=n;return true;}});
 assert.equal(fleet.refit('halde',{refit:()=>false}).reason,'funds');
 assert.deepEqual(fleet.ships[0],before);assert.equal(attempt().days,3);
 assert.equal(attempt().reason,'dock');assert.equal(points,29);
 const resumed=createFleet(copy(fleet.checkpoint()));
 assert.equal(resumed.canSend('halde','OR-12').reason,'dock');
 resumed.day();resumed.day();assert.equal(resumed.ships[0].hull,71);
 resumed.day();assert.equal(resumed.ships[0].hull,100);
});

test('V204 a full oxygen tank keeps the undelivered reserve on the same receipt, through reload',()=>{
 const war=createFrontierWarSession();
 const {ok,convoy}=war.launchSupplyConvoy('OR-11','OR-12',{carrier:'marguerite',oxygenUnits:15});
 assert.ok(ok);assert.ok(war.releaseFleetLoad(convoy.id,'marguerite').ok);
 const a=war.stepTheater(2);
 assert.equal(a.convoys[0].etaTicks,0);assert.equal(a.convoys[0].waitingOxygen,11);
 assert.equal(a.convoys[0].delivered,false);assert.equal(a.colonies[1].oxygenReserve,100);
 const again=createFrontierWarSession(copy(war.checkpoint()));
 assert.equal(again.releaseFleetLoad(convoy.id,'marguerite',true).ok,false);
 assert.equal(again.stepTheater(5).convoys[0].waitingOxygen,1);
 assert.equal(again.stepTheater().convoys[0].delivered,true);
 assert.equal(again.state.colonies[1].oxygenReserve,99);
 assert.equal(again.stepTheater().colonies[1].oxygenReserve,97);
});

test('V204 a Marine already crouched in a maintenance duct can route back to the shuttle',()=>{
 const {book}=rig(),spec=dutyHull('halde'),contact={unitId:'halde',endM:spec.size[0]/2+5};
 const start=createFleetVisit(book,contact);for(let n=0;n<86;n++)start.step(.05,{});
 const w=copy(start.w),d=start.ship.plan.decks[3],hole=d.ducts[0];
 w.interior.deck=3;w.x=hole.x;w.z=hole.z;
 Object.assign(w.player.local,{x:w.x,y:d.y+.75,z:w.z});w.player.crouch=true;
 const v=createFleetVisit(book,contact,w);assert.equal(v.requestExit(),null);
 let result,transfers=0;
 for(let n=0;n<2400&&!result;n++){
  result=v.step(.05,{});
  if(v.w.interior.work)transfers++;
 }
 assert.equal(result,'docked');assert.ok(transfers>75);
});
test('V204 real off-screen escort damage follows both the ship and the watch on a legacy table order',()=>{
 c.war.triggerCrisis('OR-12','upp_raider',3);
 assert.ok(c.fleetSend('falaise','OR-12').ok);c.rest(6);
 assert.equal(hull('falaise').at,'OR-12');assert.equal(hull('falaise').hull,73);
 assert.equal(team('falaise').hp[1],76);assert.equal(team('falaise').last.day,4);
 assert.equal(team('falaise').stores.systems.sensors,76);
 assert.equal(c.war.state.colonies[1].crisis,null);
 c=createCareer({},copy(c.save()));assert.equal(team('falaise').last.work,'escort');
});
