// Dev-preview QA: fresh browser profile, controlled loadout and one real mouse shot.
// PLAYWRIGHT_MODULE and CHROMIUM may point to an existing external browser installation.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const baseUrl=process.env.BASE_URL??'http://127.0.0.1:5173/';
const out=resolve(process.argv[2]??'.qa/spee-weapons');await mkdir(out,{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>{errors.push(String(e));console.log('pageerror',String(e));});page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
 await page.goto(new URL('game.html?qa',baseUrl).href);await page.waitForFunction(()=>window.__SPEE_QA,null,{timeout:60000});
 console.log('ready');
 const before=await page.evaluate(async()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Review'}),mission=c.missions().find(e=>e.mission.id==='training-drill').mission;
  q.setCareer(c);c.arsenal.equipWeapon('m56_smartgun');c.arsenal.equipWeapon('m37a2_shotgun');
  q.startField({mission:{...mission,weapons:undefined},arsenal:c.arsenal.checkpoint(),seed:2179,squad:[]});for(const e of q.G.op.enemies)e.hp=0;
  q.opt.shake=false;q.opt.quality=0;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.6);window.weaponShots=[];window.pumpSamples=[];
  const ev=q.G.view.event.bind(q.G.view);q.G.view.event=e=>{if(e.type==='shot')window.weaponShots.push(e);return ev(e);};
  const update=q.G.view.update.bind(q.G.view);q.G.view.update=(dt,o)=>{const r=update(dt,o),g=q.camera.getObjectByName('m37a2_shotgun');if(g&&window.weaponShots.length){const p=g.getObjectByName('pump');window.pumpSamples.push({t:q.G.op.time,z:p.position.z,rest:p.userData.restZ});}return r;};
  return {mode:q.G.mode,training:mission.id,gun:q.G.op.arsenal.state.activeWeapon,figures:q.F.figuresReady(),ammo:q.G.op.arsenal.state.loaded.m37a2_shotgun};
 });console.log({before});
 await page.waitForFunction(()=>window.__SPEE_QA.camera.getObjectByName('m37a2_shotgun'));
 await page.mouse.down();await page.waitForFunction(()=>window.weaponShots.length>0,null,{timeout:30000,polling:10});await page.mouse.up();
 await page.waitForFunction(()=>window.pumpSamples.some(s=>s.z<s.rest-.07)&&window.pumpSamples.at(-1).z===window.pumpSamples.at(-1).rest,null,{timeout:30000});
 const pump=await page.evaluate(()=>({shots:window.weaponShots.length,pellets:window.weaponShots[0].pellets?.length,ammo:window.__SPEE_QA.G.op.arsenal.state.loaded.m37a2_shotgun,minShift:Math.min(...window.pumpSamples.map(s=>s.z-s.rest)),lastShift:window.pumpSamples.at(-1).z-window.pumpSamples.at(-1).rest}));
 assert.equal(pump.shots,1);assert.equal(pump.pellets,8);assert.equal(pump.ammo,before.ammo-1);assert.equal(pump.lastShift,0);console.log({pump});
 const servo=await page.evaluate(()=>{const q=window.__SPEE_QA,op=q.G.op;q.G.panel='photo';op.equip('m56_smartgun');op.player.recoil=0;const aim={yaw:op.player.yaw+.1,pitch:op.player.pitch+.06};op.smartgunAim=()=>aim;
  q.G.view.update(.05,{time:op.time,shakeOn:false,aim:false});q.camera.updateMatrixWorld(true);const g=q.camera.getObjectByName('m56_smartgun');const v=new q.T.Vector3(0,0,1).applyQuaternion(g.getWorldQuaternion(new q.T.Quaternion())),expected=new q.T.Vector3(Math.sin(aim.yaw)*Math.cos(aim.pitch),Math.sin(aim.pitch),Math.cos(aim.yaw)*Math.cos(aim.pitch));return {directionError:v.distanceTo(expected)};});
 assert.ok(servo.directionError<1e-8);console.log({servo,errors});assert.deepEqual(errors,[]);
 const loader=await page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op;op.player.loader=true;op.player.recoil=0;const rows=[];
  for(const yaw of [0,1.3,Math.PI])for(const pitch of [-.9,0,.9]){
   op.player.yaw=yaw;op.player.pitch=pitch;q.G.view.update(.05,{time:op.time,shakeOn:false});q.scene.updateMatrixWorld(true);
   const g=q.G.view.root.children.find(o=>o.userData.controlledLoader);if(!g)throw Error('Missing world loader');
   const b=new q.T.Box3().setFromObject(g.getObjectByName('body')),up=new q.T.Vector3(0,1,0).applyQuaternion(g.getWorldQuaternion(new q.T.Quaternion()));
   rows.push({groundError:Math.abs(b.min.y-op.player.y),uprightError:up.distanceTo(new q.T.Vector3(0,1,0)),cameraChild:q.camera.children.includes(g)});
  }
  return rows;
 });
 assert.ok(loader.every(r=>r.groundError<1e-8&&r.uprightError<1e-8&&!r.cameraChild));console.log({loader});
 await writeFile(resolve(out,'weapons-browser.json'),JSON.stringify({before,pump,servo,loader,errors},null,2));
}finally{await browser.close();}
