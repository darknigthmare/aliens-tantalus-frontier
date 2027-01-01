// A real title screen, bench, trial and return. Pose captures use a fixed simulation step.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-stores');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:695}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(150000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();
 await page.locator('[data-open-exercise]').click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await shot('01-armurerie');
 const search=page.locator('.bench-find input');
 await search.fill('M240 Incinerator');await page.locator('[data-arm="m240_incinerator"]').click();
 await search.fill('M41A Pulse Rifle');await page.locator('[data-arm="m41a_pulse_rifle"]').click();
 await page.locator('[data-bench-tab="parts"]').click();
 await page.locator('[data-module="rail-light"]').click();
 await page.locator('[data-module="stock-recoil"]').click();
 const layout=()=>page.evaluate(()=>{
  const a=document.querySelector('.stores').getBoundingClientRect(),b=document.querySelector('.bench-side').getBoundingClientRect();
  const off=r=>r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5;
  return {x:innerWidth,y:innerHeight,overlap:a.right>b.left+.1&&a.top<b.bottom-.1,overflow:off(a)||off(b)};
 });
 results.layout=[await layout()];
 await shot('02-montage');
 await page.locator('[data-trial]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 await shot('03-cibles');
 results.pair=await page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op;
  q.G.panel='photo';q.opt.third=false;
  window.sample=(duration,input={},third=false)=>{
   const sample=dt=>{
    op.step(dt,input);for(const e of op.drain())q.G.view.event(e);
    q.G.view.update(dt,{time:op.time,aim:!!input.aim,shakeOn:false,third});
   };
   for(;duration>1e-8;duration-=1/30)sample(Math.min(1/30,duration));
   q.scene.updateMatrixWorld(true);q.hudNow();q.draw();
   const w=q.camera.getObjectByName('m41a_pulse_rifle'),read=w?.getObjectByName('player-rounds');
   const d=op.arsenal.feeds.ground;
   return {rounds:op.arsenal.rounds(),led:op.arsenal.activeLed,left:read?.position.x,mag:w?.getObjectByName('magazine')?.visible,
    held:q.camera.getObjectByName('player-held')?.children.length,drop:d.length,loose:q.G.view.root.getObjectByName('field-magazine')?.visible,
    nTargets:op.enemies.filter(e=>e.range).length,hits:op.player.hits,handling:op.handling?.action,
    reserve:op.arsenal.state.reserve[op.arsenal.active],recoverable:d[0]?.rounds};
  };
  window.checkCarriers=()=>{
   const p=q.G.view.root.getObjectByName('player-body'),g=q.camera.getObjectByName('m41a_pulse_rifle');
   const carried=id=>!!p?.getObjectByName('secured-'+id)?.visible;
   const box=g?.getObjectByName('magazine');
   return {primary:carried('m41a_pulse_rifle'),pistol:carried('m4a3_service_pistol'),
    tracker:carried('m314_motion_tracker'),visible:p?.getObjectByName(op.presentation.id)?.visible,
    hand:op.presentation.id,placement:box?.userData.placement,number:box?.userData.number};
  };
  return op.arsenal.service().parts;
 });
 assert.equal(results.pair.side_rail,'rail-light');assert.equal(results.pair.stock,'stock-recoil');
 const sample=(...args)=>page.evaluate(a=>window.sample(...a),args);
 results.first=await sample(.04,{fire:true,yaw:0,pitch:-.026});
 assert.equal(results.first.nTargets,6);assert.equal(results.first.hits,1);
 assert.equal(results.first.led,'94');assert.ok(results.first.left>0);
 await sample(.3,{});await sample(.034,{inspect:true});results.inspect=await sample(.59);
 await shot('04-inspection');
 assert.equal(results.inspect.handling,'inspect');assert.equal(results.inspect.rounds,94);
 await sample(2.5);
 await sample(.034,{checkAmmo:true});results.check=await sample(.61);
 await shot('05-controle');assert.equal(results.check.rounds,94);
 await sample(1.7);
 await sample(.034,{reload:true,dropMag:true});
 const duration=await page.evaluate(()=>window.__SPEE_QA.G.op.player.reloading);
 results.removed=await sample(duration*.37);
 assert.equal(results.removed.drop,1);assert.equal(results.removed.mag,false);
 assert.equal(results.removed.loose,true);assert.equal(results.removed.rounds,1);
 assert.equal(results.removed.recoverable,93);await shot('06-ejection');
 results.insert=await sample(duration*.2);assert.equal(results.insert.mag,true);
 await shot('07-insertion');
 results.complete=await sample(duration*.52,{pitch:-1});
 assert.equal(results.complete.rounds,95);await shot('08-chargeur');
 results.recovery=await sample(.03,{pitch:-1,use:true,usePressed:true});
 assert.equal(results.recovery.drop,0);assert.equal(results.recovery.reserve+results.recovery.rounds,results.first.reserve+94);
 await sample(.034,{holster:true});results.stowed=await sample(.8);
 assert.equal(results.stowed.held,0);
 await sample(.034,{holster:true});await sample(.85,{pitch:0},true);
 await shot('09-troisieme-personne');
 const carrier=()=>page.evaluate(()=>window.checkCarriers());
 results.carry=await carrier();
 assert.ok(!results.carry.primary&&results.carry.pistol&&results.carry.tracker);
 await sample(.024,{tracker:true},true);await sample(.61,{},true);
 results.tool=await carrier();
 assert.ok(results.tool.primary&&results.tool.pistol&&!results.tool.tracker);
 assert.equal(results.tool.hand,'m314_motion_tracker');
 await shot('09b-detecteur');
 await sample(.08,{},false);await shot('09c-ecran');
 await sample(.031,{tracker:true});await sample(.65,{});
 await sample(.03,{fire:true});await sample(.32);
 await sample(.031,{reload:true});await sample(duration*.347);
 results.keep=await carrier();
 assert.equal(results.keep.placement,'pocket');assert.ok(results.keep.number>0);
 await shot('09d-conserver');
 await sample(duration*.24);
 results.draw=await carrier();assert.equal(results.draw.placement,'draw');
 await shot('09e-prelever');
 await sample(duration*.46);
 await page.evaluate(()=>window.__SPEE_QA.G.op.switchWeapon('m4a3_service_pistol'));
 await sample(.85,{},true);results.drawn=await carrier();
 assert.equal(results.drawn.hand,'m4a3_service_pistol');assert.ok(results.drawn.primary&&!results.drawn.pistol&&results.drawn.tracker);
 await shot('09f-arme-de-poing');
 await page.evaluate(()=>{window.__SPEE_QA.G.panel=null;});
 await page.keyboard.press('Escape');
 await page.getByText('Retour à l’établi',{exact:true}).click();
 await page.waitForSelector('[data-module]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 assert.deepEqual(await saves(),initial);
 for(const [width,height] of [[390,844],[844,390],[1366,768]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(360);
  results.layout.push(await layout());await shot('10-'+width);
 }
 assert.equal(results.layout.some(q=>q.overflow||q.overlap),false,JSON.stringify(results.layout));
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(resolve(output,'stores.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
