// Real WebGL and input qualification. Cameras, no-threat loadout and four kits
// are explicit fixtures; these captures do not claim a native walking route.
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const out=resolve(process.argv[2]??'/workspace/tantalus-uscm-review/resume-props/browser'),base=process.env.BASE_URL??'http://127.0.0.1:5187/',before=process.env.BASELINE_URL??'http://127.0.0.1:5186/';await mkdir(out,{recursive:true});
const report={ok:false,fixtures:{seed:2179,mission:'homage-hadley-sentries',squad:[],fourNativeKits:true,enemiesNeutralised:true,playerPosesAssigned:true,nativeWalkingClaimed:false,raf:'one real browser frame on demand; no simulated input events',quality:0,pixelRatio:.75,shadows:false,controller:'software standard pad through navigator.getGamepads, not physical hardware'},builds:[],captures:[],controls:[],errors:[],failures:[]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const digest=b=>createHash('sha256').update(b).digest('hex');
async function pageAt(url,mobile=false){
 const context=await browser.newContext({viewport:{width:960,height:640},hasTouch:mobile,isMobile:mobile}),page=await context.newPage();page.setDefaultTimeout(120000);
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 await page.addInitScript(()=>{localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0,lang:'fr'}));const native=requestAnimationFrame.bind(window);let pending;window.requestAnimationFrame=cb=>{pending=cb;return 0;};window.terminalFrame=()=>new Promise(done=>{const cb=pending;pending=null;if(cb)native(t=>{cb(t);done();});else done();});});
 const response=await page.goto(new URL('game.html?qa',url).href);await page.waitForFunction(()=>window.__SPEE_QA?.G.ready&&window.__SPEE_QA.F.figuresReady(),null,{polling:100});await page.waitForLoadState('networkidle');
 const scripts=await page.locator('script[src]').evaluateAll(s=>s.map(q=>q.src));const pins=[];for(const src of scripts){const r=await page.request.get(src);pins.push({url:src,sha256:digest(await r.body())});}
 report.builds.push({url,htmlSha256:digest(await response.body()),scripts:pins,mobile});return {context,page};
}
async function setup(page){return page.evaluate(()=>{
 const q=window.__SPEE_QA,c=q.createCareer({name:'Terminal input fixture'}),m=c.missions().find(e=>e.mission.id==='homage-hadley-sentries').mission,arsenal=c.arsenal.checkpoint();arsenal.carriedWeapons=['m41a_pulse_rifle'];arsenal.activeWeapon='m41a_pulse_rifle';arsenal.loaded.m41a_pulse_rifle=20;arsenal.reserve.m41a_pulse_rifle=100;
 q.setCareer(c);q.opt.quality=0;q.opt.shake=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.75);q.startField({mission:{...m,weapons:undefined},seed:2179,squad:[],turret:true,perks:{turrets:3},arsenal});const op=q.G.op;for(const e of op.enemies)e.hp=0;
 const positions=[];for(const z of [39,41,47,49,51,37]){if(op.turrets.length===4)break;Object.assign(op.player,{x:-30,z,y:0,yaw:0,pitch:0});const n=op.turrets.length;op.step(.05,{turret:true,yaw:0});if(op.turrets.length>n)positions.push({x:-30,z});}if(op.turrets.length!==4)throw Error('Four native deployments were not accepted');
 const sc=op.site.sentryConsole,d=1.6,p=op.player;Object.assign(p,{x:sc.x+Math.sin(sc.yaw)*d,z:sc.z+Math.cos(sc.yaw)*d,y:0,yaw:sc.yaw+Math.PI,pitch:Math.atan2(sc.y-1.66,d),vx:0,vz:0,moving:0});q.look.yaw=p.yaw;q.look.pitch=p.pitch;q.G.view.update(0,{time:op.time,shakeOn:false,fov:68});q.hudNow();
 window.terminalRealRender=q.renderer.render;const context=op.sentryCommandContext();return {positions,point:sc,player:{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch},context};
 });}
async function capture(page,label,oblique=false){
 const row=await page.evaluate(oblique=>{const q=window.__SPEE_QA,op=q.G.op,sc=op.site.sentryConsole;q.G.panel='photo';q.G.view.update(0,{time:op.time,shakeOn:false,fov:68});
  if(oblique){q.camera.children.forEach(o=>o.visible=false);q.camera.position.set(sc.x+.85,1.56,sc.z+1.25);q.camera.lookAt(sc.x,1.18,sc.z);if(oblique==='reference'){q.camera.position.set(sc.x-.65,1.28,sc.z+.85);q.camera.lookAt(sc.x,1.20,sc.z+.01);q.camera.fov=38;q.camera.updateProjectionMatrix();}if(oblique==='reference-wide'){q.camera.position.set(sc.x-.85,1.31,sc.z+1.10);q.camera.lookAt(sc.x,1.23,sc.z+.01);q.camera.fov=38;q.camera.updateProjectionMatrix();}}
  q.scene.updateMatrixWorld(true);const g=q.G.view.site.root.getObjectByName(sc.id);let draws=0,display=null;g.traverse(o=>{if(o.isMesh){o.onBeforeRender=()=>draws++;if(o.material.name==='sentry-film-configuration')display=o.material.map.image;}});q.draw();
  return {image:q.renderer.domElement.toDataURL('image/jpeg',.94),screen:display?.toDataURL('image/png')??null,draws,model:g.userData.model??'ops_console',pose:{position:q.camera.position.toArray(),quaternion:q.camera.quaternion.toArray(),fov:q.camera.fov},context:op.sentryCommandContext(),viewState:g.userData,oblique,armsHidden:oblique};
 },oblique);
 assert.ok(row.draws>0,'actual terminal submitted to WebGL');if(label.startsWith('after'))assert.equal(row.model,'hh_sentry_terminal');
 const image=Buffer.from(row.image.split(',')[1],'base64');await writeFile(resolve(out,label+'.jpg'),image);row.imageSha256=digest(image);delete row.image;
 if(row.screen){const b=Buffer.from(row.screen.split(',')[1],'base64');await writeFile(resolve(out,label+'-screen.png'),b);row.screenSha256=digest(b);delete row.screen;}
 report.captures.push({name:label+'.jpg',...row});
}
const rows=page=>page.locator('[data-sentry-unit]');
async function key(page,code){await page.keyboard.down(code);await page.evaluate(()=>window.terminalFrame());await page.keyboard.up(code);}
async function closePanel(page){await page.keyboard.press('Escape');await page.evaluate(()=>window.terminalFrame());assert.equal(await page.evaluate(()=>window.__SPEE_QA.G.panel),null);}
async function nativeChecks(page){
 await page.evaluate(()=>{const q=window.__SPEE_QA;q.camera.children.forEach(o=>o.visible=true);q.hide();q.renderer.render=()=>{};q.hudNow();});
 for(const code of ['KeyE','KeyT']){await key(page,code);assert.equal(await rows(page).count(),4);report.controls.push({input:code,units:await rows(page).evaluateAll(a=>a.map(e=>({id:e.dataset.sentryUnit,text:e.innerText}))),ok:true});await closePanel(page);}
 await key(page,'KeyT');const first=await rows(page).first().getAttribute('data-sentry-unit');await rows(page).first().getByRole('button',{name:'Mettre en veille',exact:true}).click();await page.evaluate(()=>window.terminalFrame());
 const accepted=await page.evaluate(()=>window.__SPEE_QA.G.op.sentryCommandContext().units);assert.equal(accepted.find(q=>q.id===first).enabled,false);await closePanel(page);const state=await page.evaluate(()=>{const q=window.__SPEE_QA;return {units:q.G.op.sentryCommandContext().units,render:q.G.view.site.root.getObjectByName(q.G.op.site.sentryConsole.id).userData};});assert.equal(state.render.units.find(q=>q.id===first).enabled,false);const standbyRaster=await page.evaluate(()=>{let image;const q=window.__SPEE_QA;q.G.view.site.root.getObjectByName(q.G.op.site.sentryConsole.id).traverse(o=>{if(o.isMesh&&o.material.name==='sentry-film-configuration')image=o.material.map.image.toDataURL('image/png');});return image;});const raster=Buffer.from(standbyRaster.split(',')[1],'base64'),screenSha256=digest(raster);assert.notEqual(screenSha256,report.captures.find(q=>q.name==='after-fps.jpg').screenSha256,'accepted standby must redraw the real canvas');await writeFile(resolve(out,'after-native-standby-screen.png'),raster);report.controls.push({input:'native standby button',acceptedWhilePanelPaused:accepted,stateAfterPanelClosed:state,screenSha256,ok:true});
 await page.evaluate(()=>{window.terminalPad={id:'Declared terminal QA pad',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0,touched:false}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.terminalPad]});});
 await page.evaluate(()=>window.terminalFrame());await page.evaluate(()=>{window.terminalPad.buttons[2].pressed=true;});await page.evaluate(()=>window.terminalFrame());assert.equal(await rows(page).count(),4);report.controls.push({input:'standard pad X / use',ok:true});await page.evaluate(()=>{window.terminalPad.buttons[2].pressed=false;});await closePanel(page);
 await key(page,'KeyR');const busy=await page.evaluate(()=>{const q=window.__SPEE_QA;return {reload:q.G.op.player.reloading,context:q.G.op.sentryCommandContext(),render:q.G.view.site.root.getObjectByName(q.G.op.site.sentryConsole.id).userData};});assert.ok(busy.reload>0);assert.equal(busy.context.reason,'hands');assert.equal(busy.context.available,false);assert.equal(busy.context.readable,true);assert.equal(busy.render.units.length,4);
 await key(page,'KeyT');assert.equal(await rows(page).count(),0);report.controls.push({input:'native reload then T',busy,commandRefused:true,ok:true});
}
try{
 const current=await pageAt(base);await setup(current.page);await capture(current.page,'after-fps');await capture(current.page,'after-oblique',true);await capture(current.page,'after-reference-oblique','reference');await capture(current.page,'after-reference-wide','reference-wide');await nativeChecks(current.page);await current.context.close();
 const old=await pageAt(before);await setup(old.page);await capture(old.page,'before-fps');await capture(old.page,'before-oblique',true);await capture(old.page,'before-reference-oblique','reference');await capture(old.page,'before-reference-wide','reference-wide');await old.context.close();
 for(const name of ['fps','oblique','reference-oblique','reference-wide'])assert.deepEqual(report.captures.find(q=>q.name===`after-${name}.jpg`).pose,report.captures.find(q=>q.name===`before-${name}.jpg`).pose,'same before/after camera');
 const mobile=await pageAt(base,true);await setup(mobile.page);await mobile.page.evaluate(()=>{const q=window.__SPEE_QA;q.hide();q.renderer.render=()=>{};q.hudNow();});await mobile.page.locator('[data-control="KeyT"]').tap();await mobile.page.evaluate(()=>window.terminalFrame());assert.equal(await rows(mobile.page).count(),4);report.controls.push({input:'real touchscreen T button',units:await rows(mobile.page).count(),ok:true});await mobile.context.close();
 assert.deepEqual(report.errors,[]);report.ok=true;
}catch(e){report.failures.push(String(e.stack??e));}finally{await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
console.log(JSON.stringify({ok:report.ok,captures:report.captures.length,controls:report.controls.length,errors:report.errors,failures:report.failures}));if(!report.ok)process.exitCode=1;
