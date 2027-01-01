// A damaged response on the first visit must not block a mission forever.
// Handle it through the real loader, and request a replacement at range entry.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/stream-recovery');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:720,height:405}}),errors=[],checks=[];
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(155000);
try{
 await page.addInitScript(()=>{
  performance.setResourceTimingBufferSize(2048);
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,adaptive:0,shake:false,music:0,hailSeen:true}));
 });
 let attempts=0,held=false,release;
 const gate=new Promise(r=>{release=r;});
 await page.route(/m41a_pulse_rifle[^/]*\.glb(\?.*)?$/,async route=>{
  if(attempts++)return route.continue();
  held=true;await gate;
  await route.fulfill({status:200,contentType:'model/gltf-binary',body:'incomplete'});
 });
 const wait=fn=>page.waitForFunction(fn);
 await page.goto(new URL('game.html?qa&streaming&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
 await wait(()=>window.__SPEE_QA?.G.ready);
 await page.evaluate(()=>{window.q=window.__SPEE_QA;window.G=q.G;});

 const check=async label=>{
  const state=await page.evaluate(()=>({mode:G.mode,queue:q.modelStream.stats(),studio:!!G.studio,
   visible:!!q.camera.getObjectByName('m41a_pulse_rifle')?.visible,meter:document.getElementById('stage-load').innerText}));
  checks.push({label,...state});console.log(label,JSON.stringify(state));return state;
 };
 await page.locator('[data-open-exercise]').click();
 await wait(()=>document.querySelector('#stage-load:not([hidden])'));
 const stage=await check('held');assert.match(stage.meter,/Préparation/);
 assert.equal(held,true);release();
 await wait(()=>G.studio&&!G.fadeBusy);
 const fallback=await check('fallback');
 assert.deepEqual(fallback.queue.missing,['m41a_pulse_rifle']);
 await page.screenshot({path:resolve(output,'bench.jpg'),quality:90,type:'jpeg'});
 await page.locator('[data-trial]').click();
 await wait(()=>G.mode==='field'&&!G.fadeBusy&&G.op.enemies.some(e=>e.range));
 const ready=await check('retried');
 assert.ok(ready.visible);assert.equal(ready.queue.failed,0);assert.equal(attempts,2);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({checks,errors},null,2));
 await browser.close();
}
