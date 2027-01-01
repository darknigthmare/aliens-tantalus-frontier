// Field and hub interactions in WebGL. Only the initial positions, a gamepad and mission choice are fixtures.
import {MISSIONS} from '../../src/spee/game/catalog.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-access');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:940,height:600}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
const shot=async label=>{await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('fade')).opacity)<.012);await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(150000);
try{
 await page.addInitScript(()=>{
  const gp={mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
  window.push=n=>gp.buttons[n].pressed=true;window.lift=n=>gp.buttons[n].pressed=false;
  Object.defineProperty(navigator,'getGamepads',{value:()=>[gp]});
 });
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 const press=key=>page.keyboard.press(key);
 const alpha=async()=>page.evaluate(()=>{
  const {G}=window.__SPEE_QA,host=G.op??G.walker,a=host.access,k=a.active,d=host.site.doors.find(d=>d.pad);
  return {state:k?.mode,owner:k?.id,card:k?.pad.number,selected:k?.selected,typed:k?.entry,sequence:k?.pad.sequence,
   charge:a.charge,lock:k?.pad.lock,opened:d?.open,objective:host.objectiveIndex,hand:host.player.grip,loc:G.focus?.type};
 });
 const age=seconds=>page.evaluate(seconds=>{const {G}=window.__SPEE_QA,host=G.op??G.walker;for(let i=0;i<Math.floor(seconds*30);i++)host.step(1/30,{});},seconds);
 const clear=async()=>{await age(.91);return page.waitForFunction(()=>!window.__SPEE_QA.G.walker.access.active&&window.__SPEE_QA.G.walker.site.doors.find(d=>d.pad).open>.86);};
 const ready=()=>page.waitForFunction(()=>{
  const q=window.__SPEE_QA.G;return (q.op??q.walker)?.access?.active?.age>.34&&q.view.panels?.selected;
 });
 const click=async key=>{
  const p=await page.evaluate(key=>{
   const {G,T,camera}=window.__SPEE_QA;
   const o=G.view.panels.targets.find(o=>o.userData.key===key),v=o.getWorldPosition(new T.Vector3()).project(camera);
   return {x:(1+v.x)*innerWidth/2,y:(1-v.y)*innerHeight/2,pick:G.view.panels.pick(v.x,v.y)};
  },key);
  assert.equal(p.pick,key);await page.mouse.click(p.x,p.y);
 };
 const aim=async(x,z,yaw,pitch)=>page.evaluate(([x,z,yaw,pitch])=>{
  const q=window.__SPEE_QA;
  Object.assign(q.G.walker.player,{x,z,yaw,pitch,vx:0,vz:0});Object.assign(q.look,{yaw,pitch});
 },[x,z,yaw,pitch]);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;q.setCareer(q.createCareer({name:'WATCH',seed:2199}),'3');q.enterHub('C');
 });
 await aim(-3.48,1.37,-Math.PI/2,-.31);
 await page.waitForFunction(()=>window.__SPEE_QA.G.focus?.door?.pad);
 await shot('01-controle');await press('e');await ready();await shot('02-clavier');
 const {card}=await alpha();assert.equal(card.length,4);
 await click('3');assert.equal((await alpha()).typed,'3');await click('erase');assert.equal((await alpha()).typed,'');
 await page.evaluate(()=>window.push(15));await page.waitForFunction(()=>window.__SPEE_QA.G.walker.access.active.selected===10);
 await page.evaluate(()=>{window.lift(15);window.push(0);});await page.waitForFunction(()=>window.__SPEE_QA.G.walker.access.active.entry==='0');
 await page.evaluate(()=>window.lift(0));await press('Backspace');
 for(const k of card)await click(k);
 results.typed=await alpha();assert.equal(results.typed.typed,card);await click('accept');
 await clear();results.first=await alpha();await shot('03-ouverture');
 await press('e');await page.waitForFunction(()=>window.__SPEE_QA.G.walker.site.doors.find(d=>d.pad).open<.03);
 await press('e');await ready();
 for(let n=0;n<3;n++)await press('Enter');
 results.refused=await alpha();assert.ok(results.refused.lock>0);await shot('04-refus');
 await page.getByRole('button',{name:/Door Opener/}).click();
 await age(.9);await page.waitForFunction(()=>window.__SPEE_QA.G.walker.access.active?.mode==='sequence');
 const k=await alpha();assert.equal(k.charge,0);await shot('05-liaison');
 for(const digit of k.sequence)await press(digit);
 assert.equal((await alpha()).state,'verifying');
 await age(1.7);await clear();results.service=await alpha();
 await page.evaluate(()=>{window.__SPEE_QA.enterHub('B');});
 await aim(-9.85,4.43,-.04,-.43);
 await page.waitForFunction(()=>window.__SPEE_QA.G.focus?.type==='grip');
 await shot('06-battant');await page.keyboard.down('z');await page.keyboard.down('w');
 await page.waitForFunction(()=>window.__SPEE_QA.G.walker.player.grip?.open>.41);
 await page.keyboard.up('w');results.leaf=await alpha();await shot('07-poignee');
 await page.keyboard.up('z');await page.waitForFunction(()=>!window.__SPEE_QA.G.walker.player.grip);
 await page.setViewportSize({width:390,height:780});
 await page.evaluate(()=>{
  const {G,look}=window.__SPEE_QA,w=G.walker,d=w.fixtures.find(o=>o.id==='sleep1');
  const x=d.x+Math.sin(d.yaw)*1.13,z=d.z+Math.cos(d.yaw)*1.13;
  Object.assign(look,{yaw:Math.atan2(d.x-x,d.z-z),pitch:Math.atan2(d.y-1.66,1.13)});Object.assign(w.player,{x,z,...look,vx:0,vz:0});
 });
 await page.waitForFunction(()=>window.__SPEE_QA.G.focus?.fx?.id==='sleep1');await press('e');await ready();
 await shot('08-veille');await click('8');results.mobile=await alpha();assert.equal(results.mobile.typed,'8');await press('Escape');
 await page.setViewportSize({width:940,height:600});
 await page.evaluate(mission=>{
  const q=window.__SPEE_QA;q.startField({mission,seed:3,squad:[]});
  const op=q.G.op,d=op.devices.find(d=>d.index===0),x=d.x+Math.sin(d.yaw)*1.46,z=d.z+Math.cos(d.yaw)*1.46;
  Object.assign(q.look,{yaw:Math.atan2(d.x-x,d.z-z),pitch:-.22});Object.assign(op.player,{x,z,...q.look});
  for(const e of op.enemies){e.awake=false;e.cool=80;}
 },MISSIONS.find(m=>m.id==='ch03-uscss-alcor'));
 await page.waitForFunction(()=>window.__SPEE_QA.G.op.player.prompt==='keypad');await press('e');await ready();
 await shot('09-operation');for(const ch of (await alpha()).card)await press(ch);await press('Enter');
 await age(2);await page.waitForFunction(()=>window.__SPEE_QA.G.op.objectiveIndex===1);
 results.operation=await alpha();await shot('10-objective');
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(results));
}finally{
 await writeFile(resolve(output,'access.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
