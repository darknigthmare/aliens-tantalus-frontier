import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-space');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1056,height:624}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(220000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,adaptive:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&streaming&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const call=(fn,arg)=>page.evaluate(fn,arg),wait=fn=>page.waitForFunction(fn);
 const click=key=>page.locator(key).first().click(),key=a=>page.keyboard.press(a);
 const tab=k=>click('[data-space-tab="'+k+'"]'),act=k=>click('[data-nav="'+k+'"]');
 const chart=k=>click('[data-chart-id="'+k+'"]');
 const snap=()=>call(()=>{
  const {G,q}=window,sim=G.space,s=sim?.s,f=G.view?.frame;
  return {body:s?.bodyId,sys:s?.systemId,mode:s?.mode,role:sim?.site?.state.role??f?.role,crew:sim?.site?.state.crew.map(m=>m.id),
   alt:f?.heightM,speed:f?.speedMps,stamp:s?.stamp,journal:sim?.log.book.log.length,shot:sim?.site?.field.player.shots,
   fuel:s?.main.fuel,gears:s?.main.gear,life:s?.main.hp,tgt:s?.target,modeG:G.mode,panel:G.panel,tab:q.horizon.panel?.tab,slot:G.slot,
   gl:q.renderer.getContext().getError(),tiles:G.view?.stats?.().tiles?.visible,stars:G.view?.stats?.().stars?.stored};
 });
 const init=()=>call(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
 await init();
 const ingame=()=>wait(()=>G.mode==='space'&&G.space&&!G.fadeBusy&&G.view.frame);
 const consoleReady=()=>wait(()=>q.horizon.panel?.active);
 const steady=()=>wait(()=>G.view.stats().tiles.visible>=1&&G.view.stats().stars.stored>=100);
 const stage=async (name,steps,picture=true)=>{
  if(steps>0)await call(n=>{for(let k=0;k<n&&G.space.s.plan;k++)G.space.step(.1);q.horizon.display(.016,true);q.draw();},steps);
  const a=results[name]=await snap();console.log(name,a.mode,a.role,a.body,a.tab,a.alt);
  assert.equal(a.gl,0);assert.deepEqual(errors,[]);if(picture)await shot(name);return a;
 };
 const uiCheck=async(label)=>{
  const readings=await call(()=>{
   const root=document.querySelector('.nav-screen');
   const overflow=[...root.querySelectorAll('button,.nav-detail,.nav-stripe,.nav-section,.nav-note,.nav-row,.nav-body,.nav-results,nav,header,footer')].filter(k=>k.clientWidth&&k.scrollWidth>k.clientWidth+3).map(k=>[k.className,k.innerText.slice(0,40),k.scrollWidth-k.clientWidth]);
   if(/\b(null|undefined|NaN|Infinity)\b/.test(root.innerText))throw new Error('Value missing '+root.innerText.match(/.{0,18}(null|undefined|NaN|Infinity).{0,26}/g));
   const chart=q.horizon.panel.chart?.status();
   return {overflow,chart:chart?{stars:chart.stars,ready:chart.ready,zoom:chart.zoom}:null,outerWidth:root.scrollWidth,innerWidth:root.clientWidth};
  });
  console.log('layout',label,JSON.stringify(readings));results['layout-'+label]=readings;
 };

 const ticket=()=>call(()=>G.space.s.drive);
 const menu=async()=>{await key('Tab');await consoleReady();};
 const mark=async name=>{
  await uiCheck(name);results[name]=await ticket();
  console.log(name,results[name].fuel,results[name].passage?.index);await shot(name);
 };
 const ignite=async()=>{await act('jump');await wait(()=>G.space.s.mode==='fold');};
 const select=async id=>{await page.locator('[data-nav-search]').fill(id);await chart(id);};
 const testClip=()=>call(()=>q.horizon.panel.chart.status().course);
 await click('[data-open-horizon]');await ingame();
 await menu();await tab('stars');await select('OR-41');
 await wait(()=>q.horizon.panel.chart.status().ready);
 assert.deepEqual(await testClip(),['sol','OR-11','OR-22','OR-41']);
 await mark('01-corridors');
 await act('detour');assert.ok(await page.locator('[data-nav=jump]').isDisabled());
 await mark('02-refused');
 await act('openLanes');await act('driveSleep');
 assert.ok(!(await ticket()).hypersleep);
 const fare=await call(()=>G.space.price('OR-41').fuel);
 await ignite();await stage('03-crossing',126,false);await menu();
 const paid=await ticket();
 assert.equal(paid.fuel,800-fare);assert.ok(paid.passage);
 await mark('04-watch');
 await call(()=>q.horizon.save());
 await page.reload({waitUntil:'domcontentloaded'});await wait(()=>window.__SPEE_QA?.G.ready);await init();
 await click('[data-open-horizon]');await click('[data-continue-flight]');await ingame();
 assert.equal((await ticket()).spent,fare);
 const end=await stage('05-berthed',1200,false);assert.equal(end.sys,'OR-41');
 await menu();await act('driveRefuel');
 assert.equal((await ticket()).fuel,800);
 await tab('stars');await act('sol');
 await page.setViewportSize({width:390,height:844});await mark('06-mobile');
 await act('driveSleep');await act('planets');
 await page.setViewportSize({width:810,height:412});await mark('07-to-earth');
 await act('travel');await wait(()=>G.space.s.mode==='fold');await stage('08-route',130,false);
 await menu();await mark('09-stasis');await act('close');
 const final=await stage('10-return',1200,false);assert.equal(final.body,'earth');
 const r=await ticket();assert.equal(r.passage,null);assert.ok(r.watchDays>0&&r.sleepDays>0);
 console.log('RETURN',JSON.stringify(r));
 assert.deepEqual(errors,[]);
 for(const [name,state] of Object.entries(results))if(name.startsWith('layout-'))assert.deepEqual(state.overflow,[],name);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
