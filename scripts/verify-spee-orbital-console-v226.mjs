import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {UD4L} from '../src/spee/core/motor-pool.mjs';
import {solution,ORBITAL_PAGES,ORBITAL_CRT} from '../src/spee/game/orbital-readings.mjs';
import {copyStation} from '../src/spee/game/orbital-console.mjs';
import {createSpaceControls} from '../tools/spee-preview/space-controls.mjs';

const atlas=createStellarAtlas();
const pilot=(o={},c)=>createSpaceFlight({atlas,...o},c);
const clone=o=>JSON.parse(JSON.stringify(o));
const restore=p=>pilot({},clone(p.checkpoint()));
function drive(c,t,i={}){for(let k=0;k<Math.round(10*t);k++)c.step(.1,i);}
function arrive(c){for(let i=0;i<2000&&c.s.plan;i++)c.step(.1);assert.equal(c.s.plan,null);}
function tap(c,arg,reason){
 const k=typeof arg==='number'?{key:arg}:arg;
 assert.deepEqual(c.command('flightDeck',k),reason?{ok:false,reason}:{ok:true},JSON.stringify(k));
}
function ok(c,key,value){const r=c.command(key,value);assert.ok(r.ok,key+' / '+r.reason);}
const near=(x,y,n=1e-4)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<n,x+' vs '+y);
const alt=c=>c.observer({sky:false}).heightM;

test('orbit · two banks, four views and six tube pages retain their state through a full check',()=>{
 let p=pilot();
 assert.equal(p.flightDeck.active,false);
 tap(p,3,'seat');tap(p,'open');
 for(const page of ['flight','more']){
  for(const cursor of Array.from({length:12},(_,i)=>i)){
   tap(p,{cursor});assert.equal(p.s.cockpit.cursor,cursor);
   const id=p.flightDeck.read().modes[cursor];
   assert.ok(id===ORBITAL_PAGES[page][cursor]||id==='padCue');
  }
  tap(p,11);
 }
 for(const face of ['nav','radar','machinery','front']){
  tap(p,{face});p=restore(p);assert.equal(p.s.cockpit.face,face);
 }
 for(let i=0;i<ORBITAL_CRT.length;i++){
  assert.equal(p.s.cockpit.display,ORBITAL_CRT[i]);tap(p,'display');
 }
 tap(p,8);
 for(let i=0;i<5;i++){
  drive(p,.4);p=restore(p);
  assert.equal(p.flightDeck.read().check.filter(q=>q.testing).length,1);
 }
 drive(p,.5);assert.ok(p.flightDeck.read().check.every(x=>x.done));
 assert.ok(p.drain().some(e=>e.key==='testPass'));
 tap(p,11);tap(p,5);const last=p.s.cockpit.brief;
 ok(p,'note','journal');assert.equal(p.s.cockpit.brief,last);
 tap(p,11);tap(p,8);drive(p,3);
 assert.deepEqual(p.flightDeck.read().check.filter(x=>!x.done).map(x=>x.id),['uplink']);
 assert.ok(p.drain().some(e=>e.key==='testFail'));
});

test('orbit · receiver, bay, crew and gear report the live cargo interlocks on both sides of the handover',()=>{
 const p=pilot({crew:[{id:'mensah'},{id:'lindholm'}]});
 tap(p,'open');tap(p,5);arrive(p);
 assert.ok(p.flightDeck.active);assert.equal(p.s.mode,'landed');
 assert.equal(p.flightDeck.read().cargo.state,'secured');
 assert.equal(p.flightDeck.read().cargo.aboard,2);
 ok(p,'deploy');drive(p,2);
 assert.ok(!p.flightDeck.read().cargo.ok);
 assert.ok(!p.command('return').ok);assert.equal(p.s.mode,'landed');
 drive(p,23);assert.equal(p.flightDeck.read().cargo.state,'deployed');
 ok(p,'leave');drive(p,2);assert.equal(p.site.state.role,'marine');
 assert.equal(p.flightDeck.active,false);tap(p,'open','seat');
 const empty=pilot({hasAPC:false});assert.equal(empty.flightDeck.read().cargo.state,'empty');
 ok(empty,'approach');arrive(empty);assert.ok(empty.flightDeck.read().cargo.ok);
});

test('orbit · manual release, surface hold, trim, sensor and thrust limits are physical and resume deterministically',()=>{
 const p=pilot();
 tap(p,'open');tap(p,1,'assistOnly');tap(p,5);arrive(p);
 tap(p,9);drive(p,.8);tap(p,1);const h=p.s.cockpit.height;
 const fuel=p.s.main.fuel;
 assert.ok(h>3&&h<5);drive(p,9);near(alt(p),h,.18);
 tap(p,'trimUp');const r=restore(p);
 drive(p,11);drive(r,11);near(alt(p),h+1.92,.17);
 assert.deepEqual(p.s,r.s);assert.ok(p.s.main.fuel<fuel);
 drive(p,.1,{lift:.28});assert.equal(p.s.cockpit.height,null);
 tap(p,11);tap(p,0);assert.ok(p.s.cockpit.align);
 drive(p,.1,{turn:.5});assert.ok(!p.s.cockpit.align);
 tap(p,1);drive(p,.1);assert.ok(p.s.brake);
 p.s.main.systems.sensors=0;
 tap(p,0,'damage');assert.deepEqual(p.flightDeck.read().sweep.points,[]);
 ok(p,'return');assert.equal(p.s.cockpit.brake,false);
});

test('orbit · track the port itself, geodetic far side and synchronised range limits',()=>{
 const p=pilot(),s=p.s,d=s.cockpit;
 tap(p,'open');tap(p,4);let r=p.flightDeck.read();
 assert.ok(r.nav.carrier&&r.nav.distance<.00001);
 tap(p,9);arrive(p);assert.equal(s.mode,'station');
 const f=p.observer({sky:false});
 r=p.flightDeck.read();near(r.nav.distance,f.carrier.rangeM);near(r.nav.closing,0);
 const max=r.sweep.reach;tap(p,'range');near(p.flightDeck.read().sweep.reach,max/4);
 tap(p,4);assert.ok(!d.align);
 const anti=solution({...f,target:{bearing:0,groundM:0,distanceM:Math.PI*f.body.radiusM}},s,d);
 near(anti.distance,2*f.body.radiusM+f.altitudeM,.01);near(anti.inclination,-Math.PI/2);
 tap(p,7);arrive(p);assert.equal(s.mode,'berth');
 ok(p,'travel',{bodyId:'moon'});assert.equal(p.flightDeck.active,false);
 tap(p,'open','seat');arrive(p);tap(p,'open');assert.equal(s.bodyId,'moon');
});

test('orbit · both station and free flight receive panel actions through the same command path',()=>{
 const p=pilot(),look={yaw:0,pitch:0},commands=[];
 const controls=createSpaceControls({G:{},opt:{lang:'fr'},sim:p,look,send:(...a)=>{commands.push(a);return p.command(...a);}});
 controls.handle('flightDeck');assert.deepEqual(commands,[['flightDeck','toggle']]);
 assert.equal(p.s.camera,1);assert.ok(p.flightDeck.active);
 controls.handle('flightDeck');assert.ok(!p.flightDeck.active);
 ok(p,'approach');arrive(p);
 let n=0;
 const surface=createSpaceControls({G:{},opt:{lang:'fr'},sim:p,look,changeCamera:()=>{n++;p.command('camera');}});
 surface.mapInput({}, {hit:c=>c==='KeyB',H:()=>false,down:()=>false,P:()=>false});assert.equal(n,1);
});

test('orbit · imported avionics reject malformed settings and upgrade older navigation saves',()=>{
 const p=pilot();tap(p,'open');
 for(const arg of [{face:'link'},{key:15},{cursor:-1},{cursor:1.75},{key:NaN}])tap(p,arg,'unknown');
 for(const [k,v] of [['profile','weak'],['face','scope'],['cursor',22],['page','constructor'],['range',-1],['height',5050],['light',1.8],['checking',-1]]){
  const c=clone(p.checkpoint());c.state.cockpit[k]=v;assert.throws(()=>pilot({},c),/console/);
 }
 const cp=clone(p.checkpoint());delete cp.state.cockpit;
 const old=pilot({},cp);assert.equal(old.s.cockpit.face,'front');assert.equal(old.flightDeck.active,false);
 const temp=pilot({cockpit:{...p.s.cockpit,active:true,night:true,profile:'rough',trim:2,range:1}});
 assert.deepEqual(copyStation(temp.s.cockpit),{profile:'rough',trim:2,light:1,night:true,instruments:true,radio:true,range:1});
 assert.ok(!temp.flightDeck.active);
});

test('orbit · the same hatch, manual start interlocks and station settings follow the pilot through the bridge',()=>{
 const c=createCareer(),p=c.duty.launch(UD4L.id).patrol;
 if(!p.cargo.state.locked)ok(p,'cargo');
 ok(p,'board');
 for(let i=0;i<580;i++)p.step(.05,{});
 const nav=c.duty.navigation;
 const blocked=reason=>{assert.deepEqual(nav.depart(),{ok:false,reason});assert.equal(nav.active,false);};
 const a=p.s.main,d=p.flightDeck.state;
 a.doorOpen=true;blocked('door');a.doorOpen=false;a.door=.8;blocked('door');a.door=0;
 d.manualStart=true;blocked('startPower');
 d.bus=d.port=d.starboard=true;d.rpmL=.2;blocked('spooling');
 d.rpmL=d.rpmR=1;d.radio=false;blocked('uplink');
 d.radio=true;d.night=true;d.light=.6;
 const r=nav.depart();assert.ok(r.ok,r.reason);
 const b=r.flight.s.cockpit;assert.equal(b.night,true);near(b.light,.6);
 tap(r.flight,'open');tap(r.flight,11);tap(r.flight,6);tap(r.flight,'less');tap(r.flight,9);
 assert.equal(b.profile,'rough');
 const recovered=nav.recover();assert.ok(recovered.ok);
 const u=recovered.patrol.flightDeck.state;
 near(u.light,.4);assert.ok(!u.night);assert.equal(u.profile,'rough');assert.equal(u.active,false);
});
