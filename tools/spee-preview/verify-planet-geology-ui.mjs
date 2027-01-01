// Compiled game, local trial. Only movement time is accelerated in the
// simulator. The stellar jump, descent, survey, excavation and launch use real inputs.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-planet-geology-ui');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1190,height:732},hasTouch:true}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(112000);
try{
 await page.addInitScript(()=>{
  const id='Surface gamepad',buttons=Array.from({length:17},()=>({pressed:false,value:0}));
  const pad={id,connected:true,mapping:'standard',buttons,axes:[0,0,0,0]};
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
  window.pressOnPad=async n=>{
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
   buttons[n].pressed=true;buttons[n].value=1;await frame();
   buttons[n].pressed=false;buttons[n].value=0;await frame();await frame();
   return document.activeElement?.dataset?.nav;
  };
 });
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:.08,adaptive:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const call=(fn,arg)=>page.evaluate(fn,arg),wait=fn=>page.waitForFunction(fn);
 const click=key=>page.locator(key).first().click(),key=a=>page.keyboard.press(a);
 const act=k=>click('[data-nav="'+k+'"]');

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
  assert.equal(a.gl,0);if(picture)await shot(name);return a;
 };


 const pad=n=>call(n=>pressOnPad(n),n);
 const live=()=>wait(()=>!G.panel&&!G.fadeBusy);
 const elapsed=async seconds=>call(n=>{
  for(let i=0;i<Math.round(n*10);i++)G.space.step(.1,{});
  q.horizon.display(.016,true);q.draw();return {role:G.space.site?.state.role,cargo:G.space.site?.cargo?.state.phase,team:G.space.site?.nearby().team};
 },seconds);
 const panel=async(keyName='Tab')=>{await key(keyName);await consoleReady();};

 const tap=id=>page.locator('[data-nav="'+id+'"]').first().tap();
 const tab=name=>click('[data-space-tab="'+name+'"]');
 const evidence=async name=>{
  const data=await call(()=>{
   const root=document.querySelector('.nav-screen');
   const overflow=[...root.querySelectorAll('button,.nav-section,.nav-note,.nav-row,.nav-body,.nav-cues,nav')]
    .filter(k=>k.clientWidth&&k.scrollWidth>k.clientWidth+4).map(k=>[k.className,k.innerText.slice(0,30),k.scrollWidth-k.clientWidth]);
   const sim=G.space;
   return {text:root.querySelector('.nav-section')?.innerText,width:innerWidth,overflow,
    survey:sim.site.nearby().geology,summary:sim.summary().geology,
    history:sim.log.book.log.filter(e=>e.geology).map(e=>e.geology)};
  });
  assert.deepEqual(data.overflow,[]);results[name]=data;
  await shot(name);return data;
 };
 const move=async(x,z,r=.32)=>call(([x,z,r])=>{
  const sim=G.space,site=sim.site,p=site.field.player,q0=site.facilities.sites[0];
  const target=x===null?site.nearby().home:{x,z};
  const distance=()=>Math.hypot(target.x-p.x,target.z-p.z);
  for(let i=0;i<320&&distance()>r;i++){
   const yaw=Math.atan2(target.x-p.x,target.z-p.z);
   const input={yaw,forward:Math.min(distance()/1.1,1),sprint:distance()>3};
   for(let j=0;j<3;j++)sim.step(.05,input);
  }
  if(distance()>r+.1)throw Error('Blocked at '+JSON.stringify([q0.marker.fr,p.x,p.z,target]));
  for(let i=0;i<9;i++)sim.step(.05);
  q.horizon.display(.016,true);q.draw();return site.nearby().action;
 },[x,z,r]);
 const use=async(x,z,r,action,time)=>{
  const present=await move(x,z,r);
  assert.equal(present,action);await key('e');
  await call(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
  await elapsed(time);console.log(action);
 };

 await click('[data-open-horizon]');await ingame();await steady();await panel();
 await tab('stars');await page.locator('[data-nav-search]').fill('OR-17');await act('find');
 assert.equal(await call(()=>q.horizon.panel.state.star),'OR-17');
 await act('jump');await live();
 const orbit=await stage('01-transfer',1500,false);assert.equal(orbit.body,'OR-17');
 await panel();await tab('surface');await click('[data-chart-id="ophir:OR-17"]');
 await act('descend');await live();const landing=await stage('02-landing',1100,false);assert.equal(landing.mode,'landed');
 await key('e');await wait(()=>G.space.site.state.role==='marine');await elapsed(.6);await panel();
 await act('geologyMenu');await consoleReady();
 const desk=await evidence('03-directions');assert.equal(desk.survey.target,'cave');
 await page.locator('[data-nav="geologyFollow"]').focus();await pad(0);await live();
 const path=await call(()=>{
  const site=G.space.site,c=site.geology.plan.rooms[0],r=site.scatter.objects.find(a=>a.id.endsWith('/s'));
  return {x:c.x,z:c.z,trace:c.traces[0],ore:r,spawn:site.field.player.x};
 });
 const {x,z,trace,ore}=path;
 await move(path.spawn,6.35);await move(x,6.35);await move(x,z-14.5);await move(x,z-.6);
 const underground=await call(()=>{
  const {sheltered,heightM}=G.space.observer();return {sheltered,heightM};
 });
 assert.equal(underground.sheltered,true);
 assert.ok(underground.heightM>1.5&&underground.heightM<1.7);await shot('04-gallery');
 await move(x,z+6.3);await use(trace.x,trace.z-1.98,.2,'geologyRead',1.8);
 await move(x,z+6.3);await move(x,z-.6);await move(x,z-15);await move(x,6.35);await move(ore.x,6.35);
 await page.setViewportSize({width:390,height:844});await panel();await tap('geologyMenu');
 await tap('geologyNext');await consoleReady();await tap('geologyNext');await consoleReady();
 const mobile=await evidence('05-mobile');assert.equal(mobile.survey.target,'drill');
 assert.equal(mobile.summary.surveys,1);
 assert.equal(mobile.text.match(/Gisement ·/g)?.length,1);
 await tap('geologyFollow');await live();
 await use(ore.x,ore.z-2.03,.076,'sample',1.58);
 await panel();await tap('geologyMenu');await consoleReady();await tap('geologyExtract');await live();await elapsed(3.47);
 await panel();await tap('geologyMenu');await consoleReady();
 const cut=await evidence('06-build');assert.equal(cut.summary.extractions,1);
 await tap('geologyBuild');await live();await elapsed(4.41);
 await page.setViewportSize({width:1190,height:732});await panel();await act('geologyMenu');await consoleReady();
 const built=await evidence('07-station');assert.equal(built.summary.structures,1);
 await act('geologySupply');await live();await elapsed(1.63);
 await use(null,null,1.21,'store',1.14);await use(null,null,1.21,'board',1.05);
 await panel();await tab('log');await shot('08-log');await tab('flight');await act('launch');await live();await elapsed(2.2);
 const done=await call(()=>{
  const sim=G.space;
  return {summary:sim.summary().geology,history:sim.log.book.log.filter(e=>e.geology),works:sim.history().length};
 });results.done=done;
 assert.deepEqual(done.summary,{surveys:1,extractions:1,structures:1});
 assert.equal(done.history.length,3);assert.equal(done.works,1);
 await stage('09-launch',0,false);

 assert.deepEqual(errors,[]);
}catch(e){
 const q=await page.evaluate(()=>({mode:window.G?.space?.s.mode,role:window.G?.space?.site?.state.role,
  cargo:window.G?.space?.site?.cargo?.state.phase,geology:window.G?.space?.site?.state.geology,
  controls:[...document.querySelectorAll('[data-nav]')].map(e=>[e.dataset.nav,e.disabled,e.title]),
  text:document.body.innerText.slice(0,740)}));
 console.error(q);await page.screenshot({path:resolve(output,'issue.png')});throw e;
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
