import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-sight');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:940,height:600}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(130000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 const ui='[data-hms-kit]';
 const status=()=>page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op,visor=document.getElementById('hms-optics'),s=op.smartgun;
  const body=q.G.view.root.getObjectByName('player-body'),hms=body?.getObjectByName('m56_hms');
  return {mode:s.mode,phase:s.phase,link:s.link,rounds:s.rounds,contacts:s.contacts.length,target:s.targetId,
   wearer:q.G.career.wardrobe.parts??{},frame:visor.hidden?'off':visor.parentElement.dataset.hms,
   status:document.getElementById('smartgun').innerText,physical:!!hms,cable:!!body?.getObjectByName('m56-hms-cable')};
 });
 const pick=async withSight=>{
  await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
  await page.locator('.bench-find input').fill('M56 Smartgun');
  await page.locator('[data-arm="m56_smartgun"]').click();
  if(withSight)await page.locator(ui).click();
  assert.equal(await page.locator(ui).getAttribute('aria-pressed'),String(withSight));
  await page.locator('[data-trial]').click();
  await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 };
 const sample=async(seconds,third=false,options={})=>page.evaluate(([seconds,third,options])=>{
  const q=window.__SPEE_QA,g=q.G;
  // Retain the native plates, their motion and every obstruction. The replay
  // fixes time only to make the frame reproducible on a software WebGL host.
  g.panel='photo';q.opt.third=third;g.say=null;
  if(options.damage!==undefined){
   const {arsenal,mission}=g.op,cp=g.op.checkpoint();
   cp.sight.integrity=options.damage;
   q.startField({mission,resume:cp,perks:{hms:true}});g.panel='photo';g.say=null;
  }
  const op=g.op;
  let t=seconds;
  do{
   const dt=Math.min(.025,Math.max(.001,t));op.step(dt,{...options});
   for(const e of op.drain())g.view.event(e);
   if(t<.35)g.view.update(dt,{third,aim:!!options.aim,time:op.time,shakeOn:false});
   t-=dt;
  }while(t>1e-8);
  q.hudNow();q.draw();
 },[seconds,third,options]);
 await page.locator('[data-open-exercise]').click();await pick(false);
 await sample(.42);results.bare=await status();await shot('01-sans-viseur');
 assert.equal(results.bare.frame,'off');assert.equal(results.bare.target,null);
 await page.evaluate(()=>{const q=window.__SPEE_QA;q.G.panel=null;q.leaveRange();});
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode!=='field'&&!window.__SPEE_QA.G.fadeBusy);
 await pick(true);await sample(.42);results.auto=await status();await shot('02-acquisition');
 assert.equal(results.auto.frame,'first');assert.ok(results.auto.contacts>0);assert.equal(results.auto.wearer.eyes,'eyepiece');assert.equal(results.auto.wearer.body,results.bare.wearer.body);
 await page.evaluate(()=>window.__SPEE_QA.hide());
 await page.keyboard.press('j');await page.waitForFunction(()=>window.__SPEE_QA.G.op.smartgun.mode==='manual');
 await sample(.05);await shot('03-manuel');results.manual=await status();
 assert.equal(results.manual.target,null);assert.match(results.manual.status,/MANUEL/);
 await page.evaluate(()=>window.__SPEE_QA.hide());await page.keyboard.press('j');
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.smartgun.mode==='auto');
 await sample(.36,true);results.third=await status();await shot('04-harnais');
 assert.ok(results.third.physical&&results.third.cable);assert.equal(results.third.frame,'third');
 await sample(.024,false,{fire:true});results.shot=await status();assert.equal(results.shot.rounds,499);
 await sample(.7,false,{reload:true});results.belt=await status();await shot('05-bande');assert.equal(results.belt.phase,'reloading');
 await sample(4,false);await sample(.5,false,{damage:28});results.damaged=await status();await shot('06-signal');
 assert.equal(results.damaged.link,'weak');assert.equal(results.damaged.frame,'first');
 await page.setViewportSize({width:400,height:838});await sample(.2);await shot('07-portrait');
 await page.setViewportSize({width:1100,height:518});await sample(.25,false,{damage:0});results.failure=await status();await shot('08-panne');
 assert.equal(results.failure.link,'broken');assert.equal(results.failure.frame,'off');
 await sample(.04,false,{fire:true});assert.equal((await status()).rounds,499);
 await sample(.3,true);results.brokenWearer=await status();assert.ok(results.brokenWearer.physical&&results.brokenWearer.cable);
 assert.deepEqual(errors,[]);console.log(JSON.stringify(results));
}finally{await writeFile(resolve(output,'sight.json'),JSON.stringify({results,errors},null,2));await browser.close();}
