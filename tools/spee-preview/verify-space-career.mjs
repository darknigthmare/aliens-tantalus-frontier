// A fresh local slot in an isolated browser. Live keyboard controls, guided actions and fast-forward between inputs.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-space-career');await mkdir(output,{recursive:true});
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
page.setDefaultTimeout(220000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=en',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await software();
 const slot='uscm.spee.career.v1.3';console.log('load');
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  q.setCareer(q.createCareer({name:'ORBIT QA',seed:2199}),'3');q.enterHub('C');
 });
 const press=async code=>{await page.keyboard.press(code);};
 const act=async fn=>page.waitForFunction(fn,null,{timeout:220000});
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
 const prepare=async()=>page.evaluate(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
 await prepare();
 const flight=()=>act(()=>G.mode==='space'&&!G.fadeBusy&&G.view.frame);
 const tab=k=>page.locator('[data-space-tab="'+k+'"]').click();
 const nav=k=>page.locator('[data-nav="'+k+'"]').first().click();
 const live=()=>act(()=>!G.panel&&!G.fadeBusy);
 const elapsed=async(seconds,planned=false)=>page.evaluate(([seconds,planned])=>{
  for(let i=0;i<Math.round(10*seconds)&&(!planned||G.space.s.plan);i++)G.space.step(.1);
  q.horizon.display(.016,true);q.draw();
  return {mode:G.space.s.mode,role:G.space.site?.state.role,fuel:G.space.s.main.fuel,slot:G.slot,
   system:G.space.s.systemId,body:G.space.body.id,crew:G.space.s.crew.map(m=>m.id),gl:q.renderer.getContext().getError()};
 },[seconds,planned]);
 const view=async(label,seconds=0,planned=false)=>{
  const stat=results[label]=await elapsed(seconds,planned);
  console.log(label,stat.mode,stat.system,stat.body,stat.role,stat.fuel);
  assert.equal(stat.gl,0);await shot(label);return stat;
 };
 const get=()=>page.evaluate(id=>JSON.parse(localStorage.getItem(id)),slot);
 await press('Tab');await act(()=>document.querySelector('[data-flight-real]'));
 assert.ok(await page.locator('[data-flight-real]').isEnabled());
 await shot('01-seat');
 await press('Escape');await live();
 await press('KeyN');await flight();
 const start=await view('02-orbit');
 assert.equal(start.mode,'berth');assert.equal(start.system,'OR-11');assert.equal(start.slot,'3');
 assert.equal(await page.evaluate(()=>G.space.s.localOnly),true);
 await press('KeyC');await act(()=>q.horizon.panel?.tab==='stars');
 await nav('sol');assert.ok(await page.locator('[data-nav="jump"]').isDisabled());await shot('03-lock');
 await tab('surface');await nav('descend');await live();
 const entering=await view('04-flight',18,true);
 assert.equal(entering.mode,'approach');
 await press('Tab');await nav('quit');await act(()=>G.mode==='title'&&!G.fadeBusy);
 const held=await get(),ticket=held.patrolLog.navigation.flight;
 assert.equal(held.patrolLog.patrol.state.surveying,true);
 assert.equal(ticket.state.mode,'approach');
 assert.equal(held.apcCargo.phase,'secured');
 assert.equal(ticket.state.cargo.phase,'transit');
 assert.equal(await page.evaluate(()=>localStorage.getItem('uscm.spee.free-flight.v1')),null);
 await page.reload({waitUntil:'domcontentloaded'});await act(()=>window.__SPEE_QA?.G.ready);await software();await prepare();
 await page.locator('.menu .main').click();await page.locator('.item.main').filter({hasText:'ORBIT QA'}).click();await flight();
 const resumed=await view('05-resume');
 assert.equal(resumed.mode,entering.mode);assert.deepEqual(resumed.crew,start.crew);
 assert.ok(resumed.fuel<=ticket.state.main.fuel&&resumed.fuel>ticket.state.main.fuel-5);
 const touchdown=await view('06-touchdown',140,true);assert.equal(touchdown.role,'ship');
 await press('KeyE');await act(()=>G.space.site.state.role==='marine');
 await view('07-field',.6);
 await press('Tab');await tab('log');
 await page.locator('[data-log-note]').fill('Kaldor B / sol');await nav('note');
 assert.match(await page.locator('.nav-entries').innerText(),/Kaldor B/);await shot('08-log');await nav('close');await live();
 await press('KeyE');await act(()=>G.space.site?.state.role==='ship');await elapsed(.9);
 await press('KeyR');await act(()=>G.space.s.mode==='ascent');
 const back=await view('09-rejoin',180,true);assert.equal(back.mode,'berth');
 assert.ok(back.fuel<touchdown.fuel);
 await press('Tab');await nav('returnDeck');await act(()=>G.mode==='patrol'&&!G.fadeBusy);
 const receipt=results.receipt=await page.evaluate(()=>({fuel:G.patrol.s.main.fuel,cargo:G.patrol.cargo.state.phase,land:G.patrol.s.sortie.landings,
  crew:G.patrol.s.crew.map(m=>m.id),seat:G.patrol.s.seat?.unit,pilot:G.patrol.pilot()}));
 assert.equal(receipt.fuel,back.fuel);assert.equal(receipt.cargo,'secured');assert.equal(receipt.seat,'main');
 assert.deepEqual(receipt.crew,back.crew);assert.equal(receipt.land,1);
 await shot('10-return');
 await press('KeyK');await act(()=>G.patrol.cargo.state.phase!=='secured');await forward(26);
 await press('KeyE');await act(()=>G.patrol.s.transfer||!G.patrol.s.seat);await forward(7);
 const next=await page.evaluate(()=>q.flight.panel.primary());console.log('next',next);
 assert.equal(next.action,'finish');
 await press('Enter');await act(()=>G.mode==='hub'&&!G.fadeBusy);await shot('11-completed');
 const closed=await get();assert.equal(closed.patrolLog.patrol,null);assert.equal(closed.apcCargo.phase,'parked');
 assert.ok(closed.patrolLog.navigation.journal.log.some(q=>q.note==='Kaldor B / sol'));
 assert.equal(closed.patrolLog.navigation.flight,undefined);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
