// The menu, camera and boarding controls run in the actual game. Elapsed
// time is compressed between observations, independently of raster speed.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/service');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1232,height:718},hasTouch:true,deviceScaleFactor:process.env.SPEE_SOFTWARE?.72:1}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
page.setDefaultTimeout(67000);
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
    q.setCareer(q.createCareer({name:'QA-V204',seed:2147}));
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
     if(until&&!sim.s.plan&&!t.status()?.durationS&&!t.visitor?.guide&&!t.visitor?.phase&&!t.visitor?.interior?.work)break;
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
   const root=document.querySelector('.nav-traffic,.nav-fleet'),bad=[...root.querySelectorAll('button,.nav-section,.nav-line')].filter(k=>k.clientWidth>0&&k.scrollWidth>k.clientWidth+4).map(k=>k.innerText.slice(0,70));
   return {over:bad,width:root.scrollWidth-root.clientWidth,txt:root.innerText};
  });
  console.log(label,r.width,r.over);results[label]=r;await shot(label);
  assert.ok(r.width<5);assert.deepEqual(r.over,[]);assert.ok(!/undefined|NaN|Infinity|\bnull\b/.test(r.txt),r.txt);
 };
 const until={until:true};
 await boot(false);
 await key('KeyU',()=>!!G.panel);await panel('01-trafic');
 const marker=await call(()=>{
  const rect=document.querySelector('.nav-traffic canvas').getBoundingClientRect();
  const p=sim.traffic.read().watch.units[0].pos;
  return {x:rect.x+rect.width*(.5+p.z*.444*642/(2600*920)),y:rect.y+rect.height*(.5-p.y*.444/2600)};
 });
 await page.touchscreen.tap(marker.x,marker.y);await wait(()=>document.querySelector('.nav-fleet'));
 await panel('02-flotte');
 await choose('fleet-go-fleet:halde');await wait(()=>!G.panel&&!!sim.s.plan);
 const gate=await stage('03-approche',{seconds:14});assert.equal(gate.travel.phase,'course');
 const ready=await stage('04-halde',until);assert.equal(ready.travel.primary,'attach');
 await key('Enter',()=>sim.traffic.phase==='attach');
 const docked=await stage('05-amarrage',until);assert.equal(docked.travel.phase,'docked');
 await key('KeyE',()=>!!sim.traffic.visitor);
 const car=await stage('06-transfert',{seconds:1.55});assert.equal(car.travel.visitor.fleet.phase,'board');
 assert.ok(await call(()=>{
  const cage=v.deck.traffic.group.getObjectByName('shaft');
  const eye=cage.worldToLocal(v.deck.camera.getWorldPosition(new q.T.Vector3()));
  return cage.visible&&Math.abs(eye.x)+Math.abs(eye.z)+Math.abs(eye.y-1.61)<.008;
 }));
 await boot(true);
 const room=await stage('07-bord',until);assert.equal(room.stats.fleet.aboard,'fleet:halde');
 await stage('08-quart',{seconds:.12,input:{visitYaw:0,visitPitch:-.12}});
 await stage('_aisle',{seconds:.58,input:{visitYaw:0,forward:1}});
 await stage('08b-crew',{seconds:.06,input:{visitYaw:1.04,visitPitch:-.24}});
 await key('KeyU',()=>!!G.panel);await panel('09-postes');
 const route=async op=>page.locator('[data-station="'+op+'"]').first().tap();
 await route('destination');
 const focus=await stage('10-pupitre',until);assert.ok(focus.travel.visitor.focus);
 await key('KeyU',()=>!!G.panel);await panel('11-cartes');
 await choose('fleet-course-OR-12');await stage('_or12',until);
 await key('KeyU',()=>!!G.panel);await choose('fleet-deck-C');await panel('12-soute');
 await route('freight');await stage('13-trajet',{seconds:4.7});
 await call(()=>{for(let n=0;n<900&&!sim.traffic.visitor.interior.work;n++)sim.step(.05);});
 const lift=await stage('14-ascenseur',{seconds:.83});assert.ok(lift.travel.visitor.fleet.order);
 await boot(true);
 const hold=await stage('15-fret',until);assert.equal(hold.travel.visitor.fleet.letter,'C');
 await page.locator('[data-helm="primary"]').tap();
 const load=await stage('16-lot',until);assert.equal(load.travel.visitor.fleet.unit.draft.load,5);
 await resize(390,844);await stage('_narrow',{lang:'en'});
 await key('KeyU',()=>!!G.panel);await panel('17-narrow');await choose('fleet-deck-A');await route('helm');
 await resize(1224,688);const helm=await stage('18-helm',until);assert.equal(helm.travel.visitor.fleet.letter,'A');
 await key('KeyE',()=>!!sim.traffic.status()?.visitor?.fleet?.unit?.signed);
 await stage('19-signed');await key('KeyU',()=>!!G.panel);await panel('20-signed');
 await choose('fleet-return',true);await stage('21-sas',{seconds:1});
 const end=await stage('22-vesta',until);assert.equal(end.mode,'berth');
 assert.equal(end.stats.fleet?.aboard,null);
 const ship=await call(()=>G.career.fleet().ships[0]);
 assert.equal(ship.to,'OR-12');assert.equal(ship.status,'transit');
 await key('KeyU',()=>!!G.panel);await choose('fleet');await choose('fleet-halde');await panel('23-sailing');
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
