// A new isolated local career in each context. Use the actual VESTA consoles,
// crew record, controls, field save and clock of the game build.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-doctrine');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],results={};
const run=async mobile=>{
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1040,height:670},hasTouch:mobile});
 page.setDefaultTimeout(155000);
 page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,320));});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.addInitScript(()=>{
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,shake:false,music:0,adaptive:false}));
  const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
  window.pad=pad;Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
 });
 const shot=async label=>{
  await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);
  await page.screenshot({path:resolve(output,label+'.jpg'),quality:92,timeout:155000,animations:'disabled'});
 };
 await page.goto(new URL('game.html?qa&lang='+(mobile?'en':'fr'),process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 if(process.env.SPEE_SOFTWARE)await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.46);
 });
 const tap=key=>mobile?page.locator(key).first().tap():page.locator(key).first().click();
 const prefix=mobile?'touch-':'desktop-';
 const snap=async id=>{
  const bounds=await page.evaluate(()=>{
   const data={};
   for(const k of ['.sheet .body','.ft-groups','.ft-ability','.sp-panel','.ft-hud']){
    const b=document.querySelector(k);
    if(b)data[k]=b.scrollWidth-b.clientWidth;
   }
   return data;
  });
  await shot(prefix+id);
  results[prefix+id]={bounds};
  console.log(prefix+id,bounds);
  for(const [k,v] of Object.entries(bounds))assert.ok(v<=3,k+' overflow');
 };
 const key=async n=>{
  await page.evaluate(n=>{window.pad.buttons[n].pressed=true;},n);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.evaluate(n=>{window.pad.buttons[n].pressed=false;},n);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 };
 const action=name=>tap('[data-program="'+name+'"]');
 const padOrder=()=>mobile?tap('[data-control=KeyX]'):key(12);
 await page.evaluate(mobile=>{
  const q=window.__SPEE_QA;
  const c=q.createCareer({name:'Thorne',seed:219});
  for(const s of ['briefing_koury','armory_prep','ftl_hypersleep_jump'])c.hubTask(s);
  c.setSquad(['lindholm','mensah','marceau']);
  q.opt.lang=mobile?'en':'fr';q.setCareer(c,'3');
  window.terminal=(deck,id)=>{
   const {G,look}=q;
   q.enterHub(deck);
   const p=G.walker.player,f=G.walker.fixtures.find(u=>u.id===id);
   p.x=f.x;p.z=f.z+1.55;p.y=0;
   p.yaw=look.yaw=Math.PI;p.pitch=look.pitch=Math.atan2(f.y-1.66,1.55);
  };
  if(mobile){q.enterHub('B');q.recordScreen('crewOf');}
  else window.terminal('C','squad-program');
 },mobile);
 if(mobile)await action('desk');
 else{
  await page.waitForFunction(()=>window.__SPEE_QA.G.walker?.focus()?.fx?.id==='squad-program');
  await snap('01-board');
  await page.keyboard.press('e');
 }
 await page.waitForSelector('[data-program="equip"]');
 await action(mobile?'select-recon':'select-phalanx');
 await action('equip');
 if(!mobile)await action('shield-phalanx');
 await snap('02-programme');
 await action('edit');
 await action('place');
 await snap('03-grid');
 await action('people');
 await action('qualify-lindholm-sergeant');
 await action('jobs');
 await snap('04-jobs');
 const installed=await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.G.career;
  const key=Object.keys(localStorage).find(k=>k.includes('career'));
  const r=q.createCareer({},JSON.parse(localStorage.getItem(key)));
  if(JSON.stringify(r.program.state)!==JSON.stringify(c.program.state))throw Error('Missing programme save');
  const bill=c.state.wallet.req;r.advance(1);
  q.setCareer(r,'3');
  return {shield:r.program.state.shield,trade:r.program.role('lindholm'),bill,after:r.state.wallet.req};
 });
 assert.equal(installed.shield,!mobile);
 assert.equal(installed.trade,'sergeant');assert.equal(installed.bill,installed.after);
 await page.evaluate(mobile=>{
  const q=window.__SPEE_QA,c=q.G.career;
  if(!mobile)c.arsenal.equipWeapon('m4a3_service_pistol');
  if(!c.accept('ch02-silent-colony').ok)throw Error('Order unavailable');
  q.startField();const o=q.G.op;
  for(let i=0;i<20;i++)o.step(.04,{});
 },mobile);
 await page.waitForSelector('.ft-hud');
 await padOrder();
 await page.waitForSelector('[data-skill=kit]');
 await snap('05-orders');
 assert.ok(await page.locator('[data-skill=kit]').isEnabled(),await page.locator('[data-skill=kit]').innerText());
 if(mobile)await tap('[data-skill=kit]');
 else{
  await page.locator('[data-skill=kit]').focus();
  await key(0);
 }
 await page.waitForFunction(()=>!window.__SPEE_QA.G.panel&&window.__SPEE_QA.G.op.fireteam.skills.active);
 const state=await page.evaluate(mobile=>{
  const q=window.__SPEE_QA,g=q.G,o=g.op,p=o.player;
  g.panel='photo';
  for(let i=0;i<5;i++){
   o.step(.04,{aim:!mobile,yaw:p.yaw,pitch:p.pitch});
   g.view.update(.04,{third:false,time:o.time,shakeOn:false,marker:g.mark});
  }
  q.hudNow();q.draw();
  const r=q.camera.getObjectByName('marine-cover');
  return {shield:r?.visible===true,aim:p.aiming,tracker:p.tracker,cell:mobile?o.arsenal.trackerCharge:o.arsenal.torchCharge};
 },mobile);
 results[prefix+'kit']=state;
 await snap('06-live');assert.equal(state.shield,!mobile);assert.ok(state.cell<96);
 if(!mobile){
  await page.evaluate(()=>{
   const q=window.__SPEE_QA,g=q.G;
   for(let i=0;i<8;i++)g.view.update(.04,{third:true,time:g.op.time,shakeOn:false,marker:g.mark});
   q.draw();
  });
  await snap('07-third');
 }
 await page.evaluate(()=>window.__SPEE_QA.hide());
 await padOrder();
 await page.waitForSelector('[data-skill=lindholm]');
 await tap('[data-skill=lindholm]');
 await page.waitForFunction(()=>!window.__SPEE_QA.G.panel);
 const receipt=await page.evaluate(mobile=>{
  const q=window.__SPEE_QA,c=q.G.career,o=q.G.op;
  // A fixed arm lesion on one actor makes the same recovery order
  // available for the keypad test regardless of the weather roll.
  if(!mobile)o.mates.find(m=>m.id==='mensah').wounds.rightArm=62;
  const cp=o.checkpoint();
  c.recordCheckpoint(cp);
  const loaded=q.createCareer({},JSON.parse(JSON.stringify(c.save())));
  q.setCareer(loaded,'3');q.startField();
  const live=q.G.op.fireteam.skills.state;
  const same=JSON.stringify(q.G.op.checkpoint().fireteam.skills)===JSON.stringify(cp.fireteam.skills);
  loaded.abandon(q.G.op.checkpoint());
  return {same,points:live.points,used:live.kit.uses,trade:live.trades[0].uses,active:loaded.state.active,
   m314:loaded.arsenal.trackerCharge,torch:loaded.arsenal.torchCharge};
 },mobile);
 assert.ok(receipt.same);assert.equal(receipt.used,1);assert.equal(receipt.points,2);
 assert.equal(receipt.trade,1);assert.equal(receipt.active,null);
 assert.ok((mobile?receipt.m314:receipt.torch)<96);
 results[prefix+'return']=receipt;
 if(!mobile){
  await page.evaluate(()=>window.terminal('B','squad-recovery'));
  await page.waitForFunction(()=>window.__SPEE_QA.G.walker?.focus()?.fx?.id==='squad-recovery');
  await snap('08-scanner');await page.keyboard.press('e');
  await page.waitForFunction(()=>window.__SPEE_QA.G.walker?.access?.active?.id==='post/squad-recovery');
  const card=await page.evaluate(()=>{
   const w=window.__SPEE_QA.G.walker;
   for(let i=0;i<10;i++)w.step(.05,{});
   return w.access.active.pad.number;
  });
  for(const digit of String(card))await page.keyboard.press(digit);
  await page.keyboard.press('Enter');
  await page.evaluate(()=>{
   const w=window.__SPEE_QA.G.walker;
   if(w.access.active?.mode==='accepted')for(let i=0;i<10;i++)w.step(.05,{});
  });
  await page.waitForSelector('[data-program="care"][aria-pressed=true]');
  await snap('09-recovery');
  await action('care-mensah');
  const rehab=await page.evaluate(()=>{
   const q=window.__SPEE_QA,c=q.G.career,key=Object.keys(localStorage).find(k=>k.includes('career'));
   const r=q.createCareer({},JSON.parse(localStorage.getItem(key)));
   const paid=r.state.wallet.req;
   if(!r.program.inCare('mensah')||r.state.squad.includes('mensah'))throw Error('Missing recovery order');
   r.advance(.5);
   return {id:'mensah',prior:c.mate('mensah').wounds.rightArm,after:r.mate('mensah').wounds.rightArm,
    closed:!r.program.inCare('mensah'),paidOnce:r.state.wallet.req===paid};
  });
  assert.deepEqual(rehab,{id:'mensah',prior:62,after:30,closed:true,paidOnce:true});
  results[prefix+'rehab']=rehab;
 }
 await page.close();
};
try{
 if(!process.env.SPEE_MOBILE)await run(false);
 if(!process.env.SPEE_DESKTOP)await run(true);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
