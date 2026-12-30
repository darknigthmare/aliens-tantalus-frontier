// Declared render fixtures, complementary to the native walking/combat/scan tests in verify-spee-lv426-sites.mjs.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const out=resolve(process.argv[2]??'.qa/spee-lv426'),before=process.env.BASELINE_URL??'http://127.0.0.1:5174/',base=process.env.BASE_URL??'http://127.0.0.1:5173/';await mkdir(out,{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:640}}),errors=[];page.setDefaultTimeout(120000);
page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.addInitScript(()=>{
 localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0,lang:'fr'}));
 const native=window.requestAnimationFrame.bind(window);let pending;window.lvRunning=false;
 window.requestAnimationFrame=cb=>{if(window.lvRunning)return native(cb);pending=cb;return 0;};
 window.lvFrame=()=>new Promise(done=>{const cb=pending;pending=null;if(cb)native(t=>{cb(t);done();});else done();});
 window.lvRun=ms=>new Promise(done=>{window.lvRunning=true;const cb=pending;pending=null;if(cb)native(cb);setTimeout(()=>{window.lvRunning=false;setTimeout(done,40);},ms);});
});
try{
 await page.goto(new URL('game.html?qa',base).href);await page.waitForFunction(()=>window.__SPEE_QA?.G.ready&&window.__SPEE_QA.F.figuresReady(),null,{polling:100});await page.waitForLoadState('networkidle');
 const fixtures=[
  {name:'derelict-exterior',mission:'homage-derelict',x:-30,z:-32,yaw:.53,pitch:.14,fov:100,expect:'derelict_hull'},
  {name:'derelict-pilot',mission:'homage-derelict',x:-26.4,z:13.5,yaw:-2.342,pitch:.24,expect:'derelict_pilot'},
  {name:'derelict-egg-hold',mission:'homage-derelict',x:-30,z:26,yaw:0,pitch:-.12,expect:'derelict_wall'},
  {name:'hadley-medlab',mission:'homage-hadley',x:20,z:56,yaw:-.3,pitch:-.08,expect:'hh_medlab_tank_01'},
  {name:'hadley-street',mission:'homage-hadley',x:0,z:-1,yaw:0,pitch:.07,expect:'hh_operations'},
  {name:'hadley-sentry-defence',mission:'homage-hadley-sentries',x:-30,z:39,yaw:0,pitch:-.05,deploy:true}
 ];
 const records=[];
 for(const f of fixtures){
  console.log('Capture '+f.name);
  const row=await page.evaluate(f=>{const q=window.__SPEE_QA,c=q.createCareer({name:'LV-426 render review'}),mission=c.missions().find(e=>e.mission.id===f.mission).mission;q.setCareer(c);q.opt.lang='fr';q.opt.quality=0;q.opt.shake=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.65);q.startField({mission,seed:2179,squad:[]});q.G.panel='photo';
   const op=q.G.op;for(const e of op.enemies)e.hp=0;Object.assign(op.player,{x:f.x,y:0,z:f.z,yaw:f.yaw,pitch:f.pitch});if(f.deploy)op.step(.05,{turret:true,yaw:f.yaw});
   q.G.view.update(0,{time:op.time,shakeOn:false,fov:f.fov??68});q.hudNow();q.scene.updateMatrixWorld(true);const g=f.expect?q.G.view.site.root.getObjectByName(f.expect):null;let draws=0,triangles=0;const materials=[];
   if(g)g.traverse(o=>{if(o.isMesh){o.onBeforeRender=()=>draws++;materials.push({color:o.material.color?.getHexString(),map:Boolean(o.material.map),roughness:o.material.roughness,metalness:o.material.metalness});triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1);}});
   q.draw();return {image:q.renderer.domElement.toDataURL('image/jpeg',.93),draws,triangles,materials,expected:f.expect??null,turrets:op.turrets.length,fixture:{...f,seed:2179,squad:[],enemiesNeutralised:true,cameraInjected:true,quality:0,pixelRatio:.65,fov:f.fov??68,shadows:false,deferredLoop:true}};
  },f);
  if(f.expect){assert.ok(row.draws>0,`${f.name}: model submitted to WebGL`);assert.ok(row.triangles>100);if(f.expect.startsWith('derelict_'))assert.ok(row.materials.every(m=>m.map&&m.color!=='ffffff'),'biomechanical maps reach the actual rendered materials');}
  if(f.deploy)assert.equal(row.turrets,1);
  await writeFile(resolve(out,f.name+'.jpg'),Buffer.from(row.image.split(',')[1],'base64'));delete row.image;records.push(row);
 }

 console.log('Native equipment controls');
 const nativeFixture=await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Equipment controls'}),m=c.missions().find(e=>e.mission.id==='homage-hadley-sentries').mission,arsenal=c.arsenal.checkpoint();arsenal.carriedWeapons=['m41a_pulse_rifle','m56_smartgun'];arsenal.activeWeapon='m56_smartgun';arsenal.loaded.m56_smartgun=500;arsenal.reserve.m56_smartgun=1000;
  q.setCareer(c);q.startField({mission:{...m,weapons:undefined},seed:2179,squad:[],arsenal});for(const e of q.G.op.enemies)e.hp=0;Object.assign(q.G.op.player,{x:-30,y:0,z:39,yaw:0,pitch:0});q.look.yaw=0;q.look.pitch=0;q.G.view.update(0,{time:0,shakeOn:false});q.hide();q.hudNow();window.lvRealRender=q.renderer.render;window.lvPausedDraws=0;q.renderer.render=()=>window.lvPausedDraws++;
  return {seed:2179,mission:m.id,injectedCamera:[-30,0,39],enemiesNeutralised:true,squad:[],kit:arsenal,assignedSentries:2,serviceTiming:'native RAF at real elapsed time, WebGL submissions paused during controls'};
 });
 const key=async(code)=>{await page.keyboard.down(code);await page.evaluate(()=>window.lvFrame());await page.keyboard.up(code);};
 const state=()=>page.evaluate(()=>{const q=window.__SPEE_QA,op=q.G.op;return {mode:op.smartgun.mode,hud:document.getElementById('smartgun').innerText,near:op.sentryNear,work:op.sentryWork,turrets:op.turrets.map(t=>({id:t.id,rounds:t.rounds,enabled:t.enabled,yaw:t.yaw})),inventory:op.checkpoint().sentryInventory,reserve:op.arsenal.state.reserve.m56_smartgun,loaded:op.arsenal.state.loaded.m56_smartgun,reloading:op.player.reloading};});
 await key('KeyJ');const manual=await state();assert.equal(manual.mode,'manual');assert.match(manual.hud,/MANUEL/);
 await key('KeyJ');const automatic=await state();assert.equal(automatic.mode,'auto');assert.match(automatic.hud,/AUTO/);
 await key('KeyT');assert.equal((await state()).turrets.length,1);
 await key('KeyT');await page.getByRole('button',{name:'Mettre en veille',exact:true}).click();await page.evaluate(()=>window.lvFrame());assert.equal((await state()).turrets[0].enabled,false);
 await page.evaluate(()=>{window.__SPEE_QA.G.op.turrets[0].rounds=41;});
 await key('KeyR');await page.evaluate(()=>window.lvRun(3450));const reloaded=await state();assert.equal(reloaded.turrets[0].rounds,500);assert.equal(reloaded.reserve,541);
 const total=s=>s.inventory.reduce((a,b)=>a+b,0)+s.turrets.reduce((a,t)=>a+t.rounds,0),beforeRecovery=await state();
 await key('KeyK');await page.evaluate(()=>window.lvRun(2300));const recovered=await state();assert.equal(recovered.turrets.length,0);assert.equal(total(recovered),total(beforeRecovery));
 await key('KeyT');const redeployed=await state();assert.equal(redeployed.turrets.length,1);assert.equal(total(redeployed),total(recovered));
 await page.evaluate(()=>{window.__SPEE_QA.look.yaw=.4;});await key('KeyO');await page.evaluate(()=>window.lvRun(1500));const oriented=await state();assert.ok(Math.abs(oriented.turrets[0].yaw-.4)<.001);
 // Native M56 reload while standing beyond the UA service reach, then real FPS/TPS geometry at the same progress.
 await page.evaluate(()=>{const q=window.__SPEE_QA;Object.assign(q.G.op.player,{x:-30,z:37.5,yaw:0,pitch:0});q.look.yaw=0;q.look.pitch=0;});
 assert.equal((await state()).near,null);
 await page.mouse.down({button:'left'});await page.evaluate(()=>window.lvFrame());await page.mouse.up({button:'left'});
 const fired=await state();assert.ok(fired.loaded<500);
 await key('KeyR');await page.evaluate(()=>window.lvRun(1700));const changing=await state();assert.ok(changing.reloading>0);
 const reloadCaptures=[];
 for(const third of [false,true]){
  const shot=await page.evaluate(third=>{const q=window.__SPEE_QA;q.renderer.render=window.lvRealRender;q.G.panel='photo';q.opt.third=third;q.G.view.update(0,{time:q.G.op.time,third,shakeOn:false});if(third){const p=q.G.op.player;q.camera.position.set(p.x+2.8,p.y+2.1,p.z+1.25);q.camera.lookAt(p.x,p.y+1.6,p.z+.3);}const hms=q.G.view.root.getObjectByName('m56_hms');let hmsDraws=0;if(hms)hms.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>hmsDraws++;});q.hudNow();q.draw();q.renderer.render=()=>window.lvPausedDraws++;return {image:q.renderer.domElement.toDataURL('image/jpeg',.94),hms:{present:Boolean(hms),draws:hmsDraws,cable:Boolean(q.G.view.root.getObjectByName('m56-hms-cable'))}};},third);
  const name='m56-belt-change-'+(third?'tps':'fps')+'.jpg';await writeFile(resolve(out,name),Buffer.from(shot.image.split(',')[1],'base64'));if(third)assert.ok(shot.hms.present&&shot.hms.cable&&shot.hms.draws>0);reloadCaptures.push({name,third,hms:shot.hms,remaining:changing.reloading,...(third?{inspectionCamera:'front-left view of the real TPS rig, same held reload progress'}:{})});
 }
 await page.evaluate(()=>{const q=window.__SPEE_QA;q.opt.third=false;q.G.panel=null;});await page.evaluate(()=>window.lvRun(3000));const gunReloaded=await state();assert.equal(gunReloaded.loaded,500);assert.ok(gunReloaded.reloading<=0);
 // Software standard-pad fixture through the real getGamepads/readInput path; no physical hardware is implied.
 await page.evaluate(()=>{window.lvPad={id:'Declared QA standard pad',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0,touched:false}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.lvPad]});window.lvPad.buttons[10].pressed=true;window.lvPad.buttons[3].pressed=true;});
 await page.evaluate(()=>window.lvFrame());const padManual=await state();assert.equal(padManual.mode,'manual');assert.equal(padManual.loaded,500);assert.ok(padManual.reloading<=0);
 await page.evaluate(()=>window.lvFrame());assert.equal((await state()).mode,'manual');
 await page.evaluate(()=>{window.lvPad.buttons[10].pressed=false;window.lvPad.buttons[3].pressed=false;});await page.evaluate(()=>window.lvFrame());
 await page.evaluate(()=>{window.lvPad.buttons[10].pressed=true;window.lvPad.buttons[3].pressed=true;});await page.evaluate(()=>window.lvFrame());const padAuto=await state();assert.equal(padAuto.mode,'auto');assert.equal(padAuto.loaded,500);assert.ok(padAuto.reloading<=0);
 await page.evaluate(()=>{window.lvPad.buttons[10].pressed=false;window.lvPad.buttons[3].pressed=false;});await page.evaluate(()=>window.lvFrame());
 const native={fixture:nativeFixture,manual,automatic,reloaded,recovered,redeployed,oriented,pad:{fixture:'software standard gamepad via getGamepads, L3+Y on press only',manual:padManual,auto:padAuto},gunReload:{fired,changing,reloaded:gunReloaded,captures:reloadCaptures},pausedDraws:await page.evaluate(()=>window.lvPausedDraws)};
 await page.evaluate(()=>{const q=window.__SPEE_QA;q.renderer.render=window.lvRealRender;q.G.panel='photo';q.G.view.update(0,{time:q.G.op.time,shakeOn:false});q.hudNow();q.draw();});await page.screenshot({path:resolve(out,'native-equipment-hud.png')});
 // Same declared Hadley cameras on the preserved branch baseline, after releasing the current WebGL context.
 await page.goto(new URL('game.html?qa',before).href);await page.waitForFunction(()=>window.__SPEE_QA?.G.ready&&window.__SPEE_QA.F.figuresReady(),null,{polling:100});await page.waitForLoadState('networkidle');
 for(const f of fixtures.filter(q=>q.mission==='homage-hadley')){
  console.log('Baseline '+f.name);
  const image=await page.evaluate(f=>{const q=window.__SPEE_QA,c=q.createCareer({name:'Before LV-426 review'}),m=c.missions().find(e=>e.mission.id===f.mission).mission;q.setCareer(c);q.opt.quality=0;q.opt.shake=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.65);q.startField({mission:m,seed:2179,squad:[]});q.G.panel='photo';for(const e of q.G.op.enemies)e.hp=0;Object.assign(q.G.op.player,{x:f.x,y:0,z:f.z,yaw:f.yaw,pitch:f.pitch});q.G.view.update(0,{time:0,shakeOn:false,fov:f.fov??68});q.draw();return q.renderer.domElement.toDataURL('image/jpeg',.93);},f);
  await writeFile(resolve(out,'before-'+f.name+'.jpg'),Buffer.from(image.split(',')[1],'base64'));
 }
 assert.deepEqual(errors,[]);await writeFile(resolve(out,'lv426-browser.json'),JSON.stringify({records,native,errors},null,2));console.log(JSON.stringify({captures:fixtures.length+4,nativeControls:['J','T','standby button','R','K','T','O'],errors},null,2));
}finally{await browser.close();}
