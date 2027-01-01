import {MISSIONS} from '../../src/spee/game/catalog.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-cell-dock');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:940,height:600}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(150000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.evaluate(mission=>{
  const q=window.__SPEE_QA;
  q.setCareer(q.createCareer({name:'S. Rivière'},null,{exercise:true}),null);
  q.startField({mission,seed:7,squad:[]});
  const o=q.G.op;
  o.arsenal.drainTacticalBattery('torch',84);o.arsenal.drainTacticalBattery('m314',63);
  for(const e of o.enemies){e.awake=false;e.cool=80;}
  window.dockAim=mode=>{
   const d=o.devices.find(q=>q.first),v=mode==='socket'?o.dock.at:d,p=o.player;
   p.x=v.x+Math.sin(d.yaw)*1.24;p.z=v.z+Math.cos(d.yaw)*1.24;p.y=o.site.ground(p.x,p.z);
   Object.assign(q.look,{yaw:d.yaw+Math.PI,pitch:v===d?-.29:Math.atan2(v.y-p.y-1.6,1.24)});
   Object.assign(p,{vx:0,vz:0,...q.look});
   q.G.say=null;
  };
  window.dockAim('socket');
 },MISSIONS.find(m=>m.id==='ch02-silent-colony'));
 const prompt=id=>page.waitForFunction(k=>window.__SPEE_QA.G.op.player.prompt===k,id);
 const aim=async(mode,id)=>{await page.evaluate(m=>window.dockAim(m),mode);await prompt(id);};
 const state=()=>page.evaluate(()=>{
  const {G}=window.__SPEE_QA,o=G.op;
  return {dock:o.dock,lights:o.grid.circuits.lights,rounds:o.arsenal.rounds(),
   rendered:!!G.view.root.getObjectByName('tactical-cell-dock'),prompt:o.player.prompt};
 });
 await prompt('cell_ready');results.start=await state();
 assert.ok(results.start.rendered);await shot('01-prise');
 const flick=async on=>{
  await aim('switch','grid');await page.keyboard.press('e');
  await page.waitForFunction(k=>window.__SPEE_QA.G.op.grid.circuits.lights===k,on);
 };
 await flick(false);await aim('socket','cell_power');
 results.off=await state();await shot('02-hors-circuit');
 await flick(true);await aim('socket','cell_ready');
 await page.keyboard.down('e');await page.waitForFunction(()=>window.__SPEE_QA.G.op.dock.progress>.14);
 results.busy=await state();await shot('03-contact');
 await page.keyboard.up('e');await page.waitForFunction(()=>window.__SPEE_QA.G.op.dock.progress===0);
 results.stop=await state();assert.equal(results.stop.dock.tracker,37);
 await page.keyboard.down('e');
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.dock.status==='full');
 await page.keyboard.up('e');results.done=await state();await shot('04-charge');
 assert.equal(results.done.dock.tracker,100);assert.ok(results.done.dock.light>99.5);
 assert.equal(results.done.rounds,results.start.rounds);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'dock.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
