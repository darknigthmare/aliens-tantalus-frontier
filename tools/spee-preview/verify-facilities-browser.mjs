// Coupled tests against a built Solstice with a V1 career and completed
// sample works. Camera placement shortens the journey between test plots.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-solstice');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1170,height:710},deviceScaleFactor:.6}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,1600));}});
// Optional on software-only CI: keep the actual RAF input, AI and persistence
// loop, render each capture through the game's own WebGL draw function.
const onDemand=process.env.SPEE_CAPTURE_ONLY==='1';
const shot=async label=>{
 if(process.env.SPEE_SHOTS&&!process.env.SPEE_SHOTS.split(',').includes(label))return;
 if(onDemand)await page.evaluate(()=>window.captureScene());
 await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(300000);

try{
 await page.addInitScript(()=>{
  const pad={mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
  window.padPress=(n,on)=>pad.buttons[n].pressed=on;
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
  localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0}));
 });
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const frame=async()=>{const t=await page.evaluate(()=>window.__SPEE_QA.G.time);await page.waitForFunction(t=>window.__SPEE_QA.G.time>t+.068,t);};
 if(onDemand)await page.evaluate(()=>{
  const q=window.__SPEE_QA,r=q.renderer,render=r.render,skip=()=>{};
  r.render=skip;
  window.captureScene=()=>{r.render=render;try{q.draw();}finally{r.render=skip;}};
 });
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Merle',seed:2002});
  c.foundColony();
  const s=c.save();s.location='OR-41';
  for(const [profileId,kit,gx,gz] of [
   ['CB-AGR-01','wy',1,4],['CB-IND-01','seegson',5,4],['CB-SUP-07','seegson',1,8],
   ['CB-SUP-01','frontier',-3,8],['CB-SCI-01','wy',5,8],['CB-IND-03','frontier',-8,8]
  ])s.city.grid.structures.push({instanceId:'s'+s.city.serial++,profileId,kit,gx,gz,enabled:true});
  s.city.yard.rooms=[{x:0,z:-3,k:'lock'},{x:0,z:-2,k:'hall'},{x:0,z:-1,k:'shop'}];
  q.setCareer(q.createCareer({},s),'3');q.opt.third=false;q.enterColony();
  window.gotoPlot=(id,view)=>{
   const w=q.G.walker,p=w.player,y=q.G.yard.yard,f=y.facilities.get(id),v=f.station,e=f.entries[0];
   let x=v.approach.x,z=v.approach.z,yaw=Math.atan2(v.x-x,v.z-z),pitch=Math.atan2(v.y-1.66,Math.hypot(v.x-x,v.z-z));
   if(view==='street'){x=e.x+1;z=e.z-5.8;yaw=-.14;pitch=.03;}
   if(view==='aisle'){x=e.x;z=e.z+1;yaw=.09;pitch=-.06;}
   if(view==='connector'){x=2.5;z=-3.4;yaw=0;pitch=-.08;}
   Object.assign(q.look,{yaw,pitch});
   Object.assign(p,{x,z,y:w.site.ground(x,z),yaw,pitch,vx:0,vz:0});
  };
 });
 await frame();console.log('entered Solstice');
 const visit=async(id,view='console')=>{
  console.log(id,view);await page.evaluate(([id,view])=>window.gotoPlot(id,view),[id,view]);await frame();
  if(view==='console'){
   await page.waitForFunction(id=>window.__SPEE_QA.G.focus?.fx?.id==='facility:'+id,id);
   const report=await page.evaluate(()=>{const q=window.__SPEE_QA.G;return {text:q.yard.verb(q.focus.fx),why:q.yard.facts(q.focus.fx).why};});
   console.log(report);return report;
  }
 };
 const work=async(id,pad=false)=>{
  if(pad)await page.evaluate(()=>window.padPress(2,true));else await page.keyboard.down('e');
  await page.waitForFunction(id=>window.__SPEE_QA.G.career.yard.state.shifts[id],id);
  if(pad)await page.evaluate(()=>window.padPress(2,false));else await page.keyboard.up('e');
  await frame();
 };
 const read=()=>page.evaluate(()=>{
  const q=window.__SPEE_QA.G,y=q.career.cityView();
  return {stock:y.yard.stock,shifts:y.yard.shifts,budget:y.budget,doors:q.walker.site.doors.length,
   workers:q.walker.npcs.filter(p=>p.shift).length,visits:q.yard.yard.facilities.size};
 });
 results.before=await read();assert.equal(results.before.visits,12);assert.ok(results.before.workers);
 await visit('s0','street');await shot('01-reacteur');
 await page.keyboard.down('w');
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.player.z>1.3);
 await page.keyboard.up('w');await frame();await shot('02-entree');
 const report=await visit('s0');assert.equal(report.why,null);assert.match(report.text,/Synchroniser/);
 await shot('03-poste');await work('s0');results.power=await read();
 assert.equal(results.power.budget.energy,results.before.budget.energy+12);await shot('04-actif');
 await visit('s2','connector');await shot('05-raccord');
 await visit('s3','aisle');await shot('06-abri');
 await visit('s6','aisle');await shot('07-serre');
 assert.equal((await visit('s6')).why,'water');
 assert.equal((await visit('s2')).why,null);await shot('07b-membranes');await work('s2');
 results.water=await read();
 assert.equal(results.water.budget.water,results.before.budget.water+10);
 assert.equal((await visit('s6')).why,null);await shot('07c-recolte');await work('s6',true);
 results.crop=await read();assert.equal(results.crop.stock.food,results.before.stock.food+6);
 await page.evaluate(()=>{const q=window.__SPEE_QA;q.opt.lang='en';q.opt.third=true;});
 await page.setViewportSize({width:844,height:390});
 assert.match((await visit('s7')).text,/drill/);await shot('08-surface');await work('s7');
 results.drill=await read();assert.equal(results.drill.stock.ore,results.before.stock.ore+4);
 await page.setViewportSize({width:1170,height:710});
 await page.evaluate(()=>{window.__SPEE_QA.opt.third=false;});
 await visit('s8','street');await shot('09-sas');
 await visit('s10','aisle');await shot('10-clinique');
 await visit('s11','aisle');await shot('11-raffinerie');
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,stored=Object.entries(localStorage).find(([k])=>k.includes('career')&&k.includes('3'));
  q.setCareer(q.createCareer({},JSON.parse(stored[1])),'3');q.enterColony();
 });
 await frame();
 results.load=await read();assert.deepEqual(results.load.shifts,results.drill.shifts);assert.deepEqual(results.load.stock,results.drill.stock);
 assert.equal((await visit('s0')).why,'worked');await shot('12-loaded');
 assert.deepEqual(errors,[]);console.log(JSON.stringify(results));
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({...results,errors},null,2));
 await browser.close();
}
