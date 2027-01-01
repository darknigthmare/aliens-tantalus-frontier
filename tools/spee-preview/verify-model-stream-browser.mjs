import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/stream');await mkdir(output,{recursive:true});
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
 const wait=fn=>page.waitForFunction(fn);
 await page.goto(new URL('game.html?qa&streaming&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
 await wait(()=>window.__SPEE_QA?.G.ready);
 await page.evaluate(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
 const snap=async label=>{
  const a=await page.evaluate(()=>{
   const list=performance.getEntriesByType('resource').filter(e=>/\.(glb|webp)(\?|$)/.test(e.name)).map(e=>[e.name.split('/').pop().split('?')[0],e.encodedBodySize||e.decodedBodySize]);
   return {total:list.length,bytes:list.reduce((n,r)=>n+r[1],0),files:list.map(q=>q[0]),measuredAt:performance.now(),mode:G.mode,queue:q.modelStream?.stats()};
  });
  checks.push({label,...a});
  console.log(label,a.total,a.bytes,a.measuredAt,a.mode);return a;
 };
 const before=await snap('title');
 if(!process.env.BEFORE){
  assert.equal(before.total,0,JSON.stringify(before.files));
  assert.equal(before.queue.active,0);
  await page.locator('[data-open-exercise]').click();
  await wait(()=>G.studio&&!G.fadeBusy);const range=await snap('bench');
  assert.ok(range.total>10&&range.total<60);
  assert.ok(range.files.some(x=>x.startsWith('m41a_'))&&!range.files.some(x=>x.includes('queen')));
  await page.locator('[data-trial]').click();
  await wait(()=>G.mode==='field'&&!G.fadeBusy&&G.op.enemies.some(e=>e.range));
  const lane=await snap('range');
  assert.ok(lane.files.some(x=>x.startsWith('colony_corridor-')));
  assert.ok(lane.files.some(x=>x.startsWith('cable_tray-')));
  assert.ok(await page.evaluate(()=>q.F.figuresReady()&&q.camera.getObjectByName('m41a_pulse_rifle')?.visible));
  await page.keyboard.press('Escape');
  await page.getByText('Retour à l’établi',{exact:true}).click();
  await wait(()=>G.studio&&!G.fadeBusy);
  await page.keyboard.press('Escape');
  await wait(()=>G.mode==='title'&&!G.studio);
  await page.locator('[data-open-horizon]').click();
  await wait(()=>G.mode==='space'&&G.view.frame&&!G.fadeBusy);const air=await snap('aircraft');
  assert.ok(air.files.some(x=>x.includes('ud4l_cockpit'))&&air.files.some(x=>x.includes('m577')));
  assert.equal(air.files.filter(x=>x.startsWith('m41a_')).length,1);
  assert.ok(!air.files.some(x=>x.includes('queen')||x.startsWith('sulaco_corridor')));
  for(const scene of ['patrol','decks','field','archive']){
   const p=await page.evaluate(scene=>q.modelStream.request(scene),scene);
   assert.equal(p.failed,0,JSON.stringify(p));
   await snap(scene);
  }
  for(const c of checks){
   assert.equal(c.queue.failed+c.queue.active+c.queue.queued+c.queue.pending,0,c.label);
   assert.ok(c.queue.peak<=c.queue.limit);
  }
  const last=checks.at(-1);
  assert.equal(new Set(last.files).size,last.total);
  assert.equal(last.queue.reads,179);
 }
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({checks,errors},null,2));
 await browser.close();
}
