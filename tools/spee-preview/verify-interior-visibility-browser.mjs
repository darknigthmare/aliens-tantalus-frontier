// Paired measurements of the same submitted game frames. Calm mode holds the
// volumetric sampling phase still, and temporal reprojection is disabled so
// the second pass never inherits a differently sampled image from the first.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {MISSIONS} from '../../src/spee/game/catalog.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-interior');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],results=[],viewport={width:+(process.env.WIDTH??672),height:+(process.env.HEIGHT??384)},seed=2183;
const trials=Number(process.env.TRIALS??3),n=Number(process.env.SAMPLES??5),warmup=Number(process.env.WARMUP??2);
try{
 for(const level of (process.env.LEVELS??'0,1,2').split(',').map(Number)){
  const page=await browser.newPage({viewport});
  page.setDefaultTimeout(300000);
  await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
  page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
  await page.addInitScript(({level,seed})=>{
   localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:level,shake:false,music:0,volume:0,adaptive:false,calm:true,temporal:false}));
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
   window.openSection=async({kit,name,level})=>{
    const a=performance.now();
    if(kit.mission)q.startField(kit);else q.enterHub(name);
    G.panel='photo';G.say=null;
    const op=G.mode==='field'?G.op:null,site=(op??G.walker).site,p=(op??G.walker).player,v=G.view;
    if(op){
     for(const e of op.enemies){e.awake=false;e.cool=80;}
     op.step(.02,{torch:true});
    }
    const vis=v.site.visibility;
    if(!vis)throw new Error('Missing interior visibility');
    const start={x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch};
    const doors=[...site.doors].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
    const gate=doors.find(d=>d.axis==='z')??doors[0];
    const pose=(n,j)=>{
     Object.assign(p,start);
     const phase=(n+j*.37)*.47;
     p.yaw+=.15*Math.sin(phase);p.pitch=-.11+.045*Math.cos(phase);
     if(gate){
      gate.open=[0,.44,1,.69,.08][n%5];
      if(n%5===1||n%5===2)Object.assign(p,{x:gate.x+.28,z:gate.z-(n%5===1?2.45:.61),yaw:.06+.022*j});
      if(n%5===3)Object.assign(p,{x:gate.x,z:gate.z+3.45,yaw:Math.PI*.52+.04*j});
      if(n%5===4)Object.assign(p,{x:gate.x-.6,z:gate.z+2.35,yaw:Math.PI+.04*j});
     }
     if(op){op.player.torch=n%5!==4;op.holdLeft=n%5===3?4:0;op.player.holding=n%5===3;}
     Object.assign(q.look,{yaw:p.yaw,pitch:p.pitch});G.time=3+(n+j*5)/60;
     v.update(1/60,{time:G.time,aim:false,shakeOn:false,third:n%5===4,calmOn:true,fov:74,deck:G.deck});
    };
    pose(0,0);
    const createdMs=performance.now()-a;
    q.visuals?.prepare(q.scene,{level,token:v,time:G.time,force:true});await q.visuals?.settle();
    const seen=new Map();
    function state(){
     let changed=0,all=0;
     v.site.root.traverse(o=>{
      all++;
      let key=seen.get(o);
      if(!key){key={visible:o.visible,n:o.count,m:o.instanceMatrix?.array};seen.set(o,key);}
      if(o.visible!==key.visible||o.count!==key.n||o.instanceMatrix?.array!==key.m)changed++;
     });
     return {changed,all};
    }
    window.compare=async({n,j,picture,reverse,force=false,shadowProbe=false})=>{
     const u=performance.now();pose(n,j);const updateMs=performance.now()-u;
     const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
     seen.clear();state();const queries=[],readings={},pixels={},maps={};
     if(force){
      q.scene.updateMatrixWorld();q.camera.updateMatrixWorld();
      for(let k=0;k<128;k++){
       q.scene.onBeforeRender(r,q.scene,q.camera,null);q.scene.onAfterRender(r,q.scene,q.camera);
       if(vis.stats().warmed===0)break;
      }
     }
     for(const enabled of reverse?[true,false]:[false,true]){
      const key=enabled?'after':'before';vis.enabled=enabled;
      const mirrors=v.site.reflectionCount,passes=vis.stats().passes;
      // Measure just the two scene callbacks, including secondary passes.
      // Keep them installed for the duration of this draw only.
      const s=q.scene,pre=s.onBeforeRender,post=s.onAfterRender;
      let selectMs=0,restoreMs=0;
      s.onBeforeRender=function(){
       const t=performance.now();try{return pre.apply(this,arguments);}finally{selectMs+=performance.now()-t;}
      };
      s.onAfterRender=function(){
       const t=performance.now();try{return post.apply(this,arguments);}finally{restoreMs+=performance.now()-t;}
      };
      r.info.reset();
      if(clock){const timer=gl.createQuery();gl.beginQuery(clock.TIME_ELAPSED_EXT,timer);queries.push([key,timer]);}
      const a=performance.now();
      try{q.draw();}finally{s.onBeforeRender=pre;s.onAfterRender=post;}
      const b=performance.now();
      if(clock)gl.endQuery(clock.TIME_ELAPSED_EXT);
      gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sync);
      const d=performance.now();
      const {calls,triangles}=r.info.render;
      readings[key]={ms:d-a,submit:b-a,selectMs,restoreMs,deviceMs:null,calls,triangles,heap:performance.memory?.usedJSHeapSize??null,
       memory:{...r.info.memory},mirrors:v.site.reflectionCount-mirrors,passesMeasured:vis.stats().passes-passes,visibility:enabled?vis.stats():null};
      if(state().changed)throw new Error('Mask was not restored');
      const buf=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);pixels[key]=buf;
      if(picture)readings[key].shot=r.domElement.toDataURL('image/png').split(',')[1];
      if(shadowProbe){
       // r180 PCF stores packed depth in an RGBA8 target. Compare all
       // samples, including those outside the player's direct field of view.
       let lamp=null;
       q.scene.traverseVisible(o=>{if(o.isSpotLight&&o.castShadow&&o.shadow?.map)lamp=o;});
       if(!lamp)throw new Error('Missing torch shadow target');
       const map=lamp.shadow.map,buf=new Uint8Array(map.width*map.height*4);
       r.readRenderTargetPixels(map,0,0,map.width,map.height,buf);maps[key]=buf;
      }
     }
     vis.enabled=true;
     let diff=0,maxDelta=0,lit=0,at=null;
     const {before,after}=pixels;
     for(let i=0;i<before.length;i+=4){
      const delta=Math.max(Math.abs(before[i]-after[i]),Math.abs(before[i+1]-after[i+1]),Math.abs(before[i+2]-after[i+2]),Math.abs(before[i+3]-after[i+3]));
      if(delta){diff++;if(delta>maxDelta){maxDelta=delta;at=[i/4%w,h-1-Math.floor(i/4/w)];}}
      if(before[i]+before[i+1]+before[i+2]>20)lit++;
     }
     let shadow=null;
     if(shadowProbe){
      const a=new Uint32Array(maps.before.buffer),b=new Uint32Array(maps.after.buffer);
      let changed=0,painted=0;
      if(a.length!==b.length)throw new Error('Shadow map changed dimensions');
      for(let i=0;i<a.length;i++){if(a[i]!==b[i])changed++;if(a[i]!==0xffffffff)painted++;}
      shadow={pixels:a.length,painted,changed};
     }
     if(queries.length){
      for(let i=0;i<6&&!gl.getQueryParameter(queries.at(-1)[1],gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(r=>setTimeout(r,5));
      if(!gl.getParameter(clock.GPU_DISJOINT_EXT)&&queries.every(([,id])=>gl.getQueryParameter(id,gl.QUERY_RESULT_AVAILABLE))){
       for(const [key,id] of queries){
        const x=gl.getQueryParameter(id,gl.QUERY_RESULT)/1e6;
        if(Number.isFinite(x)&&x>0)readings[key].deviceMs=x;
       }
      }
      for(const [,id] of queries)gl.deleteQuery(id);
     }
     return {n,j,updateMs,diff,maxDelta,at,lit,shadow,...readings,issues:[gl.getError(),gl.isContextLost(),(r.info.programs??[]).filter(p=>p.diagnostics?.runnable===false).length]};
    };
    return {createdMs,mission:op?.mission.id??G.deck,rooms:site.rooms.length,doors:site.doors.length};
   };
   return {three:q.T.REVISION,hardware:dev?gl.getParameter(dev.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],timer:!!clock};
  },seed);
  console.log('load',level,loaded);
  for(const name of (process.env.SCENES??'C,colony,alcor').split(',')){
   if(name==='monitor'){await monitor(page,level);continue;}
   const paths={colony:'ch02-silent-colony',alcor:'ch03-uscss-alcor',hive:'ch08-solstice-hive'};
   const kit={mission:MISSIONS.find(m=>m.id===paths[name]),seed,squad:[]};
   const start=await page.evaluate(x=>window.openSection(x),{name,kit,level});
   const config={scene:name,hardware:loaded.hardware,resolution:loaded.resolution,settings:{quality:level,steps:n,warmup,trials,calm:true,temporal:false},
    build_mode:'production',camera_path:'entry-door-cross-look-back-v1',seed};
   const id=name+'-'+level;
   if(process.env.MASK_PROBE){
    // Isolate culling CPU work in the direct, unshadowed renderer. This is
    // separate from the paired draws and must not be used as a frame time.
    assert.equal(level,0);
    const probe=await page.evaluate(()=>{
     const {renderer,scene,camera,G}=window.__SPEE_QA,vis=G.view.site.visibility;
     const original=camera.rotation.clone(),ms=[];
     scene.updateMatrixWorld(true);
     try{
      for(let i=0;i<272;i++){
       camera.rotation.y=original.y+.18*Math.sin(i*.133);camera.updateMatrixWorld(true);
       const t=performance.now();
       scene.onBeforeRender(renderer,scene,camera,null);
       scene.onAfterRender(renderer,scene,camera);
       if(i>=80)ms.push(performance.now()-t);
      }
     }finally{vis.restore();camera.rotation.copy(original);camera.updateMatrixWorld(true);}
     return {ms,stats:vis.stats()};
    });
    assert.equal(probe.ms.length,192);
    assert.ok(probe.stats.passes>=272&&probe.stats.shadowCount===0&&probe.stats.warmed===0);
    await writeFile(resolve(output,id+'-mask-ms.json'),JSON.stringify(probe,null,2));
    console.log(id,'selection',probe.stats.items,probe.ms.length);
    continue;
   }
   const data={config,loaded,start,warmup:[],measurements:[]};
   for(let j=0;j<warmup;j++){
    const warm=await page.evaluate(x=>window.compare(x),{n:0,j:0,picture:false,reverse:Boolean(j%2),force:j===0});
    assert.deepEqual(warm.issues,[0,false,0]);
    data.warmup.push(warm);
   }
   for(let j=0;j<trials;j++)for(let i=0;i<n;i++){
    const input={n:i,j,picture:true,reverse:Boolean((j*n+i)%2),shadowProbe:level>0&&process.env.SHADOW_PROBE==='1'};
    const row=await page.evaluate(x=>window.compare(x),input);
    assert.deepEqual(row.issues,[0,false,0]);
    for(const key of ['before','after'])if(row[key].shot){
     await writeFile(resolve(output,id+'-'+(j?'trial'+j+'-':'')+i+'-'+key+'.png'),Buffer.from(row[key].shot,'base64'));
     delete row[key].shot;
    }
    data.measurements.push(row);
    console.log(id,j,i,'calls',row.before.calls,row.after.calls,'tri',row.before.triangles,row.after.triangles,'diff',row.diff,row.maxDelta,'lit',row.lit);
    if(row.shadow)console.log(id,'shadow',row.shadow);
    await writeFile(resolve(output,id+'.json'),JSON.stringify(data,null,2));
   }
   for(const key of ['before','after'])await writeFile(resolve(output,id+'-'+key+'.json'),JSON.stringify({config,frame_ms:data.measurements.map(x=>x[key].ms)},null,2));
   results.push({config,measurement:data.measurements});
  }
  await page.close();
 }
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));await browser.close();
}
assert.deepEqual(errors,[]);
for(const {config,measurement} of results){
 assert.ok(measurement.every(x=>x.diff===0&&x.lit>0),config.scene+' image comparison');
 assert.ok(measurement.every(x=>x.after.calls<=x.before.calls&&x.after.triangles<=x.before.triangles),config.scene+' render workload');
 assert.ok(measurement.some(x=>x.after.triangles<x.before.triangles),config.scene+' visibility');
 assert.ok(measurement.every(x=>x.after.mirrors===x.before.mirrors),config.scene+' reflection cadence');
 assert.ok(measurement.every(x=>!x.shadow||x.shadow.painted>0&&x.shadow.changed===0),config.scene+' packed shadow depth');
}

// The same physical receiver calls the renderer twice per channel. Read the
// floating-point target itself before the monitor shader adds scan lines.
async function monitor(page,level){
 const data=await page.evaluate(async({mission,level})=>{
  const q=window.__SPEE_QA,{G,renderer:r,scene}=q,gl=r.getContext();
  q.startField({mission,seed:7,squad:['lindholm','zielinski']});
  G.panel='photo';G.say=null;
  const op=G.op,p=op.player,v=G.view,box=v.cameras,vis=v.site.visibility;
  const d=op.devices.find(x=>x.circuit==='cameras'),at=box.at;
  const face=screen=>{
   const yaw=d.yaw+Math.PI,pitch=screen?Math.atan2(at.y-p.y-1.6,1.1):0;
   Object.assign(p,{x:(screen?at.x:d.x)+Math.sin(d.yaw)*1.1,z:(screen?at.z:d.z)+Math.cos(d.yaw)*1.1,y:op.site.ground(at.x,at.z),vx:0,vz:0,yaw,pitch});
   Object.assign(q.look,{yaw,pitch});
  };
  face(false);op.step(1/60,{usePressed:true});for(const e of op.drain())v.event(e);
  if(!box.state.powered)throw new Error('Unpowered helmet receiver');
  face(true);
  op.mates.forEach((m,i)=>{
   const room=op.site.rooms[i+1];
   Object.assign(m,{x:room.x,z:room.z-1,y:op.site.ground(room.x,room.z-1),yaw:i?Math.PI:0});
  });
  v.update(1/60,{time:G.time,aim:false,shakeOn:false,third:false,calmOn:true,fov:74,deck:G.deck});
  q.visuals?.prepare(scene,{level,token:v,time:G.time,force:true});await q.visuals?.settle();
  const original=r.render,channels=[];
  let packet=null;
  r.render=function(s,c){
   if(c.name!=='helmet-video-optics')return original.apply(this,arguments);
   const target=this.getRenderTarget(),before=vis.stats().passes;
   if(q.camera.visible||box.root.visible)throw new Error('Own screen or FPS arms in helmet video');
   const start=this.info.render.triangles;
   const result=original.apply(this,arguments),{width:w,height:h}=target;
   const buf=new Uint16Array(w*h*4);
   this.readRenderTargetPixels(target,0,0,w,h,buf);
   packet={buf,w,h,passes:vis.stats().passes-before,triangles:this.info.render.triangles-start};
   return result;
  };
  try{
   for(let i=0;i<2;i++){
    if(i)box.use();
    const images=[];
    for(const enabled of [false,true]){
     packet=null;vis.enabled=enabled;box.update(.38);
     if(!packet||!box.state.signal||!q.camera.visible||!box.root.visible||r.getRenderTarget())throw new Error('Failed to restore a helmet camera');
     images.push(packet);
    }
    const [a,b]=images;
    let diff=0,lit=0;
    for(let k=0;k<a.buf.length;k+=4){
     if(a.buf[k]||a.buf[k+1]||a.buf[k+2])lit++;
     if(a.buf[k]!==b.buf[k]||a.buf[k+1]!==b.buf[k+1]||a.buf[k+2]!==b.buf[k+2]||a.buf[k+3]!==b.buf[k+3])diff++;
    }
    channels.push({id:box.state.id,lit,diff,w:a.w,h:a.h,passes:[a.passes,b.passes],triangles:[a.triangles,b.triangles]});
   }
   Object.assign(op.mates[1],{down:1,hp:0});packet=null;box.update(.38);
   if(box.state.signal||packet)throw new Error('Incapacitated Marine still broadcasting');
   box.use();box.update(.38);
  }finally{vis.enabled=true;r.render=original;}
  q.draw();
  return {channels,error:gl.getError(),shot:r.domElement.toDataURL('image/png').split(',')[1]};
 },{mission:MISSIONS.find(m=>m.id==='ch01-vesta6-briefing'),level});
 const {shot,...result}=data;
 await writeFile(resolve(output,'monitor-'+level+'.png'),Buffer.from(shot,'base64'));
 await writeFile(resolve(output,'monitor-'+level+'.json'),JSON.stringify(result,null,2));
 console.log('monitor',level,result);
 assert.equal(result.error,0);assert.equal(new Set(result.channels.map(c=>c.id)).size,2);
 for(const c of result.channels){
  assert.ok(c.lit>0);assert.deepEqual(c.passes,[0,1]);assert.equal(c.diff,0);
  assert.ok(c.triangles[1]<=c.triangles[0]);
 }
}
