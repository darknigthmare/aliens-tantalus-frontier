import assert from 'node:assert/strict';
import {test} from 'node:test';
import {M577,UD4L,MOTORS} from '../src/spee/core/motor-pool.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {cargoPartBounds,createDropshipCargo,CARGO_FRAME} from '../src/spee/game/dropship-cargo.mjs';
import {STEPS,GALLERY,JAWS,apcPoint,galleryPoint,rampPoint,rampFloor} from '../src/spee/game/patrol-cabins.mjs';
import {localPlace} from '../src/spee/game/patrol-manifest.mjs';
import {boardingInput,nearbyCabin} from '../tools/spee-preview/patrol-boarding-panel.mjs';
const json=x=>JSON.parse(JSON.stringify(x));
const close=(a,b,eps=.001)=>assert(Math.abs(a-b)<eps,a+' vs '+b);
const standard={id:UD4L.id,trial:true,avp:true,crew:Array.from({length:4},(_,i)=>({id:'trial-'+i,name:'Test '+i}))};
function pilot(options={}){
 const opts={...standard,...options};let p=createPatrol(opts);
 const restore=()=>{
  const copy=json(p.checkpoint());
  p=createPatrol(opts,copy);assert.deepEqual(json(p.checkpoint()),copy);
 };
 const run=(seconds,input={},interval=0)=>{
  const frames=Math.round(seconds*20);
  for(let i=0;i<frames;i++){p.step(.05,input);if(interval&&i%interval===0)restore();}
 };
 const cmd=(action,arg)=>{
  const r=p.command(action,arg);assert.equal(r.ok,true,[action,arg,r.reason,p.role(),p.boarding.focus()].join(' / '));
 };
 const entry=()=>{cmd('walkIn');run(3);assert.equal(p.role(),'cabin');};
 const turn=(yaw,pitch=0)=>{
  const t=p.s.player.local;
  const a=Math.atan2(Math.sin(yaw-t.yaw),Math.cos(yaw-t.yaw)),b=pitch-p.s.player.pitch;
  for(let i=0;i<2;i++)p.step(.02,{lookX:a*.5,lookY:b*.5});
 };
 const move=(x,z)=>{
  const t=p.s.player.local,d=Math.hypot(x-t.x,z-t.z);if(d<.011)return;
  turn(Math.atan2(x-t.x,z-t.z));
  const n=Math.ceil(d/1.52/.2);
  for(let i=0;i<n;i++)p.step(d/1.52/n,{forward:1});
  close(x,t.x);close(z,t.z);
 };
 return {get p(){return p;},get t(){return p.s.player.local;},get b(){return p.boarding;},cmd,entry,restore,run,move,turn};
}
test('Measured clearance includes the entire M577, fixed landing and stowed passengers throughout loading and return',()=>{
 const c=createDropshipCargo(),d=pilot(),q=d.p.spec('main'),cab=d.p.deck.cabs.main;
 const check=()=>({clear:true,supported:true});
 let peak=0,count=0;
 for(const action of ['load','unload']){
  assert(c.command(action,{check}).ok);
  while(c.state.controlled){
   const state=c.state;
   for(const box of cargoPartBounds(state.local)){
    if(box.max[2]>=GALLERY.aft&&box.min[2]<=6.64)peak=Math.max(peak,box.max[1]);
    if(box.max[2]<3.02||box.min[2]>5.1)continue;
    for(const seat of cab.seats.slice(2))assert(seat.x+.28<box.min[0]||seat.x-.28>box.max[0]);
   }
   if(state.paused)assert(c.command(state.nextAction,{check}).ok);
   assert(c.step(.027,{check}).ok);count++;
  }
 }
 assert(count>1000);
 assert(peak>3.1&&peak<GALLERY.deck-.125);
 assert.equal(cab.seats.length,q.seats.length);
 assert.equal(STEPS.length,5);
 for(let slot=0;slot<q.cargo;slot++){
  const lot=localPlace(q,cab,{slot,units:1});
  assert(Math.abs(lot.x)>.33+CARGO_FRAME.width/2);
 }
});
test('Both entry methods work on each Cheyenne and APC, including live saves between deck and seat',()=>{
 const cards=MOTORS.filter(q=>['apc','drop'].includes(q.shape));
 assert.equal(cards.length,34);cards.push({id:'hull-ud4l'});
 for(const q of cards){
  const k=pilot({id:q.id});assert(k.b?.supports('main'),q.id);
  if(k.p.s.seat){k.cmd('leave');k.run(4);}
  assert.equal(nearbyCabin(k.p),'main');
  k.cmd('walkIn');k.run(.85);k.restore();k.run(2.5);
  assert.equal(k.p.role(),'cabin');assert.equal(k.p.s.camera,'cockpit');
  k.cmd('seat',0);k.run(.35);k.restore();k.run(3.2);
  assert.equal(k.p.role(),'driver');
  k.cmd('leave');k.run(4);k.cmd('board');k.run(3);
  assert.equal(k.p.role(),'driver');assert(k.p.s.main.door<.04);
 }
});
test('Stair nosings, landing rails and rear cockpit seat respond to real walking, with no free passage around a secured APC',()=>{
 const k=pilot();k.cmd('cargo');k.run(25);
 assert.equal(k.p.cargo.state.phase,'secured');k.entry();
 k.turn(Math.PI);assert.equal(k.b.focus(),'bayFull');
 assert.equal(k.p.command('use').reason,'bayFull');
 k.run(3,{forward:1});assert(galleryPoint(k.t.x,k.t.z)&&k.t.z>=4.54);
 k.turn(0);
 const levels=new Set(),heights=[];
 for(let i=0;i<36;i++){k.run(.05,{forward:1});levels.add(k.b.step);heights.push(k.t.y);}
 assert.deepEqual([...levels],[0,1,2,3,4,5]);
 assert(heights.every((y,i)=>i===0||y>=heights[i-1]&&y-heights[i-1]<.02));
 assert.equal(k.b.focus(),'pilot');k.turn(-.6);
 assert.equal(k.b.focus(),'copilot');k.cmd('use');k.run(2,{},4);
 assert.equal(k.p.role(),'gunner');
 k.cmd('cabin');k.run(3);
 k.run(4,{side:-1});assert(Math.abs(k.t.x)<=GALLERY.aisle&&Math.abs(k.t.x)>2);
 k.run(2,{forward:1});assert(k.t.z<4.89);
 k.turn(-Math.PI/2);assert.equal(k.b.focus(),'hatch');k.cmd('use');k.run(4,{},6);
 assert.equal(k.p.role(),'marine');
});
test('Moving ramp refuses ingress and ladder, then releases naturally once the cradle is clear',()=>{
 const k=pilot();k.cmd('cargo');k.run(2);
 assert.equal(k.p.command('walkIn').reason,'bayMoving');
 assert.equal(k.p.s.seat,null);k.run(24);k.entry();
 k.cmd('cargo');k.run(2);k.turn(Math.PI);
 assert.equal(k.p.command('use').reason,'bayMoving');assert(!k.b.busy);
 k.run(23);assert.equal(k.b.focus(),'down');k.cmd('use');
 assert.equal(k.p.command('leave').reason,'busy');
 k.run(2,{},3);assert(k.b.state.ramp);
 for(const action of ['leave','cargo','cargoStep','seat','go','launch','check','handling','detach','return','align','order','helm','walkIn','door']){
  assert.equal(k.p.command(action).reason,'clearRamp',action);
 }
 k.run(8,{forward:1});assert(k.t.z>=-3.91&&k.t.z<-3.8);
 close(k.t.y,rampFloor(k.t.z)+1.55);
 k.turn(0);k.run(8,{forward:1});assert(k.t.z<=4.01&&k.t.z>3.9);
 k.cmd('use');k.run(2,{},3);assert(!k.b.state.ramp);
 k.cmd('cargo');k.run(26);assert(k.p.cargo.state.locked);
});
test('A four-point check requires a focused, reachable jaw and leaves cargo, crew and stocks intact',()=>{
 const k=pilot();k.entry();k.turn(Math.PI);k.cmd('use');k.run(2);
 const manifest=()=>json([k.p.cargo.checkpoint(),k.p.s.crew.map(c=>c.mount),k.p.s.apc.kits,k.p.s.main.kits]);
 const before=manifest();
 assert.equal(k.b.focus(),'findLadder');
 for(const {x,z,index} of JAWS){
  k.move(0,k.t.z);k.move(0,z);k.move(Math.sign(x)*.96,z);
  assert.equal(k.b.jaw,index);assert.equal(k.b.focus(),'jaw');
  k.run(.6,{forward:1});assert(rampPoint(k.t.x,k.t.z));assert(Math.abs(k.t.x)<=1.18);
  k.cmd('use');k.run(.5);k.restore();k.cmd('cancel');assert(!k.b.busy);
  k.cmd('use');k.run(1.15,{},6);
  assert.equal(k.b.focus(),'jawReady');
 }
 assert.equal(k.b.state.inspected,15);assert.equal(k.p.s.radio.at(-1).key,'jawsReady');
 assert.deepEqual(manifest(),before);
});
test('The sliding M577 hatch clears a crouched Marine in both directions. No standing sweep through closed steel',()=>{
 const k=pilot({id:M577.id});
 for(const command of ['walkIn','leave']){
  k.cmd(command);
  const hits=[];
  while(k.p.s.transfer){
   k.p.step(.015);
   const p=k.t;
   if(p&&p.x>=-1.6&&p.x<=-1.5){
    hits.push({door:k.p.s.main.door,y:p.y,z:p.z});
    assert(p.y<1.38&&p.y>1.08);close(p.z,.22);
    assert(k.p.s.main.door>.89);
   }
  }
  assert(hits.length>0,command);
  if(command==='walkIn'){
   close(k.t.x,-.3712);close(k.t.z,.22);
   k.run(1);assert.equal(k.p.s.main.door,0);
   k.turn(-Math.PI/2);k.run(2,{forward:1});
   assert(k.t.x>-1.03&&k.t.x<-.96);k.turn(Math.PI/2);k.run(2,{forward:1});
   assert(k.t.x<=.301);k.move(-.42,.22);
   k.run(2,{side:1});k.move(-.42,.22);k.move(-.42,-1.58);
   k.turn(-Math.PI/2);assert.equal(k.p.drive.cabinFocus(),'post');
   k.run(2,{forward:1});assert(apcPoint(k.t.x,k.t.z));assert(k.t.x>=-.531);
   k.turn(Math.PI/2);k.run(2,{forward:1});assert(k.t.x<=-.35);
   k.move(-.42,-1.58);k.move(-.42,.22);k.move(-.42,1.58);
   k.turn(-Math.PI/2);assert.equal(k.p.drive.cabinFocus(),'locker');
   k.cmd('use');k.run(.6);assert(k.p.drive.state.lockerOpen);
   k.run(2,{forward:1});assert(apcPoint(k.t.x,k.t.z));k.turn(Math.PI/2);
   k.run(2,{forward:1});assert(k.t.x<=-.16);k.restore();
  }
 }
 assert.equal(k.p.s.seat,null);
});
test('An occupied passenger seat cannot be selected, including after resuming the cabin',()=>{
 for(const id of [UD4L.id,M577.id]){
  const k=pilot({id});k.entry();
  const who=k.p.s.crew.at(0),seat=who.mount.index;
  const before=JSON.stringify(k.p.s.crew.map(m=>m.mount));
  assert.equal(k.p.command('seat',seat).reason,'taken');
  assert.equal(k.p.role(),'cabin');assert.equal(k.p.s.transfer,null);
  assert.equal(JSON.stringify(k.p.s.crew.map(m=>m.mount)),before);
  k.restore();
  assert.equal(k.p.command('seat',seat).reason,'taken');
  k.cmd('seat',0);k.run(3);assert.equal(k.p.role(),'driver');
  assert.equal(k.p.command('seat',seat).reason,'taken');
  assert.equal(JSON.stringify(k.p.s.crew.map(m=>m.mount)),before);
 }
});
test('Guidance uses the walked route and can be interrupted. Keyboard and gamepad preserve the occupied-post actions',()=>{
 const k=pilot();
 function input(key,button,held){
  const i={inspect:true,usePressed:true},hit=k=>k===key,H=j=>j===button,P=j=>j===held;
  return boardingInput(k.p,i,{hit,H,P},k.cmd);
 }
 assert.equal(input(null,12),true);k.run(3);
 k.cmd('use');k.run(.4,{},3);assert(k.b.busy&&k.b.step>0);
 k.run(.1,{side:1});assert(!k.b.busy);
 k.cmd('use');k.run(2);assert.equal(k.b.focus(),'pilot');
 k.cmd('use');k.run(3);
 assert(!input('KeyI'));assert(!input(null,12));assert(input(null,12,6));k.run(3);
 assert.equal(k.p.role(),'cabin');k.cmd('seat',0);k.run(3);
 assert(input('KeyX'));k.run(3);assert.equal(k.p.role(),'cabin');
 k.turn(Math.PI);k.cmd('use');k.run(2);k.run(4,{forward:1});
 assert.equal(k.b.focus(),'findLadder');
 k.cmd('use');k.run(2,{},11);assert(k.b.busy);k.run(5);
 assert.equal(k.b.focus(),'up');k.cmd('use');k.run(2);assert(!k.b.state.ramp);
});
test('A deployed M577 remains the same vehicle after cockpit, ramp, APC hatch, relay and reload',()=>{
 const k=pilot();k.cmd('cargo');k.cmd('board');k.run(26);k.cmd('go');k.run(47);
 assert.equal(k.p.zone().id,'haven');k.cmd('cargo');k.run(21);k.cmd('cabin');k.run(3);
 k.turn(Math.PI);assert.equal(k.b.focus(),'down');k.cmd('use');k.run(2);
 assert(k.p.cargo.ready&&k.b.state.ramp);
 const before=json(k.p.cargo.checkpoint());
 k.turn(0);k.cmd('use');k.run(2);k.cmd('leave');k.run(4);
 assert.deepEqual(json(k.p.cargo.checkpoint()),before);
 // The near hatch is reached on foot. Walk around the UD-4L footprint,
 // staying outside its port landing gear until the APC is alongside.
 const s=k.p.s,door=k.p.deck.nearest();
 assert.equal(door.unit,'main');
 const angle=k.p.s.main.yaw;
 let delta=angle-s.player.yaw;delta=Math.atan2(Math.sin(delta),Math.cos(delta));
 for(let n=0;n<2;n++)k.p.step(.02,{lookX:delta*.5});
 for(let i=0;i<60&&k.p.deck.nearest()?.unit!=='apc';i++)k.p.step(.05,{forward:1});
 for(let i=0;i<20&&!nearbyCabin(k.p);i++)k.p.step(.05,{forward:1});
 assert.equal(nearbyCabin(k.p),'apc');
 k.cmd('walkIn','apc');k.run(3,{},5);assert.equal(k.p.active(),'apc');assert.equal(k.p.role(),'cabin');
 assert.equal(k.p.command('cargo').reason,'clearBay');
 k.turn(-Math.PI/2);k.cmd('use');k.run(1);assert.equal(k.p.drive.cabinFocus(),'disembark');
 k.cmd('use');k.run(3);assert.equal(k.p.role(),'marine');
 assert.equal(k.p.s.apc.hp,before.vehicle.hp);
 assert.deepEqual(json(k.p.cargo.checkpoint()),before);
});
test('Legacy cabins migrate while forged platform, work state, seat paths and moving-lift occupations fail closed',()=>{
 const k=pilot();k.entry();
 const legacy=json(k.p.checkpoint());delete legacy.state.boarding;
 Object.assign(legacy.state.player.local,{x:.43,y:3.28,z:-.2});
 const restored=createPatrol(standard,legacy);
 assert(galleryPoint(restored.s.player.local.x,restored.s.player.local.z));
 k.turn(Math.PI);k.cmd('use');k.run(.75);
 const cp=json(k.p.checkpoint());
 for(const mutate of [s=>s.boarding.ladder.elapsed=12,s=>s.boarding.ladder.from.z=0,s=>s.player.local.x=12,
  s=>s.boarding.ramp=true,s=>s.boarding.work={index:1,elapsed:0},s=>s.boarding.inspected=31,s=>s.main.airborne=true]){
  const altered=json(cp);mutate(altered.state);
  assert.throws(()=>createPatrol(standard,altered),/boarding/);
 }
 k.run(2);k.move(0,1.84);k.move(-.96,1.84);k.cmd('use');k.run(.3);
 const checks=json(k.p.checkpoint());checks.state.boarding.work.index=3;
 assert.throws(()=>createPatrol(standard,checks),/boarding/);
 k.run(2);k.move(0,1.84);k.move(0,3.76);k.cmd('use');k.run(2);
 k.cmd('seat',0);const tr=json(k.p.checkpoint());tr.state.transfer.path.at(-1).x=-2;
 assert.throws(()=>createPatrol(standard,tr),/boarding/);
});
test('The physical restraint console can stop a moving load, persist it and resume the same wheel-supported path',()=>{
 const k=pilot();k.entry();k.move(1.6,4.7);k.turn(Math.PI/2);
 assert.equal(k.b.focus(),'bayConsole');k.cmd('use');k.run(2.5);
 assert.equal(k.b.focus(),'bayPause');k.cmd('use');k.run(.1);
 const where=json(k.p.cargo.state.local);
 k.run(4);k.restore();assert.deepEqual(json(k.p.cargo.state.local),where);
 assert.equal(k.b.focus(),'bayResume');k.cmd('use');k.run(26);
 assert(k.p.cargo.state.locked);assert.equal(k.b.focus(),'bayConsole');
});
