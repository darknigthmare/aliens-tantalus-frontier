// Real navigation plus independent verification of the mounted model and paint.
// Set BASE_URL to the built /uscm/ directory or the preview root.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-liveries');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:695}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,1600));}});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(90000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();
 await page.locator('[data-open-exercise]').click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 const click=selector=>{console.log(selector);return page.locator(selector).click();};
 const fill=(attr,text)=>page.locator('[data-lookup="'+attr+'"]').fill(text);
 const tab=name=>click('[data-bench-tab="'+name+'"]');
 const choose=(attr,id)=>click('[data-'+attr+'="'+id+'"]');
 const frame=()=>page.evaluate(()=>{const q=window.__SPEE_QA;q.G.studio?.step(.015);q.draw();});
 const read=sel=>page.locator(sel).innerText();
 await tab('parts');await fill('module','drum');
 await choose('view','afe-drum');
 assert.match(await read('.bench-note'),/Aperçu/);
 assert.match(await read('.bench-specs'),/152/);
 await choose('module','afe-drum');
 await fill('module','sylhet');await choose('module','afe-sylhet');
 await fill('module','pointeur');await choose('module','rail-pointer');
 await fill('module','nagpur');await choose('module','afe-nagpur');
 await fill('module','grip');await choose('module','grip-tactical');
 await fill('module','');await frame();await shot('01-assemblage');
 await tab('finish');await fill('finish','warp_assassin');await choose('view','warp_assassin');
 await frame();await shot('01b-maille');await fill('finish','aurora');
 await choose('finish','aurora');await frame();await shot('02-aurore');
 await choose('paint-mode','stamp');await fill('stamp','nostro');
 await choose('stamp','nostro');await frame();await shot('03-port');
 await tab('presets');await choose('config','10');
 await page.locator('[data-config-name]').fill('Passerelle');
 await click('[data-store-config]');
 await tab('parts');await fill('module','drum');await choose('module','afe-drum');
 assert.match(await read('.bench-specs'),/95/);
 await tab('presets');await click('[data-view-config]');
 assert.match(await read('.bench-specs'),/152/);
 assert.equal(await page.locator('[data-config-name]').inputValue(),'Passerelle');
 await frame();await shot('03b-montage');
 await click('[data-view-config]');assert.match(await read('.bench-specs'),/95/);
 await click('[data-load-config]');assert.match(await read('.bench-specs'),/152/);
 await page.locator('.bench-view').press('ArrowLeft');
 await page.evaluate(()=>window.__SPEE_QA.G.studio.turn(-2.2,-.18));await frame();await shot('04-tribord');
 results.mount=await read('.bench-data');
 assert.match(results.mount,/Aurore/);assert.match(results.mount,/Nostromo/);
 const layout=()=>page.evaluate(()=>{
  const a=document.querySelector('.stores').getBoundingClientRect(),b=document.querySelector('.bench-side').getBoundingClientRect();
  const off=r=>r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5;
  const tabs=document.querySelector('.stores .tabs');
  return {x:innerWidth,y:innerHeight,overlap:a.right>b.left+.1&&a.top<b.bottom-.1,overflow:off(a)||off(b)||tabs.scrollWidth>tabs.clientWidth+1};
 });
 results.layout=[await layout()];
 for(const [width,height] of [[390,844],[844,390]]){
  await page.setViewportSize({width,height});await frame();
  results.layout.push(await layout());await shot('04-'+width);
 }
 await page.setViewportSize({width:1080,height:695});await frame();
 await click('[data-locker]');
 await fill('outfit','Ciré');await choose('outfit','outfit-port-rain-v188');await frame();await shot('05-cire');
 await choose('locker-tab','kit');
 const slot=k=>page.locator('[data-kit-slot]').selectOption(k);
 await slot('head');await fill('piece','béret');await choose('piece','cover-parade');await frame();await shot('06-coiffe');
 await slot('armCut');await fill('piece','technique d');await choose('piece','arms-station-technician-v188');
 await choose('frame','chest');await frame();await shot('07-manches');
 await choose('locker-tab','outfit');await fill('outfit','duty gold doc');await choose('outfit','duty-gold-doc');
 await click('[data-outfit-weapon]');await frame();await shot('08-doc');
 await choose('locker-tab','kit');
 await slot('body');await choose('piece','m3');
 await slot('paint');await fill('piece','coat-digi_navy');await choose('piece','coat-digi_navy');
 await slot('markChest');await fill('piece','stamp-nostro');await choose('piece','stamp-nostro');
 await frame();await shot('08b-plastron');
 await slot('head');await fill('piece','M10');await choose('piece','m10');
 await slot('markHelm');await fill('piece','stamp-chevron');await choose('piece','stamp-chevron');
 await page.evaluate(()=>window.__SPEE_QA.G.studio.turn(-.38,.19));await frame();await shot('08c-casque');
 results.outfit=await page.evaluate(()=>window.__SPEE_QA.G.career.wardrobe);
 assert.equal(results.outfit.outfit,'duty-gold-doc');
 assert.equal(results.outfit.parts.armCut,'arms-station-technician-v188');
 await choose('locker-tab','finish');await fill('finish','Volcanic');await choose('finish','volcanic');
 await frame();await shot('09-personnel');
 await click('[data-close-locker]');await frame();
 assert.match(await read('.bench-data'),/Aurore/);
 await click('[data-trial]');
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 const photograph=third=>page.evaluate(third=>{
  const q=window.__SPEE_QA,op=q.G.op;
  q.G.panel='photo';q.opt.third=third;
  const sample=(dt,input={})=>{
   op.step(dt,input);for(const e of op.drain())q.G.view.event(e);
   q.G.view.update(dt,{time:op.time,aim:false,shakeOn:false,third});
  };
  if(!third)sample(.03,{inspect:true});
  for(let i=0;i<(third?80:19);i++)sample(1/30);
  q.scene.updateMatrixWorld(true);q.hudNow();q.draw();
  const g=(third?q.G.view.root.getObjectByName('player-body'):q.camera)?.getObjectByName('m41a_pulse_rifle');
  return {finish:g?.userData.finish,capacity:g?.userData.feedCapacity,parts:g?.userData.parts,stamp:!!g?.getObjectByName('stencil'),onFeed:g?.getObjectByName('socket-magwell')?.parent.name};
 },third);
 results.hands=await photograph(false);await shot('09b-inspection');
 results.carried=await photograph(true);await shot('09c-porte');
 for(const g of [results.hands,results.carried]){
  assert.equal(g.finish,'aurora__nostro');assert.equal(g.capacity,152);
  assert.equal(g.parts.magwell,'afe-drum');assert.equal(g.onFeed,'magazine');assert.equal(g.stamp,true);
 }
 await page.evaluate(()=>{window.__SPEE_QA.G.panel=null;});
 await page.keyboard.press('Escape');
 await page.getByText('Retour à l’établi',{exact:true}).click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await click('[data-close]');
 await page.waitForSelector('[data-open-pool]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await click('[data-open-pool]');
 await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 const motor=(s,id)=>page.locator('.bench-find input').fill(s).then(()=>choose('motor',id));
 const coat=async(colour,stamp,name)=>{
  await click('[data-pool-paint]');await choose('paint-mode','finish');
  await fill('finish',colour);await choose('finish',colour);
  if(stamp){await choose('paint-mode','stamp');await fill('stamp',stamp);await choose('stamp',stamp);}
  await frame();await shot(name);await click('[data-back-pool]');
 };
 await coat('digi_navy','chevron','10-cheyenne');
 await choose('pool-tab','ships');await motor('Nostromo','hull-nostromo');
 await coat('split_mars','hull','11-cargo');
 await choose('pool-tab','motors');await motor('M577','vehicle-001-m577-armored-personnel-carrier');
 await coat('digi_desert',null,'12-apc');
 await motor('Cheyenne','vehicle-009-ud-4l-cheyenne-dropship');
 await page.locator('[data-launch-patrol]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 results.flight=await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol,models=[];
  q.scene.traverse(o=>{if(o.userData.livery)models.push(o.userData.livery);});
  return {main:p.paint('main'),apc:p.paint('apc'),models};
 });
 assert.equal(results.flight.main,'digi_navy__chevron');
 assert.equal(results.flight.apc,'digi_desert');
 assert.ok(results.flight.models.includes(results.flight.main));assert.ok(results.flight.models.includes(results.flight.apc));
 await shot('13-hangar');
 assert.deepEqual(await saves(),initial);
 assert.ok(results.layout.every(a=>!a.overlap&&!a.overflow));
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(results));
}finally{
 await writeFile(resolve(output,'summary.json'),JSON.stringify({...results,errors},null,2));
 await browser.close();
}
