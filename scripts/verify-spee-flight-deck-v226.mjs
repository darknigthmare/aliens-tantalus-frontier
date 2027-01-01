import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {MOTORS,UD4L,P5000} from '../src/spee/core/motor-pool.mjs';
import {HULLS} from '../src/spee/game/shipyard.mjs';
import {CARRIER} from '../src/spee/game/patrol-chart.mjs';
import {FLIGHT_PAGES,FLIGHT_PROFILES,landingCue} from '../src/spee/game/dropship-console.mjs';

const fresh=(id=UD4L.id,crew)=>createPatrol({trial:true,id,crew,avp:true});
const restore=o=>createPatrol({trial:true},JSON.parse(JSON.stringify(o.checkpoint())));
function run(o,seconds,i={}){
 for(let left=seconds;left>1e-8;left-=.06)o.step(Math.min(left,.06),i);
}
function ok(o,key,arg){
 const result=o.command(key,arg);
 assert.ok(result.ok,key+'/'+JSON.stringify(arg)+' '+result.reason);
}
function choose(o,id,want){
 const desk=o.flightDeck;
 if(!desk.active)ok(o,'flightDeck','open');
 const key=desk.read().modes.indexOf(id);
 assert.ok(key>=0,id+' missing on '+desk.state.page);
 const r=o.command('flightDeck',{key});
 assert.equal(r.ok,!want,id+' → '+r.reason);
 if(want)assert.equal(r.reason,want);
}
function dock(id,crew){
 const o=fresh(id,crew);
 if(o.cargo)ok(o,'cargo');
 if(!o.s.seat)ok(o,'board');
 run(o,29);
 assert.equal(o.role(),'driver');
 if(o.cargo)assert.equal(o.cargo.state.phase,'secured');
 return o;
}
function takeOff(profile='service'){
 const o=dock();
 choose(o,'more');
 while(o.flightDeck.state.profile!==profile)choose(o,'handling');
 choose(o,'flight');choose(o,'launch');
 run(o,5);assert.ok(o.s.main.airborne);
 return o;
}
test('Both front seats use the realised dropship in every motor-pool variation',()=>{
 let count=0;
 for(const q of [...MOTORS,...HULLS]){
  const o=fresh(q.id);
  if(!o.flightDeck)continue;
  count++;
  if(!o.s.seat)ok(o,'board');
  run(o,5);choose(o,'power');choose(o,'test');
  assert.equal(o.flightDeck.state.powerTest,1.6);
  assert.equal(o.s.camera,'cockpit');
  ok(o,'seat',1);run(o,5);assert.equal(o.role(),'gunner',q.id);
  ok(o,'flightDeck','open');assert.equal(o.flightDeck.state.page,'observer');
  choose(o,'display');choose(o,'range');
  assert.equal(o.flightDeck.state.display,'bay');
  assert.equal(o.flightDeck.read().frequency,.25);
  choose(o,'more');assert.equal(o.flightDeck.state.page,'cargo');
  ok(o,'camera');assert.ok(!o.flightDeck.active);
  assert.ok(!restore(o).flightDeck.active);
 }
 assert.ok(count>=16);
 assert.equal(fresh(P5000.id).flightDeck,null);
});
test('Separate onboard power, two starters and the six interlocks survive interrupted checks',()=>{
 let o=dock();
 choose(o,'power');choose(o,'bus','autoStart');
 choose(o,'manualStart');choose(o,'port','startPower');
 choose(o,'bus');choose(o,'starboard');
 run(o,1.65);choose(o,'check','startPower');
 const d=o.flightDeck.state;
 assert.equal(d.rpmL,0);assert.equal(d.rpmR,1);
 choose(o,'port');run(o,.66);choose(o,'check','spooling');
 o=restore(o);assert.ok(o.flightDeck.active);
 assert.ok(o.flightDeck.state.rpmL>.4&&o.flightDeck.state.rpmL<.5);
 run(o,1.1);choose(o,'radio');choose(o,'check','uplink');choose(o,'radio');
 choose(o,'instruments');choose(o,'launch','uplink');choose(o,'instruments');
 choose(o,'check');run(o,1.71);
 assert.equal(o.flightDeck.read().check.filter(p=>p.testing).length,1);
 choose(o,'bus','groundOnly');
 o=restore(o);run(o,1.1);
 assert.ok(o.flightDeck.read().check.every(x=>x.done));
 const fuel=o.s.main.fuel;
 choose(o,'launch');run(o,2.18);
 assert.ok(o.s.main.airborne&&o.s.main.fuel<fuel);
 choose(o,'manualStart','groundOnly');
 assert.equal(o.s.main.helm,'assist');
});
test('Crew change actually moves one existing Marine, survives 40 saves and relinquishes control on request',()=>{
 let o=dock();
 const crew=o.s.crew.map(c=>c.id),who=o.s.crew[0];
 const separation=o.deck.cabs.main.seats[0].z-o.deck.cabs.main.seats[who.mount.index].z;
 choose(o,'more');choose(o,'relief');
 assert.ok(o.s.transfer);
 let travelled=0,last=o.deck.cabs.main.seats[who.mount.index].z;
 for(let a=0;a<40;a++){
  if(o.flightDeck.busy)assert.equal(o.command('order','sweep').reason,'busy');
  run(o,.202);
  o=restore(o);
  assert.deepEqual(o.s.crew.map(c=>c.id),crew);
  assert.equal(new Set([...o.s.crew.map(c=>c.mount.index),o.s.seat.index]).size,crew.length+1);
  const c=o.s.crew[0],at=o.flightDeck.riderSeat(c)??o.deck.cabs.main.seats[c.mount.index];
  travelled+=Math.abs(at.z-last);last=at.z;
 }
 assert.equal(o.role(),'gunner');
 assert.equal(o.flightDeck.pilot.id,who.id);assert.ok(separation>3&&Math.abs(travelled-separation)<.001);
 choose(o,'go');run(o,13);assert.ok(o.s.main.airborne);
 assert.equal(o.s.main.helm,'auto');
 assert.equal(o.command('helm','manual').reason,'driver');
 choose(o,'relief');
 for(let n=0;n<40;n++){run(o,.202);o=restore(o);}
 assert.equal(o.role(),'driver');assert.equal(o.flightDeck.pilot,undefined);
 assert.ok(o.s.crew.every(c=>c.mount.index>0&&c.aboard));
 assert.ok(o.s.main.airborne);assert.equal(o.s.main.helm,'auto');
 run(o,45);assert.equal(o.zone()?.id,'haven');
});
test('Handover will not create a pilot, displace a civilian, or leave an unguided craft in motion',()=>{
 const empty=dock(UD4L.id,[]);
 choose(empty,'more');choose(empty,'relief','noPilot');
 const o=takeOff();
 run(o,2.6,{forward:1});
 choose(o,'more');choose(o,'relief','relayAuto');
 assert.equal(o.flightDeck.pilot,undefined);
 assert.equal(o.s.transfer,null);
});
test('Trim, flight profiles, collective, lateral stick, altimeter hold and wing stops affect flight and not guidance',()=>{
 const heights=[],speeds=[];
 for(const profile of FLIGHT_PROFILES){
  let o=takeOff(profile);
  choose(o,'more');choose(o,'handling','groundOnly');choose(o,'flight');
  // Leave through the slot before lifting past the roof of the hangar.
  ok(o,'helm','manual');run(o,2.68,{forward:1});
  const v=o.s.main;
  assert.ok(v.z>CARRIER.z+32);
  speeds.push(v.speed);
  choose(o,'height');
  const hold=v.y;
  run(o,1.8,{roll:.57,pitch:-.5});
  assert.ok(v.vx>0&&v.roll>.02);
  run(o,3);assert.ok(Math.abs(v.y-hold)<.16);
  run(o,.1,{vertical:.1});assert.equal(o.flightDeck.state.height,null);
  choose(o,'more');choose(o,'wing');run(o,1.66);assert.equal(o.flightDeck.state.wingPosition,1);
  choose(o,'flight');ok(o,'flightDeck','trimUp');
  o=restore(o);assert.equal(o.flightDeck.state.trim,1);
  const u=o.s.main;Object.assign(u,{x:65,y:105,z:63,vx:0,vy:0,vz:0,speed:0,altitude:105});
  o.s.weather=0;
  run(o,1.15);heights.push(u.y);
  choose(o,'go');run(o,45);assert.equal(o.zone()?.id,'haven');
 }
 assert.ok(heights[0]>heights[1]&&heights[1]>heights[2]);
 assert.ok(speeds[0]<speeds[1]);
});
test('Approach display uses real phase, gear, pad surface, drift, sink, heading and pitch side',()=>{
 const o=dock(),v=o.s.main,p=o.chart.pads[1];
 const cue=()=>landingCue(o.s,o.chart,p);
 assert.equal(cue().state,'down');
 Object.assign(v,{x:p.x,y:p.y+9,z:p.z,airborne:true,vy:-2,gear:1});
 assert.equal(cue().state,'green');v.gear=.6;assert.equal(cue().state,'gear');v.gear=1;
 v.vz=-4;assert.equal(cue().state,'drift');v.vz=0;v.vy=-4.5;assert.equal(cue().state,'sink');
 v.x+=12;assert.ok(cue().offset<0);
 Object.assign(v,CARRIER,{airborne:true,y:CARRIER.y+1,yaw:.7,vy:0});
 assert.equal(landingCue(o.s,o.chart,o.chart.pads[0]).state,'align');
});
test('Cabin commands are bounded and previously saved patrols gain an unpowered deck',()=>{
 const o=dock();
 const cp=o.checkpoint();
 delete cp.state.cockpit;
 const old=createPatrol({trial:true},cp);
 assert.equal(old.flightDeck.state.profile,'service');
 for(const [k,v] of [['bus',1],['page','toString'],['profile','infinite'],['wingPosition',10],['cursor',22],['height',NaN],
  ['handover',{id:'stranger',from:2,to:0,recall:false,t:1}]]){
  const copy=o.checkpoint();copy.state.cockpit[k]=v;
  assert.throws(()=>createPatrol({trial:true},copy),/console/);
 }
 assert.equal(o.command('flightDeck','press').reason,'seat');
 ok(o,'flightDeck','toggle');
 for(let i=0;i<20;i++){ok(o,'flightDeck','less');ok(o,'flightDeck','trimUp');}
 assert.equal(o.flightDeck.state.light,.2);assert.equal(o.flightDeck.state.trim,4);
 assert.equal(o.command('flightDeck',{key:-1}).reason,'unknown');
 for(const [k,row] of Object.entries(FLIGHT_PAGES))assert.equal(row.length,12,k);
});
