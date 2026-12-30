// Development QA: native mouse input in one game frame, then declared render/simulation fixtures.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const baseUrl=process.env.BASE_URL??'http://127.0.0.1:5173/';
const out=resolve(process.argv[2]??'.qa/spee-incinerator');await mkdir(out,{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('crash',()=>errors.push('Browser page crashed'));
await page.addInitScript(()=>{
 try{localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0}));}catch{}
 const raf=window.requestAnimationFrame.bind(window);let pending;
 window.requestAnimationFrame=callback=>{pending=callback;return 0;};
 window.startIncineratorQaFrame=()=>{const callback=pending;pending=null;if(callback)raf(callback);};
});
try{
 await page.goto(new URL('game.html?qa',baseUrl).href);await page.waitForFunction(()=>window.__SPEE_QA,null,{polling:100,timeout:120000});
 console.log('Models ready; configuring the M240 fixture.');
 const before=await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Incinerator review'}),mission=c.missions().find(e=>e.mission.id==='training-drill').mission;
  q.setCareer(c);c.arsenal.equipWeapon('m240_incinerator');q.opt.shake=false;q.opt.quality=0;q.opt.third=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.5);
  q.startField({mission:{...mission,weapons:undefined},arsenal:c.arsenal.checkpoint(),seed:2179,squad:[]});for(const e of q.G.op.enemies)e.hp=0;
  window.incineratorMission=q.G.op.mission;window.incineratorShots=[];
  const event=q.G.view.event.bind(q.G.view);q.G.view.event=e=>{event(e);if(e.type==='shot'&&e.weapon==='m240_incinerator'){window.incineratorShots.push(structuredClone(e));q.G.panel='photo';}};
  q.G.view.update(0,{time:q.G.op.time,shakeOn:false});q.scene.updateMatrixWorld(true);
  const gun=q.camera.getObjectByName('m240_incinerator');if(!gun?.getObjectByName('tank')||!gun.getObjectByName('trigger'))throw Error('Missing actual M240 GLB parts');
  window.inspectIncinerator=third=>{
   const op=q.G.op,jet=q.G.view.root.getObjectByName('m240-flame-jet'),light=q.G.view.root.getObjectByName('m240-flame-light'),weapon=(third?q.G.view.root:q.camera).getObjectByName('m240_incinerator'),packet=op.flameContact;
   q.scene.updateMatrixWorld(true);if(!jet||!weapon)throw Error('Missing M240 render object');
   const muzzle=new q.T.Vector3(...weapon.userData.muzzle).applyMatrix4(weapon.matrixWorld),axis=new q.T.Vector3(0,0,1).transformDirection(weapon.matrixWorld),meshes=[];
   jet.traverse(o=>{if(o.isMesh&&o.visible&&jet.visible&&o.material.opacity>0)meshes.push(o);});
   const solids=[...op.site.boxes,...op.site.doors.filter(d=>d.open<.5).map(d=>{const [x,z]=d.axis==='x'?[.1,d.width/2]:[d.width/2,.1];return {min:[d.x-x,0,d.z-z],max:[d.x+x,2.5,d.z+z]};})],violations=[];let vertices=0;
   for(const mesh of meshes){const attr=mesh.geometry.attributes.position;for(let i=0;i<attr.count;i++){
    const v=new q.T.Vector3().fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld);vertices++;
    if(solids.some(b=>v.x>b.min[0]+1e-5&&v.x<b.max[0]-1e-5&&v.y>b.min[1]+1e-5&&v.y<b.max[1]-1e-5&&v.z>b.min[2]+1e-5&&v.z<b.max[2]-1e-5)&&violations.length<8)violations.push({solid:true,at:v.toArray()});
    const room=op.site.indoor&&op.site.rooms.find(r=>Math.abs(r.x-v.x)<=5&&Math.abs(r.z-v.z)<=5),roof=room&&!room.open?(room.tall??op.site.height):Infinity;
    if((v.y<op.site.ground(v.x,v.z)-1e-5||v.y>roof+1e-5)&&violations.length<8)violations.push({vertical:true,at:v.toArray()});
   }}
   return {activeMeshes:meshes.length,vertices,violations,axisError:packet?axis.distanceTo(new q.T.Vector3(...packet.direction)):null,
    muzzleError:jet.visible?jet.getWorldPosition(new q.T.Vector3()).distanceTo(muzzle):null,lightIntensity:light?.intensity??null,visible:jet.visible,packet:packet?structuredClone(packet):null};
  };
  const a=q.G.op.arsenal.state;return {fuel:a.loaded.m240_incinerator,rounds:a.loaded.m41a_pulse_rifle,fixture:{mission:mission.id,seed:2179,enemiesNeutralised:true,squad:[],quality:0,shadows:false,pixelRatio:.5,deferredTitleLoop:true,oneNativeAnimationFrame:true,nativeInput:'Mouse0'}};
 });
 await page.mouse.move(480,300);await page.evaluate(()=>{const q=window.__SPEE_QA;q.look.yaw=q.look.pitch=0;});await page.mouse.down();await page.evaluate(()=>window.startIncineratorQaFrame());await page.waitForFunction(()=>window.incineratorShots.length>0,null,{polling:100});await page.mouse.up();
 const native=await page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op;q.G.view.update(0,{time:op.time,shakeOn:false});
  const jet=q.G.view.root.getObjectByName('m240-flame-jet');window.incineratorDraws=0;jet.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>window.incineratorDraws++;});q.draw();window.incineratorCheckpoint=JSON.parse(JSON.stringify(op.checkpoint()));
  return {...window.inspectIncinerator(false),shots:window.incineratorShots.length,fuel:op.arsenal.state.loaded.m240_incinerator,rounds:op.arsenal.state.loaded.m41a_pulse_rifle,draws:window.incineratorDraws};
 });
 assert.equal(native.shots,1);assert.equal(native.fuel,before.fuel-1);assert.equal(native.rounds,before.rounds);assert.ok(native.draws>0&&native.activeMeshes>0);assert.ok(native.vertices>0&&native.lightIntensity>0);assert.deepEqual(native.violations,[]);
 assert.ok(Number.isFinite(native.axisError)&&native.axisError<1e-6);assert.ok(Number.isFinite(native.muzzleError)&&native.muzzleError<1e-6);console.log({native});
 await page.screenshot({path:resolve(out,'m240-native-jet.jpg'),type:'jpeg',quality:88});
 const checks=await page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op,rows=[];let slope=null;
  const step=(dt,input={})=>{op.step(dt,input);for(const e of op.drain())q.G.view.event(e);};
  for(let i=0;i<10;i++){step(.05);q.G.view.update(.05,{time:op.time,shakeOn:false});}const released={...window.inspectIncinerator(false),fuel:op.arsenal.state.loaded.m240_incinerator};
  for(const third of [false,true])for(const pitch of [-.8,0,.8]){
   op.player.pitch=pitch;op.player.yaw=.35;op.player.cooldown=0;op.player.recoil=0;op.arsenal.resupplyFromArmory();
   step(.01,{fire:true});q.G.view.update(.02,{time:op.time,shakeOn:false,third});rows.push({third,pitch,...window.inspectIncinerator(third)});
   if(third&&pitch===0){q.hudNow();q.draw();window.incineratorThirdCapture=q.renderer.domElement.toDataURL('image/jpeg',.88);}
   if(third&&pitch===0){const ground=op.site.ground;try{op.site.ground=(x,z)=>ground(x,z)+Math.max(0,(x-op.player.x-.1)*.8);q.G.view.update(0,{time:op.time,shakeOn:false,third});slope=window.inspectIncinerator(third);}finally{op.site.ground=ground;}}
   for(let i=0;i<10;i++){step(.05);q.G.view.update(.05,{time:op.time,shakeOn:false,third});}
  }
  return {released,poses:rows,slope,fixture:{programmedShots:true,resupplyEachPose:true,cooldownResetEachPose:true,slopeCollisionFunctionInjected:true,slopeMapArtworkUnchanged:true}};
 });
 assert.equal(checks.released.activeMeshes,0);assert.equal(checks.released.packet,null);assert.equal(checks.released.fuel,native.fuel);assert.equal(checks.released.lightIntensity,0);
 for(const p of checks.poses){assert.ok(p.activeMeshes>0&&p.vertices>0);assert.ok(Number.isFinite(p.axisError)&&p.axisError<1e-6);assert.ok(Number.isFinite(p.muzzleError)&&p.muzzleError<1e-6);assert.deepEqual(p.violations,[]);}
 assert.ok(checks.slope?.vertices>0);assert.deepEqual(checks.slope.violations,[]);
 const thirdImage=await page.evaluate(()=>window.incineratorThirdCapture);assert.ok(thirdImage?.startsWith('data:image/jpeg;base64,'));await writeFile(resolve(out,'m240-third-jet.jpg'),Buffer.from(thirdImage.split(',')[1],'base64'));
 const resume=await page.evaluate(()=>{
  const q=window.__SPEE_QA;q.startField({mission:window.incineratorMission,resume:window.incineratorCheckpoint,squad:[]});q.G.panel='photo';q.G.view.update(0,{time:q.G.op.time,shakeOn:false});
  return {fuel:q.G.op.arsenal.state.loaded.m240_incinerator,packet:q.G.op.flameContact,jetVisible:q.G.view.root.getObjectByName('m240-flame-jet')?.visible,shots:q.G.op.drain().filter(e=>e.type==='shot').length};
 });
 assert.equal(resume.fuel,native.fuel);assert.equal(resume.packet,null);assert.equal(resume.jetVisible,false);assert.equal(resume.shots,0);assert.deepEqual(errors,[]);
 console.log({checks,resume,errors});await writeFile(resolve(out,'incinerator-browser.json'),JSON.stringify({before,native,checks,resume,errors},null,2));
}catch(error){console.error(error);console.error({errors,url:page.url()});throw error;}finally{await browser.close();}
