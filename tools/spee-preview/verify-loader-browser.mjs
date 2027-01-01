// Title, search, motor pool and handoff from the keyboard. Fixed simulation steps for pose captures.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-loader');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({hasTouch:process.env.TOUCH==='1',viewport:{width:1080,height:695}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(150000);
try{
 await page.addInitScript(()=>{
  const gp={mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
  window.push=n=>gp.buttons[n].pressed=true;window.lift=n=>gp.buttons[n].pressed=false;
  Object.defineProperty(navigator,'getGamepads',{value:()=>[gp]});
 });
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();

 await shot('00-accueil');
 await page.locator('[data-open-pool]').click();
 await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('[data-pool-tab="loader"]').click();
 await shot('01-atelier');
 await page.locator('[data-loader-paint="port"]').click();
 for(const part of ['sentry-eye','spot','torque','mesh','jet'])await page.locator('[data-loader-part="'+part+'"]').click();
 await shot('02-pret');
 await page.locator('[data-loader-start]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await shot('03-poste');
 await page.keyboard.press('KeyE');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.s.seat?.unit==='main'||window.__SPEE_QA.G.patrol.s.transfer);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol;
  q.G.panel='photo';
  window.runLoader=(seconds,camera,inputs={},aim=0)=>{
   if(camera)p.s.camera=camera;
   for(let j=0;j<Math.ceil(seconds*25);j++)p.step(.04,inputs);
   for(const e of [...p.drain(),...p.field?.drain()??[]])q.G.view.event(e);
   for(let f=0;f<6;f++)q.G.view.update(.032,{fov:74,shakeOn:false,viewPitch:0,viewYaw:aim});
   q.flight.panel.update(true);q.draw();
   const v=q.G.view,Y=p.loader;
   return {id:p.s.id,pose:Y.sensor(),fit:Y.arms.fit,report:Y.report(),health:p.s.main.hp,role:p.role(),z:p.s.main.z,
    draws:q.renderer.info.render.calls,visible:v.main.visible,eye:q.camera.position.toArray(),activity:p.activity};
  };
 });
 const sample=async(label,...args)=>{
  results[label]=await page.evaluate(a=>window.runLoader(...a),args);
  await shot(label);
 };

 await sample('04-tps',2.4,'chase');
 await sample('05-cage',.02,'cockpit');
 await page.evaluate(()=>window.__SPEE_QA.hide());
 if(process.env.TOUCH==='1')await page.locator('[data-claw="gripL"]').tap();
 else await page.keyboard.press('KeyQ');
 await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.loader.arms.s.l.job?.id==='A');
 await page.evaluate(()=>window.push(5));
 await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.loader.arms.s.r.job?.id==='B');
 await page.evaluate(()=>{window.lift(5);window.__SPEE_QA.G.panel='photo';});
 await sample('06-prises',1.25,'cockpit');
 await sample('07-elever',.76,'chase',{liftL:1,liftR:1},2.4);
 assert.equal(results['07-elever'].pose.mass,650);
 const travel=async z=>page.evaluate(z=>{
  const p=window.__SPEE_QA.G.patrol,v=p.s.main;
  for(let k=0;k<288;k++){
   const dz=z-v.z;
   if(Math.abs(dz)<.065&&Math.abs(v.speed)<.13)break;
   p.step(.04,{forward:Math.max(-1,Math.min(1,dz*1.6)),brake:Math.abs(dz)<.06});
  }
  window.runLoader(.38,null,{brake:true});
  if(Math.abs(v.z-z)>.11)throw Error('Stalled at '+v.z+' aiming for '+z);
 },z);
 const lower=async()=>page.evaluate(()=>{
  window.runLoader(1.47,null,{liftL:-1,liftR:-1});
  window.runLoader(.73,null,{openL:true,openR:true});
 });
 await travel(3.47);await lower();await travel(6.73);
 await sample('08-paire',1.57,'cockpit',{closeL:true,closeR:true});
 assert.equal(results['08-paire'].pose.mass,1720);
 await sample('09-levage',.84,'chase',{liftL:1},2.65);
 await travel(10.3);await lower();await travel(12.88);
 await sample('10-volet',.45,'cockpit',{shove:true});
 await sample('11-arene',1.96,'chase');
 await travel(15.6);await sample('12-jet',.49,'cockpit',{tool:true});
 await sample('13-pression',.42,'chase',{hitR:true,hitL:true},-.72);
 await sample('14-rapport',10.6,'chase',{hitR:true,hitL:true});
 assert.ok(results['14-rapport'].report.done);
 await page.setViewportSize({width:405,height:842});
 await sample('15-portrait',1.6,'cockpit');
 await page.setViewportSize({width:864,height:396});
 await sample('16-paysage',.22,'chase');
 await page.evaluate(()=>{window.__SPEE_QA.hide();});
 await page.keyboard.press('Tab');await page.waitForSelector('[data-action="worksite"]');
 await shot('17-commandes');
 assert.deepEqual(initial,await saves());assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'loader.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
