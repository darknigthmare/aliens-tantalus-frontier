// In the Vite planet harness, measure the real projection, occultation and resource lifetime.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-discs');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks={},bench=process.env.BENCH,live=process.env.TILES!=='0';
const sky=bench!=='before';
const page=await browser.newPage({viewport:bench?{width:384,height:216}:{width:960,height:540}});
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
  channels.sky='rendering/sky-shells.mjs';channels.layers='game/air-layers.mjs';
  const src=name=>import(/* @vite-ignore */ '/@fs/'+channels.base+name);
  const {createSolarSky}=await src('rendering/solar-sky.mjs');
  const {createStellarAtlas}=await src('game/stellar-atlas.mjs');
  const {objectsAt,EPOCH_2183}=await src('game/orbital-mechanics.mjs');
  const {EARTH}=await import('/models.mjs');
  const {loadEarth,prepareEarthMaps}=await src('rendering/solar-maps.mjs');
  window.lab=await planetLab(channels);
  const {T,stage,renderer,camera,scene}=lab;
  const loader=new T.TextureLoader();
  window.freedMaps=0;
  await loadEarth(T,async u=>{
   const t=await loader.loadAsync(u);
   t.addEventListener('dispose',()=>window.freedMaps++);
   return t;
  },EARTH);
  if(live)await prepareEarthMaps({quality:2});
  const atlas=createStellarAtlas();
  const tiles=live?(await src('rendering/planet-tiles.mjs')).createPlanetTiles(T,scene,{}):null;
  window.tiles=tiles;
  const solar=sky?createSolarSky(T,scene):null;
  window.solar=solar;
  const gl=renderer.getContext(),s=gl.getExtension('WEBGL_debug_renderer_info');
  const centre=new Uint8Array(4),data=new Uint8Array(innerHeight*innerWidth*4);
  const axis={x:0,y:1,z:0},prime={x:0,y:0,z:1},north={x:0,y:0,z:-1},south={x:0,y:0,z:1};
  const directed=(v,r)=>new T.Vector3().copy(v).normalize().multiplyScalar(r);
  const item=(body,d,v,light=north)=>({body,vector:directed(v,d),distanceM:d,axis,prime,light});
  window.drawDisc=(params,probe=false)=>{
   const {on='earth',aim='sun',lat=.3,lon=.14,altitudeM=2500,quality=2,time=0,
    fov=3,tilt=true,skipPrimary=false,atmosphere=false,ground=false,transit=null,viewer=null}=params;
   const system=atlas.get(params.system??'sol');
   const body=on==='first'?system.bodies[0]:system.body(on),pose={lat,lon,altitudeM};
   const f={body,camera,quality,time,skipPrimary,heightM:altitudeM,atmosphere,...pose,
    ...objectsAt(system,body,EPOCH_2183+time,pose)};
   if(transit!==null){
    const sun=system.star,moon=system.body('moon'),alpha=.00465;
    const sunD=sun.radiusM/Math.sin(alpha),moonD=moon.radiusM/Math.sin(alpha*(params.ratio??1.1));
    const L=atmosphere?new T.Vector3(0,.88,.475).normalize():new T.Vector3(0,0,1);
    const near=directed(L,Math.cos(alpha*transit));near.x+=Math.sin(alpha*transit);
    f.sun=L;f.sunRadiusRad=alpha;
    f.objects=[item(moon,moonD,near,L),item(sun,sunD,L),item(body,body.radiusM+altitudeM,{x:0,y:-1,z:0},L)];
    f.weather={cover:0};
   }
   if(viewer){
    const globe=system.body(aim),star=system.star,dist=globe.radiusM*8;
    const L=new T.Vector3(...viewer).normalize(),starCenter=directed(L,149597870700).add(directed(south,dist));
    f.sun=starCenter.clone().normalize();f.sunRadiusRad=Math.asin(star.radiusM/starCenter.length());
    const globeItem=item(globe,dist,south,L);
    if(params.tiltRad)globeItem.axis=new T.Vector3(0,Math.cos(params.tiltRad),Math.sin(params.tiltRad));
    f.objects=[globeItem,item(star,starCenter.length(),starCenter)];
    if(params.satellite){
     const moon=system.body(params.satellite);
     const cast=directed(L,globe.radiusM*4).add(globeItem.vector);
     f.objects.push(item(moon,cast.length(),cast,L));
    }
   }
   if(params.syzygy){
    const L=new T.Vector3(.435,.9,0).normalize(),earth=f.objects.find(o=>o.body.id==='earth');
    const moon=system.body('moon'),star=system.star;
    const source=directed(L,149597870700).add(earth.vector),near=directed(L,361e6).add(earth.vector);
    f.sun=source.clone().normalize();f.sunRadiusRad=Math.asin(star.radiusM/source.length());
    f.objects=[{...earth,light:L},item(star,source.length(),source)];
    if(params.syzygy==='eclipse')f.objects.push(item(moon,near.length(),near,L));
   }
   const focus=f.objects.find(o=>o.body.id===(aim==='sun'?system.star.id:aim));
   camera.position.set(0,altitudeM,0);
   camera.fov=fov||360*Math.atan(1.75*Math.tan(f.sunRadiusRad))/Math.PI;
   camera.updateProjectionMatrix();
   camera.up.copy(tilt?focus.axis:axis);
   camera.lookAt(camera.position.clone().add(directed(focus.vector,1000)));
   camera.updateMatrixWorld(true);
   solar?.update(f);stage.update(f);
   if(tiles&&ground)tiles.update(f);
   if(tiles?.mesh)tiles.mesh.visible=ground;
   if(probe==='prefetch')return;
   renderer.render(scene,camera);
   const cx=Math.floor(innerWidth/2),cy=Math.floor(innerHeight/2);
   gl.readPixels(cx,cy,1,1,gl.RGBA,gl.UNSIGNED_BYTE,centre);
   if(!probe)return renderer.info.render.calls;
   gl.readPixels(0,0,innerWidth,innerHeight,gl.RGBA,gl.UNSIGNED_BYTE,data);
   const at=(x,y)=>{const i=(Math.round(x)+Math.round(y)*innerWidth)*4;return [data[i],data[i+1],data[i+2]];};
   let pixels=0,light=0,count=0,centreSpan=0,left=0,right=0;
   for(let i=0;i<data.length;i+=4){
    const y=data[i]+data[i+1]+data[i+2],x=(i>>2)%innerWidth;
    pixels+=y>20;light+=y;count+=y>600;
    if(x<cx)left+=y;else right+=y;
   }
   const edgeThreshold=(centre[0]+centre[1]+centre[2])*.5;
   for(let i=0;i<innerWidth;i++)centreSpan+=at(i,cy).reduce((a,b)=>a+b)>Math.max(300,edgeThreshold);
   const expected=innerHeight*Math.tan(Math.asin(focus.body.radiusM/focus.distanceM))/Math.tan(camera.fov*Math.PI/360);
   const stats=solar?.stats();
   return {pixels,light,count,centreSpan,expected,left,right,centre:[...centre],rightEdge:at(cx+.45*expected,cy),
    flux:f.sunFlux,visible:f.sunVisible,primaryShadow:f.surfaceShadow?.caster?.id??null,casts:stats?.discs.filter(d=>d.shadow).map(d=>[d.id,d.shadow]),
    calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,memory:{...renderer.info.memory},earthMaps:stats?.earthMaps,
    primaryRing:stats?.primaryRing,haze:stage.sky.stats().visible,ground:tiles?.stats?.()};
  };
  window.settled=async params=>{
   drawDisc(params,'prefetch');
   let count=0;
   while(tiles?.stats().pending){
    if(++count>180)throw Error('Tile requests failed to settle');
    await new Promise(resolve=>requestAnimationFrame(resolve));
    drawDisc(params,'prefetch');
   }
  };
  return {three:T.REVISION,webgl:gl.getParameter(gl.VERSION),driver:s?gl.getParameter(s.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
 },{base,sky,live});
 assert.ok(init.webgl.includes('WebGL 2'));
 checks.init=init;
 if(bench){
  assert.ok(live);
  for(const q of [0,2]){
   const config={scene:'Saturn rings',hardware:init.driver,resolution:'384x216',settings:'quality '+q,
    build_mode:'vite-dev',camera_path:'Saturn lat .53 lon .89 elevation 115000 km FOV 63/55/49/70',seed:'sol:saturn'};
   const measurements=await page.evaluate(async quality=>{
    const route=[63,55,49,70].map(fov=>({on:'saturn',aim:'saturn',altitudeM:115e6,lat:.53,lon:.89,fov,atmosphere:true,ground:true,quality}));
    const frame_ms=[],draws=[],trials=[];
    for(const p of route){await settled(p);drawDisc(p);}
    for(let i=0;i<3;i++){
     const trial=[];
     for(const p of route){
      const start=performance.now(),calls=drawDisc(p),ms=performance.now()-start;
      if(tiles.stats().pending)throw Error('Unexpected streaming in measured run');
      trial.push(ms);draws.push(calls);frame_ms.push(ms);
     }
     trials.push(trial);
    }
    return {frame_ms,draws,trials,triangles:lab.renderer.info.render.triangles,memory:{...lab.renderer.info.memory}};
   },q);
   await writeFile(resolve(output,'quality-'+q+'.json'),JSON.stringify({config,...measurements}));
   console.log(q,measurements.frame_ms.map(n=>n.toFixed(1)).join(', '));
  }
 }else{
 const shots={
  sol:{transit:3,ratio:1,fov:1.55},partial:{transit:.94,ratio:1,fov:1.55},total:{transit:0,fov:1.55},
  annular:{transit:0,ratio:.79,fov:1.55},day:{transit:3,fov:1.55,atmosphere:true},
  dark:{transit:0,fov:1.55,atmosphere:true},half:{transit:1,fov:1.55,atmosphere:true},
  star:{aim:'sun',on:'earth',fov:.86},mercury:{aim:'sun',on:'mercury',fov:2.55},
  proxima:{system:'proxima-centauri',on:'first',fov:0},sirius:{system:'sirius',on:'first',fov:0},
  lunar:{aim:'moon',on:'earth',fov:.93},earth:{aim:'earth',on:'moon',fov:3.26},
  lit:{aim:'earth',viewer:[-.43,.22,-.9],on:'moon',fov:19},
  crescent:{aim:'earth',viewer:[.65,.11,.73],on:'moon',fov:19},
  rust:{aim:'mars',viewer:[.68,.22,-.72],fov:20},
  transit:{aim:'earth',viewer:[.64,0,-.8],satellite:'moon',on:'moon',fov:19},
  jovian:{aim:'jupiter',on:'europa',fov:17},mist:{aim:'venus',viewer:[-.5,.2,-.89],fov:20},
  rings:{aim:'saturn',on:'titan',fov:9},ice:{aim:'uranus',viewer:[-.5,.55,-.89],tiltRad:.52,fov:26},
  rock:{aim:'moon',viewer:[-.79,.31,-.42],fov:19},blue:{aim:'neptune',viewer:[.2,.12,-.9],fov:19},
  jump:{aim:'saturn',on:'saturn',altitudeM:3e9,lat:.54,lon:.8,fov:4.7,skipPrimary:true},
  low:{aim:'saturn',on:'saturn',altitudeM:3e9,lat:.54,lon:.8,fov:4.7,skipPrimary:true,quality:0},
  control:{aim:'earth',on:'earth',altitudeM:13e6,lat:.18,lon:.01,fov:51,atmosphere:true,ground:true,syzygy:'off'},
  shadow:{aim:'earth',on:'earth',altitudeM:13e6,lat:.18,lon:.01,fov:51,atmosphere:true,ground:true,syzygy:'eclipse'},
  globe:{aim:'saturn',on:'saturn',altitudeM:115e6,lat:.53,lon:.89,fov:63,atmosphere:true,ground:true},
  back:{aim:'saturn',on:'saturn',altitudeM:137e6,lat:-.68,lon:3.55,fov:58,atmosphere:true,ground:true}
 };
 const wanted=process.env.SHOTS?.split(',');
 for(const [name,params] of Object.entries(shots)){
  if(wanted&&!wanted.includes(name))continue;
  if(params.ground&&!live)continue;
  if(params.ground)await page.evaluate(p=>settled(p),params);
  const result=await page.evaluate(p=>drawDisc(p,true),params);
  checks[name]=result;
  console.log(name,result.pixels,result.centre,result.count,result.centreSpan,result.expected.toFixed(2),result.flux,result.calls);
  if(['sol','star','mercury','proxima','sirius'].includes(name))assert.ok(Math.abs(result.centreSpan-result.expected)<1.5,name);
  if(['lit','earth','crescent','transit'].includes(name))assert.ok(result.earthMaps,name);
  if(name==='proxima')assert.ok(result.centre[0]>result.centre[2]);
  if(name==='sirius')assert.ok(result.centre[0]<result.centre[2]);
  if(['jump','low','globe','back'].includes(name))assert.equal(result.earthMaps,false);
  if(['jump','low'].includes(name)){
   assert.equal(result.primaryRing,false);assert.equal(result.haze,false);assert.equal(result.calls,1);
  }
  if(params.ground){
   assert.equal(result.ground.pending,0);assert.equal(result.ground.failures,0);
   assert.ok(result.ground.visible>0);assert.equal(result.primaryRing,params.on==='saturn');
   assert.equal(result.calls,params.on==='saturn'?4:3);
  }
  if(name==='total'||name==='dark'){assert.equal(result.count,0);assert.equal(result.flux,0);assert.ok(result.light>0);}
  if(name==='transit')assert.deepEqual(result.casts,[['earth','moon']]);
  if(name==='shadow'){assert.equal(result.primaryShadow,'moon');assert.equal(result.flux,1);}
  if(!params.atmosphere&&!params.ground)assert.equal(result.calls,1);
  assert.ok(result.light>0,name);
  await page.screenshot({path:resolve(output,name+'.jpg'),quality:95});
  assert.deepEqual(errors,[]);
 }
 for(const key of ['annular','partial'])if(checks.sol&&checks[key])
  assert.ok(Math.abs(checks[key].count/checks.sol.count-checks[key].flux)<.02);
 if(checks.day&&checks.dark&&checks.half){
  assert.ok(checks.half.light<checks.day.light&&checks.half.light>checks.dark.light);
  assert.ok(checks.dark.light<.09*checks.day.light);
 }
 if(checks.lit&&checks.crescent)assert.ok(checks.lit.light>3*checks.crescent.light);
 if(checks.lit&&checks.transit)assert.ok(checks.lit.light>checks.transit.light);
 if(checks.control&&checks.shadow)assert.ok(checks.shadow.light<.99*checks.control.light);
 if(checks.jump&&checks.low)assert.ok(Math.abs(checks.jump.pixels/checks.low.pixels-1)<.01);
 }
 checks.end=await page.evaluate(()=>{
  solar?.dispose();solar?.dispose();tiles?.dispose();lab.stage.dispose();
  lab.renderer.render(lab.scene,lab.camera);
  const memory={...lab.renderer.info.memory};lab.dispose();return {freedMaps,memory};
 });
 assert.equal(checks.end.freedMaps,0);
 assert.equal(checks.end.memory.geometries,0);
 assert.ok(checks.end.memory.textures<=3);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({checks,errors},null,2));
 await browser.close();
}
