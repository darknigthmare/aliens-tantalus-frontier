import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStellarAtlas} from '../src/spee/game/stellar-atlas.mjs';
import {outposts} from '../src/spee/game/planet-outposts.mjs';
import {createPlanetSite} from '../src/spee/game/planet-site.mjs';
import {measureSurface,moveSurface} from '../src/spee/game/flight-corridor.mjs';
import {testDrive} from '../tools/spee-preview/planet-traverse-driver.mjs';
import {siteActions} from '../tools/spee-preview/planet-site-panel.mjs';

const copy=o=>JSON.parse(JSON.stringify(o));
const body=createStellarAtlas().get('OR-17').bodies[0],goal=outposts(body)[0];
const start=moveSurface(goal.landing,Math.PI,7500/body.radiusM);
const crew=['deshmukh','mensah'].map(id=>({id}));
const target={...goal.landing,fr:goal.fr,en:goal.en,id:goal.id};
const options={body,...start,yaw:0,perks:{airless:true},crew};
const names=a=>a.map(m=>m.id);
const seats=a=>a.map(m=>m.mount);
const rifles=a=>a.map(m=>copy(m.rifle));
function expedition(config={}){
 const init={...options,...config};
 let site=createPlanetSite(init),saves=0;
 const resume=()=>{
  const checkpoint=copy(site.checkpoint());site.dispose();saves++;
  site=createPlanetSite({...init,checkpoint});
  assert.deepEqual(names(site.state.crew),names(init.crew));
  assert.deepEqual(seats(site.state.crew),seats(checkpoint.state.crew));
  assert.deepEqual(rifles(site.state.crew),rifles(checkpoint.state.crew));
 };
 const step=(seconds,input={})=>{for(let i=0;i<Math.round(seconds*20);i++)site.step(.05,input);};
 const c=id=>{const r=site.command(id);assert.ok(r.ok,id+' / '+r.reason);};
 const drive=testDrive({active:()=>site,resume,step,command:c});
 return {resume,step,c,drive,get site(){return site;},get saves(){return saves;},dispose:()=>site.dispose()};
}

function takeContract(c,step,site){
 const q=site.facilities.sites.find(q=>q.marker.id===goal.id);
 function walk(x,z,r=.32){
  const p=site.field.player;
  for(let i=0;i<680;i++){
   const a=x-p.x,b=z-p.z,d=Math.hypot(a,b);if(d<=r)break;
   step(.15,{yaw:Math.atan2(a,b),forward:Math.min(d/1.12,1),sprint:d>3});
  }
  if(Math.hypot(x-p.x,z-p.z)>r+.14)throw Error('Approach to station blocked '+[x-p.x,z-p.z]);
  step(.42);
 }
 const hike=(x,z,r)=>walk(q.x+x,q.z+z,r);
 c('leave');step(.65);
 hike(-2.95,-4.35,1.42);c('sitePower');step(1.85);
 hike(0,-5.27);c('siteHatch');step(1.02);hike(0,.7);
 if(q.signal)for(let i=0;i<2;i++){c('siteChannel');step(.75);}
 c('siteLog');step(1.52);c('postRecover');c('postStart');
 hike(0,-6.84);c('postTake');step(1.2);
 const door=site.motors.door('apc');walk(door.x,door.z,1.25);
 c('postStore');step(2.35);
 assert.equal(site.state.post.active.stage,'transit');
 c('board');step(.45);
}

test('M577 • accept remote freight and deliver it after a 15 km round trip through eighteen resumable tangent shifts',()=>{
 const trip=expedition(),{step,c,resume,drive}=trip;
 const weapons=rifles(trip.site.state.crew);
 drive.deploy();assert.equal(trip.site.state.role,'apc');
 assert.deepEqual(seats(trip.site.state.crew),[{unit:'apc',index:7},{unit:'apc',index:6}]);
 const initial=trip.site.state.apc.fuel;
 assert.ok(trip.site.navigate(target).ok);drive.drive();resume();
 const midway=trip.site.state.apc.fuel;
 assert.ok(trip.site.destination.arrived&&trip.site.land.away);
 assert.ok(trip.site.facilities.sites.some(q=>q.marker.id===goal.id));
 assert.ok(trip.site.state.traverse.metres>7460&&trip.site.state.traverse.shift===9);
 assert.ok(trip.site.state.crew.every(m=>m.aboard&&!m.down));
 assert.equal(trip.site.command('load').reason,'alignment');
 assert.equal(trip.site.canDepart().ok,false);
 assert.equal(trip.site.command('rescue').reason,'confirmRescue');
 // Do not confirm. The full return, with its original fuel, must be possible.
 const load=trip.site.state.apc.load;
 takeContract(c,step,trip.site);resume();
 assert.ok(trip.site.state.apc.load>load);
 c('routeMenu');c('routeFollow');drive.turn();drive.drive(true);
 assert.equal(trip.site.state.post.active.stage,'transit');assert.equal(trip.site.state.operations.length,0);
 assert.ok(!trip.site.land.away&&trip.site.nearby().home.distance<45);
 drive.park();
 const a=trip.site.motors.alignment();
 assert.ok(Math.abs(a.x)<.2&&Math.abs(a.yaw)<.08&&a.z>=8.5&&a.z<14);
 c('load');step(4);resume();step(18);resume();
 assert.equal(trip.site.motors.liftState.phase,'secured');
 drive.board();assert.ok(trip.site.canDepart().ok);
 const {state:s}=trip.site;
 assert.equal(s.apc.hp,300);assert.equal(s.recoveries,0);
 assert.ok(s.apc.fuel>0&&s.apc.fuel<midway&&midway<initial);
 assert.ok(s.traverse.metres>15000);assert.equal(s.traverse.shift,18);assert.ok(trip.saves>=22);
 const end=trip.site.departure();
 assert.ok(end.ok&&!end.lostAPC);assert.deepEqual(names(end.crew),names(crew));
 assert.deepEqual(rifles(end.crew),weapons);assert.deepEqual(seats(end.crew),seats(s.crew));
 assert.deepEqual(end.operations.map(a=>[a.id,a.task,a.action]),[[goal.id,'recover','success']]);
 assert.equal(end.apc.load,load);assert.equal(end.cargo.phase,'transit');assert.equal(end.apc.fuel,s.apc.fuel);
 assert.ok(end.journal.traverse.visited.includes(goal.id));
 trip.dispose();
});

test('Marine • walk and sprint 15 km, recover the original weapon and leave an active beacon in the remote register',()=>{
 const trip=expedition(),{step,c,resume}=trip;
 let site=trip.site;
 const sight=(p,yaw,range,radius,height)=>{
 const dx=Math.sin(yaw),dz=Math.cos(yaw);
 let distance=range;
 for(const box of site.chart.site.boxes){
  const [x0,y0,z0]=box.min,[x1,y1,z1]=box.max;
  if(y1<p.y+.05||y0>p.y+height||x1+radius<p.x-range||z1+radius<p.z-range||x0-radius>p.x+range||z0-radius>p.z+range)continue;
  const ax=(x0-radius-p.x)/(dx||1e-10),bx=(x1+radius-p.x)/(dx||1e-10);
  const az=(z0-radius-p.z)/(dz||1e-10),bz=(z1+radius-p.z)/(dz||1e-10);
  const low=Math.max(Math.min(ax,bx),Math.min(az,bz)),high=Math.min(Math.max(ax,bx),Math.max(az,bz));
  if(low<distance&&low<=high&&high>=0)distance=Math.max(0,low);
 }
 return distance;
};
function course(p,bearing){
 const distance=4,clearance=.43,height=1.69;
 let best=bearing,score=-1000;
 for(const i of [0,.16,-.16,.33,-.33,.5,-.5,.74,-.74,1,-1,1.3,-1.3,1.58,-1.58,2,-2,2.4,-2.4,Math.PI]){
  const yaw=bearing+i,open=sight(p,yaw,distance,clearance,height);
  const good=open-(1-Math.cos(i))*distance*.34;
  if(good>score){best=yaw;score=good;}
  if(score>=distance)break;
 }
 return best;
}
function march(maxTicks=22000){
 let last=0,stale=0,record=1e10;
 for(let i=0;i<maxTicks;i++){
  const p=site.field.player,r=site.destination;
  if(r.distance<1.38)return i;
  if(r.distance<record-.1){record=r.distance;stale=0;}else stale++;
  if(stale>95){
   throw Error('Stuck at '+r.distance);
  }
  const jump=stale>11&&p.grounded,yaw=course(p,r.localYaw);
  site.step(.1,{forward:1,sprint:true,yaw,jump});
  if(last!==site.state.traverse.shift){
   last=site.state.traverse.shift;
   resume();site=trip.site;
  }
 }
 throw Error('Not arrived, '+site.destination.distance);
}
 c('leave');step(.6);
 const rifle=site.field.arsenal.active,loaded=site.field.arsenal.rounds(rifle);
 c('dropWeapon');step(1.25);
 const dropped=copy(site.field.arsenal.dropped);assert.equal(dropped.length,1);
 site.navigate(target);march();
 assert.ok(site.destination.arrived&&site.land.away);
 assert.deepEqual(site.field.arsenal.dropped,dropped);
 c('beacon');resume();site=trip.site;
 const mark=site.landmarks().find(q=>q.kind==='beacon');assert.ok(mark);
 c('routeMenu');c('routeFollow');march();step(.86);resume();site=trip.site;
 const beacon=site.nearby().beacons[0],again=site.landmarks().find(q=>q.kind==='beacon');
 assert.ok(beacon.distance>7460&&beacon.charge>0&&beacon.charge<500);
 assert.ok(measureSurface(body,mark,again).distanceM<.001);
 assert.equal(site.state.traverse.shift,18);assert.ok(site.state.traverse.metres>14940);
 assert.deepEqual(site.field.arsenal.dropped,dropped);
 function pickup(){
 const q=site.field.arsenal.dropped[0],p=site.field.player;
 for(let i=0;i<36;i++){
  const d=Math.hypot(q.x-p.x,q.z-p.z),yaw=Math.atan2(q.x-p.x,q.z-p.z);
  site.step(.05,{yaw,pitch:-.65,forward:d>1.3?.63:0});
  if(site.nearby().action==='pickup'){c('use');step(1.42);break;}
 }
 if(!site.motors.access()){
  for(let i=0;i<40&&!site.motors.access();i++)site.step(.05,{yaw:site.destination.localYaw,forward:1});
  step(.32);
 }
 c('board');step(1);resume();site=trip.site;
}
 pickup();assert.ok(site.canDepart().ok);
 assert.equal(site.field.arsenal.dropped.length,0);
 assert.equal(site.field.arsenal.rounds(rifle),loaded);
 const dep=site.departure();assert.ok(dep.ok);trip.dispose();
 const revisit=expedition({checkpoint:copy(dep.journal)});
 assert.equal(revisit.site.nearby().beacons.length,1);
 const live=revisit.site.landmarks().find(q=>q.kind==='beacon');
 assert.ok(measureSurface(body,mark,live).distanceM<.001);
 revisit.dispose();
});

test('Lift, patient and probe • resumes before confirmation, during rescue and before reporting the stranded APC',()=>{
 const trip=expedition(),{step,c,resume,drive}=trip;
 drive.deploy();trip.site.navigate(target);drive.drive(false,5600);step(2.5,{brake:true});
 const vehicle=trip.site.chart.domain.where(trip.site.state.apc);
 const rounds=rifles(trip.site.state.crew);
 trip.site.team.hurt(trip.site.state.crew[0],110,'vehicle');
 c('leave');step(1.35);c('probe');step(.65);
 const startCharge=trip.site.survey.pups().charge;
 assert.ok(startCharge<100&&startCharge>98);
 assert.ok(siteActions(trip.site).some(a=>a.id==='rescue'&&a.enabled));
 assert.equal(trip.site.command('rescue').reason,'confirmRescue');resume();
 c('rescue');step(22);resume();
 assert.equal(trip.site.command('abandon').reason,'busy');
 assert.ok(trip.site.state.rescue.left>37&&trip.site.state.rescue.left<39);
 step(41);resume();assert.equal(trip.site.state.role,'ship');
 assert.ok(trip.site.state.crew.every(m=>m.aboard&&m.mount.unit==='main'));
 assert.equal(new Set(seats(trip.site.state.crew).map(p=>p.index)).size,2);
 const probe=trip.site.survey.pups();
 assert.ok(!probe.point&&probe.phase==='ready'&&probe.uses===1);
 assert.ok(startCharge-probe.charge>53&&startCharge-probe.charge<55);
 assert.equal(trip.site.canDepart().reason,'returnApc');
 assert.equal(trip.site.command('abandon').reason,'confirmAbandon');resume();
 assert.equal(trip.site.state.abandoned,false);c('abandon');resume();
 const dep=trip.site.departure();
 assert.ok(dep.ok&&dep.lostAPC&&dep.cargo===null&&dep.crew[0].down&&dep.crew[0].hp===0);
 assert.deepEqual(rifles(dep.crew),rounds);assert.deepEqual(names(dep.crew),names(crew));
 assert.equal(dep.journal.traverse.parked.length,1);trip.dispose();
 const revisit=expedition({crew:dep.crew,checkpoint:copy(dep.journal)});
 revisit.resume();const site=revisit.site;
 assert.equal(site.apc,null);
 const wreck=site.chart.domain.where(site.state.wreck);
 assert.ok(measureSurface(body,vehicle,wreck).distanceM<.05);
 revisit.dispose();
});

// Unit fixture for the unloaded part of the squad route. Only the test
// observer is moved in increments. The Marine still walks every metre.
function advanceObserver(trip,distance){
 const {site}=trip,q=moveSurface(start,0,distance/body.radiusM),p=site.field.player;
 Object.assign(p,site.land.current.project({...q,yaw:0,pitch:0}));
 p.y=site.chart.ground(p.x,p.z);trip.step(.1);
}
test('An independent synthetic follows on foot through unloaded cells, then recalls to his original unit',()=>{
 const trip=expedition({crew:[{id:'alden3'}]}),{step,c,resume}=trip;
 c('leave');step(.6);c('crewFollow');step(8.7);
 for(let i=1;i<=5;i++){advanceObserver(trip,i*790);resume();}
 const read=()=>trip.site.nearby().team.members[0];
 assert.ok(read().distance>3930);
 step(220);resume();
 const q=read();
 assert.ok(q.distance>2470&&q.distance<2510&&q.travel==='travel');
 assert.equal(trip.site.state.traverse.parked.length,1);
 step(414);resume();
 assert.ok(read().distance<3&&read().travel==='arrived');
 assert.equal(trip.site.state.traverse.parked.length,0);
 c('crewRecall');step(301);resume();
 assert.ok(read().distance>1600&&read().travel==='travel');
 step(421);resume();
 assert.deepEqual(seats(trip.site.state.crew),[{unit:'main',index:11}]);
 assert.ok(read().distance>3940&&read().travel==='aboard');
 assert.equal(trip.site.state.traverse.parked.length,0);trip.dispose();
});

test('Terrain changes and station supply survive unloading at 7.1 km and the departure register',()=>{
 const trip=expedition(),{step,c,resume}=trip;
 c('leave');step(.8);
 const outbound=()=>{for(let i=1;i<=9;i++)advanceObserver(trip,790*i);step(.95);};
 const inbound=()=>{
  for(let i=8;i>=1;i--){advanceObserver(trip,i*790);resume();}
  advanceObserver(trip,45);step(.4);resume();
 };
 const approach=(x,z,r=.09)=>{
  const p=trip.site.field.player;
  for(let i=0;i<500;i++){
   const a=x-p.x,b=z-p.z,d=Math.hypot(a,b);if(d<r)break;
   trip.site.step(.05,{forward:Math.min(.92,d*.97),yaw:Math.atan2(a,b)});
  }
  step(.35);assert.ok(Math.hypot(x-p.x,z-p.z)<r+.35);
 };
 outbound();resume();c('geologyMenu');
 for(let i=0;i<5&&trip.site.state.geology.target!=='drill';i++)c('geologyNext');
 const o=trip.site.nearby().deposits[0];assert.match(o.id,/^[np][xyz]\./);
 const p=trip.site.field.player,dx=o.x-p.x,dz=o.z-p.z;
 const near=[o.x-dx/o.distance*1.98,o.z-dz/o.distance*1.98];
 approach(...near);c('sample');step(1.38);resume();
 assert.equal(trip.site.survey.pack()[0].id,o.id);
 c('geologyExtract');step(4);resume();c('geologyBuild');step(1.2);resume();step(3);
 const rig=()=>trip.site.chart.site.boxes.filter(b=>b.id==='survey-rig/'+o.id);
 assert.equal(rig().length,1);c('geologySupply');step(1.45);resume();
 const delta=copy(trip.site.state.geology.deltas[0]);
 assert.deepEqual(delta,{id:o.id,stage:'built',air:0});
 inbound();
 assert.equal(rig().length,0);assert.equal(trip.site.geology.plan.pending,1);
 assert.ok(trip.site.landmarks().some(q=>q.kind==='survey'&&q.id.includes(o.id)));
 outbound();resume();
 assert.equal(rig().length,1);assert.deepEqual(trip.site.state.geology.deltas,[delta]);
 assert.ok(!trip.site.nearby().deposits.some(q=>q.id===o.id));
 approach(...near);assert.equal(trip.site.command('geologySupply').reason,'geoSpent');
 inbound();
 const hatch=trip.site.nearby().home;
 approach(hatch.x,26);approach(hatch.x,hatch.z,1.24);
 c('store');step(1.05);c('board');step(1.5);resume();
 const dep=trip.site.departure();assert.ok(dep.ok);
 assert.deepEqual(dep.journal.geology.deltas,[delta]);
 assert.deepEqual(dep.geology,{surveys:0,extractions:1,structures:1});
 trip.dispose();
 const revisit=expedition({checkpoint:copy(dep.journal)});
 revisit.resume();const site=revisit.site;
 assert.deepEqual(site.state.geology.deltas,[delta]);
 assert.deepEqual(site.departure().geology,{surveys:0,extractions:0,structures:0});
 revisit.dispose();
});

test('Parked APC, two occupants, probe, rifle and beacon wake at their original coordinates without a duplicate',()=>{
 const trip=expedition(),{step,c,resume,drive}=trip;
 drive.deploy();trip.site.navigate(target);drive.drive(false,5480);step(2.5,{brake:true});
 c('leave');step(1.35);c('dropWeapon');step(1.2);c('probe');step(.65);c('beacon');step(2.85);
 const manifest=()=>[trip.site.state.apc,trip.site.state.survey.beacons[0],trip.site.survey.pups().point,
   trip.site.field.arsenal.dropped[0]].map(q=>copy(trip.site.chart.domain.where(q)));
 const reference=manifest(),serial=copy(trip.site.field.arsenal.dropped[0]);
 const seatsBefore=seats(trip.site.state.crew);
 for(const d of [1320,570,45]){advanceObserver(trip,d);resume();}
 const remote=trip.site;
 assert.ok(remote.chart.domain.parked(remote.state.apc)&&remote.state.crew.every(m=>m.aboard));
 assert.equal(remote.command('crewRecall').reason,'crewDock');
 assert.ok(remote.nearby().vehicle.distance>1900);
 assert.equal(remote.landmarks().filter(q=>q.kind==='apc').length,1);
 c('routeMenu');
 for(let i=0;i<10&&remote.nearby().route.choice.kind!=='weapon';i++)c('routeNext');
 assert.equal(remote.nearby().route.choice.kind,'weapon');c('routeFollow');resume();
 assert.equal(trip.site.landmarks().filter(q=>q.kind==='route').length,1);
 assert.ok(trip.site.destination.distance>1900);
 assert.equal(trip.site.navigate({lat:90,lon:0}).reason,'routeInvalid');
 assert.ok(trip.site.destination.distance>1900);
 for(const d of [790,1580,2010]){advanceObserver(trip,d);resume();}
 const again=manifest(),here=trip.site;
 assert.equal(here.state.traverse.parked.length,0);
 assert.deepEqual(seats(here.state.crew),seatsBefore);assert.deepEqual(names(here.state.crew),names(crew));
 assert.equal(here.field.arsenal.dropped.length,1);assert.equal(here.state.survey.beacons.length,1);
 const item=here.field.arsenal.dropped[0];
 for(const k of ['id','weapon','time'])assert.equal(item[k],serial[k]);
 for(const [i,q] of again.entries()){
  assert.ok(measureSurface(body,reference[i],q).distanceM<.05,'Horizontal position '+i);
  assert.ok(Math.abs(reference[i].altitudeM-q.altitudeM)<.05,'Altitude '+i);
 }
 assert.equal(here.destination.kind,'route');assert.ok(here.destination.distance<25);
 c('routeClear');assert.equal(here.destination,null);
 assert.ok(!here.landmarks().some(q=>q.kind==='route'));trip.dispose();
});

// Active contracts share the same changing observer. Only the viewpoint
// is repositioned in this fixture to force a boundary mid-encounter.
function farContract(task){
 const trip=expedition(),{step,c,resume}=trip;
 c('leave');step(.6);
 for(let i=1;i<=9;i++)advanceObserver(trip,790*i);
 advanceObserver(trip,7500);step(.55);
 const station=()=>trip.site.facilities.sites.find(q=>q.marker.id===goal.id);
 function stand(x,z){
  const q=station(),p=trip.site.field.player;
  p.x=x+q.x;p.z=z+q.z;p.y=trip.site.chart.ground(p.x,p.z);step(.45);
 }
 stand(-2.95,-4.35);c('sitePower');step(1.85);
 stand(0,-5.27);c('siteHatch');step(1.02);
 stand(0,.7);if(station().signal)for(let i=0;i<2;i++){c('siteChannel');step(.75);}
 c('siteLog');step(1.52);c(task);c('postStart');
 if(task==='postSeal'){
  const b=trip.site.state.post.active.subject,q=station();
  stand(b.x-q.x,b.z-q.z-1.6);c('postIsolate');step(2);
 }else step(7.5);
 resume();return trip;
}

for(const task of ['postDefend','postSeal'])test(task+' • crossing the tangent during an accepted incident keeps the actors, timer and outcome coherent',()=>{
 const trip=farContract(task),{step,resume}=trip;
 let elapsed=trip.site.state.post.active.elapsed;
 for(const d of [7930,8710]){
  advanceObserver(trip,d);resume();
  const a=trip.site.state.post.active,post=trip.site.nearby().post;
  assert.ok(post.goal.distance>300&&post.goal.distance<1200);assert.ok(a.elapsed>elapsed);elapsed=a.elapsed;
  assert.equal(trip.site.field.enemies.length,task==='postDefend'?5:0);
  assert.ok(a.foes.every(e=>e.mid>e.y&&e.mid-e.y<1.3));
  assert.deepEqual(trip.site.state.operations,[]);
 }
 advanceObserver(trip,9530);resume();
 if(task==='postSeal'){
  const post=trip.site.nearby().post;
  assert.ok(post.goal.distance>1850&&post.goal.distance<2100);
  assert.equal(post.stage,'seal');step(110);resume();
 }
 const end=trip.site.state;
 assert.equal(end.operations.length,1);assert.equal(end.operations[0].action,'failed');
 assert.equal(end.operations[0].reason,task==='postSeal'?'postTime':'postRelay');
 assert.equal(end.post.active,null);assert.equal(trip.site.field.enemies.length,0);
 assert.equal(end.traverse.parked.length,0);trip.dispose();
});
