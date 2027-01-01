import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../tools/spee-preview/node_modules/three/build/three.module.js';
import {GLTFLoader} from '../tools/spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../tools/spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,buildWeapon,buildSentry} from '../src/spee/rendering/figures.mjs';
import {createAboardView} from '../src/spee/rendering/aboard-view.mjs';
import {createGameView} from '../src/spee/rendering/game-view.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {GUNS,FITTED,fixtures,workFixture} from '../src/spee/game/aboard.mjs';
import {createHubSite,createNav} from '../src/spee/game/site.mjs';
import {createWalker} from '../src/spee/game/walker.mjs';
import {createUscmArsenalLoadout} from '../src/spee/core/arsenal-1to1.mjs';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import * as field from '../src/spee/game/field-sim.mjs';

// Kinematic view fixture only: real decoded GLBs, native builders/actions, no rendered-pixel assertion.
globalThis.document={createElement(type){assert.equal(type,'canvas');const c={width:1,height:1},noop=()=>{};c.getContext=()=>new Proxy({canvas:c,measureText:s=>({width:String(s).length*8}),createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:noop});return c;}};
initFigures(T);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),decoded=new Map(),ids=['m41a_pulse_rifle','m56_smartgun','m56_harness','m56_hms','m37a2_shotgun','m240_incinerator','m4a3_service_pistol','vp70_pistol','m83_sadar','ua571c'];
const raw=id=>readFileSync(new URL('../tools/spee-assets/models/'+id+'.glb',import.meta.url));
await loadMachines(T,{urls:Object.fromEntries(ids.map(id=>[id,id])),parse:async id=>{const b=raw(id),g=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');decoded.set(id,g.scene.clone(true));return g;}});
const bounds=g=>{g.updateMatrixWorld(true);return new T.Box3().setFromObject(g);},near=(a,b,t=2e-6)=>assert.ok(a.distanceTo(b)<t,`${a.toArray()} vs ${b.toArray()}`);
function career(){const c=createCareer({name:'Scale review'});for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);return c;}
const mission={...TRAINING[0],threat:{merc:1},weapons:undefined};
function range(id='m41a_pulse_rifle'){
 const arsenal=createUscmArsenalLoadout();arsenal.equipWeapon(id);const op=field.createFieldOperation({mission,seed:7,arsenal:arsenal.checkpoint(),squad:[]});
 // Declared flat firing/contact stand; only scene obstacles/actors are removed, not weapon handling or time.
 op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.indoor=false;op.site.ground=()=>0;op.nav.open.fill(1);op.site.points[0]={x:20,z:20};op.site.exit={x:-20,z:-20};for(const e of op.enemies)e.hp=0;Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});op.drain();return op;
}
function view(op){const scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1.6,.01,100);scene.add(camera);const stage={ambient:new T.AmbientLight(0xffffff,1),sun:null,air:{lights:[],sky:null},update(){},reflect(){},dispose(){}},v=createGameView(T,scene,camera,op.site,{op,stage,quality:0});return {scene,camera,v};}

test('all shipped weapon instances preserve decoded metre geometry and the existing binary budget',()=>{
 for(const id of ids.filter(id=>!['m56_harness','m56_hms','ua571c'].includes(id))){const g=buildWeapon(id),source=bounds(decoded.get(id)),actual=bounds(g);near(actual.getSize(new T.Vector3()),source.getSize(new T.Vector3()));near(g.scale,new T.Vector3(1,1,1));}
 assert.ok(Math.abs(bounds(buildWeapon('m56_smartgun')).getSize(new T.Vector3()).z-1.22)<.002,'documented approximate 122 cm secondary reference');
 const folder=new URL('../tools/spee-assets/models/',import.meta.url),files=readdirSync(folder).filter(n=>n.endsWith('.glb'));let total=0;for(const name of files){const b=readFileSync(new URL(name,folder));total+=b.length;assert.ok(b.length<4.5e6,name);}assert.ok(total<64e6);
 assert.equal(createHash('sha256').update(raw('ua571c')).digest('hex'),'7d618cccbf30ff2b094e921f52d1e9538d9bf6950653615e27c0990565372cf1');
});

test('all thirteen rack instances retain real native dimensions, separate slots and collision/access margins',()=>{
 const c=career(),list=fixtures('C',c),v=createAboardView(T,'C',{fixtures:list,facts:()=>({state:'racked'}),plate:()=>null,quality:0}),guns=[];
 v.update(.25,0,{});v.root.updateMatrixWorld(true);near(v.root.getObjectByName('m56_smartgun').getWorldScale(new T.Vector3()),new T.Vector3(1,1,1));
 for(const id of GUNS){const gun=v.root.getObjectByName(id);assert.ok(gun,id);near(gun.getWorldScale(new T.Vector3()),new T.Vector3(1,1,1));
  const actual=bounds(gun),source=bounds(buildWeapon(id)).getSize(new T.Vector3()),size=actual.getSize(new T.Vector3());assert.ok(Math.abs(size.y-source.z)<2e-6,id+' has full vertical length');const cradle=v.root.getObjectByName('weapon-cradle:'+id);assert.ok(cradle);assert.ok(Math.abs(bounds(cradle).max.y-actual.min.y)<2e-5,id+' lower support meets the actual model');
  const q=list.find(f=>f.id==='gun:'+id),rack=FITTED.C.filter(q=>q.kind==='gunrack').sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];
  assert.ok(actual.min.y>.25&&actual.max.y<1.95,id+' floor/header clearance');assert.ok(actual.min.x>rack.x-rack.hx+.1&&actual.max.x<rack.x+rack.hx-.1,id+' side frame clearance');
  const front=(p)=>((p.z-rack.z)*Math.cos(rack.yaw)+(p.x-rack.x)*Math.sin(rack.yaw));for(const z of [actual.min.z,actual.max.z])assert.ok(Math.abs(z-rack.z)<=rack.hz-.03,id+' body collider contains the resting model');
  assert.ok(front(q)>rack.hz+.04,id+' interaction point stands in front of collision envelope');guns.push({id,box:actual});
 }
 for(let i=0;i<guns.length;i++)for(let j=i+1;j<guns.length;j++){const a=guns[i].box,b=guns[j].box;if(Math.abs(a.getCenter(new T.Vector3()).z-b.getCenter(new T.Vector3()).z)>1)continue;assert.ok(a.max.x+.12<b.min.x||b.max.x+.12<a.min.x,guns[i].id+' / '+guns[j].id+' gap');}
 assert.ok(5.5-FITTED.C.filter(q=>q.kind==='gunrack').reduce((n,r)=>n+r.hz,0)>4.3,'usable main aisle stays wider than 4.3 m');v.dispose();
});

test('a marine walks real steps to all thirteen rack fixtures and accepted stow/take survives native JSON career resume',()=>{
 const c=career(),s=createHubSite('C'),list=fixtures('C',c),walker=createWalker(s,{fixtures:list}),guns=list.filter(q=>q.kind==='gun');
 // Declared start in the open armory aisle; every subsequent move uses the real walker.
 Object.assign(walker.player,{x:guns[0].x,z:0});let done=null;
 function walkTo(x,z){for(let i=0;i<500&&Math.hypot(walker.player.x-x,walker.player.z-z)>.045;i++){
  const before={...walker.player},dx=x-before.x,dz=z-before.z,d=Math.hypot(dx,dz);walker.step(.05,{forward:Math.min(1,d/.8),yaw:Math.atan2(dx,dz)});assert.ok(Math.hypot(walker.player.x-before.x,walker.player.z-before.z)<.3);
  assert.ok(s.boxes.every(b=>!(walker.player.x+.34>b.min[0]&&walker.player.x-.34<b.max[0]&&walker.player.z+.34>b.min[2]&&walker.player.z-.34<b.max[2]&&.05+1.75>b.min[1]&&.05<b.max[1])),'strict swept body clearance');
 }assert.ok(Math.hypot(walker.player.x-x,walker.player.z-z)<=.045,'native walk reaches the open approach');}
 for(const g of guns){walkTo(walker.player.x,0);walkTo(g.x,0);walkTo(g.x+Math.sin(g.yaw)*1.1,g.z+Math.cos(g.yaw)*1.1);
  walker.player.yaw=Math.atan2(g.x-walker.player.x,g.z-walker.player.z);walker.player.pitch=Math.atan2(g.y-1.66,Math.hypot(g.x-walker.player.x,g.z-walker.player.z));assert.equal(walker.focus()?.fx?.id,g.id);
  if(g.act[1]==='m4a3_service_pistol'){for(let i=0;i<20;i++)done??=walker.work(.05,{use:true,usePressed:!i});assert.equal(done?.id,g.id);walker.work(.05,{});}
 }
 assert.equal(guns.length,13);const before=c.arsenal.checkpoint();assert.equal(workFixture(c,done).did,'stowed');
 const cp=JSON.parse(JSON.stringify(c.save())),restored=createCareer({},cp),again=fixtures('C',restored).find(f=>f.id===done.id);assert.equal(workFixture(restored,again).did,'taken');assert.deepEqual(restored.arsenal.state.loaded,before.loaded);assert.deepEqual(restored.arsenal.state.reserve,before.reserve);assert.ok(restored.arsenal.state.carriedWeapons.includes(done.act[1]));
});

test('UA571-C body proxies contain independent decoded stand/battery and aimed head vertices at all tested poses',()=>{
 const scene=decoded.get('ua571c'),stand=scene.getObjectByName('stand'),head=scene.getObjectByName('head'),p=new T.Vector3();let count=0;
 for(const yaw of [-2.4,0,1.7])for(const offset of [-1.4,0,1.4])for(const pitch of [-.65,0,.65]){const t={x:3,y:.1,z:-4,yaw,aimYaw:yaw+offset,aimPitch:pitch},boxes=field.sentryBodyBoxes(t),root=new T.Group();
  const a=stand.clone(true),sourceHead=head.clone(true),h=new T.Group();h.position.copy(sourceHead.position);sourceHead.position.set(0,0,0);h.add(sourceHead);root.add(a,h);root.position.set(t.x,t.y,t.z);root.rotation.y=yaw;h.rotation.set(-pitch,offset,0,'YXZ');root.updateMatrixWorld(true);
  for(const [i,o]of [a,h].entries())o.traverse(m=>{if(!m.isMesh)return;for(let n=0;n<m.geometry.attributes.position.count;n++){p.fromBufferAttribute(m.geometry.attributes.position,n).applyMatrix4(m.matrixWorld);assert.ok(p.toArray().every((v,k)=>v>=boxes[i].min[k]-2e-6&&v<=boxes[i].max[k]+2e-6));count++;}});
 }assert.ok(count>100000);
});

test('native walking cannot enter the actual sentry battery that lay outside the old body footprint',()=>{
 const op=range(),t={id:'sentry-scale',x:0,y:0,z:0,yaw:0,aimYaw:0,aimPitch:0,rounds:500,cool:0,enabled:false,firing:0};op.turrets.push(t);Object.assign(op.player,{x:1.15,z:-.16});
 for(let i=0;i<24;i++)op.step(.05,{yaw:0,side:-1});assert.ok(op.player.x>=.53+.36-2e-5,'native body stops at decoded battery rather than passing 18 cm inside it');assert.ok(op.player.x<1.0);
 const cp=JSON.parse(JSON.stringify(op.checkpoint())),restored=field.createFieldOperation({mission,resume:cp});assert.equal(restored.turrets[0].id,t.id);assert.equal(restored.turrets[0].rounds,500);
});

for(const id of ['m41a_pulse_rifle','m56_smartgun','m37a2_shotgun','m4a3_service_pistol','vp70_pistol','m41ae2_heavy_rifle','m4ra_battle_rifle','m42a_scope_rifle','m39_submachine_gun','nsg23_assault_rifle','dv303_bolt_gun','m83_sadar'])test(id+': accepted native shot spends one round and emits its view effect from the real FPS/TPS model muzzle',()=>{
 for(const third of [false,true]){const op=range(id),{scene,camera,v}=view(op);for(let n=0;n<20;n++)v.update(.05,{time:op.time,third,aim:true});scene.updateMatrixWorld(true);
  const source=third?scene.getObjectByName('player-body').getObjectByName(id):camera.getObjectByName('player-held').getObjectByName(id),expected=new T.Vector3(...source.userData.muzzle).applyMatrix4(source.matrixWorld),before=op.arsenal.state.loaded[id];
  op.step(.01,{fire:true});const events=op.drain(),packet=events.find(e=>e.type==='shot'||e.type==='rocket');assert.ok(packet,id+' real accepted packet');assert.equal(op.arsenal.state.loaded[id],before-1);
  const beforeNodes=new Set(v.root.children);v.event(packet);const flash=v.root.children.find(o=>o.isPointLight&&o.color.getHex()===(packet.type==='rocket'?0xffb070:0xffc98a)&&o.intensity>0);assert.ok(flash);near(flash.position,expected,2e-5);if(packet.type==='shot'){const tracers=v.root.children.filter(o=>!beforeNodes.has(o)&&o.isMesh&&o.scale.x===.014&&o.scale.y===.014);assert.equal(tracers.length,packet.pellets?.length??1);for(const line of tracers){line.updateMatrixWorld(true);near(new T.Vector3(0,0,-.5).applyMatrix4(line.matrixWorld),expected,2e-5);}}v.dispose();
 }
});
