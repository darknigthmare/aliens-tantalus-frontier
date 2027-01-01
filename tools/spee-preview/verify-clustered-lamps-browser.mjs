// Fixed camera and lighting probes through the production game. Reference
// mode reconstructs the same 19 drives as individual native point lights.
// Run from a served build with BASE_URL, CHROMIUM and PLAYWRIGHT_MODULE.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-cluster');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],results=[],viewport={width:+(process.env.WIDTH??384),height:+(process.env.HEIGHT??216)},seed=2183;

const modes=(process.env.MODES??'pool,cells,reference').split(',');
const trials=Number(process.env.TRIALS??0),frames=Number(process.env.FRAMES??6);
const shots=[
 ['ud4l',10,20,-.77,.04,{}],['crates',0,20,1.35,.03,{}],
 ['alarm',10,20,-.77,.04,{alarm:1}],['gate',0,10,.4,.15,{alarm:1}],
 ['dark',10,20,-.77,.04,{dark:true}],['failure',10,20,-.77,.04,{off:true}]
].filter(([name])=>!process.env.SHOTS||process.env.SHOTS.split(',').includes(name));
const controls=new Map(),reports={};
const pixels=({rgba})=>Buffer.from(rgba,'base64');
const delta=(a,b)=>{
 assert.equal(a.length,b.length);
 let count=0,large=0,error=0,peak=0,total=a.length/4;
 for(let i=0;i<a.length;i+=4){
  const r=Math.abs(a[i]-b[i]),g=Math.abs(a[i+1]-b[i+1]),v=Math.abs(a[i+2]-b[i+2]);
  const m=Math.max(r,g,v);if(m)count++;if(m>3)large++;error+=r+g+v;peak=Math.max(m,peak);
 }
 return {total,count,large,peak,mae:error/(total*3)};
};
try{
 for(const mode of modes){
  const level=2;
  const page=await browser.newPage({viewport});
  page.setDefaultTimeout(300000);
  await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
  page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
  await page.addInitScript(({level,seed,mode})=>{
   localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:level,extendedLights:mode==='cells',shake:false,music:0,volume:0,adaptive:false,calm:true,temporal:false,antialias:'edge',bloom:false,contactAO:false,volumes:false,reflection:false}));
   let r=seed;Math.random=()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296);
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});
  },{level,seed,mode});
  await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);


  const info=await page.evaluate(async({level,seed,mode})=>{
   window.holdDraw=true;
   const q=window.__SPEE_QA,{renderer:r,G,T}=q,gl=r.getContext();
   q.setCareer(q.createCareer({name:'Instrumentation',seed},null,{exercise:true}),null);
   q.enterHub('C');G.panel=null;G.say=null;
   const v=G.view,w=G.walker,p=w.player,lights=v.site.air.lights;
   const inventory={};
   const pose=(x,z,yaw,pitch)=>{
    Object.assign(p,{x,z,yaw,pitch});
    Object.assign(q.look,{yaw,pitch});G.time=3;
    v.update(.016,{time:3,shakeOn:false,calmOn:true,fov:74,deck:G.deck});
   };
   pose(10,20,-.77,.04);
   q.visuals?.prepare(q.scene,{level,token:v,time:G.time,force:true,extended:mode==='cells'});await q.visuals?.settle();
   q.scene.traverse(o=>{
    if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material]){
     if(!m)continue;
     const key=m.type+(m.lights?'+':'');inventory[key]=(inventory[key]??0)+1;
    }
   });
   const {drawingBufferWidth:W,drawingBufferHeight:H}=gl;
   r.info.autoReset=false;

   const {site}=w,room=v.site.illumination,vis=v.site.visibility;
   const dev=gl.getExtension('WEBGL_debug_renderer_info'),clock=gl.getExtension('EXT_disjoint_timer_query_webgl2');
   const reference=mode==='reference'?site.lamps.map(l=>{
    const point=new T.PointLight(0xffffff,0,17,1.7);
    point.position.set(l.x,l.y-.35,l.z);q.scene.add(point);return point;
   }):null;
   function illuminate(eye,condition){
    v.site.update(0,eye,condition);
    if(!reference)return;
    // Use individual native lights for *all* sources, without changing
    // policy (power cut transfer, colour, eye fade or flicker phase).
    room.enable(true);
    const s={fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};room.patch(s);
    const u=s.uniforms;
    reference.forEach((lamp,i)=>{
     const power=u.uSPEELampDrive.value[i];
     lamp.intensity=Math.abs(power);lamp.color.copy(power>0?u.uSPEELampTone.value:u.uSPEELampAlarm.value);
    });
    room.enable(false);
    for(const l of lights)l.layers.mask=0;
   }
   function warm(){
    q.scene.updateMatrixWorld();q.camera.updateMatrixWorld();
    for(let i=0;i<128;i++){
     q.scene.onBeforeRender(r,q.scene,q.camera,null);q.scene.onAfterRender(r,q.scene,q.camera);
     if(!vis.stats().warmed)break;
    }
   }
   const sync=new Uint8Array(4),flush=()=>gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sync);
   window.crossing=({shot,warmup})=>{
    const [,x,z,yaw,pitch,condition]=shot;
    pose(x,z,yaw,pitch);warm();
    const rows=[];
    for(const sign of warmup?[-1,-1,1]:[-1,1]){
     const eye=q.camera.position.clone(),epsilon=sign*.001;
     eye.x+=epsilon;eye.z+=epsilon;
     illuminate(eye,condition);
     r.info.reset();q.draw();
     const pixels=new Uint8Array(W*H*4);
     gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     let data='';
     for(let i=0;i<pixels.length;i+=32768)data+=String.fromCharCode(...pixels.subarray(i,i+32768));
     rows.push({img:r.domElement.toDataURL('image/png').split(',')[1],rgba:btoa(data),error:gl.getError(),calls:r.info.render.calls,
      triangles:r.info.render.triangles,grid:room?.stats(),lights:lights.map(l=>[l.position.x,l.position.z,l.color.getHexString(),l.intensity])});
    }
    return rows;
   };

   window.reading=async({trial,step})=>{
    const a=performance.now();
    pose(10+Math.sin(step*.47)*.28,20+Math.cos(step*.37)*.4,-.77+step*.035,.04);
    illuminate(q.camera.position,{alarm:step%2});
    const update=performance.now()-a;
    warm();flush();
    const timer=clock?gl.createQuery():null;
    r.info.reset();
    if(timer)gl.beginQuery(clock.TIME_ELAPSED_EXT,timer);
    const b=performance.now();q.draw();const c=performance.now();
    if(timer)gl.endQuery(clock.TIME_ELAPSED_EXT);
    flush();const d=performance.now();
    const {calls,triangles}=r.info.render;
    let deviceMs=null;
    if(timer){
     for(let i=0;i<32&&!gl.getQueryParameter(timer,gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(yes=>setTimeout(yes,2));
     if(gl.getQueryParameter(timer,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(clock.GPU_DISJOINT_EXT))deviceMs=gl.getQueryParameter(timer,gl.QUERY_RESULT)/1e6;
     gl.deleteQuery(timer);
    }
    return {trial,step,ms:d-b,submit:c-b,deviceMs,update,heap:performance.memory?.usedJSHeapSize??null,
     memory:{...r.info.memory},calls,triangles,grid:room?.stats(),error:gl.getError()};
   };
   return {lights:lights.length,lamps:site.lamps.length,inventory,three:T.REVISION,W,H,cap:[r.capabilities.maxTextures,r.capabilities.maxFragmentUniforms,r.capabilities.maxTextureSize],
    driver:dev?gl.getParameter(dev.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
  },{level,seed,mode});
  console.log(mode,info.W,info.H,info.lamps,info.driver);
  const timings=[];
  for(const [j,shot]of shots.entries()){
   const [id]=shot;
   const rows=await page.evaluate(args=>window.crossing(args),{shot,warmup:j===0});
   let warm=null;
   if(rows.length===3){
    warm=delta(pixels(rows[0]),pixels(rows[1]));rows.shift();
    assert.equal(warm.large,0,mode+' same-state control');
   }
   const shift=delta(pixels(rows[0]),pixels(rows[1]));
   if(mode!=='pool')assert.equal(shift.large,0,mode+' '+id+' handover');
   for(const [i,row] of rows.entries()){
    controls.set([mode,id,i].join('/'),pixels(row));
    await writeFile(resolve(output,[mode,id,i].join('-')+'.png'),Buffer.from(row.img,'base64'));
    assert.equal(row.error,0);assert.equal(row.grid.active,mode==='cells');assert.equal(row.grid.misses,0);
    delete row.img;delete row.rgba;
   }
   results.push({mode,id,rows,warm,shift});
   console.log(mode,id,'delta over 3',shift.large,'peak',shift.peak);
   await writeFile(resolve(output,'controls.json'),JSON.stringify(results,null,2));
  }
  for(let trial=0;trial<trials;trial++)for(let step=0;step<frames;step++){
   const tick=await page.evaluate(args=>window.reading(args),{trial,step});
   assert.equal(tick.error,0);assert.equal(tick.grid.active,mode==='cells');timings.push(tick);
  }
  const config={scene:'VESTA-6 C, UD-4L',hardware:info.driver,resolution:[info.W,info.H],build_mode:'Vite production, Three '+info.three,
   camera_path:'x=10+0.28sin(.47i) z=20+0.4cos(.37i) yaw=-.77+.035i pitch=.04',seed,
   settings:{quality:2,calm:true,adaptive:false,reflection:false,materials:true,bloom:false,contactAO:false,volumes:false,temporal:false,antialias:'edge',trials,frames}};
  reports[mode]={info,config,frame_ms:timings.map(t=>t.ms),timings};
  await writeFile(resolve(output,mode+'.json'),JSON.stringify(reports[mode],null,2));
  await page.close();
 }
 const comparison=[];
 if(modes.includes('reference'))for(const mode of modes.filter(m=>m!=='reference'))for(const [id]of shots)for(const i of [0,1]){
  const difference=delta(controls.get([mode,id,i].join('/')),controls.get(['reference',id,i].join('/')));
  comparison.push({mode,id,i,...difference});console.log(mode,id,i,'reference',difference.large,difference.peak,difference.mae);
 }
 await writeFile(resolve(output,'comparison.json'),JSON.stringify(comparison,null,2));
 assert.deepEqual(errors,[]);
 for(const row of comparison)if(row.mode==='cells')assert.ok(row.mae<.02&&row.large<row.total*.001,JSON.stringify(row));
}finally{await browser.close();}
