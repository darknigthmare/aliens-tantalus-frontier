// V172 real cabinet, manifest, flight and boarding. QA teleports the
// camera to the controls. The reference player handles the six sectors.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-dispatch');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1170,height:710},deviceScaleFactor:.6}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,1600));}});
// Optional on software-only CI: keep the actual RAF input, AI and persistence
// loop, render each capture through the game's own WebGL draw function.
const onDemand=process.env.SPEE_CAPTURE_ONLY==='1';
const shot=async label=>{
 if(process.env.SPEE_SHOTS&&!process.env.SPEE_SHOTS.split(',').includes(label))return;
 if(onDemand)await page.evaluate(()=>{if(!window.__SPEE_QA.G.panel)window.captureScene();});
 await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(45000);

try{
 await page.addInitScript(()=>{
  const pad={mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
  window.padPress=(n,on)=>pad.buttons[n].pressed=on;
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0}));
 });
 await page.goto(new URL('game.html?qa&auto&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const frame=async()=>{const t=await page.evaluate(()=>window.__SPEE_QA.G.time);await page.waitForFunction(t=>window.__SPEE_QA.G.time>t+.068,t);};
 if(onDemand)await page.evaluate(()=>{
  const q=window.__SPEE_QA,r=q.renderer,render=r.render,skip=()=>{};
  r.render=skip;
  window.captureScene=()=>{r.render=render;try{q.draw();}finally{r.render=skip;}};
 });
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Merle',seed:2002,difficulty:0});
  while(c.nextTask())c.hubTask(c.nextTask());
  q.setCareer(c,'3');q.opt.third=false;q.enterHub('A');
  window.visit=(id,range=1.58)=>{
   const p=q.G.walker.player,v=q.G.walker.fixtures.find(v=>v.id===id);
   if(!v)throw Error('Missing fixture '+id);
   const x=v.x+Math.sin(v.yaw)*range,z=v.z+Math.cos(v.yaw)*range;
   Object.assign(q.look,{yaw:Math.atan2(v.x-x,v.z-z),pitch:Math.atan2(v.y-1.66,range)});
   Object.assign(p,{x,z,...q.look,vx:0,vz:0});
  };
  window.layout=selector=>{
   const n=document.querySelector(selector);
   const r=n.getBoundingClientRect();
   return {left:r.left,right:r.right,width:window.innerWidth,overflow:n.scrollWidth-n.clientWidth};
  };
 });
 await frame();await page.evaluate(()=>window.__SPEE_QA.opsScreen('dispatch'));
 await page.waitForFunction(()=>!document.pointerLockElement);
 const aim=async(id,range)=>{
  console.log('Aim',id);await page.evaluate(([id,d])=>window.visit(id,d),[id,range]);
  await page.waitForFunction(id=>window.__SPEE_QA.G.focus?.fx?.id===id,id,{timeout:10000});
 };
 const press=async condition=>{
  await page.keyboard.down('e');
  try{await page.waitForFunction(condition,null,{timeout:10000});}
  finally{await page.keyboard.up('e');}
  await frame();
 };
 const size=async selector=>{
  const l=await page.evaluate(s=>window.layout(s),selector);
  assert.ok(l.left>=-1&&l.right<=l.width+1&&l.overflow<=1,JSON.stringify(l));
  return l;
 };
 const call='dispatch:0:dynamic_event';
 const read='[data-dispatch-read="'+call+'"]';
 assert.equal(await page.locator('[data-dispatch-read]').count(),4);
 await shot('01-rapport');await page.locator(read).click();
 const brief='[data-dispatch="'+call+'"]';await page.waitForSelector(brief);
 results.desktop=await size(brief);await shot('02-ordre');
 assert.equal(await page.evaluate(()=>window.__SPEE_QA.G.career.state.active),null);
 await page.evaluate(()=>window.__SPEE_QA.hide());
 await aim('desk:kind');
 const drawer=()=>page.evaluate(()=>{const g=window.__SPEE_QA.G;return g.desk.view(g.career).kind;});
 results.drawers=[await drawer()];
 for(let i=0;i<16&&results.drawers.at(-1)!=='dispatch';i++){
  await page.keyboard.down('e');
  await page.waitForFunction(old=>{const g=window.__SPEE_QA.G;return g.desk.view(g.career).kind!==old;},results.drawers.at(-1),{timeout:10000});
  await page.keyboard.up('e');await frame();results.drawers.push(await drawer());
 }
 assert.equal(results.drawers.at(-1),'dispatch');
 await aim('order:3');await shot('03-casier');
 await press(()=>window.__SPEE_QA.G.career.state.active);
 assert.equal(await page.evaluate(()=>window.__SPEE_QA.G.career.state.active),call);
 await page.evaluate(()=>window.__SPEE_QA.enterHub('C'));await frame();
 assert.equal(await page.evaluate(()=>window.__SPEE_QA.G.goal?.[1]),'armory-m41a');
 await aim('stores');await press(()=>window.__SPEE_QA.G.walker.access.active);
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.access.active?.age>.4);
 const card=await page.evaluate(()=>window.__SPEE_QA.G.walker.access.active.pad.number);
 for(const ch of String(card))await page.keyboard.press(ch);
 await page.keyboard.press('Enter');
 await page.waitForFunction(()=>!window.__SPEE_QA.G.walker.access.active,null,{timeout:10000});
 if(!await page.locator('[data-dispatch-open]').count())await press(()=>document.querySelector('[data-dispatch-open]'));
 await page.locator('[data-dispatch-open]').click();await page.waitForSelector('[data-dispatch-kit]');
 results.manifest=await size('[data-dispatch-kit]');
 assert.equal(await page.locator('.ds-weapons .ds-record').count(),await page.evaluate(()=>window.__SPEE_QA.G.career.dispatch.review().live.weapons.length));
 await shot('04-dotation');
 await page.setViewportSize({width:390,height:844});results.mobile=await size('[data-dispatch-kit]');await shot('05-mobile');
 await page.setViewportSize({width:1170,height:710});
 await page.locator('[data-dispatch-confirm]').click();
 assert.ok(await page.evaluate(()=>window.__SPEE_QA.G.career.dispatch.review().prepared));
 await aim('launch');await shot('06-levier');
 await press(()=>window.__SPEE_QA.G.mode==='approach');
 results.approach=await page.evaluate(()=>window.__SPEE_QA.G.approach.sim.state.mode);
 await shot('07-vol');
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  for(let i=0;i<1800&&q.G.approach&&!q.G.approach.sim.state.done;i++)q.stepApproach(.05,{});
 });
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&window.__SPEE_QA.G.op?.dispatch);
 await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 results.guidance=await page.evaluate(()=>window.__SPEE_QA.G.view.root.getObjectByName('dispatch-guidance')?.count);
 assert.ok(results.guidance>105);await shot('08-terrain');
 const advance=async (stage,count=0)=>page.evaluate(([stage,count])=>{
  const {G:g}=window.__SPEE_QA,o=g.op;
  let i=0;
  while(o.status==='active'&&i++<3600&&(stage==='pressure'?o.stage!=='extract':stage==='S'?o.objectiveIndex<count:o.dispatch.eta>0||Math.hypot(o.player.x-o.site.exit.x,o.player.z-o.site.exit.z)>2.6)){
   g.auto(.05);
  }
  g.career.recordCheckpoint(o.checkpoint());
  if(stage==='ready')g.auto=null;
  return {status:o.status,s:o.objectiveIndex,phase:o.dispatch.phase,eta:o.dispatch.eta,tick:i};
 },[stage,count]);
 results.mid=await advance('S',3);await frame();await shot('09-milieu');
 assert.equal(results.mid.phase,'complex_exploration');
 results.pressure=await advance('pressure');await frame();await shot('10-pression');
 assert.equal(results.pressure.phase,'pressured_extraction');
 results.board=await advance('ready');await frame();
 await page.waitForFunction(()=>window.__SPEE_QA.G.op?.player.prompt==='ds_board',null,{timeout:10000});await page.evaluate(()=>{const q=window.__SPEE_QA;q.look.yaw=Math.PI;q.look.pitch=-.115;});
 await frame();await shot('11-quai');
 await page.keyboard.down('e');await page.waitForFunction(()=>window.__SPEE_QA.G.mode!=='field');await page.keyboard.up('e');
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='hub'&&window.__SPEE_QA.G.report&&!window.__SPEE_QA.G.fadeBusy);
 results.receipt=await page.evaluate(()=>window.__SPEE_QA.G.career.dispatch.reports[0]);
 assert.equal(results.receipt.how,'complete');assert.equal(results.receipt.sectors,6);await shot('12-retour');
 results.reloaded=await page.evaluate(()=>{
  const q=window.__SPEE_QA;const data=Object.entries(localStorage).find(([k])=>k.includes('career')&&k.includes('3'));
  if(!data)throw Error('Missing campaign save '+Object.keys(localStorage));
  q.setCareer(q.createCareer({},JSON.parse(data[1])),'3');q.opt.lang='en';q.enterHub('A');q.opsScreen('dispatch');
  return q.G.career.dispatch.reports[0];
 });
 assert.deepEqual(results.receipt,results.reloaded);
 await page.waitForSelector('.ds-log .ds-record');await shot('13-journal');
 assert.equal(await page.locator(read).count(),0);
 assert.deepEqual(errors,[]);
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));
 console.log('PASS',JSON.stringify(results));
}catch(e){
 console.error('Failure',await page.evaluate(()=>{
  const g=window.__SPEE_QA?.G;return {mode:g?.mode,deck:g?.deck,focus:g?.focus?.fx?.id,player:g?.walker?.player?.prompt,
   active:g?.career?.state.active,op:g?.op?.status,phase:g?.op?.dispatch,goal:g?.goal,hud:document.body.innerText.slice(-490)};
 }).catch(String),JSON.stringify(results));
 console.error(String(e).slice(0,460));await shot('failure').catch(()=>{});throw e;
}finally{await browser.close();}
