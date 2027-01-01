// Compact game layouts. Freeze the camera after boarding so resizes, not
// terrain streaming, dominate this test. Uses the real DOM and locale data.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/flight-fit');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1032,height:654}}),errors=[],checks=[];
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(155000);
try{
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>raf(t=>{if(!window._holdPaint)fn(t);});
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,adaptive:0,shake:false,music:0}));});
 await page.goto(new URL('game.html?qa&streaming&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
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

 await ready();await ship();await press('KeyI');await wait(()=>d.active);
 await call(()=>{window._holdPaint=true;document.querySelector('[data-flight-bank]').click();});
 for(const [width,height] of [[320,568],[360,740],[390,844],[430,932],[510,278],[568,320],[667,375],[740,360],[844,390],[896,414],[1024,768],[1536,864]]){
  await page.setViewportSize({width,height});
  const result=await call(()=>{
   const root=document.querySelector('#orbital-pilot'),k=root.querySelector('section');
   const overflow=[];
   for(const lang of ['en','fr']){
    q.opt.lang=lang;
    for(const [p,display] of [['more','diagnostic'],['flight','link']]){
     d.page=p;d.cursor=1;d.trim=-4;d.display=display;d.brief=null;
     q.horizon.cockpit.update(G.view.frame);
     const rect=name=>k.querySelector('.fc-'+name).getBoundingClientRect();
     const top=rect('top'),bottom=rect('floor'),keys=rect('bank');
     if(top.bottom>keys.top+.5||keys.bottom>bottom.top+.5||keys.height<55)overflow.push([lang,p,'panels',top.bottom,keys.top,keys.bottom,bottom.top]);
     for(const o of k.querySelectorAll('button,.fc-group,.fc-top,.fc-floor,output,.fc-info,.fc-reading,.fc-bank')){
      const r=o.getBoundingClientRect();
      if(o.clientWidth&&(o.scrollWidth>o.clientWidth+3||r.x< -1||r.right>innerWidth+2||r.bottom>innerHeight+2&&!o.closest('.fc-bank')))overflow.push([lang,p,o.className||o.innerText,o.scrollWidth,o.clientWidth,r.right]);
     }
    }
   }
   return {width:innerWidth,height:innerHeight,overflow};
  });
  checks.push(result);
  console.log(width,height,JSON.stringify(result.overflow));
  if([390,844,320].includes(width)){
   await call(()=>{q.horizon.display(.016,true);q.draw();});
   await page.screenshot({path:resolve(output,'touch-'+width+'.jpg'),quality:92,type:'jpeg'});
  }
 }
 assert.deepEqual(errors,[]);assert.deepEqual(checks.flatMap(o=>o.overflow),[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({checks,errors},null,2));
 await browser.close();
}
