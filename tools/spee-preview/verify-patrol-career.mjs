// A fresh local slot in an isolated browser. Live keyboard controls, guided actions and fast-forward between inputs.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-patrol-career');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:800,height:586}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const software=async()=>{
 if(!process.env.SPEE_SOFTWARE)return;
 await page.evaluate(()=>{const q=window.__SPEE_QA;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.55);});
};
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(150000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=en',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await software();
 const slot='uscm.spee.career.v1.3';console.log('load');
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  q.setCareer(q.createCareer({name:'PATROL QA',seed:2199}),'3');q.enterHub('C');
 });
 const press=async code=>{await page.keyboard.press(code);};
 const act=async fn=>page.waitForFunction(fn,null,{timeout:65000});
 await press('Escape');
 await act(()=>document.querySelector('[data-aboard-pool]')&&document.querySelector('.sheet')?.getAnimations().every(a=>a.playState!=='running'));
 await page.locator('[data-aboard-pool]').evaluate(b=>b.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
 await shot('00-pont');
 await act(()=>!document.pointerLockElement);
 await page.locator('[data-aboard-pool]').click();
 await page.locator('[data-launch-patrol]').click();
 await act(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await press('Enter');await act(()=>window.__SPEE_QA.G.patrol.cargo.state.phase==='loading');
 await press('KeyE');await act(()=>window.__SPEE_QA.G.patrol.s.transfer||window.__SPEE_QA.G.patrol.s.seat);
 const forward=async seconds=>page.evaluate(seconds=>{
  const q=window.__SPEE_QA,p=q.G.patrol;
  for(let i=0;i<Math.round(seconds*10);i++)p.step(.1);
  q.G.view.update(.032,{fov:74,shakeOn:false,viewYaw:0,viewPitch:0});
  q.flight.panel.update(true);
 },seconds);
 await forward(25);
 await press('Enter');await act(()=>window.__SPEE_QA.G.patrol.s.checks>0);
 await forward(9);
 await press('Tab');await page.locator('[data-save-patrol]').click();
 await act(()=>window.__SPEE_QA.G.mode==='title'&&!window.__SPEE_QA.G.fadeBusy);
 const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);
 const pending=stored.patrolLog.patrol;console.log('storage',pending.state.time);
 assert.equal(stored.apcCargo.phase,'transit');assert.equal(pending.cargo,undefined);assert.ok(pending.state.main.airborne);
 await page.reload({waitUntil:'domcontentloaded'});await act(()=>window.__SPEE_QA?.G.ready);await software();
 await page.locator('.menu .main').click();await page.locator('.item.main').filter({hasText:'PATROL QA'}).click();
 await act(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 const live=await page.evaluate(()=>{
  const p=window.__SPEE_QA.G.patrol;
  return {time:p.s.time,phase:p.cargo.state.phase,fuel:p.s.main.fuel,n:p.s.crew.length};
 });
 assert.equal(live.phase,'transit');assert.ok(live.time>=pending.state.time&&live.time<pending.state.time+2);
 assert.ok(live.fuel<=pending.state.main.fuel&&live.fuel>pending.state.main.fuel-1);
 results.resume=live;await shot('01-reprise');
 await forward(39);
 const guided=async (action,seconds,arg)=>{
  const got=await page.evaluate(()=>window.__SPEE_QA.flight.panel.primary());
  assert.equal(got.action,action,JSON.stringify(got));
  if(arg)assert.equal(got.arg,arg,JSON.stringify(got));
  await press('Enter');
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  if(seconds)await forward(seconds);
  console.log(action);
 };
 await guided('cargo',22);await guided('leave',5);await guided('walkTo',8);
 await guided('seat',3);await guided('order',12,'sweep');
 // In the commander's cockpit Enter repeats the selected order. Switch to
 // the external view to resume the guided context actions for re-embarkation.
 assert.ok(await page.evaluate(()=>window.__SPEE_QA.G.patrol.s.crew.some(m=>!m.aboard)));
 if(await page.evaluate(()=>window.__SPEE_QA.G.patrol.s.camera==='cockpit')){
  await press('KeyB');await act(()=>window.__SPEE_QA.G.patrol.s.camera!=='cockpit');
 }
 await guided('order',16,'rally');
 assert.ok(await page.evaluate(()=>window.__SPEE_QA.G.patrol.s.crew.every(m=>m.mount?.unit==='apc')));
 await guided('leave',5);await guided('cargo',24);
 await guided('walkTo',6);await guided('return',48);
 await guided('cargo',24);await guided('leave',5);await guided('finish');
 await act(()=>window.__SPEE_QA.G.mode==='hub'&&!window.__SPEE_QA.G.fadeBusy);
 await shot('02-rapport');
 const storedAtBase=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);
 assert.equal(storedAtBase.patrolLog.patrol,null);
 assert.equal(storedAtBase.apcCargo.phase,'parked');
 results.base=await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  return {deck:q.G.deck,task:q.G.career.nextTask(),player:q.G.walker.player.x,xp:q.G.career.state.xp};
 });
 assert.equal(results.base.deck,'C');
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'patrol-career.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
