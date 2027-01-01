import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-space');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1056,height:624}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(220000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,adaptive:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&streaming&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const call=(fn,arg)=>page.evaluate(fn,arg),wait=fn=>page.waitForFunction(fn);
 const click=key=>page.locator(key).first().click(),key=a=>page.keyboard.press(a);

 const ready=async()=>{
  await wait(()=>window.__SPEE_QA?.G.ready);
  await call(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
  await click('[data-open-horizon]');
 };
 const ship=()=>wait(()=>G.mode==='space'&&G.space&&!G.fadeBusy&&G.view.frame);
 const pose=async (label,at,camera,phase)=>{
  const photo=await call(({at,camera})=>{
   G.panel='photo';
   const sim=G.space,s=sim.s;
   if(at!=null){
    sim.command('warp',1);
    if(!s.plan||s.plan.elapsed>at+.01)throw new Error('Already passed '+at);
    for(let i=0;i<550&&s.plan&&s.plan.elapsed<at-1e-8;i++)sim.step(Math.min(.1,at-s.plan.elapsed));
   }
   sim.command('camera',camera);
   q.horizon.display(.016,true);q.draw();
   const f=G.view.frame,d=G.view.deck;
   return {bay:f.hangar,range:f.carrier.rangeM,cam:s.camera,mode:s.mode,
    opening:d.bay.doors[1].door.position.x,ram:d.bay.pads[0].position.y,board:d.bay.board.screen.visible,
    text:document.querySelector('.space-goal')?.textContent,error:q.renderer.getContext().getError()};
  },{at,camera});
  results[label]=photo;console.log(photo.bay.phase,photo.range,photo.text);
  assert.equal(photo.error,0);assert.equal(photo.bay.phase,phase);assert.equal(photo.cam,camera);
  assert.ok(Math.abs(photo.opening-8.92*photo.bay.open)<1e-6);
  assert.deepEqual(errors,[]);await shot(label);return photo;
 };
 await ready();await ship();await key('KeyB');await wait(()=>G.space.s.camera===1);
 await pose('01-berceau',null,1,'secured');
 await call(()=>{G.panel=null;});
 await key('KeyJ');await wait(()=>G.space.s.mode==='undock');
 await pose('02-appuis',2.45,1,'unlock');
 await pose('03-vantaux',5.38,2,'open');
 await pose('04-sas',8.4,0,'lower');
 await pose('05-descente',11.35,2,'lower');
 await pose('06-coque',14.2,0,'lower');
 await pose('07-pont',23,2,'depart');
 await pose('08-formation',47.1,0,'clear');
 await call(()=>{G.panel=null;});
 await key('KeyJ');await wait(()=>G.space.s.mode==='dock');
 await pose('09-approche',36.2,1,'raise');
 await call(()=>q.horizon.save());
 await page.reload({waitUntil:'domcontentloaded'});await ready();await click('[data-continue-flight]');await ship();
 await pose('10-reprise',null,1,'raise');
 await pose('11-fermeture',42.6,2,'close');
 await pose('12-verrouillage',46,1,'lock');
 const last=await pose('13-arrime',47.1,1,'secured');
 assert.ok(last.range<.001&&last.board);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
