// Deck C to Haven, Quarry and back with a sealed M577 and one real passenger.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-freight');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:695},hasTouch:true}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
page.setDefaultTimeout(150000);
const view=async(width,height)=>{
 await page.setViewportSize({width,height});
 await page.waitForFunction(([w,h])=>Math.abs(window.__SPEE_QA.camera.aspect-w/h)<.001,[width,height]);
};
const click=(selector,touch=false)=>touch?page.locator(selector).tap():page.locator(selector).click();
const frame=(action=null,arg=null,seconds=0,camera=null)=>page.evaluate(params=>window.haul(...params),[action,arg,seconds,camera]);
async function shot(name){
 await page.evaluate(async()=>{for(const panel of document.querySelectorAll('.sheet'))await Promise.allSettled(panel.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished));});
 const details=await page.evaluate(()=>{
  const {G}=window.__SPEE_QA,sim=G.patrol,{s,freight:f}=sim;
  const rect=e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),e.scrollWidth-e.clientWidth];};
  const layout=Object.fromEntries(['.sheet .body','.haul-status','.haul-board'].map(sel=>[sel,document.querySelector(sel)&&rect(document.querySelector(sel))]));
  const crates=G.view.freight.crates.map(x=>[x.crate.name,x.crate.parent.name,x.crate.visible,x.belt.visible]);
  const people=s.evacuees.map(p=>[p.id,p.location,p.mount?.index??-1]);
  return {role:sim.role(),v:s.camera,layout,crates,people,step:f.frame?.phase,actor:f.actor?.id,held:f.held()?.id,board:s.crew.filter(m=>m.aboard).length,
    locks:s.shipments.map(p=>p.secured),load:[s.main.load,s.apc?.load],delivered:s.delivered,rescued:s.rescued,paused:f.book.task?.paused,
    cuffs:G.view.freight.cuffs.visible,queue:f.book.task?.id,caption:document.querySelector('.haul-status')?.innerText};
 });
 results[name]=details;console.log(name,details.role,details.step,details.actor,details.layout);
 await page.screenshot({path:resolve(output,name+'.jpg'),type:'jpeg',quality:92,timeout:140000});
 for(const r of Object.values(details.layout))if(r)assert.ok(r[4]<3,name+' overflow');
 assert.equal(new Set(details.crates.map(c=>c[0])).size,5);
 return details;
}
const menu=()=>page.evaluate(()=>window.__SPEE_QA.flight.panel.menu());
const move=key=>page.evaluate(key=>window.moveTo(key),key);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();
 await click('[data-open-pool]');await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await click('[data-launch-patrol]');
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol;
  q.G.panel='photo';

  window.haul=(action,arg,seconds=0,camera=null)=>{
   q.G.panel='photo';
   if(camera)p.s.camera=camera;
   if(action){
    const r=q.flight.send(action,arg??undefined);if(!r?.ok)throw Error([action,JSON.stringify(arg),r?.reason,p.role(),p.activity].join(' '));
   }
   for(let j=0;j<Math.ceil(seconds*10);j++)p.step(.1);
   for(const event of [...p.drain(),...p.field?.drain()??[]])q.G.view.event(event);
   for(let j=0;j<3;j++)q.G.view.update(.06,{fov:74,shakeOn:false,viewPitch:0,viewYaw:0});
   q.flight.panel.update(true);q.draw();
  };
  window.moveTo=key=>{
   const player=p.s.player,goal=key==='main'?p.freight.access('main'):p.freight.locate(p.s.shipments[0]);
   player.yaw=Math.atan2(goal.x-player.x,goal.z-player.z);player.pitch=-.37;
   for(let i=0;i<80&&Math.hypot(goal.x-player.x,goal.z-player.z)>1.23;i++)p.step(.05,{forward:1});
   window.haul(null,null,0,'cockpit');
  };
 });
 await menu();await page.waitForSelector('.haul-board');await shot('01-manifest');
 await page.keyboard.press('Escape');await page.waitForSelector('.haul-board',{state:'hidden'});
 await move('crate');
 await page.evaluate(()=>window.__SPEE_QA.G.panel=null);
 await page.keyboard.press('e');
 await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.freight.busy||window.__SPEE_QA.G.patrol.freight.held());
 await frame(null,null,1,'cockpit');
 const hands=await shot('02-hands');assert.equal(hands.held,'pack-home');assert.equal(hands.cuffs,true);
 await frame(null,null,0,'chase');await shot('03-carry');
 await move('main');
 await click('[data-patrol-action="handling"]',true);
 await frame(null,null,10,'chase');
 await frame('board',null,5);
 await frame('cargo',null,32);await frame('go',null,64);
 await frame('freight',null,10.15);await frame('handling',{action:'pause'});
 const load=await shot('04-offload');assert.ok(load.actor);assert.equal(load.paused,true);
 await click('[data-freight="hold"]');
 await frame(null,null,28);
 await frame('cargo',null,32);await frame('freight',null,35);
 await view(390,844);await menu();
 await page.locator('[data-freight="transfer"]').evaluate(button=>button.scrollIntoView({block:'center',behavior:'instant'}));
 await click('[data-porter="mensah"]',true);
 await shot('05-mobile-handoff');await click('[data-freight="transfer"]',true);
 await frame(null,null,10,'chase');
 const crossing=await shot('06-mobile');assert.equal(crossing.queue,'pack-haven');assert.equal(crossing.actor,'mensah');
 await view(1012,667);await frame(null,null,25);
 await frame('leave',null,4);await frame('walkTo','apc',8);
 await frame('destination','quarry');await frame('go',null,68);
 await frame('freight',null,30);await frame('passenger',null,2.4,'chase');
 const guest=await shot('07-civilian');assert.equal(guest.queue,'resident-quarry');
 await frame(null,null,24);await frame('cabin',null,5,'cockpit');
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol,actor=p.s.player,seat=p.freight.locate(p.s.evacuees[0]);
  actor.yaw=Math.atan2(seat.x-actor.x,seat.z-actor.z);actor.pitch=-.24;
  p.step(.1);
 });
 await frame();const bench=await shot('08-seat');assert.equal(bench.people[0][1],'apc');
 await frame('seat',0,5,'chase');await frame('align',null,72);
 await frame('leave',null,4);await frame('walkTo','main',8);
 await frame('cargo',null,33);await frame('return',null,16);
 const ascent=await shot('09-nested');assert.ok(ascent.load.every(v=>v>0));
 await frame(null,null,57);await frame('cargo',null,32);
 await frame('passenger',null,8.5);
 const back=await shot('10-deck');assert.equal(back.queue,'resident-quarry');
 await frame(null,null,30);
 const final=await shot('11-safe');
 assert.deepEqual(final.delivered,['pack-home','pack-haven']);assert.deepEqual(final.rescued,['resident-quarry']);
 assert.deepEqual(await saves(),initial);
 assert.deepEqual(errors,[]);
 console.log('Patrol freight passed');
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
