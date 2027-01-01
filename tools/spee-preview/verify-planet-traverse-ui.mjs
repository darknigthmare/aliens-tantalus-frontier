// Compiled game, local trial. Only movement time is accelerated in the
// simulator. The stellar jump, descent, surface bearings, passage on foot and launch use real inputs.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-planet-traverse-ui');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1190,height:732},hasTouch:true}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(220000);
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
    route:sim.site.nearby().route,oxygen:sim.site.state.survey.oxygen,
    hatch:sim.site.nearby().home};
  });
  assert.deepEqual(data.overflow,[]);results[name]=data;
  await shot(name);return data;
 };
 await click('[data-open-horizon]');await ingame();await steady();await panel();
 await tab('stars');await page.locator('[data-nav-search]').fill('OR-17');await act('find');
 assert.equal(await call(()=>q.horizon.panel.state.star),'OR-17');
 await act('jump');await live();
 const orbit=await stage('01-transfer',1500,false);assert.equal(orbit.body,'OR-17');
 await panel();await tab('surface');await click('[data-chart-id="ophir:OR-17"]');
 await act('descend');await live();const landing=await stage('02-landing',1100,false);assert.equal(landing.mode,'landed');
 await key('e');await wait(()=>G.space.site.state.role==='marine');await elapsed(.6);await panel();
 await act('routeMenu');await consoleReady();
 const desk=await evidence('03-itinerary');assert.equal(desk.route.choice.id,'home');
 await page.locator('[data-nav="routeNext"]').focus();await pad(0);await consoleReady();
 const selected=await evidence('04-south');assert.equal(selected.route.choice.id,'approach-OR-17');
 await page.locator('[data-nav="routeFollow"]').focus();await pad(0);await live();
 const move=back=>call(back=>{
  const sim=G.space,site=sim.site,p=site.field.player;
  const sight=(p,yaw,range,radius,height)=>{
 const dx=Math.sin(yaw),dz=Math.cos(yaw);
 let distance=range;
 for(const box of site.chart.site.boxes){
  const [x0,y0,z0]=box.min,[x1,y1,z1]=box.max;
  if(y1<p.y+.05||y0>p.y+height||x1+radius<p.x-range||z1+radius<p.z-range||x0-radius>p.x+range||z0-radius>p.z+range)continue;
  const ax=(x0-radius-p.x)/(dx||1e-10),bx=(x1+radius-p.x)/(dx||1e-10);
  const az=(z0-radius-p.z)/(dz||1e-10),bz=(z1+radius-p.z)/(dz||1e-10);
  const low=Math.max(Math.min(ax,bx),Math.min(az,bz)),high=Math.min(Math.max(ax,bx),Math.max(az,bz));
  if(low<distance&&low<=high&&high>=0)distance=Math.max(0,low);
 }
 return distance;
};
function course(p,bearing){
 const distance=4,clearance=.43,height=1.69;
 let best=bearing,score=-1000;
 for(const i of [0,.16,-.16,.33,-.33,.5,-.5,.74,-.74,1,-1,1.3,-1.3,1.58,-1.58,2,-2,2.4,-2.4,Math.PI]){
  const yaw=bearing+i,open=sight(p,yaw,distance,clearance,height);
  const good=open-(1-Math.cos(i))*distance*.34;
  if(good>score){best=yaw;score=good;}
  if(score>=distance)break;
 }
 return best;
}

  for(let i=0;i<1960;i++){
   const to=site.destination;
   if(back?site.motors.access()?.kind==='ship':site.state.traverse.shift>0)break;
   sim.step(.1,{forward:1,sprint:true,yaw:course(p,to.localYaw)});
  }
  for(let i=0;i<8;i++)sim.step(.05,{});
  q.horizon.display(.016,true);q.draw();
  return {route:site.destination,shift:site.state.traverse.shift,here:site.observer(),metres:site.state.traverse.metres,
   o2:site.state.survey.oxygen,action:site.nearby().action,armed:!p.unarmed};
 },back);
 const away=results.away=await move(false);
 console.log('away',away.shift,away.metres,away.o2,away.action);
 assert.ok(away.shift===1&&away.metres>750&&away.route.distance<7350&&away.armed);
 await wait(()=>document.querySelector('.space-cursor.bearing'));await shot('05-visor');
 await call(()=>q.horizon.save());await page.reload({waitUntil:'domcontentloaded'});
 await wait(()=>window.__SPEE_QA?.G.ready);await init();
 await click('[data-open-horizon]');await click('[data-continue-flight]');await ingame();
 await wait(()=>G.space.site?.state.role==='marine');
 await page.setViewportSize({width:390,height:844});await panel();await tap('routeMenu');
 const mobile=await evidence('06-mobile-return');
 assert.ok(Math.abs(mobile.route.target.distance-away.route.distance)<1);
 assert.equal(mobile.route.choice.id,'home');assert.ok(mobile.route.sectors>=2);
 await tap('routeFollow');await live();
 const home=results.home=await move(true);
 console.log('home',home.shift,home.metres,home.o2,home.action);
 assert.equal(home.action,'rescue');assert.equal(home.shift,2);
 assert.ok(home.o2===0&&home.metres>1350&&home.route.distance>40);await shot('07-low-air');
 await panel();await tap('rescue');
 assert.equal(await call(()=>G.space.site.state.confirm?.id),'rescue');
 await shot('08-confirm');await tap('rescue');await live();
 const lifted=await elapsed(40);assert.equal(lifted.role,'ship');
 assert.equal(await call(()=>G.space.site.state.recoveries),1);
 await page.setViewportSize({width:1190,height:732});
 await panel();await act('launch');await live();await elapsed(2.2);await stage('09-launch',0,false);

 assert.deepEqual(errors,[]);
}catch(e){
 const q=await page.evaluate(()=>({mode:window.G?.space?.s.mode,role:window.G?.space?.site?.state.role,
  cargo:window.G?.space?.site?.cargo?.state.phase,route:window.G?.space?.site?.nearby().route,
  controls:[...document.querySelectorAll('[data-nav]')].map(e=>[e.dataset.nav,e.disabled,e.title]),
  text:document.body.innerText.slice(0,740)}));
 console.error(q);await page.screenshot({path:resolve(output,'issue.png')});throw e;
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
