// Development QA: one native G press, then declared deterministic simulation/render steps.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const baseUrl=process.env.BASE_URL??'http://127.0.0.1:5173/';
const out=resolve(process.argv[2]??'.qa/spee-grenades');await mkdir(out,{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('crash',()=>errors.push('Browser page crashed'));
// Let the real models load before the software renderer starts the title loop.
await page.addInitScript(()=>{
 try{localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0}));}catch{}
 const raf=window.requestAnimationFrame.bind(window);let pending;
 window.requestAnimationFrame=callback=>{pending=callback;return 0;};
 window.startGrenadeQaFrame=()=>{const callback=pending;pending=null;if(callback)raf(callback);};
});
try{
 await page.goto(new URL('game.html?qa',baseUrl).href);await page.waitForFunction(()=>window.__SPEE_QA,null,{polling:100,timeout:120000});
 console.log('Models ready; configuring the training fixture.');
 const before=await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Grenade review'}),mission=c.missions().find(e=>e.mission.id==='training-drill').mission;
  q.setCareer(c);q.opt.shake=false;q.opt.quality=0;q.opt.third=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.5);
  q.startField({mission,arsenal:c.arsenal.checkpoint(),seed:2179,squad:[]});for(const e of q.G.op.enemies)e.hp=0;
  q.look.yaw=0;q.look.pitch=0;window.grenadeEvents=[];
  const view=q.G.view,event=view.event.bind(view);view.event=e=>{window.grenadeEvents.push(structuredClone(e));event(e);if(e.type==='grenadeLaunch')q.G.panel='photo';};
  q.G.view.update(0,{time:q.G.op.time,shakeOn:false});
  const a=q.G.op.arsenal.state;return {grenades:a.grenades30mm,rounds:a.loaded.m41a_pulse_rifle,fixture:{mission:mission.id,seed:2179,enemiesNeutralised:true,squad:[],quality:0,shadows:false,pixelRatio:.5,nativeInput:'KeyG',deferredTitleLoop:true,oneNativeAnimationFrame:true}};
 });
 await page.waitForFunction(()=>window.__SPEE_QA.camera.getObjectByName('m41a_pulse_rifle'),null,{polling:100});
 console.log('Live M41A ready; pressing G.');
 await page.keyboard.down('g');await page.evaluate(()=>window.startGrenadeQaFrame());await page.waitForFunction(()=>window.grenadeEvents.some(e=>e.type==='grenadeLaunch'),null,{polling:100});await page.keyboard.up('g');
 const launch=await page.evaluate(()=>{
  // Stop future animation frames after the native event. Subsequent steps below are programmed.
  window.requestAnimationFrame=()=>0;
  const q=window.__SPEE_QA,op=q.G.op;window.grenadeMission=op.mission;
  q.G.view.update(0,{time:op.time,shakeOn:false});q.scene.updateMatrixWorld(true);
  const mesh=q.G.view.root.getObjectByName('m40-projectile'),p=op.projectiles[0],a=op.arsenal.state;
  window.grenadeMeshDraws=0;if(mesh)mesh.onBeforeRender=()=>window.grenadeMeshDraws++;
  q.draw();window.grenadeCheckpoint=JSON.parse(JSON.stringify(op.checkpoint()));
  return {launches:window.grenadeEvents.filter(e=>e.type==='grenadeLaunch').length,blasts:window.grenadeEvents.filter(e=>e.type==='blast').length,
   grenades:a.grenades30mm,rounds:a.loaded.m41a_pulse_rifle,projectiles:op.projectiles.length,mesh:!!mesh,meshDraws:window.grenadeMeshDraws,
   positionError:mesh&&p?mesh.position.distanceTo(new q.T.Vector3(p.x,p.y,p.z)):null,age:p?.age,projectile:p};
 });
 assert.equal(launch.launches,1);assert.equal(launch.blasts,0);assert.equal(launch.grenades,before.grenades-1);assert.equal(launch.rounds,before.rounds);
 assert.equal(launch.projectiles,1);assert.ok(launch.mesh&&launch.meshDraws>0);assert.ok(launch.positionError<1e-8);
 console.log({launch});
 const flight=await page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op,samples=[],pumpSamples=[];let impact=null,blast=null;
  for(let i=0;i<720&&op.projectiles.length;i++){
   op.step(1/120,{});for(const e of op.drain()){q.G.view.event(e);if(e.type==='grenadeImpact')impact=e;if(e.type==='blast')blast=e;}
   q.G.view.update(1/120,{time:op.time,shakeOn:false});
   const pump=q.camera.getObjectByName('m41a_pulse_rifle')?.getObjectByName('pump');if(pump)pumpSamples.push(pump.position.z-pump.userData.restZ);
   const p=op.projectiles[0];if(p)samples.push({x:p.x,y:p.y,z:p.z,age:p.age});
  }
  q.scene.updateMatrixWorld(true);q.hudNow();q.draw();
  const clouds=q.G.view.root.children.filter(o=>o.name==='blast-cloud'),light=q.G.view.root.children.find(o=>o.isPointLight&&o.color.getHex()===0xffa050);
  const result={samples,pumpSamples,impact,blast,launches:window.grenadeEvents.filter(e=>e.type==='grenadeLaunch').length,blasts:window.grenadeEvents.filter(e=>e.type==='blast').length,
   projectileMeshes:q.G.view.root.children.filter(o=>o.name==='m40-projectile').length,clouds:clouds.length,lightError:light&&blast?light.position.distanceTo(new q.T.Vector3(blast.x,blast.y,blast.z)):null,
   grenades:op.arsenal.state.grenades30mm,rounds:op.arsenal.state.loaded.m41a_pulse_rifle};
  // Use the ordinary game draw for the review image, without diagnostic materials.
  return result;
 });
 assert.ok(flight.samples.length>1);assert.ok(flight.samples.at(-1).age>launch.age);assert.equal(flight.launches,1);assert.equal(flight.blasts,1);
 assert.ok(flight.impact&&flight.blast);assert.equal(flight.projectileMeshes,0);assert.equal(flight.clouds,7);assert.ok(Number.isFinite(flight.lightError)&&flight.lightError<1e-8);
 assert.equal(flight.grenades,launch.grenades);assert.equal(flight.rounds,launch.rounds);
 await page.screenshot({path:resolve(out,'m41a-grenade-impact.jpg'),type:'jpeg',quality:88});
 const handling=await page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op,p=op.player;
  const shifts=[];for(let i=0;i<120;i++){op.step(1/120,{});for(const e of op.drain())q.G.view.event(e);q.G.view.update(1/120,{time:op.time,shakeOn:false});const pump=q.camera.getObjectByName('m41a_pulse_rifle')?.getObjectByName('pump');if(pump)shifts.push(pump.position.z-pump.userData.restZ);}
  const rows=[];
  // These launch poses are injected to isolate the actual render transforms, after the native G test above.
  for(const third of [false,true])for(const pitch of [-.8,0,.8]){
   p.pitch=pitch;p.yaw=.4;p.cooldown=0;p.recoil=0;op.arsenal.resupplyFromArmory();
   q.G.view.update(1/60,{time:op.time,shakeOn:false,third});
   op.step(1/120,{grenade:true});const launch=op.drain().find(e=>e.type==='grenadeLaunch');if(!launch)throw Error('Missing accepted pose launch');q.G.view.event(launch);
   q.G.view.update(1/60,{time:op.time,shakeOn:false,third});q.scene.updateMatrixWorld(true);
   const gun=(third?q.G.view.root:q.camera).getObjectByName('m41a_pulse_rifle');if(!gun)throw Error('Missing live M41A model');
   const direction=new q.T.Vector3(0,0,1).applyQuaternion(gun.getWorldQuaternion(new q.T.Quaternion())),expected=new q.T.Vector3(...launch.direction),flash=q.G.view.root.getObjectByName('m40-launch-flash'),muzzle=new q.T.Vector3(...gun.userData.glMuzzle).applyMatrix4(gun.matrixWorld);
   const light=q.G.view.root.children.find(o=>o.isPointLight&&o.color.getHex()===0xffc98a);
   rows.push({third,pitch,directionError:direction.distanceTo(expected),flashError:flash?flash.position.distanceTo(muzzle):null,launchLightError:light?light.position.distanceTo(muzzle):null});
   // Remove only this diagnostic projectile; geometry/terrain and weapon use the real renderer.
   op.projectiles.splice(0);q.G.view.update(.1,{time:op.time,shakeOn:false,third});
  }
  return {minPumpShift:Math.min(...shifts),lastPumpShift:shifts.at(-1),poses:rows,fixture:{programmedLaunches:true,resupplyEachPose:true,cooldownResetEachPose:true,diagnosticProjectilesRemoved:true}};
 });
 assert.ok(Math.min(...flight.pumpSamples,handling.minPumpShift)<-.074);assert.equal(handling.lastPumpShift,0);
 assert.ok(handling.poses.every(r=>['directionError','flashError','launchLightError'].every(k=>Number.isFinite(r[k])&&r[k]<1e-6)),JSON.stringify(handling.poses));
 const resume=await page.evaluate(()=>{
  const q=window.__SPEE_QA,cp=window.grenadeCheckpoint;
  q.startField({mission:window.grenadeMission,resume:cp,squad:[]});q.G.panel='photo';for(const e of q.G.op.enemies)e.hp=0;
  const op=q.G.op;q.G.view.update(0,{time:op.time,shakeOn:false});
  const result={projectiles:op.projectiles.length,grenades:op.arsenal.state.grenades30mm,rounds:op.arsenal.state.loaded.m41a_pulse_rifle,launchEvents:op.drain().filter(e=>e.type==='grenadeLaunch').length,
   projectile:structuredClone(op.projectiles[0]),mesh:!!q.G.view.root.getObjectByName('m40-projectile')};
  let blasts=0;for(let i=0;i<720&&op.projectiles.length;i++){op.step(1/120,{});for(const e of op.drain()){q.G.view.event(e);if(e.type==='blast')blasts++;}q.G.view.update(1/120,{time:op.time,shakeOn:false});}
  return {...result,blasts,remaining:op.projectiles.length};
 });
 assert.equal(resume.projectiles,1);assert.equal(resume.grenades,launch.grenades);assert.equal(resume.rounds,launch.rounds);assert.equal(resume.launchEvents,0);assert.ok(resume.mesh);
 assert.deepEqual(resume.projectile,launch.projectile);assert.equal(resume.blasts,1);assert.equal(resume.remaining,0);assert.deepEqual(errors,[]);
 console.log({flight:{samples:flight.samples.length,impact:flight.impact,blast:flight.blast,lightError:flight.lightError},handling,resume,errors});
 await writeFile(resolve(out,'grenades-browser.json'),JSON.stringify({before,launch,flight,handling,resume,errors},null,2));
}catch(error){
 console.error(error);console.error({errors,url:page.url(),screen:await page.locator('body').innerText().catch(()=>'<unavailable>')});throw error;
}finally{await browser.close();}
