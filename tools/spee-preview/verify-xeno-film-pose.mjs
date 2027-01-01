import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {machineParts} from '../../src/spee/rendering/machine-models.mjs';
import {initFigures,animateXeno,animateHuman,animateWeapon,loadMachines,loadHumans,loadXenos,buildWeapon,buildHuman,buildHeldArms,buildLoader,animateLoader,animateLoaderPilot,buildFacehugger,animateFacehugger,buildXeno} from '../../src/spee/rendering/figures.mjs';

initFigures(T);
// Kinematic fixture: use the shipped GLB's rest joints, without a renderer or a material substitute.
function figure(caste){
 const bytes=readFileSync(new URL(`../spee-assets/models/xeno-${caste}.glb`,import.meta.url));
 const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 const rig=JSON.parse(doc.nodes.find(n=>n.extras?.rig).extras.rig),body=new T.Group(),map={};
 for(const [name,rest] of Object.entries(rig.bones)){
  const joint=new T.Group();new T.Matrix4().fromArray(rest).decompose(joint.position,joint.quaternion,joint.scale);
  body.add(joint);map[name]=joint;
 }
 const limbs=(a,b,length)=>['R','L'].map(q=>({a:map[a+q],b:map[b+q],la:length[0],lb:length[1]}));
 const legs=limbs('thigh','shin',rig.leg);legs.forEach((leg,i)=>{const q=i?'L':'R';leg.m=map['meta'+q];leg.f=map['foot'+q];});
 return {body,...map,belly:[0,1,2,3].map(i=>map['belly'+i]),neck:[0,1,2].map(i=>map['neck'+i]),
  arms:limbs('up','fore',rig.arm),legs,inner:[],tail:Array.from({length:13},(_,i)=>map['tail'+i]),
  caste,quad:caste==='runner',sculpted:true,scale:1,seed:0,t:0,phase:0,blend:0,run:0,fall:0};
}

for(const caste of ['bigchap','warrior'])test(`${caste}: planted heels, reachable short feet and bipedal running`,()=>{
 const h=figure(caste);
 for(const speed of [0,2,6])for(let frame=0;frame<240;frame++){
  animateXeno(h,1/60,{speed,attack:frame>150&&frame<170?.7:0});
  for(const leg of h.legs){
   const toeY=leg.f.position.y-.012,height=leg.m.position.y-toeY;
   assert.ok(height>=.064&&height<=.116,`${caste} ankle ${height} at speed ${speed}`);
   assert.ok(leg.m.position.distanceTo(leg.f.position)<.16,`${caste} metatarsal stretched`);
   assert.ok(leg.f.position.y>=.0119,`${caste} foot below floor`);
  }
  h.body.updateMatrixWorld(true);h.body.traverse(joint=>assert.ok(joint.matrixWorld.elements.every(Number.isFinite),`${caste} non-finite joint`));
 }
 assert.equal(h.run,0,'film biped must not switch to the quadrupedal run');
});

test('Runner retains its raised heel and quadrupedal run',()=>{
 const h=figure('runner');for(let i=0;i<240;i++)animateXeno(h,1/60,{speed:6});
 assert.ok(h.run>.99);for(const leg of h.legs)assert.ok(leg.m.position.y-(leg.f.position.y-.012)>.15);
});


// Machine meshes are the shipped GLBs. Kinematic human tests use the shipped rest rig;
// the final HMS composition fixture additionally loads the real head/headgear meshes.
const fallbackM41a=buildWeapon('m41a_pulse_rifle');
const fallbackFacehugger=buildFacehugger(0);
const machineLoader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const modelDoc=id=>{const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));};
await loadXenos(T,{urls:{facehugger:'facehugger'},parse:async()=>{
 const b=readFileSync(new URL('../spee-assets/models/xeno-facehugger.glb',import.meta.url));return machineLoader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
const adultCastes=['drone','warrior','runner','praetorian','queen','bigchap','neomorph','crusher','predalien'];
await loadXenos(T,{urls:Object.fromEntries(adultCastes.map(c=>[c,c])),parse:async c=>{
 const b=readFileSync(new URL(`../spee-assets/models/xeno-${c}.glb`,import.meta.url));return machineLoader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
test('all nine shipped adult variants load their own skin and keep finite joints through movement, attack and death',()=>{
 for(const caste of adultCastes){
  const h=buildXeno(caste,3);assert.equal(h.sculpted,true,caste);assert.equal(h.caste,caste);assert.equal(h.inner.length,caste==='queen'?2:0);
  for(const options of [{speed:0},{speed:2},{speed:6},{speed:2,attack:.8},{dead:true}]){
   for(let frame=0;frame<60;frame++)animateXeno(h,1/60,options);
   h.root.updateMatrixWorld(true);h.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),`${caste} finite joints`));
  }
  h.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();const p=new T.Vector3();for(let i=0;i<m.geometry.attributes.position.count;i+=113){m.getVertexPosition(i,p);assert.ok(p.toArray().every(Number.isFinite),`${caste} finite deformed skin`);}});
  assert.equal(h.quad,caste==='runner'||caste==='crusher');
  if(caste==='bigchap'||caste==='warrior')assert.equal(h.run,0,`${caste} remains bipedal`);
 }
});
test('Dark Descent Praetorian ships its own pointed crown, side flanges and long dorsal blades on the existing rig',()=>{
 const doc=modelDoc('xeno-praetorian'),source=doc.nodes.find(n=>n.extras?.sourceVariant)?.extras;
 assert.equal(source.sourceVariant,'Aliens: Dark Descent / Praetorian');assert.equal(source.reference,'https://tomycurti.artstation.com/projects/39GyG2');assert.equal(doc.skins[0].joints.length,41);assert.ok(doc.extensionsRequired.includes('EXT_meshopt_compression'));
 const h=buildXeno('praetorian',0);assert.equal(h.inner.length,0);h.root.updateMatrixWorld(true);const inv=h.head.matrixWorld.clone().invert(),cinv=h.chest.matrixWorld.clone().invert(),head=new T.Box3(),p=new T.Vector3();let back=Infinity,sideL=0,sideR=0;
 h.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();const g=m.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  for(let i=0;i<g.attributes.position.count;i++){let hw=0,cw=0;for(let j=0;j<4;j++){const b=m.skeleton.bones[si.getComponent(i,j)],w=sw.getComponent(i,j);if(b===h.head)hw+=w;if(b===h.chest||h.belly.includes(b))cw+=w;}m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld);
   if(hw>.99){const v=p.clone().applyMatrix4(inv);head.expandByPoint(v);if(v.z<-.1&&v.y>.1){if(v.x<-.24)sideL++;if(v.x>.24)sideR++;}}
   if(cw>.99)back=Math.min(back,p.clone().applyMatrix4(cinv).z);
  }
 });
 assert.ok(head.max.y>.44&&head.min.z<-.75,'tall swept triangular crown, distinct from the old short fan');assert.ok(sideL>100&&sideR>100,'both real side-flange surfaces');assert.ok(head.max.x-head.min.x<.7,'not the much broader film Queen crown');assert.ok(back<-.70,'real chest-weighted dorsal blades extend beyond the short shoulder pipes');
 const count=()=>{let n=0;h.root.traverse(m=>{if(m.isSkinnedMesh)n+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;});return n;},near=count();h.detail(true);assert.ok(count()<near*.3,'distant skin retained');h.detail(false);assert.equal(count(),near);
});
test('Dark Descent Praetorian keeps a bipedal stride, raised heels and all real skin above the floor at running speed',()=>{
 for(const speed of [0,2,6]){
  const h=buildXeno('praetorian',0),p=new T.Vector3();for(let frame=0;frame<120;frame++)animateXeno(h,1/60,{speed});
  for(let frame=0;frame<48;frame++){
   animateXeno(h,1/30,{speed});assert.equal(h.quad,false);assert.ok(h.run<.001,'guard must not switch to a crawling run');for(const A of h.arms)assert.ok(Math.abs(A.a.position.distanceTo(A.b.position)-A.la)<.000001,'no arm stretch');
   if(frame%3)continue;h.root.updateMatrixWorld(true);let minY=Infinity;
   h.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();for(let i=0;i<m.geometry.attributes.position.count;i++){m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld);assert.ok(p.toArray().every(Number.isFinite));minY=Math.min(minY,p.y);}});
   assert.ok(minY>-.00005,`Praetorian actual skin below floor at ${speed}: ${minY}`);for(const L of h.legs)assert.ok(L.m.position.y-(L.f.position.y-.012)>.15,'higher digitigrade heel retained');
  }
 }
});
test('Queen shipped crown has distinct wide rear lobes, high crest and hooked cheek shields on the existing head joint',()=>{
 const h=buildXeno('queen',0);h.root.updateMatrixWorld(true);const inv=h.head.matrixWorld.clone().invert(),p=new T.Vector3(),box=new T.Box3();let rearL=0,rearR=0,cheeks=0;
 h.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();const g=m.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  for(let i=0;i<g.attributes.position.count;i++){
   let headWeight=0;for(let j=0;j<4;j++)if(m.skeleton.bones[si.getComponent(i,j)]===h.head)headWeight+=sw.getComponent(i,j);
   if(headWeight<.99)continue;m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld).applyMatrix4(inv);box.expandByPoint(p);
   if(p.z<-.55&&p.y>.25){if(p.x<-.30)rearL++;if(p.x>.30)rearR++;}
   if(Math.abs(p.x)>.10&&p.y<-.08&&p.z>0)cheeks++;
  }
 });
 assert.ok(box.max.x-box.min.x>1,'crown must spread beyond the worker skull');assert.ok(box.max.y>.45,'crown must rise above the head');
 assert.ok(box.min.z<-1,'swept rear crown');assert.ok(rearL>100&&rearR>100,'both wing lobes carry real skin');assert.ok(cheeks>10,'hooked cheek shield skin');
 const doc=modelDoc('xeno-queen');assert.ok(doc.extensionsRequired.includes('EXT_meshopt_compression'));assert.ok(doc.materials.some(m=>m.name.endsWith('~')),'distant skin retained');
});
test('Runner and Crusher planted hands keep their shipped skin above the floor throughout quadrupedal strides',()=>{
 for(const caste of ['runner','crusher'])for(const speed of [2,6]){
  const h=buildXeno(caste,0),p=new T.Vector3();for(let frame=0;frame<120;frame++)animateXeno(h,1/60,{speed});
  for(let frame=0;frame<48;frame++){
   animateXeno(h,1/30,{speed});if(frame%3)continue;h.root.updateMatrixWorld(true);let minY=Infinity;
   h.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();for(let i=0;i<m.geometry.attributes.position.count;i++){m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld);minY=Math.min(minY,p.y);}});
   assert.ok(minY>-.015,`${caste} actual skin below floor at ${speed}: ${minY}`);
  }
  assert.ok(h.run>.99,`${caste} keeps quadrupedal gait`);
 }
});
function huggerEnvelope(h){
 h.root.updateMatrixWorld(true);const p=new T.Vector3(),box=new T.Box3();let radius=0,vertices=0;
 h.root.traverse(m=>{if(!m.isMesh)return;m.skeleton?.update();for(let i=0;i<m.geometry.attributes.position.count;i++){m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld);assert.ok(p.toArray().every(Number.isFinite),'finite deformed skin');box.expandByPoint(p);radius=Math.max(radius,Math.hypot(p.x,p.z));vertices++;}});
 return {box,radius,vertices};
}
test('facehugger shipped skin has eight articulated three-phalange digits, two respiratory sacs and a full tapering tail',()=>{
 const h=buildFacehugger(0),doc=modelDoc('xeno-facehugger'),bones=JSON.parse(doc.nodes.find(n=>n.extras?.rig).extras.rig).bones;
 assert.equal(h.legs.length,8);assert.equal(h.knuckles.length,8);assert.equal(h.tips.length,8);assert.equal(h.sacs.length,2);assert.equal(h.tail.length,9);
 assert.ok(doc.extensionsRequired.includes('EXT_meshopt_compression'),'shipped compression');assert.ok(doc.materials.some(m=>m.name.endsWith('~')),'shipped distant skin');
 const used=new Set();let vertices=0,maxRestError=0;h.root.updateMatrixWorld(true);
 h.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();const g=m.geometry,p=new T.Vector3(),rest=new T.Vector3();vertices+=g.attributes.position.count;
  for(let i=0;i<g.attributes.position.count;i++){let sum=0;for(let j=0;j<4;j++){const w=g.attributes.skinWeight.getComponent(i,j);sum+=w;if(w>.01)used.add(m.skeleton.bones[g.attributes.skinIndex.getComponent(i,j)].name);}assert.ok(Math.abs(sum-1)<.008,'normalized skin influences');rest.fromBufferAttribute(g.attributes.position,i);m.getVertexPosition(i,p);maxRestError=Math.max(maxRestError,p.distanceTo(rest));}
 });
 assert.ok(vertices>16000,'actual sculpted skin, no fallback');assert.ok(maxRestError<.00003,`reparented phalanges preserve bind pose: ${maxRestError}`);
 for(let i=0;i<8;i++){assert.equal(h.knuckles[i].parent,h.legs[i]);assert.equal(h.tips[i].parent,h.knuckles[i]);for(const n of ['leg','knuckle','tip'])assert.ok(used.has(n+i),`${n+i} influences the actual skin`);}
 for(const n of ['body','sac0','sac1',...Array.from({length:9},(_,i)=>'tail'+i)])assert.ok(used.has(n),n);
 assert.ok(bones.leg0[12]<0&&bones.leg1[12]>0,'opposed finger pairs');assert.ok(bones.tail8[14]<-.7,'full-length tail retained');
 const e=huggerEnvelope(h);assert.ok(e.box.max.x-e.box.min.x>.54,'long finger silhouette');assert.ok(e.box.max.z-e.box.min.z>1,'full palm and tail silhouette');
});
test('facehugger contained pose keeps every shipped skin vertex inside the film tube while only sacs breathe',()=>{
 const h=buildFacehugger(13);const phase=h.phase,rootScale=h.root.scale.toArray();let frozen=null,sacScale=null,breathing=false;
 // Propstore film tube: overall 33 x 33 x 86.5 cm. Cabinet integration reserves this inner cylinder.
 // Root is at y=1.324 m, glass cavity is y=1.082..1.566 m, safe radius 0.128 m.
 for(const dt of [0,.5,.5,.5,.5,.5,.5,10,60,3600]){
  animateFacehugger(h,dt,{contained:true,speed:6,attack:1,dead:true});const e=huggerEnvelope(h);
  assert.ok(e.radius<.128,`skin crossed safe cylinder: ${e.radius}`);assert.ok(e.box.min.y>=-.242&&e.box.max.y<=.242,`skin crossed cap: ${e.box.min.y}..${e.box.max.y}`);
  const pose=[...h.legs,...h.knuckles,...h.tips,...h.tail].map(j=>[...j.position.toArray(),...j.quaternion.toArray()]);if(frozen)assert.deepEqual(pose,frozen,'contained digits and coiled tail cannot scamper or drift');else frozen=pose;
  if(sacScale&&h.sacs[0].scale.y!==sacScale)breathing=true;sacScale=h.sacs[0].scale.y;
  assert.equal(h.phase,phase);assert.deepEqual(h.root.scale.toArray(),rootScale,'containment does not shrink the specimen');
 }
 assert.ok(breathing,'sacs breathe in the fixed specimen pose');
});
test('facehugger free locomotion, attack, death and return from containment keep the real skin finite',()=>{
 const h=buildFacehugger(2);let moving=false,previous=null;
 for(const speed of [0,2,6])for(let frame=0;frame<60;frame++){
  animateFacehugger(h,1/60,{speed});if(previous&&speed&&h.legs[0].rotation.y!==previous)moving=true;previous=h.legs[0].rotation.y;
  if(frame%20===0){const e=huggerEnvelope(h);assert.ok(e.box.max.z-e.box.min.z>.80,'free tail remains extended');assert.ok(e.box.max.x-e.box.min.x>.45,'free fingers remain spread');}
 }
 assert.ok(moving,'locomotion drives the digits');animateFacehugger(h,1/60,{attack:1});assert.equal(h.body.position.y,.7);assert.equal(h.body.rotation.x,-.7);huggerEnvelope(h);
 for(let i=0;i<240;i++)animateFacehugger(h,1/60,{dead:true});assert.ok(Math.abs(h.body.rotation.z-Math.PI)<1e-9);assert.equal(h.body.position.y,.12);
 const deadTail=h.tail.map(j=>[...j.position.toArray(),...j.quaternion.toArray()]);animateFacehugger(h,1,{dead:true});assert.deepEqual(h.tail.map(j=>[...j.position.toArray(),...j.quaternion.toArray()]),deadTail,'dead tail stays still');huggerEnvelope(h);
 animateFacehugger(h,1/60,{contained:true});animateFacehugger(h,1/60,{speed:2});assert.equal(h.body.position.z,0);assert.ok(h.body.rotation.x===0);assert.ok(h.knuckles[0].rotation.z===0);assert.ok(huggerEnvelope(h).box.min.z<-.6,'released specimen uncurls its full tail');
});
test('facehugger built-in fallback remains contained when the GLB is unavailable',()=>{
 animateFacehugger(fallbackFacehugger,1,{contained:true});const e=huggerEnvelope(fallbackFacehugger);assert.ok(e.vertices>0);assert.ok(e.radius<.128,`fallback radius: ${e.radius}`);assert.ok(e.box.min.y>=-.242&&e.box.max.y<=.242,`fallback caps: ${e.box.min.y}..${e.box.max.y}`);
});
await loadMachines(T,{urls:Object.fromEntries(['m41a_pulse_rifle','m240_incinerator','m37a2_shotgun','m56_smartgun','m56_harness','m56_hms','p5000'].map(id=>[id,id])),parse:async id=>{
 const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));return machineLoader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}});
const humanRig=modelDoc('human-male').nodes.find(n=>n.extras?.rig).extras.rig;
await loadHumans(T,{urls:{male:'male',female:'female'},parse:async sex=>{const scene=new T.Group();scene.userData.rig=modelDoc('human-'+sex).nodes.find(n=>n.extras?.rig).extras.rig;return {scene};},image:async()=>new T.Texture()});
const bareLook={top:0x555544,legs:0x555544,boots:0x181818,bare:true,shaved:true},grip=JSON.parse(humanRig).grip;
const palm=(hand,i)=>new T.Vector3((i?-1:1)*Math.abs(grip[0]),grip[1],grip[2]).applyMatrix4(hand.matrixWorld);

test('M37A2 cycles its real slide once, support palm follows, both views return before next shot',()=>{
 const g=buildWeapon('m37a2_shotgun'),pump=g.getObjectByName('pump'),rest=pump.position.z,arms=buildHeldArms(g.userData,{look:bareLook}),human=buildHuman({look:bareLook,weapon:'m37a2_shotgun',seed:0,sex:'male'});
 for(let n=0;n<90;n++)animateHuman(human,1/60,{aim:1});
 assert.ok(pump.children.some(n=>n.isMesh),'slide must carry the shipped mesh');
 for(const age of [0,.12,.23,.38,.54,.66,.85,Infinity]){
  const shift=animateWeapon(g,age);arms.userData.pump(shift);arms.updateMatrixWorld(true);
  assert.ok(Math.abs((pump.position.z-rest)-shift)<1e-10);
  const target=new T.Vector3(...g.userData.fore);target.z+=shift;
  assert.ok(palm(arms.children[1].getObjectByName('handL'),1).distanceTo(target)<1e-5,`first person support palm at ${age}: ${palm(arms.children[1].getObjectByName('handL'),1).toArray()} target ${target.toArray()} err ${palm(arms.children[1].getObjectByName('handL'),1).distanceTo(target)}`);
  animateHuman(human,1/60,{aim:1,shotAge:age});human.root.updateMatrixWorld(true);
  const thirdTarget=new T.Vector3(...human.weapon.userData.fore);thirdTarget.z+=shift;thirdTarget.applyMatrix4(human.weapon.matrixWorld);
  assert.ok(palm(human.arms[1].hand,1).distanceTo(thirdTarget)<.001,`third person support palm at ${age}: ${palm(human.arms[1].hand,1).distanceTo(thirdTarget)}`);
  if(age>=.66)assert.equal(shift,0);else if(age>.12)assert.ok(shift<0);
 }
 assert.equal(pump.position.z,rest,'no drift after completion');
 const smart=buildWeapon('m56_smartgun'),before=smart.children.map(p=>p.position.toArray());assert.equal(animateWeapon(smart,.38),0);assert.deepEqual(smart.children.map(p=>p.position.toArray()),before);
});

for(const sex of ['male','female'])test(`M41A underbarrel pump follows accepted grenades and the ${sex} support palm in both views`,()=>{
 const g=buildWeapon('m41a_pulse_rifle'),pump=g.getObjectByName('pump'),rest=pump.position.z,arms=buildHeldArms(g.userData,{look:bareLook,sex}),human=buildHuman({look:bareLook,weapon:'m41a_pulse_rifle',seed:0,sex});
 assert.ok(pump.children.some(n=>n.isMesh),'use the shipped underbarrel pump');
 assert.deepEqual(g.userData.glMuzzle,[0,-.011,.5224],'anchor is build_weapons.py gl_muzzle in model coordinates');
 assert.ok(g.userData.glMuzzle[1]<g.userData.muzzle[1],'launch from the lower barrel');
 for(let n=0;n<90;n++)animateHuman(human,1/60,{aim:1});
 const handPalm=(h,i)=>new T.Vector3((i?-1:1)*Math.abs(human.fit.grip[0]),human.fit.grip[1],human.fit.grip[2]).applyMatrix4(h.matrixWorld);
 for(const age of [0,.12,.23,.38,.54,.66,.85,Infinity]){
  assert.equal(animateWeapon(g,age),0,'rifle shots must not cycle the underbarrel');
  const shift=animateWeapon(g,Infinity,age);arms.userData.pump(shift);arms.updateMatrixWorld(true);
  assert.ok(Math.abs((pump.position.z-rest)-shift)<1e-10);
  const target=new T.Vector3(...g.userData.fore);target.z+=shift;
  assert.ok(handPalm(arms.children[1].getObjectByName('handL'),1).distanceTo(target)<1e-5,`first person palm at ${age}`);
  animateHuman(human,1/60,{aim:1,grenadeAge:age});human.root.updateMatrixWorld(true);
  const thirdTarget=new T.Vector3(...human.weapon.userData.fore);thirdTarget.z+=shift;thirdTarget.applyMatrix4(human.weapon.matrixWorld);
  assert.ok(handPalm(human.arms[1].hand,1).distanceTo(thirdTarget)<.001,`third person palm at ${age}: ${handPalm(human.arms[1].hand,1).distanceTo(thirdTarget)} / ${handPalm(human.arms[1].hand,1).toArray()} / ${thirdTarget.toArray()}`);
  if(age>=.66)assert.equal(shift,0);else if(age>.12)assert.ok(shift<0);
 }
 assert.equal(pump.position.z,rest,'no drift after completion');
 assert.equal(animateWeapon(g,Infinity,.38),-.075,'stroke is a project animation setting');
 assert.equal(animateWeapon(g,.38),0,'ordinary shot also resets a previous grenade pose');
 const shotgun=buildWeapon('m37a2_shotgun');assert.equal(animateWeapon(shotgun,Infinity,.38),0,'grenade event must not cycle M37A2');assert.equal(animateWeapon(shotgun,.38),-.085);
});

test('M41A fallback cycles its existing lower fore-end without moving the barrel',()=>{
 const pump=fallbackM41a.getObjectByName('pump'),rest=pump.position.z,fixed=fallbackM41a.children.filter(o=>o!==pump),positions=fixed.map(o=>o.position.toArray());assert.ok(pump.children.length>0);
 // The former [0,0,.614] was the uncalibrated primitive's local tip, not a metre-space contract.
 const actualTip=(poison=0)=>{fallbackM41a.updateMatrixWorld(true);const tip=new T.Vector3(...fallbackM41a.userData.glMuzzle).applyMatrix4(fallbackM41a.matrixWorld),axis=new T.Vector3(0,0,1).transformDirection(fallbackM41a.matrixWorld),ray=new T.Raycaster(tip.addScaledVector(axis,.02+poison),axis.negate(),0,.03),hit=ray.intersectObject(fallbackM41a,true)[0];assert.ok(hit&&Math.abs(hit.distance-.02)<.0001,'accepted grenade emitter meets the actual visible barrel cap');};
 actualTip();assert.throws(()=>actualTip(.04),/actual visible barrel cap/);
 assert.equal(animateWeapon(fallbackM41a,.38),0);assert.equal(pump.position.z,rest);
 assert.equal(animateWeapon(fallbackM41a,Infinity,.38),-.075);assert.equal(pump.position.z,rest-.075);assert.deepEqual(fixed.map(o=>o.position.toArray()),positions,'barrel and body stay fixed');
 assert.equal(animateWeapon(fallbackM41a,Infinity,.7),0);assert.equal(pump.position.z,rest);actualTip();
});

for(const sex of ['male','female'])test(`M41A ${sex} idle and aimed launches match the accepted direction without stretching hands`,()=>{
 const h=buildHuman({look:bareLook,weapon:'m41a_pulse_rifle',seed:0,sex}),F=h.fit,palmAt=i=>new T.Vector3((i?-1:1)*Math.abs(F.grip[0]),F.grip[1],F.grip[2]).applyMatrix4(h.arms[i].hand.matrixWorld);
 for(const aim of [.35,1])for(const pitch of [-.8,0,.8])for(const crouch of [false,true])for(const weaponYaw of [-.2,0,.2]){
  for(let n=0;n<45;n++)animateHuman(h,1/60,{aim,pitch,crouch});
  for(const grenadeAge of [0,.04,.1]){
   animateHuman(h,1/60,{aim,pitch,crouch,grenadeAge,weaponYaw,weaponPitch:pitch});h.root.updateMatrixWorld(true);
   const actual=new T.Vector3(0,0,1).transformDirection(h.weapon.matrixWorld),expected=new T.Vector3(Math.sin(weaponYaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(weaponYaw)*Math.cos(pitch));
   assert.ok(actual.distanceTo(expected)<1e-6,'first launch frame must align even from low ready');
   for(const i of [0,1]){const anchor=i?h.weapon.userData.fore:h.weapon.userData.grip??[0,-.045,-.005],target=new T.Vector3(...anchor).applyMatrix4(h.weapon.matrixWorld);assert.ok(palmAt(i).distanceTo(target)<.001,`${sex} ${i?'support':'trigger'} palm at pitch ${pitch} crouch ${crouch} yaw ${weaponYaw}: ${palmAt(i).distanceTo(target)} arms ${JSON.stringify({a:h.arms[i].a.position.toArray(),b:h.arms[i].b.position.toArray(),end:h.arms[i].end.toArray(),la:h.arms[i].la,lb:h.arms[i].lb,palm:palmAt(i).toArray(),target:target.toArray()})}`);assert.ok(Math.abs(h.arms[i].a.position.distanceTo(h.arms[i].b.position)-h.arms[i].la)<1e-6,'upper arm stays rigid');assert.ok(Math.abs(h.arms[i].b.position.distanceTo(h.arms[i].end)-h.arms[i].lb)<1e-6,'forearm stays rigid');}
  }
 }
});

for(const sex of ['male','female'])test(`M240 ${sex} flame pose follows its accepted axis with both palms on the shipped model`,()=>{
 const h=buildHuman({look:bareLook,weapon:'m240_incinerator',seed:0,sex}),F=h.fit,g=h.weapon,arms=buildHeldArms(g.userData,{look:bareLook,sex});
 assert.ok(g.getObjectByName('tank')?.children.some(o=>o.isMesh)&&g.getObjectByName('trigger'),'use the shipped M240');assert.deepEqual(g.userData.muzzle,[0,.051,.65]);
 const palmOf=(hand,i)=>new T.Vector3((i?-1:1)*Math.abs(F.grip[0]),F.grip[1],F.grip[2]).applyMatrix4(hand.matrixWorld);
 arms.updateMatrixWorld(true);for(const i of [0,1]){const anchor=i?g.userData.fore:g.userData.grip??[0,-.045,-.005];assert.ok(palmOf(arms.children[i].getObjectByName(i?'handL':'handR'),i).distanceTo(new T.Vector3(...anchor))<.001,'first person palm closes on its actual anchor');}
 for(const aim of [.35,1])for(const pitch of [-.8,0,.8])for(const crouch of [false,true])for(const weaponYaw of [-.2,0,.2])for(const speed of [0,2]){
  for(let n=0;n<12;n++)animateHuman(h,1/60,{aim,pitch,crouch,speed});
  animateHuman(h,1/60,{aim,pitch,crouch,speed,weaponYaw,weaponPitch:pitch});h.root.updateMatrixWorld(true);
  const actual=new T.Vector3(0,0,1).transformDirection(g.matrixWorld),expected=new T.Vector3(Math.sin(weaponYaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(weaponYaw)*Math.cos(pitch));assert.ok(actual.distanceTo(expected)<1e-6,'jet and visible barrel have one axis even from low ready');
  for(const i of [0,1]){const anchor=i?g.userData.fore:g.userData.grip??[0,-.045,-.005],target=new T.Vector3(...anchor).applyMatrix4(g.matrixWorld);assert.ok(palmOf(h.arms[i].hand,i).distanceTo(target)<.001,`${sex} M240 palm${i} pitch${pitch} crouch${crouch} yaw${weaponYaw}`);assert.ok(Math.abs(h.arms[i].a.position.distanceTo(h.arms[i].b.position)-h.arms[i].la)<1e-6);assert.ok(Math.abs(h.arms[i].b.position.distanceTo(h.arms[i].end)-h.arms[i].lb)<1e-6);}
 }
});

test('M56 rigid links keep the plate socket, elbow and offset spigot connected while carrying',()=>{
 const h=buildHuman({look:bareLook,weapon:'m56_smartgun',seed:0,sex:'male'});assert.ok(h.rig);
 for(const speed of [0,2,6])for(const aim of [0,1])for(const pitch of [-.9,0,.9])for(const crouch of [false,true])for(const weaponYaw of [-.16,.16])for(let n=0;n<45;n++){
  animateHuman(h,1/60,{speed,aim,pitch,crouch,weaponYaw,weaponPitch:pitch});h.root.updateMatrixWorld(true);
  const socket=new T.Vector3(0,0,.016).applyMatrix4(h.rig.plate.matrixWorld),start=new T.Vector3().applyMatrix4(h.rig.up.matrixWorld),elbow=new T.Vector3(0,0,.287).applyMatrix4(h.rig.up.matrixWorld),fore=new T.Vector3().applyMatrix4(h.rig.fore.matrixWorld);
  const spigot=new T.Vector3(0,.098,.287).applyMatrix4(h.rig.fore.matrixWorld),mount=new T.Vector3(...h.weapon.userData.mount).applyMatrix4(h.weapon.matrixWorld);
  assert.ok(socket.distanceTo(start)<1e-6,'upper link must start at the rotated plate socket');assert.ok(elbow.distanceTo(fore)<1e-6,'rigid elbow must connect');
  const direction=new T.Vector3(0,0,1).transformDirection(h.weapon.matrixWorld),expected=new T.Vector3(Math.sin(weaponYaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(weaponYaw)*Math.cos(pitch));
  assert.ok(direction.distanceTo(expected)<1e-6,'visible barrel must follow the assisted yaw/pitch independently of shoulder aim');
  assert.ok(spigot.distanceTo(mount)<1e-6,`spigot detached speed=${speed} aim=${aim} pitch=${pitch} crouch=${crouch} distance=${spigot.distanceTo(mount)}`);
 }
});


// A/B film stills distinguish the dark right head unit from the shoulder lamp.
// This is an equipment/connection contract for the reviewed photo-fit model,
// not a surveyed prop dimension or a substitute for the independent image review.
function hmsMeshPart(part){
 assert.ok(part, 'decoded HMS part missing');const g=new T.Group();g.position.copy(part.pos);
 for(const m of part.meshes)g.add(new T.Mesh(m.geo,new T.MeshBasicMaterial({side:T.DoubleSide})));
 g.updateMatrixWorld(true);return g;
}
function hmsSurfaceGap(a,b){
 const points=g=>g.children.flatMap(m=>Array.from({length:m.geometry.attributes.position.count},(_,i)=>new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(m.matrixWorld)));
 const triangles=g=>g.children.flatMap(m=>{const P=m.geometry.attributes.position,I=m.geometry.index,out=[];for(let i=0;i<(I?.count??P.count);i+=3)out.push(new T.Triangle(...[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(P,I?I.getX(i+j):i+j).applyMatrix4(m.matrixWorld))));return out;});
 let gap=Infinity;const p=new T.Vector3();for(const [x,y]of [[a,b],[b,a]])for(const v of points(x))for(const t of triangles(y))gap=Math.min(gap,v.distanceTo(t.closestPointToPoint(v,p)));return gap;
}
function assertHmsConnections(parts){
 const owned=[];const part=p=>{const g=hmsMeshPart(p);owned.push(g);return g;};try{
 const band=part(parts.find(p=>p.name==='head_mounted_sight')),
  right=part(parts.find(p=>p.name==='optic_right')),
  microphone=parts.find(p=>p.name==='microphone_left'),mic=part(microphone);
 const bounds=g=>new T.Box3().setFromObject(g),rb=bounds(right),mb=bounds(mic);
 assert.ok(rb.max.x<-.09,'decoded optic stays at anatomical right (-X)');assert.ok(mb.min.x>0,'decoded microphone stays at anatomical left (+X)');
 assert.ok(hmsSurfaceGap(band,mic)<.004,'boom must meet the real left-radio surface within the 4mm fit tolerance');
 const boom=part({...microphone,meshes:microphone.meshes.filter(m=>m.slot==='steel')}),capsule=part({...microphone,meshes:microphone.meshes.filter(m=>m.slot==='rubber')});
 assert.ok(boom.children.length&&capsule.children.length,'actual boom and capsule surfaces');assert.ok(hmsSurfaceGap(boom,capsule)<.002,'boom must meet the actual capsule within 2mm');
 assert.ok(new T.Raycaster(new T.Vector3(-.08,.027,.009),new T.Vector3(-1,0,0),0,.07).intersectObject(right,true).length,'right attachment has a real temple-contact surface');
 assert.equal(new T.Raycaster(new T.Vector3(-.21,.016,.06),new T.Vector3(1,0,0),0,.12).intersectObject(right,true).length,0,'the exposed frame opening is not a filled display');
 }finally{for(const g of owned)g.children.forEach(m=>m.material.dispose());}
}
test('M56 HMS decodes the reviewed right open frame and left-radio microphone, preserving the original band/radio',async()=>{
 const parts=machineParts('m56_hms');assert.equal(parts.length,3,'decoded HMS must contain protected band/radio, right optic and left microphone');assertHmsConnections(parts);assert.ok(!parts.flatMap(p=>p.meshes).some(m=>m.slot==='hms_display'),'no shoulder-lamp rectangle on the head');
 // The568-triangle subset was compared exactly to the original c50d1118 GLB.
 // These current guards protect that geometry without editing any old receipt.
 const bytes=readFileSync(new URL('../spee-assets/models/m56_hms.glb',import.meta.url)),{scene}=await machineLoader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');scene.updateMatrixWorld(true);
 const expected={rubber:[380,'bba1f1c97c88a231a10d0bb80ad1bee93361ae3b61d5decf2bab1e4c6956f627'],gun:[188,'6be95799ea3911688911210f162d753667aeef9378ea1d466ba0df6536522660']};let total=0;
 scene.traverse(m=>{if(!m.isMesh||m.parent.name!=='head_mounted_sight')return;const P=m.geometry.attributes.position,I=m.geometry.index,triangles=[];
  for(let i=0;i<(I?.count??P.count);i+=3){const vertices=[0,1,2].map(j=>{const v=new T.Vector3().fromBufferAttribute(P,I?I.getX(i+j):i+j).applyMatrix4(m.matrixWorld),b=Buffer.alloc(24);v.toArray().forEach((n,k)=>b.writeDoubleLE(n,k*8));return b;});triangles.push(Buffer.concat(vertices.sort(Buffer.compare)).toString('hex'));}
  total+=triangles.length;assert.equal(triangles.length,expected[m.material.name][0]);assert.equal(createHash('sha256').update(triangles.sort().join('')).digest('hex'),expected[m.material.name][1],'protected band/radio position bytes');
 });
 assert.equal(total,568);
 const separated=parts.map(p=>({...p,pos:p.pos.clone()}));separated.find(p=>p.name==='microphone_left').pos.x+=.04;
 assert.throws(()=>assertHmsConnections(separated),/boom must meet the real left-radio surface/,'a disconnected boom must fail on real decoded surfaces');
});
for(const sex of ['male','female'])test(`M56 HMS ${sex}: head, personalised helmet, frame/microphone and flexible collar lead stay connected through pose changes`,()=>{
 for(const look of [bareLook,{...bareLook,top:0x273c51,legs:0x4e4934,armor:0x666144}])for(const helmet of [false,'m10','cap']){
  const h=buildHuman({look,weapon:'m56_smartgun',seed:5,skin:3,hair:2,sex,helmet}),baseline=buildHuman({look,weapon:'m41a_pulse_rifle',seed:5,skin:3,hair:2,sex,helmet});assert.ok(h.hms);assert.equal(h.hms.root.parent,h.f);assert.equal(h.hms.cable.parent,h.body);assert.deepEqual(h.root.scale.toArray(),[1,1,1]);assert.deepEqual(h.hms.root.scale.toArray(),[1,1,1]);
  assert.deepEqual(h.f.children.filter(c=>c!==h.hms.root).map(c=>c.name),baseline.f.children.map(c=>c.name),'HMS must not remove or replace chosen headgear');assert.deepEqual(h.f.scale.toArray(),baseline.f.scale.toArray(),'existing sex-specific face fit is unchanged');
  h.root.updateMatrixWorld(true);const local=h.hms.root.matrix.clone(),count=h.hms.cable.geometry.attributes.position.count,samples=[],inverseHms=h.hms.root.matrixWorld.clone().invert();
  for(const name of ['optic_right','microphone_left']){const part=h.hms.root.getObjectByName(name);assert.ok(part,`real decoded ${name}`);part.traverse(m=>{if(!m.isMesh)return;for(const i of [0,Math.floor(m.geometry.attributes.position.count/2),m.geometry.attributes.position.count-1]){const v=new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,i);samples.push({mesh:m,vertex:v,local:v.clone().applyMatrix4(m.matrixWorld).applyMatrix4(inverseHms)});}});}
  for(const speed of [0,2])for(const aim of [0,.5,1])for(const pitch of [-.8,0,.8])for(const crouch of [false,true]){
   for(let n=0;n<12;n++)animateHuman(h,1/60,{speed,pitch,crouch,aim,weaponPitch:pitch});h.root.updateMatrixWorld(true);assert.deepEqual(h.hms.root.matrix.elements,local.elements);
   for(const s of samples)assert.ok(s.vertex.clone().applyMatrix4(s.mesh.matrixWorld).distanceTo(s.local.clone().applyMatrix4(h.hms.root.matrixWorld))<1e-8,'decoded frame/microphone surfaces must follow their head sockets');
   assert.deepEqual(h.root.scale.toArray(),[1,1,1]);assert.deepEqual(h.hms.root.scale.toArray(),[1,1,1]);for(const A of h.arms){assert.ok(Math.abs(A.a.position.distanceTo(A.b.position)-A.la)<1e-6,'upper arm stays rigid');assert.ok(Math.abs(A.b.position.distanceTo(A.end)-A.lb)<1e-6,'forearm stays rigid');}
   const inverse=new T.Matrix4().copy(h.body.matrixWorld).invert(),start=new T.Vector3(.119,.004,-.006).applyMatrix4(h.f.matrixWorld).applyMatrix4(inverse),end=new T.Vector3(h.fit.sh.x*.72,h.fit.sh.y-.1,h.fit.sh.z-.04).applyMatrix4(h.chest.matrixWorld).applyMatrix4(inverse),P=h.hms.cable.geometry.attributes.position;
   const ring=i=>{const q=new T.Vector3();for(let j=0;j<6;j++)q.add(new T.Vector3().fromBufferAttribute(P,i+j));return q.divideScalar(6);};
   assert.ok(ring(0).distanceTo(start)<1e-6);assert.ok(ring(count-6).distanceTo(end)<1e-6);assert.ok([...P.array].every(Number.isFinite));h.hms.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  }
 }
});

for(const sex of ['male','female'])test(`M56 ${sex}: real drum and charging handle service stays attached to the support palm in both views`,()=>{
 const g=buildWeapon('m56_smartgun'),h=buildHuman({look:bareLook,weapon:'m56_smartgun',seed:0,sex}),arms=buildHeldArms(g.userData,{look:bareLook,sex}),F=h.fit;
 const parts=['drum','bolt','trigger'].map(n=>g.getObjectByName(n)),rest=parts.map(p=>({position:p.position.toArray(),rotation:p.rotation.toArray()}));
 assert.ok(parts.every(p=>p.children.some(c=>c.isMesh)),'only shipped GLB parts are animated');
 const palmOf=(hand,i)=>new T.Vector3((i?-1:1)*Math.abs(F.grip[0]),F.grip[1],F.grip[2]).applyMatrix4(hand.matrixWorld);
 for(const pose of [{speed:0,pitch:0,crouch:false},{speed:2,pitch:.6,crouch:true},{speed:2,pitch:-.6,crouch:false}])for(const progress of [0,.05,.12,.22,.36,.55,.66,.75,.82,.9,.97,1]){
  const remaining=progress===1?0:4.2*(1-progress);animateWeapon(g,Infinity,Infinity,{remaining,duration:4.2});arms.userData.smartgunService(g.userData.serviceGrip);arms.updateMatrixWorld(true);
  const at=g.userData.serviceGrip??g.userData.fore;assert.ok(palmOf(arms.children[1].getObjectByName('handL'),1).distanceTo(new T.Vector3(...at))<.001,`${sex} first person service ${progress}: ${palmOf(arms.children[1].getObjectByName('handL'),1).toArray()} target ${at}`);
  for(let frame=0;frame<15;frame++)animateHuman(h,1/60,{...pose,aim:.35,weaponReload:remaining,weaponYaw:0,weaponPitch:pose.pitch});h.root.updateMatrixWorld(true);
  const target=new T.Vector3(...(h.weapon.userData.serviceGrip??h.weapon.userData.fore)).applyMatrix4(h.weapon.matrixWorld);
  assert.ok(palmOf(h.arms[1].hand,1).distanceTo(target)<.001,`${sex} third person service ${progress}: error ${palmOf(h.arms[1].hand,1).distanceTo(target)}`);
  for(const A of h.arms){assert.ok(Math.abs(A.a.position.distanceTo(A.b.position)-A.la)<1e-6);assert.ok(Math.abs(A.b.position.distanceTo(A.end)-A.lb)<1e-6);}
  const socket=new T.Vector3(0,0,.016).applyMatrix4(h.rig.plate.matrixWorld),start=new T.Vector3().applyMatrix4(h.rig.up.matrixWorld),spigot=new T.Vector3(0,.098,.287).applyMatrix4(h.rig.fore.matrixWorld),mount=new T.Vector3(...h.weapon.userData.mount).applyMatrix4(h.weapon.matrixWorld);
  assert.ok(socket.distanceTo(start)<1e-6);assert.ok(spigot.distanceTo(mount)<1e-6);
  assert.ok(palmOf(h.arms[0].hand,0).distanceTo(new T.Vector3(...h.weapon.userData.grip).applyMatrix4(h.weapon.matrixWorld))<.001);
  for(const [i,root] of arms.children.entries()){const side=i?'L':'R',a=root.getObjectByName('up'+side).getWorldPosition(new T.Vector3()),b=root.getObjectByName('fore'+side).getWorldPosition(new T.Vector3()),c=root.getObjectByName('hand'+side).getWorldPosition(new T.Vector3());assert.ok(Math.abs(a.distanceTo(b)-h.arms[i].la)<1e-6);assert.ok(Math.abs(b.distanceTo(c)-h.arms[i].lb)<1e-6);}
  g.traverse(p=>assert.ok(p.position.toArray().every(Number.isFinite)));
 }
 animateWeapon(g,Infinity,Infinity);parts.forEach((p,i)=>{assert.deepEqual(p.position.toArray(),rest[i].position);assert.deepEqual(p.rotation.toArray(),rest[i].rotation);assert.equal(p.visible,true);});assert.equal(g.userData.serviceGrip,null);
 animateWeapon(g,.01);assert.ok(parts[2].rotation.x<rest[2].rotation[0]);animateWeapon(g,Infinity);assert.deepEqual(parts[2].rotation.toArray(),rest[2].rotation);
});

test('P-5000 elbows move on their real pivots and return, with chassis unchanged during a stationary grapple',()=>{
 const loader=buildLoader(),body=loader.getObjectByName('body'),arms=['arm_l','arm_r'].map(n=>loader.getObjectByName(n));
 assert.ok(body?.children.some(n=>n.isMesh),'use the shipped loader mesh');assert.ok(arms.every(Boolean));
 const rest=arms.map(a=>a.rotation.clone()),bodyAt=body.position.clone();
 animateLoader(loader,.05,{punchAge:.4});assert.ok(arms.every((a,i)=>Math.abs(a.rotation.x-rest[i].x)>.4));
 animateLoader(loader,.05,{grapple:true});assert.ok(arms.every((a,i)=>Math.abs(a.rotation.x-rest[i].x)>.4));assert.deepEqual(body.position.toArray(),bodyAt.toArray());
 for(let n=0;n<30;n++)animateLoader(loader,1/60,{speed:2.6});
 for(let n=0;n<150;n++)animateLoader(loader,1/60,{});arms.forEach((a,i)=>assert.deepEqual(a.rotation.toArray(),rest[i].toArray()));assert.deepEqual(body.position.toArray(),bodyAt.toArray());
 loader.updateMatrixWorld(true);loader.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite)));
});

for(const sex of ['male','female'])test(`P-5000 walks on articulated feet and puts the ${sex} operator on its actual controls`,()=>{
 const g=buildLoader(),h=buildHuman({look:bareLook,weapon:null,seed:0,sex});g.position.y=-new T.Box3().setFromObject(g).min.y;g.add(h.root);
 const feet=['l','r'].map(side=>g.getObjectByName('foot_'+side));assert.ok(feet.every(f=>f?.children.some(o=>o.isMesh)));
 let lifted=false;
 for(const speed of [0,.8,2.6,0])for(let n=0;n<150;n++){
  animateLoader(g,1/60,{speed,velocity:[speed*.3,speed]});const eye=animateLoaderPilot(h,g,1/60,{pitch:.4});g.updateMatrixWorld(true);
  const floor=feet.map(f=>new T.Box3().setFromObject(f).min.y);assert.ok(Math.min(...floor)>-1e-5,'no foot through floor');assert.ok(Math.min(...floor)<.0001,'at least one foot supports the chassis');if(Math.max(...floor)>.03)lifted=true;
  for(const l of g.userData.loaderRig.legs){const knee=l.a.clone().applyQuaternion(l.hip.part.quaternion).add(l.hip.part.position),ankle=l.b.clone().applyQuaternion(l.knee.part.quaternion).add(l.knee.part.position);assert.ok(knee.distanceTo(l.knee.part.position)<1e-5);assert.ok(ankle.distanceTo(l.ankle.part.position)<1e-5,'rigid shin must reach ankle');}
  for(const l of g.userData.loaderRig.links){assert.deepEqual(l.barrel.part.scale.toArray(),[1,1,1],'cylinder body must not stretch');const a=new T.Vector3(0,0,l.reach).applyMatrix4(l.barrel.part.matrixWorld),b=new T.Vector3(0,0,-l.stroke).applyMatrix4(l.piston.part.matrixWorld);assert.ok(a.distanceTo(b)<1e-5,'telescopic piston must meet cylinder');}
  for(const i of [0,1]){const anchor=g.getObjectByName('grip_'+(i?'l':'r')).getWorldPosition(new T.Vector3());const grip=h.fit.grip,hand=new T.Vector3((i?-1:1)*Math.abs(grip[0]),grip[1],grip[2]).applyMatrix4(h.arms[i].hand.matrixWorld);assert.ok(hand.distanceTo(anchor)<.001,'palm must hold real joystick');const boot=g.getObjectByName('bootrest_'+(i?'l':'r')).getWorldPosition(new T.Vector3());boot.y+=h.fit.ankle;assert.ok(h.legs[i].end.clone().applyMatrix4(h.root.matrixWorld).distanceTo(boot)<.001,'operator foot must follow boot rest');}
  assert.ok(eye.y>1.9&&eye.y<2.6);g.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
 }
 assert.ok(lifted,'the foot mesh must actually lift during the walk');
});

// Composition fixture uses the real two human skins and selected headgear. Eye/lash
// material meshes are omitted only to avoid procedural Canvas construction in Node;
// the head skin, morphs, skeleton and all headgear geometry remain the shipped GLBs.
test('M56 HMS composes one visible microphone with real personalised headgear on both native rigs',async()=>{
 const slots=new WeakMap();await loadHumans(T,{urls:{male:'male',female:'female'},parse:async sex=>{
  const b=readFileSync(new URL(`../spee-assets/models/human-${sex}.glb`,import.meta.url)),g=await machineLoader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''),omit=[];
  g.scene.traverse(m=>{if(!m.isSkinnedMesh)return;slots.set(m.geometry,m.material.name);if(['eye','lash'].includes(m.material.name))omit.push(m);});omit.forEach(m=>m.removeFromParent());return g;
 },image:async()=>new T.Texture()});
 const meshList=(h,names)=>{const a=[];h.body.traverse(m=>{if(m.isSkinnedMesh&&names.includes(m.name))a.push(m);});return a;};
 for(const sex of ['male','female'])for(const seed of [0,5,19])for(const helmet of [false,'m10','cap'])for(const look of [bareLook,{...bareLook,top:0x273c51,legs:0x4e4934,armor:0x666144,rolled:true}]){
  const options={sex,seed,helmet,look,skin:3,hair:2},h=buildHuman({...options,weapon:'m56_smartgun'}),control=buildHuman({...options,weapon:'m41a_pulse_rifle'});h.root.updateMatrixWorld(true);control.root.updateMatrixWorld(true);
  assert.ok(meshList(h,['head']).length,'real head skin loaded');const gear=meshList(h,['m10','cap']),reference=meshList(control,['m10','cap']);assert.equal(gear.length,reference.length);if(helmet)assert.ok(gear.length,'real selected headgear loaded');
  gear.forEach((g,i)=>{assert.equal(g.geometry,reference[i].geometry,'selected headgear geometry is untouched');assert.equal(g.material,reference[i].material);assert.deepEqual(g.matrixWorld.elements,reference[i].matrixWorld.elements);});
  const helmetCapsules=gear.filter(m=>m.name==='m10'&&slots.get(m.geometry)==='rubber'),mic=h.hms.root.getObjectByName('microphone_left'),frame=h.hms.root.getObjectByName('optic_right');assert.ok(mic&&frame);assert.equal(helmetCapsules.length,helmet==='m10'?1:0,'actual M10 capsule remains loaded');
  assert.equal(Number(mic.visible)+Number(helmetCapsules.length>0),1,'exactly one appropriate microphone is visible');assert.equal(mic.visible,helmet!=='m10');assert.equal(frame.visible,true,'right frame is preserved for every headgear choice');
  const selected=h.hms.root.matrix.clone(),faceScale=h.f.scale.toArray(),samples=[];h.hms.root.traverse(m=>{if(!m.isMesh)return;const i=Math.floor(m.geometry.attributes.position.count/2),v=new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,i);samples.push({mesh:m,v,local:v.clone().applyMatrix4(m.matrixWorld).applyMatrix4(h.f.matrixWorld.clone().invert())});});
  for(const speed of [0,2])for(const aim of [0,.5,1])for(const pitch of [-.8,0,.8])for(const crouch of [false,true]){
   for(let n=0;n<12;n++)animateHuman(h,1/60,{speed,aim,pitch,crouch,weaponPitch:pitch});h.root.updateMatrixWorld(true);assert.deepEqual(h.hms.root.matrix.elements,selected.elements);assert.deepEqual(h.root.scale.toArray(),[1,1,1]);assert.deepEqual(h.hms.root.scale.toArray(),[1,1,1]);assert.deepEqual(h.f.scale.toArray(),faceScale);
   for(const s of samples)assert.ok(s.v.clone().applyMatrix4(s.mesh.matrixWorld).distanceTo(s.local.clone().applyMatrix4(h.f.matrixWorld))<1e-8,'decoded frame/microphone follows the real head socket');
   assert.equal(mic.visible,helmet!=='m10','composition remains correct through native poses');for(const A of h.arms){assert.ok(Math.abs(A.a.position.distanceTo(A.b.position)-A.la)<1e-6);assert.ok(Math.abs(A.b.position.distanceTo(A.end)-A.lb)<1e-6);}
  }
 }
 // These source parts have their own booms in human_armor.py/human_field.py;
 // dark selects the real M10, flight and explicit headset select their own meshes.
 for(const sex of ['male','female'])for(const options of [{helmet:'dark'},{helmet:'flight'},{helmet:'cap',kit:['headset']}]){
  const h=buildHuman({sex,seed:0,weapon:'m56_smartgun',helmet:options.helmet,look:{...bareLook,kit:options.kit}});assert.equal(h.headgearMicrophone,true);assert.equal(h.hms.root.getObjectByName('microphone_left').visible,false);
 }
});
