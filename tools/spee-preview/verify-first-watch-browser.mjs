// Real browser interaction from the cold-start hail to the cryobay door.
// Timed samples pause and advance only the production watch clock so that
// WebGL software rendering can also inspect the blink and seat transitions.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-first-watch');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:904,height:566}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(120000);
try{
 await page.addInitScript(()=>localStorage.getItem('uscm.spee.options.v1')||localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&opening&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.waitForFunction(()=>window.__SPEE_QA.watchMode.waiting);
 await shot('00-veille');
 await page.keyboard.press('Enter');
 await page.waitForFunction(()=>window.__SPEE_QA.watchMode.dispatch.current==='call');
 results.radio=await page.evaluate(()=>{
  const {watchMode:w}=window.__SPEE_QA;
  const data={line:w.frame.voice?.key,clip:w.dispatch.current,elapsed:w.dispatch.elapsed};
  w.key(new KeyboardEvent('keydown',{code:'KeyP'}));
  return data;
 });
 assert.equal(results.radio.clip,'call');
 await shot('01-appel');
 assert.equal(await page.evaluate(()=>window.__SPEE_QA.watchMode.dispatch.current),null);
 await page.keyboard.press('p');
 await page.keyboard.press('Escape');
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='title');
 assert.equal(await page.evaluate(()=>localStorage.getItem('uscm.spee.career.v1.1')),null);
 await shot('02-titre');
 await page.locator('#ui .menu button.main').click();
 await page.locator('#ui .sheet input').nth(1).fill('VRILLE-3');
 await page.locator('#ui .sheet button.main').click();
 const waitWake=async()=>page.waitForFunction(()=>{
  const q=window.__SPEE_QA;
  if(q.G.mode!=='watch'||q.G.fadeBusy||q.watchMode.frame?.kind!=='wake')return false;
  if(q.watchMode.playing)q.watchMode.key(new KeyboardEvent('keydown',{code:'KeyP'}));
  return true;
 });
 const pose=async (n,blink=false)=>page.evaluate(([n,blink])=>{
  const {G,watchMode:w}=window.__SPEE_QA,watch=G.career.watch;
  if(w.playing||n<watch.frame.at)throw Error('Incorrect phase for '+n+' at '+watch.frame.at);
  watch.step(n-watch.frame.at);
  const key=code=>w.key(new KeyboardEvent('keydown',{code}));
  key('KeyP');
  if(blink)key('Space');
  if(w.playing)key('KeyP');
  return watch.checkpoint();
 },[n,blink]);
 await waitWake();
 results.blink=await pose(2.78,true);assert.equal(results.blink.blink,2.78);
 await shot('03-contact');
 await pose(7.86);await shot('04-degel');
 await pose(15.53);await shot('05-reveil');
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('uscm.spee.career.v1.1')).watch);
 results.save=await saved();assert.equal(results.save.blink,2.78);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready&&window.__SPEE_QA.G.mode==='title');
 await page.locator('#ui .menu button.main').click();
 await page.locator('#ui .sheet .list button').first().click();await waitWake();
 results.restore=await page.evaluate(()=>window.__SPEE_QA.G.career.watch.checkpoint());
 assert.deepEqual(results.restore,results.save);
 await page.setViewportSize({width:387,height:785});
 await pose(18.07);await shot('06-synthetique');
 const fits=await page.evaluate(()=>[...document.querySelectorAll('.radio-frame button:not([hidden]),.radio-speech')].every(n=>{
  const b=n.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+.01&&b.top>=0&&b.bottom<=innerHeight+.01;
 }));
 assert.equal(fits,true);
 await page.setViewportSize({width:904,height:566});
 await pose(24.67);await shot('07-ordre');
 await page.keyboard.press('p');
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='hub');
 results.arrival=await page.evaluate(()=>{
  const {G}=window.__SPEE_QA,p=G.walker.player;
  return {x:p.x,z:p.z,deck:G.deck,task:G.career.nextTask(),cryo:G.view.cryo?.base.name};
 });
 assert.deepEqual(results.arrival,{x:0,z:9.08,deck:'B',task:'briefing_koury',cryo:'cryo-B03'});
 assert.equal(await saved(),null);
 await shot('08-jeu');
 await page.keyboard.down('w');
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.player.z<9.065);
 await page.keyboard.up('w');
 results.exit=await page.evaluate(()=>{
  const w=window.__SPEE_QA.G.walker;
  for(let i=0;i<94;i++)w.step(.02,{forward:1});
  return w.player.z;
 });
 assert.ok(results.exit<4.2);await shot('09-coursive');
 assert.deepEqual(errors,[]);
 await writeFile(resolve(output,'report.json'),JSON.stringify({results,errors},null,2));
}finally{await browser.close();}
