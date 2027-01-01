// Both C-02 entry points share field equipment while preserving career state.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-armor-launch');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:970,height:615},deviceScaleFactor:.65}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,1600));}});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(300000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const click=selector=>{console.log(selector);return page.locator(selector).click();};
 const choose=(attr,id)=>click('[data-'+attr+'="'+id+'"]');
 const tab=id=>choose('locker-tab',id);
 const bench=async()=>{
  await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 };
 const lobby=async()=>page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Ambre',seed:2477,body:'f'});
  for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);
  c.wearRole('engineer');
  const save=c.save();save.plateLedger.front=27;
  q.setCareer(q.createCareer({},save),'3');q.enterHub('C');
  const p=q.G.walker.player,v=q.G.walker.fixtures.find(v=>v.id==='stores');
  const x=v.x+Math.sin(v.yaw)*1.46,z=v.z+Math.cos(v.yaw)*1.46;
  Object.assign(q.look,{yaw:Math.atan2(v.x-x,v.z-z),pitch:Math.atan2(v.y-1.66,1.46)});
  Object.assign(p,{x,z,...q.look,vx:0,vz:0});
 });
 const read=()=>page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.G.career;
  return {req:c.state.wallet.req,wardrobe:c.wardrobe,plates:c.save().plateLedger,arsenal:c.arsenal.checkpoint()};
 });
 const run=async(name,drill,practice,role)=>{
  const before=await read();
  if(!practice)await click('[data-loan]');
  await choose('bench-tab','courses');await choose('course',drill);
  await page.waitForFunction(()=>{const q=window.__SPEE_QA.G;return q.mode==='field'&&q.op?.protection&&!q.fadeBusy;});
  const data=await page.evaluate(()=>{
   const {G}=window.__SPEE_QA,p=G.op.player,op=G.op;
   const start=op.protection.hp('front');
   op.pools.push({x:p.x,z:p.z,r:1,until:op.time+.09});
   op.step(.04);
   return {id:op.mission.id,start,parts:op.protection.parts,last:op.protection.last,
    role:G.career.wardrobe.role,practice:G.exercise.state.practice};
  });
  assert.equal(!!data.practice,practice);assert.equal(data.role,role);
  assert.equal(data.start,100);assert.equal(data.last?.damage,'acid');
  results[name]=data;
  await shot(name);
  await page.evaluate(()=>window.__SPEE_QA.leaveRange());await bench();
  const after=await read();assert.deepEqual(after,before);
 };
 await click('[data-open-exercise]');await bench();
 await click('[data-locker]');await tab('kit');await choose('piece','corpsman');
 await click('[data-close-locker]');await bench();await run('01-menu','contact',true,'corpsman');
 assert.equal(results['01-menu'].parts.back,'medpack');
 const saves=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('career')));
 assert.deepEqual(saves,[]);
 await click('[data-close]');await page.waitForSelector('[data-open-exercise]');
 await lobby();await page.waitForFunction(()=>window.__SPEE_QA.G.focus?.fx?.id==='stores');
 console.log('C-02');
 await page.keyboard.press('e');
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.access.active?.age>.34);
 const code=await page.evaluate(()=>window.__SPEE_QA.G.walker.access.active.pad.number);
 assert.equal(code.length,4);for(const d of code)await page.keyboard.press(d);
 await page.keyboard.press('Enter');await bench();await shot('02-borne');
 await run('03-carriere','blackout',false,'engineer');
 assert.equal(results['03-carriere'].parts.shins,'kneepads');
 const c=await read();assert.equal(c.plates.front,27);
 assert.equal(await page.evaluate(()=>window.__SPEE_QA.G.mode),'hub');
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(results));
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({...results,errors},null,2));
 await browser.close();
}
