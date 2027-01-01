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

 const board=async()=>{await key('Tab');await consoleReady();await tab('surface');await wait(()=>q.horizon.panel.chart?.status().ready);};
 const state=()=>call(()=>({route:G.space.site.destination,marks:G.space.site.landmarks(),
  original:G.space.s.target,here:G.space.site.observer(),hud:document.querySelector('.space-cursor')?.textContent,
  chart:q.horizon.panel.chart?.status()}));
 const read=async n=>{
  results[n]=await state();console.log(n,JSON.stringify(results[n]).slice(0,320));
  if(results[n].chart)await uiCheck(n);
  assert.deepEqual(errors,[]);await shot(n);return results[n];
 };
 await click('[data-open-horizon]');await ingame();
 await key('KeyO');await wait(()=>G.space.s.plan);
 await stage('01-descent',700,false);
 await key('KeyE');await wait(()=>G.view.frame.role==='marine');
 await board();const initial=await read('02-hatch');
 assert.ok(initial.marks.find(q=>q.kind==='ship'));assert.ok(initial.chart.zoom>100);
 assert.ok(await page.locator('[data-angle=heading]').isDisabled());
 const p=initial.here;
 const lat=(p.lat+(p.lat>0?-1:1)*.000026)*180/Math.PI;
 await page.locator('[data-angle=lat]').fill(lat.toFixed(7));await act('angles');await act('groundFit');
 await read('03-bearing');
 await act('waypoint');await wait(()=>!G.panel&&G.space.site.destination&&document.querySelector('.space-cursor.bearing'));
 const active=await read('04-visor');assert.ok(active.route.distance>140&&active.route.distance<185);
 assert.deepEqual(active.original,initial.original);assert.match(active.hud,/m\s/);
 await call(()=>q.horizon.save());await page.reload({waitUntil:'domcontentloaded'});
 await wait(()=>window.__SPEE_QA?.G.ready);await init();
 await click('[data-open-horizon]');await click('[data-continue-flight]');await ingame();
 await wait(()=>G.view.frame.role==='marine');await board();
 const saved=await read('05-reloaded');
 assert.ok(Math.abs(saved.route.distance-active.route.distance)<1);
 assert.ok(saved.marks.some(i=>i.kind==='route'));
 await page.setViewportSize({width:390,height:844});await read('06-portrait');
 await act('cancelWaypoint');await wait(()=>!G.panel&&!G.space.site.destination);
 await page.setViewportSize({width:910,height:484});await board();await chart('ground/ship/home');
 const end=await read('07-hatch-selected');assert.ok(!end.route);
 await tab('log');
 await page.locator('[data-log-note]').fill('Repère du groupe');
 await act('note');await page.locator('[data-nav=logEntry]').filter({hasText:'Repère du groupe'}).click();
 await wait(()=>q.horizon.panel?.tab==='surface'&&q.horizon.panel.chart?.status().ready);
 assert.equal(await page.locator('.nav-detail h3').textContent(),'Repère du groupe');
 const logged=await read('08-journal');assert.deepEqual(logged.original,initial.original);assert.ok(!logged.route);
 await act('close');
 assert.ok(await call(()=>G.space.command('navigate',{lat:91,lon:0}).reason==='coordinates'));
 assert.deepEqual(errors,[]);
 for(const [name,state] of Object.entries(results))if(name.startsWith('layout-'))assert.deepEqual(state.overflow,[],name);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
