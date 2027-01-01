import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
// Standard run covers charts, a landing and two interstellar destinations.
// Set TRIP to 'maps', 'surface' or 'sky' for a shorter check. Only the time
// between live browser interactions is advanced directly in the simulation.
const part=process.env.TRIP;
if(part&&!['maps','surface','sky'].includes(part))throw Error('Unknown TRIP');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-space');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:part&&part!=='maps'?{width:874,height:550}:{width:1260,height:752}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(220000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:.08,adaptive:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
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
 const panelShot=async(k,name)=>{await tab(k);await consoleReady();
  if(['stars','surface','system'].includes(k))await page.waitForFunction(()=>q.horizon.panel.chart?.status()?.ready!==false);
  await uiCheck(name);await shot(name);
 };
 await shot('00-title');
 await click('[data-open-horizon]');await ingame();await steady();await stage('01-berth');
 if(!part||part==='maps'){
 await key('Tab');await consoleReady();await uiCheck('02-console');await shot('02-console');
 await panelShot('surface','03-earth');
 await panelShot('system','04-system');await chart('jupiter');await shot('05-jupiter');
 await panelShot('stars','06-stars');await act('group-galaxies');await chart('M31/8000-8000-8000');await shot('07-m31');
 await act('randomDeep');await shot('08-cosmic');
 await panelShot('log','09-log');await panelShot('help','10-help');
 await page.setViewportSize({width:390,height:844});await panelShot('system','11-phone');
 await panelShot('surface','12-map-phone');await panelShot('flight','13-console-phone');
 await act('close');await stage('14-berth-phone');
 await page.setViewportSize({width:1000,height:604});
 }
 const live=()=>wait(()=>!G.panel&&!G.fadeBusy);
 const elapsed=async seconds=>call(seconds=>{
  for(let i=0;i<Math.round(10*seconds);i++)G.space.step(.1);
  q.horizon.display(.016,true);q.draw();
  return {role:G.space.site?.state.role,phase:G.space.site?.cargo?.state.phase,
   action:G.space.site?.nearby().action,arm:G.space.site?.field.arsenal.active};
 },seconds);
 const command=async(code,fn)=>{await key(code);await wait(fn);};
 const reload=async()=>{
  await key('Tab');await consoleReady();await act('quit');await wait(()=>G.mode==='title'&&!G.fadeBusy);
  const a=await call(()=>JSON.parse(localStorage.getItem('uscm.spee.free-flight.v1')).flight.state);
  await page.reload({waitUntil:'domcontentloaded'});
  await wait(()=>window.__SPEE_QA?.G.ready);await init();
  await click('[data-open-horizon]');await click('[data-continue-flight]');await ingame();
  const after=await snap();
  assert.equal(after.body,a.bodyId);assert.equal(after.sys,a.systemId);assert.equal(after.mode,a.mode);
  assert.ok(after.stamp>=a.stamp);assert.ok(after.fuel<=a.main.fuel);
  return after;
 };
 const runSurface=async()=>{
  await command('KeyB',()=>G.space.s.camera===1);
  await command('KeyO',()=>G.space.s.mode==='undock');
  await stage('15-bridge',50);
  await stage('16-stratosphere',135);
  await stage('17-troposphere',105);
  await stage('18-flare',46);
  const down=await stage('19-landed',500);assert.equal(down.role,'ship');
  await command('KeyK',()=>G.space.site.cargo.state.phase!=='secured');
  assert.equal((await elapsed(25)).phase,'deployed');
  await command('KeyE',()=>G.space.site.state.role==='marine');const equip=await elapsed(1);
  await stage('20-infantry');
  assert.ok(equip.arm);
  for(const [k,code] of ['Backspace','Control+KeyG'].entries()){
   await command(code,()=>G.space.site.field.availableWeapons.length===2);
   const loose=await elapsed(1.3);
   assert.equal(loose.action,'pickup');
   await stage('21-drop-'+k);
   if(!k)assert.equal((await reload()).role,'marine');
   assert.equal(await call(()=>G.space.site.field.availableWeapons.length),2);
   await command('KeyE',()=>G.space.site.field.availableWeapons.length===3);
   assert.equal((await elapsed(1.2)).arm,equip.arm);
  }
  await stage('22-recovered');
  await command('KeyE',()=>G.space.site.state.role==='ship');await elapsed(.8);
  await command('KeyK',()=>G.space.site.cargo.state.phase!=='deployed');
  assert.equal((await elapsed(24)).phase,'secured');
  await command('KeyR',()=>G.space.s.mode==='ascent');await stage('23-launch',25);
  await stage('24-rendezvous',270);
  const home=await stage('25-home',350);assert.equal(home.mode,'berth');assert.ok(home.fuel<down.fuel);
 };
 const runSky=async()=>{
  await key('Tab');await consoleReady();await tab('system');await act('currentSystem');await chart('moon');
  await act('travel');await live();
  await wait(()=>G.space.s.mode==='transfer');
  await stage('26-flight',75);assert.equal((await reload()).mode,'transfer');
  const moon=await stage('27-moon',800);assert.equal(moon.body,'moon');
  await key('KeyC');await consoleReady();await uiCheck('28-closer');await shot('28-closer');
  const select=async id=>{
   await page.locator('[data-nav-search]').fill(id);await act('find');
   const chosen=await call(()=>q.horizon.panel.state.star);
   assert.equal(chosen,id);
  };
  await select('C0DE-2A7B-104F');await act('planets');await uiCheck('29-exo');await shot('29-exo');
  await act('travel');await live();await wait(()=>G.space.s.mode==='fold');
  await stage('30-deep',44);
  assert.equal((await stage('31-sector',900)).sys,'C0DE-2A7B-104F');
  await key('KeyC');await consoleReady();await select('M31/8000-8000-8000');
  await act('jump');await live();
  const m31=await stage('32-andromeda',900);
  assert.equal(m31.sys,'M31/8000-8000-8000');
  await key('Tab');await consoleReady();await tab('log');
  await page.locator('[data-log-note]').fill('Passage M31');await act('note');await shot('33-note');
  await tab('flight');await act('returnHome');await live();
  const home=await stage('34-back',900);
  assert.equal(home.body,'earth');assert.equal(home.sys,'sol');
  assert.equal(await call(()=>G.space.s.jumps),3);
  assert.ok(await call(()=>G.space.log.book.log.some(r=>r.note==='Passage M31')));
  const a=await reload();assert.equal(a.journal,home.journal);
  await stage('35-resume');
 };
 if(!part||part==='surface')await runSurface();
 if(!part||part==='sky')await runSky();
 assert.deepEqual(errors,[]);
}catch(e){
 const q=await callState();
 console.error(q);await page.screenshot({path:resolve(output,'issue.png')});throw e;
 async function callState(){return page.evaluate(()=>({mode:window.G?.space?.s.mode,role:window.G?.space?.site?.state.role,
  cargo:window.G?.space?.site?.cargo?.state.phase,arm:window.G?.space?.site?.field.arsenal.active,
  text:document.body.innerText.slice(0,800)}));}
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
