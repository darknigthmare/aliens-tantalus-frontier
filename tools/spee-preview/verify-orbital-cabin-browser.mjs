// The menu, camera and boarding controls run in the actual game. Elapsed
// time is compressed between observations, independently of raster speed.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/flight-cabin');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1232,height:718},hasTouch:true,deviceScaleFactor:process.env.SPEE_SOFTWARE?.72:1}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(process.env.SPEE_SOFTWARE?150000:67000);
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
  await wait(()=>!G.fadeBusy);
  await call(async resume=>{
   if(resume){
    q.setCareer(q.createCareer({},JSON.parse(localStorage.getItem('uscm.spee.career.v1.3'))));
    await q.horizon.restore();
   }else{
    q.setCareer(q.createCareer({name:'QA-CABIN',seed:2147}));
    const a=G.career.duty.launch('vehicle-009-ud-4l-cheyenne-dropship');
    if(!a.ok)throw Error(a.reason);
    const p=a.patrol;
    p.command('cargo');p.command('board');for(let i=0;i<580;i++)p.step(.05);
    await q.horizon.start(G.career.duty.navigation);
   }
  },resume);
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
     if(until&&!sim.s.plan&&!t.status()?.durationS&&!sim.cabin.read()?.busy&&!sim.cabin.read()?.guide)break;
     sim.step(.05,input);
    }
    q.horizon.display(.016,true);q.draw();
    const c=sim.cabin.read();const travel=c?{...c,cargo:!!c.cargo,apc:c.apc?.hp}:null;
    const deck=v.deck,stats=deck.traffic.stats();
    const hud=document.querySelector('#space-ui');
    const over=[...document.querySelectorAll('#space-ui button,.nav-screen button,.nav-row,.nav-section')].filter(k=>k.clientWidth>0&&(k.scrollWidth>k.clientWidth+3||k.getBoundingClientRect().right>innerWidth+3)).map(k=>k.innerText.slice(0,40));
    let calls=0;
    deck.traffic.group.traverseVisible(o=>{if(o.geometry)calls++;});
    return {travel,stats,calls,mode:sim.s.mode,over,fuel:sim.s.main.fuel,cut:deck.interior?.gallery.cut,clamps:deck.interior?.lift?.clamps.length,draws:q.renderer.info.render.calls,
     txt:hud?.innerText??'',gl:q.renderer.getContext().getError(),camera:q.camera.position.toArray(),near:deck.camera.near};
   };
  });
 };
 const pause=()=>call(()=>{window.holdDraw=true;});
 const live=()=>call(()=>{window.holdDraw=false;});
 const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),quality:92,type:'jpeg',animations:'disabled'});};
 const stage=async(label,opts={})=>{
  const r=await call(o=>visit(o),opts);results[label]=r;
  console.log(label,r.mode,r.travel?.station,r.travel?.transfer,r.travel?.job,r.calls,r.over);
  assert.equal(r.gl,0);assert.ok(r.stats.resident<=10&&r.stats.detail<=6);
  assert.ok(!/undefined|NaN|Infinity|\bnull\b/.test(r.txt),r.txt);assert.deepEqual(errors,[]);
  if(!label.startsWith('_'))await shot(label);
  return r;
 };
 const key=async(code,fn)=>{
  console.log('key',code);
  await live();await page.keyboard.press(code);
  try{await page.waitForFunction(fn,null,{polling:100,timeout:process.env.SPEE_SOFTWARE?150000:34000});}
  finally{
   await pause();
   console.log(await call(()=>[G.mode,G.panel,sim.s.time,sim.cabin.active,sim.cabin.read()?.transfer,sim.s.camera,sim.s.cockpit.active,document.querySelector('#space-ui')?.innerText.slice(-130)]));
  }
 };
 const resize=async(width,height)=>{await page.setViewportSize({width,height});await wait(()=>Math.abs(q.camera.aspect-innerWidth/innerHeight)<1e-5);};
 const nav=id=>'[data-nav="'+id+'"]';
 const choose=async(id,tap=false)=>{
  const el=page.locator(nav(id)).first();
  if(tap)await el.tap();else await el.click();
 };
 const panel=async label=>{
  const r=await call(()=>{
   const root=document.querySelector('.oc-board,.nav-flight'),bad=[...root.querySelectorAll('button,.nav-section,.nav-line')].filter(k=>k.clientWidth>0&&k.scrollWidth>k.clientWidth+4).map(k=>k.innerText.slice(0,70));
   return {over:bad,width:root.scrollWidth-root.clientWidth,txt:root.innerText};
  });
  console.log(label,r.width,r.over);results[label]=r;await shot(label);
  assert.ok(r.width<5);assert.deepEqual(r.over,[]);assert.ok(!/undefined|NaN|Infinity|\bnull\b/.test(r.txt),r.txt);
 };
 const until={until:true};
 await boot(false);
 const berth=await stage('01-berceau');assert.equal(berth.mode,'berth');
 await key('KeyI',()=>sim.flightDeck.active);
 await key('KeyK',()=>!!sim.cabin.active);
 const pass=await stage('02-transfert',{seconds:1.04});
 assert.equal(pass.travel.transfer,'away');assert.ok(pass.cut>0);
 const crew=await stage('03-releve',{seconds:2.9});
 assert.equal(crew.travel.transfer,'relieve');assert.equal(crew.clamps,4);
 assert.ok(await call(()=>q.horizon.save()));
 await boot(true);
 const aboard=await stage('04-palier',until);
 assert.equal(aboard.travel.pilot,'Zielinski');assert.equal(aboard.travel.station,'gallery');
 await key('Tab',()=>!!G.panel);await panel('05-postes');
 await choose('ocRear',true);
 await stage('06-transition',{seconds:1});
 const rear=await stage('07-copilote',until);assert.equal(rear.travel.station,'copilot');
 await stage('08-tubes',{seconds:.1,input:{ocPitch:-.77}});
 const tube=async(kind,u,vv,touch=true)=>{
  const where=await call(([kind,u,vv])=>{
   const d=v.deck,screen=d.interior.tubes.panels.find(a=>a.kind===kind).plane;
   const {width:w,height:h}=screen.geometry.parameters;
   const p=screen.localToWorld(screen.position.clone().set((u-.5)*w,(vv-.5)*h,0)).project(d.camera);
   const b=q.renderer.domElement.getBoundingClientRect();
   const x=(p.x+1)*.5,y=(1-p.y)*.5;
   return {id:sim.cabin.pick(x,y),x:b.left+b.width*x,y:b.top+b.height*y};
  },[kind,u,vv]);
  console.log('glass',kind,where);
  if(touch)await page.touchscreen.tap(where.x,where.y);else await page.mouse.click(where.x,where.y);
  const started=await call(()=>{
   q.horizon.mapInput({side:0,forward:0},{hit:()=>false,down:()=>false,P:()=>false,H:()=>false});
   return sim.cabin.read().job;
  });
  assert.equal(started,where.id);return started;
 };
 assert.equal(await tube('link',.55,.26,false),'ocTest');
 const test=await stage('09-test',{seconds:1});assert.equal(test.travel.job,'ocTest');
 assert.ok(await call(()=>q.horizon.save()));
 await boot(true);
 const ok=await stage('10-retour',until);assert.equal(ok.travel.notice,'ocGreen');
 await key('Tab',()=>!!G.panel);await panel('11-pupitre');
 await choose('ocSecure');
 for(let i=0;i<4;i++){
  const lens=await stage('11-'+i+'-capteur',{seconds:i?.90:.45});
  assert.equal(lens.travel.scan,i);
 }
 const locks=await stage('12-attaches',until);assert.ok(locks.travel.verified);
 await page.locator('[data-helm="ocBay"]').first().tap();
 const bay=await stage('13-soute');assert.ok(bay.travel.view);
 await key('KeyF',()=>!!sim.cabin.read()?.alarm);
 await stage('14-secours');
 await key('KeyB',()=>!sim.cabin.read()?.view);
 await key('KeyH',()=>!!sim.cabin.read()?.transfer);
 const shop=await stage('15-atelier',until);assert.equal(shop.travel.station,'starboard');
 await key('KeyF',()=>!sim.cabin.read()?.alarm);
 await key('KeyJ',()=>!!sim.cabin.read()?.transfer);
 await stage('16-arrimage',until);
 await resize(390,844);await stage('17-mobile',{lang:'en'});
 await key('Tab',()=>!!G.panel);await panel('18-mobile');
 await choose('ocComms',true);
 const report=await stage('19-ack',until);assert.ok(report.travel.linked);
 await resize(1224,688);
 await stage('_wide',{seconds:.25});
 assert.equal(await tube('locks',.5,.71),'ocSecure');
 await stage('_again',until);
 await page.locator('[data-helm="ocBench"]').first().tap();
 const seat=await stage('20-bench',until);assert.equal(seat.travel.station,'bench');
 await key('KeyG',()=>!!sim.cabin.read()?.transfer);
 await stage('21-gallery',until);
 await stage('22-stairs',{seconds:.81,input:{forward:1}});
 await key('KeyK',()=>!!sim.cabin.read()?.returning);
 await stage('23-return',{seconds:3});
 const back=await stage('24-pilot',until);assert.equal(back.travel,null);
 assert.ok(await call(()=>sim.canReturn&&sim.s.crew.every(m=>m.mount.index>0)));
 await stage('25-orbit',{command:'undock',until:true});
 await key('KeyK',()=>!!sim.cabin.active);const orbit=await stage('26-relief',until);
 assert.equal(orbit.mode,'station');
 await key('KeyR',()=>sim.cabin.read()?.returning==='return');
 const recovery=await stage('27-recovery',until);assert.equal(recovery.mode,'berth');
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
