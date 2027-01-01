// Compiled game, local trial. Only movement time is accelerated in the
// simulator. Selection, transfer, confirmation and launch use real inputs.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-planet-operations-ui');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1190,height:732},hasTouch:true}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(62000);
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
    task:sim.site.state.post?.active?.task,summary:sim.summary().operations,
    history:sim.log.book.log.filter(e=>e.post).map(e=>e.post)};
  });
  assert.deepEqual(data.overflow,[]);results[name]=data;
  await shot(name);return data;
 };
 const move=async(x,z,r=.32)=>call(([x,z,r])=>{
  const sim=G.space,site=sim.site,p=site.field.player,q0=site.facilities.sites[0];
  const target=x===null?site.nearby().home:{x:q0.x+x,z:q0.z+z};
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
 await tab('surface');await page.locator('.nav-lookup button').filter({hasText:'Mexico'}).first().click();
 await act('descend');await live();
 const a=await stage('01-landing',1100,false);
 assert.equal(a.mode,'landed');assert.equal(a.body,'earth');
 await key('e');await wait(()=>G.space.site.state.role==='marine');await elapsed(.6);
 await use(-2.95,-4.35,1.42,'sitePower',1.96);
 await use(0,-5.27,.25,'siteHatch',1.15);
 await use(0,.7,.25,'siteLog',1.78);await panel();
 await evidence('02-terminal');
 assert.equal(await page.locator('[data-nav="postDefend"]').count(),0);
 await act('postSeal');await consoleReady();
 const brief=await evidence('03-brief');assert.equal(brief.task,undefined);
 assert.ok(brief.text.includes('Risque 2/3')&&brief.text.includes('105 s'));
 await page.locator('[data-nav="postBack"]').focus();await pad(0);await consoleReady();
 await page.locator('[data-nav="postSeal"]').focus();await pad(0);await consoleReady();
 await page.locator('[data-nav="postStart"]').focus();await pad(0);await live();
 assert.equal(await call(()=>G.space.site.state.post.active.task),'seal');
 await move(0,-5.7);await use(2,-6.8,.24,'postIsolate',2.03);
 await move(0,-5.6);await use(0,-2.61,.24,'siteHatch',1.14);
 await use(0,.71,.22,'postClose',2.79);
 await page.setViewportSize({width:390,height:844});await panel();
 const sealed=await evidence('04-complete');
 assert.equal(sealed.summary.success,1);assert.equal(sealed.history.length,2);
 await tap('postRecover');await consoleReady();await evidence('05-mobile');
 await tap('postStart');await live();await elapsed(.35);
 await panel();await tap('postAbort');await consoleReady();
 const abort=await evidence('06-confirm');assert.equal(abort.task,'recover');
 await tap('postWithdraw');await live();await elapsed(.45);
 await page.setViewportSize({width:1190,height:732});
 await use(0,-2.61,.23,'siteHatch',1.12);await move(0,-6.1);
 await use(null,null,1.3,'board',1.08);await panel();await tab('log');
 await shot('07-log');await tab('flight');await act('launch');await live();await elapsed(2);
 const done=await call(()=>{
  const sim=G.space;
  return {summary:sim.summary().operations,log:sim.log.book.log.filter(q=>q.post).map(e=>e.post),book:sim.log.postHistory(sim.s)};
 });results.status=done;
 assert.deepEqual(done.summary,{success:1,failed:0,withdrawn:1});
 assert.equal(done.book.length,2);assert.equal(done.log.length,4);assert.ok(done.log.every(e=>e.id==='earth:city:1'));
 await stage('08-launch',0,false);

 assert.deepEqual(errors,[]);
}catch(e){
 const q=await page.evaluate(()=>({mode:window.G?.space?.s.mode,role:window.G?.space?.site?.state.role,
  cargo:window.G?.space?.site?.cargo?.state.phase,operation:window.G?.space?.site?.state.post,
  controls:[...document.querySelectorAll('[data-nav]')].map(e=>[e.dataset.nav,e.disabled,e.title]),
  text:document.body.innerText.slice(0,740)}));
 console.error(q);await page.screenshot({path:resolve(output,'issue.png')});throw e;
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
