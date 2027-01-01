import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MOTORS,UD4L,M577,MOTOR_BY_ID,BOARD_SYSTEMS,SYSTEM_BY_ID,FAMILIES,canTake} from '../src/spee/core/motor-pool.mjs';
import {HULLS,createShipyard,boardLoad} from '../src/spee/game/shipyard.mjs';
import {createCareer,saveCareer,loadCareer} from '../src/spee/game/career.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {strikeCraft,fieldPatch} from '../src/spee/game/patrol-motion.mjs';
import {CARRIER,distance,planar,at,toC,fromC} from '../src/spee/game/patrol-chart.mjs';
import {helmetFeed,helmetLink} from '../src/spee/rendering/camera-view.mjs';

const clone=q=>JSON.parse(JSON.stringify(q));
function control(opts={}){
 let p=createPatrol(opts),reloads=0;
 function cmd(action,arg){
  const r=p.command(action,arg);assert.ok(r.ok,[action,arg,r.reason,p.role(),p.activity,p.cargo?.state.phase].join(' '));
  if(action==='freight'||action==='passenger'){
   assert.ok(p.freight.busy); // acceptance reserves a seat or a rack, never a receipt
   for(let i=0;p.freight.busy&&i<900;i++)p.step(.1);
   assert.equal(p.freight.busy,false);
  }
 }
 function run(t,input={},reload=false){
  for(let i=0;i<Math.round(t*10);i++){
   p.step(.1,input);
   if(reload&&i%23===6){
    const cp=clone(p.checkpoint());p=createPatrol(opts,cp);reloads++;assert.deepEqual(clone(p.checkpoint()),cp);
   }
  }
 }
 return {get p(){return p;},get reloads(){return reloads;},cmd,run};
}
function deploy(k,reload=false){
 const {cmd,run}=k;
 cmd('cargo');cmd('board');run(26,{},reload);
 assert.equal(k.p.cargo.state.phase,'secured');assert.equal(k.p.role(),'driver');
 cmd('go');run(47,{},reload);
 assert.equal(k.p.zone()?.id,'haven');cmd('cargo');run(20,{},reload);
 assert.equal(k.p.cargo.state.phase,'deployed');
}
test('V188 vehicle and V69 ship manifests keep editions, roles, remote and studies distinct',()=>{
 assert.equal(MOTORS.filter(m=>m.source==='V188').length,282);
 assert.deepEqual(new Set(FAMILIES),new Set(['air','ground','space','maritime','submersible','rail','exosuit']));
 assert.equal(MOTORS.filter(q=>q.trial).length,22);
 assert.equal(Object.keys(MOTOR_BY_ID).length,MOTORS.length);
 assert.equal(HULLS.length,53);assert.equal(new Set(HULLS.map(q=>q.id)).size,HULLS.length);
 assert.equal(HULLS.find(q=>q.key==='auriga').kind,'ship');
 assert.equal(HULLS.filter(q=>q.top===0).length,3);
 assert.throws(()=>createPatrol({trial:true,id:'hull-avp-contact'}));
 assert.throws(()=>createPatrol({id:'hull-sulaco'}));
 assert.throws(()=>createPatrol({id:'__proto__'}));
 const rover=MOTORS[280];assert.equal(rover.remote,true);assert.equal(rover.seats.length,0);
 assert.ok(canTake(rover,-1,'remote-drive'));assert.ok(!canTake(rover,0,'fire'));
 assert.ok(canTake(M577,1,'fire'));assert.ok(!canTake(M577,2,'fire'));
 for(const q of MOTORS)assert.ok(q.size.every(x=>x>0)&&q.hull>0&&q.top>0&&q.stowage>0,q.name);
});
test('158 modules can be powered, bought just once and shed by reactor failure in installation order',()=>{
 let money=30,reactor=100;
 const yard=createShipyard(null,{pay:n=>{if(n>money)return false;money-=n;return true;},reactor:()=>reactor});
 assert.equal(BOARD_SYSTEMS.length,158);
 for(const q of BOARD_SYSTEMS){
  const trial=createShipyard(null,{trial:true});
  assert.ok(trial.fit(q.id).ok);assert.ok(trial.load.effects[q.effect]>0);
  assert.equal(trial.load.draw,q.power);
  assert.deepEqual(createShipyard(clone(trial.checkpoint()),{trial:true}).load,trial.load);
 }
 const first=BOARD_SYSTEMS[0];assert.ok(yard.fit(first.id).ok);assert.equal(money,30-first.cost);
 assert.ok(yard.fit(first.id).drop);assert.equal(yard.fit(first.id).cost,0);
 assert.ok(!yard.fit('module-158').ok);assert.equal(yard.rack.length,1);
 assert.ok(!yard.fit('constructor').ok);assert.ok(!yard.select('hull-sulaco'));
 assert.throws(()=>boardLoad([first.id,first.id]));assert.ok(!yard.crossover(true));
 money=5000;
 for(const q of [...BOARD_SYSTEMS].reverse())yard.fit(q.id);
 assert.ok(yard.load.sockets.every(socket=>socket.length<=2));
 const draw=yard.load.draw;reactor=0;
 assert.ok(yard.load.offline.length>0&&yard.load.live<draw);
 reactor=100;assert.equal(yard.load.live,draw);
 assert.ok(yard.rack.every(k=>SYSTEM_BY_ID[k]));
});
test('all vehicle and ship records move in their medium, reach the next stop and return under power',()=>{
 let longest=0;
 for(const card of [...MOTORS,...HULLS]){
  const k=control({id:card.id,trial:true,avp:true,seed:2179});
  const {p,cmd,run}=k,q=p.spec('main'),first=p.chart.pads[0],last=p.chart.pads[1];
  if(!p.s.seat){cmd('board');run(5);}
  assert.ok(p.pilot(),card.id);
  if(p.cargo)cmd('detach');
  const before=p.s.main.fuel;
  for(const [a,stop] of [['go',last],['return',first]]){
   cmd(a);cmd('speed',8);let t=0;
   while((p.s.path||p.s.checks||p.s.launch)&&t++<220)p.step(.125);
   const v=p.s.main;
   assert.ok(distance(v,stop)<.95,[card.id,a,stop.id,v.x,v.y,v.z,p.s.radio.at(-1)?.key].join(' '));
   assert.ok(!v.lost&&v.hp===(q===M577?300:q.hull),card.id);
   longest=Math.max(longest,t);
  }
  assert.ok(p.s.main.fuel<before,card.id);
  if(!q.remote){cmd('leave');run(5);}
  assert.ok(p.report().ok,card.id);
 }
 assert.ok(longest<220);
});
test('UD-4L ⇄ M577 ⇄ Marine in both directions, with reloads in the bay, flight, command, recovery and return',()=>{
 const k=control(),{cmd,run}=k;
 deploy(k,true);
 const initial=k.p.s.main.fuel;
 assert.equal(k.p.s.crew.length,4);assert.ok(k.p.s.crew.every(m=>m.mount.unit==='main'));
 cmd('leave');run(4,{},true);cmd('walkTo','apc');run(6,{},true);
 assert.equal(k.p.active(),'apc');assert.equal(k.p.role(),'driver');
 cmd('seat',2);run(3,{},true);cmd('order','sweep');run(10,{},true);
 assert.equal(k.p.role(),'commander');
 const op={mates:k.p.s.crew,site:k.p.chart.site};
 assert.equal(new Set(op.mates.map(m=>m.id)).size,4);
 for(const i of [0,1,2,3]){
  assert.ok(helmetFeed(op,i));assert.ok(helmetLink(op,i,k.p.s.apc).strength>.9);
 }
 cmd('order','rally');run(10,{},true);
 assert.ok(k.p.s.crew.every(m=>m.mount?.unit==='apc'));
 assert.equal(helmetFeed({mates:k.p.s.crew},0),null);
 assert.ok(!k.p.command('seat',7).ok);
 cmd('seat',0);run(3);const origin=structuredClone(k.p.s.apc);
 run(2.5,{forward:1},true);run(2,{brake:true},true);
 assert.ok(distance(origin,k.p.s.apc)>20);assert.ok(k.p.s.apc.fuel<origin.fuel);
 assert.ok(!k.p.command('cargo').ok);
 cmd('align');run(14,{},true);
 assert.ok(distance(k.p.s.apc,k.p.cargo.line)<.13);
 cmd('leave');run(4);cmd('walkTo','main');run(8);
 cmd('cargo');run(24,{},true);assert.ok(k.p.cargo.state.locked);
 cmd('return');run(47,{},true);assert.equal(k.p.activity,'hangar');
 assert.ok(k.p.s.main.fuel<initial);assert.equal(k.p.cargo.state.location,'hangar');
 cmd('cargo');run(26,{},true);cmd('leave');run(4);
 assert.ok(k.p.report().ok);assert.equal(k.p.cargo.state.phase,'parked');
 assert.ok(k.reloads>=80);
 const pose=at(CARRIER,2,1,12,.44);
 assert.ok(distance(pose,fromC(toC(pose)))<1e-9);
});

test('unsecured, blocked, occupied and unaligned ramps cannot be bypassed by the computer',()=>{
 const k=control(),{cmd,p,run}=k;
 cmd('board');run(3);
 assert.equal(p.command('go').reason,'secureFirst');
 p.attachSupports(()=>[true,true,false,true]);cmd('cargo');run(.8);
 assert.equal(p.cargo.state.blocked,'wheel_support');assert.equal(p.cargo.state.progress,0);
 p.attachSupports(null);cmd('cargo');run(6);assert.ok(p.cargo.state.progress>.15);
 cmd('cargo','halt');const cp=p.cargo.checkpoint();run(2);
 assert.deepEqual(p.cargo.checkpoint(),cp);
 cmd('cargo');run(20);assert.ok(p.cargo.state.locked);
 cmd('go');run(7);assert.equal(p.cargo.state.phase,'transit');
 assert.ok(!p.command('leave').ok);assert.ok(!p.command('cargo').ok);
 run(40);assert.equal(p.cargo.state.phase,'secured');cmd('cargo');run(22);
 cmd('leave');run(4);cmd('walkTo','apc');run(6);run(2,{forward:1,side:.42});run(4,{brake:true});
 cmd('leave');run(5);
 assert.equal(p.command('cargo').reason,'align');assert.equal(p.cargo.state.phase,'deployed');
});
test('unladen recovery, stranded APC and the same hull on a second sortie',()=>{
 const k=control(),{cmd,p,run}=k;deploy(k);
 const before=clone(p.s.apc);
 assert.equal(p.command('return').reason,'secureFirst');
 cmd('detach');cmd('return');run(47);
 assert.equal(p.cargo.state.phase,'deployed');assert.ok(p.atHome());assert.equal(distance(p.s.apc,before),0);
 cmd('destination','quarry');cmd('go');run(56);
 assert.equal(p.zone()?.id,'quarry');assert.equal(distance(p.s.apc,before),0);
 cmd('align');run(40);assert.ok(planar(p.s.apc,p.cargo.line)<.12);
 cmd('cargo');run(24);assert.equal(p.cargo.state.locked,true);
 assert.equal(p.s.apc.hp,before.hp);assert.ok(p.s.apc.fuel<before.fuel);
});
test('player takes over, switches back and lands with a local failure, reserve is finite',()=>{
 const k=control(),{cmd,run,p}=k;cmd('detach');cmd('board');run(3);cmd('helm','manual');cmd('launch');run(5);
 const v=p.s.main;
 assert.equal(v.airborne,true);cmd('gear');run(3,{forward:1,vertical:-.02});assert.ok(v.z>CARRIER.z+14);
 run(6,{forward:1,side:.12});assert.ok(Math.abs(v.roll)>.05&&v.flaps>.6);
 const fuel=v.fuel;
 strikeCraft(v,UD4L,'port',51);assert.ok(v.systems.port<100&&v.systems.starboard===100);
 assert.ok(!fieldPatch(v,UD4L));
 cmd('helm','assist');run(5,{brake:true});assert.ok(v.speed<2);
 cmd('go');run(62);
 assert.equal(p.zone()?.id,'haven');assert.ok(v.fuel<fuel);assert.equal(v.airborne,false);
 const damage=v.systems.port;cmd('patch');assert.ok(v.systems.port>damage);assert.equal(v.kits,UD4L.kits-1);
 cmd('service');assert.equal(v.fuel,UD4L.tank);assert.ok(!p.command('service').ok);
});
test('manual stop, freight, passenger rescue, scan, exercise and ammo records retain ownership',()=>{
 const k=control({id:M577.id}),{cmd,run,p}=k;
 cmd('board');run(4);cmd('freight');assert.equal(p.s.main.load,1);
 cmd('scan');assert.equal(p.s.surveyed.length,1);assert.ok(!p.command('scan').ok);
 cmd('exercise');cmd('seat',1);run(3);run(.8,{fire:true});assert.ok(p.s.shots>0&&p.s.hits>0);
 cmd('reload');run(3);assert.equal(p.s.main.belts,2);
 cmd('go');run(32);
 assert.equal(p.zone()?.id,'quarry');cmd('freight');assert.equal(p.s.delivered.length,1);assert.equal(p.s.main.load,0);
 cmd('passenger');assert.equal(p.s.evacuees[0].location,'main');
 const rider=p.s.evacuees[0],seat=rider.mount.index;
 assert.equal(rider.mount.unit,'main');assert.equal(p.command('seat',seat).reason,'taken');
 const cp=clone(p.checkpoint());
 const restored=createPatrol({id:M577.id},cp);
 assert.deepEqual(restored.s.evacuees[0],rider);
 cp.state.evacuees[0].mount.index=cp.state.crew[0].mount.index;
 assert.throws(()=>createPatrol({id:M577.id},cp));
 cmd('return');run(34);cmd('passenger');assert.equal(p.s.rescued.length,1);assert.equal(p.s.evacuees[0].location,'done');
 cmd('leave');run(4);assert.ok(p.report().ok);
});
test('invalid duplicate seats, manifests, worlds, ramps and supplies refuse restore',()=>{
 const k=control();deploy(k);
 const base=k.p.checkpoint();
 for(const alter of [
  b=>b.state.crew[1].mount=b.state.crew[0].mount,b=>b.state.crew[0].id=b.state.crew[1].id,b=>b.state.world='bogus',
  b=>b.state.main.fuel=-1,b=>b.state.apc.hp=1,b=>b.state.apc.x+=2,b=>b.state.shipments[0].location='hole',
  b=>b.state.shipments.push(b.state.shipments[0]),b=>b.cargo.phase='transit',b=>b.state.player.x=null
 ]){
  const cp=clone(base);alter(cp);assert.throws(()=>createPatrol({},cp));
 }
});
test('career resumes at the same second in mid-air with one authoritative cargo object',()=>{
 let c=createCareer(),cache={},store={getItem:k=>cache[k]??null,setItem:(k,v)=>cache[k]=v};
 const initial=c.state.wallet.req,chapter=c.nextTask();
 assert.ok(c.duty.fit('module-001').ok);assert.equal(c.state.wallet.req,initial-BOARD_SYSTEMS[0].cost);
 const flight=c.duty.launch(UD4L.id).patrol;assert.ok(flight.command('cargo').ok);flight.command('board');
 for(let i=0;i<110;i++)flight.step(.25);
 flight.command('go');for(let i=0;i<55;i++)flight.step(.25);
 assert.equal(c.apcCargo.state.phase,'transit');assert.equal(c.save().patrolLog.patrol.cargo,undefined);saveCareer(store,'1',c);
 const r=loadCareer(store,'1');assert.ok(r.duty.active);assert.ok(!r.duty.launch(UD4L.id).ok);
 assert.ok(!r.duty.fit('module-002').ok);assert.ok(!r.travel('OR-41').ok);
 const same=r.duty.resume();assert.deepEqual(clone(same.checkpoint()),clone(flight.checkpoint()));
 for(let i=0;i<150;i++)same.step(.25);
 assert.equal(r.apcCargo.state.location,'surface');assert.ok(same.command('scan').ok);
 assert.ok(!r.duty.finish().ok);
 same.command('return');for(let i=0;i<210;i++)same.step(.25);
 same.command('leave');for(let i=0;i<16;i++)same.step(.25);
 const out=r.duty.finish();assert.ok(out.ok&&out.req>0&&out.xp>0);assert.equal(r.nextTask(),chapter);
 const wallet=r.state.wallet.req;assert.ok(!r.duty.finish().ok);assert.equal(r.state.wallet.req,wallet);
 const old=clone(c.save());delete old.patrolLog;delete old.apcCargo;
 assert.ok(!createCareer({},old).duty.active);
});

test('a guest in the last jump seat blocks recall until a place is available',()=>{
 const q=MOTORS.find(q=>q.seats.length===5&&q.family==='ground');
 const {p,cmd,run}=control({id:q.id});
 cmd('board');run(5);cmd('go');run(62);
 assert.equal(p.zone()?.id,'quarry');assert.equal(p.command('passenger').reason,'capacity');
 cmd('order','cover');run(3);
 cmd('passenger');assert.equal(p.command('order','rally').reason,'capacity');
 assert.equal(p.s.crew.filter(m=>m.aboard).length,0);
 cmd('door');run(1);cmd('return');run(70);cmd('passenger');
 cmd('order','rally');run(70);
 assert.ok(p.s.crew.every(m=>m.aboard));
 assert.equal(new Set(p.s.crew.map(m=>m.mount.index)).size,4);
});

test('rescue at each point of the surface cycle never strands a locked APC in the next hangar',()=>{
 for(const seconds of [0,2,10,20]){
  const c=createCareer(),p=c.duty.launch(UD4L.id).patrol;
  const run=t=>{for(let i=0;i<t*10;i++)p.step(.1);};
  p.command('cargo');p.command('board');run(26);p.command('go');run(46);
  if(seconds){p.command('cargo');run(seconds);}
  assert.equal(p.cargo.state.location,'surface');
  const hp=p.s.apc.hp,loose=p.cargo.ready;
  assert.ok(c.duty.finish(true).ok);
  const fresh=createCareer({},clone(c.save()));
  assert.equal(fresh.apcCargo.state.vehicle.hp,hp);
  assert.equal(fresh.apcCargo.state.location,loose?'surface':'hangar');
  if(loose)assert.ok(fresh.duty.tow().ok);
  const next=fresh.duty.launch(UD4L.id).patrol;
  assert.equal(next.cargo.state.phase,'parked');
  assert.equal(next.command('cargo').ok,true);
 }
});
