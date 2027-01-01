import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M577,UD4L,MOTORS} from '../src/spee/core/motor-pool.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {flightPermit} from '../src/spee/game/duty-navigation.mjs';
import {createDropshipCargo} from '../src/spee/game/dropship-cargo.mjs';

const clone=q=>JSON.parse(JSON.stringify(q));
const restore=c=>createCareer({},clone(c.save()));
const run=(p,seconds,input)=>{for(let k=0;k<Math.round(20*seconds);++k)p.step(.05,input);};
const go=(sim,id,arg)=>{const a=sim.command(id,arg);assert.ok(a.ok,id+' '+(a.reason??''));return a;};
const end=(sim,ticks=1500)=>{while(ticks-->0&&sim.s.plan)sim.step(.1);};
function bridge(c,{id=UD4L.id,detached=false}={}){
 const x=c.duty.launch(id);
 assert.ok(x.ok,x.reason);const p=x.patrol;
 if(detached||!p.cargo.state.locked)go(p,detached?'detach':'cargo');
 go(p,'board');run(p,29);
 assert.equal(p.role(),'driver');
 const q=flightPermit(p);assert.ok(q.ok,q.reason);assert.equal(q.hasAPC,!detached);return p;
}
function board(c){
 const b=c.duty.navigation.depart();
 assert.ok(b.ok,b.reason);assert.equal(c.duty.navigation.flight,b.flight);
 return b.flight;
}
function leave(c){
 const q=c.duty.navigation.recover();assert.ok(q.ok,q.reason);
 const p=q.patrol;
 assert.equal(c.duty.resume(),p);assert.equal(p.s.surveying,undefined);
 assert.ok(!c.duty.navigation.recover().ok);
 go(p,'leave');run(p,5);
 const r=c.duty.finish();assert.ok(r.ok,r.reason);
 return r;
}
test('real scale · the flight requires the pilot, an idle bay and a sealed or deliberately empty lift',()=>{
 const c=createCareer(),nav=c.duty.navigation,p=c.duty.launch(UD4L.id).patrol;
 assert.equal(flightPermit(p).reason,'pilot');go(p,'board');run(p,6);
 assert.equal(flightPermit(p).reason,'secureFirst');
 go(p,'cargo');run(p,2);assert.equal(nav.depart().reason,'secureFirst');run(p,22);
 const o=board(c);
 assert.equal(o.s.localOnly,true);assert.equal(o.s.systemId,c.state.location);
 assert.equal(o.s.crew.length,p.s.crew.length);
 assert.equal(o.command('travel',{systemId:'sol'}).reason,'local');
 assert.equal(o.command('travel',{systemId:'OR-12'}).reason,'local');
 const t=p.s.time;
 p.step(.1,{fire:true});assert.equal(p.s.time,t);
 assert.ok(!nav.depart().ok&&!c.duty.finish(true).ok&&!c.duty.launch(UD4L.id).ok&&!p.command('go').ok);
 assert.ok(!c.travel('OR-12').ok&&!c.goSol().ok);
 assert.equal(c.save().patrolLog.patrol.cargo,undefined);
 go(o,'approach');assert.equal(nav.recover().reason,'home');
 const s=clone(c.save());
 delete s.patrolLog.navigation;
 assert.throws(()=>createCareer({},s),/suspended/);
});
test('real scale · the same Marine, rifle, armour and M577 survive every custody change',()=>{
 let c=createCareer(),p=bridge(c),o=board(c);
 const weapon=p.field.arsenal.active,ammo=p.field.arsenal.state.loaded[weapon],fuel=p.s.main.fuel,names=p.s.crew.map(m=>m.id);
 const again=()=>{
  const src=clone(o.checkpoint());c=restore(c);
  const a=c.duty.navigation.restore();
  assert.deepEqual(clone(a.checkpoint()),src);
  assert.equal(c.duty.navigation.restore(),a);o=a;
 };
 go(o,'approach');end(o,7);again();end(o,181);again();end(o);again();
 assert.equal(o.site.state.role,'ship');
 const hp=o.site.field.player.health;
 go(o,'leave');run(o,.05,{fire:true});run(o,.5);assert.equal(o.site.field.player.shots,1);
 again();assert.equal(o.site.field.arsenal.state.loaded[weapon],ammo-1);
 go(o,'use');run(o,.05);assert.equal(o.site.state.role,'ship');
 go(o,'deploy');run(o,2);again();run(o,26);assert.equal(o.site.cargo.state.phase,'deployed');
 assert.equal(o.command('return').reason,'returnApc');
 o.site.state.apc.fuel-=4;
 const liters=o.site.state.apc.fuel;
 go(o,'load');run(o,24);
 assert.equal(o.site.cargo.state.phase,'secured');go(o,'return');end(o,118);again();end(o);again();
 assert.equal(o.s.mode,'berth');
 const r=c.duty.navigation.recover();assert.ok(r.ok,r.reason);
 c=restore(c);p=c.duty.resume();
 assert.deepEqual(p.s.crew.map(m=>m.id),names);
 assert.equal(p.s.apc.fuel,liters);assert.equal(p.field.player.health,hp);
 assert.equal(p.field.arsenal.state.loaded[weapon],ammo-1);
 assert.ok(p.s.main.fuel<fuel);assert.equal(p.s.sortie.shots,1);
 assert.equal(c.apcCargo.state.phase,'secured');
 const balance=p.s.main.fuel;
 go(p,'leave');run(p,5);const post=c.duty.finish();
 assert.ok(post.ok);assert.equal(post.report.field.shots,1);
 c=restore(c);
 assert.equal(c.state.stats.shots,1);
 assert.equal(c.arsenal.state.loaded[weapon],ammo-1);
 assert.equal(c.duty.offer(UD4L.id).unit.fuel,balance);
 assert.equal(c.duty.navigation.journal.sites.length,1);
 p=bridge(c);o=board(c);assert.equal(o.history().length,1);assert.equal(o.s.apc.fuel,liters);
 assert.equal(o.s.kit.arsenal.loaded[weapon],ammo-1);
 leave(c);assert.equal(c.state.stats.shots,1);
});
test('real scale · empty bay remains empty on every world',()=>{
 let c=createCareer();bridge(c,{detached:true});
 let o=board(c);go(o,'approach');end(o);
 assert.equal(o.site.cargo,null);assert.ok(!o.command('deploy').ok);go(o,'return');end(o);
 c=restore(c);o=c.duty.navigation.restore();
 assert.ok(o.canReturn);leave(c);
 assert.equal(c.apcCargo.state.phase,'parked');
});
test('real scale · the local carrier has to come home before the pilot can walk out',()=>{
 let c=createCareer();bridge(c);
 let o=board(c);const id=o.system.bodies.at(-1).id;
 go(o,'travel',{bodyId:id});end(o,66);c=restore(c);o=c.duty.navigation.restore();end(o);
 assert.equal(o.body.id,id);assert.ok(!o.canReturn);assert.equal(c.duty.navigation.recover().reason,'home');
 go(o,'returnHome');end(o);
 assert.ok(o.canReturn);assert.equal(o.s.systemId,'OR-11');assert.equal(o.s.bodyId,'OR-11');
 const days=o.s.time/86400;
 leave(c);assert.ok(c.state.day>=Math.floor(1+days));
});
test('real scale · Sol duty honours the existing convoy constraints and does not change the Ophir station',()=>{
 const c=createCareer(),origin=c.state.location;assert.ok(!c.goSol().ok);
 while(c.nextTask())assert.ok(c.hubTask(c.nextTask()).ok);
 assert.ok(c.goSol().ok);assert.equal(c.state.location,origin);
 bridge(c);const x=board(c);assert.equal(x.body.id,'earth');
 go(x,'travel',{bodyId:'moon'});end(x);
 assert.equal(x.body.id,'moon');assert.ok(!c.leaveSol().ok);go(x,'returnHome');end(x);leave(c);
 assert.equal(c.state.location,origin);assert.ok(c.leaveSol().ok);
});
test('real scale · all eight Cheyenne trims and the archive training cockpit can return to the simulator',()=>{
 for(const id of [...MOTORS.filter(m=>m.base===9).map(m=>m.id),'hull-ud4l']){
  const c=createCareer({},null,{exercise:true});
  bridge(c,{id});const o=board(c);
  assert.equal(o.s.crew.length,4);assert.ok(!o.s.localOnly);
  go(o,'travel',{systemId:'sol'});end(o);assert.equal(o.body.id,'earth');
  go(o,'returnHome');end(o);assert.ok(o.canReturn);leave(c);
 }
});
test('real scale · recovery cannot fabricate a second vehicle, a wreck needs a paid workshop',()=>{
 const k=createDropshipCargo();
 assert.ok(!k.takeBack({lostAPC:true}).ok);
 const c=createCareer();bridge(c);const o=board(c);
 go(o,'approach');end(o);go(o,'deploy');run(o,25);
 const apc=o.site.state.apc;
 apc.hp=0;apc.lost=true;apc.systems.hull=0;run(o,.2);
 assert.equal(o.command('abandon').reason,'confirmAbandon');go(o,'abandon');
 go(o,'return');end(o);
 assert.ok(o.s.lostAPC&&!o.s.hasAPC);
 const r=leave(c);assert.equal(r.report.apcCondition.hp,0);
 assert.equal(c.apcCargo.state.vehicle.hp,0);
 assert.ok(!c.apcCargo.command('load').ok);
 assert.ok(c.state.day>=3);
 assert.ok(c.duty.service(M577.id).ok);
 assert.equal(c.apcCargo.state.vehicle.hp,300);assert.ok(c.apcCargo.command('load').ok);
});

test('real scale · every rifle channel and both sets of lamps return to their owner',()=>{
 let c=createCareer(),p=bridge(c);
 assert.ok(p.s.commandPost.channels.length);
 const clips=p.s.commandPost.channels;
 for(let i=0;i<clips.length;i++)Object.assign(clips[i],{rounds:10+i,reserve:70+i,reloading:0});
 p.s.main.lights=false;p.s.apc.lights=false;
 let o=board(c);
 assert.equal(o.s.main.lights,false);
 for(let i=0;i<clips.length;i++){
  const m=o.s.crew.find(m=>m.id===clips[i].id);
  assert.deepEqual(m.rifle,{rounds:10+i,reserve:70+i,reloading:0});
 }
 go(o,'lights');go(o,'approach');end(o);
 assert.equal(o.site.state.main.lights,true);assert.equal(o.site.state.apc.lights,false);
 o.site.state.apc.lights=true;
 for(let i=0;i<clips.length;i++){
  const m=o.site.state.crew.find(m=>m.id===clips[i].id);assert.equal(m.rifle.rounds,10+i);
  m.rifle.rounds-=2;
 }
 c=restore(c);o=c.duty.navigation.restore();
 go(o,'return');end(o);
 const r=c.duty.navigation.recover();assert.ok(r.ok);
 const a=r.patrol.s;assert.equal(a.main.lights,true);assert.equal(a.apc.lights,true);
 for(let i=0;i<clips.length;i++){
  const t=a.commandPost.channels.find(k=>k.id===clips[i].id);
  assert.equal(t.rounds,8+i);assert.equal(t.reserve,70+i);
 }
});

test('real scale · personal instruments remain issued across the patrol, two landings and return to deck',()=>{
 let c=createCareer(),p=bridge(c);
 const packed=[{id:'pups',charge:38.2,uses:3,phase:'ready'},{id:'jammer',charge:76.5,uses:1,phase:'ready'}];
 const f=p.field.instrumentRig;
 for(const device of packed)Object.assign(f.items.find(i=>i.id===device.id),device);
 const sensor=f.items[0];
 Object.assign(sensor,{point:{x:1,y:0,z:0},phase:'active'});
 assert.equal(flightPermit(p).reason,'pickup');
 Object.assign(sensor,{point:null,phase:'ready'});
 let o=board(c);
 assert.deepEqual(o.summary().instruments,packed);
 for(let n=0;n<2;n++){
  go(o,'approach');end(o);
  assert.deepEqual(o.site.field.instrumentRig.checkpoint(),packed);
  assert.equal(o.s.kit.instruments,null);
  if(!n){
   go(o,'leave');run(o,.42);const rig=o.site.field.instrumentRig;
   rig.command('detector',false);
   assert.ok(rig.items[0].point);
   run(o,2);go(o,'use');run(o,.1);
   assert.equal(o.site.state.role,'ship');
   assert.equal(o.command('return').reason,'returnDevice');
   go(o,'leave');run(o,.3);rig.command('detector',false);
   assert.ok(rig.items[0].charge<100&&!rig.items[0].point);
   packed.unshift(rig.checkpoint()[0]);go(o,'use');run(o,.1);
   // PUPS alone uses the existing 2 %/s berth charger for two 0.1 s stops.
   const cell=rig.items.find(i=>i.id==='pups');
   assert.ok(Math.abs(cell.charge-(packed[1].charge+.4))<1e-8);
   packed[1].charge=cell.charge;
  }
  go(o,'return');end(o);
  assert.equal(o.s.mode,'berth');
  c=restore(c);o=c.duty.navigation.restore();
  assert.deepEqual(o.summary().instruments,packed);
 }
 const result=c.duty.navigation.recover();assert.ok(result.ok);
 c=restore(c);p=c.duty.resume();
 assert.deepEqual(p.field.instrumentRig.checkpoint(),packed);
});
test('real scale · malformed, duplicated or still deployed gear cannot enter a sealed case',async()=>{
 const {packedInstruments}=await import('../src/spee/game/instruments.mjs');
 const item={id:'detector',charge:23,uses:3,phase:'ready'};
 for(const data of [[item,item],[{...item,id:'__proto__'}],[{...item,charge:101}],[{...item,point:{x:0,y:0,z:0}}],[{...item,phase:'active'}]]){
  assert.throws(()=>packedInstruments(data),/nstrument/);
 }
 assert.deepEqual(packedInstruments([item]),[item]);
});
