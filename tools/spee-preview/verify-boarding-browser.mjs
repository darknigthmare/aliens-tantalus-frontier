// The first boarding and seat exchanges use actual keys, not a QA seat warp.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-boarding');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1180,height:736}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:92,animations:'disabled'});console.log(label);};
page.setDefaultTimeout(150000);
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

 await page.locator('[data-launch-patrol]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);
 await page.waitForSelector('[data-patrol-action="walkIn"]');await shot('00-hangar');
 await page.keyboard.press('KeyI');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.s.transfer||window.__SPEE_QA.G.patrol.role()==='cabin');
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  window.visit=({seconds=0,action,arg,walk,aim,swap,lang,reason})=>{
   if(swap){
    const duty=q.G.career.duty,old=q.G.view;if(!duty.finish(true).ok)throw Error('release');
    const r=duty.launch(swap);if(!r.ok)throw Error(swap+' '+r.reason);
    q.flight.enter(r.patrol);if(old.root.parent)throw Error('Old duty scene retained');
   }
   window.holdDraw=true;q.G.panel='photo';if(lang)q.opt.lang=lang;
   const p=q.G.patrol,s=p.s,b=p.boarding,t=()=>s.player.local;
   if(action){const r=p.command(action,arg);if(reason?r.reason!==reason:!r.ok)throw Error(action+' '+r.reason);}
   for(let j=0;j<Math.ceil(seconds*10);j++)p.step(.1);
   const turn=(yaw,pitch=0)=>{
    let a=yaw-t().yaw;a=Math.atan2(Math.sin(a),Math.cos(a));const b=pitch-s.player.pitch;
    for(let i=0;i<2;i++)p.step(.02,{lookX:a*.5,lookY:b*.5});
   };
   const move=(x,z)=>{
    const from={...t()};if(Math.hypot(x-from.x,z-from.z)<.025)return;
    turn(Math.atan2(x-from.x,z-from.z));
    for(let i=0;i<130;i++){
     const a=t(),distance=Math.hypot(x-a.x,z-a.z);if(distance<.03)return;
     p.step(Math.min(.13,distance/1.52),{forward:1});
    }
    throw Error('Obstruction '+JSON.stringify([from,t(),x,z]));
   };
   for(const [x,z] of walk??[])move(x,z);
   if(aim)turn(...aim);
   for(const e of p.drain())q.G.view.event(e);
   for(let i=0;i<5;i++)q.G.view.update(.032,{fov:74,shakeOn:false,viewPitch:0,viewYaw:0});
   q.flight.panel.update(true);q.draw();
   const v=q.G.view,c=p.cargo?.state,screen=v.bridges.get('main').gallery;
   const fits=Array.from(document.querySelectorAll('.flight-keys button')).filter(e=>e.offsetWidth).every(e=>e.getBoundingClientRect().right<=innerWidth+1&&e.getBoundingClientRect().left>=-1);
   return {id:s.id,role:p.role(),focus:b.focus()??p.drive?.cabinFocus(),local:t(),seat:s.seat,phase:c?.phase,step:b.step,lift:b.busy,
    cut:screen?.cut,checked:b.state.inspected,ramp:b.state.ramp,m577:v.apc?.parent===v.main,radio:s.radio.at(-1)?.key,draws:q.renderer.info.render.calls,
    overflow:document.documentElement.scrollWidth>innerWidth||!fits};
  };
 });
 const resize=async(width,height)=>{
  await page.setViewportSize({width,height});
  await page.waitForFunction(()=>Math.abs(window.__SPEE_QA.camera.aspect-innerWidth/innerHeight)<1e-6,null,{polling:100});
 };
 const step=async(label,opts={})=>{
  const r=await page.evaluate(opts=>window.visit(opts),opts);results[label]=r;
  console.log(label,r.role,r.phase,r.focus,r.step,r.radio,r.draws);assert(!r.overflow);
  if(!label.startsWith('_'))await shot(label);return r;
 };
 const key=async code=>{
  await page.evaluate(()=>{window.holdDraw=false;window.__SPEE_QA.G.panel=null;});
  await page.keyboard.press(code);
 };
 const a=await step('01-palier',{seconds:3.5,aim:[0,-.24]});assert.equal(a.role,'cabin');assert(a.cut>0);
 const bay=await step('02-soute',{aim:[Math.PI,-.47]});assert.equal(bay.focus,'down');
 await key('KeyE');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.boarding.busy);
 await step('03-echelle',{seconds:.7});
 const ramp=await step('04-plateforme',{seconds:1.6});assert(ramp.ramp);
 await step('05-pince',{walk:[[0,1.84],[-.99,1.84]],aim:[-Math.PI/2,-.81]});
 await step('06-controle',{action:'use',seconds:.6});
 await step('_finish-check',{seconds:.6});
 const done=await step('07-rappel',{action:'cargo',reason:'clearRamp'});assert.equal(done.checked,1);
 await step('08-retour',{walk:[[0,1.84],[0,3.76]],aim:[0,.51]});
 await step('_up',{action:'use',seconds:2});
 await step('09-embarquement',{action:'cargo',seconds:15,aim:[Math.PI,-.68]});
 const locked=await step('10-verrouille',{seconds:11,aim:[Math.PI,-.58]});assert(locked.m577&&locked.focus==='bayFull');
 await step('11-console',{walk:[[1.62,4.7]],aim:[Math.PI/2,-.23]});
 const top=await step('12-trappe',{walk:[[0,4.7],[0,6.19]],aim:[0,-.11]});assert.equal(top.step,5);
 await step('13-passage',{action:'use',seconds:.45});
 const pilot=await step('14-pilote',{seconds:3});assert.equal(pilot.role,'driver');
 await key('KeyX');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.s.transfer);
 await step('_aisle',{seconds:3,lang:'en'});
 await resize(390,844);await step('15-portrait',{aim:[0,-.27]});
 await resize(844,390);await step('16-paysage',{aim:[Math.PI,-.47]});
 await resize(1180,736);
 await step('_apc',{swap:'vehicle-001-m577-armored-personnel-carrier',lang:'fr'});
 await page.locator('[data-patrol-action="walkIn"]').click({force:true});
 await step('17-passage-m577',{seconds:.85});
 const apc=await step('18-cabine-m577',{seconds:2.5,aim:[0,-.17]});assert.equal(apc.role,'cabin');
 const post=await step('19-poste',{walk:[[-.42,.22],[-.42,-1.62]],aim:[-Math.PI/2,-.21]});assert.equal(post.focus,'post');
 const seat=await step('20-commandement',{action:'use',seconds:3});assert.equal(seat.role,'commander');
 assert.deepEqual(errors,[]);
 console.log('PASS');
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));await browser.close();
}
