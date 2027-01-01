// Model wear, component inspection, bilingual repairs and live diagnostics.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-armor');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:695}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,1600));}});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(215000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const click=selector=>{console.log(selector);return page.locator(selector).click();};
 const choose=(attr,id)=>click('[data-'+attr+'="'+id+'"]');
 const tab=id=>choose('locker-tab',id);
 const slot=k=>page.locator('[data-kit-slot]').selectOption(k);
 const frame=()=>page.evaluate(()=>{const q=window.__SPEE_QA;q.G.studio?.step(.015);q.draw();});
 const read=sel=>page.locator(sel).innerText();
 const layout=()=>page.evaluate(()=>{
  const box=q=>document.querySelector(q).getBoundingClientRect();
  const a=box('.stores'),b=box('.bench-view'),tabs=document.querySelector('.stores .tabs'),body=document.querySelector('.stores .body');
  const off=r=>r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5;
  return {x:innerWidth,y:innerHeight,overlap:a.right>b.left+.1&&a.top<b.bottom-.1,
   overflow:off(a)||off(b)||tabs.scrollWidth>tabs.clientWidth+1||body.scrollWidth>body.clientWidth+2};
 });
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Ambre',seed:2477,body:'f'});
  for(const k of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(k);
  const x=c.save();x.xp=650;
  Object.assign(x.plateLedger,{head:76,front:0,back:22,left_arm:38,right_leg:15});
  q.setCareer(q.createCareer({},x),'3');q.wardrobeScreen('armor');
 });
 await page.waitForSelector('[data-plate-panel]');
 const current=()=>page.evaluate(()=>{
  const c=window.__SPEE_QA.G.career,a=c.armor;
  return {req:c.state.wallet.req,hp:c.save().plateLedger,load:a.load,parts:a.parts,score:a.points,cost:a.price};
 });
 results.before=await current();
 assert.equal(results.before.hp.front,0);assert.ok(results.before.cost>0);
 await choose('view-plate','front');await frame();await shot('01-endommage');
 await choose('view-plate','back');await frame();await shot('02-dorsale');
 await choose('view-plate','right_leg');await frame();await shot('03-greves');
 await choose('view-plate','front');await choose('repair-plate','front');await frame();await shot('04-plastron');
 const mid=await current();assert.equal(mid.hp.front,100);assert.equal(mid.hp.back,22);
 await choose('repair-plate','all');results.repaired=await current();
 assert.equal(results.repaired.req,results.before.req-results.before.cost);
 assert.equal(results.repaired.score,100);
 await tab('kit');await slot('body');await choose('view','m3_guard');
 await frame();await shot('05-apercu');
 assert.deepEqual(await current(),results.repaired);
 await choose('piece','m3_guard');await slot('head');await choose('piece','m10_guard');
 await slot('shins');await choose('piece','greaves_guard');await slot('chest');await choose('piece','bandolier');
 await slot('back');await choose('piece','tanks');
 await slot('environment');
 const without=await current();
 for(const id of ['shield','thermal','shutters','filter']){
  await choose('piece',id);await frame();await shot('05-'+id);
  const currentKit=await current();
  assert.equal(currentKit.parts.environment,id);assert.ok(currentKit.load.weightKg>without.load.weightKg);
 }
 await tab('armor');await choose('view-plate','front');
 results.heavy=await current();
 assert.ok(results.heavy.load.weightKg>results.before.load.weightKg);assert.ok(results.heavy.load.mobility<results.before.load.mobility);
 await frame();await shot('06-renfort');
 results.layouts=[await layout()];
 for(const [width,height] of [[390,844],[844,390]]){
  await page.setViewportSize({width,height});await frame();
  results.layouts.push(await layout());await shot('07-'+width);
 }
 await page.setViewportSize({width:1080,height:695});
 await page.evaluate(()=>{const q=window.__SPEE_QA;q.opt.lang='en';q.wardrobeScreen('armor');});
 await frame();await shot('08-english');assert.match(await read('.plate-panel'),/Breastplate/);
 const saved=await page.evaluate(()=>{
  const q=window.__SPEE_QA,stored=Object.entries(localStorage).find(([k])=>k.includes('career')&&k.includes('3'));
  const r=q.createCareer({},JSON.parse(stored[1]));return {hp:r.save().plateLedger,load:r.armor.load};
 });
 assert.deepEqual(saved.hp,results.repaired.hp);assert.deepEqual(saved.load,results.heavy.load);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;q.opt.lang='fr';q.opt.third=true;
  const r=q.G.career.accept('E01');if(!r.ok)throw Error(r.reason);
  q.startField();const op=q.G.op,p=op.player;
  op.pools.push({x:p.x,z:p.z,r:2,until:100});
  for(let n=0;n<6;n++)op.step(.03,{});
 });
 await page.keyboard.press('Tab');await page.waitForSelector('[data-live-armor]');
 const summary=page.locator('[data-live-armor] summary');
 await summary.scrollIntoViewIfNeeded();
 await shot('09-diagnostic');
 results.summary=await summary.evaluate(s=>{
  const r=s.getBoundingClientRect();
  const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return {hit:top===s,top:top?.nodeName,box:[r.x,r.y,r.width,r.height]};
 });
 console.log('summary',results.summary);
 await summary.press('Enter');
 await page.waitForSelector('[data-live-armor][open]');
 await page.locator('[data-live-armor] .plate-remark').scrollIntoViewIfNeeded();
 await shot('09-terrain');results.hit=await page.evaluate(()=>window.__SPEE_QA.G.op.protection.last);
 assert.ok(results.hit.channel.endsWith('_leg')&&results.hit.absorb>0);
 assert.ok(results.layouts.every(r=>!r.overflow&&!r.overlap));
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(results));
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({...results,errors},null,2));
 await browser.close();
}
