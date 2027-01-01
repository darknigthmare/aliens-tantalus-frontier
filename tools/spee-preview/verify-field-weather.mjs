// node --test tools/spee-preview/verify-field-weather.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldWeatherKind,createFieldWeather,highGrass} from '../../src/spee/game/hostile-environment.mjs';
import {helmetLink} from '../../src/spee/rendering/camera-view.mjs';
import {MISSIONS,missionById,TRAINING} from '../../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../../src/spee/game/field-sim.mjs';
const op=(id,extra={})=>createFieldOperation({mission:missionById(id)??TRAINING.find(q=>q.id===id),seed:79,...extra});
import {equipmentIssue} from '../../src/spee/game/ballistic-plates.mjs';
import {createAutopilot} from '../../src/spee/game/autopilot.mjs';
const armed=(id,parts={},extra={})=>op(id,{perks:{equipment:equipmentIssue({parts})},...extra});
const run=(o,s,input={},dt=.05)=>{for(let i=0;i<Math.round(s/dt);i++)o.step(dt,input);};
const place=(o,x,z)=>Object.assign(o.player,{x,z,y:o.site.ground(x,z),vx:0,vz:0,vy:0});
const clear=o=>{o.enemies.length=0;return o;};
const useSite=o=>{
 const d=o.devices.find(q=>q.index===o.objectiveIndex)??o.target,p=o.player;
 place(o,d.x+Math.sin(d.yaw??0)*1.1,d.z+Math.cos(d.yaw??0)*1.1);
 const input={yaw:Math.atan2(d.x-p.x,d.z-p.z),pitch:0};
 run(o,.1,input);run(o,3,{...input,use:true,usePressed:true});
};
const copy=o=>JSON.parse(JSON.stringify(o.checkpoint()));
const phases=o=>o.drain().filter(e=>e.type==='weather').map(e=>e.phase);

test('V175 — the 21 catalogued expeditions and the three environmental archives load and resume',()=>{
 const missions=MISSIONS.filter(m=>m.hazard||['homage-lv223','homage-planet4','homage-renaissance'].includes(m.id));
 assert.equal(missions.length,24);
 const profiles=new Set();
 for(const m of missions){
  const o=armed(m.id);o.step(.04);const e=o.environment;
  profiles.add(e.kind);assert.equal(e.kind,fieldWeatherKind(m));
  const saved=copy(o),again=armed(m.id,{}, {resume:saved});
  assert.deepEqual(again.checkpoint().environment,saved.environment,m.id);
  again.step(.02);assert.ok(again.environment.visibilityFactor>0&&again.environment.visibilityFactor<=1);
 }
 assert.equal(profiles.size,8);
 const c=op('ch02-silent-colony');
 assert.equal(c.environment.kind,'clear');assert.equal(c.checkpoint().environment,undefined);
 assert.equal(c.result().environment,undefined);
});

test('V175 — rain degrades suit and plates outdoors. Field shelters stop it and restore the outer seal',()=>{
 const o=armed('E03'),p=o.player;
 run(o,2);assert.equal(p.suit,100);assert.equal(o.environment.sheltered,true);
 place(o,0,-25);run(o,2.4);
 const wet=copy(o);assert.ok(p.suit<97);assert.ok(p.armor<100);assert.ok(o.protection.hp('head')<100);
 assert.ok(o.environment.visibilityFactor<.5);assert.ok(o.environment.ambientNoise>.5);
 const before=o.protection.checkpoint();
 const v=o.site.points[0];place(o,v.x,v.z);run(o,3);assert.equal(p.suit,100);
 assert.deepEqual(o.protection.checkpoint(),before);
 assert.equal(o.environment.cover,'shelter');assert.equal(o.environment.suitCorrosionPerSec,0);
 assert.ok(o.result().environment.plateDamage>0);assert.ok(phases(o).includes('shelter'));
 const resumed=armed('E03',{}, {resume:wet});assert.equal(resumed.player.suit,wet.environment.suit);
 assert.equal(resumed.vehicle.hp,wet.environment.loanerHull);
 assert.deepEqual(resumed.protection.checkpoint(),before);
});

test('V175 — rain shutters, intact resin and a closed M577 each affect accumulated exposure',()=>{
 function sample(parts,dt=.05){
  const o=armed('E03',parts);place(o,0,-25);run(o,8,{},dt);
  return {loss:100-o.player.suit,plate:o.result().environment.plateDamage};
 }
 const a=sample({}),b=sample({environment:'shutters'}),c=sample({body:'m3_shell',head:'m10_shell',shins:'greaves_shell'});
 assert.ok(Math.abs(.4-b.loss/a.loss)<1e-6&&b.plate<a.plate);assert.ok(a.loss>c.loss&&c.plate<a.plate);
 assert.ok(Math.abs(sample({},.01).loss-a.loss)<.04);
 const o=armed('E03'),p=o.player;Object.assign(o.vehicle,{x:0,z:-25});place(o,0,-25);p.vehicle=true;
 run(o,5);assert.equal(p.suit,100);assert.equal(o.environment.cover,'vehicle');assert.ok(o.vehicle.hp<299);
 assert.ok(o.result().environment.hullDamage>0);
 const old=o.vehicle.hp;Object.assign(o.vehicle,o.site.exit);run(o,1);assert.equal(o.vehicle.hp,old);
 const garage=armed('E03',{}, {ride:{id:'cairn'}});Object.assign(garage.rig.ride,{x:0,z:-24});run(garage,4);
 assert.ok(garage.rig.outcome().hull<100);
});

test('V175 — masking of quiet sounds exceeds that of a burst and stops under cover',()=>{
 const player={x:12,z:0,suit:100},s={indoor:false,exit:{x:0,z:0},points:[]};
 const q=createFieldWeather({player,site:s,mission:missionById('E03'),perks:{},index:()=>0,now:()=>1,ride:()=>({}),emit(){}});
 assert.ok(q.audibility(10)/10<q.audibility(50)/50);assert.ok(q.audibility(10)<6);
 player.x=0;q.advance();assert.equal(q.audibility(10),10);
});

test('V175 — an EMP surge obstructs M314, lights, sentry, radio and Working Joes until it recedes',()=>{
 const o=armed('E10',{}, {squad:['mensah']}),p=o.player;
 const joe=o.enemies.find(q=>q.kind==='joe');assert.ok(joe);
 const t={x:p.x,y:p.y,z:p.z+1,id:'sentry-1',rounds:25,enabled:true,cool:0,firing:0,aimYaw:0,aimPitch:0,yaw:0};
 o.turrets.push(t);
 o.step(.05,{tracker:true});run(o,.75);
 assert.ok(o.environment.empInterference>=.7&&o.environment.empInterference<=1);
 assert.ok(o.light.interference&&o.light.brightness<1&&o.sensor.jammed);
 assert.ok(o.environment.turretsDisrupted&&o.environment.synthDisrupted&&o.environment.radioBlocked);
 assert.ok(joe.stun>0);assert.equal(t.state,'hold');assert.equal(t.rounds,25);
 const link=()=>helmetLink(o,0,{x:p.x,y:p.y+1,z:p.z});
 const a=link().strength;
 const saved=copy(o),again=armed('E10',{}, {resume:saved,squad:['mensah']});
 assert.equal(again.environment.empInterference,o.environment.empInterference);
 run(o,4);
 assert.ok(!o.environment.turretsDisrupted&&!o.sensor.jammed&&!o.environment.radioBlocked);
 assert.equal(o.light.interference,false);assert.equal(t.enabled,true);assert.notEqual(t.state,'hold');
 assert.equal(joe.stun,0);assert.ok(link().strength>a);assert.ok(phases(o).includes('calm'));
});

test('V175 — shielding grants the wearer a partial M314 return without energizing site circuits',()=>{
 const o=armed('E10',{environment:'shield'}),p=o.player;
 run(o,.9);assert.ok(o.environment.empInterference<.3&&o.environment.empInterference>.2);
 assert.ok(!o.sensor.jammed&&!o.light.interference&&o.environment.radioBlocked);
 assert.equal(o.dock.status,'emp');assert.ok(o.environment.turretsDisrupted);
 assert.equal(o.instrumentRig.disrupted(p),false);
 assert.equal(o.instrumentRig.disrupted(o.enemies[0]),true);
});

test('V166 — LV-223 drains a sealed tank outdoors. Crossing into the pyramid restores radio and breathing',()=>{
 const o=armed('homage-lv223'),p=o.player;
 run(o,2);assert.ok(o.environment.radioBlocked&&o.environment.sealed&&o.instrumentRig.disrupted(p));
 assert.ok(o.environment.visibilityFactor<.1&&p.oxygen<100);
 const room=o.site.rooms.find(q=>!q.open);place(o,room.x,room.z);run(o,2);
 assert.equal(o.environment.cover,'inside');assert.equal(o.environment.visibilityFactor,1);
 assert.equal(o.instrumentRig.disrupted(p),false);assert.equal(o.environment.radioBlocked,false);assert.equal(p.oxygen,100);
});

test('V166 — Planet 4 checks the lock of a real M10, shell life, breached seals, filter and decontamination',()=>{
 const exposure=(parts,tear=false)=>{
  const o=clear(armed('homage-planet4',parts));if(tear)o.body.s.torn.head=1;
  place(o,0,-25);run(o,4);return o;
 };
 const bare=exposure({head:'none'}),locked=exposure({}),torn=exposure({},true),mask=exposure({head:'none',environment:'filter'});
 assert.ok(locked.environment.sealed);assert.equal(locked.environment.spores,0);
 assert.ok(!bare.environment.sealed&&bare.environment.spores>0&&torn.environment.leak);
 assert.deepEqual(mask.environment.spores,bare.environment.spores/4);
 assert.ok(phases(torn).includes('leak'));
 locked.protection.absorb(200,'head','acid');run(locked,1);
 assert.ok(!locked.environment.sealed&&locked.environment.spores>0);
 assert.notEqual(highGrass(0,0),highGrass(0,27));
 run(bare,16);assert.ok(bare.environment.spores>=25);assert.ok(phases(bare).includes('contamination'));
 const cp=copy(bare);assert.equal(armed('homage-planet4',{head:'none'},{resume:cp}).environment.spores,bare.environment.spores);
 place(bare,bare.site.exit.x,bare.site.exit.z);run(bare,16);
 assert.equal(bare.environment.spores,0);assert.ok(bare.result().environment.peakSpores>=25);
 useSite(bare);useSite(bare);assert.equal(bare.objectiveIndex,2);assert.equal(bare.environment.radioBlocked,false);
});

test('V175 — thermal insulation and live flares combat hypothermia. The E16 suit repair persists',()=>{
 const normal=armed('E16'),thermal=armed('E16',{environment:'thermal'});
 for(const q of [normal,thermal]){place(q,0,-25);run(q,9);}
 assert.ok(Math.abs((100-thermal.player.suit)/(100-normal.player.suit)-.35)<1e-6);
 assert.ok(normal.body.s.chill>0);
 normal.flares.push({x:0,z:-25,until:normal.time+5});const start=normal.player.suit;
 run(normal,1);assert.ok(normal.environment.warm&&normal.player.suit>start);
 useSite(normal);assert.equal(normal.objectiveIndex,1);
 const resumed=armed('E16',{}, {resume:copy(normal)});place(resumed,0,-25);run(resumed,9);
 assert.ok(resumed.player.suit>start);
});

test('V175 — underwater and vacuum reserves survive saving. Leaks accelerate the loss and synths do not breathe',()=>{
 for(const id of ['E06','E15']){
  const o=clear(op(id)),p=o.player;
  const room=o.site.rooms.find(q=>Math.hypot(q.x-o.site.exit.x,q.z-o.site.exit.z)>6&&o.site.points.every(t=>Math.hypot(q.x-t.x,q.z-t.z)>5));
  place(o,room.x,room.z);p.oxygen=26;
  run(o,1);const loss=26-p.oxygen;assert.ok(loss>0);
  o.body.s.torn.torso=1;run(o,1);assert.ok((26-p.oxygen)>loss*2.5);
  assert.ok(phases(o).includes('lowAir'));assert.equal(o.environment.sealed,false);
  const resumed=op(id,{resume:copy(o)});assert.equal(resumed.player.oxygen,p.oxygen);
  const android=clear(op(id,{perks:{airless:true}}));place(android,room.x,room.z);android.player.oxygen=4;
  run(android,1);assert.equal(android.player.oxygen,100);
 }
});

test('V165 — cutting Romulus gravity lifts spilled acid. A timed restart brings it down without refilling the air',()=>{
 const o=clear(op('homage-renaissance'));assert.ok(!o.site.zeroG&&!o.site.airless);
 useSite(o);
 const pool={x:o.site.spawn.x,z:o.site.spawn.z,r:.6,until:o.time+40};
 o.pools.push(pool);useSite(o);
 assert.equal(o.objectiveIndex,2);assert.ok(o.site.airless&&o.site.zeroG);
 assert.ok(pool.float&&pool.y>.3);assert.ok(phases(o).includes('depressurize'));
 const resumed=clear(op('homage-renaissance',{resume:copy(o)}));
 assert.equal(resumed.site.zeroG,o.site.zeroG);assert.equal(resumed.environment.gravityIn,o.environment.gravityIn);
 run(o,o.environment.gravityIn+1);
 assert.ok(o.site.airless&&!o.site.zeroG);assert.equal(pool.float,false);
 run(o,o.environment.gravityIn+1);
 assert.ok(o.site.zeroG);
 useSite(o);assert.ok(!o.site.airless&&!o.site.zeroG);
 assert.ok(phases(o).includes('pressurize'));
});

test('V175 — restoration of the E08 bus returns pressure through the real breaker and persists',()=>{
 const o=clear(armed('E08'));assert.ok(o.site.zeroG&&o.site.airless);
 const pilot=createAutopilot(o,{immortal:true});
 for(let i=0;i<2000&&o.objectiveIndex<2;i++)pilot(.05);
 assert.equal(o.objectiveIndex,2);assert.ok(!o.site.zeroG&&!o.site.airless);
 const resumed=armed('E08',{}, {resume:copy(o)});
 assert.ok(!resumed.site.zeroG&&!resumed.site.airless);
});

test('V175 — a legacy checkpoint remains valid. Corrupt dose, hull and oxygen ledgers cannot be equipped',()=>{
 const o=armed('E03');run(o,1);
 const cp=copy(o);
 const old=structuredClone(cp);delete old.environment;
 assert.equal(armed('E03',{}, {resume:old}).player.suit,100);
 for(const patch of [{kind:'spores'},{loanerHull:301},{peakSpores:12},{suit:'100'},
  {exposed:1e6},{oxygen:NaN},{surges:2.5},{damage:-1},{spores:25}]){
  const resume={...cp,environment:{...cp.environment,...patch}};
  assert.throws(()=>armed('E03',{}, {resume}),/weather|hull/);
 }
 const wet=copy(op('E15'));delete wet.environment.oxygen;
 assert.throws(()=>op('E15',{resume:wet}),/weather/);
});

import * as T from 'three';
import {createFieldWeatherView} from '../../src/spee/rendering/field-weather.mjs';
import {createFieldWeatherAudio} from '../../src/spee/rendering/field-weather-audio.mjs';
import {soundField,soundPath} from '../../src/spee/rendering/weapon-acoustics.mjs';
import {weatherBrief,weatherReading,weatherReport,shelterBearing} from './weather-panel.mjs';

test('Field optics lose the lamp once near a surge crest, then recover the existing cell',()=>{
 const o=clear(armed('E10')),shield=clear(armed('E10',{environment:'shield'}));
 let drops=0,was=false;
 for(let i=0;i<200;i++){
  o.step(.025);shield.step(.025);
  const dark=o.light.brightness<.01;
  if(dark&&!was)drops++;
  was=dark;
  assert.ok(shield.light.brightness>.99);
 }
 assert.equal(drops,1);assert.equal(o.light.brightness,1);assert.ok(o.player.torch);
});

test('Outdoor audio masking leaves the marine’s own controls alone, absorbing distant reports first',()=>{
 const o=armed('E03');place(o,0,-25);run(o,.45);
 const wet=soundField(o),dry={...wet,mask:0};
 assert.deepEqual(soundPath(wet),soundPath(dry));
 const from=[0,o.player.y+1.6,-4];
 assert.ok(soundPath(wet,from).gain<soundPath(dry,from).gain);
});

test('Twelve field setups keep finite buffers, cap draw counts and restore the camera and fog',()=>{
 const setup=(id,quality)=>{
  const o=armed(id),camera=new T.PerspectiveCamera(),scene=new T.Scene();
  scene.fog=new T.Fog(0x102326,20,90);const layers=camera.layers.mask;
  const air={density:.03,colour:new T.Color(0x32755b)};
  if(!o.site.indoor)place(o,0,-25);
  o.step(.04);camera.position.set(o.player.x,o.player.y+1.6,o.player.z);
  const fx=createFieldWeatherView(T,{op:o,camera,scene,quality,air,view:{}});
  scene.add(fx.root);fx.update(.4);
  const batch=fx.root.getObjectByName('field-weather-fx'),n=fx.count;
  assert.equal(batch.geometry.instanceCount,n);
  assert.ok(n>0&&n<=(quality===1?324:132));
  for(const a of Object.values(batch.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  assert.equal(camera.layers.test(fx.visor.layers),true);
  assert.equal(new T.PerspectiveCamera().layers.test(fx.visor.layers),false);
  fx.update(.1,{third:true,calm:true});assert.equal(fx.visor.visible,false);
  fx.dispose();
  assert.equal(scene.children.length,0);assert.equal(camera.layers.mask,layers);
  assert.deepEqual([scene.fog.near,scene.fog.far,air.density],[20,90,.03]);
 };
 for(const id of ['E03','E10','E16','homage-lv223','homage-planet4','E15']){
  setup(id,.45);setup(id,1);
 }
});

test('A bounded weather mixer stays silent in vacuum outside the suit and releases every bus',()=>{
 const parameter=()=>({value:0,setValueAtTime(v){this.value=v;},setTargetAtTime(v){this.value=v;},
  linearRampToValueAtTime(v){this.value=v;},exponentialRampToValueAtTime(v){this.value=v;}});
 const node=()=>({connect(n){this.next=n;},disconnect(){this.next=null;}});
 const sources=[],c={currentTime:0,createGain:()=>({...node(),gain:parameter()}),
  createBiquadFilter:()=>({...node(),frequency:parameter(),Q:parameter()}),
  createBufferSource(){const s={...node(),playbackRate:parameter(),start(){},stop(){this.stopped=true;}};
   sources.push(s);return s;}};
 const bus={c,amb:node(),fx:node(),noise:{}};
 const mixer=createFieldWeatherAudio(()=>bus),q=armed('E03');
 place(q,0,-25);
 for(let i=0;i<200;i++){
  q.step(.05);c.currentTime=q.time;mixer.update(q,q.drain());
  assert.ok(mixer.active<=16);
 }
 assert.ok(sources[0].next.next.gain.value>.02);
 const eva=clear(op('E06'));
 run(eva,.2);mixer.update(eva);assert.ok(sources[0].stopped&&!sources[0].next);
 assert.equal(mixer.active,4);
 for(const s of sources.slice(-4,-1))assert.equal(s.next.next.gain.value,0);
 assert.ok(sources.at(-1).next.next.gain.value>0);
 mixer.update(null);
 assert.equal(mixer.active,0);assert.ok(sources.every(s=>s.stopped&&!s.next));
});

test('Bilingual field readouts explain the current risk, mitigation and measured outcome',()=>{
 const o=armed('E03',{environment:'shutters'});place(o,0,-25);run(o,.45);
 assert.match(weatherReading(o,'fr').title,/Volets WY/);
 assert.match(weatherReading(o,'en').title,/WY shutters/);
 assert.match(weatherBrief(o.mission,'fr'),/balises/);
 assert.match(weatherBrief(missionById('homage-planet4'),'en'),/M10/);
 assert.match(weatherReport(o.result().environment,'en')[0][0],/Acid rain/);
 const n=op('ch02-silent-colony');
 assert.equal(weatherBrief(n.mission,'fr'),null);assert.equal(weatherReading(n,'fr'),null);
 assert.deepEqual(weatherReport(n.result().environment,'fr'),[]);
});

test('The dropship needs one clear interval to take the extraction call in an EMP storm',()=>{
 const prior=op('E10'),cp=copy(prior);
 cp.objective=prior.mission.objectives.length;
 const o=clear(op('E10',{resume:cp}));
 place(o,o.site.exit.x,o.site.exit.z);run(o,.75);
 assert.equal(o.status,'active');assert.equal(o.environment.awaitingLink,true);
 assert.match(weatherReading(o,'en').title,/dropship/);
 run(o,4);
 assert.equal(o.status,'complete');assert.equal(o.environment.awaitingLink,false);
});

test('Surface bearings point at the nearest marked edge from a moving or turning helmet',()=>{
 const o=armed('E03'),p=o.player,stations=o.environment.stations;
 assert.equal(shelterBearing(stations,p),null);
 place(o,0,-34);
 p.yaw=0;assert.equal(shelterBearing(stations,p),'↓ 11 m');
 p.yaw=Math.PI;assert.equal(shelterBearing(stations,p),'↑ 11 m');
 p.yaw=.5*Math.PI;assert.equal(shelterBearing(stations,p),'← 11 m');
 p.yaw=-.5*Math.PI;assert.equal(shelterBearing(stations,p),'→ 11 m');
 o.step(.05);assert.match(weatherReading(o,'fr').title,/Abri → 11 m/);
});
