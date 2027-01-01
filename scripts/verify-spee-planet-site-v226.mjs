import {test} from 'node:test';
import assert from 'node:assert/strict';
import {solarBody,SOLAR_SYSTEM} from '../src/spee/game/solar-system.mjs';
import {terrainHeight,terrainFrame,terrainRelative} from '../src/spee/game/planet-terrain.mjs';
import {createLandingGround} from '../src/spee/game/planet-landing.mjs';
import {createPlanetScatter,SCATTER_RADIUS} from '../src/spee/game/planet-scatter.mjs';
import {createPlanetSite,evaluateLanding} from '../src/spee/game/planet-site.mjs';
import {SURVEY_RULES} from '../src/spee/game/planet-survey.mjs';
import {createDropshipCargo} from '../src/spee/game/dropship-cargo.mjs';
import {wheelContacts} from '../src/spee/game/apc-ground.mjs';
import {loanGun} from '../src/spee/game/firing-range.mjs';
import {siteActions,siteReadout,siteReason} from '../tools/spee-preview/planet-site-panel.mjs';

const moon=solarBody('moon'),base={body:moon,lat:0,lon:0,yaw:0};
const copy=o=>JSON.parse(JSON.stringify(o));
const eps=(a,b,k=.0001)=>assert.ok(Math.abs(a-b)<k,a+' vs '+b);
function trial(options={}){
 let site=createPlanetSite({...base,...options});
 function advance(t,input={}){
  for(let i=0;i<Math.round(t*20);i++)site.step(.05,input);
  return site.drain();
 }
 function resume(){
  const checkpoint=copy(site.checkpoint());site.dispose();site=createPlanetSite({...base,...options,checkpoint});return site;
 }
 function command(id,why=null){
  const r=site.command(id);
  assert.deepEqual(r,why?{ok:false,reason:why}:{ok:true},id+' '+JSON.stringify(r));
 }
 function walk(yaw,seconds){
  advance(seconds,{yaw,forward:1});advance(.5,{yaw});
 }
 function board(){
  command('leave');walk(site.origin.yaw,2.7);command('board');assert.equal(site.state.role,'apc');
 }
 function deploy(){
  command('deploy');advance(21);assert.equal(site.cargo.state.phase,'deployed');
 }
 function vein(){
  command('scan');
  const q=site.nearby().deposits[0];assert.ok(q.known);walk(q.yaw,1.3);
  assert.equal(site.nearby().action,'sample');return q.id;
 }
 return {get site(){return site;},advance,resume,command,walk,board,deploy,vein};
}
test('Descent queries use exactly the landing ground and reject sea, gas and invalid positions',()=>{
 assert.equal(evaluateLanding(solarBody('earth'),0,0).reason,'water');
 assert.equal(evaluateLanding(solarBody('jupiter'),0,0).reason,'noSurface');
 assert.equal(evaluateLanding(moon,NaN,0).reason,'coordinates');
 assert.equal(evaluateLanding(moon,2,0).ok,false);
 assert.throws(()=>trial({body:solarBody('earth')}),/Unsafe landing/);
 assert.throws(()=>trial({body:SOLAR_SYSTEM.star}),/landing/);
 for(const body of SOLAR_SYSTEM.bodies){
  const q=evaluateLanding(body,.48,-2.14,.33);
  if(!q.ok){assert.ok(['water','slope','noSurface'].includes(q.reason));continue;}
  assert.equal(q.groundM,terrainHeight(body,.48,-2.14));
  assert.equal(q.apcReady,q.clearanceM<2.8);
 }
});
test('Tangent origin moves with the observer, around either pole and across the antimeridian',()=>{
 for(const lat of [-Math.PI/2,0,.62,Math.PI/2]){
  const land=createLandingGround(moon,{lat,lon:Math.PI-.00001,yaw:.91,hasAPC:true});
  for(const [x,z] of [[-5,16],[50,310],[5200,-2500]]){
   const q=land.sample(x,z),eye={x,y:q.y+1.6,z,yaw:.84,pitch:-.2};
   const f=land.observe(eye),m=land.relative(f);
   const coords=[0,4,8].map(i=>m[i]*eye.x+m[i+1]*eye.y+m[i+2]*eye.z+m[i+3]);
   eps(coords[0],0);eps(coords[1],f.altitudeM);eps(coords[2],0);
   const p=terrainRelative(moon,terrainFrame(lat,Math.PI-.00001),land.point(x,q.y,z));
   eps(p.x,x);eps(p.y-land.floorM,q.y);eps(p.z,z);
   eps(land.observe({...eye,y:q.y}).heightM,0,.006);
  }
  land.dispose();
 }
});
test('Nearby cells stream incrementally, evict far objects, and reproduce every deposit after returning',()=>{
 const land=createLandingGround(moon,{lat:0,lon:0,yaw:0,hasAPC:true}),stream=createPlanetScatter(land,'trial');
 const origin={x:0,z:0},max=(1+2*SCATTER_RADIUS)**2;
 stream.update(origin);assert.ok(stream.stats().pending>0&&stream.stats().cells<max);
 const fixed=stream.boxes;
 for(let i=0;i<48;i++)stream.update(origin);
 assert.equal(stream.stats().cells,max);assert.equal(stream.stats().pending,0);assert.equal(stream.boxes,fixed);
 const initial=copy(stream.objects);
 for(const p of [{x:135,z:27},{x:-68,z:115},{x:903,z:88},origin]){
  for(let i=0;i<44;i++)stream.update(p);
  assert.ok(stream.stats().cells<=max&&stream.stats().objects<=max*16);
  assert.ok(stream.boxes.every(b=>b.mat==='rock'));
 }
 assert.deepEqual(stream.objects,initial);assert.ok(stream.stats().retired>max);
 stream.dispose();assert.equal(stream.resources.size,0);assert.equal(stream.stats().cells,0);
});
test('A field jump really follows local gravity and resumes with the previous velocity and camera',()=>{
 let lunarHeight;
 for(const body of [moon,solarBody('venus')]){
  const t=trial({body,hasAPC:false});t.command('leave');const y=t.site.field.player.y;
  t.advance(.05,{jump:true,yaw:.57,pitch:.16});t.advance(.65);
  const a=t.site.observer(),v=t.site.field.player.vy;
  eps(v,4.3-body.gravity*.7,.0002);
  if(body===moon)lunarHeight=t.site.field.player.y-y;
  else assert.ok(t.site.field.player.y-y<lunarHeight*.6);
  t.resume();assert.deepEqual(t.site.observer(),a);eps(t.site.field.player.vy,v);
  t.advance(6);assert.ok(t.site.field.player.grounded);eps(t.site.field.player.y,y);
  t.command('deploy','noApc');
 }
});
test('Directional instrument, interrupted sampling, sealed deposit and later revisit keep exactly one sample',()=>{
 const t=trial();t.command('sample','foot');t.command('leave');t.command('sample','far');
 const id=t.vein();t.command('sample');t.advance(.3);t.command('board','busy');t.command('use');
 assert.equal(t.site.survey.pack().length,0);
 t.command('sample');t.advance(.35);t.resume();t.advance(1.1);assert.equal(t.site.survey.pack()[0].id,id);
 t.command('sample','far');t.command('store','hatch');assert.ok(t.site.nearby().deposits.every(e=>e.id!==id));
 t.walk(t.site.nearby().home.yaw,1.3);t.command('board');
 assert.equal(t.site.canDepart().reason,'deposit');
 t.command('leave');t.command('use');t.advance(.4);t.resume();t.advance(.5);
 assert.equal(t.site.state.survey.samples[0].place,'ship');t.command('store','emptyCase');
 t.command('board');const outcome=t.site.departure(),journal=copy(outcome.journal);assert.ok(outcome.ok);
 assert.ok(!journal.field&&!journal.state&&!journal.arsenal&&!journal.cargo);
 const next=trial({checkpoint:journal,arsenal:outcome.arsenal,cargo:outcome.cargo,apc:outcome.apc});
 next.command('leave');assert.equal(next.site.state.survey.samples.length,1);
 assert.ok(!next.site.nearby().deposits.find(q=>q.id===id));assert.equal(next.site.survey.used.size,1);
});
test('The three physical beacons retain their charge and signal on the same planet',()=>{
 const t=trial();t.command('leave');t.advance(.1,{yaw:Math.PI/2});t.command('beacon','blocked');
 t.advance(.1,{yaw:.53});t.command('beacon','ramp');
 t.advance(.1,{yaw:-.1});t.command('beacon');t.advance(1.5);
 const before=t.site.nearby().beacons[0],charge=before.charge;
 assert.ok(before.distance>1&&before.distance<2&&charge<SURVEY_RULES.beaconLife);
 t.resume();assert.equal(t.site.nearby().beacons[0].charge,charge);
 assert.ok(t.site.chart.site.boxes.find(b=>b.id==='beacon:'+before.id));
 t.command('board');const journal=t.site.checkpoint({journal:true});
 const next=trial({checkpoint:copy(journal)});next.command('leave');next.command('beacon');
 assert.equal(next.site.state.survey.stock.length,3);assert.ok(next.site.state.survey.stock.includes(charge));
 assert.equal(next.site.state.survey.beacons.length,0);
});
test('PUPS maps real sectors, persists in flight, blocks launch and comes back without duplication',()=>{
 const t=trial();t.command('leave');t.command('probe');
 const events=t.advance(3);
 assert.ok(events.some(e=>e.key==='survey'&&e.action==='mapped'));
 const q=t.site.survey.pups(),position=copy(q.point);
 assert.ok(q.charge<100&&t.site.nearby().probeContact.distance>5);
 t.resume();assert.deepEqual(t.site.survey.pups().point,position);
 t.command('board');assert.equal(t.site.canDepart().reason,'returnProbe');
 t.command('leave');t.command('probe');assert.equal(t.site.survey.pups().phase,'returning');
 t.advance(2);assert.equal(t.site.survey.pups().phase,'ready');
 const battery=t.site.survey.pups().charge;assert.ok(battery<q.charge);
 t.command('board');t.advance(4);assert.ok(t.site.survey.pups().charge>battery);assert.ok(t.site.canDepart().ok);
});
test('Drop, pickup, weapon state and carrier continuity use the real field arsenal',()=>{
 const t=trial({perks:{startHealth:86,armorLimit:64,medkits:1}});t.command('leave');
 const gun=t.site.field.arsenal,id=gun.active,n=gun.rounds();
 const shot=t.advance(.1,{fire:true,yaw:-.61,pitch:-.26}).find(e=>e.type==='shot');
 assert.equal(shot.weapon,id);assert.ok(shot.wall);assert.ok(gun.rounds()<n);
 const left=gun.rounds();t.advance(.4);t.command('dropWeapon');t.advance(.9);t.resume();
 assert.ok(t.site.field.arsenal.isDropped(id));
 assert.equal(t.site.field.player.shots,n-left);
 t.advance(.25);assert.equal(t.site.nearby().action,'pickup');t.command('use');
 assert.ok(t.advance(.85).some(e=>e.type==='weaponRecovered'&&e.weapon===id));
 assert.equal(t.site.field.arsenal.rounds(),left);assert.equal(t.site.field.arsenal.dropCount,0);
 t.command('dropWeapon');t.advance(.95);t.command('board');const outcome=t.site.departure();
 assert.equal(outcome.armor,64);assert.equal(outcome.medkits,1);assert.equal(outcome.field.health,86);
 assert.equal(outcome.arsenal.loaded[id],left);assert.equal(outcome.arsenal.groundWeapons,undefined);
 assert.ok(outcome.field.returnedToRack.includes(id));assert.equal(outcome.arsenal.carriedWeapons.filter(q=>q===id).length,1);
 const back=trial({checkpoint:copy(outcome.journal),arsenal:copy(outcome.arsenal),cargo:copy(outcome.cargo)});
 assert.equal(back.site.field.arsenal.rounds(id),left);assert.equal(back.site.field.arsenal.dropCount,0);
});
test('M56 cannot fire at the tight stop, resumes tight and extends before firing',()=>{
 const arsenal=loanGun('m56_smartgun').checkpoint(),t=trial({arsenal});t.command('leave');t.advance(.2);
 const n=t.site.field.arsenal.rounds();
 assert.ok(siteActions(t.site).find(a=>a.id==='smartgunBrace'));
 t.command('smartgunBrace');t.site.step(.1,{});t.advance(.62);
 assert.equal(t.site.field.smartMount.state,'tight');t.resume();assert.equal(t.site.field.smartMount.state,'tight');
 t.advance(.075,{fire:true});assert.equal(t.site.field.arsenal.rounds(),n);
 t.advance(.8,{aim:true,fire:true});assert.ok(t.site.field.arsenal.rounds()<n);
 t.advance(.7);assert.equal(t.site.field.smartMount.state,'tight');t.command('smartgunBrace');t.advance(.7);
 assert.equal(t.site.field.smartMount.state,'extended');
});
test('Cargo locks, interruption and departure copies preserve one M577',()=>{
 const t=trial();t.command('deploy');t.advance(4.5);t.command('pause');t.advance(.2);
 const before=t.site.cargo.state;assert.ok(before.paused);assert.equal(t.site.departure().reason,'busy');
 t.resume();t.advance(1.4);eps(t.site.cargo.state.progress,before.progress);
 t.command('pause');t.advance(18);assert.equal(t.site.cargo.state.phase,'deployed');
 assert.equal(t.site.canDepart().reason,'returnApc');assert.throws(()=>t.site.checkpoint({journal:true}));
 assert.equal(wheelContacts(t.site.state.apc,t.site.chart).length,4);
 t.command('load');t.advance(3.25);t.resume();t.advance(18);
 assert.ok(t.site.cargo.state.locked);const result=t.site.departure();
 assert.equal(result.cargo.phase,'transit');assert.equal(t.site.cargo.state.phase,'secured');assert.deepEqual(t.site.departure(),result);
 const kernel=createDropshipCargo(result.cargo);assert.equal(kernel.state.phase,'transit');
 assert.ok(kernel.command('land',{siteId:'test-site',anchor:{x:1,y:0,z:2,yaw:0}}).ok);
 assert.equal(kernel.state.phase,'secured');
});
test('Both APC mounts fire from real barrels with their own cooldown, lock, ammunition and zoom',()=>{
 const t=trial();t.deploy();t.board();t.command('turret');t.command('safe');
 const n=t.site.state.apc.rounds;t.advance(.3,{fire:true});assert.equal(t.site.state.apc.rounds,n);
 t.command('safe');t.command('zoom');
 const fov=t.site.observer().fov;
 const shots=t.advance(.57,{fire:true,pitch:-.112,yaw:0}).filter(e=>e.key==='mountShot');
 assert.ok(shots.length>1);assert.equal(shots[0].turret,'roof');assert.notEqual(shots[0].barrel,shots[1].barrel);
 assert.ok(shots.every(e=>Math.hypot(e.end.x-e.from.x,e.end.z-e.from.z)>3));
 t.advance(.4);t.command('mount');t.resume();
 assert.equal(t.site.observer().station,'turret');assert.equal(t.site.observer().fov,fov);
 t.advance(.55,{pitch:-.05,yaw:.12});const more=t.advance(.35,{fire:true}).filter(e=>e.key==='mountShot');
 assert.ok(more.length&&more.every(e=>e.turret==='nose'));
 assert.equal(n-t.site.state.apc.rounds,shots.length+more.length);assert.equal(t.site.state.shots,shots.length+more.length);
});
test('The driver really leaves the ramp and has to reverse and stop on the return marks',()=>{
 const t=trial();t.deploy();t.board();const v=t.site.state.apc,z=v.z,fuel=v.fuel;
 t.advance(1,{forward:1});t.command('leave','halt');t.command('turret','halt');t.command('load','halt');
 t.advance(1,{brake:true});assert.ok(v.z>z+5&&v.fuel<fuel);t.command('load','alignment');assert.equal(t.site.state.role,'apc');
 t.advance(1.6,{forward:-1});t.advance(1.65,{brake:true});t.command('load');
 assert.equal(t.site.state.role,'marine');assert.equal(t.site.cargo.state.phase,'loading');
 t.advance(22);const q=t.site.nearby().home;t.walk(q.yaw,2.7);t.command('board');
 const result=t.site.departure();assert.ok(result.ok);eps(v.fuel,result.apc.fuel);assert.equal(result.cargo.vehicle.hp,v.hp);
});
test('A sample held in the APC is not in the ship until the restraints lock',()=>{
 const t=trial();t.deploy();t.command('leave');const id=t.vein();
 t.command('sample');t.advance(1.5);const to=t.site.nearby().vehicle;t.walk(to.yaw,(to.distance-1.42)/2.69);
 t.command('store');t.advance(1);const sample=()=>t.site.state.survey.samples.find(q=>q.id===id);
 assert.equal(sample().place,'apc');t.command('board');t.command('load');t.advance(7);t.resume();
 assert.equal(sample().place,'apc');t.advance(16);assert.equal(sample().place,'ship');
 assert.equal(t.site.state.survey.samples.length,1);
});
test('Reserve air moves from the APC into the suit and recharges only with the locked carrier',()=>{
 const t=trial();t.deploy();t.command('leave');t.advance(17);const r=t.site.state.survey;
 t.walk(0,2.7);const n=r.oxygen;t.command('board');t.advance(1.5);
 assert.ok(r.reserve<SURVEY_RULES.apcAir&&r.oxygen>n);eps(r.reserve+r.oxygen,SURVEY_RULES.apcAir+n);
 t.command('load');t.advance(22);const low=r.reserve;t.walk(t.site.nearby().home.yaw,2.7);
 t.command('board');t.advance(3);assert.ok(r.reserve>low);eps(r.oxygen,SURVEY_RULES.tank);
 const synth=trial({perks:{airless:true}});synth.command('leave');synth.advance(7);eps(synth.site.state.survey.oxygen,SURVEY_RULES.tank);
});
test('Oxygen loss and incapacitation require confirmation and timed recovery with losses',()=>{
 const t=trial();t.command('leave');t.vein();t.command('sample');t.advance(1.5);
 const before=copy(t.site.checkpoint());before.state.survey.oxygen=1.4;
 const q=trial({checkpoint:before});q.advance(.5);assert.equal(q.site.state.warning,'lowAir');q.advance(1);
 assert.ok(q.site.stranded());q.command('fire','rescue');q.command('rescue','confirmRescue');q.advance(5.5);
 q.command('rescue','confirmRescue');q.command('rescue');q.advance(4);
 assert.equal(q.site.state.role,'marine');q.resume();q.advance(12);assert.equal(q.site.state.role,'ship');
 assert.equal(q.site.state.survey.samples[0].place,'lost');assert.equal(q.site.state.recoveries,1);
 const casualty=trial({perks:{startHealth:12}});casualty.command('leave');
 casualty.advance(.1,{grenade:true,pitch:-1.35});casualty.advance(6);
 assert.equal(casualty.site.field.status,'failed');casualty.command('rescue','confirmRescue');casualty.command('rescue');
 casualty.advance(16);assert.equal(casualty.site.field.status,'active');assert.equal(casualty.site.field.player.health,25);
});
test('A disabled carrier is never silently returned and abandonment is explicit and final',()=>{
 const t=trial({apc:{fuel:0}});t.deploy();assert.equal(t.site.canDepart().reason,'returnApc');
 t.command('abandon','confirmAbandon');assert.equal(t.site.canDepart().reason,'returnApc');
 t.command('abandon');t.resume();const r=t.site.departure();
 assert.ok(r.lostAPC&&r.journal.wreck);assert.equal(r.apc,null);assert.equal(r.cargo,null);
 const next=trial({checkpoint:copy(r.journal)});assert.equal(next.site.apc,null);next.command('deploy','noApc');
});
test('Surface actions, bearings and refusals are localized in both languages',()=>{
 const t=trial();assert.equal(siteReadout(t.site,true).role,'Pilote');assert.equal(siteReadout(t.site,false).role,'Pilot');
 t.command('use');assert.equal(t.site.state.role,'marine');
 const fr=siteReadout(t.site),en=siteReadout(t.site,false);
 assert.equal(fr.action,'Embarquer');assert.equal(en.action,'Board');assert.match(fr.status,/O₂/);
 assert.ok(fr.lines.some(s=>s.includes('034°')));assert.ok(siteActions(t.site,false).some(x=>x.label==='Scan'));
 assert.notEqual(siteReason('confirmRescue'),siteReason('confirmRescue',false));
 t.advance(.5,{use:true});assert.equal(t.site.state.role,'ship');
});
test('Tampering cannot move the site to a different world, clone a bay, invent an actor or duplicate a beacon',()=>{
 const t=trial();t.command('leave');t.command('beacon');const source=t.site.checkpoint();
 for(const edit of [
  c=>{c.bodyId='mars';},c=>{c.origin.lon+=.3;},c=>{c.state.main.y+=3;},c=>{c.state.crew=[{}];},
  c=>{c.state.survey.stock.push(99);},c=>{c.state.survey.oxygen=-10;},c=>{c.state.survey.beacons[0].charge=1900;},
  c=>{c.state.survey.mapped=['0,0/1','0,0/1'];},c=>{c.state.rescue={left:19};},c=>{c.marine.x=1e7;},
  c=>{c.state.apc.hp-=1;},c=>{c.state.role='apc';},c=>{c.state.abandoned=true;},c=>{c.cargo=null;}
 ]){
  const c=copy(source);edit(c);assert.throws(()=>trial({checkpoint:c}),String(edit));
 }
 assert.throws(()=>t.site.step(.2));assert.throws(()=>t.site.step(.01,{yaw:Infinity}));
 t.site.dispose();assert.equal(t.site.command('scan').reason,'inactive');
});
