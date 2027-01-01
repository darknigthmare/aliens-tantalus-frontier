// Observe actual first-person geometry with a fixed step between service markers.
import {loanGun,rangeOptions} from '../../src/spee/game/firing-range.mjs';
import {ARMORY} from '../../src/spee/core/armory.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-drills');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1110,height:688}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
page.setDefaultTimeout(190000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});});
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.locator('[data-open-exercise]').click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('[data-trial]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 await page.evaluate(()=>{
  window.holdDraw=true;
  const q=window.__SPEE_QA;
  window.sample=(kit,act,frames,tps)=>{
   q.startField(kit);
   const {G}=q,op=G.op;G.panel='photo';q.opt.third=tps;
   const tick=(dt,input={})=>{
    op.step(dt,input);for(const e of op.drain())G.view.event(e);
    G.view.update(dt,{time:op.time,aim:!!input.aim,shakeOn:false,third:tps});
   };
   tick(.031);
   if(act!=='idle')tick(.004,{[act]:true});
   if(!op.handling&&act!=='idle')throw Error(act+' is not running on '+op.arsenal.active);
   const d=act==='idle'?1:act==='reload'?op.player.reloading:op.handling.duration;
   let progress=0;
   const r=[];
   for(const k of frames){
    for(let n=(k-progress)*d;n>1e-8;n-=.04)tick(Math.min(n,.04));
    progress=k;
    q.draw();
    const held=q.camera.getObjectByName('player-held');
    const points={};
    for(const name of ['player-rounds','supply-window','cylinder','speedloader','single-cartridge','loading-round']){
     const mesh=held?.getObjectByName(name);
     if(!mesh||!mesh.visible)continue;
     const p=mesh.getWorldPosition(new q.T.Vector3()).project(q.camera);
     points[name]=p.toArray().map(n=>Number(n.toFixed(3)));
    }
    const stats={weapon:op.arsenal.active,amount:op.ammoReading.count,step:op.handling?.step,progress:op.handling?.progress,points};
    r.push([k,stats,q.renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]]);
   }
   return r;
  };
 });
 const take=async (base,act,data,tps=false,parts={},used=0)=>{
  const p=ARMORY.find(p=>p.base===base);
  const a=loanGun(p.id,{parts},{crossover:true});
  if(used)assert.ok(a.fireWeapon(p.id,used).ok);
  const kit=rangeOptions(a,{});
  for(const [k,stats,jpeg] of await page.evaluate(a=>window.sample(...a),[kit,act,data,tps])){
   const n=String(base).padStart(3,'0')+'-'+act+(tps?'-tps':'')+(parts.magwell?'-rapid':'')+'-'+Math.round(k*100);
   await writeFile(resolve(output,n+'.jpg'),Buffer.from(jpeg,'base64'));
   console.log(n,JSON.stringify(stats));
   results[n]=stats;
   assert.equal(stats.weapon,p.id);
   if(act!=='reload')assert.equal(stats.amount,a.rounds(p.id));
   for(const [part,xyz] of Object.entries(stats.points)){
    assert.ok(xyz.every(Number.isFinite));
    if(!tps&&act!=='idle')assert.ok(xyz.every(n=>Math.abs(n)<.97),n+' '+part+' '+xyz);
   }
  }
 };
 await take(21,'checkAmmo',[.5],false,{},2);
 await take(21,'reload',[.43],false,{},3);
 await take(270,'checkAmmo',[.47],false,{},1);
 await take(270,'reload',[.345,.5],false,{magwell:'mag-speedloader'},5);
 await take(7,'reload',[.368],false,{},1);
 await take(22,'reload',[.332],false,{},1);
 await take(11,'reload',[.32],false,{},1);
 await take(6,'checkAmmo',[.5],false,{},63);
 await take(5,'checkAmmo',[.5],false,{},102);
 await take(2,'checkAmmo',[.5],false,{},31);
 await take(1,'checkAmmo',[.5],false,{},27);
 await take(25,'checkAmmo',[.54],false,{},9);
 await take(3,'checkAmmo',[.55],false,{},7);
 await take(4,'checkAmmo',[.55],false,{},3);
 await take(20,'checkAmmo',[.48],false,{},9);
 await take(4,'inspect',[.3,.695]);
 await take(31,'inspect',[.295,.7]);
 await take(1,'idle',[.14,8.52]);
 await take(14,'inspect',[.35],true);
 await take(5,'inspect',[.32,.72],true);
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'drills.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
