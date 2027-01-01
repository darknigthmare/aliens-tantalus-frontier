// A real title screen, bench, trial and return. Pose captures use a fixed simulation step.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-sidearm');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:924,height:604}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(150000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 await page.locator('[data-open-exercise]').click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('.bench-find input').fill('M4A3 Service Pistol');
 await page.locator('[data-arm="m4a3_service_pistol"]').click();
 await page.locator('[data-trial]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 await page.keyboard.press('m');
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.presentation.aux&&window.__SPEE_QA.G.op.presentation.ready);
 const sample=(input={},duration=.02,third=false)=>page.evaluate(([input,duration,third])=>{
  const q=window.__SPEE_QA,g=q.G,o=g.op;
  g.panel='photo';q.opt.third=third;g.say=null;
  const events=[];
  for(;duration>1e-8;duration-=.025){
   const dt=Math.min(.025,duration);
   o.step(dt,input);for(const e of o.drain()){g.view.event(e);events.push(e.type);}
   if(duration<.06)g.view.update(dt,{time:o.time,third,aim:!!input.aim,shakeOn:false});
  }
  q.scene.updateMatrixWorld(true);q.hudNow();q.draw();
  const b=g.view.root.getObjectByName('player-body'),r=third?b:q.camera;
  const visible=node=>node?node.visible&&(node.parent?visible(node.parent):true):false;
  const count=name=>{let n=0;r.traverse(t=>{if(t.name===name&&visible(t))n++;});return n;};
  return {state:o.presentation,weapon:o.arsenal.active,tracker:o.player.tracker,reading:o.sensor,events,
   aim:o.player.aiming,fov:q.camera.fov,rounds:o.arsenal.rounds(),reload:o.player.reloading,
   displays:count('m314-live-display'),pistols:count(o.arsenal.active),
   secured:visible(b?.getObjectByName('secured-m314_motion_tracker')),
   hand:visible(r.getObjectByName('left-hand-receiver')),caption:document.getElementById('gun').textContent};
 },[input,duration,third]);
 results.initial=await sample({aim:true},.28);const n=results.initial.rounds;
 assert.equal(results.initial.weapon,'m4a3_service_pistol');
 assert.equal(results.initial.aim,false);assert.equal(results.initial.displays,1);
 assert.ok(results.initial.hand);await shot('01-double-prise');
 results.click=await sample({aim:true,fire:true});
 assert.ok(results.click.events.includes('shot'));assert.equal(results.click.rounds,n-1);
 assert.equal(results.click.pistols,1);assert.equal(results.click.displays,1);await shot('02-tir');
 results.back=await sample({},.36,true);
 assert.equal(results.back.secured,false);assert.equal(results.back.displays,1);
 assert.equal(results.back.pistols,1);await shot('03-profile');
 await page.setViewportSize({width:390,height:844});results.portrait=await sample();await shot('04-mobile');
 await page.setViewportSize({width:924,height:604});
 results.lower=await sample({reload:true});assert.equal(results.lower.reload,0);
 results.stow=await sample({},.74,true);assert.ok(results.stow.reload>0);
 assert.equal(results.stow.secured,true);assert.equal(results.stow.displays,0);
 await shot('05-recharge');
 results.end=await sample({},2.48);assert.equal(results.end.rounds,n);assert.equal(results.end.displays,0);
 await shot('06-retour');
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'sidearm.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
