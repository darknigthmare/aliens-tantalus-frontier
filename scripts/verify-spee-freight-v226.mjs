import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M577,UD4L,MOTORS} from '../src/spee/core/motor-pool.mjs';
import {HULLS} from '../src/spee/game/shipyard.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {createCareer,saveCareer,loadCareer} from '../src/spee/game/career.mjs';
import {at,distance,CARRIER} from '../src/spee/game/patrol-chart.mjs';
import {cargoLocalPose} from '../src/spee/game/dropship-cargo.mjs';

const clone=obj=>JSON.parse(JSON.stringify(obj));
function route(options={id:M577.id}){
 let p=createPatrol(options);
 const save=()=>clone(p.checkpoint());
 const command=(name,arg)=>{
  const result=p.command(name,arg);
  assert.ok(result.ok,[name,JSON.stringify(arg),p.s.time,p.role(),p.activity,result.reason].join(' '));
 };
 const run=(seconds,input={})=>{for(let i=0;i<Math.round(seconds*20);i++)p.step(.05,input);};
 const reload=()=>{const cp=save();p=createPatrol(options,cp);assert.deepEqual(save(),cp);};
 const item=id=>p.freight.byId(id);
 function wait(recover=false){
  const job=p.s.freight.task;assert.ok(job);
  const phases=new Set(),id=job.id,seen=new Set();
  for(let n=0;p.freight.busy&&n<1800;n++){
   const now=p.freight.frame;
   phases.add(now.phase);
   const v=p.freight.locate(item(id)),m=p.freight.actor;
   const prior=m&&{...m};run(.05);
   const after=p.freight.locate(item(id));
   assert.ok(distance(v,after)<.21,[id,now.phase,v.x,v.y,v.z,after.x,after.y,after.z].join(' '));
   if(prior&&p.freight.actor&&p.freight.frame.phase===now.phase)assert.ok(distance(prior,p.freight.actor)<.23,id+' moves continuously');
   if(recover&&!seen.has(now.phase)&&p.freight.busy){reload();seen.add(now.phase);}
  }
  assert.ok(!p.freight.busy,JSON.stringify(p.s.freight.task));return phases;
 }
 return {get p(){return p;},get s(){return p.s;},get f(){return p.freight;},save,command,run,reload,item,wait,
  control:(action,id,unit,marine)=>command('handling',{action,id,unit,marine}),
  haul(action,arg,recover=false){command(action,arg);return wait(recover);},
  board(){command('board');run(5);assert.equal(p.role(),'driver');}
 };
}

test('a Marine walks from their own seat, carries the outgoing box through the hatch, secures it and returns',()=>{
 const d=route(),id='pack-haven';d.board();
 const original=d.s.crew.map(m=>m.mount.index);
 d.command('freight');assert.equal(d.item(id).location,'haven');assert.equal(d.s.main.load,0);
 assert.equal(d.s.crew.filter(m=>m.aboard).length,3);assert.equal(d.f.actor.id,'lindholm');
 for(const action of ['go','board','leave','order','freight','passenger','door','return'])assert.equal(d.p.command(action).reason,'busy');
 const phases=d.wait(true);
 for(const key of ['open','exit','approach','lift','carry','rack','return','secure','close'])assert.ok(phases.has(key),key);
 assert.deepEqual(d.s.crew.map(m=>m.mount.index),original);
 assert.equal(d.item(id).secured,true);assert.equal(d.s.main.door,0);assert.equal(d.s.main.load,1);
 const local=()=>cargoLocalPose(d.f.locate(d.item(id)),d.s.main);
 const frame=local();d.run(1.7,{forward:1,side:.43});
 assert.ok(Math.abs(d.s.main.yaw)>.05);assert.ok(distance(local(),frame)<1e-8);
 assert.equal(d.p.command('freight').reason,'dock');d.reload();
});

test('manual stop, route reversal and a reloaded receipt cannot post or consume two copies',()=>{
 const d=route(),id='pack-haven';d.board();d.haul('freight');d.command('go');d.run(35);
 assert.equal(d.p.zone().id,'quarry');d.command('freight');d.run(6.6);
 const start=d.s.freight.task.elapsed,where=d.f.locate(d.item(id));
 d.control('pause');d.run(2);d.reload();
 assert.deepEqual(d.f.locate(d.item(id)),where);assert.equal(d.s.freight.task.elapsed,start);
 d.control('resume');d.run(.5);d.control('undo');d.wait(true);
 assert.equal(d.item(id).location,'main');assert.equal(d.item(id).secured,true);assert.deepEqual(d.s.delivered,[]);
 assert.equal(d.s.main.door,0);d.haul('freight',undefined,true);
 assert.deepEqual(d.s.delivered,[id]);assert.equal(d.item(id).location,'done');
 assert.ok(distance(d.f.locate(d.item(id)),d.f.deliverAt(d.item(id)))<1e-5);
 assert.equal(d.p.command('handling',{id,action:'exchange'}).reason,'noFreight');
 d.reload();assert.deepEqual(d.s.delivered,[id]);assert.equal(d.s.main.load,0);
});

test('the first-person carry occupies the weapon hands, reaches a hatch and never drives through a dropped case',()=>{
 const d=route(),id='pack-haven';
 const arm=d.p.field.arsenal;
 const ammo=arm.state.loaded[arm.active];
 assert.equal(d.p.command('handling',{action:'pickup',id}).reason,'outOfReach');
 Object.assign(d.s.player,at(d.f.locate(d.item(id)),0,0,-1.15));
 assert.equal(d.f.prompt().action,'pickup');d.haul('use',undefined,true);
 assert.equal(d.item(id).location,'hands');assert.equal(d.p.field.player.carry,'freight');
 const start={...d.s.player};d.run(.6,{forward:1,fire:true,grenade:true,sprint:true,dropWeapon:true});
 assert.equal(d.p.field.arsenal.state.loaded[d.p.field.arsenal.active],ammo);
 assert.ok(distance(d.s.player,start)>0&&distance(d.s.player,start)<2.1);
 assert.equal(d.p.command('board').reason,'handsBusy');d.reload();
 d.haul('use',undefined,true);assert.equal(d.item(id).location,'ground');
 assert.ok(!d.p.field.player.carry);d.haul('use');
 Object.assign(d.s.player,d.f.access('main'));
 assert.equal(d.f.prompt().action,'stow');d.haul('use',undefined,true);
 assert.equal(d.s.main.load,1);
 d.haul('handling',{action:'handout',id},true);
 assert.equal(d.p.command('handling',{id,action:'drop'}).reason,'blocked');
 Object.assign(d.s.player,at(d.s.main,0,-.014925,4.7));
 d.haul('handling',{action:'drop',id});assert.equal(d.item(id).location,'ground');
 const ground={...d.item(id).ground};
 Object.assign(d.s.player,d.f.access('main'));d.board();d.run(3.2,{forward:1});
 assert.ok(d.s.main.z<2.1);assert.deepEqual(d.item(id).ground,ground);
});

test('a jammed external bearer waits without moving or copying the box, losing sensors at a seat does not break intercom',()=>{
 const d=route();d.board();
 d.control('exchange','pack-haven','main','mensah');
 for(let i=0;i<260&&d.f.frame.phase!=='lift';i++)d.run(.05);
 assert.equal(d.f.actor.id,'mensah');assert.equal(d.f.frame.phase,'lift');
 d.s.main.systems.sensors=0;d.run(.25);
 const elapsed=d.s.freight.task.elapsed;
 assert.equal(d.s.freight.task.blocked,'haulSignal');
 d.run(2);d.reload();assert.equal(d.s.freight.task.elapsed,elapsed);
 assert.equal(d.item('pack-haven').location,'haven');d.s.main.systems.sensors=100;
 d.wait();assert.equal(d.item('pack-haven').location,'main');
 assert.ok(d.s.crew.every(m=>m.aboard));
});

test('a released anchor locks ground controls and the automatic route until someone closes it again',()=>{
 const d=route(),id='pack-haven';d.board();d.haul('freight');
 d.haul('handling',{id,action:'unlatch'},true);
 const loc={...d.s.main};d.run(2,{forward:1,boost:true});
 assert.equal(distance(loc,d.s.main),0);assert.equal(d.item(id).secured,false);
 assert.equal(d.p.command('go').reason,'looseFreight');
 d.haul('handling',{id,action:'latch'},true);
 d.run(1.8,{forward:1});assert.ok(distance(loc,d.s.main)>1);
 const lighter=route();lighter.board();lighter.run(1.8,{forward:1});
 assert.ok(lighter.s.main.speed>d.s.main.speed);
});

test('civilian walk, indivisible seat reservation, visible handover and the return on Deck C survive reloads',()=>{
 const d=route({id:UD4L.id}),id='resident-quarry';
 d.command('cargo');d.board();d.run(31);d.command('destination','quarry');d.command('go');d.run(14);
 assert.equal(d.s.main.airborne,true);
 for(const k of ['passenger','freight'])assert.equal(d.p.command(k).reason,'dock');
 assert.equal(d.p.command('handling',{id,action:'exchange'}).reason,'dock');
 d.run(51);d.command('cargo');d.run(31);d.command('passenger');d.run(2.3);
 assert.equal(d.item(id).location,'quarry');assert.equal(d.s.rescued.length,0);
 const phases=d.wait(true);assert.ok(phases.has('walk')&&phases.has('board')&&phases.has('secure'));
 const seat=d.item(id).mount.index;assert.equal(d.p.command('seat',seat).reason,'taken');
 d.control('transfer',id,'apc');d.run(3.6);assert.equal(d.item(id).mount.unit,'main');
 d.wait(true);assert.equal(d.item(id).mount.unit,'apc');
 d.command('cargo');d.run(31);assert.equal(d.p.cargo.state.phase,'secured');
 assert.ok(d.s.main.load>0&&d.s.apc.load>0);d.command('return');d.run(18);
 assert.ok(d.s.main.airborne);assert.equal(d.f.enabled('apc'),false);
 d.reload();d.run(58);
 assert.ok(d.p.atHome());d.command('cargo');d.run(32);assert.ok(d.f.parked());
 d.haul('passenger',undefined,true);
 assert.deepEqual(d.s.rescued,[id]);assert.equal(d.s.apc.load,0);assert.equal(d.s.main.load,0);
 assert.ok(distance(d.f.locate(d.item(id)),CARRIER)<18);
});

test('the two independent racks exchange with the M577 and keep their original slots on an interrupted transfer',()=>{
 const d=route({id:UD4L.id}),id='pack-haven';
 d.command('cargo');d.board();d.run(31);d.command('go');d.run(64);d.command('cargo');d.run(31);
 assert.ok(d.p.cargo.ready);d.haul('freight');d.control('transfer',id,'apc');d.run(8.7);
 d.reload();assert.equal(d.item(id).location,'main');assert.equal(d.s.apc.load,0);
 d.control('undo');d.wait(true);assert.equal(d.item(id).location,'main');assert.equal(d.item(id).slot,0);
 d.haul('handling',{action:'transfer',unit:'apc',id},true);
 assert.equal(d.s.main.load,0);assert.equal(d.s.apc.load,1);
 d.command('leave');d.run(4);d.command('walkTo','apc');d.run(8);
 assert.equal(d.p.active(),'apc');d.control('unlatch',id);d.wait();
 d.command('leave');d.run(4);
 assert.equal(d.p.command('cargo').reason,'looseFreight');
 d.control('latch',id);d.wait();
 d.command('walkTo','main');d.run(8);d.command('cargo');d.run(30);
 assert.equal(d.p.cargo.state.phase,'secured');assert.ok(d.s.main.load>0);
 d.command('return');d.run(17);d.reload();
 assert.equal(d.item(id).location,'apc');
 assert.equal(d.p.cargo.state.phase,'transit');assert.equal(d.s.shipments.filter(p=>p.id===id).length,1);
});
test('a guest in a wreck can walk to the remaining ship before the empty ascent',()=>{
 const d=route({id:UD4L.id}),id='resident-quarry';
 d.command('cargo');d.board();d.run(31);d.command('destination','quarry');d.command('go');d.run(60);d.command('cargo');d.run(31);
 d.haul('passenger');d.haul('handling',{id,unit:'apc',action:'transfer'});
 d.s.apc.hp=0;d.s.apc.lost=true;d.run(.2);d.command('detach');
 assert.equal(d.p.command('return').reason,'crew');
 d.command('leave');d.run(4);
 Object.assign(d.s.player,d.f.access('apc'));d.haul('handling',{id,action:'transfer',unit:'main'},true);
 assert.equal(d.item(id).location,'main');d.reload();
 d.command('walkTo','main');d.run(9);d.command('return');d.run(65);
 assert.ok(d.p.atHome());assert.equal(d.p.cargo.state.phase,'deployed');
 d.haul('passenger',undefined,true);assert.equal(d.s.rescued.length,1);
});
test('old checkpoints receive measured anchors, corrupted routes and duplicate seats or receipts do not load',()=>{
 const d=route();d.board();d.haul('freight');
 const legacy=d.save();delete legacy.state.freight;
 delete legacy.state.shipments[0].slot;delete legacy.state.shipments[0].secured;
 const migrated=createPatrol({},legacy);
 assert.equal(migrated.s.shipments[0].slot,0);assert.equal(migrated.s.shipments[0].secured,true);
 d.command('go');d.run(38);d.command('passenger');d.run(1.38);
 const cp=d.save();
 for(const edit of [
  s=>s.freight.task.id='unknown',s=>s.freight.task.to.slot=s.crew[0].mount.index,
  s=>s.freight.task.elapsed=-1,s=>s.freight.task.duration=0,s=>s.freight.task.to.location='done',
  s=>s.freight.task.hosts=['unknown'],s=>s.freight.task.to.slot=0,s=>s.freight.task.direction=0,
  s=>s.shipments[0].slot=123,s=>s.shipments[0].secured='yes',s=>s.shipments[0].to='observatory',
  s=>s.shipments[1].location='hands',s=>s.shipments.splice(2,1),s=>s.shipments[2].id='other',
  s=>s.delivered.push('pack-haven'),s=>s.rescued.push('resident-quarry'),
  s=>Object.assign(s.evacuees[0],{location:'ground',ground:{x:0,y:8,z:0,yaw:0}})
 ]){
  const damaged=clone(cp);edit(damaged.state);
  assert.throws(()=>createPatrol({},damaged),String(edit));assert.deepEqual(d.save(),cp);
 }
});
test('a foot-deposited crate blocks ramp motion until the Marine picks it up and moves it away',()=>{
 const d=route({id:UD4L.id}),id='pack-home';
 Object.assign(d.s.player,at(d.f.locate(d.item(id)),0,0,-1.15));d.haul('use');
 Object.assign(d.s.player,at(CARRIER,0,0,10));
 d.haul('handling',{id,action:'drop'});d.reload();
 Object.assign(d.s.player,d.f.access('main'));
 const result=d.p.command('cargo');
 if(result.ok)d.run(25);
 assert.equal(d.p.cargo.state.locked,false);assert.equal(d.s.radio.at(-1).key,'obstacle');
 Object.assign(d.s.player,at(d.f.locate(d.item(id)),0,0,-1.15));
 d.haul('handling',{id,action:'pickup'});Object.assign(d.s.player,d.f.access('main'));
 d.haul('handling',{id,action:'stow',unit:'main'});d.command('cargo');d.run(34);
 assert.equal(d.p.cargo.state.locked,true);
});

test('one campaign pays the same bill only once across saved travel, assisted recovery and another duty',()=>{
 let c=createCareer(),cache={},store={getItem:k=>cache[k]??null,setItem:(k,v)=>cache[k]=v};
 let p=c.duty.launch(UD4L.id).patrol;
 const take=(action,n,arg)=>{
  const result=p.command(action,arg);assert.ok(result.ok,[action,result.reason,p.activity].join(' '));
  for(let i=0;i<n*10;i++)p.step(.1);
 };
 const reload=()=>{saveCareer(store,'1',c);c=loadCareer(store,'1');p=c.duty.resume();};
 const launch=()=>{reload();assert.ok(!p);p=c.duty.launch(UD4L.id).patrol;};
 take('board',5);take('freight',7);
 const point=p.freight.frame.item;reload();assert.deepEqual(p.freight.frame.item,point);
 for(let i=0;i<270;i++)p.step(.1);
 assert.equal(p.s.shipments[0].location,'main');
 assert.equal(c.duty.finish(true).req,0);launch();
 assert.equal(p.s.shipments[0].location,'main');
 assert.equal(c.save().patrolLog.freight,undefined);
 take('board',5);take('cargo',33);take('go',62);take('freight',30);
 assert.equal(p.s.shipments[0].location,'done');assert.deepEqual(p.s.delivered,['pack-home']);
 assert.equal(c.duty.finish(true).req,0);launch();
 assert.deepEqual(p.s.delivered,['pack-home']);assert.equal(p.s.shipments[0].location,'done');
 const report=c.duty.finish();assert.ok(report.ok);assert.equal(report.parcels,1);assert.equal(report.req,32);
 launch();assert.equal(p.s.shipments[0].location,'done');assert.deepEqual(p.s.delivered,[]);
 assert.equal(c.duty.finish().req,0);
});

test('every configured freight hold and civilian seat can exchange at its own berth, empty or remote vehicles refuse incompatible loads',()=>{
 let freight=0,refused=0,people=0;
 for(const q of [...MOTORS,...HULLS]){
  const d=route({id:q.id,trial:true,avp:true,crew:[]});
  if(!d.s.seat)d.board();
  const rack=d.p.spec('main').cargo,seat=d.p.spec('main').seats.length;
  if(rack){
   d.haul('freight');assert.equal(d.s.shipments[0].location,'main',q.id);
   assert.equal(d.s.shipments[0].secured,true);freight++;
  }else{assert.equal(d.p.command('freight').reason,'capacity',q.id);refused++;}
  // Existing patrol coverage flies or drives each entire route. Here isolate
  // both ends of a service call, including submerged and orbital berths.
  const pad=d.p.chart.byId(d.s.evacuees[0].from);
  Object.assign(d.s.main,pad);d.s.main.moored=true;
  if(seat>=2){d.haul('passenger');assert.equal(d.s.evacuees[0].location,'main',q.id);people++;}
  else assert.equal(d.p.command('passenger').reason,'capacity',q.id);
 }
 assert.equal(freight+refused,MOTORS.length+HULLS.length);assert.ok(freight>=347&&people>=327&&refused>0);
});

test('the chosen dismounted Marine suspends a cover order and returns to the same watch after reloading',()=>{
 const d=route();d.board();d.command('order','cover');d.run(4);
 const agent=()=>d.s.crew.find(m=>m.id==='mensah'),m=clone(agent());
 assert.equal(m.aboard,false);assert.equal(d.p.command('handling',{action:'assign',marine:'unknown'}).reason,'crew');
 d.control('assign',undefined,undefined,'mensah');d.reload();
 d.command('freight');assert.equal(d.f.actor.id,'mensah');assert.equal(d.s.crew.filter(m=>m.aboard).length,0);
 d.wait(true);assert.equal(agent().order,'cover');assert.deepEqual(clone(agent().dest),m.dest);
 assert.ok(distance(agent(),m)<.01);assert.ok(d.s.main.doorOpen);
 d.command('order','rally');d.run(7);assert.ok(d.s.crew.every(m=>m.aboard));
});
test('a remote unit without a signal refuses the dock and can resume the same lift after sensor service',()=>{
 const q=MOTORS.find(q=>q.remote&&q.cargo);
 const d=route({id:q.id,trial:true,avp:true});
 assert.equal(d.p.role(),'remote');d.s.main.systems.sensors=0;
 assert.equal(d.p.command('freight').reason,'haulSignal');
 d.s.main.systems.sensors=100;d.command('freight');d.run(.5);
 d.s.main.systems.sensors=1;d.run(.2);assert.equal(d.s.freight.task.blocked,'haulSignal');
 d.reload();d.command('service');d.wait(true);assert.equal(d.s.shipments[0].location,'main');
 assert.equal(d.p.command('passenger').reason,'capacity');
});
test('unclaimed freight and its resident stay in the stranded APC across emergency recovery and a second flight',()=>{
 let c=createCareer(),p=c.duty.launch(UD4L.id).patrol;
 const take=(action,n,arg)=>{
  const result=p.command(action,arg);assert.ok(result.ok,[action,result.reason,p.activity].join(' '));
  for(let i=0;i<n*10;i++)p.step(.1);
 };
 take('board',5);take('cargo',33);take('destination',0,'quarry');take('go',62);take('cargo',33);
 take('freight',40);take('handling',45,{action:'transfer',unit:'apc',id:'pack-quarry'});
 take('passenger',24);take('handling',33,{action:'transfer',unit:'apc',id:'resident-quarry'});
 const original=[p.s.shipments[2],p.s.evacuees[0]].map(x=>clone(x)),loc=p.freight.locate(original[0]);
 assert.ok(original.every(o=>o.location==='apc'&&o.secured));assert.equal(c.duty.finish(true).req,0);
 const save=clone(c.save());assert.equal(save.patrolLog.freight.length,2);
 const bad=clone(save);bad.patrolLog.freight.push(bad.patrolLog.freight[0]);
 assert.throws(()=>createCareer({},bad));
 c=createCareer({},save);p=c.duty.launch(UD4L.id).patrol;
 assert.deepEqual([p.s.shipments[2],p.s.evacuees[0]],original);assert.equal(c.save().patrolLog.freight,undefined);
 assert.ok(distance(loc,p.freight.locate(p.s.shipments[2]))<.001);
 take('board',5);take('destination',0,'quarry');take('go',62);
 assert.ok(p.cargo.ready);assert.ok(distance(loc,p.freight.locate(p.s.shipments[2]))<.001);
 take('cargo',35);take('return',74);take('cargo',33);take('passenger',29);
 assert.deepEqual(p.s.rescued,['resident-quarry']);
 assert.equal(p.s.shipments[2].location,'apc');assert.equal(p.s.shipments[2].secured,true);
});
test('a carrier interrupted on foot leaves the package where it stood instead of duplicating the dispatch',()=>{
 let c=createCareer(),p=c.duty.launch(UD4L.id).patrol;
 const bill=()=>p.s.shipments[0];
 Object.assign(p.s.player,at(p.freight.locate(bill()),0,0,-1.05));
 assert.ok(p.command('use').ok);for(let n=0;n<10;n++)p.step(.1);
 assert.equal(bill().location,'hands');for(let n=0;n<10;n++)p.step(.1,{forward:1});
 const where=clone(p.s.player);
 assert.equal(c.duty.finish(true).req,0);c=createCareer({},clone(c.save()));p=c.duty.launch(UD4L.id).patrol;
 assert.equal(bill().location,'ground');assert.ok(distance(where,bill().ground)<.01);
 assert.equal(p.s.shipments.filter(v=>v.id===bill().id).length,1);
});
