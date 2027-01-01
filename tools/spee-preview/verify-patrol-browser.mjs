// Title, search, motor pool and handoff from the keyboard. Fixed simulation steps for pose captures.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-patrol');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:695}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(150000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();

 await shot('00-accueil');
 await page.locator('[data-open-pool]').click();
 await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await shot('01-parc');
 await page.locator('[data-pool-tab="ships"]').click();
 await page.locator('.bench-find input').fill('Nostromo');await page.locator('[data-motor="hull-nostromo"]').click();
 await shot('02-nostromo');
 await page.locator('[data-pool-tab="systems"]').click();await page.locator('[data-fit="module-001"]').click();
 await shot('03-circuits');
 await page.locator('[data-pool-tab="motors"]').click();
 await page.locator('[data-launch-patrol]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy,null,{timeout:35000});
 await shot('04-hangar');
 await page.keyboard.press('KeyK');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.cargo.state.phase==='loading');
 await page.keyboard.press('KeyE');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.s.seat?.unit==='main'||window.__SPEE_QA.G.patrol.s.transfer);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol;
  q.G.panel='photo';
  window.runDuty=(action,arg,seconds,camera,frames,input={})=>{
   const r=action?p.command(action,arg??undefined):{ok:true};
   if(!r.ok)throw Error(action+' '+r.reason+' '+p.activity+' '+p.role());
   if(camera)p.s.camera=camera;
   for(let j=0;j<Math.ceil(seconds*10);j++)p.step(.1,input);
   for(const e of [...p.drain(),...p.field?.drain()??[]])q.G.view.event(e);
   for(let f=0;f<frames;f++){q.G.view.update(.032,{fov:74,shakeOn:false,viewPitch:0,viewYaw:0});}
   q.flight.panel.update(true);q.draw();
   const c=p.cargo.state,v=q.G.view;
   return {id:p.s.id,phase:c.phase,progress:c.progress,blocked:c.blocked,locks:c.lockProgress,role:p.role(),active:p.active(),
    visible:v.main.visible,altitude:p.s.main.altitude,y:p.s.main.y,speed:p.s.main.speed,location:p.zone()?.id,crew:p.s.crew.map(m=>m.mount?.unit??'foot'),
    live:v.bridges.get('apc').feeds.filter(f=>f.live).length,reading:v.bridges.get('main').reading?.altitude,
    radio:p.s.radio.at(-1),report:p.report().ok,stock:p.s.main.fuel,draws:q.renderer.info.render.calls,
    constraints:v.stores.clamps.length,attached:v.apc.parent===v.main,eye:q.camera.position.toArray(),activity:p.activity};
  };
 });
 const step=async(label,action,time,camera='chase',arg=null,frames=1,input={})=>{
  const r=await page.evaluate(a=>window.runDuty(...a),[action,arg,time,camera,frames,input]);results[label]=r;
  console.log(label,r.phase,r.role,r.activity,r.blocked,r.radio?.key,r.live);
  if(!label.startsWith('_'))await shot(label);
  return r;
 };
 const loading=await step('05-chargement',null,7);assert.equal(loading.blocked,null);
 const lock=await step('06-verrou',null,20,'chase');assert.equal(lock.phase,'secured');assert.ok(lock.attached&&lock.constraints===4);
 await step('07-pilote',null,.3,'cockpit');
 await step('08-orbite','go',8,'chase');
 const top=await step('09-instruments',null,5,'cockpit');assert.equal(top.reading,top.altitude);
 await step('10-entree',null,3);
 const ground=await step('11-havre',null,33);assert.equal(ground.location,'haven');
 const unload=await step('12-deploiement','cargo',21);assert.equal(unload.phase,'deployed');
 await step('13-pied','leave',4,'cockpit');
 await step('14-conduite','walkTo',8,'cockpit','apc');
 await step('_switch','seat',3,'cockpit',2);
 const command=await step('15-commandement','order',8,'cockpit','sweep',41);assert.ok(command.live>0);
 const crew=await step('_crew','order',14,'cockpit','rally');assert.ok(crew.crew.every(u=>u==='apc'));
 await step('15b-cabine','cabin',3,'cockpit');
 await step('_driver','seat',3,'chase',0);
 await step('16-route',null,2.4,'chase',null,1,{forward:1});
 await step('_brake',null,2,'chase',null,1,{brake:true});
 await step('_align','align',16);
 await step('_out','leave',4);await step('_in','walkTo',8,'chase','main');
 const ready=await step('17-reprise','cargo',23);assert.equal(ready.phase,'secured');
 const berth=await step('18-retour','return',49);assert.equal(berth.location,'home');
 const done=await step('_parked','cargo',26);assert.equal(done.phase,'parked');
 const out=await step('19-sortie','leave',4);assert.ok(out.report);
 await page.evaluate(()=>{window.__SPEE_QA.G.panel=null;});
 await page.locator('[data-patrol-action="finish"]').click();
 await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 for(const [width,height] of [[390,844],[844,390],[1366,768]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(330);await shot('20-'+width);
 }
 assert.deepEqual(await saves(),initial);assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'patrol.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
