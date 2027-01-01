// WebGL2 terrain probe. Use a single deterministic view sequence with the
// direct material, with paging, and after GPU context reconstruction.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/planet-pages');
const enabled=process.env.SPEE_PAGES!=='0',shots=process.env.SPEE_CAPTURE_ONLY==='1';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks={enabled,shots:[]};
const viewport=shots?{width:848,height:477}:{width:384,height:216};
const page=await browser.newPage({viewport});
page.setDefaultTimeout(220000);
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const base=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/').replace(/^\//,'');
try{
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.goto(new URL('planet-lab.mjs',process.env.BASE_URL??'http://127.0.0.1:5187/').href);
 checks.init=await page.evaluate(async({base,enabled})=>{
  performance.setResourceTimingBufferSize(4000);
  const {planetLab}=await import('/planet-lab.mjs'),start=performance.now();
  const channels={base,tiles:'rendering/planet-tiles.mjs',terrain:'game/planet-terrain.mjs',solar:'game/solar-system.mjs',layers:'game/air-layers.mjs'};
  window.lab=await planetLab(channels,{worker:false});
  const g=lab.renderer.getContext(),s=g.getExtension('WEBGL_debug_renderer_info');
  const pixel=new Uint8Array(4);window.flush=()=>g.readPixels(1,1,1,1,g.RGBA,g.UNSIGNED_BYTE,pixel);
  const {EARTH}=await import('/models.mjs');
  const {prepareEarthMaps,loadEarth}=await import('/@fs/'+base+'rendering/solar-maps.mjs');
  await loadEarth(lab.T,url=>new lab.T.TextureLoader().loadAsync(url),EARTH);
  const maps=await prepareEarthMaps({quality:2});
  const moduleUrl=name=>performance.getEntriesByType('resource').find(v=>v.name.includes(name+'.mjs'))?.name;
  window.atlas=await import(moduleUrl('planet-maps')??'/@fs/'+base+'game/planet-maps.mjs');
  window.globe=await import(moduleUrl('globe-view')??'/@fs/'+base+'rendering/globe-view.mjs');
  const ready=performance.now(),first=lab.draw({body:'earth',lat:.7933,lon:.1106,heightM:45000,speedMps:7800,quality:2,texturePages:enabled});
  flush();
  window.refine=async()=>{
   let attempts=0,stats=lab.stage.tiles.stats();
   while((stats.pending||stats.pages?.pending||stats.pages?.fading)&&++attempts<260){
    await new Promise(resolve=>setTimeout(resolve,7));
    lab.f.time+=1/60;lab.stage.update(lab.f);
    stats=lab.stage.tiles.stats();
   }
   if(attempts>=260)throw Error('Unsettled terrain '+JSON.stringify(stats.pages));
   return stats;
  };
  return {first,maps,atlas:atlas.mapMemory(),startupMs:ready-start,initialFrameMs:performance.now()-ready,
   three:lab.T.REVISION,webgl:g.getParameter(g.VERSION),layers:g.getParameter(g.MAX_ARRAY_TEXTURE_LAYERS),
   timer:!!g.getExtension('EXT_disjoint_timer_query_webgl2'),driver:s?g.getParameter(s.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)};
 },{base,enabled});
 console.log('WebGL',checks.init.driver,'startup / cold draw',checks.init.startupMs,checks.init.initialFrameMs);
 assert.equal(checks.init.maps,true);assert.match(checks.init.webgl,/WebGL 2/);assert.ok(checks.init.first.ground>0);
 if(enabled)assert.equal(checks.init.first.tiles.pages?.active,true);
 if(!shots){
  const config={scene:'Earth approach',hardware:checks.init.driver,resolution:'384x216',settings:'quality 2, terrain only',
   build_mode:'vite-dev',camera_path:'Earth 2600 km to surface and return across date line',seed:'sol:earth'};
  const result=await page.evaluate(async()=>{
   const frame_ms=[],submit_ms=[],page_ms=[],samples=[];
   const path=[2600000,1460000,780000,320000,95000,20000,2100,180,18,2,2,2,55,5100,250000,1100000,1900000,2600000];
   for(let trial=0;trial<3;trial++){
    lab.stage.tiles.invalidate();
    const start=performance.now();
    lab.draw({lat:.51,lon:3.086,heightM:3200000,pitch:-1.22,quality:2,speedMps:7800,time:0});
    const cold=performance.now()-start;
    await refine();lab.draw();flush();
    const run={trial,cold,peakBytes:0,textureBytes:0,peakSlots:0,peakUpload:0};samples.push(run);
    for(const [j,h] of path.entries()){
     const p={heightM:h,lon:3.086+j*.0068,lat:.51+j*.001,heading:-1.31,yaw:-1.31,pitch:h>500000?-1.35:h>3000?-.63:-.28,
      time:j*.25,speedMps:Math.min(7820,h*.74)};
     const t=performance.now(),f=lab.draw(p);
     submit_ms.push(performance.now()-t);flush();frame_ms.push(performance.now()-t);
     const s=f.tiles,v=s.pages;
     run.peakBytes=Math.max(run.peakBytes,s.bytes+s.batchBytes);
     run.textureBytes=Math.max(run.textureBytes,s.textureBytes);
     if(v){
      page_ms.push(v.cpuMs);
      run.peakSlots=Math.max(run.peakSlots,v.resident);
      run.peakUpload=Math.max(run.peakUpload,v.uploadBytes);
      run.pages=v;
     }
     await new Promise(resolve=>setTimeout(resolve,0));
    }
   }
   return {frame_ms,submit_ms,page_ms,samples};
  });
  await writeFile(resolve(output,'bench.json'),JSON.stringify({config,enabled,...result},null,2));
  console.log('Bench',result.frame_ms.length,result.samples.map(v=>[v.peakSlots,v.peakUpload,v.textureBytes]));
 }
 const path=[
  ['orbit',.65,.17,10200000,-1.56,2],['transit',.65,.17,1970000,-1.32,2],['entry',.65,.17,386000,-.66,2],
  ['alps',.7933,.1106,42,-.19,2],['ocean',.45,-1.05,2,-.18,2],['night',.676,.15,1440000,-1.11,2],
  ['west',.22,Math.PI,145000,-1.53,2],['east',.22,-Math.PI,145000,-1.53,2],
  ['pole',Math.PI/2,1.3,136000,-1.54,2],['tier1',.55,-.07,72000,-.37,1],['tier0',.55,-.07,72000,-.37,0],
  ['rebind',.7933,.1106,230000,-.66,2]
 ];
 for(const args of path){
  const {png,...shot}=await page.evaluate(async([name,lat,lon,heightM,pitch,quality])=>{
   const sun=new lab.T.Vector3(-.43,name==='night'?-.6:.34,.77).normalize();
   const start=performance.now(),first=lab.draw({body:'earth',lat,lon,yaw:0,pitch,heightM,quality,sun,speedMps:0,time:10,stamp:5787979200});
   const submitted=performance.now()-start;await refine();
   const final=lab.draw();flush();const ready=performance.now()-start;
   const gl=lab.renderer.getContext(),error=gl.getError();
   return {name,first,final,submitted,ready,heightM,error,png:lab.renderer.domElement.toDataURL('image/png').split(',')[1]};
  },args);
  const v=shot.final.tiles;
  assert.equal(shot.error,0);assert.equal(v.pending,0);assert.equal(v.failures,0);assert.equal(v.visible,v.target);
  if(enabled&&args.at(-1)>0){
   const p=v.pages;
   assert.ok(p.active&&p.resident<=p.slots&&p.pending===0);
   assert.ok(p.uploadBytes<=p.maxUploadBytes);
  }
  console.log(shot.name,v.visible,'tiles',v.pages?.resident,'pages');
  await writeFile(resolve(output,shot.name+'.png'),Buffer.from(png,'base64'));
  checks.shots.push(shot);
 }
 if(enabled){
  checks.patch=await page.evaluate(async()=>{
   const owner=atlas.beginFlightMap(),lat=.7933,lon=.1106,n=129,base=lab.f.body.radiusM;
   const grid=Float32Array.from({length:n*n},(_,k)=>1100+Math.sin(k%n*.17)*210+Math.cos(Math.floor(k/n)*.11)*68);
   owner.set({lat,lon,n,step:16,radius:1024,north:base,east:base*Math.cos(lat),grid});
   const first=lab.draw({lat,lon,quality:2,heightM:480,pitch:-1.55});
   await refine();const last=lab.draw();flush();
   const g=lab.renderer.getContext(),objects=Object.values(globe.earthTextures());
   // Explicitly exercise co-residency with the voyage globe. The terrain
   // neither changes the sampler state of these maps nor disposes them.
   const before=lab.renderer.info.memory.textures;
   let atlasBytes=0;
   for(const t of objects){
    lab.renderer.initTexture(t);
    let {width:w,height:h}=t.image;
    for(;;){
     atlasBytes+=4*w*h;if(w===1&&h===1)break;
     w=Math.max(w>>1,1);h=Math.max(h>>1,1);
    }
   }
   const after=lab.renderer.info.memory.textures;
   owner.dispose();
   return {first,last,centre:grid[64*n+64],atlasBytes,before,after,combined:atlasBytes+last.tiles.textureGpuBytes,error:g.getError()};
  });
  const a=checks.patch;
  assert.equal(a.error,0);assert.ok(a.last.tiles.pages.patch);
  assert.ok(Math.abs(a.last.ground-a.centre)<.0001);
  assert.equal(a.after-a.before,3);
  console.log('Local relief and globe',a.combined,'bytes');
 }
 checks.cleanup=await page.evaluate(()=>{
  const t=lab.stage.tiles;lab.dispose();return {stats:t.stats(),objects:lab.scene.children.length};
 });
 assert.equal(checks.cleanup.objects,0);assert.equal(checks.cleanup.stats.disposed,true);assert.equal(checks.cleanup.stats.bytes,0);
 assert.deepEqual(errors,[]);
 console.log('Planet pages OK');
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({checks,errors},null,2));
 await browser.close();
}
