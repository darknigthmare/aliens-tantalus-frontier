// Browser coverage of the live game scene, including the actual post-processing pass.
// BASE_URL points to game.html's parent on a built preview. BENCH=before and BENCH=after run matching routes.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/nearby-air');
await mkdir(output,{recursive:true});
const bench=process.env.BENCH,parts=(process.env.PASS??'gas,entry,patrol').split(',');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:bench?{width:384,height:216}:{width:826,height:492}});
const errors=[],checks={};
page.on('pageerror',err=>{errors.push(String(err));console.error(err);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(230000);
try{
 await page.addInitScript(()=>{
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,shake:false,adaptive:false,
   volumes:true,temporal:false,contactAO:false,bloom:false,materials:false}));
  let r=2199;Math.random=()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296);
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});
 });
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const driver=await page.evaluate(bench=>{
  window.holdDraw=true;
  const q=window.q=window.__SPEE_QA,{renderer:r,G}=q,gl=r.getContext();G.time=3.25;
  const driver=gl.getExtension('WEBGL_debug_renderer_info');
  r.setPixelRatio(1);r.setSize(innerWidth,innerHeight,false);
  r.shadowMap.enabled=!bench;
  q.camera.aspect=innerWidth/innerHeight;q.camera.updateProjectionMatrix();
  q.opt.quality=1;q.opt.calm=false;q.opt.volumes=bench!=='before';
  window.career=(fixture={})=>{
   const base=q.createCareer({name:'Flight',seed:2199},null,{exercise:true});
   const save=Object.assign(base.save(),fixture);
   q.setCareer(Object.keys(fixture).length?q.createCareer(save.profile,save):base,null);
  };
  window.startVehicle=(id='vehicle-009-ud-4l-cheyenne-dropship',level=1)=>{
   career();
   const next=G.career.duty.launch(id);
   if(!next.ok)throw Error(id+' '+next.reason);
   q.opt.quality=level;
   q.flight.enter(next.patrol);
  };
  window.stepVehicle=(seconds,options={})=>{
   const p=q.G.patrol,{action,arg,input={},camera='chase',yaw=0,pitch=0}=options;
   if(action){
    const res=p.command(action,arg);
    if(!res.ok)throw Error(action+' '+res.reason);
   }
   p.s.camera=camera;
   const n=Math.round(seconds*10);
   for(let j=0;j<n;j++){
    if(j<n-4)p.step(.1,input);
    else q.flight.step(.1,input);
   }
   G.view.update(0,{fov:74,shakeOn:false,viewYaw:yaw,viewPitch:pitch,calmOn:q.opt.calm});
  };
  const rgba=()=>{
   const p=new Uint8Array(innerWidth*innerHeight*4);
   gl.readPixels(0,0,innerWidth,innerHeight,gl.RGBA,gl.UNSIGNED_BYTE,p);
   return p;
  };
  window.probe=(compare=true)=>{
   const view=G.view,box=view.jets?.mesh??view.vents?.mesh;
   const state=()=>({active:!!view.air,kind:view.air?.kind,level:q.opt.quality,density:view.air?.density??0,
    sources:view.air?.lights.map(l=>l.tag)??[],spot:view.air?.lights.filter(l=>l.target).length??0,
    torch:!!view.air?.torch?.intensity,fog:q.imageStats().passes?.fog??false,objects:box?.visible?box.count:0});
   q.draw();
   const a=rgba(),result=state(),image=r.domElement.toDataURL('image/jpeg',.95).split(',')[1];
   if(!compare)return {image,...result};
   if(result.spot){
    for(const light of view.air.lights)if(light.target)light.intensity=0;
    q.draw();const unlit=rgba();let influenced=0;
    for(let i=0;i<unlit.length;i+=4){
     const d=Math.abs(a[i]-unlit[i])+Math.abs(a[i+1]-unlit[i+1])+Math.abs(a[i+2]-unlit[i+2]);
     if(d>3)influenced++;
    }
    result.influenced=influenced;
   }
   view.volumeLevel(0);q.draw();
   const b=rgba();
   let peak=0,changed=0,total=0;
   for(let i=0;i<a.length;i+=4){
    const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
    peak=Math.max(peak,d);if(d>9)changed++;total+=d;
   }
   return {image,...result,disabled:state(),peak,changed,total};
  };
  return driver?gl.getParameter(driver.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
 },bench??'');
 console.log('Device',driver);
 async function probe(label,compare=true){
  const {image,...result}=await page.evaluate(compare=>window.probe(compare),compare);
  await writeFile(resolve(output,label+'.jpg'),Buffer.from(image,'base64'));
  checks[label]=result;
  console.log(label,result.kind??'-',result.level,result.sources.join('+'),result.objects,result.changed,result.peak);
  assert.ok(result.sources.length<=8,label);
  assert.equal(result.fog,result.active,label);
  if(compare){
   assert.ok(!result.disabled.active&&!result.disabled.fog&&!result.disabled.objects,label+' disabled');
   assert.ok(result.changed>0,label+' had no visible effect');
  }
  return result;
 }
 if(!bench&&parts.includes('gas')){
  await page.evaluate(()=>{
   career({ship:{hull:35,life:100,engines:100,reactor:100,sensors:100}});
   q.startEva();
   const {eva,view}=q.G;
   const hull=eva.sites.find(o=>o.id==='hull');
   const p=eva.player;p.pos=[-25.9,3.8,20.4];p.vel=[0,0,0];
   window.face=(pos,target)=>{
    const d=target.map((v,k)=>v-pos[k]);
    return {yaw:Math.atan2(d[0],d[2]),pitch:Math.atan2(d[1],Math.hypot(d[0],d[2]))};
   };
   Object.assign(p,face(p.pos,hull.at));
   view.update(.013,3,{shake:false});
  });
  const a=await probe('eva');
  assert.equal(a.objects,5);assert.equal(a.active,false);
  const repair=await page.evaluate(()=>{
   const {eva,view}=q.G,p=eva.player;
   const k=eva.sites[0].steps[0];
   p.pos=[k.pos[0]-2,k.pos[1],k.pos[2]];p.vel=[0,0,0];
   const input={...face(p.pos,k.pos),use:true};
   for(let i=0;i<42;i++)eva.step(.03,input);
   for(const e of eva.drain())view.event(e);
   view.update(.02,5,{shake:false});
   return {done:k.done,sites:eva.sites.length};
  });
  assert.equal(repair.done,true);
  const b=await probe('repair');
  assert.equal(b.objects,4);
  await page.evaluate(()=>{
   career();q.startOrbit();
   const {orbit,view}=q.G,p=orbit.player;
   const c=orbit.contacts.find(o=>o.kind==='barge');
   p.pos=[c.pos[0]-20,c.pos[1]+6,c.pos[2]-26];
   Object.assign(p,face(p.pos,[c.pos[0]-10,c.pos[1],c.pos[2]]));view.update(.014,4.7,{shake:false});
  });
  const c=await probe('barge');
  assert.ok(c.objects>=2);
  assert.equal(c.fog,false);
  await page.evaluate(async()=>{
   career();await q.travelTo('OR-12');
   const {G}=q;if(G.mode!=='voyage')throw Error('Missing voyage '+G.mode);
   G.view.update(.02,4,{id:'burn',k:.77});
  });
  const v=await probe('vesta');
  assert.equal(v.objects,4);
  await page.evaluate(()=>q.G.view.update(.02,6.6,{id:'dark',k:.3}));
  assert.equal((await probe('dark',false)).objects,0);
 }
 if(!bench&&parts.includes('entry')){
  await page.evaluate(()=>{
   career({location:'OR-17',active:'survey:OR-17:0'});
   q.startEntry();
   window.skip=(k)=>{
    const {view,entry:{sim}}=q.G;
    while(sim.state.k<k)sim.step(.034,{});
    view.update(.03,sim.state.time,{shake:false});
   };
   skip(.02);
  });
  assert.equal((await probe('coast',false)).active,false);
  await page.evaluate(()=>skip(.56));
  const e=await probe('bow');
  assert.equal(e.sources.filter(k=>k==='shock').length,2);
  await page.evaluate(()=>skip(.987));
  const l=await probe('cloud');
  assert.equal(l.sources.length,0);assert.ok(l.density>0);
 }
 if(!bench&&parts.includes('patrol')){
  const advance=async(seconds,options={})=>page.evaluate(([s,o])=>stepVehicle(s,o),[seconds,options]);
  await page.evaluate(()=>startVehicle(undefined,1));
  const bay=await probe('bay');
  assert.equal(bay.kind,'bay');assert.equal(bay.spot,2);assert.ok(bay.sources.includes('overhead'));
  await advance(.1,{action:'cargo'});await advance(25,{action:'board'});
  await advance(3.7,{action:'go',yaw:.58});
  const engine=await probe('engine');
  assert.ok(engine.sources.includes('jet'));
  await advance(5.5);
  const orbit=await probe('exterior',false);
  assert.equal(orbit.active,false);
  await advance(6.9,{yaw:.73,pitch:.16});
  const reentry=await probe('descent');
  assert.ok(reentry.active);
  await advance(4.9);
  const bank=await probe('bank');
  assert.ok(bank.active&&bank.density>0);
  await page.evaluate(()=>startVehicle('vehicle-001-m577-armored-personnel-carrier',2));
  await advance(4,{action:'board'});
  await advance(3.3,{input:{forward:1},yaw:.41});
  const road=await probe('road');
  assert.equal(road.spot,2);
  await advance(.6,{camera:'cockpit'});
  const inside=await probe('road-cabin');
  assert.ok(inside.sources.includes('cabin'));
  await page.evaluate(()=>{
   const v=q.G.patrol.body();v.systems.port=0;v.damaged='port';v.hit=1;
   stepVehicle(.2,{input:{brake:true},yaw:-.9});
  });
  assert.ok((await probe('damage')).sources.includes('fire'));
  await page.evaluate(()=>startVehicle('vehicle-019-submersible-survey-skiff'));
  await advance(5,{input:{forward:1,vertical:-1},yaw:-.42});
  const sea=await probe('undersea');
  assert.equal(sea.kind,'sea');assert.ok(sea.influenced>200);
 }
 if(!bench&&(parts.includes('patrol')||parts.includes('ship'))){
  const advance=async(seconds,options={})=>page.evaluate(([s,o])=>stepVehicle(s,o),[seconds,options]);
  await page.evaluate(()=>startVehicle('hull-sulaco'));
  await advance(4.2,{action:'go',yaw:-.67});
  assert.equal((await probe('hull',false)).active,false);
  await advance(.4,{camera:'cockpit'});await advance(.2,{camera:'cockpit'});
  const seat=await probe('hull-seat');assert.equal(seat.kind,'cabin');assert.ok(seat.sources.includes('console'));
  await page.evaluate(()=>{q.opt.volumes=false;stepVehicle(.1,{camera:'cockpit'});});
  assert.equal((await probe('off',false)).active,false);
  await page.evaluate(()=>{q.opt.volumes=true;startVehicle(undefined,0);});
  assert.equal((await probe('low',false)).active,false);
 }
 if(bench){
  for(const level of [0,1,2]){
   const config={scene:'UD-4L in bay C',hardware:driver,resolution:'384x216',settings:'quality '+level+
    ', no projection shadows, AO, bloom, layered materials, temporal filter or adaptation',
    build_mode:'vite-production',camera_path:'static bay / seated yaw -0.5, 0, 0.6',seed:'2199'};
   const result=await page.evaluate(level=>{
    startVehicle(undefined,level);
    const {G,renderer:r}=q,gl=r.getContext();
    const frame_ms=[],draws=[],trials=[],sync=new Uint8Array(4),fog=[];
    const stats=r.info;stats.autoReset=false;
    const p=G.patrol,cmd=p.command('board');if(!cmd.ok)throw Error(cmd.reason);
    stepVehicle(4);
    for(let i=0;i<4;i++){
     const trial=[];
     for(const yaw of [-.5,0,.6]){
      stats.reset();
      const t=performance.now();
      stepVehicle(0,{yaw});q.draw();
      gl.readPixels(196,108,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sync);
      const ms=performance.now()-t;
      if(i){
       trial.push(ms);draws.push(stats.render.calls);frame_ms.push(ms);
       fog.push(!!q.imageStats().passes?.fog);
      }
     }
     if(i)trials.push(trial);
    }
    stats.autoReset=true;
    return {frame_ms,draws,trials,fog};
   },level);
   assert.ok(result.fog.every(v=>v===(bench==='after'&&level>0)));
   await writeFile(resolve(output,'quality-'+level+'.json'),JSON.stringify({config,...result},null,2));
   console.log(level,result.frame_ms.map(n=>n.toFixed(1)).join(' '));
  }
 }
 assert.deepEqual(errors,[]);
 await writeFile(resolve(output,'status.json'),JSON.stringify({driver,checks,errors},null,2));
}finally{await browser.close();}
