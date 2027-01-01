// Production game checks for lights that do not belong to the fixed grid.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {loanGun,rangeOptions} from '../../src/spee/game/firing-range.mjs';
import {MISSIONS} from '../../src/spee/game/catalog.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-cluster-actors');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],results=[],viewport={width:+(process.env.WIDTH??384),height:+(process.env.HEIGHT??216)},seed=2183;

const scenes=(process.env.SCENES??'colony,alcor,scope8,monitor,tiers,recovery,review').split(',');
try{
  const level=2;
  const page=await browser.newPage({viewport});
  page.setDefaultTimeout(300000);
  await page.route('**/favicon.ico',r=>r.fulfill({status:204}));
  page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
  await page.addInitScript(({level,seed})=>{
   localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:level,shake:false,music:0,volume:0,adaptive:false,calm:true,temporal:false,antialias:'edge',bloom:false,contactAO:false,volumes:true,reflection:true}));
   let r=seed;Math.random=()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296);
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});
  },{level,seed});
  await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);


  const saved=await page.evaluate(()=>{
   window.holdDraw=true;
   const q=window.__SPEE_QA;
   const initial=q.opt.extendedLights;
   const menus=[];
   for(const [lang,level]of [['fr',2],['en',2],['en',1],['fr',0],['fr',2]]){
    q.opt.lang=lang;q.opt.quality=level;q.optionsScreen(()=>{});
    const label=lang==='fr'?'Éclairage local étendu':'Extended local lighting';
    const options=[...document.querySelectorAll('label')].find(o=>o.textContent.includes(label));
    const select=options?.querySelector('select');
    menus.push({lang,level,found:!!select});
    if(select&&level===2){
     select.selectedIndex=0;select.dispatchEvent(new Event('change'));
    }
   }
   q.hide();
   return {initial,menus,current:q.opt.extendedLights,saved:JSON.parse(localStorage.getItem('uscm.spee.options.v1'))?.extendedLights};
  });
  console.log('menu',saved);
  assert.equal(saved.initial,false);assert.equal(saved.current,true);assert.equal(saved.saved,true);
  for(const row of saved.menus)assert.equal(row.found,row.level===2);

  await page.evaluate(({seed})=>{
   const q=window.__SPEE_QA,{renderer:r,G,scene,T}=q,gl=r.getContext();
   q.setCareer(q.createCareer({name:'Instrumentation',seed},null,{exercise:true}),null);
   const v3=point=>point.position.toArray();
   const snapshot=pool=>pool.map(l=>[...v3(l),l.color.getHex(),l.intensity,l.layers.mask]);
   const drive=room=>{
    const shader={fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};
    room.patch(shader);
    return [...(shader.uniforms.uSPEELampDrive?.value??[])];
   };
   const update=(dt=1/60,aim=false,third=false)=>{
    const p=(G.mode==='field'?G.op:G.walker).player;
    Object.assign(q.look,{yaw:p.yaw,pitch:p.pitch});G.time+=dt;
    G.view.update(dt,{time:G.time,aim,third,shakeOn:false,calmOn:true,fov:74,deck:G.deck});
   };
   const advance=(dt,input={})=>{
    const op=G.op,p=op.player;
    op.step(dt,{yaw:p.yaw,pitch:p.pitch,...input});
    const events=op.drain();for(const e of events)G.view.event(e);
    return events;
   };
   window.drawStill=(id,track=null,paint=()=>q.draw())=>{
    const v=track?.view??G.view,room=v.site.illumination,lights=v.site.air.lights,crew=v.root.getObjectByName('crew-lamp');
    const mirror=v.site.reflectionCount;
    const origin=JSON.stringify(snapshot(lights));
    paint();
    const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,rgba=new Uint8Array(W*H*4);
    gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    let lit=0,bright=0,energy=0;
    for(let i=0;i<rgba.length;i+=4){
     const x=Math.max(rgba[i],rgba[i+1],rgba[i+2]);if(x>3)lit++;if(x>84)bright++;energy+=x;
    }
    const active=room.stats().active;
    if(lights.some(p=>active?p.layers.mask!==0:!p.layers.mask))throw Error('Native layer leak '+id);
    const weapon=G.mode==='field'?(track?.op??G.op).arsenal.active:null,w=weapon?(track?.camera??q.camera).getObjectByName(weapon):null;
    const muzzle=w?.userData.muzzle?w.localToWorld(new T.Vector3(...w.userData.muzzle)):null;
    const muzzleError=muzzle?.distanceTo(v.air.lights[0].position);
    const report={id,weapon,muzzleError,emissions:v.weaponFX?.frame.emissions,zoom:G.mode==='field'?(track?.op??G.op).optic?.zoom:null,W,H,lit,bright,energy,grid:room.stats(),passes:q.imageStats().passes,pressure:q.budget.current.pressure,
     mirror:v.site.reflectionCount-mirror,stable:origin===JSON.stringify(snapshot(lights)),quality:q.opt.quality,
     crew:crew?[...v3(crew),crew.intensity,crew.distance,crew.layers.mask]:null,
     torch:v.air.torch?.intensity,shadow:v.air.torch?.shadow.map?.width,flash:v.air.lights[0].intensity,
     flashMask:v.air.lights[0].layers.mask,work:crew?v.air.lights[3]?.intensity:null,weld:!!v.root.getObjectByName('crew-weld')?.visible,
     optic:v.opticView?.opacity,errors:gl.getError(),lost:gl.isContextLost()};
    return {...report,img:r.domElement.toDataURL('image/png').split(',')[1]};
   };
   window.beginCase=async({kit,name})=>{
    q.opt.materials=true;q.opt.quality=2;q.opt.extendedLights=true;q.opt.reflection=!['alcor','scope8','recovery','review'].includes(name);
    q.budget.configure(2,1,0);
    if(name==='review')q.opt.recorder='field';
    if(kit?.mission)q.startField(kit);else q.enterHub('C');
    G.panel=null;G.say=null;G.time=3;
    const v=G.view;
    if(name==='review'){
     const {stream}=q.combatReview;
     if(!stream)throw Error('Recorder was not armed');
     for(let i=0;i<24;i++){
      stream.tick({yaw:G.op.player.yaw,pitch:-.08,fire:i===4,forward:i<8?1:0});
      for(const e of G.op.drain())v.event(e);
     }
    }else if(kit?.mission){
     const op=G.op,p=op.player;op.enemies.length=0;
     if(name!=='monitor'){
      p.pitch=-.1;p.torch=true;advance(.02);
     }
    }else Object.assign(G.walker.player,{x:10,z:20,yaw:-.77,pitch:.04});
    update();
    q.visuals.prepare(scene,{level:2,token:v,time:G.time,force:true,extended:true});await q.visuals.settle();
    return {name,lamps:v.site.illumination.stats(),mission:G.op?.mission?.id};
   };
   window.actorCase=id=>{
    const v=G.view,op=G.op,p=op.player;
    if(id==='weld'){
     const order=op.fireteam.issue({type:'weld_airlock',assigneeId:'mensah'});
     if(!order.ok)throw Error('Weld order '+order.reason);
     let i=0;
     for(;i<60&&!op.mates.some(m=>m.welding);i++)advance(.05);
     if(!op.mates.some(m=>m.welding))throw Error('Weld never started');
     advance(.05);update(.05,false,true);
    }else if(id==='rear'||id==='turn'){
     if(id==='rear'){
      op.fireteam.cancel();
      const order=op.fireteam.issue({type:'cover_rear',assigneeId:'lindholm'});
      if(!order.ok)throw Error('Rear order '+order.reason);
     }else p.yaw+=.58;
     for(let i=0;i<10;i++)advance(.05);
     update(.05,false,true);
    }else if(id==='shot'){
     const aim=!!op.optic?.tube,events=advance(1/60,{fire:true,aim});
     if(!events.some(e=>e.type==='shot'))throw Error('No accepted shot');
     update(1/60,aim);
    }else if(id==='pistol'||id==='contact'){
     const contact=id==='contact';
     for(let i=0;i<25;i++){advance(.04);update(.04);}
     if(!op.switchWeapon(contact?'m42a_scope_rifle':'m4a3_service_pistol'))throw Error('No accepted switch');
     for(let i=0;i<38;i++){advance(.04);update(.04);}
     if(contact){
      const door=op.site.doors.find(d=>d.axis==='z');door.open=0;door.welded=true;
      Object.assign(p,{x:door.x,y:op.site.ground(door.x,door.z-.5),z:door.z-.5,yaw:0,pitch:0});
      for(let i=0;i<18;i++){advance(.04,{aim:true});update(.04,true);}
     }
     const before=v.weaponFX.frame.emissions;
     const e=advance(1/60,{fire:true,aim:contact}).find(e=>e.type==='shot');
     if(!e||contact&&(!e.wall||e.end[2]-p.z>.48))throw Error('Missing close contact');
     update(1/60,contact);
     if(v.weaponFX.frame.emissions!==before+(contact?0:1))throw Error('Muzzle response after switch');
    }else if(id==='dark'||id==='blackout'){
     for(let i=0;i<8;i++){advance(.05);update(.05);}
     v.site.update(0,q.camera.position,id==='dark'?{dark:true}:{off:true});
    }else if(id==='aim'){
     for(let i=0;i<32;i++){advance(1/60,{aim:true});update(1/60,true);}
    }
    return window.drawStill(id);
   };

   window.watchChannels=()=>{
    const op=G.op,p=op.player,v=G.view,box=v.cameras,room=v.site.illumination;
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
    const main=drive(room),pool=snapshot(v.site.air.lights),original=r.render,channels=[];
    r.render=function(s,c){
     if(c.name!=='helmet-video-optics')return original.apply(this,arguments);
     const target=this.getRenderTarget(),before=drive(room);
     if(q.camera.visible||box.root.visible)throw Error('Receiver or own arms seen on helmet');
     const result=original.apply(this,arguments),{width:w,height:h}=target;
     const pixels=new Uint16Array(w*h*4);
     this.readRenderTargetPixels(target,0,0,w,h,pixels);
     let lit=0,energy=0;
     for(let k=0;k<pixels.length;k+=4){
      if(pixels[k]||pixels[k+1]||pixels[k+2])lit++;
      energy+=pixels[k]+pixels[k+1]+pixels[k+2];
     }
     channels.push({lit,energy,w,h,active:room.stats().active,distinct:before.some((n,i)=>n!==main[i])});
     return result;
    };
    try{
     for(let i=0;i<2;i++){
      if(i)box.use();box.update(.38);
      if(!box.state.signal||!q.camera.visible||!box.root.visible||r.getRenderTarget())throw Error('Helmet restore failed');
      if(JSON.stringify(snapshot(v.site.air.lights))!==JSON.stringify(pool)||JSON.stringify(main)!==JSON.stringify(drive(room)))throw Error('Helmet state leaked into primary camera');
     }
    }finally{r.render=original;}
    return channels;
   };
   const restart=async()=>{
    const ext=gl.getExtension('WEBGL_lose_context'),canvas=r.domElement;
    if(!ext)throw Error('No context loss extension');
    const event=name=>new Promise(resolve=>canvas.addEventListener(name,resolve,{once:true}));
    const lost=event('webglcontextlost');ext.loseContext();await lost;
    const active=event('webglcontextrestored');await new Promise(yes=>setTimeout(yes,120));ext.restoreContext();await active;
    if(gl.isContextLost())throw Error('GPU context not restored');
   };
   window.recoveryClip=async()=>{
    const overlay=new T.Scene(),eye=new T.PerspectiveCamera(54,1,.05,12);
    const metal=new T.Mesh(new T.SphereGeometry(.83,32,16),new T.MeshStandardMaterial({color:0xe9ebee,metalness:.85,roughness:.36}));
    eye.position.z=2;overlay.add(metal);overlay.environment=scene.environment;
    const texture=overlay.environment;
    const sample=()=>{
     const before=r.getRenderTarget(),probe=new T.WebGLRenderTarget(64,64),target=texture.renderTarget;
     const sphere=new Uint8Array(64*64*4);
     try{
      r.setRenderTarget(probe);r.render(overlay,eye);
      gl.readPixels(0,0,64,64,gl.RGBA,gl.UNSIGNED_BYTE,sphere);
      r.setRenderTarget(target);
      const n=target.width*target.height*4,type=gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE);
      const pixels=type===gl.FLOAT?new Float32Array(n):type===gl.HALF_FLOAT?new Uint16Array(n):new Uint8Array(n);
      gl.readPixels(0,0,target.width,target.height,gl.RGBA,type,pixels);
      const sum=buf=>buf.reduce((s,v,i)=>i%4===3?s:s+v,0);
      return {sphere,pixels,type,probe:sum(sphere),surface:sum(pixels)};
     }finally{r.setRenderTarget(before);probe.dispose();}
    };
    const studio=G.studio,visible=scene.visible,lights=G.view.site.air.lights,origin=JSON.stringify(snapshot(lights));
    metal.userData.noDetail=true; // isolate the environment from asynchronous microtextures
    let first,second;
    try{
     first=sample();scene.visible=false;G.studio={scene:overlay,camera:eye};
     await restart();second=sample();
    }finally{
     scene.visible=visible;G.studio=studio;
     metal.geometry.dispose();metal.material.dispose();
    }
    const changes=(a,b)=>a.reduce((s,x,i)=>s+(x!==b[i]),0);
    return {...window.drawStill('lost'),stable:origin===JSON.stringify(snapshot(lights)),environment:{
      sameTexture:texture===scene.environment&&texture===overlay.environment,readType:first.type,
      primary:[first.surface,second.surface],secondary:[first.probe,second.probe],
      texels:first.pixels.length/4,channels:changes(first.pixels,second.pixels),probeChannels:changes(first.sphere,second.sphere)
    }};
   };
   let resumeState;
   const paused=()=>JSON.stringify([G.op.time,G.op.player.x,G.op.player.z,G.op.player.shots,G.op.player.health,G.op.arsenal.active]);
   const geometryOf=root=>{
    const geometries=new Set();
    root.traverse(o=>{if(o.geometry?.isBufferGeometry)geometries.add(o.geometry);});
    return geometries;
   };
   window.reviewClip=async id=>{
    const review=q.combatReview;
    if(id==='watch'){
     resumeState=paused();
     review.open();if(!review.active)throw Error('Missing recording');
    }
    const {track,run}=review.screen;
    if(track.scene===scene||track.op===G.op)throw Error('Replay mutated the live world');
    let detached=[];
    if(id==='recovered'){
     const a=geometryOf(scene),b=geometryOf(track.scene),detach=[];
     try{
      for(const [s,t]of [[a,b],[b,a]]){
       const g=[...s].find(x=>!t.has(x));if(!g)throw Error('No private geometry');
       const index=detached.push(0)-1,listener=()=>detached[index]++;
       g.addEventListener('dispose',listener);
       detach.push(()=>g.removeEventListener('dispose',listener));
      }
      await restart();
     }finally{detach.forEach(fn=>fn());}
    }
    const leave=id==='return';
    if(leave)review.leave();
    const row=leave?window.drawStill(id):window.drawStill(id,track,()=>review.frame(id==='watch'?.1:0));
    return {...row,review:{active:review.active,tick:run.tick,detached,unchanged:resumeState===paused(),
     ownGrid:G.view.site.illumination.stats().active,recordedGrid:track.view.site.illumination.stats().active}};
   };
   window.tier=async id=>{
    q.opt.reflection=false;
    if(id==='pressure'){
     q.budget.configure(2,1,30);
     for(let i=0;i<64;i++)q.budget.observe(85,1,70);
    }
    if(id==='restore'){
     q.budget.configure(2,1,0);q.opt.extendedLights=true;
    }
    if(id==='medium')q.opt.quality=1;
    if(id==='low')q.opt.quality=0;
    if(id==='plain'){q.opt.quality=2;q.opt.materials=false;}
    if(id==='lost')await restart();
    return window.drawStill(id);
   };
  },{seed});
  for(const name of scenes){
   const squad=name==='monitor'?['lindholm','zielinski']:name==='colony'?['mensah','lindholm','alden3']:[];
   const mission=MISSIONS.find(m=>m.id===({colony:'ch02-silent-colony',alcor:'ch03-uscss-alcor',scope8:'ch03-uscss-alcor',monitor:'ch01-vesta6-briefing',review:'ch03-uscss-alcor'})[name]);
   const weapon=['alcor','scope8'].includes(name)?loanGun('m42a_scope_rifle',{parts:{optic:name==='scope8'?'optic-8x':'afe-sargodha'}}):loanGun('m41a_pulse_rifle');
   const kit=mission?{...rangeOptions(weapon,{}),mission,squad,seed:name==='monitor'?7:name==='colony'?2179:seed}:null;
   const start=await page.evaluate(opts=>window.beginCase(opts),{kit,name});
   console.log(name,start.lamps);
   assert.ok(start.lamps.active);
   const actions={colony:['weld','rear','turn','shot','dark','blackout'],alcor:['aim','shot','dark','pistol','contact'],scope8:['aim','shot','pistol','contact'],tiers:['pressure','restore','medium','low','plain','lost'],recovery:['lost'],review:['watch','recovered','return']}[name]??[];
   for(const id of ['baseline',...actions]){
    const o=await page.evaluate(({name,id})=>id==='baseline'?window.drawStill(id):name==='review'?window.reviewClip(id):name==='recovery'?window.recoveryClip():name==='tiers'?window.tier(id):window.actorCase(id),{name,id});
    const {img,...row}=o;
    await writeFile(resolve(output,name+'-'+id+'.png'),Buffer.from(img,'base64'));
    results.push({name,...row});console.log(name,id,row.lit,row.mirror,row.flash,row.crew,row.optic);
    await writeFile(resolve(output,'controls.json'),JSON.stringify({results,saved,errors},null,2));
    assert.equal(o.errors,0);assert.ok(!o.lost&&o.lit>100);assert.equal(o.grid.misses,0);
    assert.equal(o.grid.active,!['pressure','medium','low'].includes(id));
    if(id==='pressure')assert.equal(o.pressure,1);
    if(o.environment){
     const u=o.environment;
     console.log('environment',u);
     assert.ok(u.sameTexture&&u.primary[0]>0&&u.secondary[0]>0);
     assert.equal(u.channels,0);assert.equal(u.probeChannels,0);
    }
    if(o.review){
     assert.ok(o.review.unchanged&&o.review.tick>0);
     assert.equal(o.review.active,id!=='return');
     assert.equal(o.review.ownGrid,id==='return');
     assert.equal(o.review.recordedGrid,id!=='return');
     if(id==='recovered'){
      assert.deepEqual(o.review.detached,[1,1]);
      assert.equal(o.review.tick,results.at(-2).review.tick);
     }
    }
    if(name!=='tiers'){
     if(!o.review)assert.ok(o.stable);
     assert.ok(o.passes.fog&&o.passes.steps===18&&o.passes.lights<=8);
    }
    if(id==='weld')assert.ok(o.weld&&o.work>0);
    if(id==='shot'||id==='pistol'){
     assert.ok(o.flash>0&&o.flashMask===1&&o.muzzleError<.0001);
     if(id==='pistol')assert.equal(o.weapon,'m4a3_service_pistol');
    }
    if(id==='contact')assert.ok(o.flash<.0001&&o.optic>.95);
    if((id==='aim'||id==='shot')&&name!=='colony')assert.equal(o.zoom,name==='scope8'?8:4);
    if(id==='rear'||id==='turn')assert.ok(o.crew[3]>0&&o.crew[5]===1&&o.passes.beams>=1);
    if(id==='turn')assert.notDeepEqual(o.crew.slice(0,3),results.at(-2).crew.slice(0,3));
    if(id==='aim')assert.ok(o.optic>.9);
   }
   if(name==='monitor'){
    const channels=await page.evaluate(()=>window.watchChannels());
    console.log('helmet receiver',channels);
    assert.equal(channels.length,2);
    assert.notEqual(channels[0].energy,channels[1].energy);
    for(const c of channels)assert.ok(c.active&&c.distinct&&c.lit>c.w*c.h*.5);
    results.push({name,channels});
   }
  }
  if(scenes.includes('colony'))assert.ok(results.some(o=>o.mirror>0&&o.shadow>0&&o.torch>0));
  assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'result.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
