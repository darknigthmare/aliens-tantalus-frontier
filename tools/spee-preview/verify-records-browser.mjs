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
page.setDefaultTimeout(92000);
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

 const resume=async which=>{
  await page.reload({waitUntil:'domcontentloaded'});
  await wait(()=>window.__SPEE_QA?.G.ready);await init();
  await click('[data-open-horizon]');await click('[data-continue-'+which+']');await ingame();
 };
 const current=async()=>{
  if(!await call(()=>q.horizon.panel.active))await key('Escape');
  await consoleReady();
  if(await call(()=>q.horizon.panel.tab!=='records'))await tab('records');
  await wait(()=>document.querySelector('[data-nav="record-step"]'));
  return page.locator('[data-nav="record-step"]').getAttribute('data-step');
 };
 const advance=async (id,number)=>{
  assert.equal(await current(),id);
  await act('record-step');
  if(id==='ready'){
   await wait(()=>G.mode==='field'&&!G.fadeBusy&&G.op);
   return;
  }
  await wait(()=>!G.panel);
  await call(()=>{
   const sim=G.space;
   for(let i=0;i<3200;i++){
    const a=sim.traffic.status();
    if(!sim.s.plan&&a?.primary!=='wait'&&!a?.visitor?.guide)break;
    sim.step(.1);
   }
   q.horizon.display(.016,true);q.draw();
  });
  const a=await snap();results[id]=a;console.log(id,a.mode,a.body,a.role);
  if(number)await shot(number+'-'+id);
 };
 const recordData=()=>call(()=>JSON.parse(localStorage.getItem('uscm.spee.flight-records.v1')));
 const freeData=()=>call(()=>localStorage.getItem('uscm.spee.free-flight.v1'));
 await click('[data-open-horizon]');await ingame();
 await call(()=>q.horizon.submit('note','Cumulus 69'));
 await key('Escape');await consoleReady();await tab('records');await chart('homage-sevastopol');
 await shot('01-choice');await uiCheck('choice');
 await page.setViewportSize({width:390,height:844});await uiCheck('vertical');await shot('02-portrait');
 await page.setViewportSize({width:844,height:390});await uiCheck('cockpit');
 await page.setViewportSize({width:1056,height:624});await act('record-new');
 await wait(()=>G.space?.record?.id==='homage-sevastopol'&&!G.fadeBusy);
 const preserved=await freeData();assert.ok(preserved.includes('Cumulus 69'));
 await advance('jump','03');
 await advance('rendezvous','04');
 await advance('scan');await advance('attach','05');await advance('enter','06');
 await advance('guide','07');await advance('registry');
 assert.equal(await current(),'ready');await uiCheck('dock');await shot('08-terminal');
 await advance('ready');assert.equal(await call(()=>G.op.mission.id),'homage-sevastopol');
 await shot('09-field');
 const run=await call(()=>[G.slot,G.career.state.active,G.recording?.id,G.op.armed,G.op.availableWeapons]);
 console.log('op',JSON.stringify(run));assert.equal(run[0],null);assert.equal(run[2],'homage-sevastopol');
 assert.deepEqual(run[4],['weapon-030-maintenance-jack','weapon-029-cutting-torch','weapon-021-357-magnum-revolver',
  'weapon-033-stun-baton','weapon-196-sevastopol-flamethrower']);
 assert.equal(await call(()=>G.op.mates.length),0);
 await key('Escape');await click('[data-record-leave]');await ingame();
 assert.equal((await recordData()).field.missionId,'homage-sevastopol');
 await resume('record');assert.equal(await current(),'ready');
 await advance('ready');await shot('10-resumed');
 await key('Escape');await click('[data-record-leave]');await ingame();
 assert.equal(await freeData(),preserved);
 await current();await chart('homage-fiorina');await act('record-new');await click('[data-record-replace]');
 await wait(()=>G.space?.record?.id==='homage-fiorina'&&!G.fadeBusy);
 await advance('jump');
 await advance('approach','11');
 await advance('leave','12');
 assert.equal(await call(()=>G.space.site.field.armed),false);
 await call(()=>{
  const sim=G.space,{x,z}=sim.site.facilities.sites[0],p=sim.site.field.player;
  const walk=(dx,dz)=>{
   let i=0;
   for(;i<650;i++){
    const d=Math.hypot(x+dx-p.x,z+dz-p.z);if(d<.19)break;
    sim.step(.05,{yaw:Math.atan2(x+dx-p.x,z+dz-p.z),forward:Math.min(1,d*1.6)});
   }
   for(let j=0;j<5;j++)sim.step(.05);
   if(i===650)throw Error('Station walk');
  };
  window.arcWalk=walk;walk(-3,-8);walk(-2.95,-5.7);q.horizon.display(.016,true);q.draw();
 });
 await shot('13-left');await advance('sitePower');
 await call(()=>{for(let j=0;j<21;j++)G.space.step(.1);arcWalk(.55,-5.7);});
 await advance('siteHatch');
 await call(()=>{for(let j=0;j<21;j++)G.space.step(.1);arcWalk(0,-5.5);arcWalk(0,1.3);});
 await advance('siteLog');
 await call(()=>{for(let j=0;j<20;j++)G.space.step(.1);q.horizon.display(.016,true);q.draw();});
 await shot('14-register');await advance('ready');
 assert.deepEqual(await call(()=>[G.op.mission.id,G.op.armed,G.slot]),['homage-fiorina',false,null]);
 await shot('15-foundry');
 assert.equal(await freeData(),preserved);
 await resume('flight');
 const restored=await snap();assert.equal(restored.body,'earth');
 assert.equal(await call(()=>G.space.record),null);assert.ok((await freeData()).includes('Cumulus 69'));
 await shot('16-free');
  assert.deepEqual(errors,[]);
 for(const [name,state] of Object.entries(results))if(name.startsWith('layout-'))assert.deepEqual(state.overflow,[],name);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
