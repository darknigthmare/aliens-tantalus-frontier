import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-optics');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:940,height:600}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(180000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.locator('[data-open-exercise]').click();
 const saved=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saved();
 async function loan(model,option,query){
  await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
  await page.locator('[data-bench-tab="rack"]').click();
  await page.locator('.bench-find input').fill(query);
  await page.locator('[data-arm="'+model+'"]').click();
  await page.locator('[data-bench-tab="parts"]').click();
  await page.locator('[data-module="'+option+'"]').click();
  await page.locator('[data-trial]').click();
  await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
  await page.evaluate(()=>{
   const q=window.__SPEE_QA,g=q.G;
   q.look.pitch=-.042;q.look.yaw=0;q.opt.calm=true;g.say=null;
   g.panel='photo';
  });
 }
 async function frame(label,aim=true,angle=-.042,third=false,empty=false){
  await page.waitForFunction(()=>Math.abs(window.__SPEE_QA.camera.aspect-innerWidth/innerHeight)<1e-4);
  const read=await page.evaluate(([aim,angle,third,empty])=>{
   const q=window.__SPEE_QA,op=q.G.op;
   q.G.say=null;q.G.panel='photo';q.opt.third=third;
   q.look.pitch=angle;q.look.yaw=0;
   if(empty)op.arsenal.drainTacticalBattery('torch',100);
   for(let i=0;i<32;i++){
    op.step(.025,{yaw:0,pitch:angle,aim});
    for(const ev of op.drain())q.G.view.event(ev);
    q.G.view.update(.025,{third,aim,time:op.time,calmOn:true,shakeOn:false,fov:q.opt.fov});
   }
   q.hudNow();q.draw();
   const v=q.G.view.opticView;
   return {id:op.arsenal.active,optic:op.optic?.id,zoom:op.optic?.zoom,offset:op.optic?.offset,torch:op.light.charge,
    reading:op.glassReading,screen:v.active,power:v.power,fov:q.camera.fov,reticle:getComputedStyle(document.getElementById('aim')).display};
  },[aim,angle,third,empty]);
  results[label]=read;await shot(label);return read;
 }
 async function back(){
  await page.evaluate(()=>window.__SPEE_QA.leaveRange());
  await page.waitForFunction(()=>window.__SPEE_QA.G.mode!=='field'&&!window.__SPEE_QA.G.fadeBusy);
 }
 await loan('m41a_pulse_rifle','afe-hybrid-sight','M41A');
 const open=await frame('01-hybride',false),long=await frame('02-tube');
 assert.ok(long.screen&&!open.screen&&long.power>2&&long.reticle==='none');
 await page.evaluate(()=>window.__SPEE_QA.hide());
 await page.mouse.click(471,301,{button:'middle'});
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.optic?.offset);
 const short=await frame('03-deporte');
 assert.ok(short.offset&&short.fov>long.fov&&short.zoom===1.32);
 await back();
 await loan('m42a_scope_rifle','afe-sargodha','M42A');
 const ir=await frame('04-mesure');
 assert.ok(ir.reading?.range>=7.4&&ir.reading?.range<=7.7);
 assert.ok(ir.reading?.tracks.length);
 await frame('05-grande-distance',true,0,true);
 await page.setViewportSize({width:410,height:745});
 await frame('06-portrait');
 const empty=await frame('07-panne',true,-.042,false,true);
 assert.equal(empty.reading,null);assert.equal(empty.torch,0);assert.ok(empty.screen);
 await page.setViewportSize({width:940,height:600});
 await back();
 await loan('m42a_scope_rifle','optic-8x','M42A');
 const x8=await frame('08-x8');
 assert.equal(x8.zoom,8);assert.ok(x8.fov<12);
 await back();
 await loan('m4a3_service_pistol','afe-holo','M4A3');
 const holo=await frame('09-collimateur');
 assert.equal(holo.optic,'afe-holo');assert.ok(holo.screen);
 const exit=await frame('10-repos',false);assert.equal(exit.screen,false);assert.equal(exit.reticle,'block');
 assert.deepEqual(initial,await saved());
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'optics.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
