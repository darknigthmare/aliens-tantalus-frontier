import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-support');await mkdir(output,{recursive:true});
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

 const ui='[data-hms-kit]';
 const status=()=>page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op,visor=document.getElementById('hms-optics'),s=op.smartgun;
  const body=q.G.view.root.getObjectByName('player-body'),hms=body?.getObjectByName('m56_hms');
  return {mount:s.mount,mode:s.mode,phase:s.phase,link:s.link,rounds:s.rounds,contacts:s.contacts.length,target:s.targetId,
   wearer:q.G.career.wardrobe.parts??{},frame:visor.hidden?'off':visor.parentElement.dataset.hms,
   status:document.getElementById('smartgun').innerText,physical:!!hms,cable:!!body?.getObjectByName('m56-hms-cable')};
 });
 const pick=async withSight=>{
  await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
  await page.locator('.bench-find input').fill('M56 Smartgun');
  await page.locator('[data-arm="m56_smartgun"]').click();
  if(withSight)await page.locator(ui).click();
  assert.equal(await page.locator(ui).getAttribute('aria-pressed'),String(withSight));
  await page.locator('[data-trial]').click();
  await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 };
 const sample=async(seconds,third=false,options={})=>page.evaluate(([seconds,third,options])=>{
  const q=window.__SPEE_QA,g=q.G;
  // Retain the native plates, their motion and every obstruction. The replay
  // fixes time only to make the frame reproducible on a software WebGL host.
  g.panel='photo';q.opt.third=third;g.say=null;
  if(options.damage!==undefined){
   const {arsenal,mission}=g.op,cp=g.op.checkpoint();
   cp.sight.integrity=options.damage;
   q.startField({mission,resume:cp,perks:{hms:true}});g.panel='photo';g.say=null;
  }
  const op=g.op;
  let t=seconds;
  do{
   const dt=Math.min(.025,Math.max(.001,t));op.step(dt,{...options});
   for(const e of op.drain())g.view.event(e);
   if(t<.35)g.view.update(dt,{third,aim:!!options.aim,time:op.time,shakeOn:false});
   t-=dt;
  }while(t>1e-8);
  q.hudNow();q.draw();
 },[seconds,third,options]);

 await page.locator('[data-open-exercise]').click();await pick(true);
 await sample(.5);
 results.ready=await status();await shot('01-en-ligne');
 const tap=async key=>{await page.evaluate(()=>window.__SPEE_QA.hide());await page.keyboard.press(key);};
 await tap('AltLeft');
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.smartMount.tight);
 await sample(.48);
 results.tight=await status();await shot('02-rapproche');
 assert.equal(results.tight.phase,'tight');assert.equal(results.tight.rounds,500);
 assert.equal(results.tight.target,null);assert.equal(results.tight.frame,'first');
 await sample(.04,true);await shot('03-port-tps');
 const side=async label=>{
  const saved=await page.evaluate(()=>{
   const {camera,T,G,draw}=window.__SPEE_QA;
   const body=G.view.root.getObjectByName('player-body'),p=G.op.player;
   const m=body.getObjectByName('m56_smartgun'),lug=new T.Vector3(...m.userData.mount).applyMatrix4(m.matrixWorld);
   const elbow=body.getObjectByName('arm_fore');
   const gap=lug.distanceTo(new T.Vector3(0,.098,.287).applyMatrix4(elbow.matrixWorld));
   const muzzle=new T.Vector3(...m.userData.muzzle).applyMatrix4(m.matrixWorld);
   camera.position.set(p.x-1.6,p.y+1.6,p.z+1.95);camera.lookAt(p.x,p.y+1.16,p.z+.22);
   camera.updateMatrixWorld(true);draw();
   return {gap,z:muzzle.z-p.z,location:muzzle.toArray()};
  });
  assert.ok(saved.gap<.001);results[label]=saved;await shot(label);
 };
 await side('04-profil-rapproche');
 await sample(.185,false,{aim:true});results.out=await status();
 await shot('05-extension');assert.equal(results.out.phase,'extending');
 await sample(.34,false,{aim:true});results.aim=await status();await shot('06-visee');
 assert.equal(results.aim.mount.ready,true);
 await sample(.025,false,{aim:true,fire:true});assert.equal((await status()).rounds,499);
 await sample(.62);assert.equal((await status()).phase,'tight');
 await tap('AltLeft');await page.waitForFunction(()=>!window.__SPEE_QA.G.op.smartMount.tight);
 await sample(.66,true);await side('07-profil-tendu');
 assert.ok(results['07-profil-tendu'].z>results['04-profil-rapproche'].z+.23);
 await sample(.28,false);
 await page.evaluate(()=>{
  const g=window.__SPEE_QA.G,p=g.op.player;
  g.op.site.boxes.push({id:'qa-wall',min:[p.x-1,p.y,p.z+.79],max:[p.x+1,p.y+3,p.z+.87]});
 });
 await sample(.51,false,{fire:true});results.wall=await status();await shot('08-cloison-simulee');
 assert.equal(results.wall.rounds,499);assert.equal(results.wall.phase,'obstructed');
 await page.evaluate(()=>window.__SPEE_QA.G.op.site.boxes.pop());await sample(.61);
 await tap('Tab');await page.waitForSelector('[data-instrument="detector"]');await shot('09-equipements');
 await page.locator('[data-instrument="detector"]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.instruments.items.some(q=>q.id==='detector'&&q.uses));
 await sample(.57);await shot('10-detecteur');
 await page.setViewportSize({width:405,height:885});await sample(.17);await shot('11-portrait');
 assert.deepEqual(errors,[]);console.log(JSON.stringify(results));
}finally{await writeFile(resolve(output,'support.json'),JSON.stringify({results,errors},null,2));await browser.close();}
