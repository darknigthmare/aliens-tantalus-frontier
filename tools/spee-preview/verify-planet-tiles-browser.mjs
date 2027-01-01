// Dev-only WebGL2 probes. The simulation tests use the same stage without GL.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-terrain');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks={shots:[]},benchmark=process.env.BENCH;
const page=await browser.newPage({viewport:benchmark?{width:384,height:216}:{width:864,height:486}});
page.setDefaultTimeout(220000);
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const base=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/').replace(/^\//,'');
try{
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.goto(new URL('planet-lab.mjs',process.env.BASE_URL??'http://127.0.0.1:5187/').href);
 checks.init=await page.evaluate(async({base,benchmark})=>{
  const {planetLab}=await import('/planet-lab.mjs');
  const channels={base,tiles:'rendering/planet-tiles.mjs',terrain:'game/planet-terrain.mjs',solar:'game/solar-system.mjs',layers:'game/air-layers.mjs'};
  if(!benchmark)channels.sky='rendering/sky-shells.mjs';
  const start=performance.now();
  window.lab=await planetLab(channels,{worker:benchmark!=='main'});
  const g=lab.renderer.getContext(),s=g.getExtension('WEBGL_debug_renderer_info');
  const pixel=new Uint8Array(4);window.flush=()=>g.readPixels(1,1,1,1,g.RGBA,g.UNSIGNED_BYTE,pixel);
  const {EARTH}=await import('/models.mjs');
  const {prepareEarthMaps,loadEarth}=await import('/@fs/'+base+'rendering/solar-maps.mjs');
  const loader=new lab.T.TextureLoader();
  await loadEarth(lab.T,url=>loader.loadAsync(url),EARTH);
  const maps=await prepareEarthMaps({quality:benchmark?0:2});
  const first=lab.draw({body:'earth',lat:.7933,lon:.1106,heightM:45000,speedMps:7800});
  flush();
  window.refine=async()=>{
   let attempts=0,stats=lab.stage.tiles.stats();
   while(stats.pending&&++attempts<180){
    await new Promise(resolve=>setTimeout(resolve,12));
    lab.stage.update(lab.f);
    stats=lab.stage.tiles.stats();
   }
   return stats;
  };
  return {first,maps,startupMs:performance.now()-start,three:lab.T.REVISION,webgl:g.getParameter(g.VERSION),
   driver:s?g.getParameter(s.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)};
 },{base,benchmark});
 assert.equal(checks.init.maps,true);
 assert.match(checks.init.webgl,/WebGL 2/);
 assert.ok(checks.init.first.ground>0);
 console.log('Initialisation',checks.init.driver,checks.init.startupMs);
 if(benchmark){
  for(const q of [0,2]){
   const config={scene:'Lunar approach',hardware:checks.init.driver,resolution:'384x216',settings:'quality '+q,
    build_mode:'vite-dev',camera_path:'entry 90 km, 1 km, contact, return',seed:'sol:moon'};
   const result=await page.evaluate(async quality=>{
    const frame_ms=[],submit_ms=[];let peakBytes=0,peakBatch=0;
    for(let trial=0;trial<3;trial++){
     lab.stage.tiles.invalidate();
     lab.draw({body:'moon',lat:.29,lon:-1.3,heightM:300000,pitch:-.5,quality});await refine();lab.draw();flush();
     for(const h of [90000,70000,48000,18000,4400,1000,180,25,11,2,2,2,11,85,510,3300,27000,90000]){
      const start=performance.now();
      const f=lab.draw({heightM:h,quality,pitch:h>50?-.43:-.27,speedMps:Math.min(910,h*.6)});
      submit_ms.push(performance.now()-start);flush();frame_ms.push(performance.now()-start);
      peakBytes=Math.max(peakBytes,f.tiles.bytes);peakBatch=Math.max(peakBatch,f.tiles.batchBytes);
      await new Promise(resolve=>setTimeout(resolve,0));
     }
    }
    return {frame_ms,submit_ms,peakBytes,peakBatch};
   },q);
   await writeFile(resolve(output,'bench-'+q+'.json'),JSON.stringify({config,variant:benchmark,...result},null,2));
  }
 }else{
  const path=[
   ['earth','orbital',.65,.17,10200000,-1.56,2],['earth','entry',.65,.17,386000,-.43,2],
   ['earth','alps',.7933,.1106,42,-.19,2],['earth','ocean',.45,-1.05,2,-.18,2],
   ['earth','night',.676,.15,1440000,-1.11,2],
   ['mars','orbital',.47,.05,4900000,-1.56,2],['mars','descent',.47,.05,5600,-.43,2],
   ['mars','touchdown',.47,.05,2,-.28,1],['moon','orbital',.29,-1.3,2470000,-1.52,2],
   ['moon','ejecta',.29,-1.3,2,-.18,0],['jupiter','bands',.3,.535,103000000,-1.56,1],
   ['europa','ice',.31,.04,2300000,-1.56,2],['earth','return',.55,-.07,72000,-.37,0]
  ];
  for(const args of path){
   const {png,...shot}=await page.evaluate(async([body,k,lat,lon,heightM,pitch,quality])=>{
    const sun=new lab.T.Vector3(-.43,k==='night'?-.6:.34,.77).normalize();
    const start=performance.now();
    const first=lab.draw({body,lat,lon,heightM,pitch,quality,sun,speedMps:heightM>5000?2000:0});
    const submitted=performance.now()-start;
    const ray=new lab.T.Raycaster(lab.camera.position,new lab.T.Vector3(0,-1,0));
    const contact=()=>ray.intersectObject(lab.stage.tiles.mesh)[0]?.distance;
    const firstHit=contact();
    await refine();
    const final=lab.draw();flush();const ready=performance.now()-start;
    return {name:body+'-'+k,first,final,submitted,ready,heightM,firstHit,settledHit:contact(),
     png:lab.renderer.domElement.toDataURL('image/png').split(',')[1]};
   },args);
   const v=shot.final.tiles;
   assert.equal(v.pending,0);assert.equal(v.failures,0);assert.equal(v.visible,v.target);
   assert.ok(v.visible>0&&v.bytes<=v.capacity);assert.equal(v.worker,args[0]!=='earth');
   if(shot.heightM<3)for(const d of [shot.firstHit,shot.settledHit])assert.ok(Math.abs(d-shot.heightM)<.01);
   console.log(shot.name,v.visible,'tuiles',v.triangles,'triangles',v.stitches,'raccords');
   await writeFile(resolve(output,shot.name+'.png'),Buffer.from(png,'base64'));
   checks.shots.push(shot);
  }
  checks.transit=await page.evaluate(async()=>{
   lab.draw({body:'mars',heightM:3,quality:2});
   const start=lab.stage.tiles.stats();
   lab.draw({body:'moon',heightM:2,lat:0,lon:Math.PI,quality:2,pitch:-1.3});
   const next=lab.stage.tiles.stats();await refine();
   lab.renderer.setClearColor(0xff00ff);
   const frames=[];
   for(const [lat,lon] of [[0,Math.PI],[0,-Math.PI],[Math.PI/2,1.3],[Math.atan(1/Math.sqrt(2)),Math.PI*.25],[.06,-.34]]){
    const sample=lab.draw({body:'moon',lat,lon,heightM:2,pitch:-1.3});
    const g=lab.renderer.getContext(),data=new Uint8Array(innerWidth*innerHeight*4);
    g.readPixels(0,0,innerWidth,innerHeight,g.RGBA,g.UNSIGNED_BYTE,data);let holes=0;
    for(let i=0;i<data.length;i+=4)if(data[i]>245&&data[i+1]<10&&data[i+2]>245)holes++;
    frames.push({lat,lon,holes,n:sample.tiles.visible});
   }
   return {start,next,frames};
  });
  assert.ok(checks.transit.next.cancelled>checks.transit.start.cancelled);
  assert.ok(checks.transit.frames.every(v=>v.holes===0));
 }
 checks.cleanup=await page.evaluate(()=>{
  const t=lab.stage.tiles;lab.dispose();return {stats:t.stats(),objects:lab.scene.children.length};
 });
 assert.equal(checks.cleanup.objects,0);assert.equal(checks.cleanup.stats.disposed,true);assert.equal(checks.cleanup.stats.bytes,0);
 assert.deepEqual(errors,[]);
 await writeFile(resolve(output,'status.json'),JSON.stringify(checks,null,2));
 console.log('Terrain WebGL2 OK');
}finally{await browser.close();}
