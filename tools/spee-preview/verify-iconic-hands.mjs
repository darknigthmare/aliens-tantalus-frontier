import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {initFigures,loadMachines,loadHumans,buildHuman,buildWeapon,buildHeldArms,animateHuman} from '../../src/spee/rendering/figures.mjs';
import {createGameView} from '../../src/spee/rendering/game-view.mjs';
import {sentryMuzzle} from '../../src/spee/game/field-sim.mjs';

// Kinematic view fixture: shipped machine meshes and human rest rigs, no renderer or simulated pixels.
const canvases=[];
globalThis.document={createElement(type){assert.equal(type,'canvas');const c={width:1,height:1,words:[]},noop=()=>{};
 const context=new Proxy({canvas:c,fillText(s){c.words.push(String(s));},measureText:s=>({width:String(s).length*8}),createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:noop});c.getContext=()=>context;canvases.push(c);return c;}};
initFigures(T);const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),bytes=id=>readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url)),doc=id=>{const b=bytes(id);return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));};
await loadMachines(T,{urls:Object.fromEntries(['m314_motion_tracker','uscm_hand_welder','m41a_pulse_rifle','ua571c','m577'].map(id=>[id,id])),parse:async id=>{const b=bytes(id);return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}});
await loadHumans(T,{urls:{male:'male',female:'female'},parse:async sex=>{const scene=new T.Group();scene.userData.rig=doc('human-'+sex).nodes.find(n=>n.extras?.rig).extras.rig;return {scene};},image:async()=>new T.Texture()});
const near=(a,b,t=.00002)=>assert.ok(a.distanceTo(b)<t,`${a.toArray()} differs from ${b.toArray()}`),look={top:0x555544,legs:0x555544,boots:0x181818,bare:true,shaved:true};
function fixture(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(74,1.6,.01,100);scene.add(camera);
 const site={ground:()=>0,boxes:[],doors:[],flags:[],points:[],height:3,zeroG:false,indoor:false},player={x:0,y:0,z:0,yaw:0,pitch:0,moving:0,grounded:true,down:0,tracker:false,welding:null,reach:0,reloading:0,recoil:0},body={s:{dressed:{},breath:0,shaking:0,chill:0}},requested=[];
 const op={player,site,body,mission:{objectives:[]},arsenal:{state:{activeWeapon:'m41a_pulse_rifle',activeLed:'95',torchBatteryPct:100}},time:0,armed:true,objectiveIndex:0,enemies:[],mates:[],civilians:[],eggs:[],cocoons:[],traces:[],loot:[],turrets:[],pools:[],flares:[],projectiles:[],vehicle:{x:6,z:0,yaw:.3,speed:0},tracker(range){requested.push(range);return [{x:0,z:5,d:5}];}},stage={ambient:new T.AmbientLight(0xffffff,1),sun:null,air:{lights:[],sky:null},update(){},reflect(){},dispose(){}},view=createGameView(T,scene,camera,site,{op,stage,quality:0});
 const update=(options={})=>{op.time+=1/60;view.update(1/60,{time:op.time,...options});scene.updateMatrixWorld(true);};return {scene,camera,site,op,player,view,update,requested};
}
const visible=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true;},find=(root,name)=>{const a=[];root.traverse(o=>{if(o.name===name)a.push(o);});return a;};

test('M314 replaces the rifle in both views, reads real motion contacts and reuses one live screen across switches',()=>{
 const f=fixture();f.update({aim:true});f.player.tracker=true;f.update({aim:true});const screen=f.camera.getObjectByName('m314-live-display'),texture=screen.material.map;
 assert.equal(texture.image.width,300);assert.equal(texture.image.height,224);assert.equal(f.camera.fov,74,'tracker has no ironsight zoom');assert.deepEqual(f.requested,[30]);assert.ok(texture.image.words.includes('5.0'));
 assert.equal(screen.parent.name,'m314_motion_tracker');assert.equal(screen.parent.getObjectByName('screen').visible,false);const normal=new T.Vector3(0,0,1).transformDirection(screen.matrixWorld),toCamera=f.camera.getWorldPosition(new T.Vector3()).sub(screen.getWorldPosition(new T.Vector3())).normalize();assert.ok(normal.dot(toCamera)>.9,'glass faces the reader');
 const before=canvases.filter(c=>c.width===300&&c.height===224).length;
 for(let i=0;i<8;i++){f.update({third:true,aim:true});const body=f.scene.getObjectByName('player-body');assert.equal(body.getObjectByName('m314-live-display'),screen);assert.equal(find(body,'m41a_pulse_rifle').length,0,'no ghost rifle in TPS');f.update({third:false});assert.equal(screen.parent.parent.name,'player-held');f.player.tracker=false;f.update();f.player.tracker=true;f.update();assert.equal(f.camera.getObjectByName('m314-live-display'),screen);}
 assert.equal(canvases.filter(c=>c.width===300&&c.height===224).length,before);assert.equal(find(f.scene,'m314-live-display').length,1);assert.equal(screen.material.map,texture);let disposed=0;texture.addEventListener('dispose',()=>disposed++);f.view.dispose();assert.equal(disposed,1);assert.equal(find(f.scene,'m314-live-display').length,0);
});

test('only an accepted welding packet equips the hand tool and lights its contact, without a spare left hand',()=>{
 const f=fixture();f.player.reach=.35;f.player.use=1;f.player.device={kind:'seam',x:0,z:1};f.update();assert.equal(f.view.root.getObjectByName('uscm-welder-arc').visible,false,'prompt alone emits no arc');
 f.player.welding={id:'door-1',at:[0,1.35,1],cut:false};f.update({aim:true});const held=f.camera.getObjectByName('player-held'),tool=held.getObjectByName('uscm_hand_welder');assert.ok(tool?.userData.tool);assert.equal(f.camera.fov,74);assert.equal(f.camera.getObjectByName('player-reach-arm').visible,false);assert.equal(held.children[1].children[1].visible,false,'offhand hidden for single-hand tool');assert.equal(find(held,'m41a_pulse_rifle').length,0);
 const arc=f.view.root.getObjectByName('uscm-welder-arc'),light=f.view.root.getObjectByName('uscm-welder-arc-light');assert.equal(arc.visible,true);near(arc.position,new T.Vector3(0,1.35,1));assert.ok(light.intensity>0);assert.ok(Math.max(...arc.scale.toArray())<.02,'local arc, no long beam');
 f.update({third:true});const body=f.scene.getObjectByName('player-body');assert.ok(body.getObjectByName('uscm_hand_welder'));assert.equal(find(body,'m41a_pulse_rifle').length,0);
 f.player.welding=null;f.update();assert.equal(arc.visible,false);assert.equal(light.intensity,0);assert.ok(held.getObjectByName('m41a_pulse_rifle'),'normal weapon returns when accepted work ends');f.view.dispose();
});

test('UA571 head follows accepted aim and flash while its base stays fixed; M577 parked door animates independently of wheels',()=>{
 const f=fixture(),t={id:'test-sentry',x:2,y:0,z:3,yaw:.6,aimYaw:1.2,aimPitch:.3,firing:.06};f.op.turrets.push(t);f.update();const sentry=find(f.view.root,'ua571c')[0],{head,muzzle}=sentry.userData,stand=sentry.getObjectByName('stand'),base=stand.matrixWorld.clone();assert.equal(sentry.rotation.y,.6);near(muzzle.getWorldPosition(new T.Vector3()),new T.Vector3(...sentryMuzzle(t)),.000001);assert.equal(sentry.getObjectByName('ua571-muzzle-flash').visible,true);
 t.aimYaw=-.4;t.aimPitch=-.2;t.firing=0;f.update();assert.deepEqual(stand.matrixWorld.elements,base.elements);near(muzzle.getWorldPosition(new T.Vector3()),new T.Vector3(...sentryMuzzle(t)),.000001);assert.equal(sentry.getObjectByName('ua571-muzzle-flash').visible,false);
 const apc=find(f.view.root,'m577')[0];for(let i=0;i<60;i++)f.update();assert.ok(apc.userData.doorOpen>.99);const wheel=apc.userData.wheels[0],spin=wheel.rotation.x;f.op.vehicle.speed=3;for(let i=0;i<60;i++)f.update();assert.ok(apc.userData.doorOpen<.01);assert.ok(wheel.rotation.x>spin);f.op.vehicle.speed=0;f.player.vehicle=true;f.player.seat='driver';for(let i=0;i<60;i++)f.update();assert.ok(apc.userData.doorOpen<.01);f.view.dispose();
});

for(const sex of ['male','female'])test(`welder ${sex}: right palm closes on shipped grip, free left arm rests without stretching`,()=>{
 const h=buildHuman({look,weapon:'uscm_hand_welder',sex,seed:0}),F=h.fit,W=h.weapon,palm=i=>new T.Vector3((i?-1:1)*Math.abs(F.grip[0]),F.grip[1],F.grip[2]).applyMatrix4(h.arms[i].hand.matrixWorld),lengths=h.arms.map(a=>[a.la,a.lb]);assert.equal(W.userData.single,true);
 for(const crouch of [false,true])for(const aim of [0,1])for(const pitch of [-.6,0,.6]){for(let frame=0;frame<60;frame++)animateHuman(h,1/60,{aim,pitch,crouch});h.root.updateMatrixWorld(true);near(palm(0),new T.Vector3(...W.userData.grip).applyMatrix4(W.matrixWorld),.001);assert.ok(palm(1).distanceTo(new T.Vector3(...W.userData.fore).applyMatrix4(W.matrixWorld))>.2,'left palm is not cupping the tool');for(const [i,a] of h.arms.entries()){assert.ok(Math.abs(a.a.position.distanceTo(a.b.position)-lengths[i][0])<.000001);assert.ok(Math.abs(a.b.position.distanceTo(a.end)-lengths[i][1])<.000001);}h.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));}
 const pair=buildHeldArms(W.userData,{look,sex});pair.updateMatrixWorld(true);const grip=new T.Vector3(Math.abs(F.grip[0]),F.grip[1],F.grip[2]).applyMatrix4(pair.children[0].getObjectByName('handR').matrixWorld);near(grip,new T.Vector3(...W.userData.grip));
});

test('M314 FPS keeps its actual skinned forearms below the CRT with both palms fixed and full segment lengths',async()=>{
 // Replace the earlier joint-only fixture with the shipped human skins for a real visibility-intersection check.
 await loadHumans(T,{urls:{male:'male',female:'female'},parse:async sex=>{const b=bytes('human-'+sex);return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');},image:async()=>new T.Texture()});
 const look={top:'camo',legs:'camo',armor:0x5b6049,rolled:true,camo:'olive',boots:0x1b1a18};
 for(const sex of ['male','female']){
  const rig=JSON.parse(doc('human-'+sex).nodes.find(n=>n.extras?.rig).extras.rig),u=buildWeapon('m314_motion_tracker').userData,pair=buildHeldArms(u,{look,sex}),held=new T.Group();held.rotation.y=Math.PI;held.add(pair);
  assert.equal(pair.children.length,2);const rest=n=>new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(rig.bones[n]));
  for(const [dx,dy] of [[0,0],[-.004,-.004],[.004,.004]]){
   held.position.set(-.09+dx,-.015+dy,-.26);held.updateMatrixWorld(true);let skinVertices=0;
   pair.traverse(o=>{if(o.isSkinnedMesh){assert.equal(o.visible,true);o.skeleton.update();o.computeBoundingSphere();skinVertices+=o.geometry.attributes.position.count;}});assert.ok(skinVertices>1000,'actual shipped skin, not the earlier empty-rig fixture');
   for(const [i,root] of pair.children.entries()){
    const side=i?'L':'R',up=root.getObjectByName('up'+side),fore=root.getObjectByName('fore'+side),hand=root.getObjectByName('hand'+side),palm=new T.Vector3((i?-1:1)*Math.abs(rig.grip[0]),rig.grip[1],rig.grip[2]).applyMatrix4(hand.matrixWorld),at=new T.Vector3(...(i?u.fore:u.grip)).applyMatrix4(held.matrixWorld);
    near(palm,at,.00002);assert.equal(root.visible,true);for(const n of [up,fore,hand])near(n.scale,new T.Vector3(1,1,1),.00002);
    const a=up.getWorldPosition(new T.Vector3()),b=fore.getWorldPosition(new T.Vector3()),c=hand.getWorldPosition(new T.Vector3());assert.ok(a.z<-.15,'shoulder stays in front of the camera near plane');
    assert.ok(Math.abs(a.distanceTo(b)-rest('up'+side).distanceTo(rest('fore'+side)))<.00002);assert.ok(Math.abs(b.distanceTo(c)-rest('fore'+side).distanceTo(rest('hand'+side)))<.00002);
   }
   const ray=new T.Raycaster(),origin=new T.Vector3(),p=new T.Vector3();let blocked=0;
   for(let x=-5;x<=5;x++)for(let y=-4;y<=4;y++){
    p.set(u.screen.position[0]+x/5*u.screen.width*.42,u.screen.position[1]+y/4*u.screen.height*.42,u.screen.position[2]).applyMatrix4(held.matrixWorld);ray.set(origin,p.clone().normalize());ray.near=0;ray.far=p.length()-.0001;
    if(ray.intersectObject(pair,true).length)blocked++;
   }
   assert.equal(blocked,0,`${sex}: actual arms must leave all 99 sampled CRT sightlines clear`);
  }
 }
});
