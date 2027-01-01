import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-patrol-fx');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1096,height:676}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});};
page.setDefaultTimeout(240000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0,calm:false})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});});
 // Monitor the existing game output. The analyser has no destination of its own.
 await page.addInitScript(()=>{
  const original=AudioContext.prototype.createDynamicsCompressor;
  AudioContext.prototype.createDynamicsCompressor=function(){
   const out=original.call(this);
   const monitor=this.createAnalyser();monitor.fftSize=4096;out.connect(monitor);
   window.meter=monitor;return out;
  };
 });
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.locator('[data-open-pool]').click();
 await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('[data-launch-patrol]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);
 await page.keyboard.press('KeyK');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.cargo.state.phase==='loading');
 await page.keyboard.press('KeyE');await page.waitForFunction(()=>window.__SPEE_QA.G.patrol.s.seat?.unit==='main'||window.__SPEE_QA.G.patrol.s.transfer);
 await page.evaluate(()=>{
  window.holdDraw=true;
  const q=window.__SPEE_QA;
  const pixels=()=>{
   const gl=q.renderer.getContext(),{width,height}=q.renderer.domElement;
   const data=new Uint8Array(width*height*4);
   gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);return data;
  };
  window.swapVehicle=(id,quality=0)=>{
   const {duty}=q.G.career;
   const sound=q.flight.sound,old=q.G.view;
   const ended=duty.finish(true);
   if(!ended.ok)throw Error(ended.reason);
   const next=duty.launch(id);
   if(!next.ok)throw Error(id+' '+next.reason);
   q.opt.quality=quality;q.flight.enter(next.patrol);
   if(sound.voices||old.wake.batch.mesh.parent||old.wake.ribbons.mesh.parent||old.root.parent)throw Error('Resources retained');
  };
  window.audible=async pause=>{
   const wave=new Float32Array(window.meter.fftSize);
   if(!pause)q.flight.sound.update(q.camera);
   await new Promise(resolve=>setTimeout(resolve,pause?1290:165));
   window.meter.getFloatTimeDomainData(wave);
   return Math.sqrt(wave.reduce((n,x)=>n+x*x,0)/wave.length);
  };
  window.sample=({action,seconds,camera,arg,input={},yaw=0,pitch=0,compare,damage,noDraw=false})=>{
   const p=q.G.patrol,v=q.G.view;
   const cmd=action?p.command(action,arg??undefined):{ok:true};
   if(!cmd.ok)throw Error(action+' '+cmd.reason+' '+p.activity+' '+p.role());
   if(camera)p.s.camera=camera;
   if(damage){
    // Isolate the warning and persistent plume at one simulated port-side failure.
    Object.assign(p.body().systems,{port:0});p.body().damaged='port';p.body().hit=1;
   }
   const n=Math.round(seconds*10);
   for(let j=0;j<n;j++){
    if(j<n-(noDraw?1:16))p.step(.1,input);
    else q.flight.step(.1,input);
   }
   if(yaw||pitch)v.update(0,{fov:74,shakeOn:false,viewYaw:yaw,viewPitch:pitch});
   q.flight.panel.update(true);
   const w=v.wake,r=w.ribbons,b=w.batch;
   const layers={glass:w.canopy.mesh,clouds:v.stage.clouds?.mesh,particles:b.mesh,trails:r.mesh};
   let changed=null,calls=0,muted=null;
   if(!noDraw){
    if(compare){
     if(!layers[compare]?.visible)throw Error('Missing layer '+compare);
     layers[compare].visible=false;q.draw();muted=pixels();layers[compare].visible=true;
    }
    for(const mesh of Object.values(layers))if(mesh)mesh.onBeforeRender=()=>calls++;
    q.draw();
    if(compare){
     const active=pixels();changed=0;
     for(let i=0;i<active.length;i+=4){
      if(Math.abs(active[i]-muted[i])+Math.abs(active[i+1]-muted[i+1])+Math.abs(active[i+2]-muted[i+2])>13)changed++;
     }
    }
   }
   const counts=(batch,attr,k)=>{
    const a=batch.mesh.geometry.getAttribute(attr),values={};
    for(let i=0;i<batch.count;i++){const j=a.array[i*4+k];values[j]=(values[j]??0)+1;}
    return values;
   };
   return {id:p.s.id,phase:p.cargo?.state.phase,unit:p.active(),role:p.role(),activity:p.activity,gear:p.s.main.gear,y:p.s.main.y,speed:p.body().speed,z:p.body().z,wet:p.body().wet,
    mode:p.s.camera,station:p.turret?.state.station,shots:p.s.shots,hits:p.s.hits,ground:p.zone()?.id,draws:q.renderer.info.render.calls,b:b.count,r:r.count,particles:counts(b,'aEnd',3),ribbons:counts(r,'kind',0),
    glass:w.canopy.mesh.visible,moisture:w.canopy.mesh.material.uniforms.moisture.value,clouds:v.stage.clouds?.mesh.visible,
    voices:q.flight.sound.voices,calls,changed,quality:q.opt.quality};
  };
 });
 const step=async(label,seconds,options={})=>{
  const noDraw=label.startsWith('_');
  const r=await page.evaluate(opts=>window.sample(opts),{seconds,camera:'chase',noDraw,...options});results[label]=r;
  console.log(label,r.phase,r.role,r.activity,r.y.toFixed(1),r.z.toFixed(1),r.wet,r.b,r.r,r.glass,r.moisture.toFixed(2),r.voices,r.calls,r.changed);
  if(!noDraw)await shot(label);
  return r;
 };
 const swap=(id,quality=0)=>page.evaluate(([id,q])=>window.swapVehicle(id,q),[id,quality]);
 await step('_saddle',25);
 await step('engine',3.7,{action:'go',compare:'trails'});
 results.running=await page.evaluate(()=>window.audible(false));
 results.rest=await page.evaluate(()=>window.audible(true));
 await step('orbit',5.5);
 await step('entry',6.9,{compare:'clouds'});
 await step('flank',.2,{yaw:.85,pitch:.23});
 await step('clouds',4.7);
 await step('canopy',.6,{camera:'cockpit',compare:'glass'});
 await step('base',4.6);
 await step('gear',4.1,{yaw:.71});
 await step('hover',4.3,{yaw:.83});
 await step('landed',9);
 await step('_unload',22,{action:'cargo'});
 await step('_leave',4,{action:'leave'});
 await step('_walk',8,{action:'walkTo',arg:'apc'});
 await step('road',3.8,{input:{forward:1},compare:'trails'});
 await step('pool',1.2,{input:{forward:1},compare:'particles'});
 await step('mud',.1,{input:{forward:1},compare:'particles'});
 await step('wheel',.2,{input:{forward:1},yaw:.47});
 await step('damage',.4,{input:{brake:true},damage:true,yaw:-.77});
 await swap('vehicle-020-ceto-patrol-boat');
 await step('boat',3.4,{action:'go',yaw:.58,compare:'trails'});
 await swap('vehicle-019-submersible-survey-skiff');
 await step('sub',5,{input:{forward:1,vertical:-1},yaw:-.42});
 await swap('hull-nostromo');
 await step('drive',3.4,{action:'go',yaw:.39});
 await swap('vehicle-017-seegson-maintenance-tram',1);
 await step('tram',3.3,{action:'go'});
 await swap('hull-sulaco',1);await step('sulaco',4.2,{action:'go',yaw:-.67});
 await swap('vehicle-004-m22a3-jackson-tank',1);await step('_enrol',4.2,{action:'board'});await step('tracks',4,{input:{forward:1},yaw:.45});
 await swap('vehicle-011-ad-19cd-dropship');await step('_enrol2',7.2,{action:'board'});await step('wing',9,{action:'go',yaw:-.37});

 await swap('vehicle-001-m577-armored-personnel-carrier',1);
 await step('_marine',4,{action:'board'});await step('_exercise',.1,{action:'exercise'});
 await step('_gunner',3,{action:'seat',arg:1});
 await step('roof',.1,{input:{fire:true},yaw:-1.22,pitch:.16,compare:'particles'});
 await step('_select',.5,{action:'turret',arg:'select'});
 await step('nose',.1,{input:{fire:true},yaw:1.33,pitch:.21,compare:'particles'});
 await step('_safety',.4,{action:'turret',arg:'safe',input:{fire:true}});
 const r=results;
 assert.equal(r.roof.role,'gunner');assert.equal(r.roof.station,'roof');assert.equal(r.nose.station,'nose');
 assert.ok(r.roof.particles[6]>0&&r.nose.particles[6]>0&&r.roof.hits>0);
 assert.ok(r.nose.shots>r.roof.shots);assert.equal(r._safety.shots,r.nose.shots);
 assert.equal(r._saddle.phase,'secured');
 assert.ok(r.engine.ribbons[0]>0);assert.equal(r.orbit.activity,'orbit');
 assert.ok(r.entry.clouds&&r.entry.ribbons[1]>0);
 assert.ok(r.canopy.glass&&r.canopy.moisture>.21);
 assert.ok(r.gear.gear>0&&r.gear.gear<1);
 assert.ok(r.hover.particles[2]>0);assert.equal(r.landed.ground,'haven');
 assert.equal(r.road.unit,'apc');assert.ok(r.road.ribbons[2]>0&&!r.road.wet);
 assert.ok(r.pool.wet&&r.pool.particles[13]>0&&r.mud.particles[10]>0);
 assert.ok(r.damage.ribbons[7]>0);
 assert.ok(r.boat.ribbons[4]>0&&r.sub.particles[12]>0);
 assert.equal(r.drive.ribbons[0],3);assert.equal(r.sulaco.ribbons[0],1);
 assert.equal(r.tram.activity,'track');
 assert.ok(r.tracks.ribbons[3]>0&&r.wing.ribbons[1]>0);
 assert.ok(r.running>.001&&r.rest<r.running*.1,'Expected motor sound and fade on pause');
 for(const [label,o] of Object.entries(results)){
  if(o.changed!=null)assert.ok(o.changed>24,label+' must affect the framebuffer');
  if(o.calls!=null&&!label.startsWith('_'))assert.ok(o.calls>0&&o.calls<=4,label+' effect draw count');
 }
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'patrol-fx.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
