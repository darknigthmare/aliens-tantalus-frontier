import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSilentColonySixSectorDeck} from '../../src/spee/core/collision.mjs';
import {clearLine} from '../../src/spee/game/site.mjs';
import {contactPrompt,enemyCall,encounterReport} from './enemy-panel.mjs';
import {hostilePose,xenoPose} from '../../src/spee/rendering/enemy-action.mjs';
import {MISSIONS,missionById,TRAINING,crisisMission,AVP_MISSION} from '../../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../../src/spee/game/field-sim.mjs';
const op=(id,extra={})=>createFieldOperation({mission:missionById(id)??TRAINING.find(q=>q.id===id),seed:79,...extra});
const run=(o,s,input={},dt=.05)=>{for(let i=0;i<Math.round(s/dt);i++)o.step(dt,input);};
const place=(o,x,z)=>Object.assign(o.player,{x,z,y:o.site.ground(x,z),vx:0,vz:0,vy:0});
const arena=(threat,opts={},extra={})=>{
 const boxes=opts.boxes??[],doors=opts.doors??[],vents=opts.vents??[];
 const spawn={x:0,z:0},exit={x:-9,z:17},rooms=opts.rooms??[{id:'pad',kind:'pad',x:0,z:0},{id:'r1',kind:'admin',x:0,z:8},{id:'r2',kind:'service',x:9,z:12}];
 const mission={...missionById('ch02-silent-colony'),kind:'training',hazard:'clear',id:'patrol-surface',
  objectives:[{id:'aim',type:'use',stage:'aim',fr:'Essai',en:'Trial'}],threat};
 const patrolSite={id:mission.id,env:'colony',boxes,props:[],rooms,spots:rooms,navStep:.5,bounds:{minX:-14,maxX:14,minZ:-20,maxZ:20},
  doors,vents,ground:()=>0,height:3.4,indoor:true,zeroG:false,points:[{...exit}],spawn,exit,...opts};
 const o=createFieldOperation({mission,patrolSite,seed:79,squad:[],...extra});o.drain();return o;
};
const spot=(o,i,x,z,extra={})=>Object.assign(o.enemies[i],{x,z,y:0,mid:1.04,hidden:false,stay:60,cool:0,visible:false,awake:true,think:0,attack:0,yaw:Math.PI,...extra});
const ev=(o,s,input={},dt=.05)=>{const a=[];for(let i=0;i<Math.round(s/dt);i++){o.step(dt,input);a.push(...o.drain());}return a;};

const json=o=>JSON.parse(JSON.stringify(o));
const resumed=o=>op(o.mission.id,{resume:json(o.checkpoint())});
const welding={use:true,usePressed:true,yaw:0,pitch:-.1};
const hatch=()=>{
 const o=op('E13'),d=o.site.doors[0];
 place(o,0,d.z-1.6);const e=spot(o,0,0,d.z+3.5,{cool:50});
 return {o,e,d};
};
const vents=[{x:2,z:9},{x:-10,z:-10},{x:7,z:-7}];
const wall={id:'wall',mat:'wall',min:[-5,0,3.8],max:[5,3.4,4.2]};

test('V175 · the real torch draws an unseen Stalker to a ceiling ambush. Its motion return dies until the drop',()=>{
 const {o,e,d}=hatch();
 ev(o,1.55,welding);
 assert.equal(e.ai.mode,'ambush');assert.ok(e.ambush>o.time);
 assert.equal(e.climb,1);assert.equal(e.visible,false);
 assert.equal(e.trackerSpeed,0);assert.deepEqual(o.tracker(),[]);
 assert.equal(xenoPose(e,0,o.time).crouched,1);
 assert.ok(e.z>d.z);
 place(o,.46,e.z+3.15);e.cool=0;
 const cues=ev(o,.3,{yaw:Math.PI});
 assert.ok(cues.some(q=>q.type==='ceilingRush'));assert.equal(o.player.health,100);
 assert.ok(o.tracker().length>0);
 const impact=ev(o,1.5,{yaw:Math.PI});
 assert.ok(impact.some(q=>q.type==='hurt'));assert.equal(e.climb,0);
});
test('V175 · a finished real weld changes the approach. One seam counts once and resuming cannot erase it',()=>{
 const {o,e,d}=hatch();
 const events=ev(o,4.2,welding);
 assert.ok(d.welded&&e.hidden);assert.equal(e.ai.adaptation.weld,1);
 const entry=events.find(q=>q.type==='ventIn');assert.ok(entry);
 assert.ok(o.site.vents.some(v=>Math.hypot(v.x-entry.x,v.z-entry.z)<1.55));
 const r=resumed(o),a=r.enemies[0];
 assert.equal(r.site.doors[0].welded,true);
 assert.equal(a.ai.adaptation.weld,1);assert.equal(a.hidden,true);
 assert.ok(Math.abs(a.vent-e.vent)<.002);
});
test('V175 · a deployed sentry has to be live and see the approach. The learned arc is persisted',()=>{
 const o=op('E13'),e=spot(o,0,0,3,{cool:30});place(o,-3,-2);
 const t={id:'sentry-1',x:0,y:0,z:-2,yaw:0,aimYaw:0,aimPitch:0,rounds:500,cool:0,enabled:false,firing:0};
 o.turrets.push(t);
 ev(o,.1);assert.equal(e.ai.adaptation.turret,0);
 Object.assign(e,{x:0,z:3,think:0,detour:null});t.enabled=true;t.cool=.65;
 ev(o,.05);assert.equal(e.ai.adaptation.turret,1);
 ev(o,.41);assert.equal(e.ai.adaptation.turret,2);
 assert.ok(e.ai.avoidedEdges.includes(t.id));
 t.cool=0;
 const r=resumed(o);assert.deepEqual(r.enemies[0].ai.avoidedEdges,[t.id]);
});
test('V175 · flare memory counts throws, shortens attention and checks only a witnessed release',()=>{
 const o=arena({stalker:1}),e=spot(o,0,0,8,{cool:50});
 ev(o,.05,{flare:true});ev(o,.58);assert.equal(e.ai.adaptation.flare,1);
 assert.equal(e.lure.z,o.flares[0].z);
 const initial=e.lure.until-o.time;
 ev(o,.05,{flare:true});ev(o,.35);assert.equal(e.ai.adaptation.flare,2);
 assert.ok(initial>e.lure.until-o.time+1);
 ev(o,.05,{flare:true});ev(o,.35);
 assert.equal(e.ai.adaptation.flare,3);assert.equal(e.lure.learned,true);assert.equal(e.lure.z,0);
 place(o,3,-1);assert.deepEqual([e.lure.x,e.lure.z],[0,0]);
});
test('V175 · M240 increments once per sustained exposure. A practised Stalker resists a longer burst',()=>{
 const make=(count=0)=>{
  const o=arena({stalker:1}),e=spot(o,0,0,5,{cool:40});
  e.ai.adaptation.fire=count;assert.ok(o.equip('m240_incinerator'));
  ev(o,.31,{fire:true});return {o,e};
 };
 const novice=make(),veteran=make(5);
 assert.equal(novice.e.hidden,true);assert.equal(novice.e.ai.adaptation.fire,1);
 assert.equal(veteran.e.hidden,false);assert.equal(veteran.e.ai.adaptation.fire,6);
 assert.ok(veteran.e.x>.7); // It turned across the cone instead of waiting to burn.
 for(let i=0;i<12&&!veteran.e.hidden;i++){
  const {o,e}=veteran;
  ev(o,.05,{fire:true,yaw:Math.atan2(e.x,e.z),pitch:Math.atan2(e.mid-1.45,Math.hypot(e.x,e.z))});
 }
 assert.equal(veteran.e.hidden,true);
 assert.equal(veteran.e.hp,veteran.e.max);assert.equal(veteran.o.player.kills,0);
});
test('V175 · a visible distant player facing the Stalker makes it take a reachable servicing grille',()=>{
 const o=arena({stalker:1},{vents}),e=spot(o,0,0,9);
 ev(o,.05);assert.equal(e.detour?.cause,'spotted');
 assert.equal(e.detour.vent,true);
 assert.ok(ev(o,.55).some(v=>v.type==='ventIn'));assert.ok(e.hidden);
});
test('V175 · audible hive warnings carry the caller location, stop at walls and do not wake remote nests',()=>{
 for(const blocked of [true,false]){
  const boxes=blocked?[{id:'divider',min:[1.2,0,4],max:[1.4,3.5,12]}]:[];
  const o=arena({drone:3},{boxes}),a=spot(o,0,0,7),b=spot(o,1,3,7,{think:90}),far=spot(o,2,12,16,{think:90});
  const events=ev(o,.05);
  assert.ok(a.visible&&events.some(e=>e.type==='hiveCry'));
  assert.equal(!!b.alert,!blocked);assert.equal(far.alert,undefined);
  if(!blocked)assert.deepEqual([b.alert.x,b.alert.z],[0,7]);
 }
});
test('V175 · the isolated specimen retreats on sustained hits while a pack splits between a wall and ceiling',()=>{
 const o=arena({drone:1}),e=spot(o,0,0,8,{hp:600});
 ev(o,.5,{fire:true,aim:true,pitch:-.09});
 assert.equal(e.ai.mode,'retreat_regroup');assert.ok(e.fallback.z>e.z);
 const pack=arena({drone:2},{boxes:[{id:'edge',min:[2.5,0,5],max:[3.1,3.4,12]}]});
 const a=spot(pack,0,2,8),b=spot(pack,1,-1.5,8);
 ev(pack,.05);
 assert.ok(a.wall&&a.climb>0&&b.climb>0&&!b.wall);
 assert.ok(a.waypoint&&b.waypoint);
 assert.notEqual(Math.sign(a.waypoint.x-a.x),Math.sign(b.waypoint.x-b.x));
});
test('V175 · losing a sightline leaves a last-known point, never a shot through an inserted solid',()=>{
 const o=arena({merc:1}),e=spot(o,0,0,7,{cool:.5});
 ev(o,.1);assert.equal(e.visible,true);
 o.site.boxes.push(wall);place(o,2,0);
 const events=ev(o,1.2);
 assert.equal(e.visible,false);assert.equal(e.memory.x,0);
 assert.ok(!events.some(a=>a.type==='enemyShot'));
});
test('V175 · Working Joe chest armour, measured head hits, misses over the crown and EMP seizure interrupt',()=>{
 const strike=pitch=>{
  const o=arena({joe:1}),e=spot(o,0,0,6.6,{stun:.25});
  return {damage:e.hp-(ev(o,.05,{fire:true,aim:true,pitch}),e.hp),head:e.headAt};
 };
 const face=strike(.03),chest=strike(-.09);
 assert.ok(face.damage>chest.damage*3&&chest.damage>0);assert.ok(face.head>0);
 assert.equal(chest.head,undefined);assert.equal(strike(.07).damage,0);
 const o=arena({joe:1}),e=spot(o,0,0,1.08);ev(o,.4);
 assert.equal(o.player.grabbedBy,e.id);assert.equal(hostilePose(e,o.time).weaponHandling.hostile.reach,true);
 e.stun=1.5;ev(o,.05);
 assert.equal(o.player.grabbedBy,null);assert.equal(e.ai.mode,'emp_stunned');
});
test('V175 · a synthetic gives warning, can be pushed off with a hold or inflicts a bounded hit after the struggle',()=>{
 for(const escape of [true,false]){
  const o=arena({joe:1}),e=spot(o,0,0,1.08);
  const a=ev(o,.25);assert.equal(o.player.prompt,'escapeHold');
  assert.ok(a.some(q=>q.line==='hold'));
  const evs=ev(o,2.95,{use:escape});
  assert.equal(!!o.player.grabbedBy,false);
  assert.equal(e.grabbing,false);
  assert.equal(evs.some(q=>q.type==='breakFree'),escape);
  assert.equal(o.player.health<100,!escape);
 }
});
test('V175 · security retreats sooner than mercenaries after light loss. A prisoner cannot shoot or restore a second time',()=>{
 const check=kind=>{
  const o=arena({[kind]:1}),e=spot(o,0,0,5.4,{cool:45});
  o.site.dark=true;o.player.torch=false;ev(o,1.3,{aim:true});return {o,e};
 };
 const guard=check('pirate'),merc=check('merc');
 assert.ok(guard.e.ai.morale<merc.e.ai.morale);assert.ok(guard.e.pullback&&!merc.e.pullback);
 const {o,e}=guard;
 Object.assign(e,{x:0,z:1.75,net:2.4});
 const a=ev(o,1.15,{use:true});
 assert.ok(e.surrendered&&!e.net&&a.some(q=>q.type==='surrender'));
 const next=arena({pirate:1},{},{resume:json(o.checkpoint())});
 assert.ok(next.enemies[0].surrendered);assert.equal(next.result().encounters.spared,1);
 assert.ok(!ev(next,2).some(q=>q.type==='enemyShot'));assert.equal(next.player.kills,0);
});

test('V175 · WY uses the blind side of a desk, crouches, leans back out and suppresses in measured bursts',()=>{
 const o=arena({merc:1},{boxes:[{id:'desk',min:[.5,0,4],max:[2.6,1.3,5.1]}]});
 const e=spot(o,0,-.8,9),first=ev(o,1.4);
 assert.equal(e.ai.mode,'take_cover');assert.ok(e.crouch&&!e.visible);
 assert.ok(!clearLine(o.site,o.player,e,{y0:1.45,y1:e.mid}));
 assert.ok(!first.some(q=>q.type==='enemyShot'));
 const shots=ev(o,1.6).filter(q=>q.type==='enemyShot');
 assert.equal(e.ai.mode,'suppress');assert.equal(shots.length,3);assert.ok(e.visible&&!e.crouch);
 assert.ok(shots.every(q=>q.weapon==='m41a_pulse_rifle'&&q.id===e.id));
});
test('V175 · WY telegraphs the flash on comms and throws a real canister. Turning away limits the effect',()=>{
 const face=yaw=>{
  const o=arena({merc:1}),e=spot(o,0,0,6.6);
  const c=ev(o,2.7).filter(q=>q.type==='enemyCall');
  assert.ok(c.some(q=>q.radio&&q.line==='contact'));
  assert.ok(c.some(q=>q.line==='flash'));assert.equal(o.hostiles.canisters.length,1);
  const q=ev(o,1.3,{yaw}).find(q=>q.type==='enemyCanister');
  assert.equal(q.kind,'flash');assert.ok(q.y<.14&&q.z>0&&q.z<e.z);
  assert.equal(o.hostiles.canisters.length,0);assert.equal(e.thrown,1);
  return q.glare;
 };
 const on=face(0),away=face(Math.PI);
 assert.ok(on>.7&&away>0&&away<on*.27);
});
test('V175 · the smoke layer suppresses line of sight in both directions and expires',()=>{
 const o=arena({merc:2}),e=spot(o,1,0,6.6);o.enemies.splice(0,1);
 const first=ev(o,4.6);
 assert.ok(first.some(q=>q.type==='enemyCanister'&&q.kind==='smoke'));
 assert.equal(o.hostiles.obscurants.length,1);assert.equal(e.visible,false);
 assert.ok(!ev(o,5).some(q=>q.type==='enemyShot'));
 const a=ev(o,2);
 assert.ok(a.some(q=>q.type==='enemyShot'));assert.equal(o.hostiles.obscurants.length,0);
 assert.equal(e.visible,true);
});
test('V175 · WY switches to the attacking brood. The hostile kill is never charged to the player',()=>{
 const o=arena({merc:1,drone:1}),m=spot(o,0,0,8),d=spot(o,1,0,9,{hp:10});
 const a=ev(o,4);
 assert.ok(m.hp<m.max&&d.hp===0);
 assert.equal(o.player.kills,0);assert.equal(o.result().encounters.crossfire,1);
 assert.ok(a.some(q=>q.type==='kill'&&q.by==='hostile'&&q.kind==='drone'));
});
test('V175 · holstering opens an UPP ceasefire only during a genuine border incident',()=>{
 const mission=crisisMission('OR-11',{kind:'upp_raider',severity:1});
 const o=createFieldOperation({mission,seed:79,squad:[]});place(o,0,-1.5);
 const e=spot(o,0,0,2,{cool:2}),p=o.player;o.enemies.length=1;
 ev(o,.05,{holster:true});ev(o,.45);
 assert.equal(e.unit,'upp');assert.equal(e.ai.faction,'upp');assert.equal(p.prompt,'parley');
 const events=ev(o,1.7,{use:true});
 assert.ok(e.surrendered&&e.granted);assert.equal(o.result().encounters.truce,1);
 assert.ok(events.some(q=>q.type==='surrender'&&q.reason==='truce'));
 assert.ok(!events.some(q=>q.type==='enemyShot'));
 const next=createFieldOperation({mission,seed:79,squad:[],resume:json(o.checkpoint())});
 assert.ok(next.enemies.find(q=>q.slot===e.slot)?.granted);
 // Direct fire remains dangerous. A broken truce must not score a live rescue.
 ev(o,.05,{holster:true});ev(o,.55);ev(o,1.3,{fire:true,pitch:-.14});
 assert.equal(e.hp,0);assert.equal(o.result().encounters.truce,0);assert.equal(o.result().encounters.uppLoss,1);
 const frontier=op('faction-upp-3we');
 assert.ok(frontier.enemies.some(e=>e.unit==='security'));
 assert.ok(!frontier.enemies.some(e=>e.unit==='upp'));
});
test('V175 · tension earns a real respite, using a local passage or retreating on foot when none exists',()=>{
 for(const ducts of [vents,[]]){
  const o=arena({stalker:1},{vents:ducts}),e=spot(o,0,0,2.4,{cool:99});
  ev(o,8.35);e.cool=0;
  assert.ok(o.tension>.9);assert.equal(o.result().encounters.reprieves,1);
  const a=ev(o,2.4);
  assert.equal(o.player.health,100);assert.ok(o.tension<.8);
  assert.equal(e.hidden,!!ducts.length);assert.equal(a.some(q=>q.type==='ventIn'),!!ducts.length);
  if(!ducts.length){assert.ok(e.regroup>o.time&&Math.hypot(e.x,e.z)>3);continue;}
  ev(o,15);
  assert.ok(e.hidden);assert.equal(e.ai.memory,null);assert.ok(o.tension<.2);
 }
});
test('V175 · a lost guard slot remains empty after body cleanup and multiple JSON resumes',()=>{
 const o=op('ch05-borealis-relay'),guards=o.enemies.filter(q=>q.tag==='obj0');
 const e=guards[0];e.hp=0;e.diedAt=-41;
 ev(o,.05);assert.equal(o.enemies.includes(e),false);
 const a=resumed(o);
 ev(a,.05);
 const b=resumed(a);
 assert.equal(b.enemies.filter(q=>q.tag==='obj0'&&q.hp>0).length,guards.length-1);
 assert.ok(b.checkpoint().adaptationMemory.samples.some(q=>q.slot===e.slot&&q.hp===0));
});
test('V175 · roster slots survive mixed losses, reject broken records and read old saves',()=>{
 const threat={joe:1,merc:1,stalker:1},o=arena(threat);
 o.enemies[1].hp=0;
 const read=resume=>arena(threat,{},{resume});
 const cp=json(o.checkpoint()),saved=cp.adaptationMemory;
 assert.deepEqual(read(cp).enemies.map(q=>q.kind),['joe','drone']);
 assert.deepEqual(read(cp).checkpoint().adaptationMemory,saved);
 for(const corrupt of [
  m=>m.version=23,m=>m.samples.push(m.samples[0]),m=>m.samples[0].kind='x',
  m=>m.samples[0].morale=-.1,m=>m.samples[1].learn.fire=256,m=>m.samples[1].edges=[7],
  m=>m.rest=40,m=>m.samples[1].memory=[1000,.4,0],m=>m.samples[0].hp=NaN
 ]){
  const bad=json(cp);corrupt(bad.adaptationMemory);
  assert.throws(()=>read(bad),/Invalid field adaptation memory/);
 }
 const old=json(cp);delete old.adaptationMemory;assert.equal(read(old).enemies.length,2);
 for(const mission of [missionById('archive-nostromo'),AVP_MISSION,TRAINING[0]]){
  assert.equal(createFieldOperation({mission,seed:79}).checkpoint().adaptationMemory,undefined);
 }
});
test('V175 · field calls, use prompts, surrenders and a concise encounter tally are localised',()=>{
 for(const key of ['parley','escapeHold','takePrisoner','standDown']){
  assert.ok(contactPrompt(key,'en')&&contactPrompt(key,'fr'));
  assert.notEqual(contactPrompt(key,'en'),contactPrompt(key,'fr'));
 }
 for(const e of [{type:'enemyCall',line:'flash',unit:'wy',radio:true},{type:'surrender',reason:'truce'},
   {type:'ceilingRush'},{type:'breakFree'}]){
  assert.notEqual(enemyCall(e,'en').text,enemyCall(e,'fr').text);
 }
 const q={spared:1,truce:2,crossfire:3,uppLoss:4,reprieves:2};
 assert.deepEqual(encounterReport(q,'fr').map(([,n])=>n),[1,2,4,3]);
 assert.notDeepEqual(encounterReport(q,'fr'),encounterReport(q,'en'));
 assert.deepEqual(encounterReport({},'fr'),[]);
});

const route=()=>{
 const closed=createSilentColonySixSectorDeck().obstacles.filter(b=>b.id.startsWith('door:'));
 const deck=createSilentColonySixSectorDeck(Object.fromEntries(closed.map(b=>[b.id.slice(5),true])));
 const spawn={x:-5,z:-14},exit={x:5,z:14};
 const rooms=deck.sectors.map(({id,bounds})=>({id,x:(bounds.minX+bounds.maxX)/2,z:(bounds.minZ+bounds.maxZ)/2,kind:'admin'}));
 const mission={...missionById('ch02-silent-colony'),id:'patrol-surface',kind:'training',hazard:'emp_storm',objectives:[{id:'aim',type:'use',stage:'aim'}],threat:{stalker:1,joe:1}};
 const door={...op('E13').site.doors[0],id:'airlock-north',x:-5,z:-10,axis:'z',width:2,mode:'panel'};
 const o=arena(mission.threat,{boxes:deck.obstacles.filter(b=>b.id!=='floor'),navStep:.5,bounds:{minX:-12,maxX:12,minZ:-18,maxZ:18},rooms,spots:rooms,vents:rooms,spawn,exit,height:3,doors:[door]},{mission});
 return {o,door,rooms,deck};
};
test('V175 · from S1 to S6 through the Silent Colony partitions with an active M314, welding, EMP and a Stalker',()=>{
 for(const startingOnFloor of [false,true]){
  const {o,door,deck}=route(),[e,j]=o.enemies,p=o.player;
  if(startingOnFloor)e.hidden=false;
  const modes=new Set(),visited=new Set(),events=[];
  let jam=false,clearReturn=false;
  const step=input=>{
   o.step(.05,input);
   events.push(...o.drain());modes.add(e.ai.mode);
   if(p.tracker&&o.sensor.jammed&&j.ai.mode==='emp_stunned'){
    jam=true;assert.deepEqual(o.tracker(),[]);
   }
   if(p.tracker&&!o.sensor.jammed&&o.tracker().length)clearReturn=true;
   for(const {id,bounds:b} of deck.sectors)if(p.x>b.minX&&p.x<b.maxX&&p.z>b.minZ&&p.z<b.maxZ)visited.add(id);
  };
  const walk=(x,z)=>{
   for(let i=0;i<120&&Math.hypot(p.x-x,p.z-z)>.22;i++)
    step({forward:1,yaw:Math.atan2(x-p.x,z-p.z),tracker:!p.tracker,use:!!p.grabbedBy});
   assert.ok(Math.hypot(p.x-x,p.z-z)<.23);
  };
  walk(-5,-11.6);
  assert.ok(jam);assert.equal(p.prompt,'weldDoor');
  for(let i=0;i<54;i++)step(welding);
  assert.ok(door.welded);
  for(let i=0;i<5;i++)step({});
  for(let i=0;i<55;i++)step(welding);
  assert.ok(!door.welded);
  step({});step({yaw:-.78,usePressed:true,use:true});
  for(let i=0;i<10;i++)step({});
  assert.equal(door.open,1);
  for(const [x,z] of [[-5,-5],[5,-5],[5,5],[-5,5],[-5,14],[5,14]])walk(x,z);
  assert.ok(p.health>0&&clearReturn);
  assert.deepEqual([...visited].sort(),['S1','S2','S3','S4','S5','S6']);
  assert.ok(events.some(q=>q.type==='ventIn')&&events.some(q=>q.type==='vent'));
  assert.ok(modes.has('reroute_vent'));assert.equal(e.ai.adaptation.weld,1);
  if(startingOnFloor)assert.ok(modes.has('ambush_strike')&&p.health<100);
 }
});
