import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EPOCH_2183,TAU,V,norm,sub,orbitAt} from '../src/spee/game/orbital-mechanics.mjs';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {addressOf} from '../src/spee/core/cosmic-grid.mjs';
import {arrivalOrbit,formation,STATION} from '../src/spee/game/carrier-route.mjs';
import {makeOrbitalSites,localOrbitPose} from '../src/spee/game/orbital-sites.mjs';
import {rendezvous} from '../src/spee/game/orbital-rendezvous.mjs';
import {clearVisitor} from '../src/spee/game/orbital-walk.mjs';
import {createSurveyLog} from '../src/spee/game/survey-log.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {defaultAction,why} from '../tools/spee-preview/navigation-labels.mjs';
import {createSpaceControls} from '../tools/spee-preview/space-controls.mjs';
const eps=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
const copy=a=>JSON.parse(JSON.stringify(a));
import {trial} from './fixtures/orbital-v226.mjs';
test('GAL-05 · deterministic site addresses, tangential velocities, no primary clipped on powered approaches',()=>{
 const atlas=createStellarAtlas(),ids=['sol','OR-11','OR-27','OR-31','sirius',addressOf([1,-3,9])];
 let checked=0;
 const contacts=new Set();
 for(const id of ids){
  const sys=atlas.get(id);
  for(const body of sys.bodies){
   const area=makeOrbitalSites(sys,body);
   for(const q of area.items){
    assert.equal(q.provenance,'ORIGINAL');assert.ok(!contacts.has(q.address));contacts.add(q.address);
   }
   for(const d of [0,3600,55555,99000,86400*70,-86400*1100]){
    const t=EPOCH_2183+d,home=arrivalOrbit(sys,body,t),q=area.get('port');
    const start=formation(home,t,STATION);
    const outward=rendezvous(home,area,'home','port',t);
    const stop=formation(area.orbit,t+outward.durationS,q.hold);
    assert.deepEqual(outward.at(0),start);
    assert.deepEqual(outward.at(outward.durationS),stop);
    const a=orbitAt(area.orbit,t);
    eps(norm(a.r),area.orbit.radiusM);eps(norm(a.v),TAU*area.orbit.radiusM/area.periodS);
    const end=localOrbitPose(area,t+outward.durationS,stop.r,stop.v);
    eps(norm(end.relative),0);eps(norm(sub(end.pos,q.hold)),0);
    for(const route of [outward,rendezvous(home,area,'port','home',t+86400)]){
     for(let i=0;i<=42;i++){
      const p=route.at(i*route.durationS/42);
      assert.ok(norm(p.r)>body.radiusM+1500);
      assert.ok(Number.isFinite(norm(p.v)));
     }
     checked++;
    }
   }
  }
 }
 assert.ok(checked>=804);
});
test('GAL-05 · one paid approach, scan, latch and walk on the large Earth port survive an actual checkpoint',()=>{
 const t=trial(),before=t.s.main.fuel;
 const quote=t.t.quote('port');
 assert.ok(quote.ok);
 t.act('go','port');assert.equal(t.s.plan.next.contact,'port');t.advance(.45);t.restore();
 t.command('travel',{systemId:'OR-11'},'berth');
 t.advance(8);assert.equal(t.t.phase,'course');t.restore();
 eps(t.s.main.fuel,before-quote.fuel);
 for(const id of ['service','dock','manual','approach','gear','target'])t.command(id,undefined,'busy');
 t.arrive();eps(t.s.main.fuel,before-quote.fuel);
 t.act('attach',undefined,'identify');t.tap();t.arrive();
 t.tap();t.advance(.25);t.restore();assert.equal(t.t.phase,'attach');
 t.arrive();eps(t.t.status().meters.collarM,0);eps(t.t.status().meters.speedMps,0);
 t.tap();t.advance(1.5,{forward:1});
 assert.ok(t.t.visitor.z>4&&!t.sim.flightDeck.available);
 t.command('warp',100,'busy');t.command('camera',1,'busy');
 t.act('guide','registry');t.advance(.24,{side:1});assert.equal(t.t.visitor.guide,null);
 t.s.main.hp-=32;t.s.main.systems.hull=t.s.main.hp*100/t.sim.spec.hull;
 const kit=t.s.main.kits;const ammunition=t.s.main.rounds;
 t.use('fuel');eps(t.s.main.fuel,before);
 t.use('patch');eps(t.s.main.hp,t.sim.spec.hull);assert.equal(t.s.main.kits,kit);assert.equal(t.s.main.rounds,ammunition);
 t.use('registry');assert.ok(t.t.read().flag('registry'));t.use('exit');
 t.command('return');t.arrive();assert.equal(t.s.mode,'berth');
 assert.equal(t.sim.log.book.orbital.length,1);t.sim.dispose();
});
test('GAL-05 · emergency circuit, pressure bulkhead, sleeve, recovery and air tether in the same wreck',()=>{
 const t=trial({bodyId:'moon'});t.visit('wreck');
 const q=t.t.area.get('wreck'),mock={known:()=>false};
 assert.ok(!clearVisitor(q,mock,0,6.1));
 t.act('guide','recorder','isolate');t.advance(5.1,{forward:1,sprint:true});
 assert.ok(t.t.visitor.z<6.15);t.restore();
 t.use('breaker');t.act('guide','recorder','isolate');t.use('seal');
 t.s.main.kits--;const n=t.s.main.kits;
 t.use('recorder');assert.equal(t.s.main.kits,n+1);
 assert.ok(t.t.read().flag('recorder'));t.advance(161);
 assert.equal(t.t.phase,'docked');t.restore();
 assert.ok(t.sim.log.book.log.some(e=>e.contact?.action==='air'));t.tap();t.restore();
 t.act('guide','recorder');t.arrive();
 assert.equal(t.t.status().primary,'walkTo');assert.equal(t.t.status().visitor.next,'exit');
 t.tap();t.arrive();t.tap();
 t.command('return');t.arrive();assert.equal(t.s.mode,'berth');
 const journal=copy(t.sim.log.checkpoint());
 const u=trial({journal,bodyId:'moon'});u.visit('wreck');
 assert.equal(u.t.status().visitor.next,'exit');
 assert.equal(u.t.read().found,1);assert.equal(u.sim.log.book.orbital.length,1);
});
test('GAL-05 · relay, reduced manoeuvre consumption, moving measurement stations and abort/recovery',()=>{
 const t=trial();
 t.reach('relay');
 const before=t.t.quote('anomaly').fuel;
 while(t.t.status().channel!==t.t.status().desiredChannel)t.tap();
 t.arrive();t.tap();t.arrive();assert.ok(t.t.read().flag('tuned'));
 eps(t.t.quote('anomaly').fuel,before*.82,1e-8);
 t.reach('anomaly');t.tap();t.advance(1);t.restore();
 const prev=t.s.r;
 t.arrive();assert.equal(t.t.status().samples,1);assert.ok(norm(sub(t.s.r,prev))>1);
 t.reach('port');t.reach('anomaly');eps(t.t.status().meters.holdM,0);
 t.tap();t.arrive();t.tap();t.arrive();
 assert.equal(t.t.status().samples,3);assert.ok(t.s.thermal>0);
 t.act('work',undefined,'completed');
 t.act('go','port');t.advance(.8);t.command('return');t.restore();t.arrive();assert.equal(t.s.mode,'berth');
 t.visit('port');t.s.main.fuel=0;t.command('rescue');t.restore();assert.equal(t.s.mode,'berth');assert.equal(t.s.rescues,1);
});
test('GAL-05 · free handover and slow manual latch use the rotating frame, high-speed impact calls for rescue',()=>{
 const t=trial();t.reach('port');t.command('manual');t.advance(.05);t.act('resume','port');
 const q=t.t.area.get('port'),a=t.t.area;
 t.command('manual');
 const place=(point,velocity=V())=>{const f=formation(a.orbit,t.s.stamp,point,velocity);t.s.r=f.r;t.s.v=f.v;};
 place(q.collar,V(2));t.act('resume','port','align');
 place(q.collar);t.act('resume','port');assert.equal(t.t.phase,'docked');
 t.act('release');t.arrive();t.command('manual');
 const n=t.s.main.hp;place(V(-55,0,0),V(3));t.advance(.1);
 assert.ok(t.s.main.hp<n);assert.equal(t.s.mode,'assist');
 t.command('manual');place(V(-62,0,0),V(92));t.advance(.2);assert.equal(t.s.mode,'distress');
 t.command('rescue');t.arrive();assert.equal(t.s.mode,'berth');
});
test('GAL-05 · instrument shortcuts, on-foot input and French/English prompts follow the same state',()=>{
 const t=trial();t.visit('port');
 let menu=null;
 const controls=createSpaceControls({G:{},sim:t.sim,look:{yaw:0,pitch:0},opt:{lang:'fr'},
  menu:name=>{menu=name;},send:(id,arg)=>t.command(id,arg),recenter(){},aimed(){},toggleHud(){},changeCamera(){}});
 const key=(name,input={},pad=[])=>controls.mapInput(input,{hit:id=>id===name,down:()=>false,H:n=>pad.includes(n),P:()=>false});
 key('KeyU');assert.equal(menu,'traffic');
 assert.notEqual(defaultAction(t.sim,true)[1],defaultAction(t.sim,false)[1]);
 assert.notEqual(why('isolate',true),why('isolate',false));
 key(null,{usePressed:true});assert.equal(t.t.visitor.guide,'fuel');
 key('KeyX');assert.equal(t.t.visitor.guide,'exit');key(null,{},[12]);assert.equal(t.t.visitor.guide,null);
});
test('GAL-05 · forged queued contact, instant boarding, cloned work, misaligned craft and corrupted gallery never resume',()=>{
 const t=trial();
 const reject=fn=>{const c=t.snap();fn(c.state.traffic,c);assert.throws(()=>createSpaceFlight({},c));};
 t.act('go','wreck');reject((_,c)=>c.state.plan.next.contact='unknown');t.arrive();
 t.tap();t.arrive();t.tap();t.advance(.3);
 reject(g=>g.elapsed+=10);reject(g=>g.id='port');reject((_,c)=>c.state.r.x+=1);
 t.arrive();t.tap();reject(g=>g.walk.z=10**4);reject(g=>g.walk.air=-1);
 reject(g=>g.phase='docked');reject((_,c)=>c.journal.orbital[0][2]|=512);
 reject((_,c)=>c.journal.orbital.push(copy(c.journal.orbital[0])));
 reject(g=>g.walk.guide='bridge');
 const old=t.snap();old.state.mode='station';delete old.state.traffic;delete old.journal.orbital;
 const s=formation(old.state.carrier,old.state.stamp,STATION);old.state.r=s.r;old.state.v=s.v;
 assert.ok(createSpaceFlight({},old).traffic);
 assert.throws(()=>createSurveyLog({...old.journal,orbital:[['sol','earth',1,-1,1]]}));
});

test('GAL-05 · all named bodies and a generated sample receive stable sites at positive altitude',()=>{
 const atlas=createStellarAtlas(),addresses=new Set();
 const ids=[...atlas.named.map(q=>q.id),...Array.from({length:32},(_,i)=>addressOf([i-13,173,-9]))];
 let n=0,count=0;
 for(const id of ids){
  const sys=atlas.get(id);
  assert.throws(()=>makeOrbitalSites(sys,sys.star));
  for(const body of sys.bodies){
   const area=makeOrbitalSites(sys,body);
   assert.ok(area.orbit.radiusM>body.radiusM&&area.periodS>0&&Number.isFinite(area.periodS));
   for(const q of area.items){
    assert.ok(!addresses.has(q.address));addresses.add(q.address);
    assert.ok(q.fr&&q.en&&q.code);
   }
   n++;assert.equal(area.items.length,5);
  }
  if(++count===atlas.named.length)console.log('Named systems / bodies / addresses',count,n,addresses.size);
 }
 assert.equal(addresses.size,n*5);
});
test('GAL-05 · manual latch rejects bank and the ordinary station ring stops a crossing away from the axle',()=>{
 const t=trial({bodyId:'moon'});t.reach('port');t.command('manual');
 t.s.roll=.45;t.act('resume','port','align');t.s.roll=0;
 const a=t.t.area;
 // At +Z 46 m the rotating residential wheel has no overlap with the core.
 const p=formation(a.orbit,t.s.stamp,V(-12,0,46),V(3));
 t.s.r=p.r;t.s.v=p.v;const hp=t.s.main.hp;t.advance(.1);
 assert.ok(t.s.main.hp<hp);assert.equal(t.s.mode,'assist');t.restore();t.sim.dispose();
});
