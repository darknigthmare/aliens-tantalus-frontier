import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-review');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:926,height:556}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(210000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&streaming&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 const call=f=>page.evaluate(f),wait=f=>page.waitForFunction(f);
 const click=selector=>page.locator(selector).first().click();

 const read=()=>call(()=>{
  const {G,combatReview:r}=window.__SPEE_QA,run=r.screen?.run,o=G.op;
  return {active:r.active,tick:run?.tick,error:run?.error,verified:run?.verified,running:!!r.stream,
   reviewedShots:run?.op.player.shots,reviewHealth:run?.op.player.health,
   live:o&&{shots:o.player.shots,health:o.player.health,time:o.time,x:o.player.x,z:o.player.z,
     rounds:o.arsenal.rounds(),active:o.arsenal.active,mag:o.arsenal.droppedIds,save:JSON.stringify(o.checkpoint())},
   slots:Object.entries(localStorage).filter(([k])=>k.includes('career'))};
 });
 await click('[data-open-exercise]');
 await wait(()=>!window.__SPEE_QA.G.fadeBusy&&document.querySelector('[data-bench-tab]'));
 await page.locator('.bench-find input').fill('M56 Smartgun');
 await click('[data-arm="m56_smartgun"]');
 await click('[data-trial]');
 await wait(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 await wait(()=>window.__SPEE_QA.combatReview.stream?.length>5);
 await page.keyboard.press('AltLeft');
 await page.mouse.move(438,240);await page.mouse.down();
 await wait(()=>window.__SPEE_QA.G.op.player.shots>=3);
 await page.mouse.up();
 await page.keyboard.press('Backspace');
 await wait(()=>window.__SPEE_QA.G.op.arsenal.dropCount>0&&window.__SPEE_QA.combatReview.stream.length>130);
 await page.keyboard.press('Escape');
 await page.waitForSelector('[data-open-review]');
 const before=await read();assert.ok(before.live.shots>=3&&before.live.mag.includes('m56_smartgun'));
 await click('[data-open-review]');
 await wait(()=>window.__SPEE_QA.combatReview.active);
 const key=name=>click('[data-review-key="'+name+'"]');
 await page.keyboard.press('Space');await page.keyboard.press('Home');
 await wait(()=>document.querySelector('[data-review-playback]').dataset.status==='pause');
 await key('frame');await wait(()=>window.__SPEE_QA.combatReview.screen.run.tick===1);
 await shot('01-casque');assert.deepEqual((await read()).live,before.live);
 await key('camera');await key('speed');
 await page.keyboard.press('End');
 await wait(()=>['verified','mismatch'].includes(document.querySelector('[data-review-playback]').dataset.status));
 const end=await read();assert.equal(end.error,null);assert.ok(end.verified);assert.equal(end.reviewedShots,before.live.shots);
 await shot('02-verified');
 await page.setViewportSize({width:390,height:844});await page.keyboard.press('ArrowLeft');
 await wait(()=>document.querySelector('[data-review-playback]').dataset.status==='pause');
 const prior=await read();assert.equal(prior.tick,end.tick-1);
 await shot('03-handset');
 const clipped=()=>call(()=>[...document.querySelectorAll('.combat-review button,.review-controls,.review-numbers,.review-track')].filter(o=>{
  const r=o.getBoundingClientRect();return r.left<-.2||r.top<-.2||r.right>innerWidth+.2||r.bottom>innerHeight+.2||o.clientWidth+1<o.scrollWidth;
 }).map(o=>o.textContent));
 assert.deepEqual(await clipped(),[]);
 await key('prev');await page.setViewportSize({width:740,height:358});
 await page.keyboard.press('Home');await wait(()=>window.__SPEE_QA.combatReview.screen.run.tick===0);
 await shot('04-landscape');assert.deepEqual(await clipped(),[]);
 await key('play');await wait(()=>window.__SPEE_QA.combatReview.screen.run.verified);
 await key('back');const back=await read();
 assert.deepEqual(back.live,before.live);assert.deepEqual(back.slots,before.slots);assert.equal(back.active,false);
 await page.keyboard.press('Escape');
 await page.waitForFunction(t=>window.__SPEE_QA.G.op.time>t,before.live.time);
 results.stats={ticks:end.tick,shots:end.reviewedShots,restored:true};
 assert.deepEqual(errors,[]);await writeFile(resolve(output,'status.json'),JSON.stringify(results,null,2));
 console.log(results);
}finally{await browser.close();}
