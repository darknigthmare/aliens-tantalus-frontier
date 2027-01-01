// A real title screen, bench, trial and return. Pose captures use a fixed simulation step.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-ground-arms');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:695}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(150000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();
 await page.locator('[data-open-exercise]').click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await shot('01-armurerie');
 const search=page.locator('.bench-find input');
 await search.fill('M240 Incinerator');await page.locator('[data-arm="m240_incinerator"]').click();
 await search.fill('M41A Pulse Rifle');await page.locator('[data-arm="m41a_pulse_rifle"]').click();
 await page.locator('[data-bench-tab="parts"]').click();
 await page.locator('[data-module="rail-light"]').click();
 await page.locator('[data-module="stock-recoil"]').click();

 await page.locator('[data-trial]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,g=q.G;
  // Reproducible frames in the same live scene, using production times and events.
  window.advance=(seconds,options={},third=false)=>{
   const op=g.op;
   g.panel='photo';q.opt.third=third;g.say=null;
   q.look.pitch=options.pitch??q.look.pitch;
   let t=seconds,first=true;
   while(t>1e-8){
    const dt=Math.min(.025,t);t-=dt;
    op.step(dt,{...options,pitch:q.look.pitch,dropWeapon:!!options.dropWeapon&&first});
    for(const ev of op.drain())g.view.event(ev);
    if(t<.18)g.view.update(dt,{third,aim:!!options.aim,time:op.time,shakeOn:false});
    first=false;
   }
   q.hudNow();q.draw();
   const w=op.arsenal,objects=w.dropped.map(k=>{
    const mesh=g.view.root.getObjectByName('ground-weapon-'+k.id);
    return {id:k.id,weapon:k.weapon,visible:!!mesh?.visible,y:mesh?.position.y,
     rounds:mesh?.userData.rounds,module:mesh?.getObjectByName('socket-side_rail')?.userData.module};
   });
   return {id:w.active,armed:w.equipped,hand:op.presentation.id,objects,grenades:w.state.grenades30mm,
    prompt:op.player.prompt,rounds:w.rounds('m41a_pulse_rifle'),xp:w.service('m41a_pulse_rifle').xp,
    wear:w.service('m41a_pulse_rifle').wear,parts:w.service('m41a_pulse_rifle').parts};
  };
 });
 const advance=(...data)=>page.evaluate(a=>window.advance(...a),data);
 const key=async code=>{await page.evaluate(()=>window.__SPEE_QA.hide());await page.keyboard.press(code);};
 const dropped=async count=>page.waitForFunction(n=>window.__SPEE_QA.G.op.arsenal.dropCount===n,count);
 results.first=await advance(.025,{fire:true});assert.equal(results.first.rounds,94);
 await key('Control+g');await dropped(1);
 results.single=await advance(.66,{pitch:-.81});await shot('02-depot');
 assert.equal(results.single.id,'m4a3_service_pistol');assert.equal(results.single.grenades,results.first.grenades);
 const obj=results.single.objects[0];assert.equal(obj.module,'rail-light');assert.equal(obj.rounds,94);
 assert.equal(results.single.prompt,'recoverWeapon');
 await advance(.18,{pitch:-.41},true);await shot('03-port-tps');
 await advance(.04,{pitch:-.93});await key('e');await dropped(0);
 results.recovered=await advance(.76,{pitch:-.42});await shot('04-ramassage');
 assert.equal(results.recovered.id,results.first.id);
 for(const k of ['parts','xp','wear','rounds','grenades'])assert.deepEqual(results.recovered[k],results.first[k]);
 results.mid=await advance(.19,{pitch:-.66,dropWeapon:true});assert.ok(results.mid.objects[0].y>.2);
 await shot('05-chute');
 await advance(.62);await key('Backspace');await dropped(2);
 results.empty=await advance(.78,{pitch:-.91});await shot('06-mains-libres');
 assert.equal(results.empty.hand,null);assert.ok(results.empty.objects.every(q=>q.visible));
 assert.equal(results.empty.armed,false);
 await page.evaluate(()=>{
  const {G,startField}=window.__SPEE_QA,cp=JSON.parse(JSON.stringify(G.op.checkpoint()));
  startField({mission:G.op.mission,resume:cp});G.panel='photo';
 });
 results.resume=await advance(.1,{pitch:-.99});await shot('07-reprise');
 assert.equal(results.resume.prompt,'recoverWeapon');assert.equal(results.resume.objects.length,2);
 for(let i=1;i>=0;i--){await key('e');await dropped(i);await advance(.75,{pitch:-.98});}
 results.all=await advance(.45,{pitch:.02});await shot('08-operationnel');
 assert.equal(results.all.rounds,94);assert.equal(results.all.objects.length,0);
 assert.deepEqual(initial,await saves());assert.deepEqual(errors,[]);console.log(JSON.stringify(results));
}finally{await writeFile(resolve(output,'ground-arms.json'),JSON.stringify({results,errors},null,2));await browser.close();}
