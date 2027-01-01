import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-space');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({hasTouch:true,viewport:{width:878,height:480}}),errors=[],results={};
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

 const init=()=>call(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
 await init();
 const record=async name=>{
  const r=await call(()=>{
   const site=G.space.site,op=site.field,kit=document.querySelector('#gear-overlay');
   const buttons=[...document.querySelectorAll('.space-actions button')].map(b=>b.innerText.trim());
   const visible=[...document.querySelectorAll('#space-ui button, #ui button,#gear-overlay canvas')].filter(o=>o.offsetWidth);
   const outside=visible.filter(el=>{const b=el.getBoundingClientRect();return b.x< -1||b.right>innerWidth+3;}).map(o=>o.textContent);
   return {buttons,outside,kit:!!kit?.offsetWidth,note:op.instruments.note?.why,tracker:op.player.tracker,
    slots:op.instrumentRig.items.map(i=>[i.id,i.uses,i.charge,!!i.point]),gl:q.renderer.getContext().getError()};
  });
  assert.equal(new Set(r.buttons).size,r.buttons.length);
  assert.equal(r.gl,0);assert.deepEqual(r.outside,[]);assert.deepEqual(errors,[]);
  console.log(name,JSON.stringify(r));results[name]=r;await shot(name);return r;
 };
 await click('[data-open-horizon]');
 await wait(()=>G.space&&!G.fadeBusy&&G.view.frame);
 await key('KeyO');await wait(()=>G.space.s.plan);
 await call(()=>{for(let k=0;k<700&&G.space.s.plan;k++)G.space.step(.1);q.horizon.display(.016,true);});
 await key('KeyE');await wait(()=>G.view.frame.role==='marine');
 await call(()=>{window.op=G.space.site.field;for(let i=0;i<48;i++)G.space.step(.1,{forward:1});});
 await wait(()=>document.querySelector('[data-helm="kit"]'));
 await record('01-contact');
 const kit=()=>click('[data-helm="kit"]');
 await kit();await wait(()=>document.querySelector('[data-instrument="detector"]'));
 await record('02-materiel');
 await click('[data-instrument="detector"]');
 await wait(()=>!G.panel&&op.instrumentRig.items.some(i=>i.id==='detector'&&i.point)&&document.querySelector('#gear-overlay')?.offsetWidth);
 const a=await record('03-detecteur');assert.ok(a.kit);
 const charge=await call(()=>op.arsenal.state.m314BatteryPct);
 await key('KeyO');await wait(()=>op.instruments.note?.why==='analysis');
 const b=await record('04-analyse');assert.equal(b.tracker,false);
 await call(()=>{for(let i=0;i<30;i++)G.space.step(.1);});
 await key('KeyM');await wait(()=>op.player.tracker);
 const after=await call(()=>op.arsenal.state.m314BatteryPct);
 assert.ok(after<=charge);await record('05-m314');
 await key('KeyM');await wait(()=>!op.player.tracker);
 await page.setViewportSize({width:390,height:844});await key('KeyY');
 await wait(()=>document.querySelector('[data-personal-hands]'));
 await record('06-portrait');await click('[data-personal-hands]');
 await wait(()=>document.querySelector('.sheet .list'));
 await record('07-manipulations');
 await key('Escape');await wait(()=>!G.panel);
 await call(()=>q.horizon.save());await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);await init();
 await click('[data-open-horizon]');await click('[data-continue-flight]');
 await wait(()=>G.space?.site&&G.view.frame&&!G.fadeBusy&&document.querySelector('#gear-overlay')?.offsetWidth);
 const c=await record('08-reprise');assert.equal(c.slots[0][1],a.slots[0][1]);
 await kit();await click('[data-instrument="detector"]');
 await wait(()=>!G.panel&&G.space.site.field.instrumentRig.items.every(i=>!i.point));
 const d=await record('09-recuperation');assert.equal(d.slots[0][1],a.slots[0][1]);assert.ok(d.slots[0][2]<=c.slots[0][2]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
