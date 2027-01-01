// Actual game screen, including physical ray picks and the separate SI camera.
// Only elapsed time between cockpit operations is advanced by the fixture.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/orbital-console');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1032,height:654}}),errors=[],checks=[];
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(155000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,adaptive:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
 const call=(fn,arg)=>page.evaluate(fn,arg),wait=fn=>page.waitForFunction(fn);
 const click=key=>page.locator(key).first().click(),press=a=>page.keyboard.press(a);
 const pad=async(...codes)=>{
  await call(codes=>{
   window.padState={connected:true,mapping:'standard',axes:[0,0,0,0],
    buttons:Array.from({length:17},(_,i)=>({pressed:codes.includes(i),value:+codes.includes(i)}))};
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.padState]});
  },codes);
  await call(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 };
 const ready=async()=>{
  await wait(()=>window.__SPEE_QA?.G.ready);
  await call(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
  await click('[data-open-horizon]');
 };
 const ship=async()=>{
  await wait(()=>G.mode==='space'&&G.space&&!G.fadeBusy&&G.view.frame);
  await call(()=>{window.s=G.space.s;window.d=s.cockpit;window.deck=G.view.deck;});
 };
 const shot=async label=>{
  const a=await call(()=>{
   const root=document.querySelector('#orbital-pilot'),k=root.querySelector('section');
   const overflow=[...k.querySelectorAll('button,.fc-group,.fc-top,.fc-floor,output,.fc-info,.fc-reading')].filter(o=>
    o.clientWidth&&(o.scrollWidth>o.clientWidth+3||o.getBoundingClientRect().right>innerWidth+2||o.getBoundingClientRect().bottom>innerHeight+2)).map(o=>o.innerText.slice(0,40));
   return {page:d.page,active:d.active,mode:s.mode,role:G.view.frame.role,focus:d.face,camera:s.camera,h:G.view.frame.heightM,
    raw:k.innerText,overflow,tab:G.panel,foreground:G.view.foreground===deck,
    gl:q.renderer.getContext().getError(),hands:!!deck.screens.dash.arms?.root.visible};
  });
  checks.push({label,...a});
  console.log(label,a.mode,a.active,a.focus,a.raw.slice(-70).replaceAll('\n',' '),JSON.stringify(a.overflow));
  assert.equal(a.gl,0);assert.deepEqual(errors,[]);assert.ok(!/undefined|NaN|Infinity|\bnull\b/.test(a.raw));
  await page.screenshot({path:resolve(output,label+'.jpg'),quality:93,type:'jpeg'});
  return a;
 };
 const physical=async key=>{
  await wait(()=>d.face==='front'?deck.camera.fov>30:deck.camera.fov<30);
  const pt=await call(id=>{
   const b=deck.screens.dash,m=typeof id==='string'?b.board.find(o=>o.name==='tube-'+id):b.switches.find(o=>o.i===id).face;
   const p=m.getWorldPosition(new q.T.Vector3()).project(deck.camera);
   const x=(1+p.x)/2,y=(1-p.y)/2,r=q.renderer.domElement.getBoundingClientRect();
   return {x:r.x+r.width*x,y:r.y+r.height*y,valid:x>0&&y>0&&x<1&&y<1,hit:deck.pick(x,y)};
  },key);
  assert.ok(pt.valid,JSON.stringify(pt));assert.deepEqual(pt.hit,typeof key==='string'?{face:key}:{key});
  await page.mouse.click(pt.x,pt.y);
 };
 const stage=async stop=>{
  await call(stop=>{
   for(let i=0;i<1400&&s.plan;i++){
    G.space.step(.1);
    if(stop&&s.mode==='approach'&&G.space.observer({sky:false}).heightM<=stop)break;
   }
   q.horizon.display(.016,true);
  },stop);
 };
 await ready();await ship();
 await pad(6,12);await wait(()=>d.active);await pad();
 await pad(15);await wait(()=>d.cursor===1);await pad();
 await pad(1);await wait(()=>!d.active);await pad();
 assert.equal(await call(()=>s.mode),'berth');
 await call(()=>{delete navigator.getGamepads;});
 await press('KeyI');await wait(()=>d.active&&deck.screens?.dash.arms?.root.visible);
 const a=await shot('01-switchbank');assert.ok(a.foreground&&a.hands);
 await physical(8);await wait(()=>d.display==='diagnostic');
 await physical('radar');await wait(()=>d.face==='radar');
 await call(()=>{for(let i=0;i<27;i++)G.space.step(.1);});
 await wait(()=>d.checked);
 await shot('02-check');
 await physical('radar');await wait(()=>d.face==='front');
 await physical(11);await wait(()=>d.page==='more'&&document.querySelector('[data-flight-action="watch"]'));
 await physical(6);await wait(()=>d.night);
 await shot('03-night');
 await physical(6);await wait(()=>!d.night);
 await physical(11);await wait(()=>d.page==='flight'&&document.querySelector('[data-flight-action="go"]'));
 await press('ArrowRight');await wait(()=>d.cursor===1);
 await press('KeyV');await wait(()=>!document.querySelector('#orbital-pilot .fc-bank').hidden);
 await click('[data-flight-action="go"]');await wait(()=>s.plan);
 await press('KeyV');await press('KeyI');await wait(()=>!d.active);
 await stage(63500);await wait(()=>s.mode==='approach');
 await shot('04-entry');
 await press('KeyI');await wait(()=>d.active);
 await physical('nav');await wait(()=>d.face==='nav');
 await shot('05-nav');
 await stage(0);await wait(()=>s.mode==='landed');
 await physical('nav');await wait(()=>d.face==='front');
 await shot('06-surface-seat');
 await call(()=>q.horizon.save());
 await page.reload({waitUntil:'domcontentloaded'});await ready();await click('[data-continue-flight]');await ship();
 assert.ok(await call(()=>s.mode==='landed'&&d.active&&s.camera===1));
 await press('KeyC');await wait(()=>d.display==='link');
 await physical('radar');await wait(()=>d.face==='radar');
 await shot('07-uplink');
 await press('KeyI');await wait(()=>!d.active);await shot('08-parked');
 await press('KeyE');await wait(()=>G.view.frame.role==='marine');
 const out=await shot('09-ground');assert.ok(!out.foreground);
 assert.ok(await call(()=>G.view.surface.main.root.visible));
 await press('KeyE');await wait(()=>G.view.frame.role==='ship');
 await press('Tab');await wait(()=>q.horizon.panel?.active);
 await click('[data-nav="flightDeck"]');await wait(()=>d.active&&!G.panel);
 await page.setViewportSize({width:390,height:844});await wait(()=>deck.camera.aspect<1);
 await shot('10-phone');await click('[data-flight-bank]');await shot('11-touch-pad');
 await click('[data-flight-action="home"]');await wait(()=>s.mode==='ascent');
 await click('[data-flight-close]');await wait(()=>!d.active);
 await page.setViewportSize({width:1016,height:617});await stage(0);
 await wait(()=>s.mode==='berth');await shot('12-home');
 assert.deepEqual(checks.flatMap(o=>o.overflow),[]);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({checks,errors},null,2));
 await browser.close();
}
