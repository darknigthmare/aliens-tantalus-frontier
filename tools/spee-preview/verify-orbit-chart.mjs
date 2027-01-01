// Component-level browser journey. Needs the Vite development server.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createStellarAtlas} from '../../src/spee/game/stellar-atlas.mjs';
import {EPOCH_2183 as t} from '../../src/spee/game/orbital-mechanics.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-orbit-chart');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox']});
const errors=[],checks={shots:[],errors},atlas=createStellarAtlas();
const page=await browser.newPage({viewport:{width:720,height:410},deviceScaleFactor:1,hasTouch:true});
page.setDefaultTimeout(45000);
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const base=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/').replace(/^\//,'');
const canvas=page.locator('canvas');
const near=(x,y,d=.00001)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<=d,x+' vs '+y+' ± '+d);
const ready=()=>page.waitForFunction(()=>window.chart?.status().ready);
const status=async()=>{await ready();return page.evaluate(()=>chart.status());};
const calls=()=>page.evaluate(()=>selections);
const pick=async(id,panel='main',label=true)=>{
 const state=await status(),box=await canvas.boundingBox();
 const item=(label?state.labels:state.markers).find(r=>r.id===id&&r.panel===panel);
 assert.ok(item,id+' missing from '+panel+' '+JSON.stringify(state.labels.map(r=>r.name)));
 return [box.x+item.x+(item.w??0)/2,box.y+item.y+(item.h??0)/2];
};
const capture=async label=>{
 const s=await status();
 await canvas.screenshot({path:resolve(output,label+'.png')});
 const sys=atlas.get(s.systemId);
 let max=0;
 for(const mark of s.markers){
  const v=s[mark.panel],p=sys.pos(mark.id,s.stamp);
  near(mark.x,v.x+v.w/2+(p.z-v.u)/v.scale);
  near(mark.y,v.y+v.h/2+(-p.x-v.v)/v.scale);
  max=Math.max(max,Math.hypot(mark.x,mark.y));
 }
 for(const a of s.labels){
  const v=s[a.panel];
  assert.ok(a.x>=v.x&&a.x+a.w<=v.x+v.w&&a.y>=v.y&&a.y+a.h<=v.y+v.h);
  for(const b of s.labels)if(a!==b)assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y);
 }
 assert.ok(max>0&&s.labels.length);
 if(s.targetId&&s.bodyId){
  const a=sys.pos(s.targetId,s.stamp),b=sys.pos(s.bodyId,s.stamp);
  near(s.distanceM,Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),.01);
 }
 checks.shots.push({label,system:s.systemId,mode:s.main.mode,zoom:s.zoom,names:s.labels.map(q=>q.name),
  scaleMpx:s.scaleMpx,distanceM:s.distanceM});
 return s;
};

try{
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.goto(new URL('orbit-chart.mjs',process.env.BASE_URL??'http://127.0.0.1:5187/').href);
 await page.evaluate(async({base,t})=>{
  const {createOrbitChart}=await import('/orbit-chart.mjs');
  const {createStellarAtlas}=await import('/@fs/'+base+'game/stellar-atlas.mjs');
  const atlas=window.atlas=createStellarAtlas(),canvas=document.createElement('canvas');
  document.body.style.cssText='margin:0;display:grid;place-items:center;min-height:100vh;background:#02130e';
  canvas.style.cssText='width:650px;aspect-ratio:2/1;outline:none';
  document.body.replaceChildren(canvas);
  window.selections=[];window.portCalls=0;
  window.makeChart=fr=>{
   window.chart=createOrbitChart(canvas,{fr,onPort:()=>portCalls++,onSelect:id=>{
    if(current.system.body(id).kind==='star')throw Error('Star is not a destination');
    selections.push(id);current.targetId=id;chart.update(current);
   }});
  };
  window.system=(id,bodyId=null,targetId=null,quality=2)=>{
   window.current={system:atlas.get(id),stamp:t,bodyId,targetId,quality};
   chart.update(current);
  };
  makeChart(true);system('sol','earth','mars');
 },{base,t});
 checks.layouts=await page.evaluate(async stamp=>{
  const {orbitModel,updateOrbits,chartPanels,fitSystem,fitBody}=await import('/orbit-plane.mjs');
  const {drawOrbitChart}=await import('/orbit-ink.mjs');
  const probe=document.createElement('canvas'),g=probe.getContext('2d',{alpha:false});
  const result={count:0,labels:0,missing:[],overlaps:[]};
  const failed=q=>{if(result.overlaps.length<12)result.overlaps.push(q);};
  for(const w of [320,650]){
   probe.width=w;probe.height=w/2;
   const panels=chartPanels(w,w/2);
   for(const id of [...atlas.named.map(r=>r.id),'8001-7FFD-80A1']){
    const model=orbitModel(atlas.get(id));updateOrbits(model,stamp);
    const cases=id==='sol'?[null,...model.rows.slice(1)]:[null];
    for(const row of cases){
     const camera=row?fitBody(model,row,panels.main):fitSystem(model,panels.main);
     const targetId=row?.id??model.system.home?.id;
     const scene=drawOrbitChart(g,{panels,model,camera,quality:0,fr:w===650,bodyId:id==='sol'?'earth':null,targetId});
     result.count++;result.labels+=scene.labels.length;
     if(!scene.labels.some(l=>l.id===targetId))result.missing.push([id,w,targetId]);
     for(const a of scene.labels){
      const v=scene[a.panel];
      if(a.x<v.x||a.x+a.w>v.x+v.w||a.y<v.y||a.y+a.h>v.y+v.h)failed([id,w,a.id]);
      for(const b of scene.labels)if(a!==b&&a.x+a.w>b.x&&b.x+b.w>a.x&&a.y+a.h>b.y&&b.y+b.h>a.y)
       failed([id,w,a.id,b.id]);
     }
    }
   }
  }
  return result;
 },t);
 assert.deepEqual(checks.layouts.overlaps,[]);
 assert.deepEqual(checks.layouts.missing,[]);
 const first=await capture('01-sol');
 assert.equal(first.inset.mode,'inner');assert.ok(first.distanceM>2e11&&first.distanceM<3e11);
 assert.ok((await canvas.getAttribute('aria-label')).includes('Carte orbitale'));
 await page.mouse.click(...await pick('sun'));assert.equal((await calls()).length,0);
 await page.mouse.click(...await pick('venus','inset'));assert.deepEqual(await calls(),['venus']);
 const before=await status();
 await page.evaluate(()=>{current.stamp+=86400*46;chart.update(current);});
 const later=await status();
 const venus=s=>s.markers.find(q=>q.panel==='inset'&&q.id==='venus');
 assert.ok(Math.hypot(venus(before).x-venus(later).x,venus(before).y-venus(later).y)>8);
 await page.mouse.move(2,2);
 await page.keyboard.press('d');const inner=await capture('02-interieur');assert.equal(inner.main.mode,'inner');
 await page.keyboard.press('Home');assert.equal((await status()).zoom,1);
 const box=await canvas.boundingBox(),p=(x,y)=>[box.x+x,box.y+y];
 const onMap=(view,x,y)=>[view.u+(x-view.x-view.w/2)*view.scale,view.v+(y-view.y-view.h/2)*view.scale];
 const overview=await status();
 await canvas.evaluate(el=>el.addEventListener('wheel',e=>{
  const r=el.getBoundingClientRect();
  window.pivot=[e.clientX-r.left,e.clientY-r.top];
 },{once:true}));
 await page.mouse.move(...p(122,127));await page.mouse.wheel(0,-510);
 await page.waitForFunction(()=>chart.status().zoom>2);
 const at=await page.evaluate(()=>pivot),pivot=onMap(overview.main,...at);
 const wheel=await status(),anchored=onMap(wheel.main,...at);
 near(anchored[0],pivot[0],2);near(anchored[1],pivot[1],2);
 await page.mouse.move(...p(220,140));await page.mouse.down();await page.mouse.move(...p(170,170),{steps:6});await page.mouse.up();
 const drag=await status();near(drag.main.u-wheel.main.u,50*drag.scaleMpx,2);near(drag.main.v-wheel.main.v,-30*drag.scaleMpx,2);
 assert.equal((await calls()).length,1);
 await page.keyboard.press('Equal');near((await status()).zoom,drag.zoom*2);
 await page.keyboard.press('Minus');near((await status()).zoom,drag.zoom);
 await page.keyboard.press('Shift+ArrowLeft');assert.ok((await status()).main.u<drag.main.u);
 await page.mouse.move(2,2);
 await page.evaluate(async({base,t})=>{
  const {makeOrbitalSites}=await import('/@fs/'+base+'game/orbital-sites.mjs');
  const {formation}=await import('/@fs/'+base+'game/carrier-route.mjs');
  system('sol','earth','earth');
  const area=makeOrbitalSites(current.system,current.system.home);
  const orbit=area.orbit,offset=formation(orbit,t,{x:0,y:0,z:0}).r;
  current.port={orbit,offset,code:area.get('port').code};
  chart.update(current);chart.center('earth');
 },{base,t});
 const viewPort=await status();assert.ok(!viewPort.controls.some(q=>q.action==='port'));
 await page.evaluate(scale=>chart.zoom(scale/92000),viewPort.scaleMpx);
 const service=await capture('02b-port');
 const pickPort=service.controls.find(q=>q.action==='port'&&q.w===24);
 assert.ok(pickPort,'Missing port marker on the Earth approach');
 const delta=await page.evaluate(()=>current.port.offset),v=service.main;
 near(pickPort.x+12,v.x+v.w/2+delta.z/v.scale,1e-4);near(pickPort.y+12,v.y+v.h/2-delta.x/v.scale,1e-4);
 await page.mouse.click(...p(pickPort.x+12,pickPort.y+12));
 assert.equal(await page.evaluate(()=>portCalls),1);assert.equal((await calls()).length,1);
 await page.evaluate(()=>{system('sol','earth','europa');chart.center('jupiter');});
 const j=await capture('03-jupiter');assert.equal(j.main.anchor,'jupiter');assert.equal(j.main.mode,'moons');
 await page.mouse.dblclick(...await pick('europa','main',false));
 assert.equal((await calls()).at(-1),'europa');assert.equal((await status()).main.anchor,'europa');
 await page.mouse.move(2,2);
 const europe=await capture('04-europe');
 assert.ok(europe.bearings.some(x=>x.id==='earth'));
 await page.keyboard.press('Home');await page.keyboard.press('BracketRight');
 const choice=(await status()).focusId;assert.ok(choice&&choice!=='sun');
 await page.keyboard.press('Enter');assert.equal((await calls()).at(-1),choice);
 await page.keyboard.press('ArrowLeft');const next=(await status()).focusId;
 assert.ok(next&&next!==choice);await page.keyboard.press('Space');assert.equal((await calls()).at(-1),next);
 await page.keyboard.press('f');assert.equal((await status()).main.anchor,next);
 await page.evaluate(()=>{system('sol','earth','moon');chart.center('earth');});
 await capture('05-terre');
 const n=(await calls()).length;
 await page.mouse.move(...p(210,160));await page.mouse.down();
 await page.evaluate(()=>system('OR-11','OR-11','OR-11-m0'));
 await page.mouse.up();assert.equal((await calls()).length,n);await page.mouse.move(2,2);
 const ophir=await capture('06-ophir');assert.equal(ophir.zoom,1);
 await page.evaluate(()=>{system('sol');system('OR-38');system('8001-7FFD-80A1');});
 const generated=await capture('07-procedural');assert.equal(generated.bodyId,null);
 await page.evaluate(()=>{chart.dispose();chart.dispose();makeChart(false);system('trappist-1');});
 await capture('08-trappist');
 await page.evaluate(()=>{system('sol','earth','mars',0);document.querySelector('canvas').style.width='320px';});
 await page.setViewportSize({width:350,height:265});
 await page.waitForFunction(()=>chart.status().width===320);
 const mobile=await capture('09-mobile');assert.equal(mobile.inset,null);
 assert.ok((await canvas.getAttribute('aria-label')).includes('Orbit chart'));
 const m=await canvas.boundingBox(),finger=(id,x,y)=>({id,x:m.x+x,y:m.y+y});
 const touch=(x,y)=>page.touchscreen.tap(m.x+x,m.y+y);
 const detail=mobile.controls.find(c=>c.action==='detail');
 await touch(detail.x+detail.w/2,detail.y+detail.h/2);
 assert.equal((await status()).main.mode,'inner');
 await page.touchscreen.tap(...await pick('earth'));assert.equal((await calls()).at(-1),'earth');
 const beforePinch=await capture('10-mobile-inner');
 const client=await page.context().newCDPSession(page);
 const cdp=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
 await cdp('touchStart',finger(1,124,80),finger(2,196,80));
 await cdp('touchMove',finger(1,80,80),finger(2,240,80));await cdp('touchEnd');
 assert.ok((await status()).zoom>1.8*beforePinch.zoom);
 const fingerBefore=await status();
 await cdp('touchStart',finger(1,164,92));await cdp('touchMove',finger(1,114,82));await cdp('touchEnd');
 assert.ok((await status()).main.u>fingerBefore.main.u);
 await cdp('touchStart',finger(1,131,82));await cdp('touchCancel');
 assert.equal((await calls()).length,n+1);
 await page.evaluate(()=>{chart.center('sun');chart.zoom(0);chart.zoom(NaN);});
 assert.equal((await status()).zoom,1);
 await page.evaluate(()=>{system('sol','earth','sun');chart.center('missing');});
 assert.equal((await status()).targetId,null);
 await page.evaluate(()=>{document.querySelector('canvas').style.display='none';});
 await page.waitForFunction(()=>chart.status().width===0);
 await page.evaluate(()=>{
  system('sol','earth','titan',2);chart.center('saturn');
  const canvas=document.querySelector('canvas');canvas.style.display='';canvas.style.height='224px';
 });
 const saturn=await capture('11-saturn');
 assert.equal(saturn.main.anchor,'saturn');
 assert.ok(saturn.labels.some(l=>l.id==='titan'));
 await page.evaluate(()=>chart.dispose());
 assert.equal(await canvas.getAttribute('tabindex'),null);
 await touch(155,76);assert.equal((await calls()).length,n+1);
 checks.selections=await calls();assert.deepEqual(errors,[]);
 await writeFile(resolve(output,'summary.json'),JSON.stringify(checks,null,2));
 console.log(JSON.stringify(checks));
}finally{await browser.close();}
