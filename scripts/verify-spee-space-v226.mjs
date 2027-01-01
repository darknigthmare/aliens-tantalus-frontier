import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateSystem,stellarSeed} from '../src/spee/core/galaxy.mjs';
import {V,sub,add,dot,norm,orbitHeight,overBody,orbitAt,orbitTrace,
 inertial,shipPeriod,changePrimary,coast,localDirection,globalDirection,finiteVector,EPOCH_2183 as t0} from '../src/spee/game/orbital-mechanics.mjs';
import {addressOf,parseAddress,starBlocks,randomAddress,sectorOf,representative,vectorLy,distanceLy,
 UNIVERSE_RADIUS_LY,CELL_LY} from '../src/spee/core/cosmic-grid.mjs';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {solarOrbit,makeCorridor,corridorAt,defaultAim,measureSurface,moveSurface} from '../src/spee/game/flight-corridor.mjs';
import {arrivalOrbit,planFold,foldAt,coastAt,planCoast,formation,BERTH,STATION,carrierRelative,dockingAt,BERTH_TIME} from '../src/spee/game/carrier-route.mjs';
import {airState} from '../src/spee/game/air-layers.mjs';
import {createSurveyLog,operationTotals,geologyTotals} from '../src/spee/game/survey-log.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';

const atlas=createStellarAtlas(),sol=atlas.get('sol'),earth=sol.home,moon=sol.body('moon');
const near=(x,y,tol=1e-6)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<tol,'error '+Math.abs(x-y)+' at '+x+' and '+y);
const same=(v,w,r=1e-6)=>near(norm(sub(v,w)),0,r);
const clone=o=>JSON.parse(JSON.stringify(o));
const pilot=(bodyId='earth',other={},checkpoint=null)=>createSpaceFlight({atlas,bodyId,...other},checkpoint);
const reload=(c,o={})=>pilot(null,o,clone(c.checkpoint()));
function run(c,until=(c)=>!c.s.plan,max=2000,listen=()=>{}){
 for(let i=0;i<max;i++){
  c.step(.1,{});listen(c);
  if(until(c))return;
 }
 assert.fail('Timed out in '+c.s.mode);
}
function command(c,name,value){const result=c.command(name,value);assert.ok(result.ok,name+' : '+result.reason);}

test('survey · 48-bit stellar addresses stay independent of the galactic sector',()=>{
 assert.equal(addressOf([-32768,32767,0]),'0000-FFFF-8000');
 assert.equal(atlas.glimpse('8000-8000-8000').id,'sol');
 assert.notEqual(atlas.glimpse('M31/8000-8000-8000').id,'sol');
 for(const cell of [[0,0,0],[32767,-32768,-1],[-32768,-32768,-32768],[32767,32767,32767]]){
  for(const name of ['MW','M31','1322,-1808,-4516']){
   const code=addressOf(cell,name),a=parseAddress(code.toLowerCase());
   assert.deepEqual(a.cell,cell);assert.equal(a.id,code);assert.equal(a.sector.id,name);
  }
  assert.deepEqual(stellarSeed(2179,cell),generateSystem(2179,cell).star);
 }
 for(const bad of ['SOL/8080','☄','FFFF-0000-10000','M31/-','32767,32767,0/0000-1111-2222','M31/1/a'])assert.throws(()=>parseAddress(bad));
 for(const bad of [[32768,0,0],[-32769,0,0],[2.5,0,0],[0]])assert.throws(()=>addressOf(bad));
 const edge=atlas.glimpse('1322,-1808,-4516/AD68-6175-9CBC');
 assert.ok(Math.hypot(...edge.positionLy)>2.1e10);
 for(let i=0;i<96;i++){
  const addr=randomAddress(i,{cosmic:true}),star=atlas.glimpse(addr);
  assert.equal(star.id,addr);assert.ok(Math.hypot(...star.positionLy)<UNIVERSE_RADIUS_LY);
  assert.ok(sectorOf(star.sector).distanceLy<UNIVERSE_RADIUS_LY);
 }
 const next=atlas.glimpse('1322,-1808,-4516/AD69-6175-9CBC');
 near(vectorLy(edge,next)[0],next.localLy[0]-edge.localLy[0],1e-12);
 assert.ok(distanceLy(edge,next)<CELL_LY*1.55);
 near(distanceLy(atlas.glimpse('OR-11'),atlas.glimpse('sol')),8.4);
});

test('survey · streaming is incremental and a block retains one identical star on refinement',()=>{
 const a=createStellarAtlas();
 const s=a.visible('sol',2);s.next();assert.equal(a.stats().resident,0);
 const sets=[];
 for(const q of [0,1,2]){
  const list=[...a.visible('sol',q)],ids=new Set(list.map(e=>e.point.id));sets.push(ids);
  assert.equal(ids.size,list.length);assert.equal(ids.has('sol'),false);assert.equal(a.stats().resident,0);
  assert.ok(list.length<8*9**3+a.named.length+10);
  assert.ok(list.every(r=>finiteVector(V(...r.point.positionLy))&&r.point.star.radiusM>0));
  for(const id of sets[q-1]??[])assert.ok(ids.has(id));
 }
 assert.ok(sets[2].size>sets[0].size*3);
 for(const stride of [2,8,32,8192]){
  const base=[0,-stride,stride],first=representative(2179,base,stride);
  const half=stride/2,b=first.map(x=>Math.floor(x/half)*half);
  assert.deepEqual(representative(2179,b,half),first);
 }
 for(const k of starBlocks(2179,[262140,-262144,0],2))assert.ok(k.cell.every(n=>n<32768&&n>=-32768));
 const ids=a.nearby('sol').map(p=>p.id);
 for(const id of ['proxima-centauri','alpha-centauri-a','alpha-centauri-b'])assert.ok(ids.includes(id));
 assert.equal(a.stats().resident,0);
});

test('survey · LRU eviction and re-entry rebuild identical bodies and positions, keeping measured radii',()=>{
 const code='1322,-1808,-4516/AD68-6175-9CBC',a=createStellarAtlas();
 const sys=a.get(code),records=sys.bodies.map(b=>[b.id,b.radiusM,b.mu,sys.pos(b,t0),sys.vel(b,t0)]);
 for(let i=0;i<13;i++)a.get(randomAddress(i,{cosmic:true}));
 assert.equal(a.stats().resident,8);assert.ok(!a.stats().ids.includes(code));
 const b=a.get(code);assert.notEqual(sys,b);assert.deepEqual(records,b.bodies.map(q=>[q.id,q.radiusM,q.mu,b.pos(q,t0),b.vel(q,t0)]));
 let planets=0;
 for(const p of a.named){
  const sys=a.get(p.id);
  for(const q of sys.bodies){
   assert.ok(q.radiusM>0&&q.mu>0&&q.periodS>0&&q.orbitM>0&&q.gravity>0);
   assert.ok(finiteVector(sys.pos(q,t0))&&finiteVector(sys.vel(q,t0)));
   if(q.source==='exoplanet')planets++;
  }
 }
 assert.equal(planets,209);
 near(earth.radiusM,6371008.4);near(moon.radiusM,1737400);
});

test('orbits · metre offsets survive the rotating frame at the poles, retrograde planets and distant galaxies',()=>{
 const far=atlas.get('1322,-1808,-4516/AD68-6175-9CBC');
 for(const b of [...sol.bodies,...far.bodies])for(const lat of [-1.570796,.47,1.570796]){
  const w={lat,lon:-Math.PI+.001,altitudeM:1.482};
  const u=V(.00041,-.321,18.384);
  const {r,v}=inertial(b,t0,w,u),f=overBody(b,t0,r,v);
  near(f.lat,w.lat,1e-8);near(f.lon,w.lon,1e-7);near(f.altitudeM,w.altitudeM,2e-6);
  same(u,f.velocity,1e-6);same(localDirection(f.axes,globalDirection(f.axes,u)),u,1e-6);
 }
 const equator=inertial(earth,t0,{lat:0,lon:0,altitudeM:0});
 near(norm(equator.v),464.58,.2);
 const hop=changePrimary(sol,earth,moon,t0,equator.r,equator.v);
 const back=changePrimary(sol,moon,earth,t0,hop.r,hop.v);
 same(back.r,equator.r);same(back.v,equator.v);
});

test('orbits · one free revolution without acceleration conserves angular momentum and energy',()=>{
 for(const b of [earth,moon,sol.body('phobos')]){
  let {r,v}=solarOrbit(sol,b,t0);
  const trace=orbitTrace(b,r,v),p=shipPeriod(b,norm(r)),origin={r,v};
  near(trace.periapsisM,orbitHeight(b),1e-6);near(trace.apoapsisM,trace.periapsisM,1e-6);
  near(trace.periodS,p);near(trace.eccentricity,0);
  const n=16000;
  for(let i=0;i<n;i++)({r,v}=coast(b,r,v,p/n));
  near(norm(r),norm(origin.r),.002);near(norm(v),norm(origin.v),1e-5);
  same(r,origin.r,norm(r)*4e-7);
  const orbit=arrivalOrbit(sol,b,t0),again=orbitAt(orbit,t0+p);
  same(again.r,origin.r,.01);same(again.v,origin.v,.0001);
 }
});

test('orbits · free transfer starts and stops in the orbit of the moving primary',()=>{
 const orbit=arrivalOrbit(sol,earth,t0);
 for(const target of sol.bodies){
  if(target===earth)continue;
  const g=planCoast(sol,earth,target,orbit,t0);
  const a=coastAt(sol,g,0),b=coastAt(sol,g,g.durationS);
  same(a.r,orbitAt(orbit,t0).r);
  same(b.v,orbitAt(g.endOrbit,b.t).v);
  for(let i=0;i<=12;i++){
   const k=coastAt(sol,g,g.durationS*i/12);
   assert.ok(finiteVector(k.r)&&finiteVector(k.v));assert.ok(norm(k.r)>=k.body.radiusM);
  }
  const left=coastAt(sol,g,g.durationS/2-.0001),right=coastAt(sol,g,g.durationS/2+.0001);
  const corrected=changePrimary(sol,left.body,right.body,left.t,left.r,left.v);
  same(right.r,add(corrected.r,corrected.v,.0002),3.7);
 }
});

test('orbits · the carrier does not jump through the arrival world, including a reverse-facing approach',()=>{
 const orbit=arrivalOrbit(sol,earth,t0);
 for(const id of ['OR-11','barnard','proxima-centauri','M31/8000-8000-8000',randomAddress(1,{cosmic:true})]){
  const target=atlas.get(id),g=planFold(sol,earth,target,target.home,orbit,t0);
  if(id==='OR-11'){near(g.days,12);assert.equal(g.relay,false);}
  if(id.includes('/'))assert.equal(g.relay,true);
  for(let j=0;j<=100;j++)for(const p of [j*.001,1-j*.001]){
   const k=foldAt(atlas,g,p*g.durationS);
   assert.ok(finiteVector(k.r)&&finiteVector(k.v));
   assert.ok(norm(k.r)>=(p<.5?orbit:g.endOrbit).radiusM-.001);
  }
 }
});

test('flight · rendezvous and latch use the rotating frame and a clear lower lane',()=>{
 const orbit=arrivalOrbit(sol,earth,t0);
 for(const out of [true,false])for(let i=0;i<=200;i++){
  const t=BERTH_TIME*i/200,p=dockingAt(orbit,t0+t,t,out);
  const x=carrierRelative(orbit,t0+t,p.r,p.v);
  assert.ok(x.pos.y<-12);
  if(x.pos.z<47)assert.ok(x.pos.y<-56);
  if(i===0||i===200){
   const ref=(out===!i)?BERTH:STATION;
   same(x.pos,ref);near(x.speedMps,0);
   same(p.r,formation(orbit,t0+t,ref).r);
  }
 }
});

test('flight · power, local slope and atmosphere follow the full path in both directions',()=>{
 for(const b of [earth,moon,sol.body('phobos'),sol.body('venus'),sol.body('titan')]){
  const craft=pilot(b.id),v=craft.s.main;
  assert.ok(craft.s.target.ok&&craft.s.target.apcReady);
  const startFuel=v.fuel;
  command(craft,'approach');
  const layers=new Set(),reverse=new Set();
  let pressure=0,thermal=0;
  run(craft,undefined,800,c=>{
   const f=c.observer({sky:false});
   assert.ok(f.heightM>-.01);
   layers.add(f.air.layer);
   pressure=Math.max(pressure,f.air.dynamicPressurePa);thermal=Math.max(thermal,f.air.heating);
  });
  assert.equal(craft.s.mode,'landed');
  if(b===earth){
   assert.deepEqual([...layers],['exosphere','thermosphere','mesosphere','stratosphere','troposphere']);
   assert.ok(thermal>.43);
  }
  if(b===moon||b.id==='phobos')assert.deepEqual([...layers],['vacuum']);
  assert.ok(pressure<160000,b.id+' '+pressure);
  const origin=craft.site.origin;
  const time=craft.s.stamp;
  command(craft,'launch');run(craft,undefined,800,c=>reverse.add(c.observer({sky:false}).air.layer));
  assert.equal(craft.s.mode,'berth');assert.equal(craft.canReturn,true);
  assert.ok(v.fuel<startFuel*.8&&v.fuel>startFuel*.76);
  if(b===earth)assert.deepEqual([...reverse],[...layers].reverse());
  assert.equal(craft.history()[0].lat,origin.lat);assert.equal(craft.history()[0].lon,origin.lon);
  assert.ok(craft.s.stamp>time);
 }
});

test('flight · pickup from guided flight carries continuous position and velocity into manual and assisted modes',()=>{
 for(const id of ['earth','moon','titan']){
  const a=pilot(id);command(a,'approach');
  run(a,c=>c.s.mode==='approach'&&c.observer({sky:false}).heightM<52000);
  const b=reload(a);assert.deepEqual(b.s,a.s);
  const {r,v}=a.s;
  command(b,'manual');same(r,b.s.r);same(v,b.s.v);
  b.step(.035,{forward:.6,lift:.3,turn:.3});same(b.s.r,add(r,v,.035),2);
  assert.ok(norm(sub(v,b.s.v))<4);
  command(b,'assist');const c=reload(b);same(c.s.v,b.s.v);
  const before=structuredClone(c.s);
  command(c,'return');
  const g=c.s.plan,k=corridorAt(c.body,g,0);
  same(before.r,k.r);same(before.v,k.v);
  c.step(.001);assert.ok(norm(sub(before.r,c.s.r))<200);
  run(c);assert.equal(c.canReturn,true);
 }
});

test('flight · manual controls affect thrust, asymmetry, gear loads and near-ground time warp',()=>{
 const c=pilot('moon');
 command(c,'undock');run(c);
 command(c,'manual');
 const fuel=c.s.main.fuel;
 c.s.main.systems.port=35;
 c.step(.1,{side:1,forward:1,boost:true});
 assert.ok(c.s.main.fuel<fuel&&c.s.roll>0);
 command(c,'gear');for(let i=0;i<20;i++)c.step(.1);
 assert.equal(c.s.main.gear,1);
 command(c,'return');run(c);assert.ok(c.canReturn);
 command(c,'approach');run(c);
 command(c,'launch','manual');command(c,'warp',5000);
 c.step(.1,{lift:1});
 assert.equal(c.s.rate,1);
 command(c,'return');run(c);assert.equal(c.s.mode,'berth');
});

test('flight · storage, deployment and area journal maintain a single vehicle and ordnance balance',()=>{
 let c=pilot('moon');
 command(c,'target',{lat:0,lon:0,yaw:0});
 command(c,'approach');run(c);
 command(c,'deploy');for(let i=0;i<180;i++)c.step(.1);
 c=reload(c);
 assert.equal(c.site.cargo.state.phase,'deployed');
 assert.equal(c.command('launch').reason,'returnApc');
 command(c,'leave');assert.equal(c.site.state.role,'marine');
 assert.equal(c.command('lights').reason,'seat');
 const gun=c.site.field.arsenal,active=gun.active;
 const rounds=gun.state.loaded[active];
 c.step(.08,{fire:true,yaw:0,pitch:.16});c.step(.05,{fire:false});
 const expected=gun.state.loaded[active];assert.ok(expected<rounds);
 c=reload(c);
 assert.equal(c.site.field.arsenal.state.loaded[active],expected);
 command(c,'board');
 command(c,'load');for(let i=0;i<240;i++)c.step(.1);
 command(c,'launch');run(c);
 assert.equal(c.s.cargo.phase,'transit');assert.equal(c.history().length,1);
 assert.ok(!c.log.book.sites[0].data.field&&!c.log.book.sites[0].data.cargo);
 command(c,'approach');run(c);
 assert.equal(c.site.field.arsenal.state.loaded[active],expected);
 assert.equal(c.site.cargo.state.phase,'secured');
});

test('flight · resumed transfers, gas giants and local duty do not bypass restrictions',()=>{
 let c=pilot();
 command(c,'travel',{bodyId:'jupiter'});
 run(c,c=>c.body.id==='jupiter');
 c=reload(c);run(c);
 assert.equal(c.command('approach').reason,'noSurface');
 command(c,'travel',{systemId:'OR-11'});run(c,c=>c.s.systemId==='OR-11');
 c=reload(c);run(c);
 assert.equal(c.s.systemId,'OR-11');
 const key='1322,-1808,-4516/AD68-6175-9CBC';
 command(c,'travel',{systemId:key});run(c,c=>c.s.plan.elapsed>.1*c.s.plan.durationS);
 c=reload(c);run(c);assert.equal(c.s.systemId,key);
 command(c,'returnHome');run(c);assert.ok(c.canReturn);
 const free=pilot('earth',{localOnly:true,systemId:'sol'});
 assert.equal(free.command('travel',{systemId:'OR-11'}).reason,'local');
 assert.equal(free.quote('!').reason,'address');
 command(free,'undock');assert.equal(free.command('travel',{bodyId:'moon'}).reason,'berth');
 assert.equal(free.command('warp',9).reason,'rate');
});

test('flight · corrupt and mismatched states fail before acquiring a new surface operation',()=>{
 const c=pilot();command(c,'approach');run(c,c=>c.s.mode==='approach');
 const p=c.checkpoint();
 for(const corrupt of [s=>s.r.x=NaN,s=>s.plan.t[3]=0,s=>s.mode='landed',s=>s.main.hp=2e9,
  s=>s.version='',s=>s.target.lat=9,s=>s.carrier.radiusM=0,s=>s.bodyId='?']){
  const cp=clone(p);corrupt(cp.state);
  assert.throws(()=>pilot(null,{},cp));
 }
 assert.throws(()=>c.step(15));
 const journal=createSurveyLog();
 for(let i=0;i<270;i++)journal.visit({systemId:String(i),bodyId:'p1',stamp:t0},{lat:0,lon:0});
 const copy=createSurveyLog(clone(journal.checkpoint()));
 assert.deepEqual([copy.book.recent.length,copy.book.log.length,copy.book.seen.length],[8,64,256]);
});

test('flight · shuttle lamps and local site lamps survive repeated custody changes',()=>{
 let c=pilot('moon');
 const initial=c.s.main.lights;
 command(c,'lights');assert.equal(c.observer().lights,!initial);
 command(c,'approach');run(c);assert.equal(c.site.state.main.lights,!initial);
 const before=c.site.state.apc.lights;
 command(c,'lights');c=reload(c);
 assert.equal(c.site.state.main.lights,initial);
 assert.equal(c.site.state.apc.lights,before);
 command(c,'return');run(c);c=reload(c);
 assert.equal(c.observer().lights,initial);
});
test('flight · evicting the current system cannot create a route to the current body',()=>{
 const c=pilot('moon');
 for(let i=0;i<20;i++)atlas.get(randomAddress('search'+i));
 assert.equal(c.quote('sol','moon').reason,'here');
});

test('flight · a post log stores its position, serial and result separately from campaign tasks',()=>{
 const c=pilot(),op={id:'post-1',lat:.53,lon:-1.6,serial:1,task:'recover',elapsed:0,danger:1,fr:'Entrepôt',en:'Store'};
 const done={...op,elapsed:16,action:'success'};
 c.log.operation(c.s,{...op,action:'started'});c.log.operation(c.s,done);
 const counters=operationTotals(undefined,[{action:'started'},done,{action:'withdrawn'}]);
 assert.deepEqual(counters,{success:1,failed:0,withdrawn:1});
 assert.deepEqual(operationTotals(counters,[{action:'failed'}]),{success:1,failed:1,withdrawn:1});
 assert.throws(()=>operationTotals({success:-1}));
 const b=reload(c),a=b.log.book.log[0];assert.equal(a.event,'postMission');
 assert.equal(a.post.en,'Store');assert.equal(a.post.task,'recover');assert.equal(a.post.serial,1);
 near(a.lat,op.lat);near(a.lon,op.lon);
 assert.throws(()=>b.log.operation(b.s,{...done,task:'other'}));
 a.post.serial=0;assert.throws(()=>reload(b));
});

test('flight · a post cannot issue the same recovery at another landing or after site eviction',()=>{
 const j=createSurveyLog();
 const p={systemId:'OR-17',bodyId:'OR-17',stamp:t0};
 const site={bodyId:p.bodyId,siteId:'a',journal:true,origin:{lat:.2,lon:-1}};
 const finished={id:'ophir:OR-17',task:'recover',action:'success'};
 for(const id of ['a','b'])j.depart(p,{...site,siteId:id,facilities:{records:[{operations:[finished]}]}});
 assert.deepEqual(j.postHistory(p),[finished]);assert.equal(j.book.posts.length,1);
 const old=j.checkpoint();delete old.posts;
 assert.deepEqual(createSurveyLog(old).postHistory(p),[finished]);
 for(let i=0;i<38;i++)j.depart(p,{...site,siteId:String(i)});
 const next=createSurveyLog(clone(j.checkpoint()));
 assert.equal(next.book.sites.length,32);assert.ok(!next.book.sites.some(q=>q.data.facilities));
 assert.deepEqual(next.postHistory(p),[finished]);
 assert.equal(next.postHistory({...p,systemId:'sol'}).length,0);
 const cp=next.checkpoint();cp.posts[0][3]='invented';
 assert.throws(()=>createSurveyLog(cp));
});

test('flight · a journal marker retains both the actual discovery and the clearance to revisit that camp',()=>{
 const j=createSurveyLog();
 const p={systemId:'OR-17',bodyId:'OR-17',stamp:t0},landing={lat:.1,lon:.6,yaw:.7};
 const q={lat:.10002,lon:.6005,id:'ridge',fr:'Affleurement',en:'Outcrop'};
 for(const action of ['survey','extract','build','restore']){
  j.geology(p,{...q,action},landing);
 }
 const tally={surveys:1,extractions:2,structures:1};
 assert.deepEqual(geologyTotals(tally,{surveys:2,extractions:3,structures:0}),{surveys:3,extractions:5,structures:1});
 assert.throws(()=>geologyTotals({...tally,structures:-1}));
 assert.throws(()=>geologyTotals(tally,{...tally,extractions:1.75}));
 assert.throws(()=>j.geology(p,{...q,action:'other'},landing));
 const cp=clone(j.checkpoint());
 const rows=createSurveyLog(cp).book.log;
 assert.equal(rows.length,4);assert.deepEqual(rows[1].landing,landing);
 assert.equal(rows[1].lat,q.lat);assert.equal(rows[1].geology.action,'build');
 cp.log[0].landing.lat=15;assert.throws(()=>createSurveyLog(cp));
});
