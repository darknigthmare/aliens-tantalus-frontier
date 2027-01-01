// Offline by default. SPEE_LIVE_DEM=1 uses public Terrarium elevations
// for one fixed test location in Paris. The second profile receives
// only the JSON save. It has no tile cache and no remote access.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {tile} from '../../scripts/fixtures/flight-relief-v226.mjs';
import {SOURCES} from '../../src/spee/earth/sources.mjs';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-flight-relief');
await mkdir(output,{recursive:true});
const live=process.env.SPEE_LIVE_DEM==='1',relay=process.env.SPEE_RELAY_DEM==='1';
const host=process.env.BASE_URL??'http://127.0.0.1:5187/';
const source=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/').replace(/^\//,'');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],requests=[],provenance=new Set();
let offline=false,blocked=0;
const checks={mode:live?relay?'Terrarium via Node':'Terrarium':'fixture',requests,errors};
async function open(storageState){
 const context=await browser.newContext({storageState,viewport:{width:720,height:410},deviceScaleFactor:1});
 const page=await context.newPage();page.setDefaultTimeout(50000);
 page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
 page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.route('**/*',async r=>{
  const request=r.request(),url=request.url();
  if(!url.startsWith('https://'))return r.fallback();
  if(offline){blocked++;return r.abort('internetdisconnected');}
  const tileUrl=SOURCES.relief.tile+'/14/';
  assert.ok(url.startsWith(tileUrl)&&/^\d+\/\d+\.png$/.test(url.slice(tileUrl.length)),url);
  const headers=request.headers();
  assert.ok(!headers.referer&&!headers.cookie);
  requests.push(url.slice(tileUrl.length));
  if(live&&!relay)return r.continue();
  let body;
  if(live){
   const response=await fetch(url,{headers:{Origin:new URL(host).origin},credentials:'omit',referrerPolicy:'no-referrer'});
   assert.equal(response.status,200);assert.equal(response.headers.get('access-control-allow-origin'),'*');
   provenance.add(response.headers.get('x-amz-meta-x-imagery-sources')??'Terrarium');
   body=Buffer.from(await response.arrayBuffer());
  }else{
   const [x,y]=url.slice(tileUrl.length,-4).split('/').map(Number);
   body=Buffer.from(tile(x,y,(i,j)=>83+17*Math.cos(i/25)+11*Math.sin(j/21)));
  }
  return r.fulfill({status:200,body,contentType:'image/png',headers:{'access-control-allow-origin':'*'}});
 });
 await page.goto(new URL('surface-chart.mjs',host).href);
 return page;
}
async function boot(page){
 await page.evaluate(async root=>{
  const {createSurfaceChart}=await import('/surface-chart.mjs');
  const src=name=>{
   const loaded=performance.getEntriesByType('resource').find(v=>v.name.includes('src/spee/'+name+'.mjs'));
   return import(loaded?.name??'/@fs/'+root+name+'.mjs');
  };
  const maps=await src('game/planet-maps');
  const {createFlightRelief}=await src('earth/flight-relief');
  const {createSpaceFlight,assessAim,findSafeAim}=await src('game/space-flight');
  const {solarBody}=await src('game/solar-system');
  const {prepareEarthMaps,loadEarth}=await src('rendering/solar-maps');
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
  const rad=Math.PI/180,point={lat:48.8867*rad,lon:2.3432*rad,yaw:0};
  const body=solarBody('earth'),options={systemId:'sol',bodyId:'earth'};
  const data={body,lat:point.lat-.00009,lon:point.lon-.00012,yaw:-.7,
   target:assessAim(body,point),sun:{lat:.15,lon:-.15},quality:2};
  const chart=createSurfaceChart(canvas,{fr:true});
  chart.update(data);chart.center(point.lat,point.lon);chart.zoom(15000);
  const progress=[],relief=createFlightRelief({quality:2,onStep:x=>progress.push(x)});
  const sample=()=>maps.mapHeight(body,point.lat,point.lon);
  const refresh=()=>{
   data.target=assessAim(body,point);chart.update(data);
   return {revision:maps.mapRevision(body),height:sample(),target:data.target};
  };
  const contacts=f=>{
   const pose=q=>[q.x,q.y,q.z,q.yaw];
   return [pose(f.site.state.main),pose(f.site.state.apc),pose(f.site.field.player)];
  };
  window.qa={point,body,options,chart,relief,progress,refresh,contacts,createSpaceFlight,findSafeAim};
 },source);
}
async function shot(page,name){
 await page.waitForFunction(()=>qa.chart.status().ready);
 await page.locator('canvas').screenshot({path:resolve(output,name+'.png')});
 return page.evaluate(()=>{
  const canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
  const pixels=g.getImageData(0,0,canvas.width,canvas.height).data;
  let sum=0;for(let i=0;i<pixels.length;i+=4)sum+=pixels[i]+pixels[i+1]*3+pixels[i+2]*7;
  return sum;
 });
}

try{
 const page=await open();await boot(page);
 checks.base=await page.evaluate(()=>qa.refresh());
 checks.baseImage=await shot(page,'01-atlas');
 assert.equal(requests.length,0);
 checks.loaded=await page.evaluate(async()=>{
  const {point,relief,progress,refresh}=qa;
  const result=await relief.request(point);
  const staged=refresh(),applied=relief.apply();
  return {result,staged,applied,progress,after:refresh()};
 });
 assert.ok(checks.loaded.result.ok,JSON.stringify({requests,live,relay,...checks.loaded}));
 assert.deepEqual(checks.loaded.staged,checks.base);
 assert.ok(checks.loaded.applied);assert.equal(checks.loaded.after.revision,checks.base.revision+1);
 assert.ok(checks.loaded.after.height>25&&checks.loaded.after.height<200);
 assert.equal(checks.loaded.result.source,'network');
 checks.gridImage=await shot(page,'02-relief');assert.notEqual(checks.gridImage,checks.baseImage);
 await page.evaluate(()=>qa.chart.zoom(5000/qa.chart.status().zoom));
 checks.extentImage=await shot(page,'03-perimetre');
 checks.landed=await page.evaluate(()=>{
  const {options,point,body,relief,contacts,findSafeAim,createSpaceFlight}=qa;
  const area=findSafeAim(body,point,{apc:true,wide:false});
  if(!area?.apcReady||!relief.used(area))throw Error('No local site');
  const f=createSpaceFlight(options);
  if(!f.command('target',area).ok||!f.command('approach').ok)throw Error('Approach rejected');
  for(let i=0;i<5000&&!f.site;i++)f.step(.1);
  if(!f.site?.command('deploy').ok)throw Error('APC not available');
  for(let i=0;i<420;i++)f.step(.05);
  if(!f.site.command('leave').ok)throw Error('Marine locked');
  for(let i=0;i<25;i++)f.step(.05,{forward:1,yaw:.33});
  for(let i=0;i<15;i++)f.step(.05,{yaw:.33});
  const checkpoint={...f.checkpoint(),relief:relief.checkpoint()};
  localStorage.setItem('test.spee.relief',JSON.stringify(checkpoint));
  const result={contacts:contacts(f),role:f.site.state.role,area,
   bytes:JSON.stringify(checkpoint.relief).length*2,phase:f.site.cargo.state.phase};
  f.dispose();relief.dispose();qa.chart.dispose();
  return result;
 });
 assert.equal(checks.landed.role,'marine');assert.equal(checks.landed.phase,'deployed');
 assert.ok(checks.landed.bytes<=90000);
 const saved=await page.context().storageState();
 offline=true;
 await page.reload();await boot(page);
 checks.revisited=await page.evaluate(async()=>{
  const result=await qa.relief.request(qa.point);
  qa.relief.apply();
  return {result,after:qa.refresh()};
 });
 assert.equal(checks.revisited.result.source,'cache');
 assert.equal(checks.revisited.after.height,checks.loaded.after.height);
 await page.context().close();
 const fresh=await open(saved);await boot(fresh);
 checks.offline=await fresh.evaluate(async()=>{
  const {options,relief,contacts,createSpaceFlight}=qa;
  const checkpoint=JSON.parse(localStorage.getItem('test.spee.relief'));
  const databases=(await indexedDB.databases()).map(row=>row.name);
  if(!relief.restore(checkpoint.relief))throw Error('Relief rejected');
  const f=createSpaceFlight(options,checkpoint);
  const result={databases,contacts:contacts(f),role:f.site.state.role,phase:f.site.cargo.state.phase,
   after:qa.refresh(),source:relief.status().active.source};
  f.dispose();return result;
 });
 assert.equal(checks.offline.databases.includes('uscm.spee.earth'),false);
 assert.deepEqual(checks.offline.contacts,checks.landed.contacts);
 assert.equal(checks.offline.role,'marine');assert.equal(checks.offline.phase,'deployed');
 assert.equal(checks.offline.source,'save');assert.equal(checks.offline.after.height,checks.loaded.after.height);
 checks.restoredImage=await shot(fresh,'04-reprise');assert.equal(checks.restoredImage,checks.gridImage);
 assert.equal(blocked,0);assert.deepEqual(errors,[]);
 checks.blocked=blocked;checks.provenance=[...provenance];
 await writeFile(resolve(output,'summary.json'),JSON.stringify(checks,null,2));
 console.log(JSON.stringify(checks));
}finally{await browser.close();}
