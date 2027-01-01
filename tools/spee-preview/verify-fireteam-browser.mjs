// Game-page checks on a real colony, without a career slot or any network service.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {crisisMission} from '../../src/spee/game/catalog.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-fireteam');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],results={};
let page;
async function boot(mobile,lang){
 page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1040,height:690},hasTouch:mobile});
 page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
 page.setDefaultTimeout(180000);
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang='+lang,process.env.BASE_URL??'http://127.0.0.1:5187/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 await page.evaluate(lang=>{
  const qa=window.__SPEE_QA,c=qa.createCareer({name:'Thorne',seed:219}),squad=['mensah','lindholm','alden3'];
  qa.opt.lang=lang;c.setSquad(squad);qa.setCareer(c,null);
  const mission=c.missions().find(q=>q.mission.id==='ch02-silent-colony').mission;
  qa.startField({mission,seed:2179,squad,roster:Object.fromEntries(squad.map(id=>[id,c.mate(id)])),turret:true});
  // The target area is cleared for an unambiguous timed read of each work animation.
  qa.G.op.enemies.length=0;
 },lang);
 await page.waitForSelector('.ft-hud');
}
async function shot(name){
 await page.evaluate(async()=>{for(const panel of document.querySelectorAll('.sheet'))await Promise.allSettled(panel.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished));});
 const state=await page.evaluate(()=>{
  const {G,scene}=window.__SPEE_QA,{op}=G;
  const ship=scene.children.find(g=>g.userData.arrivalDropship)?.userData.arrivalDropship;
  const boxes=Object.fromEntries(['.sheet .body','.ft-groups','.ft-order','.ft-hud','#sqd','#obj','#vit','#gun'].map(id=>{
   const e=document.querySelector(id);if(!e)return [id,null];const r=e.getBoundingClientRect();
   return [id,[r.x,r.y,r.width,r.height,e.scrollWidth-e.clientWidth].map(Math.round)];
  }));
  const hud=document.querySelector('.ft-hud')?.getBoundingClientRect();
  const overlaps=!hud||G.panel?[]:[...document.querySelectorAll('[data-control]')].filter(e=>{
   const r=e.getBoundingClientRect();return r.width&&r.height&&r.top<hud.bottom&&r.bottom>hud.top&&r.left<hud.right&&r.right>hud.left;
  }).map(e=>e.dataset.control);
  return {overlaps,order:op.order,active:op.fireteam.task?.type,phase:op.fireteam.task?.phase,kits:op.player.turrets,rounds:op.turrets[0]?.rounds,
   ship:ship?{height:ship.position.y,ramp:ship.userData.landed}:null,boarded:op.mates.filter(m=>m.extracted).length,
   weld:!!G.view.root.getObjectByName('crew-weld')?.visible,light:G.view.root.getObjectByName('crew-lamp')?.intensity??0,
   placing:!!G.view.root.getObjectByName('crew-tripod-assembly')?.visible,
   fuel:op.mates[0].welderFuel,panel:!!G.panel,hud:document.querySelector('.ft-hud')?.innerText,boxes};
 });
 await page.screenshot({path:resolve(output,name+'.jpg'),type:'jpeg',quality:92,timeout:120000});
 results[name]=state;console.log(name,state.order,state.active,state.phase,state.boxes['.sheet .body']);
 for(const id of ['.sheet .body','.ft-groups','.ft-order','.ft-hud'])assert.ok((state.boxes[id]?.[4]??0)<3,id+' overflow '+name);
 assert.deepEqual(state.overlaps,[],name+' · HUD overlaps a touch control');
 return state;
}
async function end(){
 assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('career'))),false);
 await page.close();
}
const waitPanel=()=>page.waitForSelector('.fireteam-panel');
const waitLive=()=>page.waitForFunction(()=>!window.__SPEE_QA.G.panel);
const press=key=>page.keyboard.press(key);
const action=id=>page.locator('[data-ft="'+id+'"]');
const step=(seconds,clearArea=false)=>page.evaluate(([n,clearArea])=>{
 const op=window.__SPEE_QA.G.op;
 for(let i=0;i<Math.round(n*20);i++){if(clearArea)op.enemies.length=0;op.step(.05,{});}
},[seconds,clearArea]);
const pose=async id=>page.waitForFunction(id=>window.__SPEE_QA.G.view.root.getObjectByName(id)?.visible,id);
const button=async n=>{
 await page.evaluate(n=>{window.qaPad={n,frames:0};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{
  const q=window.qaPad,held=q.frames++===0;
  return [{connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:held&&q.n===i}))}];
 }});},n);
 await page.waitForFunction(()=>window.qaPad.frames>=2);
};
try{
 await boot(false,'fr');
 await press('x');await waitPanel();
 assert.equal(await page.locator('.ft-order').count(),5);
 assert.equal(await page.locator('[data-ft^="basic-"]').count(),6);
 assert.equal(await action('cmd-hold_lz').isDisabled(),true);
 await shot('01-orders');
 await action('who-mensah').click();await press('8');await waitLive();await step(1.7);
 await pose('crew-weld');assert.equal((await shot('02-weld')).weld,true);
 await step(3);await page.waitForFunction(()=>window.__SPEE_QA.G.op.site.doors[0].welded);
 await page.waitForFunction(()=>document.querySelector('#say')?.innerText.includes('Sas soudé'));
 const sealed=await shot('03-sealed');assert.ok(sealed.fuel<100);
 await press('x');await waitPanel();await press('9');await waitLive();await step(.95);
 await pose('crew-tripod-assembly');assert.equal((await shot('04-tripod')).placing,true);
 await step(3);await page.waitForFunction(()=>window.__SPEE_QA.G.op.turrets.length===1);
 const set=await shot('05-sentry');assert.equal(set.rounds,500);assert.equal(set.kits,0);
 await button(12);await waitPanel();
 await action('cmd-cover_rear').focus();await button(0);await waitLive();
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.mates.some(m=>m.rear?.lamp));
 const rear=await shot('06-rear');assert.ok(rear.light>0);
 await press('x');await waitPanel();await press('4');await waitLive();
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.order==='regroup');
 assert.equal(await page.evaluate(()=>window.__SPEE_QA.G.op.fireteam.task),null);
 await end();
 await boot(true,'en');
 const mobileOrder=page.locator('[data-control="KeyX"]');
 await mobileOrder.tap();await waitPanel();assert.match(await action('cmd-cover_rear').innerText(),/Cover the rear/);
 await shot('07-mobile');
 await action('who-alden3').tap();await action('cmd-cover_rear').tap();await waitLive();
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.fireteam.task?.assigneeId==='alden3');
 await shot('08-mobile-hud');
 await page.setViewportSize({width:844,height:390});
 await mobileOrder.tap();await waitPanel();await shot('09-landscape');await action('cancel').tap();await waitLive();
 await mobileOrder.tap();await waitPanel();await action('cmd-weld_airlock').tap();await waitLive();await step(5);
 await page.waitForFunction(()=>document.querySelector('#say')?.innerText.includes('Hatch sealed'));
 await shot('10-en-callout');
 await page.evaluate(mission=>{
  const q=window.__SPEE_QA;
  q.startField({mission,squad:['mensah','lindholm','alden3'],resume:{version:1,missionId:mission.id,seed:2179,objective:mission.objectives.length}});
  const op=q.G.op;op.enemies.length=0;
  Object.assign(op.player,{x:0,z:2.55,yaw:Math.PI,pitch:.49});q.look.yaw=Math.PI;q.look.pitch=.49;
  op.mates.forEach((m,i)=>Object.assign(m,{x:(i-1)*1.5,z:-2}));
 },crisisMission('OR-17',{kind:'hive_incursion',severity:3}));
 await mobileOrder.tap();await waitPanel();await action('cmd-hold_lz').tap();await waitLive();
 await step(7);await page.waitForFunction(()=>window.__SPEE_QA.scene.children.some(g=>g.userData.arrivalDropship?.position.y>1));
 const inbound=await shot('11-inbound');assert.ok(inbound.ship.height>1&&inbound.ship.ramp<.1);
 await page.evaluate(()=>{window.__SPEE_QA.look.pitch=.18;});
 // Keep this animation check independent of the next hostile wave. Live pressure
 // and a contested extraction are exercised in verify-spee-fireteam-v226.
 await step(14,true);
 assert.equal(await page.evaluate(()=>window.__SPEE_QA.G.op.status),'active');
 await page.waitForFunction(()=>window.__SPEE_QA.scene.children.some(g=>g.userData.arrivalDropship?.userData.landed>.78));
 const onPad=await shot('12-landed');assert.equal(onPad.ship.height,0);assert.equal(onPad.boarded,3);
 await end();
 assert.deepEqual(errors,[]);
 console.log('Field fireteam passed');
}finally{await writeFile(resolve(output,'status.json'),JSON.stringify({errors,results},null,2));await browser.close();}
