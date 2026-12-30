// V217 — The three field machines: rules, hands, seats, squad, winch, saves, motor pool. No browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {createHubSite,createMissionSite} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {fixtures,factsOf,workFixture} from '../src/spee/game/aboard.mjs';
import {createAutopilot} from '../src/spee/game/autopilot.mjs';
import {t} from '../src/spee/game/text.mjs';
import {RIDES,RIDE_IDS,createRide,stepRide,strikeRide,spotOf,localOf,girth,readPark,readUnit,carries,fit,parkSpot,pointsOf,CAN_LITRES,PALLET_PAY} from '../src/spee/game/vehicles.mjs';
const all=Object.values(MISSIONS),ground=all.find(m=>m.vehicle&&carries(m)),flat=()=>0,free=v=>(dx,dz)=>{v.x+=dx;v.z+=dz;return false;};
// One creature borrowed from another ground: the machines are tried without a crowd.
const donor=()=>{for(const m of all){const e=createFieldOperation({mission:m,seed:5}).enemies.find(q=>['drone','warrior'].includes(q.kind));if(e)return e;}throw Error('no creature');};let foe=null;const launch=(id,more={})=>{const op=createFieldOperation({mission:ground,seed:41,squad:['zielinski','marceau','mensah'],ride:{id},...more});foe=donor();op.enemies.length=0;return op;};
const face=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z),run=(op,n,i={})=>{for(let k=0;k<n&&op.status==='active';k++)op.step(.03,typeof i==='function'?i(k):i);};
// Stand before a point of the machine, eyes on it.
const stand=(op,kind,test=()=>true)=>{const v=op.vehicle,p=op.player,q=pointsOf(v,{carry:p.carry}).find(k=>k.kind===kind&&test(k)),out=Math.abs(q.at[0])>.6?[Math.sign(q.at[0])*(RIDES[v.id].size[0]/2+.75),q.at[2]]:[q.at[0],Math.sign(q.at[2])*(RIDES[v.id].size[1]/2+.75)],w=spotOf(v,out),t=spotOf(v,[q.at[0],q.at[2]]);Object.assign(p,{x:w.x,z:w.z,y:op.site.ground(w.x,w.z),vx:0,vz:0});return {yaw:face(p,t),pitch:Math.atan2(v.y+q.at[1]-p.y-1.6,Math.hypot(t.x-p.x,t.z-p.z))};};
const enter=(op,seat)=>{const a=stand(op,'door',q=>q.seat===(seat==='gun'?'bay':seat));run(op,1,a);assert.equal(op.player.prompt,'vh_in_'+seat);run(op,1,{...a,use:true,usePressed:true});assert.equal(op.player.vehicle,false,'climbing in takes time');run(op,40,a);assert.equal(op.player.vehicle,true);assert.equal(op.player.seat,seat);};

test('three machines, three trades, no borrowed name',()=>{
 assert.deepEqual(RIDE_IDS,['skerry','cairn','burro']);const {skerry:s,cairn:c,burro:b}=RIDES;assert.ok(s.top>c.top&&c.top>b.top);assert.ok(c.hull>b.hull&&b.hull>s.hull);assert.ok(s.noise<c.noise);assert.ok(c.rounds&&!s.rounds&&!b.rounds);assert.ok(b.cable&&!s.cable&&!c.cable);assert.ok(s.seats.sensor&&c.seats.gun&&c.bay.length>=2);
 for(const R of Object.values(RIDES))assert.ok(!/M577|UD-?4|P-?5000|577/i.test(JSON.stringify(R)));
});
test('handling: thrust, limit, slope, lean, handbrake, empty tank',()=>{
 const top={};for(const id of RIDE_IDS){const v=createRide({id},{x:0,z:0});v.on=true;for(let i=0;i<900;i++)stepRide(v,{forward:1},.03,flat,free(v));top[id]=v.speed;assert.ok(v.speed<RIDES[id].top&&v.speed>RIDES[id].top*.6,id+' '+v.speed);assert.ok(v.fuel<RIDES[id].tank);const y=v.yaw;for(let i=0;i<40;i++)stepRide(v,{forward:1,side:1},.03,flat,free(v));assert.ok(v.yaw>y,'positive side turns left');assert.ok(v.roll>.005,'the hull leans out');for(let i=0;i<400;i++)stepRide(v,{brake:true},.03,flat,free(v));assert.equal(v.speed,0);}
 assert.ok(top.skerry>top.cairn&&top.cairn>top.burro);
 const up=createRide({id:'burro'},{x:0,z:0}),dn=createRide({id:'burro'},{x:0,z:0}),hill=(x,z)=>z*.2;up.on=dn.on=true;dn.yaw=Math.PI;for(let i=0;i<200;i++){stepRide(up,{forward:1},.03,hill,free(up));stepRide(dn,{forward:1},.03,hill,free(dn));}assert.ok(dn.speed>up.speed+1,'a slope is felt');assert.ok(up.pitch<-.05,'nose up on the climb');
 const dry=createRide({id:'skerry',fuel:0},{x:0,z:0});for(let i=0;i<60;i++)stepRide(dry,{forward:1},.03,flat,free(dry));assert.equal(dry.speed,0);
 const wet=createRide({id:'skerry'},{x:0,z:0}),sec=createRide({id:'skerry'},{x:0,z:0});for(const [v,w] of [[wet,true],[sec,false]]){v.on=true;for(let i=0;i<200;i++)stepRide(v,{forward:1},.03,flat,free(v));for(let i=0;i<20;i++)stepRide(v,{forward:1,side:1,wet:w},.03,flat,free(v));}assert.ok(Math.abs(wet.slip)>Math.abs(sec.slip),'wet ground lets go sooner');
});
test('a blow breaks the part it lands on, and a broken part is felt',()=>{
 const v=createRide({id:'cairn'},{x:0,z:0});assert.equal(strikeRide(v,30,{x:0,z:9},.2).zone,'engine');assert.equal(strikeRide(v,30,{x:0,z:9},.6).zone,'glass');assert.equal(strikeRide(v,30,{x:6,z:-3},.1).zone,'wheel');assert.ok(v.engine<100&&v.glass<100);assert.equal(v.wheels.filter(w=>w<100).length,1);assert.equal(strikeRide(v,30,null).inside,0,'closed armour');assert.ok(strikeRide(createRide({id:'skerry'},{x:0,z:0}),30,null).inside>0,'open frame');
 const sick=createRide({id:'cairn',engine:20,wheels:[10,100,100,100,100,100,100,100]},{x:0,z:0}),ok=createRide({id:'cairn'},{x:0,z:0});for(const q of [sick,ok]){q.on=true;for(let i=0;i<300;i++)stepRide(q,{forward:1},.03,flat,free(q));}assert.ok(sick.speed<ok.speed*.8);assert.ok(Math.abs(sick.yaw)>.05,'a flat pulls to its side');
 const [x,z]=localOf({x:3,z:4,yaw:.7},spotOf({x:3,z:4,yaw:.7},[1.2,-2]));assert.ok(Math.abs(x-1.2)<1e-9&&Math.abs(z+2)<1e-9);assert.ok(Math.abs(girth(v,{x:0,z:20})-RIDES.cairn.size[1]/2)<.01);
});
test('doors, seats and squad: everybody walks in and out',()=>{
 const op=launch('cairn');enter(op,'drive');run(op,260);assert.equal(op.mates.filter(m=>m.aboard).length,3);assert.deepEqual(new Set(op.mates.map(m=>m.place)),new Set(['gun','bay1','bay2']));
 run(op,60,{forward:1});assert.ok(op.vehicle.speed>3);const away=Math.hypot(op.mates[0].x-op.vehicle.x,op.mates[0].z-op.vehicle.z);assert.equal(away,0);
 run(op,1,{use:true,usePressed:true});assert.equal(op.player.vehicle,true,'no jumping off at speed');assert.ok(op.drain().some(e=>e.type==='rideMoving'));run(op,120,{jump:true});
 run(op,1,{seat:true});assert.equal(op.player.seat,'gun');assert.ok(op.mates.some(m=>m.place==='drive'),'the one displaced takes the wheel');const z=op.vehicle.z;run(op,60,{forward:1});assert.ok(op.vehicle.z>z+1,'and drives where asked');run(op,90,{jump:true});
 run(op,1,{use:true,usePressed:true});run(op,140);assert.equal(op.player.vehicle,false);assert.equal(op.mates.filter(m=>m.aboard).length,0);
 const small=launch('skerry');enter(small,'drive');run(small,260);assert.equal(small.mates.filter(m=>m.aboard).length,1,'the scout has one other seat');
 const top=launch('cairn');enter(top,'gun');run(top,260);assert.ok(top.mates.some(m=>m.place==='drive'),'an empty wheel is taken first');const t0=top.vehicle.speed;run(top,40,{forward:1});assert.ok(top.vehicle.speed>t0+1);
 const alone=launch('cairn',{squad:[]});enter(alone,'gun');const z0=alone.vehicle.z;run(alone,60,{forward:1});assert.ok(Math.abs(alone.vehicle.z-z0)<.2,'nobody at the wheel');
});
test('the turret traverses, heats and changes belts; the dish paints what it sweeps',()=>{
 const op=launch('cairn',{squad:[]});enter(op,'gun');const v=op.vehicle,yaw=v.yaw+1.5;run(op,5,{yaw,pitch:0});assert.ok(Math.abs(v.gun-yaw)>.5,'motor, not magic');run(op,40,{yaw,pitch:0});assert.ok(Math.abs(v.gun-yaw)<.02);
 const e=foe;op.enemies.push(e);Object.assign(e,{x:v.x+Math.sin(yaw)*14,z:v.z+Math.cos(yaw)*14,hp:60,hidden:false,climb:0});e.y=op.site.ground(e.x,e.z);const aim=()=>({yaw:Math.atan2(e.x-v.x,e.z-v.z),pitch:Math.atan2(e.mid-(v.y+3.05),Math.hypot(e.x-v.x,e.z-v.z)),fire:true});run(op,60,aim);assert.ok(e.hp<60,'rounds go where the barrels point');
 run(op,200,{yaw,fire:true});assert.ok(op.drain().some(q=>q.type==='rideHeat'));const left=v.rounds;run(op,120,{yaw});run(op,1,{yaw,reload:true});run(op,100,{yaw});assert.equal(v.rounds,RIDES.cairn.rounds);assert.ok(left<v.rounds&&v.belts===2);
 const s=launch('skerry',{squad:[]});enter(s,'sensor');const h=foe;s.enemies.push(h);Object.assign(h,{x:s.vehicle.x,z:s.vehicle.z+60,hp:50,hidden:false,moving:0});run(s,90,()=>({yaw:face(s.vehicle,h),fire:true}));assert.ok(h.spot>s.time);assert.ok(s.tracker().some(b=>!b.friend&&b.d>40));
});
test('fuel is a can carried by hand, repairs are made at the broken part',()=>{
 const op=launch('burro',{ride:{id:'burro',fuel:60,engine:40,wheels:[100,20]},squad:[]}),v=op.vehicle,p=op.player;let a=stand(op,'filler');run(op,1,a);assert.equal(p.prompt,'vh_needcan');
 a=stand(op,'can');run(op,1,{...a,use:true,usePressed:true});assert.equal(p.carry,'can');assert.equal(v.cans,RIDES.burro.cans-1);a=stand(op,'filler');run(op,60,{...a,use:true,fire:true});assert.equal(p.carry,'can','it takes its time');assert.equal(p.shots,0,'no firing with a can in hand');run(op,70,{...a,use:true});assert.equal(p.carry,null);assert.ok(Math.abs(v.fuel-(60+CAN_LITRES))<1);
 const kits=v.kits;a=stand(op,'wheel');run(op,1,a);assert.equal(p.prompt,'vh_fix_wheel');run(op,110,{...a,use:true});assert.equal(v.wheels[1],100);a=stand(op,'engine');run(op,1,a);run(op,140,{...a,use:true});assert.equal(v.engine,100);assert.equal(v.kits,kits-2);
});
test('the winch: hook in hand, cable, lever, bed, then pay',()=>{
 const op=launch('burro',{squad:[]}),v=op.vehicle,p=op.player,q=op.rig.pallets[0];assert.equal(op.rig.pallets.length,3);const h=spotOf(v,[0,-10]);Object.assign(q,{x:h.x,z:h.z});
 let a=stand(op,'hook');run(op,1,{...a,use:true,usePressed:true});assert.equal(p.carry,'hook');p.x=v.x;p.z=v.z-40;run(op,2,{});assert.ok(Math.hypot(p.x-v.x,p.z-v.z)<=RIDES.burro.cable+RIDES.burro.size[1]/2+.2,'the cable has an end');
 Object.assign(p,{x:q.x+1.4,z:q.z,y:op.site.ground(q.x,q.z)});a={yaw:face(p,q),pitch:-.4};run(op,1,a);assert.equal(p.prompt,'vh_hitch');run(op,45,{...a,use:true});assert.equal(v.hitch,q.id);
 a=stand(op,'winch');run(op,1,a);assert.equal(p.prompt,'vh_winch');run(op,40,{...a,use:true});assert.equal(q.state,'hooked','it comes at the pace of the drum');run(op,240,{...a,use:true});assert.equal(q.state,'bed');assert.equal(v.load,1);
 assert.equal(op.result().ride.salvage,1);v.x+=60;assert.equal(op.result().ride.salvage,0,'what is left far away stays there');
 const s=launch('skerry',{squad:[]}),w=s.rig.pallets[0];Object.assign(s.player,{x:w.x+1.4,z:w.z,y:s.site.ground(w.x,w.z)});run(s,1,{yaw:face(s.player,w)});assert.equal(s.player.prompt,'vh_heavy');
});
test('claws reach the hull, the hull gives, nobody is locked inside',()=>{
 const op=launch('skerry',{squad:['zielinski']}),v=op.vehicle;enter(op,'drive');run(op,120);const e=foe;op.enemies.push(e);Object.assign(e,{x:v.x+3,z:v.z,hp:900,hidden:false,awake:true,climb:0});const hp=v.hp;run(op,200);assert.ok(v.hp<hp);v.hp=1;for(let i=0;i<400&&!v.lost;i++)run(op,1);assert.equal(v.lost,true);assert.equal(op.player.vehicle,false);assert.equal(op.mates.filter(m=>m.aboard).length,0);assert.equal(op.result().ride.lost,true);assert.deepEqual(pointsOf(v),[]);
});
test('checkpoint keeps the machine where it stands; older ones still open',()=>{
 const op=launch('burro');Object.assign(op.vehicle,{x:4,z:-30,yaw:1,fuel:33,engine:61});op.rig.pallets[1].state='bed';const cp=JSON.parse(JSON.stringify(op.checkpoint())),b=createFieldOperation({mission:ground,resume:cp,squad:['zielinski']});assert.equal(b.vehicle.id,'burro');assert.deepEqual([b.vehicle.x,b.vehicle.z,b.vehicle.yaw,b.vehicle.engine],[4,-30,1,61]);assert.ok(Math.abs(b.vehicle.fuel-33)<.01);assert.equal(b.vehicle.load,1);
 delete cp.ride;const old=createFieldOperation({mission:ground,resume:cp});assert.ok(old.vehicle&&!old.rig,'a checkpoint from before keeps its own vehicle');assert.equal(createFieldOperation({mission:ground,resume:cp,ride:{id:'cairn'}}).vehicle.id,'cairn');assert.equal(createFieldOperation({mission:ground,ride:false}).vehicle,null);
});
test('motor pool: a key, a hose, a torch; the career remembers',()=>{
 const c=createCareer({name:'Petrel'});for(const s of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(s);assert.equal(c.motorPool().pick,'cairn');const list=()=>fixtures('C',c),by=id=>list().find(q=>q.id===id);
 for(const id of ['ride:skerry','ride:cairn','ride:burro','ridefuel','ridefix']){const q=by(id);assert.ok(q&&q.hold>=.4,id+' is a gesture');assert.ok(Number.isFinite(q.x+q.y+q.z));}
 assert.equal(factsOf(c,by('ride:cairn')).state,'on');assert.equal(workFixture(c,by('ride:burro')).ok,true);assert.equal(c.motorPool().pick,'burro');assert.equal(workFixture(c,by('ridefuel')).ok,false,'a full tank takes nothing');
 const m=c.missions().find(e=>e.available&&carries(e.mission)).mission;assert.ok(c.accept(m.id).ok);const o=c.fieldOptions();assert.equal(o.ride.id,'burro');const op=createFieldOperation(o);assert.equal(op.vehicle.id,'burro');Object.assign(op.vehicle,{fuel:50,hp:RIDES.burro.hull*.5});op.rig.pallets.forEach(q=>q.state='bed');Object.assign(op.vehicle,{x:op.site.exit.x+9,z:op.site.exit.z+4});
 c.recordCheckpoint(op.checkpoint());assert.equal(workFixture(c,by('ride:skerry')).ok,false,'the machine is on the ground');assert.equal(createCareer({},JSON.parse(JSON.stringify(c.save()))).fieldOptions().resume.ride.id,'burro');
 const req=c.state.wallet.req,r=c.finish({...op.result(),ok:true,choices:Object.fromEntries(m.objectives.filter(q=>q.type==='choice').map(q=>[q.stage,q.options[0][0]]))});assert.equal(r.salvage,3*PALLET_PAY);assert.ok(c.state.wallet.req>=req+3*PALLET_PAY);const u=c.motorPool().units.burro;assert.ok(u.hull<60&&u.fuel<70&&u.fix>0&&u.fill>0);
 const back=createCareer({},JSON.parse(JSON.stringify(c.save())));assert.deepEqual(back.motorPool(),c.motorPool());assert.equal(workFixture(c,by('ridefix')).ok,true);assert.equal(workFixture(c,by('ridefuel')).ok,true);assert.equal(c.motorPool().units.burro.state,100);
 const old=c.save();delete old.park;assert.equal(createCareer({},old).motorPool().pick,'cairn');assert.deepEqual(readPark({pick:'x',units:{burro:{hull:'a',fuel:-4,wheels:null}}}).units.burro,{...readUnit('burro'),fuel:0});assert.equal(fit(readUnit('cairn',{hull:10})),false);
});
test('the board, the hose and the torch are within reach on deck C',()=>{
 const c=createCareer({name:'Petrel'});for(const id of ['ride:skerry','ride:cairn','ride:burro','ridefuel','ridefix']){const s=createHubSite('C'),list=fixtures('C',c),w=createWalker(s,{fixtures:list}),q=list.find(k=>k.id===id),p=w.player;Object.assign(p,{x:q.x+Math.sin(q.yaw)*1.15,z:q.z+Math.cos(q.yaw)*1.15});for(let i=0;i<4;i++){w.step(.03,{yaw:face(p,q),pitch:Math.atan2(q.y-1.66,Math.hypot(q.x-p.x,q.z-p.z))});w.work(.03,{});}assert.equal(p.device?.id,id);}
});
test('it goes only where it can roll, and starts on free ground',()=>{
 assert.ok(all.filter(carries).length>=6);assert.ok(all.filter(m=>m.homageSite||m.archiveIsolated).every(m=>!carries(m)));assert.equal(carries(MISSIONS.E03),false,'an order that names its own vehicle keeps it');assert.ok(all.filter(m=>m.env!=='surface'&&!m.vehicle).every(m=>!carries(m)));
 for(const m of all.filter(carries))for(const id of RIDE_IDS){const s=createMissionSite(m,77),q=parkSpot(s,{id}),l=RIDES[id].size[1];for(let k=-l/2;k<l/2+8;k+=.5){const x=q.x+Math.sin(q.yaw)*k,z=q.z+Math.cos(q.yaw)*k;assert.ok(!s.boxes.some(b=>x+1>b.min[0]&&x-1<b.max[0]&&z+1>b.min[2]&&z-1<b.max[2]),`${m.id} ${id} ${k}`);}}
 for(const m of all.filter(m=>m.homageSite&&m.vehicle)){const op=createFieldOperation({mission:m});assert.ok(op.vehicle&&!op.rig);}
});
test('a machine parked in the way does not stop the mission',()=>{
 const op=createFieldOperation({mission:ground,seed:12,squad:['zielinski','marceau','mensah'],ride:{id:'cairn'}}),drive=createAutopilot(op,{immortal:true});for(let i=0;i<26000&&op.status==='active';i++)drive(.05);assert.equal(op.status,'complete');
});
test('words exist in both languages, and none of them belongs to the workshop',()=>{
 const src=['src/spee/game/vehicles.mjs','tools/spee-preview/vehicles-mode.mjs'].map(f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')).join('\n'),used=new Set([...src.matchAll(/'(vh_[a-z0-9_]*[a-zA-Z0-9])'/g)].map(q=>q[1]));for(const k of ['drive','gun','bay','sensor'])for(const a of ['vh_in_','vh_how_','vh_seat_'])used.add(a+k);for(const k of ['wheel','engine','hull'])used.add('vh_fix_'+k);for(const id of RIDE_IDS){used.add('vh_role_'+id);used.add('vh_role2_'+id);}for(const k of ['vh_down','vh_sound'])used.delete(k);
 for(const k of used){const pair=[t(k,'fr'),t(k,'en')];assert.ok(pair.every(q=>q&&q!==k),k);assert.ok(!/TODO|debug|prototype|1TO1|placeholder|fixture/i.test(pair.join(' ')),k);}
});
test('V218 with V217: a full hand grabs nobody, and nobody is towed behind a machine',()=>{
 const op=launch('cairn'),p=op.player,m=op.mates[0],near=()=>Object.assign(m,{hp:0,down:1,x:p.x,z:p.z-1});op.command('hold');near();
 p.carry='can';op.step(.05,{yaw:0,pitch:0,drag:true});assert.equal(op.body.s.drag,null);p.carry=null;near();op.step(.05,{yaw:0,pitch:0,drag:true});assert.equal(op.body.s.drag,m.id);
 p.vehicle=true;p.seat='drive';op.step(.05,{yaw:0,pitch:0,care:true});assert.equal(op.body.s.drag,null);assert.equal(op.body.s.care??null,null);});
