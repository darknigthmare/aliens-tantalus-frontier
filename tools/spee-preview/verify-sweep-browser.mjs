import {MISSIONS} from '../../src/spee/game/catalog.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-m314');await mkdir(output,{recursive:true});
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

 // Seeded Silent Colony. Declare the controlled fixtures here. No crew,
 // threats isolated from the measuring room and air circuit fed from the board.
 await page.evaluate(mission=>{
  const q=window.__SPEE_QA;
  q.setCareer(q.createCareer({name:'S. Rivière'},null,{exercise:true}),null);
  const a={mission,seed:7,squad:[]};q.startField(a);
  const source=q.G.op.checkpoint();
  window.setupSignal=(hazard=null,t=0)=>{
   const m=hazard?{...mission,hazard}:mission;
   if(hazard)q.startField({...a,mission:m});
   const resume=hazard?q.G.op.checkpoint():structuredClone(source);
   resume.grid.circuits.air_purification=true;resume.time=t;
   q.startField({...a,mission:m,resume});
   q.opt.third=false;q.opt.screenM314=false;
   for(const e of q.G.op.enemies){e.awake=false;e.cool=999;e.hp=0;}
   q.G.say=null;
  };
  window.setupSignal();
 },MISSIONS.find(m=>m.id==='ch02-silent-colony'));
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 await page.keyboard.press('m');
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.presentation.id==='m314_motion_tracker');
 results.key=await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  q.G.panel='photo';
  window.signal=(duration,x,z,yaw,pitch,track=true,mirror=false)=>{
   q.G.panel='photo';q.opt.screenM314=mirror;q.G.say=null;
   const o=q.G.op,p=o.player;
   Object.assign(p,{x,z,y:o.site.ground(x,z),vx:0,vz:0,yaw,pitch});
   Object.assign(q.look,{yaw,pitch});
   const events=[];
   for(;duration>1e-8;duration-=1/30){
    const dt=Math.min(1/30,duration);
    o.step(dt,{tracker:track!==p.tracker,yaw,pitch});
    for(const e of o.drain()){q.G.view.event(e);if(e.type==='trackerPing')events.push(e);}
    if(duration<.065)q.G.view.update(dt,{time:o.time,shakeOn:false});
   }
   q.scene.updateMatrixWorld(true);q.hudNow();q.draw();
   const n=id=>q.G.view.root.getObjectByName('signal-'+id)?.count;
   const display=q.camera.getObjectByName('m314-live-display');
   return {reading:o.sensor,track:p.tracker,events,hand:o.presentation.id,hud:document.getElementById('gun').textContent,
    screen:display?.visible,mirror:getComputedStyle(document.getElementById('trk')).display,
    blades:n('blade'),mist:n('steam'),drop:n('drip'),rounds:o.arsenal.rounds()};
  };
  return q.G.op.player.tracker;
 });
 assert.equal(results.key,true);
 results.fan=await page.evaluate(()=>{
  window.setupSignal();
  return window.signal(.65,-2.6,9,0,.4,true,true);
 });
 assert.ok(results.fan.events.some(e=>e.interval));assert.equal(results.fan.reading.bearing,'center');
 assert.ok(results.fan.screen&&results.fan.blades>=4&&results.fan.mirror==='block');
 assert.match(results.fan.hud,/Devant/);await shot('01-ventilateur');
 results.beam=await page.evaluate(()=>window.signal(.38,-2.6,9,.55,.3));
 assert.equal(results.beam.mirror,'none');assert.equal(results.beam.reading.bearing,'right');
 await shot('02-tribord');
 results.mist=await page.evaluate(()=>{
  window.setupSignal(null,10.94);
  return window.signal(.54,6.15,29.3,Math.PI,-.21);
 });
 assert.ok(results.mist.mist>=8);await shot('03-vapeur');
 results.drop=await page.evaluate(()=>window.signal(4.32,6.15,28,Math.PI,-.38,false));
 assert.ok(results.drop.drop>=1);assert.equal(results.drop.mirror,'none');
 await shot('04-goutte');
 results.disrupted=await page.evaluate(()=>{
  window.setupSignal('emp_storm',.71);return window.signal(.68,-2.6,9,0,.35,true,true);
 });
 assert.equal(results.disrupted.reading.jammed,true);
 assert.match(results.disrupted.hud,/Signal perdu/);await shot('05-brouillage');
 results.restored=await page.evaluate(()=>window.signal(2,-2.6,9,0,.35));
 assert.ok(!results.restored.reading.interference);assert.equal(results.restored.rounds,results.fan.rounds);
 await shot('06-retour');
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'tracker.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
