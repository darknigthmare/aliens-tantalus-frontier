// Dev-preview QA: fresh browser profile, controlled loadout and one real mouse shot.
// PLAYWRIGHT_MODULE and CHROMIUM may point to an existing external browser installation.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const baseUrl=process.env.BASE_URL??'http://127.0.0.1:5173/';
const out=resolve(process.argv[2]??'.qa/spee-weapons');await mkdir(out,{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:600}}),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>{errors.push(String(e));console.log('pageerror',String(e));});page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
 await page.goto(new URL('game.html?qa',baseUrl).href);await page.waitForFunction(()=>window.__SPEE_QA,null,{timeout:60000});
 console.log('ready');
 const before=await page.evaluate(async()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Review'}),mission=c.missions().find(e=>e.mission.id==='training-drill').mission;
  q.setCareer(c);c.arsenal.equipWeapon('m56_smartgun');c.arsenal.equipWeapon('m37a2_shotgun');
  q.opt.shake=false;q.opt.quality=0;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.5);
  q.startField({mission:{...mission,weapons:undefined},arsenal:c.arsenal.checkpoint(),seed:2179,squad:[]});for(const e of q.G.op.enemies)e.hp=0;
  window.weaponShots=[];window.pumpSamples=[];
  const ev=q.G.view.event.bind(q.G.view);q.G.view.event=e=>{if(e.type==='shot')window.weaponShots.push(e);return ev(e);};
  const update=q.G.view.update.bind(q.G.view);q.G.view.update=(dt,o)=>{const r=update(dt,o),g=q.camera.getObjectByName('m37a2_shotgun');if(g&&window.weaponShots.length){const p=g.getObjectByName('pump');window.pumpSamples.push({t:q.G.op.time,z:p.position.z,rest:p.userData.restZ});}return r;};
  return {mode:q.G.mode,training:mission.id,gun:q.G.op.arsenal.state.activeWeapon,figures:q.F.figuresReady(),ammo:q.G.op.arsenal.state.loaded.m37a2_shotgun};
 });console.log({before});
 await page.waitForFunction(()=>window.__SPEE_QA.camera.getObjectByName('m37a2_shotgun'));
 await page.mouse.down();await page.waitForFunction(()=>window.weaponShots.length>0,null,{timeout:30000,polling:10});await page.mouse.up();
 await page.waitForFunction(()=>window.pumpSamples.some(s=>s.z<s.rest-.07)&&window.pumpSamples.at(-1).z===window.pumpSamples.at(-1).rest,null,{timeout:60000}).catch(async e=>{console.log('pump timeout',await page.evaluate(()=>({time:window.__SPEE_QA.G.op.time,panel:window.__SPEE_QA.G.panel,shots:window.weaponShots,samples:window.pumpSamples})));throw e;});
 const pump=await page.evaluate(()=>({shots:window.weaponShots.length,pellets:window.weaponShots[0].pellets?.length,ammo:window.__SPEE_QA.G.op.arsenal.state.loaded.m37a2_shotgun,minShift:Math.min(...window.pumpSamples.map(s=>s.z-s.rest)),lastShift:window.pumpSamples.at(-1).z-window.pumpSamples.at(-1).rest}));
 assert.equal(pump.shots,1);assert.equal(pump.pellets,8);assert.equal(pump.ammo,before.ammo-1);assert.equal(pump.lastShift,0);console.log({pump});
 const servo=await page.evaluate(()=>{const q=window.__SPEE_QA,op=q.G.op;q.G.panel='photo';op.equip('m56_smartgun');op.player.recoil=0;const aim={yaw:op.player.yaw+.1,pitch:op.player.pitch+.06};op.smartgunAim=()=>aim;
  q.G.view.update(.05,{time:op.time,shakeOn:false,aim:false});q.camera.updateMatrixWorld(true);const g=q.camera.getObjectByName('m56_smartgun');const v=new q.T.Vector3(0,0,1).applyQuaternion(g.getWorldQuaternion(new q.T.Quaternion())),expected=new q.T.Vector3(Math.sin(aim.yaw)*Math.cos(aim.pitch),Math.sin(aim.pitch),Math.cos(aim.yaw)*Math.cos(aim.pitch));return {directionError:v.distanceTo(expected)};});
 assert.ok(servo.directionError<1e-8);console.log({servo,errors});assert.deepEqual(errors,[]);
 // The loader is injected into the training scene, then driven through declared kinematic poses.
 // This checks the actual meshes and both game cameras, not the mission's boarding interaction.
 const loader=await page.evaluate(()=>{
  // Simulation is already paused by the photo panel. Stop the next scheduled loop as well;
  // the review below uses the game's draw() with normal materials, without competing renders.
  window.requestAnimationFrame=()=>0;
  const q=window.__SPEE_QA,op=q.G.op,p=op.player,T=q.T,origin={x:p.x,y:p.y,z:p.z},reference=q.F.buildHuman({sex:q.G.career.profile.body==='f'?'female':'male',weapon:null,helmet:false,seed:1});
  if(!reference.model||!reference.eyeOffset)throw Error('Missing loaded human rig');
  p.loader=true;p.recoil=0;p.vx=p.vz=p.moving=0;const rows=[],worldPoint=(o,v=new T.Vector3())=>v.applyMatrix4(o.matrixWorld);
  function inspect(){q.scene.updateMatrixWorld(true);const g=q.G.view.root.children.find(o=>o.userData.controlledLoader);if(!g)throw Error('Missing world loader');
   const pilot=g.getObjectByName('p5000-operator');if(!pilot)throw Error('Missing full operator');pilot.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
   const meshes=[];pilot.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});if(!['head','arms','boots'].every(n=>meshes.some(m=>m.name===n)))throw Error('Operator lacks head, arms or boots');
   const floors=['foot_l','foot_r'].map(n=>new T.Box3().setFromObject(g.getObjectByName(n)).min.y),up=new T.Vector3(0,1,0).applyQuaternion(g.getWorldQuaternion(new T.Quaternion())),eye=g.userData.operatorEye;
   if(!eye?.isVector3)throw Error('Missing operator eye anchor');
   const actualEye=reference.eyeOffset.clone().applyMatrix4(pilot.getObjectByName('head').matrixWorld),palms=[],boots=[];
   for(const i of [0,1]){const hand=pilot.getObjectByName('hand'+(i?'L':'R')),grip=reference.fit.grip,target=g.getObjectByName('grip_'+(i?'l':'r')).getWorldPosition(new T.Vector3());palms.push(worldPoint(hand,new T.Vector3((i?-1:1)*Math.abs(grip[0]),grip[1],grip[2])).distanceTo(target));
    const ankle=pilot.getObjectByName('foot'+(i?'L':'R')).getWorldPosition(new T.Vector3()),rest=g.getObjectByName('bootrest_'+(i?'l':'r')).getWorldPosition(new T.Vector3());rest.y+=reference.fit.ankle;boots.push(ankle.distanceTo(rest));}
   const jointErrors=g.userData.loaderRig.legs.flatMap(l=>[l.a.clone().applyQuaternion(l.hip.part.quaternion).add(l.hip.part.position).distanceTo(l.knee.part.position),l.b.clone().applyQuaternion(l.knee.part.quaternion).add(l.knee.part.position).distanceTo(l.ankle.part.position)]);
   return {groundError:Math.abs(Math.min(...floors)-p.y),maxLift:Math.max(...floors)-p.y,uprightError:up.distanceTo(new T.Vector3(0,1,0)),cameraChild:q.camera.children.includes(g),pilotMeshes:meshes.length,eyeError:q.camera.position.distanceTo(eye),eyeBoneError:actualEye.distanceTo(eye),palmError:Math.max(...palms),bootError:Math.max(...boots),jointError:Math.max(...jointErrors)};
  }
  window.inspectLoader=inspect;
  for(const yaw of [0,1.3,Math.PI])for(const pitch of [-.9,0,.9]){p.yaw=yaw;p.pitch=pitch;q.G.view.update(.05,{time:op.time,shakeOn:false,third:false});rows.push(inspect());}
  const beforeDrift=q.G.view.root.children.find(o=>o.userData.controlledLoader).userData.loaderRig.phase,wasZeroG=op.site.zeroG,wasGrounded=p.grounded;
  op.site.zeroG=true;p.grounded=false;p.moving=.5;p.vx=1;p.x+=.1;q.G.view.update(.1,{time:op.time,shakeOn:false,third:false});const driftPhase=q.G.view.root.children.find(o=>o.userData.controlledLoader).userData.loaderRig.phase;
  const zeroGNoStep=Math.abs(driftPhase-beforeDrift)<1e-10;op.site.zeroG=wasZeroG;p.grounded=wasGrounded;p.x=origin.x;
  p.yaw=0;p.pitch=0;let lifted=false;const walking=[];
  for(let n=0;n<60;n++){p.vx=.25;p.vz=1.15;p.moving=Math.hypot(p.vx,p.vz)/3.5;p.x+=p.vx/60;p.z+=p.vz/60;q.G.view.update(1/60,{time:op.time+n/60,shakeOn:false,third:false});const r=inspect();walking.push(r);if(r.maxLift>.03)lifted=true;}
  Object.assign(p,{...origin,vx:0,vz:0,moving:0});for(let n=0;n<100;n++)q.G.view.update(1/60,{time:op.time+2+n/60,shakeOn:false,third:false});
  const g=q.G.view.root.children.find(o=>o.userData.controlledLoader),pilot=g.getObjectByName('p5000-operator'),headMeshes=[],allMeshes=[];pilot.traverse(o=>{if(o.isSkinnedMesh&&/^(head|eyes|lashes|hair|bun|tail|bob|curls|side|swept)$/.test(o.name))headMeshes.push(o);});g.traverse(o=>{if(o.isMesh)allMeshes.push(o);});
  const faceMeshes=headMeshes.filter(o=>o.material.userData.uniforms?.uFaceB);if(!faceMeshes.length)throw Error('Missing actual facial material');if(!headMeshes.some(o=>o.name==='eyes'))throw Error('Missing actual eyes');
  window.loaderHeadDraws=0;window.loaderEyeDraws=0;for(const m of headMeshes){const before=m.onBeforeRender;m.onBeforeRender=function(renderer,...args){if(renderer.getRenderTarget()===null){window.loaderHeadDraws++;if(this.name==='eyes')window.loaderEyeDraws++;}before?.call(this,renderer,...args);};}
  // Diagnostic ID passes preserve occlusion, skinning, layers and the real camera. Only normal renders are saved as JPEGs.
  const mask=new T.WebGLRenderTarget(320,200),white=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),black=new T.MeshBasicMaterial({color:0,toneMapped:false});
  window.loaderMask=faceOnly=>{const target=q.renderer.getRenderTarget(),background=q.scene.background,fog=q.scene.fog,saved=[];q.scene.traverse(o=>{if(!o.isMesh&&!o.isSprite&&!o.isPoints&&!o.isLine)return;saved.push([o,o.visible,o.material]);if(!allMeshes.includes(o))o.visible=false;else o.material=faceOnly&&!faceMeshes.includes(o)?black:white;});q.scene.background=new T.Color(0);q.scene.fog=null;
   try{q.renderer.setRenderTarget(mask);q.renderer.clear();q.renderer.render(q.scene,q.camera);const pixels=new Uint8Array(320*200*4);q.renderer.readRenderTargetPixels(mask,0,0,320,200,pixels);let count=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i]>200&&pixels[i+1]>200&&pixels[i+2]>200)count++;return count;}
   finally{for(const [o,visible,material] of saved){o.visible=visible;o.material=material;}q.scene.background=background;q.scene.fog=fog;q.renderer.setRenderTarget(target);}
  };
  window.loaderReview=mode=>{p.yaw=0;p.pitch=mode==='fps'?-.25:-.1;const third=mode!=='fps';q.G.view.update(.05,{time:op.time+5,shakeOn:false,third});q.scene.updateMatrixWorld(true);
   if(mode==='front'){const at=pilot.getObjectByName('head').getWorldPosition(new T.Vector3());q.camera.position.copy(at).add(new T.Vector3(0,.35,4.3));q.camera.lookAt(at.x,at.y-.65,at.z);q.camera.fov=52;q.camera.updateProjectionMatrix();}
   window.loaderHeadDraws=window.loaderEyeDraws=0;q.hudNow();q.draw();const headDraws=window.loaderHeadDraws,eyeDraws=window.loaderEyeDraws,bodyPixels=window.loaderMask(false),facePixels=window.loaderMask(true);q.draw();return {mode,headDraws,eyeDraws,bodyPixels,facePixels,headLayer:Boolean(q.camera.layers.mask&4),faceLayers:headMeshes.map(o=>({name:o.name,mask:o.layers.mask})),hud:document.getElementById('gun').textContent,eyeError:mode==='fps'?window.inspectLoader().eyeError:null};
  };
  window.disposeLoaderMask=()=>{mask.dispose();white.dispose();black.dispose();};
  return {poses:rows,walking,lifted,zeroGNoStep,fixture:{loaderInjected:true,programmedWalkSeconds:1,profileBody:q.G.career.profile.body,thirdFrontCameraReview:true,manualDrawAfterPhotoPause:true,qualityBeforeSceneCreation:0,shadows:false,pixelRatio:.5,viewport:[960,600]}};
 });
 assert.ok(loader.poses.every(r=>r.groundError<1e-8&&r.uprightError<1e-8&&!r.cameraChild&&r.pilotMeshes>10&&r.eyeError<1e-8&&r.eyeBoneError<1e-8&&r.palmError<.001&&r.bootError<.001&&r.jointError<1e-5));
 assert.ok(loader.walking.every(r=>r.groundError<.0001&&r.palmError<.001&&r.bootError<.001&&r.jointError<1e-5));assert.ok(loader.lifted,'the actual foot meshes must lift during the programmed walk');assert.ok(loader.zeroGNoStep,'drifting without ground contact must not advance walking phase');
 console.log({loader:{poses:loader.poses.length,walkFrames:loader.walking.length,lifted:loader.lifted,zeroGNoStep:loader.zeroGNoStep,maxPalmError:Math.max(...loader.walking.map(r=>r.palmError)),maxBootError:Math.max(...loader.walking.map(r=>r.bootError))}});
 const fps=await page.evaluate(()=>window.loaderReview('fps'));assert.equal(fps.headDraws,0);assert.equal(fps.eyeDraws,0);assert.equal(fps.headLayer,false);assert.ok(fps.faceLayers.every(o=>o.mask===4));assert.ok(fps.bodyPixels>100&&fps.eyeError<1e-8);assert.match(fps.hud,/P-5000/);assert.doesNotMatch(fps.hud,/M41A|M56|M37/);console.log({fps});await page.screenshot({path:resolve(out,'loader-fps.jpg'),type:'jpeg',quality:88});
 const third=await page.evaluate(()=>window.loaderReview('third'));assert.ok(third.headDraws>0&&third.eyeDraws>0&&third.headLayer&&third.bodyPixels>100);console.log({third});await page.screenshot({path:resolve(out,'loader-third.jpg'),type:'jpeg',quality:88});
 const front=await page.evaluate(()=>window.loaderReview('front'));assert.ok(front.headDraws>0&&front.eyeDraws>0&&front.facePixels>5);console.log({front});await page.screenshot({path:resolve(out,'loader-third-front.jpg'),type:'jpeg',quality:88});
 await page.evaluate(()=>window.disposeLoaderMask());assert.deepEqual(errors,[]);console.log({loader:{poses:loader.poses.length,walkFrames:loader.walking.length,lifted:loader.lifted},fps,third,front,errors});
 await writeFile(resolve(out,'weapons-browser.json'),JSON.stringify({before,pump,servo,loader,fps,third,front,errors},null,2));
}finally{await browser.close();}
