// The menu, camera and boarding controls run in the actual game. Elapsed
// time is compressed between observations, independently of raster speed.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/orbital-traffic');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1232,height:718},hasTouch:true,deviceScaleFactor:process.env.SPEE_SOFTWARE?.72:1}),errors=[],results={};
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
  else await page.goto(new URL('game.html?qa&streaming&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
  await wait(()=>window.__SPEE_QA?.G.ready);
  await call(()=>{window.q=window.__SPEE_QA;window.G=q.G;});
  console.log('title');await click('[data-open-horizon]');if(resume)await click('[data-continue-flight]');
  await wait(()=>G.mode==='space'&&G.space&&!G.fadeBusy&&G.view.frame&&parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);
  await call(()=>{
   window.holdDraw=true;window.sim=G.space;window.v=G.view;window.snaps=[];

   window.visit=({seconds=0,action,id,command,lang,until=false,input={}}={})=>{
    if(lang)q.opt.lang=lang;
    if(command||action){
     const result=q.horizon.submit(command??'traffic',action?{action,id}:undefined,{quiet:true});
     if(!result.ok)throw Error([command,action,id,result.reason].join(' / '));
    }
    const t=sim.traffic;
    for(let i=0;i<Math.round(seconds*20)+(until?4000:0);i++){
     if(until&&!sim.s.plan&&!t.status()?.durationS&&!t.visitor?.guide)break;
     sim.step(.05,input);
    }
    q.horizon.display(.016,true);q.draw();
    const travel=t.status();
    const deck=v.deck,stats=deck.traffic.stats();
    const hud=document.querySelector('#space-ui');
    const over=[...document.querySelectorAll('#space-ui button,.nav-screen button,.nav-row,.nav-section')].filter(k=>k.clientWidth>0&&(k.scrollWidth>k.clientWidth+3||k.getBoundingClientRect().right>innerWidth+3)).map(k=>k.innerText.slice(0,40));
    let calls=0;
    deck.traffic.group.traverseVisible(o=>{if(o.geometry)calls++;});
    return {travel,stats,calls,mode:sim.s.mode,over,fuel:sim.s.main.fuel,records:sim.log.book.orbital,draws:q.renderer.info.render.calls,
     txt:hud?.innerText??'',gl:q.renderer.getContext().getError(),camera:q.camera.position.toArray(),near:deck.camera.near};
   };
  });
 };
 const pause=()=>call(()=>{window.holdDraw=true;});
 const live=()=>call(()=>{window.holdDraw=false;});
 const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),quality:92,type:'jpeg',animations:'disabled'});};
 const stage=async(label,opts={})=>{
  const r=await call(o=>visit(o),opts);results[label]=r;
  console.log(label,r.mode,r.travel?.id,r.travel?.phase,r.travel?.primary,r.calls,r.over);
  assert.equal(r.gl,0);assert.ok(r.stats.resident<=10&&r.stats.detail<=6);
  assert.ok(!/undefined|NaN|Infinity|\bnull\b/.test(r.txt),r.txt);assert.deepEqual(errors,[]);
  if(!label.startsWith('_'))await shot(label);
  return r;
 };
 const key=async(code,fn)=>{console.log('key',code);await live();await page.keyboard.press(code);await wait(fn);await pause();};
 const resize=async(width,height)=>{await page.setViewportSize({width,height});await wait(()=>Math.abs(q.camera.aspect-innerWidth/innerHeight)<1e-5);};
 const nav=id=>'[data-nav="'+id+'"]';
 const choose=async(id,tap=false)=>{
  const el=page.locator(nav(id)).first();
  if(tap)await el.tap();else await el.click();
 };
 const panel=async label=>{
  const r=await call(()=>{
   const root=document.querySelector('.nav-traffic'),bad=[...root.querySelectorAll('button,.nav-section,.nav-line')].filter(k=>k.clientWidth>0&&k.scrollWidth>k.clientWidth+4).map(k=>k.innerText.slice(0,70));
   return {over:bad,width:root.scrollWidth-root.clientWidth,txt:root.innerText};
  });
  console.log(label,r.width,r.over);results[label]=r;await shot(label);
  assert.ok(r.width<5);assert.deepEqual(r.over,[]);assert.ok(!/undefined|NaN|Infinity|\bnull\b/.test(r.txt),r.txt);
 };
 const until={until:true};
 await boot(false);
 await key('Tab',()=>!!G.panel);await choose('traffic');await panel('01-trafic');
 await choose('traffic-go-port',true);
 await wait(()=>!G.panel&&!!sim.s.plan);
 const gate=await stage('02-approche',{seconds:12});assert.equal(gate.travel.phase,'course');
 const ready=await stage('03-port',until);assert.equal(ready.travel.primary,'scan');
 await key('KeyE',()=>sim.traffic.phase==='scan');
 assert.equal((await stage('_identified',until)).travel.primary,'attach');
 await key('Enter',()=>sim.traffic.phase==='attach');
 const latch=await stage('04-verrou',{seconds:7.9});assert.ok(latch.travel.meters.collarM<70);
 assert.ok(await call(()=>q.horizon.save()));
 await boot(true);
 const docked=await stage('05-amarrage',until);assert.equal(docked.travel.phase,'docked');
 await key('KeyE',()=>!!sim.traffic.visitor);
 const room=await stage('06-galerie');assert.ok(room.stats.room&&room.near<.03);
 await key('KeyE',()=>!!sim.traffic.visitor.guide);
 const refuel=await stage('07-pompe',until);assert.equal(refuel.travel.primary,'fuel');
 await page.locator('[data-helm="primary"]').tap();
 const fuel=await stage('_fuel');assert.ok(fuel.fuel>refuel.fuel);
 await key('KeyX',()=>sim.traffic.visitor.guide==='exit');
 assert.equal((await stage('08-sas',until)).travel.primary,'exit');
 await stage('_exit',{action:'use'});
 await key('KeyU',()=>!!G.panel);
 await choose('traffic-release');await stage('_release',until);
 await resize(390,844);await stage('_narrow',{lang:'en'});
 await key('KeyU',()=>!!G.panel);
 await choose('echo-wreck',true);await panel('09-mobile');await choose('traffic-go-wreck',true);
 await resize(1224,688);
 const w=await stage('10-epave',{until:true,lang:'fr'});assert.equal(w.travel.id,'wreck');
 await stage('_scanW',{action:'scan',until:true});await stage('_dockW',{action:'attach',until:true});
 await stage('11-coursive',{action:'enter'});
 for(const id of ['breaker','seal','recorder']){
  const r=await stage(id==='breaker'?'12-tableau':id==='recorder'?'13-boite-noire':'_seal',{action:'guide',id,until:true});
  assert.equal(r.travel.visitor.focus,id);
  await stage('_do-'+id,{action:'use'});
 }
 assert.ok(await call(()=>q.horizon.save()));
 await call(()=>{window.cp=sim.checkpoint();});
 await stage('_exit2',{action:'leave',until:true});await stage('_leave2',{action:'use'});
 await stage('_release2',{action:'release',until:true});
 for(const id of ['anomaly','relay','rescue']){
  const r=await stage(id==='anomaly'?'14-plasma':id==='relay'?'15-relais':'16-naufrages',{action:'go',id,until:true});
  assert.equal(r.travel.id,id);
  await stage('_scan-'+id,{action:'scan',until:true});
  await call(()=>{
   for(let j=0;j<20&&sim.traffic.status().primary==='tune';j++)sim.command('traffic',{action:'tune',id:1});
  });
  await stage('_action-'+id,{action:'work',until:true});
  if(id==='anomaly')for(let n=0;n<2;n++)await stage('_pass'+n,{action:'work',until:true});
 }
 const tow=await stage('17-remorque',{command:'camera'});assert.notEqual(tow.travel.tow,null);
 const sling=await stage('17b-elingue',{command:'camera'});assert.equal(sling.travel.tow,tow.travel.tow);
 assert.ok(await call(()=>!!v.deck.traffic.group.getObjectByName('rescue-hoist')));
 const end=await stage('18-vesta',{command:'return',until:true});assert.equal(end.mode,'berth');
 assert.ok(await call(()=>!v.deck.traffic.group.getObjectByName('rescue-hoist')));
 assert.equal(end.records[0][4],1);assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
