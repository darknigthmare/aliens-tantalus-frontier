import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-flight-deck');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1100,height:690}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(220000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(t=>{if(!window.still)f(t);});});
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.locator('[data-open-pool]').click();
 await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('[data-launch-patrol]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await page.keyboard.press('KeyK');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.cargo.state.phase==='loading');
 await page.keyboard.press('KeyE');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.s.seat?.unit==='main'||window.__SPEE_QA.G.patrol.s.transfer);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol;
  for(let i=0;i<293;i++)p.step(.1,{});
  p.s.camera='cockpit';
  window.fly=(seconds=.06,held=null,gp=[])=>{
   const i={forward:0,side:0};
   if(held||gp.length)q.flight.mapInput(i,{hit:id=>id===held,H:b=>gp.includes(b),down:()=>false,P:()=>false});
   for(let v=seconds;v>1e-8;v-=.04)p.step(Math.min(v,.04),i);
   for(const e of [...p.drain(),...p.field?.drain()??[]])q.G.view.event(e);
   q.G.view.update(.032,{fov:74,shakeOn:false,viewPitch:0,viewYaw:0});
   q.flight.panel.update(true);q.draw();
   const bridge=q.G.view.bridges.get('main'),crew=p.s.crew.filter(m=>m.aboard);
   return {d:structuredClone(p.s.cockpit),crew:crew.length,post:p.s.seat?.index,live:p.flightDeck.active,
    status:p.s.radio.at(-1),q:bridge.reading?.desk?.cue?.state,visible:bridge.root.visible,
    front:bridge.dash?.arms?.root.visible,helm:p.s.main.helm,air:p.s.main.airborne,y:p.s.main.y,
    cargo:p.cargo.state.phase,reading:document.querySelector('.fc-reading').textContent};
  };
  window.keypt=n=>{
   const {camera,T,G}=q,desk=p.flightDeck,sw=G.view.bridges.get('main').dash.switches.find(k=>k.i===n&&k.seat===+desk.atRear);
   const v=sw.face.getWorldPosition(new T.Vector3()).project(camera),x=(1+v.x)/2,y=(1-v.y)/2;
   return {at:G.view.pickFlight(x,y),x:x*innerWidth,y:y*innerHeight};
  };
  window.fly(.1);
 });
 await shot('01-pilote');
 await page.keyboard.press('KeyI');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.flightDeck.active);
 await page.evaluate(()=>{window.still=true;});
 const frame=async(label,seconds=.06,key=null,gp=[])=>{
  const r=await page.evaluate(opts=>window.fly(...opts),[seconds,key,gp]);
  results[label]=r;if(!label.startsWith('_'))await shot(label);
  console.log(label,r.d.page,r.d.face,r.post,r.helm,r.status?.key);return r;
 };
 const physical=async n=>{
  const {at,x,y}=await page.evaluate(n=>window.keypt(n),n);
  assert.equal(at?.key,n,'projected key '+n);await page.mouse.click(x,y);
 };
 const command=async id=>page.locator('[data-flight-action="'+id+'"]').click({force:true});
 const a=await frame('02-commandes');assert.ok(a.live&&a.front);assert.equal(a.cargo,'secured');
 await physical(10);
 const b=await frame('03-demarrage',.18);assert.equal(b.d.page,'power');
 await physical(0);assert.ok((await frame('_manual')).d.manualStart);
 await physical(3);assert.equal((await frame('_refus')).status.key,'startPower');
 await physical(1);await physical(2);
 const left=await frame('04-babord',.76);assert.equal(left.d.rpmR,0);assert.ok(left.d.rpmL>0);
 await physical(3);await frame('_both',1.6);
 await frame('_cursor',.1,null,[15]);assert.equal(results._cursor.d.cursor,4);
 await page.locator('[data-flight-face="machinery"]').click({force:true});
 const f=await frame('05-regimes');assert.equal(f.d.face,'machinery');
 await frame('_back',.1,'KeyF');
 await physical(8);const test=await frame('06-avionique',1.34);assert.equal(test.status.key,'checks');
 await frame('_check',1.45);
 await physical(10);await frame('_flight');
 await physical(5);await frame('_launch',2.92);
 await frame('07-vol',4.24,'KeyI');
 await frame('_view',.05,'KeyI');await physical(11);
 await frame('_page');await physical(9);
 const rear=await frame('08-releve',6.9);assert.equal(rear.post,1);assert.equal(rear.helm,'auto');
 const observer=await frame('09-observateur',.15,null,[12]);assert.equal(observer.d.page,'observer');
 await physical(3);
 const night=await frame('10-nuit',.45);assert.ok(night.d.night);
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>{window.__SPEE_QA.opt.lang='en';window.fly(.04);});
 await page.locator('[data-flight-bank]').click({force:true});
 await frame('11-portrait',.1);
 await command('display');const en=await frame('12-cargo',.3);assert.equal(en.d.display,'bay');
 await command('relief');const returned=await frame('13-retour',7);assert.equal(returned.post,0);
 assert.equal(returned.live,false);assert.equal(returned.crew,a.crew);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));await browser.close();
}
