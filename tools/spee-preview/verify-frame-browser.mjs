// Comparative WebGL2 fixture. Timings include a synchronous one-pixel read, not monitor FPS.
// Keep the browser flags, output dimensions, input trace and number of trials identical.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {MISSIONS} from '../../src/spee/game/catalog.mjs';
import {loanGun,rangeOptions} from '../../src/spee/game/firing-range.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-frame');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],results=[],viewport={width:672,height:384},seed=2183;
const trials=Number(process.env.TRIALS??3),n=Number(process.env.SAMPLES??12),warmup=Number(process.env.WARMUP??4);
try{
 for(const level of (process.env.LEVELS??'0,1,2').split(',').map(Number)){
  const page=await browser.newPage({viewport});
  page.setDefaultTimeout(200000);
  page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
  await page.addInitScript(({level,seed})=>{
   localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:level,shake:false,music:0,volume:0,adaptive:false}));
   let r=seed;Math.random=()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296);
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});
  },{level,seed});
  await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
  const loaded=await page.evaluate(seed=>{
   window.holdDraw=true;
   const q=window.__SPEE_QA,{renderer:r,G}=q,gl=r.getContext();
   q.setCareer(q.createCareer({name:'Instrumentation',seed},null,{exercise:true}),null);
   const dev=gl.getExtension('WEBGL_debug_renderer_info'),sync=new Uint8Array(4);
   r.info.autoReset=false;
   const clock=gl.getExtension('EXT_disjoint_timer_query_webgl2');
   window.trace=async({steps,offset=0,picture=false})=>{
    const f=[],submit=[],update=[],view=G.view,op=G.mode==='field'?G.op:null,p=(op??G.walker).player;
    let calls=0,triangles=0,peakBytes=0;
    const diagnostic={},queries=[];
    for(let i=0;i<steps;i++){
     const a=performance.now(),t=i+offset,angle=t*.13;
     p.yaw=window.startYaw+.16*Math.sin(angle);p.pitch=-.106+.052*Math.sin(angle*.78);
     Object.assign(q.look,{yaw:p.yaw,pitch:p.pitch});G.time=3+t/60;
     if(op){op.step(1/60,{});for(const e of op.drain())view.event(e);}
     view.update(1/60,{time:G.time,aim:false,shakeOn:false,third:false,calmOn:false,fov:74,deck:G.deck});
     r.info.reset();
     if(clock){const timer=gl.createQuery();gl.beginQuery(clock.TIME_ELAPSED_EXT,timer);queries.push(timer);}
     const b=performance.now();q.draw();const c=performance.now();
     if(clock)gl.endQuery(clock.TIME_ELAPSED_EXT);
     gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sync);
     const d=performance.now();
     f.push(d-a);update.push(b-a);submit.push(c-b);calls+=r.info.render.calls;triangles+=r.info.render.triangles;
     peakBytes=Math.max(peakBytes,performance.memory?.usedJSHeapSize??0);
    }
    const ids=new Map(),types={},count={},samples=[],maps=new Map(),programs=r.info.programs??[];
    q.scene.traverseVisible(obj=>{
     if(!obj.isMesh)return;
     for(const m of Array.isArray(obj.material)?obj.material:[obj.material]){
      if(!m.visible||ids.has(m))continue;
      ids.set(m,true);types[m.type]=(types[m.type]??0)+1;
      if(!m.isMeshStandardMaterial)continue;
      const channels=['map','aoMap','roughnessMap','metalnessMap','normalMap','specularIntensityMap','specularColorMap','bumpMap','emissiveMap','displacementMap'];
      for(const k of channels)if(m[k]){count[k]=(count[k]??0)+1;maps.set(m[k],true);}
      if(obj.geometry.attributes.uv)count.uv=(count.uv??0)+1;
      const label=m.name||obj.name||obj.parent?.name;
      if(samples.length<700)samples.push([label,m.color.getHexString(),+m.roughness.toFixed(2),+m.metalness.toFixed(2),channels.filter(k=>m[k]),m.userData?.surfaceProfile??null,!!obj.geometry.attributes.uv]);
     }
    });
    const stack=q.visuals?.stats?.()??null;
    Object.assign(diagnostic,{types,count,uniqueMaps:maps.size,programs:programs.length,memory:{...r.info.memory},stack});
    const shot=picture?r.domElement.toDataURL('image/png'):null;
    let deviceMs=null;
    if(queries.length){
     // Disjoint or not-yet-ready results remain unknown. Never report a CPU estimate as GPU time.
     for(let i=0;i<6&&!gl.getQueryParameter(queries.at(-1),gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(r=>setTimeout(r,5));
     if(!gl.getParameter(clock.GPU_DISJOINT_EXT)&&queries.every(q=>gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))){
      const values=queries.map(q=>gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);
      if(values.every(x=>Number.isFinite(x)&&x>0))deviceMs=values;
     }
     queries.forEach(q=>gl.deleteQuery(q));
    }
    return {f,submit,update,deviceMs,calls:calls/steps,triangles:triangles/steps,peakBytes:peakBytes||null,diagnostic,
     sample:picture?samples:null,shot,
     issues:[gl.getError(),gl.isContextLost(),programs.filter(p=>p.diagnostics?.runnable===false).length]};
   };
   return {ms:performance.now(),T:q.T.REVISION,hardware:dev?gl.getParameter(dev.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2'),
    float:!!gl.getExtension('EXT_color_buffer_float'),samples:gl.getParameter(gl.MAX_SAMPLES),maxTextures:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)};
  },seed);
  console.log('load',level,loaded);
  for(const name of (process.env.SCENES??'range,C,colony,surface').split(',')){
   const kit=name==='range'?rangeOptions(loanGun('m41a_pulse_rifle',{parts:{rail:'rail-light'}},{crossover:true}),{}):
    {mission:Object.values(MISSIONS)[name==='surface'?8:1],seed,squad:[]};
   const start=await page.evaluate(({name,kit})=>{
    const q=window.__SPEE_QA,G=q.G,a=performance.now();
    if(name.length===1)q.enterHub(name);else q.startField(kit);
    G.panel='photo';G.say=null;const op=G.mode==='field'?G.op:null;
    window.startYaw=(op??G.walker).player.yaw;
    if(op){
     for(const e of op.enemies){e.awake=false;e.cool=80;}
     if(name==='colony')op.step(.02,{torch:true});
    }
    return {createMs:performance.now()-a,mode:G.mode,id:op?.mission?.id??G.deck,yaw:window.startYaw};
   },{name,kit});
   const config={scene:name,hardware:loaded.hardware,resolution:loaded.resolution,settings:{quality:level,steps:n,warmup,trials},
    build_mode:'production',camera_path:'entry-sine-60hz-v1',seed};
   const id=name+'-'+level;
   const data={config,loaded,start,frame_ms:[],measurements:[]};
   await page.evaluate(async level=>{
    const q=window.__SPEE_QA;
    q.visuals?.prepare(q.scene,{level,token:q.G.view,time:q.G.time,force:true});
    await q.visuals?.settle();
   },level);
   const save=()=>writeFile(resolve(output,id+'.json'),JSON.stringify(data,null,2));
   const w=await page.evaluate(steps=>window.trace({steps}),warmup);data.warmup=w;await page.evaluate(()=>window.__SPEE_QA.visuals?.settle());await save();
   for(let j=0;j<trials;j++){
    const {f,shot,sample,...result}=await page.evaluate(args=>window.trace(args),{steps:n,offset:warmup+j*n,picture:j===0});
    assert.deepEqual(result.issues,[0,false,0]);
    if(shot){await writeFile(resolve(output,id+'.png'),Buffer.from(shot.split(',')[1],'base64'));data.materials=sample;}
    data.frame_ms.push(...f);data.measurements.push({f,...result});await save();
    console.log(id,j,'ms',Math.round(f.reduce((a,b)=>a+b)/n),'draws',Math.round(result.calls),'tris',Math.round(result.triangles));
   }
   results.push({config,measurement:data.measurements.at(-1)});
  }
  await page.close();
 }
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));await browser.close();
}
assert.deepEqual(errors,[]);
