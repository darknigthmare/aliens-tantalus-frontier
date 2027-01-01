// Command station smoke test on an isolated trial, with real WebGL textures.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-apc');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:695},hasTouch:true}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
page.setDefaultTimeout(150000);
const view=async(width,height)=>{
 await page.setViewportSize({width,height});
 await page.waitForFunction(([w,h])=>Math.abs(window.__SPEE_QA.camera.aspect-w/h)<.001,[width,height]);
};
const read=()=>page.evaluate(()=>window.__SPEE_QA.G.patrol.post.read());
const shot=async label=>{
 const details=await page.evaluate(()=>{
  const {G,camera}=window.__SPEE_QA,sim=G.patrol,post=sim.post.read();
  const rect=e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),e.scrollWidth-e.clientWidth];};
  const dashboard=Object.fromEntries(['.apc-head','.apc-roster','.apc-dock','.apc-drawer','.apc-map canvas'].map(sel=>[sel,rect(document.querySelector(sel))]));
  const feeds=G.view.bridges.get(sim.post.unit).feeds.map(f=>[f.live,f.m.uniforms.mode.value,f.m.uniforms.strength.value]);
  return {dashboard,feeds,role:sim.role(),fov:camera.fov,selected:post.selected,page:post.page,command:post.history.at(-1),samples:window.postCaptures.length};
 });
 results[label]=details;
 await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:92,timeout:90000});console.log(label,details.fov,details.page,details.feeds.map(a=>a[0]),details.dashboard);
 return details;
};
const click=(selector,touch=false)=>touch?page.locator(selector).tap():page.locator(selector).click();
const step=(seconds=0,frames=1)=>page.evaluate(([dt,frames])=>window.advancePost(dt,frames),[seconds,frames]);
const key=async(code,op,value)=>{
 await page.evaluate(()=>window.__SPEE_QA.G.panel=null);
 await page.keyboard.press(code);
 await page.waitForFunction(([k,v])=>window.__SPEE_QA.G.patrol.post.state[k]===v,[op,value],{timeout:10000});
 await page.evaluate(()=>window.__SPEE_QA.G.panel='photo');
};
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();
 await click('[data-open-pool]');await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await click('[data-launch-patrol]');
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol;
  q.G.panel='photo';
  window.postCaptures=[];
  const render=q.renderer.render.bind(q.renderer);
  q.renderer.render=(scene,camera)=>{
   if(camera?.name==='apc-helmet-optics'){
    window.postCaptures.push({eye:camera.position.toArray(),target:q.renderer.getRenderTarget()?.texture.uuid});
   }
   return render(scene,camera);
  };
  window.advancePost=(seconds=0,frames=1)=>{
   for(let j=0;j<Math.ceil(seconds*10);j++)p.step(.1);
   for(const event of [...p.drain(),...p.field?.drain()??[]])q.G.view.event(event);
   for(let j=0;j<frames;j++)q.G.view.update(.052,{fov:74,shakeOn:false,viewPitch:0,viewYaw:0});
   q.flight.panel.update(true);q.draw();
  };
  for(const [action,arg,seconds] of [['cargo',null,0],['board',null,26],['go',null,47],['cargo',null,20],['leave',null,4],['walkTo','apc',8]]){
   const r=p.command(action,arg??undefined);if(!r.ok)throw Error(action+' '+r.reason);
   for(let j=0;j<seconds*10;j++)p.step(.1);
  }
  const seat=q.flight.send('seat',2);if(!seat.ok)throw Error(seat.reason);
  window.advancePost(4,3);
 });
 await page.waitForSelector('.apc-console:not([hidden])');
 await shot('01-intercom');
 await click('[data-post-order="sweep"]');await step(12,15);
 const ready=await shot('02-sweep');
 const roster=(await read()).crew.length;assert.equal(ready.feeds.length,4);assert.equal(roster,4);
 assert.ok(ready.feeds.every(([live,mode,strength],n)=>n<roster?live&&mode===2&&strength>.8:!live));
 const captures=await page.evaluate(()=>window.postCaptures);
 assert.equal(new Set(captures.map(c=>c.target)).size,roster);
 assert.ok(new Set(captures.map(c=>c.eye.join())).size>=roster);
 const first=(await read()).crew[0].id;
 const screen=await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol,m=q.G.view.bridges.get(p.post.unit).feeds[1].screen;
  const pt=m.getWorldPosition(m.position.clone()).project(q.camera);
  return [(pt.x*.5+.5)*innerWidth,(.5-pt.y*.5)*innerHeight];
 });
 await page.touchscreen.tap(...screen);assert.equal((await read()).index,1);
 await click('[data-post-id="all"]');
 await key('ArrowRight','selected',first);await key('KeyZ','focus',true);await step(.2,7);
 const zoom=await shot('03-focus');assert.ok(zoom.fov<ready.fov);
 await click('[data-post="focus"]');await click('[data-post="map"]');await step(.1,2);
 const map=page.locator('.apc-map canvas'),size=await map.boundingBox();
 await map.tap({position:{x:size.width*.61,y:size.height*.34}});
 const marker=(await read()).mark;assert.ok(marker);
 await click('[data-post-order="sweep"]',true);await step(11,5);
 const moved=await read(),marine=moved.crew[0];assert.ok(Math.hypot(marine.x-marker.x,marine.z-marker.z)<.65);
 await shot('04-map');
 await click('[data-post="systems"]');await step(.1,2);await shot('05-systems');
 await click('[data-post="log"]');await step(.1,2);await shot('06-log');
 await click('[data-post="bio"]');await step(.1,2);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  const input={forward:0,side:0};
  q.flight.mapInput(input,{hit:()=>false,down:()=>false,P:()=>false,H:n=>n===15});
  q.flight.mapInput(input,{hit:()=>false,down:()=>false,P:()=>false,H:n=>n===10});
 });
 const pad=await read();assert.equal(pad.index,1);assert.ok(pad.focus);
 const sensorHealth=await page.evaluate(()=>{
  const p=window.__SPEE_QA.G.patrol,v=p.body(),x=v.systems.sensors;
  v.systems.sensors=0;return x;
 });
 await step(.5,4);const lost=await shot('07-link-down');
 assert.ok(lost.feeds.every(([live,mode,strength])=>!live&&mode===1&&strength===0));
 await page.evaluate(x=>window.__SPEE_QA.G.patrol.body().systems.sensors=x,sensorHealth);
 await click('[data-post-id="all"]');await step(.5,15);
 await view(390,844);await step(.1,2);await shot('08-mobile');
 await click('[data-post="map"]',true);await step(.1,2);await shot('09-mobile-map');
 await click('[data-post="bio"]',true);
 await view(844,390);await step(.1,2);await shot('10-landscape');
 await click('[data-post-order="rally"]',true);await step(15,3);
 assert.ok((await read()).crew.every(m=>m.aboard==='apc'));
 await click('[data-post="driver"]',true);await step(4,2);
 assert.ok(await page.locator('.apc-console').isHidden());
 assert.equal(await page.evaluate(()=>window.__SPEE_QA.G.patrol.role()),'driver');
 for(const d of Object.values(results)){
  for(const name of ['.apc-head','.apc-roster','.apc-dock'])assert.ok(d.dashboard[name][4]<2);
 }
 assert.deepEqual(await saves(),initial);assert.deepEqual(errors,[]);
 console.log('APC command passed');
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
