import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M577,UD4L,MOTORS} from '../src/spee/core/motor-pool.mjs';
import {armProfile} from '../src/spee/core/armory.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createPatrol} from '../src/spee/game/patrol.mjs';
import {at,planar,obstruction} from '../src/spee/game/patrol-chart.mjs';
import {inHull} from '../src/spee/game/patrol-surface.mjs';
import {helmetFeed} from '../src/spee/rendering/camera-view.mjs';
import {projectMap,readMapPoint,postLens,describeMessage} from '../src/spee/rendering/apc-command-display.mjs';

const clone=o=>JSON.parse(JSON.stringify(o));
function chair(options={}){
 let p=createPatrol({id:M577.id,...options});
 function cmd(action,arg){
  const r=p.command(action,arg);
  assert.ok(r.ok,[action,JSON.stringify(arg),r.reason].join(' · '));
 }
 function run(t,inspect){
  for(let n=0;n<Math.round(10*t);n++){p.step(.1);inspect?.(p);}
 }
 function reload(){
  const cp=clone(p.checkpoint());p=createPatrol({},cp);assert.deepEqual(clone(p.checkpoint()),cp);
 }
 const aboard=()=>{
  if(p.cargo)cmd('cargo');cmd('board');run(p.cargo?26:4);
  if(p.cargo){cmd('go');run(47);cmd('cargo');run(20);cmd('leave');run(4);cmd('walkTo','apc');run(8);}
  cmd('seat',2);run(4);assert.ok(p.post.active);
 };
 const post=(op,extra={})=>cmd('post',{op,...extra});
 return {get p(){return p;},cmd,run,reload,aboard,post,select:id=>post('select',{id}),read:()=>p.post.read()};
}

test('the console is seat-gated, handles empty rosters and respects the real command variants',()=>{
 const k=chair({crew:[]});
 assert.equal(k.p.command('post',{op:'focus'}).reason,'seat');
 k.aboard();assert.equal(k.p.command('post',{op:'focus'}).reason,'crew');
 assert.equal(k.p.command('order','sweep').reason,'crew');
 assert.equal(k.p.command('post',{op:'select',id:'unknown'}).reason,'crew');
 assert.equal(k.p.command('post',{op:'page',page:'x'}).reason,'unknown');
 for(const spec of MOTORS.filter(q=>q.shape==='apc'&&q.seats.some(d=>d.role==='commander'))){
  const p=createPatrol({id:spec.id,avp:true,trial:true});
  assert.equal(p.post.unit,'main');assert.equal(p.post.read().vehicle.hp,p.s.main.hp);
 }
 assert.equal(createPatrol({id:MOTORS.find(q=>q.shape==='tank').id}).post,null);
});

test('one marked sweep avoids hulls and buildings, waits for the hatch, survives save and recalls only its recipient',()=>{
 const k=chair();k.aboard();const id=k.p.s.crew[1].id;
 if(k.p.s.main.doorOpen){k.cmd('door');k.run(1);}
 k.select(id);k.post('page',{page:'map'});k.post('mark',{x:37,z:28});
 k.post('focus');k.cmd('order','sweep');k.run(.25);
 const m=()=>k.p.s.crew[1];
 assert.ok(m().aboard&&m().dest.turns.length>0&&k.p.s.main.door<.89);
 k.reload();assert.equal(k.read().selected,id);assert.ok(k.read().focus);
 const inspect=p=>{
  const a=m();
  if(!a.aboard){assert.ok(!inHull(a,p.s.main,M577));assert.ok(!obstruction(p.chart.boxes,a));}
  assert.ok(p.s.crew.every((o,n)=>n===1||o.mount?.unit==='main'));
 };
 k.run(4,inspect);k.reload();assert.ok(k.read().crew[1].pulse>95);
 k.run(18,inspect);assert.ok(planar(m(),{x:37,z:28})<.45);
 assert.equal(k.read().history.at(-1).kind,'arrived');
 assert.ok(k.read().crew[1].radio.strength<.75);
 assert.equal(k.read().crew.filter(o=>o.radio.video).length,1);
 k.cmd('order','cover');assert.equal(k.read().crew[1].order,'cover');
 k.cmd('order','rally');k.run(15,inspect);assert.ok(m().aboard);
 assert.equal(k.p.s.main.doorOpen,false);assert.equal(k.p.s.order,'hold');
});

test('simultaneous orders keep separate destinations, slots and rally completion',()=>{
 const k=chair();k.aboard();
 const [a,b,c]=k.p.s.crew;k.select(a.id);k.cmd('order','sweep');k.run(4);
 k.select(b.id);k.cmd('order','follow');k.run(2);assert.ok(b.dest.slot);
 k.select(c.id);k.cmd('order','evac');k.run(3);assert.ok(c.z<0);
 k.select(a.id);k.cmd('order','rally');
 k.select(b.id);k.cmd('order','hold');assert.equal(k.p.s.order,'rally');k.run(9);
 assert.ok(a.aboard&&!b.aboard&&!c.aboard&&k.p.s.crew[3].aboard);
 assert.equal(k.p.s.order,'hold');assert.equal(k.p.s.main.doorOpen,false);
 assert.equal(k.p.s.crew.filter(m=>m.order==='hold').length,3);
 k.select(null);k.cmd('order','rally');k.run(5);
 assert.ok(k.p.s.crew.every(m=>m.aboard));
 assert.equal(new Set(k.p.s.crew.map(m=>m.mount.index)).size,4);
});

test('a point is checked twice and a failed manoeuvre cannot unseat anyone',()=>{
 const k=chair();k.aboard();
 const mark=(x,z)=>k.p.command('post',{op:'mark',x,z});
 for(const [x,z] of [[0,0],[28,26],[80,9],[NaN,7],[12,Infinity]])assert.equal(mark(x,z).reason,'blocked');
 k.post('mark',{x:8,z:14});const v=k.p.s.main;v.speed=5;
 assert.equal(k.p.command('order','sweep').reason,'stop');v.speed=0;
 k.p.chart.boxes.push({mat:'block',min:[7,0,13],max:[10,4,15]});
 assert.equal(k.p.command('order','sweep').reason,'blocked');
 assert.ok(k.p.s.crew.every(m=>m.aboard));assert.ok(k.read().mark);
 k.post('clear');assert.equal(k.read().mark,null);
});

test('nested APC receives four independently posed helmets and can recall into either craft',()=>{
 const k=chair({id:UD4L.id});k.aboard();
 assert.ok(k.read().crew.every(m=>m.radio.cause==='transport'));
 k.cmd('order','sweep');k.run(.3);k.reload();k.run(13);
 const frames=k.read().crew.map((m,i)=>{
  assert.ok(m.radio.video&&m.radio.online);
  const a=helmetFeed({mates:k.p.s.crew},i);assert.equal(a.id,m.id);assert.ok(Math.abs(a.position[0]-m.x)<.3);return a;
 });
 assert.equal(new Set(frames.map(f=>f.position.join('_'))).size,4);
 k.select(frames[0].id);k.cmd('order',{order:'rally',unit:'main'});k.run(12);
 assert.equal(k.p.s.crew[0].mount?.unit,'main');
 k.select(null);k.cmd('order','rally');k.run(10);k.reload();
 assert.ok(k.p.s.crew.every(m=>m.mount?.unit==='apc'));
 assert.ok(k.read().crew.every(m=>!m.radio.video&&m.radio.cause==='intercom'));
});

test('silent channels conceal live telemetry and ignore new orders until restored',()=>{
 const k=chair({crew:[{id:'alden3',name:'ALDEN-3'},{id:'lindholm',name:'Henrik Lindholm',hp:64}]});
 k.aboard();k.cmd('order','sweep');k.run(10);
 const [synth,human]=k.read().crew;
 assert.equal(synth.pulse,null);assert.equal(synth.breathing,null);assert.equal(human.hp,64);assert.ok(human.pulse>75);
 k.select(human.id);const crew=()=>k.p.s.crew[1];
 const nominal=k.read().crew[1].radio.strength;
 k.p.s.weather=1.4;assert.ok(k.read().crew[1].radio.strength<nominal);
 k.p.s.main.systems.sensors=0;k.run(.4);
 const silent=k.read().crew[1];
 assert.equal(silent.radio.online,false);assert.equal(silent.radio.video,false);assert.ok(silent.last);
 assert.ok(!['x','hp','order','pulse','rounds','range'].some(key=>key in silent));
 assert.equal(k.p.command('order','rally').reason,'noLink');assert.equal(crew().order,'sweep');
 crew().x=300;k.run(.6);assert.deepEqual(k.read().crew[1].last,silent.last);
 k.p.s.main.systems.sensors=100;assert.equal(k.read().crew[1].radio.cause,'range');
 k.reload();Object.assign(crew(),{x:1,y:0,z:13});k.run(.4);
 assert.equal(k.read().history.at(-1).kind,'restored');
 crew().down=true;k.run(.4);assert.equal(k.read().crew[1].radio.cause,'down');
 k.select(null);k.cmd('order','hold');
 assert.equal(k.p.s.crew[0].order,'hold');assert.equal(crew().order,'sweep');
 assert.ok(k.read().history.some(a=>a.kind==='nack'&&a.id===human.id));
});

test('jammer blocks external radio and APC contacts while retaining the local intercom',()=>{
 const k=chair();k.aboard();
 const count=k.read().contacts.length;assert.ok(count>0);
 const src=k.p.s.crew[0];k.select(src.id);k.cmd('order','sweep');k.run(10);
 const j=k.p.field.instrumentRig.items.find(o=>o.id==='jammer');
 j.point={x:0,y:0,z:1};j.charge=100;
 const a=k.read();assert.ok(a.vehicle.jammed);
 assert.ok(a.crew[1].radio.online);assert.equal(a.crew[0].radio.cause,'jammer');
 assert.equal(a.contacts.length,0);
 j.charge=0;assert.equal(k.read().contacts.length,count);
 k.p.field.enemies.find(e=>e.id===k.read().contacts[0].id).hp=0;
 assert.equal(k.read().contacts.length,count-1);
});

test('sweep spends real rifle ammunition in line of sight, reloads from finite stores and reports hits',()=>{
 const k=chair({crew:[{id:'mensah',name:'Kwame Mensah'}]});k.aboard();
 k.cmd('order','sweep');k.run(11);
 const c=()=>k.p.s.commandPost.channels[0];
 c().rounds=1;c().reserve=3;
 k.cmd('exercise');k.run(.1);
 const first=k.read().crew[0];assert.equal(first.rounds,0);assert.ok(first.reloading>0);assert.equal(first.reserve,3);
 const shot=k.p.drain().find(e=>e.key==='crewShot');
 assert.equal(shot.id,'mensah');assert.equal(shot.weapon,'m41a_pulse_rifle');assert.ok(shot.hit);
 assert.ok(planar(shot.from,shot.end)<=24);assert.equal(k.p.s.drones[0].hp,71);
 k.reload();k.run(5);
 assert.equal(k.p.s.drones[0].hp,44);assert.equal(c().rounds+c().reserve,0);
 k.run(3);assert.equal(k.p.s.drones[0].hp,44);assert.ok(k.read().history.some(a=>a.kind==='empty'));
 k.cmd('exercise');k.cmd('order','rally');k.run(8);k.cmd('service');
 assert.equal(c().rounds,armProfile(shot.weapon).magCapacity);
 assert.equal(k.p.command('service').reason,'stock');
});

test('a building hides drill targets and stops rifle shots through walls',()=>{
 const k=chair({crew:[{id:'deshmukh'}]});k.aboard();k.cmd('order','sweep');k.run(11);
 const round=k.read().crew[0].rounds;
 k.p.chart.site.boxes.push({mat:'block',min:[-16,0,27],max:[16,6,29]});
 k.cmd('exercise');k.run(3);
 assert.ok(!k.read().contacts.some(a=>a.kind==='drone'));assert.equal(k.read().crew[0].rounds,round);
 assert.equal(k.p.s.drones[0].hp,80);
});

test('map projection and its inverse agree after rotation, sight line follows the selected physical monitor',()=>{
 for(const yaw of [0,.28,-1.7,Math.PI]){
  const v={x:21,y:0,z:-5,yaw},t=at(v,13,0,24);
  const a=projectMap(v,t);assert.ok(a.x<.5&&a.y<.5);
  assert.ok(planar(t,readMapPoint(v,a.x,a.y))<1e-10);
 }
 const k=chair();k.aboard();const seat=k.p.s.player.local;
 k.post('focus');const lenses=[];
 for(const m of k.p.s.crew){k.select(m.id);lenses.push(postLens(k.p.post.state,seat,1.56));}
 assert.ok(lenses[0].zoom&&lenses[0].yaw>lenses[1].yaw&&lenses[0].pitch>lenses[2].pitch);
 k.cmd('order','sweep');
 const p=k.read(),line=p.history.at(-1);
 assert.match(describeMessage(p,line,'fr'),/Reçu/);assert.match(describeMessage(p,line,'en'),/Copy/);
});

test('old saves initialise the station, forged ammunition, histories, channels and orders are rejected',()=>{
 const k=chair();k.aboard();const cp=clone(k.p.checkpoint());delete cp.state.commandPost;
 const old=createPatrol({},cp);assert.equal(old.post.read().crew.length,k.p.s.crew.length);
 for(const edit of [
  p=>p.channels[0].reserve=9999,p=>p.channels[1].id='unowned',p=>p.channels[0].last={x:2},
  p=>p.history.push({kind:'false'}),p=>p.page='unknown',p=>p.selected='unknown',p=>p.mark={x:Infinity,y:0,z:0}
 ]){
  const bad=clone(k.p.checkpoint());edit(bad.state.commandPost);
  assert.throws(()=>createPatrol({},bad),/Invalid APC command station/);
 }
});

test('simulator staffs four cameras while career patrol respects the assigned squad',()=>{
 for(const id of [M577.id,UD4L.id]){
  const trial=createCareer({},null,{exercise:true});
  const result=trial.duty.launch(id);
  assert.ok(result.ok);assert.equal(new Set(result.patrol.s.crew.map(m=>m.id)).size,4);
 }
 const career=createCareer();const ids=career.setSquad(['lindholm']);
 assert.deepEqual(career.duty.launch(UD4L.id).patrol.s.crew.map(m=>m.id),ids);
});
