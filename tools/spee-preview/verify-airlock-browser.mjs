// A full cycle through the D lock, the EVA kernel and the same chamber on return.
// Standard input, fixed-time walker steps between positions and during held levers.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-airlock');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:940,height:600}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(130000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 const slot='uscm.spee.career.v1.3';
 const tick=async(t,forward=0)=>page.evaluate(([t,forward])=>{
  const q=window.__SPEE_QA;
  for(let n=0;n<Math.round(t*30);n++){
   const w=q.G.walker;w.step(1/30,{...q.look,forward});
   if(w.airlock.s.phase==='exterior')break;
  }
 },[t,forward]);
 const state=()=>page.evaluate(()=>{
  const {G}=window.__SPEE_QA,w=G.walker,p=w.player;
  return {...w.airlock.s,x:p.x,z:p.z,near:G.focus?.id,visor:G.view.lockView.visor.visible};
 });
 const target=async id=>{
  await page.evaluate(id=>{
   const q=window.__SPEE_QA,w=q.G.walker,p=w.player,k=q.G.view.lockView.plates.find(b=>b.q.id===id).q;
   const x=k.x+1.23*Math.sin(k.yaw),z=k.z+1.23*Math.cos(k.yaw);
   Object.assign(q.look,{yaw:Math.atan2(k.x-x,k.z-z),pitch:Math.atan2(k.y-1.66,1.23)});
   Object.assign(p,{x,z,...q.look,vx:0,vz:0});
  },id);
  await page.waitForFunction(id=>window.__SPEE_QA.G.focus?.id===id,id);
 };
 const use=async id=>{
  await page.keyboard.down('e');await page.waitForFunction(id=>window.__SPEE_QA.G.walker?.airlock?.handle===id,id);
  await page.evaluate(()=>{
   const {G}=window.__SPEE_QA,w=G.walker;
   for(let i=0;i<36;i++)w.airlock.operate(w.player,1/30,{use:true});
  });
  await page.keyboard.up('e');
  await page.waitForFunction(()=>window.__SPEE_QA.G.walker.airlock.progress===0);
 };
 const face=async yaw=>page.evaluate(yaw=>{Object.assign(window.__SPEE_QA.look,{yaw,pitch:-.08});},yaw);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;q.setCareer(q.createCareer({name:'LOCK QA',seed:2199}),'3');q.enterHub('D');
  Object.assign(q.look,{yaw:-Math.PI/2,pitch:-.05});Object.assign(q.G.walker.player,{x:-6.4,z:0});
 });
 await shot('01-seuil-a');await target('suit');await shot('02-scaphandre');await use('suit');
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.player.suited);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;Object.assign(q.G.walker.player,{x:-7.9,z:0});
 });
 await face(-Math.PI/2);await tick(1.13,1);await tick(.53);
 await target('out');await shot('03-commande');await use('out');await tick(3.2);
 results.cycle=await state();
 assert.equal(results.cycle.phase,'vent');assert.equal(results.cycle.inside,0);assert.equal(results.cycle.outside,0);
 await face(Math.PI*.81);await shot('04-vide');
 await tick(5.4);await face(-Math.PI/2);await shot('05-seuil-b');results.exit=await state();
 assert.equal(results.exit.outside,1);assert.equal(results.exit.p,0);assert.equal(results.exit.visor,true);
 await tick(.88,1);await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='eva');
 await shot('06-coque');
 results.space=await page.evaluate(()=>{
  const {G}=window.__SPEE_QA,p=G.eva.player;
  return {at:p.pos,air:p.oxygen,sites:G.eva.sites.map(s=>s.id),origin:G.eva.hatch.at,xp:G.career.state.xp};
 });
 assert.deepEqual(results.space.sites,['hull']);assert.ok(results.space.air<100);
 await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));
 const cp=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);
 assert.equal(cp.decks.lock.phase,'exterior');assert.ok(cp.decks.suit.p.pos[0]<-19);
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 await page.locator('.menu .main').click();await page.locator('.item.main').filter({hasText:'LOCK QA'}).click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='eva'&&!window.__SPEE_QA.G.fadeBusy);
 await page.evaluate(()=>Object.assign(window.__SPEE_QA.look,{yaw:Math.PI/2,pitch:0}));
 await page.waitForFunction(()=>window.__SPEE_QA.G.eva.player.target==='hatch');await shot('07-retour');
 await page.keyboard.down('e');await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='hub');await page.keyboard.up('e');
 await tick(2.6);results.return=await state();await shot('08-pression');
 assert.equal(results.return.phase,'fill');assert.ok(results.return.p>10);assert.ok(results.return.p<101);
 await tick(5.7);await shot('09-ouverture');results.end=await state();
 assert.equal(results.end.phase,'rest');assert.equal(results.end.inside,1);assert.equal(results.end.p,101);
 await tick(1.7,1);await tick(.5);await shot('10-pont-d');
 assert.equal((await state()).suited,false);assert.equal(results.space.xp,await page.evaluate(()=>window.__SPEE_QA.G.career.state.xp));
 assert.deepEqual(errors,[]);console.log(JSON.stringify(results));
}finally{await writeFile(resolve(output,'airlock.json'),JSON.stringify({results,errors},null,2));await browser.close();}
