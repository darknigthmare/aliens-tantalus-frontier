import {test} from 'node:test';
import assert from 'node:assert/strict';
import {obstruction} from '../src/spee/game/patrol-chart.mjs';
import {solarBody} from '../src/spee/game/solar-system.mjs';
import {createPlanetSite} from '../src/spee/game/planet-site.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';
import {PLANET_SWITCHES} from '../src/spee/game/planet-cabin-stations.mjs';
import {siteActions,siteReadout,siteReason} from '../tools/spee-preview/planet-site-panel.mjs';
import {defaultAction} from '../tools/spee-preview/navigation-labels.mjs';
import {createSpaceControls} from '../tools/spee-preview/space-controls.mjs';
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
 return {get site(){return site;},advance,resume,command,walk,board,deploy};
}

const patrol=['lindholm','mensah','marceau','deshmukh'].map(id=>({id}));
const saved=t=>copy(t.site.checkpoint());
const at=(t,u,k)=>{
 assert.equal(t.site.cabin.unit(),u);
 assert.equal(t.site.cabin.station,k);
 assert.equal(t.site.cabin.active,!!k);
 const f=t.site.observer();
 assert.equal(f.station,k??(t.site.turret?.active?'turret':null));
 assert.ok([f.lat,f.lon,f.yaw,f.pitch,f.altitudeM,f.fov].every(Number.isFinite));
};
const transfer=(t,id,u,k)=>{
 t.command(id);t.advance(.23);at(t,u,'transfer');
 const a=t.site.observer();t.command('cabPilot','busy');t.resume();at(t,u,'transfer');
 assert.deepEqual(t.site.observer(),a);
 t.advance(4);t.resume();at(t,id==='cabLeave'?undefined:u,k);
};
test('Cheyenne, five steps, gallery door, rear seat and physical side lift survive every save',()=>{
 const t=trial({crew:patrol});
 transfer(t,'cabWalk','main','cabin');assert.equal(t.site.canDepart().reason,'pilot');
 t.command('use');const found=new Set();
 for(let j=0;j<39;j++){
  t.advance(.05);found.add(t.site.cabin.boarding.step);
  if(j===15)t.resume();
 }
 assert.deepEqual([...found],[0,1,2,3,4,5]);assert.equal(t.site.cabin.focus(),'pilot');
 transfer(t,'use','main',null);
 transfer(t,'cabRear','main','copilot');
 transfer(t,'cabPassenger','main','passenger');
 transfer(t,'cabWalk','main','cabin');
 transfer(t,'cabLeave','main',null);
 assert.equal(t.site.state.role,'marine');
 transfer(t,'cabWalkIn','main','cabin');
 transfer(t,'cabPilot','main',null);
 assert.ok(t.site.canDepart().ok);
});
test('Winch interruption, access interlock, ladder and live empty restraint stay in one cargo state',()=>{
 const t=trial();
 t.command('deploy');t.advance(1);t.command('pause');t.command('cabWalk','bayMoving');
 t.resume();t.command('pause');t.advance(22);assert.equal(t.site.cargo.state.phase,'deployed');
 transfer(t,'cabWalk','main','cabin');
 t.advance(.05,{cabYaw:Math.PI});
 assert.equal(t.site.cabin.focus(),'down');t.command('use');
 t.advance(.72);t.resume();t.command('load','busy');t.advance(1.4);
 assert.ok(t.site.cabin.boarding.state.ramp);
 for(const id of ['cabPilot','cabLeave','cabWalk','load'])t.command(id,'clearRamp');
 const walk=(x,z)=>{
  const p=t.site.state.player.local;
  const cabYaw=Math.atan2(x-p.x,z-p.z),d=Math.hypot(x-p.x,z-p.z);
  t.advance(d/1.52,{cabYaw,forward:1});
 };
 walk(0,1.84);walk(1.09,1.84);assert.equal(t.site.cabin.focus(),'jaw');
 t.command('use');t.advance(.51);t.resume();t.advance(.71);
 assert.equal(t.site.cabin.boarding.state.inspected,1<<2);
 t.command('cabCentre');assert.equal(t.site.cabin.focus(),'findLadder');
 t.command('use');t.advance(3);assert.equal(t.site.cabin.focus(),'up');t.command('use');t.advance(2);
 t.command('load');t.advance(23);assert.equal(t.site.cargo.state.phase,'secured');
 transfer(t,'cabPilot','main',null);assert.ok(t.site.canDepart().ok);
});
test('Physical boarding keeps the motor off, latches the brake and reads the real terrain clearance',()=>{
 const t=trial();
 t.deploy();t.command('leave');t.walk(0,2.7);transfer(t,'cabWalkIn','apc','cabin');
 transfer(t,'use','apc','driver');
 const d=()=>t.site.cabin.stations.driver.read(),v=()=>t.site.state.apc;
 const start=v().z;
 assert.ok(!d().ignition);t.advance(1,{forward:1});eps(v().z,start);
 t.command('use');assert.ok(d().ignition);
 assert.ok(d().back!==null&&d().back<12);assert.ok(d().front===null||d().front>5);
 t.command('cabDrive:park');t.advance(2,{forward:1});t.resume();assert.ok(d().park);eps(v().z,start);
 t.command('cabDrive:park');t.command('cabDrive:hatch');t.advance(1.5,{forward:1});eps(v().z,start);
 t.command('cabDrive:hatch');t.advance(1);
 t.command('cabDrive:low');t.command('cabDrive:traction');t.command('cabDrive:wash');
 assert.ok(d().low&&!d().tractionOn&&d().wash>0);
 t.command('cabDrive:rear');assert.ok(d().rear);t.command('cabDrive:display');assert.equal(d().page,'engine');
 t.command('cabDrive:nav');assert.equal(d().target.id,'home');
 t.advance(2.2,{forward:1,cabYaw:.12,cabPitch:.33});assert.ok(v().z>start+3&&d().fuel<48);
 t.command('cabWalk','halt');t.command('cabCommand','halt');t.command('cabDrive:ignition','stop');
 t.resume();eps(t.site.cabin.yaw,.12);eps(t.site.cabin.pitch,.33);
 t.advance(3,{brake:true});t.command('cabDrive:ignition');assert.ok(!d().ignition);
 t.command('cabCamera');t.command('leave');t.command('board');assert.ok(!d().ignition);
 t.command('cabCamera');t.command('engine');assert.ok(d().ignition&&!t.site.state.apcDrive.isolated);
});
test('Changing seats cannot steal occupied, guest or reserved places or move an unstaffed APC',()=>{
 const crew=[{id:'mensah',mount:{unit:'apc',index:2}},{id:'lindholm',mount:{unit:'main',index:1}}];
 const t=trial({crew,crewSeats:[{unit:'apc',index:1},{unit:'apc',index:3}]});
 t.command('cabRear','crewSeat');t.deploy();t.board();
 t.command('cabCamera');t.command('cabCommand','crewSeat');t.command('cabTurret','crewSeat');
 t.command('turret','crewSeat');
 transfer(t,'cabPassenger','apc','passenger');assert.equal(t.site.state.seat.index,4);
 const p=t.site.state.apc.z;t.advance(1.42,{forward:1});eps(t.site.state.apc.z,p);
 t.command('engine','driverOnly');t.command('load','driverOnly');
 transfer(t,'cabDriver','apc','driver');
 assert.deepEqual(t.site.state.crew.map(m=>m.mount),crew.map(m=>m.mount));
});
test('Crew orders, four live links and rifle telemetry never create a second reserve',()=>{
 const t=trial({crew:patrol});
 t.deploy();t.board();transfer(t,'cabCommand','apc','command');
 const post=()=>t.site.cabin.stations.read();
 const channel=()=>t.site.state.commandPost.channels[0];
 assert.ok(!Object.hasOwn(channel(),'rounds'));
 assert.equal(post().crew.length,4);assert.ok(post().crew.every(m=>!m.radio.video));
 t.command('cabSend');t.advance(.9);t.resume();t.advance(25);
 assert.ok(post().crew.every(m=>m.radio.video&&m.order==='sweep'));
 t.command('cabFeed:2');assert.equal(post().index,2);assert.ok(post().focus);
 t.command('cabPage');assert.ok(!post().focus);t.command('cabOrder');
 assert.equal(post().order,'rally');t.command('cabMember');assert.equal(post().index,3);
 t.site.state.crew[0].rifle.rounds-=7;
 t.resume();assert.equal(post().crew[0].rounds,t.site.state.crew[0].rifle.rounds);
 t.site.state.apc.systems.sensors=0;t.command('cabSend','link');
 assert.ok(post().crew.every(m=>!m.radio.video&&!m.radio.online&&m.rounds===undefined));
 t.site.state.apc.systems.sensors=100;t.command('cabSend');t.advance(13);
 assert.equal(t.site.state.crew[3].mount?.unit,'apc');assert.equal(t.site.state.crew[0].mount,null);
 t.command('crewRecall');t.advance(38);t.resume();assert.ok(t.site.state.crew.every(m=>m.mount?.unit==='main'));
 transfer(t,'cabTurret','apc',null);const count=t.site.state.apc.rounds;t.advance(.3,{fire:true});assert.ok(t.site.state.apc.rounds<count);
});

test('Power loss at command or during a crossing leaves a recoverable seat, then allows a loss report',()=>{
 const t=trial({crew:patrol});
 t.deploy();t.board();t.command('cabCommand');t.advance(3);assert.equal(t.site.cabin.station,'command');
 for(const crossing of [false,true]){
  const branch=trial({checkpoint:saved(t),crew:patrol});
  if(crossing){branch.command('cabPassenger');branch.advance(.22);}
  Object.assign(branch.site.state.apc,{lost:true,hp:0,on:false});branch.advance(.1);
  assert.ok(branch.site.stranded());
  branch.command('use','confirmRescue');branch.command('use');
  branch.advance(.7);branch.resume();assert.ok(branch.site.state.rescue);
  branch.advance(20);branch.resume();at(branch,'main',null);
  branch.command('abandon','confirmAbandon');branch.command('abandon');
  const dep=branch.site.departure();assert.ok(dep.lostAPC&&dep.journal.wreck);assert.equal(dep.apc,null);
 }
});
test('Older landing checkpoints gain empty seats. A displaced view, seat grab or extra rifle is rejected',()=>{
 const t=trial();const legacy=saved(t);
 for(const k of ['boarding','cabin','apcDrive','commandPost'])delete legacy.state[k];
 const older=trial({checkpoint:legacy});at(older,'main',null);
 const duty=trial({crew:patrol});duty.deploy();duty.board();duty.command('cabCommand');duty.advance(.35);
 const snapshot=saved(duty);
 for(const edit of [
  s=>s.cabin.local.x+=.1,s=>s.transfer.path[0].y=5e3,s=>s.transfer.path.at(-1).z+=2,
  s=>s.transfer.to.index=1,s=>s.transfer.kind='board',s=>s.apcDrive.isolated=true,
  s=>s.commandPost.channels[0].rounds=1,s=>s.cabin.yaw=-9,s=>s.cabin.target='invalid',
  s=>s.cabin.hatch='open',s=>s.cabin.park=3,s=>s.cabin.dashboard='yes'
 ]){
  const c=copy(snapshot);edit(c.state);assert.throws(()=>trial({crew:patrol,checkpoint:c}),String(edit));
 }
 duty.advance(4);duty.resume();at(duty,'apc','command');
});
test('Localized panel, absolute look and gamepad chords route the physical controls without firing',()=>{
 const t=trial();
 t.deploy();t.command('leave');t.walk(0,2.7);
 const sim={site:t.site,s:{mode:'landed',main:t.site.state.main}},look={yaw:0,pitch:0},sent=[];
 const c=createSpaceControls({G:{},sim,look,opt:{lang:'fr'},send:id=>{sent.push(id);t.command(id);}});
 const key=(key=null,pad=[])=>{
  const i={use:false,fire:true,forward:0,side:0};
  c.mapInput(i,{hit:id=>id===key,down:()=>false,H:n=>pad.includes(n),P:n=>pad.includes(n)});
  return i;
 };
 assert.ok(siteActions(t.site,false).some(b=>b.label==='Y · Enter on foot'));
 key(null,[4,13]);assert.equal(sent.at(-1),'cabWalkIn');
 assert.equal(siteActions(t.site).length,0);
 c.sync();look.yaw=.25;look.pitch=.31;t.site.step(.1,key());eps(t.site.cabin.yaw,.25);eps(t.site.cabin.pitch,.31);
 t.advance(3);assert.equal(defaultAction(sim)[0],'use');
 assert.equal(key('Enter').fire,false);t.advance(3);at(t,'apc','driver');
 const d=t.site.cabin.stations.driver.state;
 for(const id of PLANET_SWITCHES){
  assert.equal(d.selected,id);
  const a=siteActions(t.site),b=siteActions(t.site,false);
  assert.ok(a.some(q=>q.id==='cabDrive:'+id&&!q.label.includes(':')));
  assert.ok(b.some(q=>q.id==='cabDrive:'+id&&!q.label.includes(':')));
  assert.ok(!JSON.stringify(siteReadout(t.site,false)).includes('undefined'));
  key(null,[15]);
 }
 assert.equal(d.selected,'ignition');key(null,[12]);assert.ok(t.site.state.apc.on);
 key(null,[6,13]);t.advance(3);at(t,'apc','command');
 assert.equal(siteReadout(t.site,false).role,'M577 command');
 assert.equal(siteReadout(t.site,true).role,'Commandement M577');
 assert.notEqual(siteReason('crewSeat',true),siteReason('crewSeat',false));
 key('KeyP');t.advance(3);at(t,'apc','driver');
 key('KeyB');assert.equal(t.site.cabin.active,false);
});
test('Real flight, orbital controls, surface observer, manual engine interlocks and a second undock retain one APC',()=>{
 const options={bodyId:'moon',crew:patrol};
 let sim=createSpaceFlight(options);
 const run=(sec,i={})=>{for(let n=0;n<Math.round(sec*10);n++)sim.step(.1,i);};
 const reload=()=>{const p=copy(sim.checkpoint());sim.dispose();sim=createSpaceFlight(options,p);};
 const cmd=(id,arg)=>{const r=sim.command(id,arg);assert.ok(r.ok,id+' '+r.reason);};
 cmd('undock');run(9);cmd('approach');run(71);assert.equal(sim.s.mode,'landed');
 assert.equal(sim.s.camera,0);cmd('cabWalk');run(.55);reload();
 assert.ok(sim.site.cabin.active&&!sim.flightDeck.available);
 for(const id of ['service','supply','camera','launch','return','flightDeck']){
  const r=sim.command(id,id==='flightDeck'?'open':undefined);assert.equal(r.ok,false,id);
 }
 run(2.4);cmd('cabPilot');run(3.2);assert.equal(sim.s.camera,1);
 cmd('flightDeck','open');assert.ok(sim.flightDeck.active);cmd('flightDeck','close');
 cmd('cabWalk');run(.4);reload();
 const a=sim.observer({sky:false,pilotEye:[999,99,9]});
 const b=sim.site.observer();
 eps(a.altitudeM,b.altitudeM);eps(a.yaw,b.yaw);assert.equal(a.station,'transfer');
 run(2);cmd('deploy');run(23);
 cmd('cabLeave');run(4);
 const yaw=sim.site.origin.yaw;run(2.7,{forward:1,yaw});run(.55,{yaw});
 cmd('cabWalkIn');run(3);cmd('cabDriver');run(.4);reload();run(3);
 assert.equal(sim.site.cabin.station,'driver');assert.equal(sim.site.state.apc.on,false);
 cmd('cabDrive:ignition');cmd('cabCommand');run(.48);reload();run(3);
 assert.equal(sim.site.cabin.station,'command');assert.equal(sim.site.state.apc.on,true);
 cmd('cabLeave');run(4);
 const home=sim.site.motors.door('ship'),p=sim.site.field.player;
 for(let j=0;j<90&&Math.hypot(home.x-p.x,home.z-p.z)>1.75;j++)
  run(.1,{forward:1,yaw:Math.atan2(home.x-p.x,home.z-p.z)});
 run(.6);cmd('cabWalkIn');run(3);cmd('load');run(23);cmd('cabPilot');run(3);cmd('return');run(90);reload();
 assert.equal(sim.s.mode,'berth');assert.equal(sim.s.cargo.phase,'transit');assert.equal(sim.s.crew.length,4);
 cmd('undock');run(9);assert.equal(sim.s.mode,'station');sim.dispose();
});

test('The hatch is clear of its own metal over 360° while all cardinal axes retain hull collision',()=>{
 const t=trial();t.deploy();const q=t.site,s=q.state.apc;
 s.x=108;s.z=132;s.y=q.land.ground(s.x,s.z);
 for(let i=0;i<720;i++){
  s.yaw=i*Math.PI/360;q.motors.refresh();
  const hull=q.chart.site.boxes.filter(b=>b.owner==='apc'),eye=q.motors.door('apc');
  assert.equal(obstruction(hull,eye,.38,1.75),null,i+' / 720');
  assert.ok(obstruction(hull,s,.31,1.75));
  for(const z of [-3,-1.7,-.42,1.5,3]){
   const probe={x:s.x+Math.sin(s.yaw)*z,y:s.y,z:s.z+Math.cos(s.yaw)*z};
   assert.ok(obstruction(hull,probe,.36,1.75),i+' / '+z);
  }
 }
 q.dispose();
});
test('Standing in the diagonal winch sweep trips the real interlock and can be cleared or resumed from the pilot',()=>{
 const t=trial({yaw:-.928});t.deploy();t.board();t.command('cabCamera');
 transfer(t,'cabLeave','apc',null);
 t.command('load');t.advance(.12);assert.ok(t.site.cargo.state.paused);
 t.command('cabWalkIn','bayMoving');
 const p=t.site.state.player,h=t.site.motors.door('ship');
 for(let i=0;i<140&&Math.hypot(h.x-p.x,h.z-p.z)>1.74;i++)
  t.advance(.1,{forward:1,yaw:Math.atan2(h.x-p.x,h.z-p.z)});
 t.advance(.55);t.command('board');t.command('pause');t.advance(23);
 assert.equal(t.site.cargo.state.phase,'secured');assert.ok(t.site.canDepart().ok);
});

test('Surface command chart shares the sight test with patrol posts, including terrain and blind sensors',()=>{
 const t=trial();t.deploy();t.board();transfer(t,'cabCommand','apc','command');
 const q=t.site,v=q.state.apc;
 const e={id:'mock',x:v.x+12,y:v.y,z:v.z,hp:40};
 const read=()=>q.cabin.stations.read().contacts.find(c=>c.id===e.id);
 q.field.enemies.push(e);assert.equal(read()?.by,'apc');
 e.surrendered=true;assert.equal(read(),undefined);e.surrendered=false;
 q.chart.boxes.push({min:[v.x+4,v.y-1,v.z-2],max:[v.x+6,v.y+3,v.z+2]});
 q.motors.refresh();assert.equal(read(),undefined);q.chart.boxes.pop();q.motors.refresh();
 const old=q.chart.ground;
 q.chart.ground=(x,z)=>Math.abs(x-v.x-6)<1?v.y+4:old(x,z);assert.equal(read(),undefined);
 q.chart.ground=old;assert.equal(read()?.id,'mock');
 v.systems.sensors=0;assert.equal(read(),undefined);
 q.dispose();
});
