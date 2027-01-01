// Vite-only. Decode the actual V223 files, use them in the game stage,
// and measure CPU sampling separately from rendering or network time.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-solar-maps');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],requests=[];
const page=await browser.newPage({viewport:{width:896,height:504}});
page.setDefaultTimeout(90000);
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
page.on('request',r=>{if(/earth-(?:data|night|day)\.(?:png|webp)(?:\?|$)/.test(r.url()))requests.push(r.url().split('/').at(-1));});
const base=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/').replace(/^\//,'');
try{
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.goto(new URL('planet-lab.mjs',process.env.BASE_URL??'http://127.0.0.1:5187/').href);
 const result=await page.evaluate(async base=>{
  const {planetLab}=await import('/planet-lab.mjs');
  const channels={base,tiles:'rendering/planet-tiles.mjs',sky:'rendering/sky-shells.mjs',terrain:'game/planet-terrain.mjs',
   solar:'game/solar-system.mjs',layers:'game/air-layers.mjs'};
  const lab=window.lab=await planetLab(channels,{worker:false});
  const {EARTH}=await import('/models.mjs');
  const {loadEarth,prepareEarthMaps}=await import('/@fs/'+base+'rendering/solar-maps.mjs');
  const resource=performance.getEntriesByType('resource').find(v=>v.name.includes('game/planet-maps.mjs'));
  const api=await import(resource?.name??'/@fs/'+base+'game/planet-maps.mjs');
  const {mapMemory,mapRevision,mapTexture,mapTextureLand,mapTextureNight,mapColor,mapWater,mapHeight,mapLights}=api;
  const {solarBody,solarPosition,SOLAR_SYSTEM}=await import('/@fs/'+base+'game/solar-system.mjs');
  const earth=solarBody('earth'),loader=new lab.T.TextureLoader(),before=await prepareEarthMaps(),tiers=[];
  const now=()=>performance.now();
  let downloads=0;
  const load=u=>{downloads++;return loader.loadAsync(u);};
  await loadEarth(lab.T,load,EARTH);
  let hash=0;
  for(const quality of [0,1,2]){
   const t=now();
   if(!await prepareEarthMaps({quality}))throw Error('Missing Earth texture');
   const ms=now()-t,rev=mapRevision(earth);
   await loadEarth(lab.T,load,EARTH);await prepareEarthMaps({quality});
   if(!rev||mapRevision(earth)!==rev)throw Error('Tier cache miss');
   const day=mapTexture(earth),land=mapTextureLand(earth),night=mapTextureNight(earth);
   const costs=[],motion=[];
   for(let j=0;j<4;j++){
    const t0=now();
    for(let i=0;i<50000;i++){
     const a=((i*577)%4096-2048)*Math.PI/4096,b=((i*871)%8192-4096)*Math.PI/4096;
     hash+=mapColor(earth,a,b)+mapHeight(earth,a,b)+mapLights(earth,a,b)+Number(mapWater(earth,a,b));
    }
    const t1=now();
    for(let i=0;i<100;i++)for(const target of SOLAR_SYSTEM.bodies)hash+=solarPosition(target,5787979200+i).x*1e-8;
    const t2=now();
    if(j){costs.push(t1-t0);motion.push((t2-t1)/100);}
   }
   tiers.push({quality,ms,rev,widths:[day.width,land.width,night.width],...mapMemory(),ms50k:costs,ms61bodies:motion});
  }
  const places={atlantic:[15,-38],sahara:[23,11],himalaya:[27.99,86.92],tibet:[31,89],andes:[-18,-68],
   tokyo:[35.68,139.72],paris:[48.85,2.34],sydney:[-33.87,151.2],greenland:[72,-40],arctic:[90,22]};
  const samples={};
  for(const [name,[a,b]] of Object.entries(places)){
   const lat=a*Math.PI/180,lon=b*Math.PI/180;
   samples[name]={water:mapWater(earth,lat,lon),heightM:mapHeight(earth,lat,lon),color:mapColor(earth,lat,lon),light:mapLights(earth,lat,lon)};
  }
  const g=lab.renderer.getContext(),s=g.getExtension('WEBGL_debug_renderer_info');
  return {before,downloads,tiers,samples,hash,gpu:s?g.getParameter(s.UNMASKED_RENDERER_WEBGL):'WebGL2'};
 },base);
 const views=[];
 for(const [name,lat,lon,heightM,pitch,sun] of [
  ['orbit',38,14,8500000,-1.47,[-.7,.64,-.25]],
  ['andes',-18,-68,75000,-.66,[-.83,.38,-.3]],
  ['night',42,9,1800000,-1.28,[.08,-1,.17]]]){
  const view=await page.evaluate(async({lat,lon,heightM,pitch,sun})=>{
   const args={body:'earth',lat:lat*Math.PI/180,lon:lon*Math.PI/180,heightM,pitch,quality:2,speedMps:0,
    sun:new lab.T.Vector3(...sun).normalize()};
   lab.draw(args);
   for(let i=0;i<24;i++){
    const settled=lab.draw();
    if(i>2&&!settled.tiles?.pending)break;
    await new Promise(resolve=>requestAnimationFrame(resolve));
   }
   const last=lab.draw(),g=lab.renderer.getContext(),rgb=new Uint8Array(4);
   g.readPixels(448,252,1,1,g.RGBA,g.UNSIGNED_BYTE,rgb);
   return {ground:last.ground,calls:last.calls,triangles:last.triangles,rgb:[...rgb],gl:g.getError()};
  },{lat,lon,heightM,pitch,sun});
  views.push({name,...view});
  await page.screenshot({path:resolve(output,name+'.jpg'),type:'jpeg',quality:92});
 }
 await page.evaluate(()=>lab.dispose());
 const summary={...result,views,requests,errors};
 await writeFile(resolve(output,'summary.json'),JSON.stringify(summary,null,2));
 console.log(JSON.stringify(summary));
 assert.deepEqual(errors,[]);assert.equal(result.before,false);assert.equal(result.downloads,3);
 assert.equal(requests.filter(u=>!u.includes('?')).length,3);
 assert.deepEqual(result.tiers.map(t=>t.widths),[[1024,2048,1024],[2048,2048,2048],[4096,2048,2048]]);
 assert.deepEqual(result.tiers.map(t=>t.globalBytes),[8912896,16777216,41943040]);
 assert.equal(new Set(result.tiers.map(t=>t.rev)).size,3);
 const {atlantic,himalaya,tibet,greenland,andes,paris,tokyo,sahara}=result.samples;
 assert.ok(atlantic.water&&!sahara.water&&atlantic.heightM===0);
 assert.ok(himalaya.heightM>3500&&tibet.heightM>3000&&greenland.heightM>1200&&andes.heightM>1800);
 assert.ok(tokyo.light>atlantic.light&&paris.light>atlantic.light);
 assert.ok(Math.abs(views[1].ground-andes.heightM)<.001);
 for(const v of views)assert.ok(v.calls>0&&v.triangles>0&&v.gl===0);
}finally{await browser.close();}
