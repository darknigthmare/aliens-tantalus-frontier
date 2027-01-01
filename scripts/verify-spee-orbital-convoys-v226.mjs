import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trial} from './fixtures/orbital-v226.mjs';
import {addressOf} from '../src/spee/core/cosmic-grid.mjs';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {EPOCH_2183,norm,sub,mul} from '../src/spee/game/orbital-mechanics.mjs';
import {arrivalOrbit,FTL_LY_PER_DAY} from '../src/spee/game/carrier-route.mjs';
import {makeOrbitalSites} from '../src/spee/game/orbital-sites.mjs';
import {rendezvous} from '../src/spee/game/orbital-rendezvous.mjs';
import {REPORT_LIMIT,WORK,checkOrbitalRecords,orbitalRegister} from '../src/spee/game/orbital-ledger.mjs';
import {OFFLOAD_SECONDS,convoyAt,portSupply,rescueAt,serviceLane,trafficShips} from '../src/spee/game/orbital-convoys.mjs';

const copy=o=>JSON.parse(JSON.stringify(o));
const near=(x,y,n=1e-5)=>assert.ok(Math.abs(x-y)<n,x+' vs '+y);
function jump(t,systemId,bodyId){
 t.command('travel',{systemId,bodyId});
 for(let i=0;t.s.plan;i++){
  assert.ok(i<5000);t.sim.step(.1);if(i===11)t.restore();
 }
 t.restore();assert.equal(t.s.mode,'berth');assert.equal(t.s.systemId,systemId);
}
function advance(t,seconds){
 t.command('warp',5000);
 for(let i=0;i<Math.ceil(seconds/500);i++)t.sim.step(.1);
 t.command('warp',0);t.restore();
}
test('GAL-06 · both ends share one moving convoy over centuries and issue only one registration per vessel',()=>{
 const atlas=createStellarAtlas();
 const ids=['sol','OR-11','OR-22','sirius','zeta2-reticuli',addressOf([8,-419,-52]),addressOf([-13,20,19])];
 for(const id of ids){
  const sys=atlas.get(id),lane=serviceLane(atlas,sys);
  const a=atlas.get(lane.a),b=atlas.get(lane.b);
  assert.deepEqual(serviceLane(atlas,a),lane);assert.deepEqual(serviceLane(atlas,b),lane);
  assert.ok(lane.transitS>=3600);near(lane.transitS,Math.max(3600,lane.lightYears*86400/FTL_LY_PER_DAY));
  const ports=[a,b].map(s=>makeOrbitalSites(s,s.home));
  const stamps=[-8650*86400,0,1234*86400,36300*86400,-39123*86400];
  for(const d of stamps){
   for(let j=0;j<100;j++){
    const t=EPOCH_2183+d+j*lane.periodS/100;
    const c=convoyAt(lane,t);assert.deepEqual(c,convoyAt(copy(lane),t));
    const ships=ports.flatMap(p=>trafficShips(p,t,c,p.bodyId));
    assert.equal(new Set(ships.map(q=>q.address)).size,ships.length);
    assert.equal(ships.length,c.at?7:4);
    assert.ok(c.dueS>0&&c.progress>=0&&c.progress<1);near(c.due-t,c.dueS,.001);
    for(const o of ships)assert.ok(Number.isFinite(norm(o.pos))&&Number.isFinite(norm(o.velocity)));
   }
  }
  for(const p of ports){
   const t=lane.epoch+(p.systemId===lane.a?0:lane.periodS*.5)+80;
   const ships=dt=>trafficShips(p,t+dt,convoyAt(lane,t+dt),p.bodyId);
   const v=ships(0),start=ships(-.125),end=ships(.125);
   assert.equal(v.length,5);
   for(const [i,o] of v.entries())near(norm(sub(o.velocity,mul(sub(end[i].pos,start[i].pos),4))),0,.005);
   const drop=t-80+OFFLOAD_SECONDS;
   assert.equal(portSupply(lane,p.systemId,drop-.02).cycle,-1);
   assert.equal(portSupply(lane,p.systemId,drop+.02).cycle,0);
   assert.equal(portSupply(lane,p.systemId,drop+.02).unloading,true);
  }
  if(a.bodies.length>1){
   const away=makeOrbitalSites(a,a.bodies.find(q=>q.id!==a.home.id));
   assert.equal(trafficShips(away,lane.epoch,convoyAt(lane,lane.epoch),a.home.id).length,2);
  }
 }
 assert.equal(convoyAt(null,EPOCH_2183),null);
 assert.equal(portSupply(null,'sol',EPOCH_2183),null);
});
test('GAL-06 · active SAR, release on the port or carrier, recall and rejected duplicate tow',()=>{
 for(const method of ['port','carrier','recall']){
  const t=trial();t.reach('rescue');t.tap();t.advance(.8);t.restore();
  assert.equal(t.t.phase,'recoverPod');t.arrive();assert.equal(t.t.status().tow,0);
  assert.equal(t.sim.observer({sky:false}).traffic.contacts.filter(o=>o.id==='rescue').length,0);
  t.act('go','relay','towBusy');t.command('manual',undefined,'busy');
  const corrupt=t.snap();corrupt.journal.orbital[0][4]=0;assert.throws(()=>createSpaceFlight({},corrupt));
  if(method==='recall'){
   t.command('rescue',undefined,'serviceable');
   t.s.main.fuel=0;t.command('rescue');
  }
  else if(method==='port'){t.reach('port');t.tap();t.arrive();assert.equal(t.t.phase,'docked');}
  else{t.command('return');t.arrive();assert.equal(t.s.mode,'berth');}
  t.restore();assert.equal(t.t.read().recovered,method==='recall'?0:1);
  assert.equal(t.t.read().items.find(q=>q.kind==='rescue').state,'away');
  if(t.s.mode!=='berth'){t.command('return');t.arrive();}
  t.act('go','rescue','completed');t.restore();
  advance(t,t.t.read().call.next-t.s.stamp+30);
  t.reach('rescue');t.tap();t.arrive();assert.equal(t.t.status().tow,1);
  t.command('return');t.arrive();assert.equal(t.t.read().recovered,method==='recall'?1:2);
  t.sim.dispose();
 }
});
test('GAL-06 · missed calls do not spawn ghost capsules or consume a launch in the closed interval',()=>{
 const t=trial(),call=rescueAt(t.t.area,t.s.stamp);
 const last=trial({stamp:call.closes-14}),closed=trial({stamp:call.closes+10});
 for(const v of [last,closed]){
  const snap=v.snap();v.act('go','rescue','windowClosed');assert.deepEqual(v.snap(),snap);
  v.sim.dispose();
 }
 t.reach('rescue');advance(t,call.closes-t.s.stamp+20);
 assert.equal(t.t.status().primary,'return');assert.equal(t.t.status().why,'windowClosed');
 t.act('work',undefined,'windowClosed');t.tap();t.arrive();
 assert.equal(t.s.mode,'berth');assert.equal(t.t.read().recovered,0);
 t.sim.dispose();
});
test('GAL-06 · supply stock renews once at the next actual delivery and does not accumulate during absence',()=>{
 const t=trial(),home=t.t.area.get('port');
 assert.equal(t.t.read().stock,true);
 const service=()=>{
  t.visit('port');const v=t.s.main;
  v.fuel=.1*t.sim.spec.tank;
  t.use('fuel');assert.equal(t.t.read().flag('fuel'),true);
  const n=t.s.main.fuel;t.act('guide','fuel');t.arrive();
  assert.equal(t.t.status().visitor.action,'walkTo');
  t.command('return');t.arrive();
  return n/t.sim.spec.tank;
 };
 near(service(),.85);
 const row=t.snap().journal.orbital[0];assert.equal(row[5],0);
 jump(t,'sol','moon');assert.equal(t.t.read().supply,null);
 assert.equal(t.t.read().flag('fuel'),false);assert.equal(t.t.read().stock,false);
 jump(t,'sol','earth');jump(t,'OR-11');
 for(let i=0;i<28;i++)t.sim.atlas.get(addressOf([i+1,8,2]));
 assert.ok(!t.sim.atlas.stats().ids.includes('sol'));
 jump(t,'sol','earth');assert.deepEqual(t.t.area.get('port'),home);
 assert.deepEqual(t.snap().journal.orbital[0],row);assert.equal(t.t.read().flag('fuel'),true);
 advance(t,t.t.read().supply.dueS+3*t.t.read().convoy.periodS+20);
 assert.equal(t.t.read().supply.cycle,4);assert.equal(t.t.read().flag('fuel'),false);
 advance(t,t.t.read().convoy.dueS+100);
 assert.equal(t.t.read().stock,false);near(service(),.5);
 assert.equal(t.snap().journal.orbital.length,1);assert.equal(t.snap().journal.orbital[0][5],4);
 assert.equal(t.t.read().flag('fuel'),true);
 t.sim.dispose();
});
test('GAL-06 · a full log never evicts completed work or grants a second reward, partial and corrupt rows rejected',()=>{
 const book={orbital:[]},ledger=orbitalRegister(book);
 for(let i=0;i<REPORT_LIMIT;i++){
  const m=ledger.open({systemId:'sol',bodyId:'r'+i});
  assert.ok(m.mark('port'));assert.ok(m.mark('fuel'));assert.equal(m.mark('fuel'),false);
 }
 const last=ledger.open({systemId:'new',bodyId:'z'});
 assert.equal(last.full,true);assert.equal(last.mark('port'),false);
 const old=ledger.open({systemId:'sol',bodyId:'r0'});
 assert.equal(old.known('fuel'),true);assert.ok(old.mark('patch'));
 assert.equal(ledger.size,REPORT_LIMIT);checkOrbitalRecords(copy(book.orbital));
 for(const row of [['e','a',0,null,-1],['e','a',WORK.port,null,0,1],['e','a',WORK.port|WORK.patch,null,0,1.3]]){
  assert.throws(()=>checkOrbitalRecords([row]));
 }
});
test('GAL-06 · local SI samples retain stable velocity across J2000 rounding at the 2183 epoch',()=>{
 const system=createStellarAtlas().get('sol'),area=makeOrbitalSites(system,system.home);
 for(const stamp of [EPOCH_2183+31.765,EPOCH_2183+3e8+.245]){
  const carrier=arrivalOrbit(system,system.home,stamp),g=rendezvous(carrier,area,'home','port',stamp);
  for(const t of [2.78,10.837,g.durationS-3.82])near(norm(sub(g.at(t).v,g.at(t+.0001).v)),0,.003);
 }
});
