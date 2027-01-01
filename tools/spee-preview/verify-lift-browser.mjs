// A real local career, no teleport between decks. Fast-forward the walker only between interactions.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-lift');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:940,height:600}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(140000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 const press=k=>page.keyboard.press(k);
 const slot='uscm.spee.career.v1.3';
 const tick=async(t,forward=0)=>page.evaluate(([t,forward])=>{
  const q=window.__SPEE_QA;
  for(let n=0;n<Math.round(t*30);n++){
   const w=q.G.walker;w.step(1/30,{...q.look,forward});
   if(w.lift.arrival(q.G.deck))break;
  }
 },[t,forward]);
 const state=()=>page.evaluate(()=>{
  const q=window.__SPEE_QA,w=q.G.walker,v=q.G.view.liftView,p=w.player;
  return {deck:q.G.deck,at:w.lift.s.at,y:w.lift.s.y,phase:w.lift.s.phase,origin:q.G.deck,v:w.lift.s.v,
   car:v.cabin.position.y,eye:q.camera.position.y,inside:w.lift.inside(q.G.deck,p),x:p.x,z:p.z,
   gate:w.lift.s.door,landing:w.lift.s.landing,rider:w.lift.s.rider,light:w.lift.power(),stops:w.lift.s.stops,
   caseY:v.bag.getWorldPosition(new q.T.Vector3()).y,pose:q.G.focus?.id,station:w.systems===q.G.career.decks};
 });
 const target=async(id)=>{
  await page.evaluate(id=>{
   const q=window.__SPEE_QA,p=q.G.walker.player,k=q.G.view.liftView.keys.find(b=>b.q.id===id).q;
   q.look.yaw=Math.atan2(k.x-p.x,k.z-p.z);q.look.pitch=Math.atan2(k.y-1.66,Math.hypot(k.x-p.x,k.z-p.z));
  },id);
  await page.waitForFunction(id=>window.__SPEE_QA.G.focus?.id===id,id);
 };
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;q.setCareer(q.createCareer({name:'LIFT QA',seed:2199}),'3');q.enterHub('B');
  Object.assign(q.look,{yaw:Math.PI,pitch:0});
  q.G.walker.player.z=.84;
 });
 await page.waitForFunction(()=>window.__SPEE_QA.G.view.liftView?.root.visible);
 await shot('01-palier');
 await tick(5.9);await tick(.52,1);await tick(.4);await target('call');await shot('02-appel');await press('e');
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.lift.s.phase==='opening');
 await tick(.93);
 await page.evaluate(()=>Object.assign(window.__SPEE_QA.look,{yaw:Math.PI,pitch:-.04}));
 await tick(.87,1);await tick(.53,0);await target('D');results.boarding=await state();
 assert.equal(results.boarding.inside,true);await shot('03-cabine');await press('e');
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.lift.s.queue.includes('D'));
 await tick(2.72);await page.waitForFunction(()=>window.__SPEE_QA.G.walker.lift.running);
 await target('stop');await press('e');await page.waitForFunction(()=>!window.__SPEE_QA.G.walker.lift.power());
 await tick(.6);await shot('04-frein');results.brake=await state();
 assert.ok(results.brake.y>0&&results.brake.y<11);
 assert.equal(results.brake.v,0);assert.equal(results.brake.gate,0);assert.equal(results.brake.landing,0);
 assert.ok(Math.abs(results.brake.eye-results.brake.car-1.66)<.04);
 assert.ok(Math.abs(results.brake.caseY-results.brake.car)<.005);
 await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));
 const data=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);
 assert.equal(data.decks.lift.y,results.brake.y);assert.equal(data.decks.passage.deck,'B');
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 await page.locator('.menu .main').click();await page.locator('.item.main').filter({hasText:'LIFT QA'}).click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker?.lift?.s.emergency&&!window.__SPEE_QA.G.fadeBusy);
 await target('reset');results.resumed=await state();
 for(const k of ['x','z','at','y','inside','deck','rider','station','light'])assert.equal(results.brake[k],results.resumed[k],k);
 await shot('05-reprise');await press('e');
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.lift.running);
 await page.evaluate(()=>Object.assign(window.__SPEE_QA.look,{yaw:Math.PI/2,pitch:-.1}));
 await tick(1);await shot('06-gaine');await tick(9);
 await page.waitForFunction(()=>window.__SPEE_QA.G.deck==='D');
 await page.evaluate(()=>Object.assign(window.__SPEE_QA.look,{yaw:0,pitch:.02}));
 await tick(1.7);await shot('07-pont-d');results.stopped=await state();
 assert.equal(results.stopped.gate,1);assert.equal(results.stopped.landing,1);
 assert.equal(results.stopped.y,-4.4);assert.equal(results.stopped.inside,true);
 await tick(1.42,1);await tick(.5);results.exit=await state();
 assert.ok(results.exit.z>-.85);assert.equal(results.exit.inside,false);
 await shot('08-sortie');
 assert.deepEqual(errors,[]);console.log(JSON.stringify(results));
}finally{await writeFile(resolve(output,'lift.json'),JSON.stringify({results,errors},null,2));await browser.close();}
