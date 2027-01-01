// Dev-only visual probes. The isolated sphere keeps before/after flights comparable while terrain is streamed elsewhere.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-sky');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks={},bench=process.env.BENCH,live=process.env.TILES==='1';
const sky=bench!=='before';
const page=await browser.newPage({viewport:bench?{width:384,height:216}:{width:1000,height:562}});
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(260000);
const base=fileURLToPath(new URL('../../src/spee/',import.meta.url)).replaceAll('\\','/');
try{
 await page.routeWebSocket?.('**/*',()=>{});
 await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
 await page.goto(new URL('planet-lab.mjs',process.env.BASE_URL??'http://127.0.0.1:5187/').href);
 const init=await page.evaluate(async({base,sky,live})=>{
  const {planetLab}=await import('/planet-lab.mjs');
  const channels={base:base.replace(/^\//,'')};
  if(sky)Object.assign(channels,{sky:'rendering/sky-shells.mjs',layers:'game/air-layers.mjs'});
  if(live)Object.assign(channels,{solar:'game/solar-system.mjs',tiles:'rendering/planet-tiles.mjs',terrain:'game/planet-terrain.mjs'});
  const start=performance.now();
  window.lab=await planetLab(channels,live?{}:{createPlanetTiles(T,scene){
   const sphere=new T.Mesh(new T.SphereGeometry(1,144,72),new T.MeshStandardMaterial({color:0x17426b,roughness:.89}));
   scene.add(sphere);
   return {update({body}){sphere.scale.setScalar(body.radiusM);sphere.position.y=-body.radiusM;},
    dispose(){sphere.removeFromParent();sphere.geometry.dispose();sphere.material.dispose();}};
  }});
  let maps=false;
  if(live){
   const {EARTH}=await import('/models.mjs');
   const {prepareEarthMaps,loadEarth}=await import('/@fs/'+channels.base+'rendering/solar-maps.mjs');
   const loader=new lab.T.TextureLoader();
   await loadEarth(lab.T,url=>loader.loadAsync(url),EARTH);
   maps=await prepareEarthMaps({quality:2});
  }
  const first=lab.draw({speedMps:7800});
  const g=lab.renderer.getContext(),s=g.getExtension('WEBGL_debug_renderer_info');
  window.pixels=new Uint8Array(4);
  window.sample=(x=0,y=0)=>{g.readPixels(x,y,1,1,g.RGBA,g.UNSIGNED_BYTE,pixels);return [...pixels];};
  sample();
  return {first,maps,startupMs:performance.now()-start,three:lab.T.REVISION,webgl:g.getParameter(g.VERSION),
   driver:s?g.getParameter(s.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)};
 },{base,sky,live});
 console.log('Initialisation',JSON.stringify(init));
 checks.init=init;
 assert.ok(init.webgl.includes('WebGL 2'));
 if(live)assert.equal(init.maps,true);
 if(bench){
  for(const q of [0,2]){
   const config={scene:'Earth sphere',hardware:init.driver,resolution:'384x216',settings:'quality '+q,
    build_mode:'vite-dev',camera_path:'entry 366 km / 26 km / 6 km / 1800 m',seed:'earth'};
   const measurements=await page.evaluate(quality=>{
    const route=[[366000,-.34],[26000,-.08],[6000,-.17],[1800,.13]];
    const frame_ms=[],draws=[],trials=[];
    for(let i=0;i<4;i++){
     const trial=[];
     for(let j=0;j<route.length;j++){
      const [heightM,pitch]=route[j];
      const now=performance.now();
      const f=lab.draw({quality,heightM,pitch,time:j*220+10,speedMps:300});
      sample(192,108);
      const ms=performance.now()-now;
      if(i){frame_ms.push(ms);draws.push(f.calls);trial.push(ms);}
     }
     if(i)trials.push(trial);
    }
    return {frame_ms,draws,trials,stats:lab.stage.sky?.stats?.()??null};
   },q);
   const report={config,...measurements};
   await writeFile(resolve(output,'quality-'+q+'.json'),JSON.stringify(report));
   console.log(q,measurements.frame_ms.map(n=>n.toFixed(1)).join(', '));
  }
 }else{
  const fixtures={
   earth:{kind:'rock',radiusM:6371008,pressurePa:101325,orbitM:149597870700},
   venus:{kind:'rock',radiusM:6051800,pressurePa:9200000,orbitM:108200000000},
   mars:{kind:'rock',radiusM:3389500,pressurePa:610,gravity:3.721,orbitM:227939000000},
   jupiter:{kind:'gas',radiusM:69911000,pressurePa:100000,gravity:24.79,orbitM:778570000000},
   titan:{kind:'moon',radiusM:2574730,pressurePa:146700,gravity:1.352},
   moon:{kind:'moon',radiusM:1737400,pressurePa:0,gravity:1.622}
  };
  const path={
   globe:{heightM:10200000,pitch:-1.56,lat:.65,lon:.17,time:0},
   rim:{heightM:386000,pitch:-.43,lat:.65,lon:.17,time:0},
   shell:{heightM:113000,pitch:-.19},
   entry:{heightM:57000,pitch:-.19,speedMps:7800,verticalMps:-930},
   reduced:{heightM:57000,pitch:-.19,speedMps:7800,verticalMps:-930,calm:true},
   strato:{heightM:26000,pitch:-.09},
   cruise:{heightM:9400,pitch:-.18},
   approach:{heightM:4300,pitch:-.2},
   cloud:{heightM:2300,pitch:.065},
   alpine:{heightM:14500,pitch:-.41,lat:.7933,lon:.1106,time:0},
   valley:{heightM:42,pitch:-.19,lat:.7933,lon:.1106,time:0},
   ground:{heightM:23,pitch:.11},
   sunset:{heightM:780,pitch:.09,sun:[-.17,.04,.99]},
   twilight:{heightM:85800,pitch:-.178,sun:[.14,-.132,.93]},
   aurora:{heightM:360000,pitch:-.33,lat:1.18,lon:-1.18,sun:[0,-.8,.6]},
   polar:{heightM:5000,pitch:.65,lat:1.17,lon:1.08,sun:[0,-.94,.34],weather:{cover:.08}},
   low:{heightM:9400,pitch:-.18,quality:0},
   medium:{heightM:9400,pitch:-.18,quality:1},
   clear:{heightM:9400,pitch:-.18,weather:{cover:0}},
   mars:{id:'mars',heightM:50000,pitch:-.18},
   martian:{id:'mars',heightM:35,pitch:-.28,lat:.47,lon:.05,time:0},
   titan:{id:'titan',heightM:82000,pitch:-.27},
   venus:{id:'venus',heightM:132000,pitch:-.2},
   jupiter:{id:'jupiter',heightM:760000,pitch:-.13},
   moon:{id:'moon',heightM:83000,pitch:-.21},
   off:{heightM:9400,pitch:-.18,atmosphere:false}
  };
  for(const key of (process.env.SHOTS??Object.keys(path).join(',')).split(',')){
   const state={id:'earth',time:1926,lat:.45,lon:.05,speedMps:290,verticalMps:0,quality:2,calm:false,
    atmosphere:true,weather:null,sun:[-.43,.25,.77],...path[key]};
   const id=state.id;
   const body=live?id:{id,seed:id,parentId:'sun',gravity:9.80665,...fixtures[id]};
   const {image,...result}=await page.evaluate(async({state,body,live})=>{
    const f={...state,body,sun:new lab.T.Vector3(...state.sun).normalize()};
    let rendered=lab.draw(f);
    if(live)for(let i=0;i<80;i++){
     await new Promise(resolve=>requestAnimationFrame(resolve));
     lab.stage.update(lab.f);
     if(i>2&&lab.stage.tiles?.stats().pending===0)break;
    }
    if(live)rendered=lab.draw();
    const canvas=lab.renderer.domElement;
    const image=canvas.toDataURL('image/jpeg',.93).split(',')[1];
    const probes=[30,150,281,450,534].map(y=>sample(500,y));
    return {image,probes,...rendered,sky:lab.stage.sky.stats()};
   },{state,body,live});
   await writeFile(resolve(output,key+'.jpg'),Buffer.from(image,'base64'));
   checks[key]=result;console.log(key,result.sky.layer,result.calls,result.probes[2].slice(0,3));
   assert.equal(result.sky.visible,id!=='moon'&&key!=='off');
   assert.ok(result.calls>=1);
   if(!live)assert.equal(result.calls,1+(result.sky.visible?1:0)+(result.sky.drops>0?1:0));
   if(live)assert.equal(result.tiles.failures,0);
  }
  if(checks.rim&&checks.moon)assert.notDeepEqual(checks.rim.probes,checks.moon.probes);
  if(checks.cruise&&checks.off)assert.notDeepEqual(checks.cruise.probes,checks.off.probes);
  if(checks.entry&&checks.reduced){
   assert.ok(checks.entry.sky.heating>.45);
   assert.equal(checks.entry.sky.heating,checks.reduced.sky.heating);
   assert.notDeepEqual(checks.entry.probes,checks.reduced.probes);
  }
  if(checks.cloud&&checks.strato)assert.notEqual(checks.cloud.sky.layer,checks.strato.sky.layer);
 }
 const released=await page.evaluate(()=>{
  const {stage,renderer,scene,camera}=lab;
  stage.dispose();renderer.render(scene,camera);
  const count=renderer.info.memory;
  return {calls:renderer.info.render.calls,geometries:count.geometries,textures:count.textures,children:scene.children.length};
 });
 checks.released=released;
 await writeFile(resolve(output,'summary.json'),JSON.stringify(checks,null,2));
 assert.deepEqual(errors,[]);
 assert.deepEqual(released,{calls:0,geometries:0,textures:0,children:0});
 console.log('released',released);
}finally{await browser.close();}
