import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {DRIVE_CAPACITY,supplyTime,plotCourse,MAX_CLOSED} from '../src/spee/game/stellar-drive.mjs';
import {jumpCost,carrierRelative} from '../src/spee/game/carrier-route.mjs';
import {ROUTES} from '../src/spee/game/catalog.mjs';
import {randomAddress} from '../src/spee/core/cosmic-grid.mjs';

const atlas=createStellarAtlas(),key='1322,-1808,-4516/AD68-6175-9CBC';
const fresh=(cp=null,opt={})=>createSpaceFlight({atlas,...opt},cp);
const clone=o=>JSON.parse(JSON.stringify(o.checkpoint()));
const drive=(o,action,value)=>o.command('drive',{action,value});
const travel=(o,systemId,bodyId)=>o.command('travel',{systemId,bodyId});
const finish=(o,reload=false)=>{
 let i=0;
 while(o.s.plan&&i++<5000){
  o.step(.1);
  if(reload&&i%29===0)o=fresh(clone(o));
 }
 assert.equal(o.s.mode,'berth');return o;
};
const near=(x,y,n=1e-5)=>assert.ok(Math.abs(x-y)<n,[x,y].join(' vs '));

test('FTL • all Ophir itineraries use the network, one debit and unfrozen body positions',()=>{
 const o=fresh(),ids=[...new Set(ROUTES.flat())];
 const start=atlas.stats().resident;
 for(const from of ids)for(const to of ids){
  const route=plotCourse(atlas,o.s.drive,from,to);
  if(from===to){assert.equal(route.reason,'here');continue;}
  assert.ok(route.ok);
  for(const l of route.legs)assert.ok(ROUTES.some(q=>q.includes(l.from)&&q.includes(l.to)));
  near(route.days,route.lightYears/.7);assert.equal(route.fuel,Math.ceil(route.lightYears*4-1e-9));
 }
 assert.equal(atlas.stats().resident,start);
 assert.deepEqual(o.price('OR-41').systems,['sol','OR-11','OR-22','OR-41']);
 const nav=o.quote('OR-41'),first=nav.plan;
 assert.equal(first.to,'OR-11');assert.equal(nav.target.id,'OR-41');
 const stamp=o.s.stamp;
 assert.ok(travel(o,'OR-41').ok);
 assert.equal(o.s.drive.spent,nav.route.fuel);
 assert.equal(travel(o,'OR-22').reason,'berth');
 assert.equal(drive(o,'refuel').reason,'berth');
 assert.equal(drive(o,'avoid',['OR-11','OR-22']).reason,'berth');
 const landed=finish(o,true);
 assert.equal(landed.body.id,'OR-41');assert.equal(landed.s.jumps,3);
 near(landed.s.stamp,stamp+nav.route.durationS);
 near(landed.s.drive.sleepDays,nav.route.days);near(landed.s.drive.watchDays,0);
 assert.equal(landed.s.drive.fuel,DRIVE_CAPACITY-nav.route.fuel);
 assert.equal(landed.s.drive.passage,null);
 near(landed.observer().carrier.speedMps,0);
 assert.ok(landed.command('returnHome').ok);
 assert.equal(finish(landed,true).body.id,'earth');
});

test('FTL • excluding one corridor is symmetric, detours do not affect a different booking',()=>{
 const o=fresh(),via=(a,b)=>drive(o,'avoid',[a,b]);
 assert.equal(via('sol','!').reason,'address');assert.equal(via('sol','SOL').reason,'here');
 assert.ok(via('OR-22','OR-11').ok);
 const detour=o.price('OR-41');assert.ok(detour.systems.length>4);
 assert.ok(via('OR-11','sol').ok);
 const before=clone(o);
 assert.equal(travel(o,'OR-41').reason,'noLane');
 assert.deepEqual(clone(o),before);
 assert.ok(via('sol','OR-11').ok);
 const r=fresh(clone(o));assert.deepEqual(r.price('OR-41'),detour);
 assert.ok(drive(r,'reset').ok);assert.equal(r.s.drive.closed.length,0);
 assert.ok(drive(r,'avoid',[key,'sol']).ok);
 const route=r.price(key);assert.equal(route.systems.length,3);assert.ok(route.closed&&route.ok);
 assert.ok(travel(r,key).ok);const arrived=finish(r,true);
 assert.equal(arrived.system.id,key);assert.ok(arrived.price('sol').closed);
});

test('FTL • a long-range relay runs the tanks down, a tanker consumes calendar time and keeps the shuttle attached',()=>{
 let o=fresh();
 const price=o.price(key),external=jumpCost(atlas.glimpse('sol'),atlas.glimpse(key));
 assert.equal(price.relays,1);near(price.days,external.days);near(price.lightYears,external.lightYears,1e-4);
 const shuttle=o.s.main.fuel;
 for(const id of [key,'sol']){
  assert.ok(travel(o,id).ok);o=finish(o,true);
 }
 const cp=clone(o);
 assert.equal(travel(o,key).reason,'driveFuel');assert.deepEqual(clone(o),cp);
 const end=o.s.stamp,duration=supplyTime(o.s.drive);
 assert.ok(duration>0);assert.equal(drive(o,'refuel').seconds,duration);
 near(o.s.stamp-end,duration);assert.equal(o.s.main.fuel,shuttle);
 near(carrierRelative(o.s.carrier,o.s.stamp,o.s.r,o.s.v).rangeM,0);
 assert.equal(drive(o,'refuel').reason,'fullDrive');
 assert.equal(o.s.drive.fuel,DRIVE_CAPACITY);assert.equal(o.s.drive.deliveries,1);
 assert.equal(fresh(clone(o)).s.drive.supplied,o.s.drive.spent);
 assert.ok(travel(o,key).ok);
});

test('FTL • a wakeful crossing changes provisions and presentation time but keeps the same ephemeris',()=>{
 const a=fresh(),b=fresh();assert.ok(drive(b,'sleep',false).ok);
 assert.equal(drive(a,'sleep',1).reason,'unknown');
 const p=a.price('OR-11'),q=b.price('OR-11');
 assert.ok(q.fuel>p.fuel);assert.equal(q.days,p.days);
 for(const o of [a,b]){assert.ok(travel(o,'OR-11').ok);o.step(.1);}
 assert.ok(a.s.plan.elapsed>b.s.plan.elapsed);
 const c=finish(a,true),d=finish(b,true);near(c.s.stamp,d.s.stamp);near(c.s.time,d.s.time);
 assert.deepEqual(c.s.r,d.s.r);
 near(d.s.drive.watchDays,p.days);near(c.s.drive.sleepDays,p.days);
});

test('FTL • old in-flight saves complete at no retroactive cost, forged and repeated receipts are rejected',()=>{
 const o=fresh();assert.ok(travel(o,'OR-11').ok);
 for(let i=0;i<80;i++)o.step(.1);
 for(const change of [d=>d.fuel++,d=>d.spent--,d=>d.passage.index=2,d=>d.passage.transit.remainingDays++,
  d=>d.passage.systems.push('sol'),d=>d.passage.transit.hypersleep=false,d=>d.passage.bodyId='earth',
  d=>d.passage=null,d=>d.passage.prior++,d=>d.passage.days+=1,d=>d.closed=[['a','b']]]){
  const c=clone(o);change(c.state.drive);assert.throws(()=>fresh(c));
 }
 const legacy=clone(o);delete legacy.state.drive;
 const c=finish(fresh(legacy),true);
 assert.equal(c.s.drive.spent,0);assert.equal(c.system.id,'OR-11');
 assert.ok(c.command('returnHome').ok);finish(c,true);assert.ok(c.s.drive.spent>0);
 const old=clone(c);delete old.state.drive;
 assert.equal(fresh(old).s.drive.fuel,DRIVE_CAPACITY);
});

test('FTL • service restrictions and closure storage survive a full set of exclusions',()=>{
 const c=fresh(null,{localOnly:true,systemId:'sol'});
 for(const key of ['refuel','sleep','reset','avoid'])assert.equal(drive(c,key).reason,'local');
 assert.equal(c.price('OR-11').reason,'local');
 const left=c.s.drive.fuel;assert.ok(travel(c,'sol','moon').ok);finish(c);
 assert.equal(c.s.drive.fuel,left);
 const o=fresh();
 for(let n=0;n<MAX_CLOSED;n++)assert.ok(drive(o,'avoid',['sol',randomAddress('route/'+n)]).ok);
 assert.equal(drive(o,'avoid',['sol',key]).reason,'tooManyLanes');
 assert.equal(fresh(clone(o)).s.drive.closed.length,MAX_CLOSED);
});
