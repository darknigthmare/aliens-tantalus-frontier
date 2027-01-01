// Real duty entry, controls, held station work, walking, crew and bridge views.
// Use the preview's QA clock for deterministic motion between keyboard actions.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-interiors');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1180,height:736}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:92,animations:'disabled'});console.log(label);};
page.setDefaultTimeout(75000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(function pulse(t){
   if(window.holdDraw)raf(pulse);else f(t);
  });
 });
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 await page.locator('[data-open-pool]').click();await page.waitForSelector('[data-pool-tab]');
 await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('[data-pool-tab="ships"]').click();
 await page.locator('[data-motor="hull-vesta-6"]').click();
 await page.locator('[data-pool-tab="systems"]').click();await page.locator('[data-fit="module-001"]').click();
 await page.locator('[data-launch-patrol="hull-vesta-6"]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);
 await page.keyboard.press('KeyI');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.s.transfer||window.__SPEE_QA.G.patrol.ship.aboard());
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  window.shipStep=({seconds=0,c,action,arg,walk,aim,swap,lang})=>{
   if(swap){
    const duty=q.G.career.duty,old=q.G.view;if(!duty.finish(true).ok)throw Error('release');
    const r=duty.launch(swap);if(!r.ok)throw Error(swap+' '+r.reason);
    q.flight.enter(r.patrol);if(old.root.parent)throw Error('Old duty scene retained');
   }
   window.holdDraw=true;q.G.panel='photo';if(lang)q.opt.lang=lang;
   const p=q.G.patrol,s=p.s,ship=p.ship,plan=ship.plan;
   if(action){const r=p.command(action,arg);if(!r.ok)throw Error(action+' '+r.reason);}
   for(let j=0;j<Math.ceil(seconds*10);j++)p.step(.1);
   const target=()=>ship.read().local;
   const turn=(yaw,pitch=0)=>{
    let a=yaw-target().yaw;a=Math.atan2(Math.sin(a),Math.cos(a));const b=pitch-s.player.pitch;
    for(let i=0;i<2;i++)p.step(.02,{lookX:a*.5,lookY:b*.5});
   };
   const move=(x,z)=>{
    const from=target();if(Math.hypot(x-from.x,z-from.z)<.025)return;
    turn(Math.atan2(x-from.x,z-from.z));
    for(let i=0;i<130;i++){
     const a=target(),distance=Math.hypot(x-a.x,z-a.z);if(distance<.03)return;
     p.step(Math.min(.13,distance/2.92),{forward:1});
    }
    throw Error('Obstruction '+JSON.stringify([from,target(),x,z]));
   };
   for(const [x,z] of walk??[])move(x,z);
   if(aim)turn(...aim);
   if(c){
    const d=plan.decks[ship.state.deck],t=d.consoles.find(a=>a.op===c[0]&&(c[1]===undefined||a.target===c[1]));
    if(!t)throw Error(c[0]+' on '+d.letter);
    const x=t.x-t.side*1.36,z=t.z+(t.side?0:t.back?1.36:-1.36);
    if(c[2]!=='turn'){
     const a=target(),r=d.rooms.find(r=>r.id===t.roomId),mid=r.side?(r.z0+r.z1)*.5:z;
     move(0,a.z);move(0,mid);move(x,mid);move(x,z);
    }
    turn(t.side?t.side*Math.PI*.5:t.back?Math.PI:0,-.224);
    if(ship.target()?.id!==t.id)throw Error('Expected '+t.id+' got '+ship.target()?.id);
   }
   for(const e of p.drain())q.G.view.event(e);
   for(let i=0;i<14;i++)q.G.view.update(.032,{fov:74,shakeOn:false,viewPitch:0,viewYaw:0});
   q.flight.panel.update(true);q.draw();
   const v=q.G.view,r=ship.read(),visible=v.bridges.get('main').interior.decks.filter(d=>d.group.visible);
   const line=document.querySelector('.pd-job');
   return {id:s.id,role:p.role(),deck:r.deck.index,zone:r.zone?.key,local:r.local,target:r.target?.id,fault:r.failure?.key,
    work:r.work?.key,kit:s.main.kits,power:r.power?.live,active:r.active,transit:r.transit,progress:r.progress,
    radio:s.radio.at(-1)?.key,draws:q.renderer.info.render.calls,visible:visible.length,
    overflow:document.documentElement.scrollWidth>innerWidth||!line.hidden&&line.scrollWidth>line.clientWidth+1};
  };
 });
 const step=async(label,opts={})=>{
  const r=await page.evaluate(opts=>window.shipStep(opts),opts);results[label]=r;
  console.log(label,r.role,r.deck,r.zone,r.target,r.work,r.fault,r.radio,r.draws);assert(!r.overflow);
  assert.equal(r.visible,r.transit&&r.progress>.082&&r.progress<.915?0:1);
  if(!label.startsWith('_'))await shot(label);return r;
 };
 const key=async code=>{
  await page.evaluate(()=>{window.holdDraw=false;window.__SPEE_QA.G.panel=null;});
  await page.keyboard.press(code);
 };
 const a=await step('01-coursive',{seconds:4});assert.equal(a.role,'cabin');assert.equal(a.deck,0);assert(a.power);
 await key('KeyI');await page.waitForSelector('.pd-chart');
 await page.locator('[data-deck-tab="D"]').click();await page.waitForFunction(()=>document.querySelector('.pd-chart')?.getBoundingClientRect().width>0);await page.waitForFunction(()=>getComputedStyle(document.querySelector('.sheet')).opacity==='1');
 results.plan=await page.evaluate(()=>{const e=document.querySelector('.pd-chart');return {x:e.getBoundingClientRect().x,w:e.getBoundingClientRect().width,rows:e.querySelectorAll('section').length};});
 assert(results.plan.w>=650&&results.plan.rows>=7);await shot('02-plan');
 await page.keyboard.press('Escape');await page.waitForSelector('.pd-chart',{state:'hidden'});
 await step('03-passerelle',{aim:[0,-.09]});
 await step('04-op',{c:['diagnose']});
 await key('KeyE');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.ship.busy);
 await step('_confirm',{seconds:2});
 const drill=await step('05-avarie',{action:'use',seconds:2});assert.equal(drill.fault,'port');
 await step('06-echelle',{c:['ladder',1]});
 for(const level of [1,2,3]){
  await step('_descente-'+level,{action:'use',seconds:3.64});
  if(level<3)await step('_palier-'+level,{c:['ladder',level+1,'turn']});
 }
 await step('07-machines',{c:['port']});
 const repair=await step('08-reparation',{action:'use',seconds:2});assert.equal(repair.work,'port');
 const fixed=await step('_fixed',{seconds:3});assert.equal(fixed.fault,'hull');assert.equal(fixed.kit,2);
 await step('_seal',{c:['hull']});
 const hull=await step('_sealed',{action:'use',seconds:5});assert.equal(hull.fault,undefined);assert.equal(hull.kit,1);
 await step('_lift',{c:['lift',2]});
 const mid=await step('09-ascenseur',{action:'use',seconds:1});assert(mid.transit);
 await step('_C',{seconds:1.4});await step('_C2',{c:['lift',1,'turn']});
 await step('_B',{action:'use',seconds:2.5});await step('_B2',{c:['lift',0,'turn']});
 const here=await step('_A',{action:'use',seconds:2.5});
 await step('_bridge',{walk:[[here.local.x,here.local.z-.67],[0,here.local.z-.67],[0,a.local.z]],aim:[0,0]});
 await key('KeyT');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.s.transfer);
 const pilot=await step('10-barre',{seconds:4.7});assert.equal(pilot.role,'driver');
 await step('_survey',{swap:'hull-courlis',action:'cabin',seconds:5,lang:'en'});
 await page.setViewportSize({width:390,height:844});await step('11-portrait',{c:['scan']});
 await page.setViewportSize({width:844,height:390});await step('12-paysage',{action:'use',seconds:.6});
 await page.setViewportSize({width:1180,height:736});await step('_tug',{swap:'hull-nostromo',action:'cabin',seconds:5,lang:'fr'});
 await step('13-remorqueur',{aim:[0,0]});
 await step('_narc',{swap:'hull-narcissus',action:'cabin',seconds:5});await step('14-navette',{aim:[Math.PI,-.17]});
 await step('_arc',{swap:'hull-lv223',action:'cabin',seconds:5});await step('15-arc',{aim:[0,0]});
 assert.deepEqual(errors,[]);
 console.log('PASS');
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));await browser.close();
}
