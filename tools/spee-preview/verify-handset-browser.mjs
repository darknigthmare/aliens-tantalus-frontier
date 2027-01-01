import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-handset');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:785,height:399},hasTouch:true}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(160000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.locator('[data-open-exercise]').tap();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('[data-avp]').tap();
 await page.locator('.bench-find input').fill('ZX-76');
 await page.locator('[data-arm^="weapon-226-"]').tap();
 await page.locator('[data-trial]').tap();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 const button=code=>page.locator('[data-control="'+code+'"]');
 assert.equal(await button('KeyG').getAttribute('aria-label'),'Deux canons');
 const balance=()=>page.evaluate(()=>{const a=window.__SPEE_QA.G.op.arsenal;return a.rounds();});
 results.first=await balance();
 await button('KeyG').tap();
 await page.waitForFunction(n=>window.__SPEE_QA.G.op.arsenal.rounds()<n,results.first);
 results.after=await balance();assert.equal(results.after,results.first-2);
 await button('Tab').tap();
 await page.waitForSelector('.gear-meta');await shot('01-recon');
 await page.evaluate(()=>window.__SPEE_QA.hide());
 await button('KeyR').tap();
 await page.waitForFunction(n=>window.__SPEE_QA.G.op.arsenal.rounds()>n,results.after);
 await button('Mouse2t').tap();
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.player.aiming);
 await button('Mouse2t').tap();
 await page.waitForFunction(()=>!window.__SPEE_QA.G.op.player.aiming);
 await page.evaluate(()=>{const q=window.__SPEE_QA;q.G.panel='photo';q.G.say=null;q.hudNow();});
 for(const [width,height] of [[785,399],[667,375],[568,320],[412,860],[360,740],[320,568],[844,390],[1024,768],[1180,820]]){
  await page.setViewportSize({width,height});
  const data=await page.evaluate(()=>{
   const q=window.__SPEE_QA;q.hudNow();
   const all=[...document.querySelectorAll('#touch>button:not([hidden]), #gun, #vit, #trk, #obj')];
   const boxes=all.map(e=>{const b=e.getBoundingClientRect();return {id:e.id||e.dataset.control,x:b.x,y:b.y,w:b.width,h:b.height};}).filter(r=>r.w&&r.h);
   const failures=[];
   for(const [i,a] of boxes.entries()){
    if(a.x<-.01||a.y<-.01||a.x+a.w>innerWidth+.01||a.y+a.h>innerHeight+.01)failures.push('off '+a.id);
    for(const b of boxes.slice(i+1)){
     const w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
     if(w>1&&h>1)failures.push(a.id+'/'+b.id+' '+Math.round(w)+'×'+Math.round(h));
    }
   }
   return {failures,boxes};
  });
  assert.ok(data.boxes.length>11);results[width]=data;
  if(data.failures.length)console.log(width,data.failures);
  if([785,568,360,844,1024].includes(width))await shot('02-'+width);
 }
 await page.evaluate(()=>window.__SPEE_QA.hide());
 await button('hands').tap();await page.waitForFunction(()=>!!window.__SPEE_QA.G.panel);
 await shot('03-handling');
 assert.deepEqual(Object.values(results).flatMap(d=>d.failures??[]),[]);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'handset.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
