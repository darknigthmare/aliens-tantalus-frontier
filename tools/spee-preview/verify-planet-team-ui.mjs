// Compiled game, local trial. Only movement time is accelerated in the
// simulator. Landing, orders, ramp, launch and recall use real inputs.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-planet-team-ui');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1190,height:732},hasTouch:true}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(190000);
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
 const teamState=async name=>{
  const a=await call(()=>{
   const root=document.querySelector('.nav-screen');
   const overflow=[...root.querySelectorAll('button,.nav-section,.nav-note,.nav-row,.nav-body,.nav-cues,nav')]
    .filter(k=>k.clientWidth&&k.scrollWidth>k.clientWidth+4).map(k=>[k.className,k.innerText.slice(0,30),k.scrollWidth-k.clientWidth]);
   const team=G.space.site.nearby().team;
   return {id:team.selected,open:team.open,visible:document.querySelector('[data-nav="crewNext"]')?.textContent,
    roster:document.querySelector('.nav-cues')?.innerText,overflow,width:innerWidth};
  });
  assert.deepEqual(a.overflow,[]);results[name]=a;console.log(name,a.id,a.width);await shot(name);return a;
 };
 const tap=id=>page.locator('[data-nav="'+id+'"]').first().tap();
 await click('[data-open-horizon]');await ingame();await steady();
 await panel();await act('approach');await live();
 const a=await stage('01-landing',1100,false);
 assert.equal(a.mode,'landed');assert.equal(a.role,'ship');assert.equal(a.crew.length,4);
 await key('e');await wait(()=>G.space.site.state.role==='marine');await elapsed(.6);
 await panel('x');const menu=await teamState('02-squad');
 assert.ok(menu.open&&menu.roster.includes('Marceau')&&menu.roster.includes('Lindholm'));
 await pad(1);await live();await pad(12);await consoleReady();
 await page.locator('[data-nav="crewMenu"]').focus();
 const target=await pad(15);assert.equal(target,'crewNext');results.padControl=target;
 await pad(0);await consoleReady();
 const selected=await teamState('03-lead');assert.equal(selected.id,'lindholm');
 await act('crewFollow');await live();
 const solo=await elapsed(12);assert.equal(solo.team.aboard,3);
 await pad(2);await wait(()=>G.space.site.state.role==='ship');await panel();
 await act('crewMenu');await consoleReady();await act('launch');
 const why=await page.locator('[data-nav-status]').first().innerText();
 console.log('refusal',why);assert.match(why,/escouade/i);
 await act('crewRecall');await live();assert.equal((await elapsed(15)).team.aboard,4);
 await key('k');await wait(()=>G.space.site.cargo.state.phase!=='secured');
 assert.equal((await elapsed(21)).cargo,'deployed');
 await page.setViewportSize({width:390,height:844});await panel();await tap('crewMenu');
 for(let i=0;i<4;i++){await tap('crewNext');await consoleReady();}
 const mobile=await teamState('04-mobile');assert.equal(mobile.id,null);
 await tap('crewSweep');await live();const out=await elapsed(18);assert.equal(out.team.aboard,0);
 await panel();await tap('crewAPC');await live();
 const seated=await elapsed(22);assert.equal(seated.team.aboard,4);
 assert.ok(seated.team.members.every(m=>m.unit==='apc'));
 await panel();await teamState('05-seated');await tap('crewMenu');await consoleReady();
 await tap('load');await live();assert.equal((await elapsed(23)).cargo,'secured');
 await panel();await tap('launch');await live();await elapsed(2);
 const done=await call(()=>G.space.s.crew.map(m=>m.mount));results.seats=done;
 assert.equal(new Set(done.map(a=>a.index)).size,4);assert.ok(done.every(a=>a.unit==='apc'));
 await stage('06-launch',0,false);

 assert.deepEqual(errors,[]);
}catch(e){
 const q=await page.evaluate(()=>({mode:window.G?.space?.s.mode,role:window.G?.space?.site?.state.role,
  cargo:window.G?.space?.site?.cargo?.state.phase,team:window.G?.space?.site?.state.team,
  controls:[...document.querySelectorAll('[data-nav]')].map(e=>[e.dataset.nav,e.disabled,e.title]),
  text:document.body.innerText.slice(0,740)}));
 console.error(q);await page.screenshot({path:resolve(output,'issue.png')});throw e;
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
