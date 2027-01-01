// Service sockets in the yard, followed by held interactions on all four decks.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-board');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1120,height:760},deviceScaleFactor:.6}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,1600));}});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(180000);
try{
 await page.addInitScript(()=>{
  const pad={mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
  window.padPress=(n,on)=>pad.buttons[n].pressed=on;
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
 });
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();
 const click=async selector=>{console.log(selector);await page.locator(selector).click();};
 const choose=(attr,id)=>click('[data-'+attr+'="'+id+'"]');
 const circuit=code=>choose('circuit',code);
 const fit=async id=>{
  await page.locator('[data-search-board]').fill(id);await choose('install-board',id);
  assert.equal(await page.locator('[data-installed]').getAttribute('data-installed'),id);
 };
 const summary=()=>page.evaluate(()=>{
  const d=window.__SPEE_QA.G.career.duty;
  return {live:d.yard.load.live,ports:d.yard.load.bays,links:d.yard.load.online,rack:d.yard.rack,stats:d.support({})};
 });
 const shotPanel=async name=>{
  const row=await page.evaluate(()=>{
   const root=document.querySelector('.board-console'),r=root.getBoundingClientRect(),body=root.querySelector('.body');
   return {w:innerWidth,h:innerHeight,x:body.scrollWidth-body.clientWidth,off:r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5};
  });
  (results.layouts??=[]).push(row);await shot(name);
 };
 await click('[data-open-pool]');await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await choose('pool-tab','systems');await choose('fit','module-001');await click('[data-bus-diagnostic]');
 await choose('route','link');await shotPanel('01-courant');
 await circuit('A2');await fit('module-009');
 await choose('route','link');await choose('route','priority');
 results.loan=await summary();
 assert.equal(results.loan.links.length,1);assert.equal(results.loan.links[0],'module-009');
 assert.equal(results.loan.rack[0],'module-009');
 assert.deepEqual(results.loan.ports[0],['module-001','module-009']);
 await click('[data-close-board]');await page.waitForSelector('[data-pool-tab]');
 await click('[data-close]');await page.waitForSelector('[data-open-pool]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 assert.deepEqual(await saves(),initial);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'RÉSEAU',seed:2199});
  q.setCareer(c,'3');q.opt.third=false;
  window.visit=code=>{
   const deck=code[0];if(q.G.deck!==deck||q.G.mode!=='hub')q.enterHub(deck);
   const p=q.G.walker.player,v=q.G.walker.fixtures.find(v=>v.id==='circuit:'+code);
   const x=v.x+.05,z=v.z-1.72;
   Object.assign(q.look,{yaw:Math.atan2(v.x-x,v.z-z),pitch:Math.atan2(v.y-1.66,1.72)});
   Object.assign(p,{x,z,...q.look,vx:0,vz:0});
  };
 });
 const aim=async code=>{
  console.log('Lobby',code);await page.evaluate(code=>window.visit(code),code);
  await page.waitForFunction(code=>window.__SPEE_QA.G.focus?.fx?.id==='circuit:'+code,code);
 };
 const hold=async(gamepad=false)=>{
  if(gamepad)await page.evaluate(()=>window.padPress(2,true));else await page.keyboard.down('e');
  await page.waitForSelector('[data-close-board]');
  if(gamepad)await page.evaluate(()=>window.padPress(2,false));else await page.keyboard.up('e');
 };
 const close=async(code,id)=>{
  await click('[data-close-board]');
  // At least one real unheld simulation frame must release the use latch
  // before the next hold, even if a resize stalled the GPU during closing.
  const at=await page.evaluate(()=>window.__SPEE_QA.G.time);
  await page.waitForFunction(t=>!window.__SPEE_QA.G.panel&&window.__SPEE_QA.G.time>t+.07,at);
  await page.waitForFunction(([port,id])=>window.__SPEE_QA.scene.getObjectByName('board-port-'+port)?.userData.module===id,[Number(code[1])-1,id]);
 };
 await aim('A1');await shot('02-borne');await hold();await fit('module-001');
 await choose('route','link');await close('A1','module-001');
 await shot('03-commandement');await hold();
 await choose('route','isolate');assert.equal((await summary()).live,0);
 await choose('route','isolate');assert.ok((await summary()).stats.mateAim>0);
 await close('A1','module-001');
 for(const [code,id,name] of [['B2','module-002','04-soins'],['C1','module-003','05-armurerie'],['D2','module-008','06-capteurs']]){
  await aim(code);await hold(code==='B2');await fit(id);await choose('route','link');await close(code,id);await shot(name);
 }
 results.campaign=await summary();assert.equal(results.campaign.links.length,4);
 assert.ok(results.campaign.stats.tracker>0);assert.ok(results.campaign.stats.spread<1);
 assert.ok(results.campaign.stats.revive>1);
 await hold();await shotPanel('07-liaisons');
 await page.setViewportSize({width:390,height:844});await shotPanel('08-mobile');
 await page.setViewportSize({width:844,height:390});await shotPanel('09-paysage');
 await page.setViewportSize({width:1120,height:760});await close('D2','module-008');
 await page.evaluate(()=>{window.__SPEE_QA.opt.lang='en';});await aim('D2');await hold();
 assert.match(await page.locator('.board-console').innerText(),/M314 relay/);
 await shotPanel('10-english');
 const ledger=await saves();
 const slot=ledger.find(([k])=>k.includes('3'));
 assert.ok(slot);
 results.restored=await page.evaluate(text=>{
  const q=window.__SPEE_QA,c=q.createCareer({},JSON.parse(text));
  return c.duty.yard.load.online;
 },slot[1]);
 assert.deepEqual(results.restored,results.campaign.links);
 assert.ok(results.layouts.every(r=>r.x<2&&!r.off));

 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(results));
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({...results,errors},null,2));
 await browser.close();
}
