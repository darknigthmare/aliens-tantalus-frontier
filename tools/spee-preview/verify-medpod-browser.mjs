import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-medpod');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:940,height:600}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(130000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 const slot='uscm.spee.career.v1.3';
 const tick=async t=>page.evaluate(t=>{
  const q=window.__SPEE_QA,w=q.G.walker;
  for(let n=0;n<Math.round(t*40);n++){
   const o=w.pods;if(!o?.active||o.active.phase==='leave'&&o.active.body<.15)break;
   w.step(.025);
  }
 },t);
 const state=()=>page.evaluate(()=>{
  const {G}=window.__SPEE_QA,c=G.career,o=c.pods;
  return {phase:o.active?.phase??null,visor:o.visor,day:c.state.day,health:o.chart.health,bleeding:o.chart.bleeding,
   aux:o.active?.aux,power:!o.stopped(),uses:c.medical.state.medpodUses,
   hud:document.getElementById('hud').classList.contains('on'),accessible:document.getElementById('medpod-live').textContent};
 });
 const target=async id=>{
  await page.evaluate(id=>{
   const q=window.__SPEE_QA,w=q.G.walker,p=w.player,k=w.fixtures.find(o=>o.id===id);
   const d=id==='pod'?1.93:-1.84;
   Object.assign(q.look,{yaw:d>0?Math.PI:0,pitch:Math.atan2(k.y-1.66,Math.abs(d))});
   Object.assign(p,{x:k.x,z:k.z+d,...q.look,vx:0,vz:0});
  },id);
  await page.waitForFunction(id=>window.__SPEE_QA.G.focus?.fx?.id===id,id);
 };
 async function enter(){
  await page.keyboard.down('e');
  await page.waitForFunction(()=>window.__SPEE_QA.G.walker.player.use>0);
  await page.evaluate(()=>{
   const {G}=window.__SPEE_QA,w=G.walker;
   for(let i=0;i<42&&w.player.use<.92;i++)w.work(.025,{use:true});
  });
  await page.waitForFunction(()=>window.__SPEE_QA.G.career.pods.active);
  await page.keyboard.up('e');
 }
 const click=async n=>{
  const xy=await page.evaluate(n=>{
   const {G,camera,T}=window.__SPEE_QA,o=G.view.podView,s=G.career.pods.active;
   const p=o.stations[s.id].controls.pickers[n].getWorldPosition(new T.Vector3()).project(camera);
   return {x:(1+p.x)*innerWidth/2,y:(1-p.y)*innerHeight/2,id:o.pick(p.x,p.y)};
  },n);
  assert.equal(xy.id,['apply','view','feed','release'][n]);await page.mouse.click(xy.x,xy.y);
 };
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'MED QA',seed:2199});
  c.medical.applyZoneTrauma('left_arm','laceration',78);c.medical.applyZoneTrauma('right_leg','fracture',31);
  c.care.health=42;q.setCareer(c,'3');q.enterHub('B');
 });
 await target('pod');await shot('01-unite');await enter();await tick(3.44);
 await shot('02-scan');await tick(4);
 await shot('03-diagnostic');results.diagnosis=await state();
 assert.equal(results.diagnosis.phase,'diagnosis');assert.equal(results.diagnosis.visor,null);assert.equal(results.diagnosis.hud,false);
 assert.equal(results.diagnosis.bleeding,2);
 await click(0);await tick(1.47);await shot('04-soin');
 assert.equal((await state()).phase,'treat');
 await page.keyboard.press('p');await shot('05-coupure');assert.equal((await state()).power,false);
 await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));
 const cp=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);assert.equal(cp.pods.visit.phase,'treat');
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 await page.locator('.menu .main').click();await page.locator('.item.main').filter({hasText:'MED QA'}).click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='hub'&&!window.__SPEE_QA.G.fadeBusy);
 await shot('06-reprise');results.pause=await state();assert.equal(results.pause.power,false);
 await page.keyboard.press('Enter');await page.keyboard.press('b');
 await page.waitForFunction(()=>window.__SPEE_QA.G.view.root.getObjectByName('patient')?.visible);
 await shot('07-bras');await page.keyboard.press('b');await tick(6.5);await shot('08-bilan');
 results.report=await state();assert.equal(results.report.phase,'report');assert.equal(results.report.health,97);
 assert.equal(results.report.bleeding,0);assert.equal(results.report.uses,1);assert.equal(results.report.aux,true);
 await page.keyboard.press('Enter');await tick(4);
 await page.waitForFunction(()=>!window.__SPEE_QA.G.career.pods.active);
 assert.equal((await state()).hud,true);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;q.G.career.wearRole('comtech');q.enterHub('B');
 });
 await target('podLuxe');await shot('09-luxe');await enter();await tick(7.5);await shot('10-oculaire');
 results.visor=await state();assert.equal(results.visor.visor,'M10');assert.equal(results.visor.phase,'diagnosis');
 await page.setViewportSize({width:410,height:860});
 await shot('11-portrait');await click(1);
 await page.waitForFunction(()=>window.__SPEE_QA.G.view.root.getObjectByName('patient')?.visible);
 await page.setViewportSize({width:926,height:538});await shot('12-vue-externe');
 await page.keyboard.press('Escape');await tick(5);
 await page.waitForFunction(()=>!window.__SPEE_QA.G.career.pods.active);results.exit=await state();
 assert.equal(results.exit.hud,true);assert.equal(results.exit.uses,1);assert.equal(results.exit.day,1.25);
 assert.deepEqual(errors,[]);console.log(JSON.stringify(results));
}finally{await writeFile(resolve(output,'medpod.json'),JSON.stringify({results,errors},null,2));await browser.close();}
