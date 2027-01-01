// Headless Vite test of the bridge chart. Use real pointer events, real
// V223 texture files and the same terrain profile as the flight.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {coordinates,project} from './surface-ink.mjs';
const rad=Math.PI/180;
const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<=tol,`${x} vs ${y} ± ${tol}`);
for(const zoom of [1,2.1,50,5000]){
 const view={lat:zoom===1?0:.45,lon:179.3*rad,zoom};
 for(const [u,v] of [[.03,.12],[.41,.7],[.51,.49],[.99,.98]]){
  const pos=project(view,coordinates(view,u,v),650,325);
  near(pos.x,u*650,1e-5);near(pos.y,v*325,1e-5);
 }
}
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-surface-chart');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks={shots:[]};
const page=await browser.newPage({viewport:{width:720,height:410},hasTouch:true,deviceScaleFactor:1});
page.setDefaultTimeout(45000);
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const base=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/').replace(/^\//,'');
const canvas=page.locator('canvas');
const ready=()=>page.waitForFunction(()=>window.chart?.status().ready);
const status=()=>page.evaluate(()=>chart.status());
const shot=async label=>{
 await ready();await canvas.screenshot({path:resolve(output,label+'.png')});
 checks.shots.push({label,...await status()});
};
const data=()=>page.evaluate(()=>calls);
const count=async()=>await page.evaluate(()=>calls.length);
try{
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.goto(new URL('surface-chart.mjs',process.env.BASE_URL??'http://127.0.0.1:5187/').href);
 await page.evaluate(async base=>{
  const {createSurfaceChart}=await import('/surface-chart.mjs');
  const src=name=>import('/@fs/'+base+name);
  const {solarBody}=await src('game/solar-system.mjs');
  const {prepareEarthMaps,loadEarth}=await src('rendering/solar-maps.mjs');
  const filename=performance.getEntriesByType('resource').find(v=>v.name.includes('game/planet-maps.mjs')).name;
  const {captureEarthRelief,mapWater}=await import(filename);
  await import('/planet-lab.mjs');
  const three=performance.getEntriesByType('resource').find(v=>v.name.includes('/three.js?'));
  const T=await import(three.name),loader=new T.TextureLoader();
  const {EARTH}=await import('/models.mjs');
  await loadEarth(T,u=>loader.loadAsync(u),EARTH);
  if(!await prepareEarthMaps({quality:2}))throw Error('Missing Earth atlas');
  document.body.style.cssText='margin:0;display:grid;place-items:center;min-height:100vh;background:#02130e';
  const canvas=document.createElement('canvas');
  canvas.style.cssText='width:650px;aspect-ratio:2/1;outline:none';
  document.body.replaceChildren(canvas);
  const rad=Math.PI/180,pt=(a,b)=>({lat:a*rad,lon:b*rad});
  const data=window.current={body:solarBody('earth'),...pt(48.85,2.34),yaw:Math.PI/2,
   target:{...pt(35.68,139.72),ok:true},sun:pt(17,-67),quality:2,
   history:[pt(10,-159),pt(19,-118),pt(28,-74),pt(38,-41),pt(48.85,2.34)]};
  window.calls=[];
  window.makeChart=fr=>{
   window.chart=createSurfaceChart(canvas,{fr,onSelect(p){
    calls.push(p);
    data.target={...p,ok:!mapWater(data.body,p.lat,p.lon)&&data.body.landable};
    chart.update(data);
   }});
   chart.update(data);
  };
  window.patch=()=>{
   captureEarthRelief({lat:48.85,lon:2.34,patch(e,s,step,n,grid){
    for(let i=0;i<grid.length;i++)grid[i]=80+31*Math.cos((e-step*(i%n))/170)+16*Math.sin((s-step*Math.floor(i/n))/140);
   }},{n:129,radius:1200});
   chart.update(data);
  };
  window.world=id=>{
   Object.assign(data,{body:solarBody(id),lat:0,lon:0,yaw:0,target:null,history:[],quality:1});
   chart.update(data);
  };
  window.makeChart(true);
 },base);
 await shot('01-terre');assert.ok((await status()).measured);
 checks.headings=await page.evaluate(async()=>{
  const canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
  const x=Math.floor(canvas.width*(.5+current.lon/(2*Math.PI)));
  const y=Math.floor(canvas.height*(.5-current.lat/Math.PI));
  const lit=(dx,dy)=>{
   const d=g.getImageData(x+dx-1,y+dy-1,3,3).data;
   let n=0;
   for(let i=0;i<d.length;i+=4)if(d[i]>152&&d[i]<200&&d[i+1]>224&&d[i+2]>189)n++;
   return n;
  };
  const result=[];
  // +π/2 is west in the actual pilot frame. Check where the filled
  // tip is drawn, independently of any text or compass legend.
  for(const [yaw,dx,dy] of [[0,0,-8],[-Math.PI/2,8,0],[Math.PI,0,8],[Math.PI/2,-8,0]]){
   current.yaw=yaw;chart.update(current);
   await new Promise(resolve=>requestAnimationFrame(resolve));
   result.push([lit(dx,dy),lit(-dx,-dy)]);
  }
  return result;
 });
 for(const [tip,tail] of checks.headings)assert.ok(tip>=4&&tail===0,JSON.stringify(checks.headings));
 const box=await canvas.boundingBox();
 const at=(u,v)=>[box.x+box.width*u,box.y+box.height*v];
 const click=(u,v)=>page.mouse.click(...at(u,v));
 const move=(u,v,opts)=>page.mouse.move(...at(u,v),opts);
 await click(.4,.42);
 assert.equal(await count(),1);
 const selected=(await data())[0];
 near(selected.lon,-36*rad,.02);near(selected.lat,14.4*rad,.02);
 assert.equal(await page.evaluate(()=>current.target.ok),false);
 await move(.7,.82);await shot('02-mer');
 checks.orange=await page.evaluate(()=>{
  const g=document.querySelector('canvas').getContext('2d');
  const d=g.getImageData(243,120,34,34).data;
  let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>228&&d[i+1]>121&&d[i+1]<166&&d[i+2]<94)n++;
  return n;
 });
 assert.ok(checks.orange>15);
 await move(.42,.48);await page.mouse.wheel(0,-420);
 await page.waitForFunction(()=>chart.status().zoom>2);
 await click(.42,.48);
 const second=(await data())[1];
 near(second.lon,-28.8*rad,.016);near(second.lat,3.6*rad,.016);
 const beforeDrag=await status();
 await move(.55,.35);await page.mouse.down();await move(.24,.56,{steps:8});await page.mouse.up();
 const afterDrag=await status();assert.ok(afterDrag.lon>beforeDrag.lon&&afterDrag.lat>beforeDrag.lat);
 assert.equal(await count(),2);
 await page.evaluate(()=>{chart.center(48.85*Math.PI/180,2.34*Math.PI/180);chart.zoom(7/chart.status().zoom);});
 await page.mouse.move(3,3);await shot('03-europe');
 await page.evaluate(()=>{chart.zoom(18000/chart.status().zoom);patch();});
 await shot('04-relief');
 await page.evaluate(()=>{chart.zoom(5/chart.status().zoom);chart.center(.3,Math.PI-.015);});
 await click(.85,.5);assert.ok((await data()).at(-1).lon<0);
 await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
 assert.equal(await count(),4);assert.ok((await data()).at(-1).lon>2.34*rad);
 const k=await status();await page.keyboard.press('Equal');near((await status()).zoom,k.zoom*2);
 await page.keyboard.press('Minus');near((await status()).zoom,k.zoom);
 await move(.37,.45);await page.mouse.down();
 await page.evaluate(()=>{world('mars');world('moon');world('mars');});
 await page.mouse.up();assert.equal(await count(),4);await page.mouse.move(3,3);
 await shot('05-mars');assert.equal((await status()).measured,false);
 await page.evaluate(()=>{world('jupiter');current.target={lat:.23,lon:-1.3,ok:false};chart.update(current);});
 await shot('06-geante');
 await page.evaluate(()=>{
  chart.dispose();chart.dispose();
  document.querySelector('canvas').style.width='320px';
 });
 assert.equal((await status()).closed,true);
 const previous=await count();await canvas.click({position:{x:22,y:63}});assert.equal(await count(),previous);
 await page.setViewportSize({width:350,height:270});
 await page.evaluate(()=>{world('earth');makeChart(false);});await ready();
 assert.equal((await status()).width,320);
 assert.ok((await canvas.getAttribute('aria-label')).includes('Surface chart'));
 const m=await canvas.boundingBox(),finger=(id,u,v)=>({id,x:m.x+u*m.width,y:m.y+v*m.height});
 await page.touchscreen.tap(m.x+160,m.y+80);assert.equal(await count(),previous+1);
 const cdp=await page.context().newCDPSession(page);
 const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 await touch('touchStart',finger(1,.4,.5),finger(2,.6,.5));
 await touch('touchMove',finger(1,.24,.5),finger(2,.76,.5));await touch('touchEnd');
 assert.ok((await status()).zoom>2);assert.equal(await count(),previous+1);
 await touch('touchStart',finger(1,.72,.56));await touch('touchMove',finger(1,.4,.45));await touch('touchEnd');
 assert.equal(await count(),previous+1);
 await touch('touchStart',finger(1,.26,.38));await touch('touchCancel');
 assert.equal(await count(),previous+1);
 await shot('07-mobile');
 await page.evaluate(()=>{chart.center(0,0);chart.zoom(.1);});
 await shot('08-planisphere');
 await page.evaluate(()=>chart.dispose());
 assert.equal(await canvas.getAttribute('tabindex'),null);
 checks.selections=await data();checks.errors=errors;
 await writeFile(resolve(output,'summary.json'),JSON.stringify(checks,null,2));console.log(JSON.stringify(checks));
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
