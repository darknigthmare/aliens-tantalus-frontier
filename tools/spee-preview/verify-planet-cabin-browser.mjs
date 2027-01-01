// Follow one real landing, one APC, four helmet cameras and one saved roster
// from free flight to the ground and back. Only elapsed time is compressed.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/planet-cabin');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1144,height:690},hasTouch:true,deviceScaleFactor:process.env.SPEE_SOFTWARE?.72:1}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(128000);
try{
 await page.addInitScript(()=>{
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,volume:0,adaptive:0,shake:false,music:0}));
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(function pulse(t){if(window.holdDraw)raf(pulse);else f(t);});
 });
 const call=(fn,arg)=>page.evaluate(fn,arg),click=k=>page.locator(k).first().click();
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{polling:100});
 const boot=async resume=>{
  console.log(resume?'restore':'start');
  if(resume)await page.reload({waitUntil:'domcontentloaded'});
  else await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
  await wait(()=>window.__SPEE_QA?.G.ready);
  await call(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
  console.log('title');await click('[data-open-horizon]');if(resume)await click('[data-continue-flight]');
  await wait(()=>G.mode==='space'&&G.space&&!G.fadeBusy&&G.view.frame&&parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);
  await call(()=>{
   window.holdDraw=true;window.sim=G.space;window.v=G.view;window.snaps=[];
   const render=q.renderer.render.bind(q.renderer);
   q.renderer.render=(scene,cam)=>{
    if(cam.name==='apc-helmet-optics'||cam.name==='apc-reversing-camera'){
     snaps.push({name:cam.name,eye:cam.position.toArray(),target:q.renderer.getRenderTarget()?.texture.uuid});
     if(snaps.length>120)snaps.shift();
    }
    return render(scene,cam);
   };
   window.visit=({seconds=0,id,arg,input={},lang,until=false,frames=1,reason}={})=>{
    if(lang)q.opt.lang=lang;
    if(id){const r=q.horizon.submit(id,arg,{quiet:true});if(reason?r.reason!==reason:!r.ok)throw Error(id+' / '+r.reason);}
    for(let i=0;i<Math.round(seconds*20)+(until?3000:0);i++){
     if(until&&!sim.s.plan)break;
     sim.step(.05,input);
    }
    for(let j=0;j<frames;j++){if(j)sim.step(.1,{});q.horizon.display(.016,true);}
    q.draw();
    const site=sim.site,s=site?.state,c=site?.cabin,b=v.surface.cabin,a=b?.car,cam=q.camera;
    const project=o=>{
     const p=o.getWorldPosition(new q.T.Vector3()).project(cam),x=(p.x+1)/2,y=(1-p.y)/2;
     return {x,y,id:b.pick(x,y)};
    };
    const taps={};
    if(c?.station==='driver')for(const [id,p] of a.dash.buttons)taps[id]=project(p);
    if(c?.station==='command')for(const [i,t] of a.feeds.entries())taps[i]=project(t.screen);
    const txt=document.querySelector('#space-ui')?.innerText??'';
    const overflow=[...document.querySelectorAll('#space-ui button,.nav-row,.nav-section')].filter(k=>k.clientWidth>0&&(k.scrollWidth>k.clientWidth+3||k.getBoundingClientRect().right>innerWidth+3)).map(k=>k.innerText.slice(0,20));
    return {mode:sim.s.mode,role:s?.role,seat:s?.seat,station:c?.station,unit:b?.unit,local:s?.player.local,action:c?.label(),
     cargo:site?.cargo?.state.phase,cut:b?.ship?.gallery?.cut,attached:v.surface.apc?.root?.parent===v.surface.main?.root,
     ignition:s?.apc?.on,rear:a?.dash?.liveRear,focus:s?.commandPost?.focus,feeds:a?.feeds.map(f=>f.live),taps,
     crew:s?.crew.map(m=>[m.id,m.order,m.travel]),camera:sim.s.camera,foreground:!!v.foreground,gl:q.renderer.getContext().getError(),
     fov:cam.fov,draws:q.renderer.info.render.calls,overflow,txt};
   };
  });
 };
 const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),quality:92,type:'jpeg',animations:'disabled'});};
 const stage=async(label,opts={})=>{
  const r=await call(a=>visit(a),opts);results[label]=r;
  console.log(label,r.role,r.station,r.cargo,r.fov,r.draws,r.feeds,r.overflow);
  assert.equal(r.gl,0);assert.ok(!/undefined|NaN|Infinity|\bnull\b/.test(r.txt),r.txt);assert.deepEqual(errors,[]);
  if(!label.startsWith('_'))await shot(label);return r;
 };
 const live=async()=>call(()=>{window.holdDraw=false;});
 const pause=async()=>call(()=>{window.holdDraw=true;});
 const tap=async(pos,fn)=>{
  const w=page.viewportSize();assert.ok(pos.x>0&&pos.y>0&&pos.x<1&&pos.y<1);
  await page.touchscreen.tap(pos.x*w.width,pos.y*w.height);await live();await wait(fn);await pause();
 };
 const key=async(code,fn)=>{console.log('key',code);await live();await page.keyboard.press(code);await wait(fn);await pause();};
 const resize=async(width,height)=>{
  await page.setViewportSize({width,height});
  await wait(()=>Math.abs(q.camera.aspect-innerWidth/innerHeight)<1e-5);
 };
 await boot(false);
 await key('KeyB',()=>sim.s.camera===1);
 await key('KeyO',()=>!!sim.s.plan);
 const down=await stage('01-poser',{until:true});assert.equal(down.mode,'landed');assert.ok(down.foreground&&down.attached);
 await key('KeyX',()=>sim.site?.state.transfer||sim.site?.cabin.active);
 const a=await stage('02-transfert',{seconds:.31});assert.equal(a.station,'transfer');assert.ok(!a.foreground);
 assert.ok(await call(()=>q.horizon.save()));
 await boot(true);
 const b=await stage('03-cabine',{seconds:3});assert.equal(b.station,'cabin');assert.ok(b.cut>0);
 await key('KeyE',()=>sim.site.cabin.boarding.busy||sim.site.cabin.boarding.step>1);
 const steps=await stage('04-marches',{seconds:1.75});assert.equal(steps.action,'Piloter');
 await key('KeyE',()=>!!sim.site.state.transfer);
 const pilot=await stage('05-pilote',{seconds:3});assert.ok(pilot.foreground);
 await key('KeyK',()=>sim.site.cargo.state.phase!=='secured');
 assert.equal((await stage('_deploy',{seconds:23})).cargo,'deployed');
 await key('KeyE',()=>sim.site.state.role==='marine');
 const yaw=await call(()=>sim.site.origin.yaw);
 await stage('_approach',{seconds:2.7,input:{yaw,forward:1}});
 await stage('06-porte',{seconds:.6,input:{yaw}});
 await key('KeyY',()=>!!sim.site.state.transfer);
 const access=await stage('07-cabine-m577',{seconds:3,input:{cabPitch:-.22}});assert.equal(access.unit,'apc');
 await key('KeyE',()=>!!sim.site.state.transfer);
 const wheel=await stage('08-conduite',{seconds:3});assert.equal(wheel.station,'driver');assert.equal(wheel.ignition,false);
 for(const [id,t] of Object.entries(wheel.taps))assert.equal(t.id,id==='go'?'cabCommand':id==='relief'?'cabWalk':'cabDrive:'+id);
 await tap(wheel.taps.ignition,()=>sim.site.state.apc.on);
 const rear=await stage('09-recul',{id:'cabDrive:rear',seconds:.3,frames:2});assert.ok(rear.rear);
 await stage('_wheel',{id:'cabDrive:rear',seconds:.5,frames:2});
 await key('KeyC',()=>!!sim.site.state.transfer);
 const radio=await stage('10-commandement',{seconds:3,frames:2});assert.equal(radio.station,'command');
 await key('KeyE',()=>sim.site.state.crew.some(m=>m.order==='sweep'));
 const feeds=await stage('11-liaisons',{seconds:24,frames:17});assert.ok(feeds.feeds.every(Boolean));
 for(let j=0;j<4;j++)assert.equal(feeds.taps[j].id,'cabFeed:'+j);
 const eyes=await call(()=>snaps);
 assert.equal(new Set(eyes.filter(a=>a.name==='apc-helmet-optics').map(a=>a.target)).size,4);
 assert.ok(eyes.every(t=>t.eye.every(Number.isFinite)));
 await tap(feeds.taps[0],()=>sim.site.state.commandPost.focus);
 const video=await stage('12-casque',{seconds:.4,frames:3});assert.ok(video.focus&&video.fov<40);
 await resize(390,844);
 const phone=await stage('13-mobile',{id:'cabPage',lang:'en',seconds:.2,frames:3});assert.ok(phone.fov>100);
 await live();await page.keyboard.press('Tab');await wait(()=>G.panel&&document.querySelector('[data-nav="cabDriver"]'));
 assert.deepEqual(await call(()=>[...document.querySelectorAll('.nav-screen button,.nav-row,.nav-section')].filter(k=>k.clientWidth&&k.scrollWidth>k.clientWidth+3).map(k=>k.innerText.slice(0,30))),[]);
 await shot('14-mobile-menu');await click('[data-nav="cabDriver"]');await wait(()=>!G.panel&&!!sim.site.state.transfer);await pause();
 await resize(1104,662);
 await stage('_stowed',{seconds:3,id:undefined,lang:'fr'});
 await stage('_recall',{id:'crewRecall',seconds:32});
 const passengers=await stage('15-banquette',{id:'cabPassenger',seconds:3});
 assert.equal(passengers.station,'passenger');
 const gun=await stage('16-tourelle',{id:'cabTurret',seconds:3});assert.equal(gun.station,null);
 assert.ok(await call(()=>sim.site.turret.active));
 await stage('_exit',{id:'cabLeave',seconds:4});
 const home=await call(()=>sim.site.motors.door('ship'));
 await call(h=>{
  const p=sim.site.field.player;
  for(let i=0;i<200;i++){
   const yaw=Math.atan2(h.x-p.x,h.z-p.z);if(Math.hypot(h.x-p.x,h.z-p.z)<1.9)break;
   sim.step(.05,{forward:1,yaw});
  }
  for(let i=0;i<12;i++)sim.step(.05,{});
 },home);
 const again=await stage('17-retour',{id:'cabWalkIn',seconds:3});assert.equal(again.unit,'main');
 await stage('_recover',{id:'load',seconds:24});
 const boarded=await stage('_aboard',{id:'cabPilot',seconds:3});
 assert.equal(boarded.cargo,'secured');assert.ok(boarded.attached&&boarded.foreground);
 const port=await stage('18-vesta',{id:'return',until:true});assert.equal(port.mode,'berth');
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
