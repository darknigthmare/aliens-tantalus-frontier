// Production game. Replay only the final colour pass against identical HDR
// and depth inputs to isolate the contribution of the two-frame estimate.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {loanGun,rangeOptions} from '../../src/spee/game/firing-range.mjs';
import {MISSIONS} from '../../src/spee/game/catalog.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-edges');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],results=[],viewport={width:+(process.env.WIDTH??384),height:+(process.env.HEIGHT??216)},seed=2183;
try{
 for(const level of (process.env.LEVELS??'0,1,2').split(',').map(Number)){
  const page=await browser.newPage({viewport});
  page.setDefaultTimeout(300000);
  await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
  page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
  await page.addInitScript(({level,seed})=>{
   localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:level,shake:false,music:0,volume:0,adaptive:false,calm:false,temporal:false}));
   let r=seed;Math.random=()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296);
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});
  },{level,seed});
  await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
  if(level&&process.env.INTERFACE){
   // Exercise the real options sheet, including the language rebuild and
   // the saved option. Restore Automatic before starting the game checks.
   const labels=await page.evaluate(()=>{
    const q=window.__SPEE_QA;
    const select=(field,label)=>{
     field.selectedIndex=[...field.options].findIndex(x=>x.textContent===label);
     if(field.selectedIndex<0)throw new Error(label);
     field.dispatchEvent(new Event('change'));
    };
    const field=key=>[...document.querySelectorAll('label.field')].find(o=>o.firstElementChild.textContent===key).querySelector('select');
    [...document.querySelectorAll('nav.menu button')].find(o=>o.textContent==='Options').click();
    select(field('Anticrénelage'),'Contours sur deux images');
    const saved=JSON.parse(localStorage.getItem('uscm.spee.options.v1')).antialias;
    select(field('Langue'),'English');
    const en=field('Anti-aliasing').selectedOptions[0].textContent;
    select(field('Language'),'Français');
    const fr=field('Anticrénelage').selectedOptions[0].textContent;
    select(field('Anticrénelage'),'Automatique');
    q.title();
    return {saved,fr,en};
   });
   assert.deepEqual(labels,{saved:'coverage',fr:'Contours sur deux images',en:'Two-frame edges'});
   console.log('Options',labels);
  }
  const loaded=await page.evaluate(seed=>{
   window.holdDraw=true;
   const q=window.__SPEE_QA,{renderer:r,G}=q,gl=r.getContext();
   q.setCareer(q.createCareer({name:'Instrumentation',seed},null,{exercise:true}),null);

   const its=q.opt.antialias;
   q.opt.antialias='coverage';
   const {T,camera}=q,W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
   const mask=new T.WebGLRenderTarget(W,H,{depthBuffer:false});
   const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
   const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthTest:false,depthWrite:false,toneMapped:false,
    uniforms:{depth:{value:null},factors:{value:new T.Vector2()}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 v;uniform vec2 factors;uniform sampler2D depth;void main(){float d=texture2D(depth,v).r,z=factors.x/min(-1e-7,d*2.-1.+factors.y);gl_FragColor=vec4(step(z,1.63),step(z,2.59),0.,1.);}'
   }));scene.add(screen);
   function read(){
    const a=new Uint8Array(W*H*4);
    gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);
    return a;
   }
   function compare({current,spatial,off},aim){
    const dp=screen.material.uniforms;
    dp.depth.value=q.chain.target.depthTexture;
    const m=camera.projectionMatrix.elements;
    dp.factors.value.set(m[14],m[10]);
    r.setRenderTarget(mask);try{r.render(scene,lens);}finally{r.setRenderTarget(null);}
    const depth=new Uint8Array(W*H*4);
    r.readRenderTargetPixels(mask,0,0,W,H,depth);
    let centre=0,weapon=0,weaponCount=0,below=0,close=0,guide=0,total=0,maxGuide=0,lit=0;
    for(let i=0;i<depth.length;i+=4){
     const x=i/4%W,y=Math.floor(i/(4*W)),d=Math.hypot(x+.5-W/2,y+.5-H/2)/H;
     const diff=a=>Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-current[i+j])));
     if(current[i]+current[i+1]+current[i+2]>20)lit++;
     if(depth[i])weaponCount++;
     if(diff(off)){
      total++;if(d<(aim ? .469 : .05))centre++;
      if(depth[i])weapon++;
     }
     const change=diff(spatial);
     if(change){
      guide++;maxGuide=Math.max(maxGuide,change);
      if(depth[i+1])close++;
      if((y+.5)/H<.34)below++;
     }
    }
    return {centre,weapon,weaponCount,close,below,guide,total,maxGuide,lit};
   }
   window.runScene=async({kit,name,level})=>{
    if(kit.mission)q.startField(kit);else q.enterHub(name);
    G.panel=null;G.say=null;
    const op=G.mode==='field'?G.op:null,p=(op??G.walker).player,v=G.view,yaw=p.yaw;
    if(op){
     for(const e of op.enemies){e.awake=false;e.cool=80;}
     op.step(.02,{torch:true});
    }
    q.opt.antialias='coverage';q.opt.calm=false;
    // The oblique view includes walls, openings, text in perspective and
    // the partially revealed room beyond the first real door.
    const gate=['scope','action'].includes(name)?null:[...(op??G.walker).site.doors].find(d=>d.axis==='z');
    if(gate){gate.open=.68;Object.assign(p,{x:gate.x-.9,z:gate.z-2.85});}
    const pose=(step,aim=false)=>{
     p.yaw=(gate ? .33 : yaw+.28)+step*.0022;p.pitch=-.145-step*.00053;
     if(name==='scope'||name==='action'){p.yaw=step*.0002;p.pitch=-.042;}
     Object.assign(q.look,{yaw:p.yaw,pitch:p.pitch});G.time=3+step/60;
     if(op){op.player.torch=true;op.player.aiming=aim;}
     const count=name==='scope'&&aim?30:1;
     for(let i=0;i<count;i++){
      if(count>1){
       op.step(1/60,{yaw:p.yaw,pitch:p.pitch,aim});
       for(const event of op.drain())v.event(event);
      }
      v.update(1/60,{time:G.time,aim,shakeOn:false,third:false,calmOn:q.opt.calm,fov:74,deck:G.deck});
     }
    };
    pose(0);
    q.visuals?.prepare(q.scene,{level,token:v,time:G.time,force:true});await q.visuals?.settle();
    window.startMeasure=()=>{
     // Retain both *actual* chains so switching variants in the pair
     // does not time allocation, program compilation or a fresh scene.
     q.opt.calm=false;q.opt.reflection=false;q.opt.antialias='edge';q.draw();
     const legacy=q.chain,dispose=legacy.dispose;
     legacy.dispose=()=>{};
     try{q.opt.antialias='coverage';q.draw();}finally{legacy.dispose=dispose;}
     const guide=q.chain,present=guide.render;
     const clock=gl.getExtension('EXT_disjoint_timer_query_webgl2'),sync=new Uint8Array(4),dev=gl.getExtension('WEBGL_debug_renderer_info');
     const auto=r.info.autoReset;r.info.autoReset=false;
     window.endMeasure=()=>{legacy.dispose();r.info.autoReset=auto;};
     window.measure=async({step,trial})=>{
      const a=performance.now();
      pose(step);
      const update=performance.now()-a;
      // Finish the incremental rig cache before either timed variant
      // sees the pose. A partial warm-up can hide one actor mid-pair.
      const vis=v.site.visibility;
      if(vis){
       q.scene.updateMatrixWorld();q.camera.updateMatrixWorld();
       for(let i=0;i<128;i++){
        q.scene.onBeforeRender(r,q.scene,q.camera,null);q.scene.onAfterRender(r,q.scene,q.camera);
        if(!vis.stats().warmed)break;
       }
      }
      const stats={},queries=[];
      guide.render=(scene,cam,params)=>{
       // One set of lights and poses. Disable reflections so that both
       // draws follow the same shadow and instance upload sequence.
       // Do not count this shared work on the first variant only.
       gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sync);
       for(const key of (trial+step)%2?['legacy','guide']:['guide','legacy']){
        const render=key==='guide'?present:legacy.render;
        const timer=clock?gl.createQuery():null;
        r.info.reset();
        if(timer){gl.beginQuery(clock.TIME_ELAPSED_EXT,timer);queries.push([key,timer]);}
        const b=performance.now();
        render(scene,cam,params);
        const c=performance.now();
        if(timer)gl.endQuery(clock.TIME_ELAPSED_EXT);
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sync);
        const d=performance.now();
        const {calls,triangles}=r.info.render;
        stats[key]={ms:d-b,submit:c-b,deviceMs:null,heap:performance.memory?.usedJSHeapSize??null,
         memory:{...r.info.memory},calls,triangles,visibility:vis?.stats(),passes:(key==='guide'?guide:legacy).stats()};
       }
      };
      try{q.draw();}finally{guide.render=present;}
      for(const [key,timer]of queries){
       for(let i=0;i<32&&!gl.getQueryParameter(timer,gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(yes=>setTimeout(yes,2));
       if(gl.getQueryParameter(timer,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(clock.GPU_DISJOINT_EXT))stats[key].deviceMs=gl.getQueryParameter(timer,gl.QUERY_RESULT)/1e6;
       gl.deleteQuery(timer);
      }
      return {step,trial,update,error:gl.getError(),lost:gl.isContextLost(),...stats};
     };
     return dev?gl.getParameter(dev.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
    };
    window.drawCase=({step,mode,photo})=>{
     q.opt.calm=mode==='calm';
     q.opt.antialias=mode==='auto'?'auto':'coverage';
     if(mode==='stationary'){G.time+=1/60;}else pose(step,mode==='aim');
     if(mode==='fast')camera.rotation.y+=.06;
     if(mode==='fire'||mode==='reload'){
      op.step(1/60,{yaw:p.yaw,pitch:p.pitch,[mode]:true});
      const events=op.drain();
      if(!events.some(e=>e.type===(mode==='fire'?'shot':'reload')))throw new Error('Rejected '+mode);
      for(const event of events)v.event(event);
      v.update(1/60,{time:G.time,aim:false,shakeOn:false,third:false,calmOn:false,fov:74,deck:G.deck});
      if(mode==='reload'){
       for(let i=0;i<36;i++){
        op.step(.025,{yaw:p.yaw,pitch:p.pitch});G.time+=.025;
        for(const event of op.drain())v.event(event);
        v.update(.025,{time:G.time,aim:false,shakeOn:false,third:false,calmOn:false,fov:74,deck:G.deck});
       }
       if(!(p.reloading>0))throw new Error('Expected the magazine in motion');
      }
     }
     G.panel=mode==='menu'?'photo':null;
     const first=camera.projectionMatrix.clone(),render=r.render,images={},shots={};
     r.render=function(s,c){
      const o=render.call(this,s,c),u=s.children[0]?.material?.uniforms;
      if(u?.tLastEdge&&this.getRenderTarget()===null){
       const g=u.edgeHistory.value,aa=u.edgeAA.value;
       images.current=read();
       if(photo)shots.current=r.domElement.toDataURL('image/png').split(',')[1];
       // Re-render this single output triangle, keep all inputs and the
       // guide texture fixed. No second update of the game or its camera.
       try{
        u.edgeHistory.value=0;
        if(g===0)images.spatial=images.current;
        else{render.call(this,s,c);images.spatial=read();}
        u.edgeAA.value=0;
        render.call(this,s,c);images.off=read();
        if(photo)shots.off=r.domElement.toDataURL('image/png').split(',')[1];
       }finally{u.edgeHistory.value=g;u.edgeAA.value=aa;}
      }
      return o;
     };
     try{q.draw();}finally{r.render=render;}
     const frame=q.imageStats(),stats=frame.passes?.coverage??null;
     if(!images.current&&photo)shots.current=r.domElement.toDataURL('image/png').split(',')[1];
     const optics=v.opticView?.opacity??0;
     const pixels=images.current?compare(images,mode==='aim'||optics>0):null;
     return {step,mode,stats,shots,pixels,optics,samples:frame.passes?.samples,edge:frame.passes?.edgeAA,
      lens:camera.projectionMatrix.equals(first),hdr:frame.canvasState.hdr,error:gl.getError(),lost:gl.isContextLost()};
    };
   };
   window.clearMask=()=>{mask.dispose();screen.material.dispose();screen.geometry.dispose();};
   return {three:T.REVISION,W,H,defaultMode:its};
  },seed);
  console.log('load',level,loaded);assert.equal(loaded.defaultMode,'auto');
  for(const name of (process.env.SCENES??'C,colony').split(',')){
   const kit=name==='action'?rangeOptions(loanGun('m41a_pulse_rifle'),{}):name==='scope'?rangeOptions(loanGun('m42a_scope_rifle',{parts:{optic:'afe-sargodha'}}),{}):{mission:MISSIONS.find(m=>m.id===({colony:'ch02-silent-colony',alcor:'ch03-uscss-alcor'})[name]),seed,squad:[]};
   await page.evaluate(x=>window.runScene(x),{name,level,kit});
   if(process.env.TIMINGS&&level){
    const hardware=await page.evaluate(()=>window.startMeasure());
    const trials=Number(process.env.TRIALS??3),warmup=Number(process.env.WARMUP??3),steps=Number(process.env.STEPS??5);
    const config={scene:name,hardware,resolution:[loaded.W,loaded.H],settings:{quality:level,warmup,steps,trials,calm:false,temporal:false,reflection:false},
     build_mode:'production',camera_path:'open-door-pan-v1',seed};
    const rows=[];
    for(let trial=0;trial<trials;trial++)for(let step=0;step<warmup+steps;step++){
     const row=await page.evaluate(x=>window.measure(x),{trial,step});
     console.log(name,level,trial,step,row.legacy.ms,row.guide.ms,row.guide.passes.coverage.reason);
     assert.equal(row.error,0);assert.equal(row.lost,false);
     if(step<warmup)continue;
     rows.push(row);
     assert.equal(row.legacy.passes.edgeAA,true);
     assert.equal(row.legacy.passes.coverage,undefined);
     assert.equal(row.guide.passes.coverage.active,true);
     if(row.guide.calls!==row.legacy.calls+1||row.guide.triangles!==row.legacy.triangles+2)console.error(row.legacy.visibility,row.guide.visibility);
     assert.equal(row.guide.calls,row.legacy.calls+1);
     assert.equal(row.guide.triangles,row.legacy.triangles+2);
     await writeFile(resolve(output,name+'-'+level+'.json'),JSON.stringify({config,rows},null,2));
    }
    await page.evaluate(()=>window.endMeasure());
    for(const key of ['legacy','guide'])await writeFile(resolve(output,name+'-'+level+'-'+key+'.json'),JSON.stringify({config,frame_ms:rows.map(x=>x[key].ms)},null,2));
    continue;
   }
   const path=name==='action'&&level?['cut','warm','camera','fire','reload']:name==='scope'&&level?['cut','warm','camera','aim','fading']:level===0?['cut','auto']:['cut','warm','camera','camera','stationary','fast','menu','calm',...kit.mission?['aim']:[],'auto'];
   for(const [step,mode]of path.entries()){
    const id=[name,level,step,mode].join('-');
    const o=await page.evaluate(x=>window.drawCase(x),{step,mode,photo:step===0||step===3||mode==='reload'||mode==='aim'||mode==='auto'});
    for(const [key,value]of Object.entries(o.shots))await writeFile(resolve(output,id+'-'+key+'.png'),Buffer.from(value,'base64'));
    delete o.shots;
    console.log(id,JSON.stringify(o.stats),JSON.stringify(o.pixels));
    results.push({level,name,...o});
    await writeFile(resolve(output,'result.json'),JSON.stringify(results,null,2));
    assert.equal(o.error,0);assert.equal(o.lost,false);assert.equal(o.lens,true);
    if(!level||mode==='auto'){assert.equal(o.stats,null);if(!level)assert.equal(o.hdr,false);continue;}
    assert.equal(o.hdr,true);assert.equal(o.edge,true);assert.equal(o.samples,0);
    assert.equal(o.stats.reason,['menu','fire','reload'].includes(mode)?'scene':mode==='fast'?'motion':mode==='fading'?'aim':mode);
    assert.equal(o.stats.active,mode==='camera');
    assert.equal(o.stats.copy,mode==='camera'||mode==='warm');
    for(const key of ['centre','weapon','below','close'])assert.equal(o.pixels[key],0,key);
    assert.ok(o.pixels.lit>loaded.W*loaded.H*.05);
    if(kit.mission&&mode==='camera')assert.ok(o.pixels.weaponCount>100);
    if(name==='scope'&&mode==='aim')assert.ok(o.optics>.99);
    if(name==='scope'&&mode==='fading')assert.ok(o.optics>0);
    if(mode!=='camera')assert.equal(o.pixels.guide,0);
   }
   if(process.env.RESTORE&&level&&name==='C'){
    const recovery=await page.evaluate(async()=>{
     const q=window.__SPEE_QA,r=q.renderer,gl=r.getContext();
     const ext=gl.getExtension('WEBGL_lose_context');
     if(!ext)return null;
     const event=name=>new Promise(resolve=>r.domElement.addEventListener(name,resolve,{once:true}));
     for(const [step,mode]of ['cut','warm','camera'].entries())window.drawCase({step,mode});
     const before=q.imageStats().passes.coverage;
     const lost=event('webglcontextlost');ext.loseContext();await lost;
     const freed=!q.chain,restored=event('webglcontextrestored');
     await new Promise(resolve=>setTimeout(resolve,150));ext.restoreContext();await restored;
     const after=[];
     for(let step=3;step<=5;step++){
      const frame=window.drawCase({step,mode:'camera'});
      after.push({stats:frame.stats,error:frame.error,lit:frame.pixels.lit});
     }
     return {before,freed,after,lost:gl.isContextLost()};
    });
    console.log('Context',JSON.stringify(recovery));
    if(recovery){
     assert.ok(recovery.before.active);assert.ok(recovery.freed);assert.equal(recovery.lost,false);
     assert.deepEqual(recovery.after.map(x=>x.stats.reason),['cut','warm','camera']);
     assert.ok(recovery.after.every(x=>x.error===0&&x.lit>100));
    }
   }
  }
  await page.evaluate(()=>window.clearMask());await page.close();
 }
 assert.deepEqual(errors,[]);
 console.log(results.length,'draws',results.reduce((a,x)=>a+(x.pixels?.total??0),0),'filtered,',
  results.reduce((a,x)=>a+(x.pixels?.guide??0),0),'refined with the guide');
}finally{await browser.close();}
