// A controlled encounter in the real Borealis room, using the shipped rigs, field loop and player HUD.
import {missionById,crisisMission} from '../../src/spee/game/catalog.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-enemies');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1024,height:636}}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());};});
const shot=async label=>{await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:90});console.log(label);};
page.setDefaultTimeout(260000);
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0,calm:false})));
 await page.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(t=>{if(!window.holdDraw)f(t);});});
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);

 await page.locator('[data-open-exercise]').click();
 await page.waitForSelector('[data-bench-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);
 await page.locator('[data-trial]').click();
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='field'&&!window.__SPEE_QA.G.fadeBusy);
 await page.evaluate(()=>{
  window.holdDraw=true;
  const q=window.__SPEE_QA,{G,opt,scene,renderer}=q;

  window.encounter=(mission,label)=>{
   const english=['disarm','command','talk','smoke'].includes(label);
   const calm=label==='smoke',third=label==='control';
   Object.assign(opt,{lang:english?'en':'fr',calm,third});
   G.exercise=null;
   q.startField({mission,seed:79,squad:[]});
   const {op,view}=G,{site,player:p,enemies}=op;
   G.say=null;
   const spawned=enemies.slice();
   const place=(e,x,z,extra={})=>Object.assign(e,{x,z,y:0,mid:1.04,hidden:false,awake:true,
    stay:42,think:0,visible:false,attack:0,cool:0,yaw:Math.PI,...extra});
   const pos=(x,z)=>Object.assign(p,{x,z,y:0,vx:0,vz:0,vy:0});
   enemies.length=0;op.drain();pos(0,-3.44);
   const events=[],drain=op.drain.bind(op);
   op.drain=()=>{const ev=drain();events.push(...ev);return ev.filter(e=>e.type!=='checkpoint');};
   let e,steps=17,yaw=0,pitch=-.12,read={};
   if(['grip','control','joe'].includes(label)){
    e=place(spawned.find(a=>a.kind==='joe'),0,p.z+(label==='joe'?4.3:1.2));
    if(label!=='joe'){steps=16;read={use:true};}
    pitch=-.03;
   }else if(['disarm','prisoner','talk'].includes(label)){
    e=place(spawned.find(a=>a.kind==='pirate'),.08,p.z+(label==='talk'?3.3:1.92));
    if(label==='talk'){steps=25;e.cool=1.5;}
    else{e.net=2.7;steps=label==='disarm'?10:29;}
    read={use:true};
   }else if(['ceiling','jump'].includes(label)){
    // Close work at a real hatch draws the hidden observer. Enter the adjacent room to inspect the earned pose.
    const d=site.doors.find(d=>d.x===0&&d.z===5);
    pos(0,d.z-1.6);
    e=place(spawned.find(a=>a.stalker),0,d.z+3.5,{cool:5});enemies.push(e);
    for(let n=0;n<27;n++){op.step(.05,{use:true,usePressed:true,yaw:0,pitch:-.1});q.fieldEvents();}
    enemies.length=0;pos(.46,e.z+5.4);
    pitch=label==='jump'?.015:.17;yaw=Math.PI;steps=label==='jump'?26:23;
   }else{
    const mercs=spawned.filter(a=>a.kind==='merc');
    e=place(mercs[label==='smoke'?1:0],0,p.z+6.6);
    steps=label==='command'?6:label==='armed'?43:label==='flight'?54:label==='flash'?69:93;
   }
   enemies.push(e);
   for(let i=0;i<steps;i++){
    if(label==='jump'&&i===21)pos(.46,e.z+3.15);
    const input={yaw,pitch,...read};
    if(label==='smoke'&&i>55&&i<70)input.side=-.52;
    if(label==='talk'&&i===0){input.holster=true;input.use=false;}
    op.step(.05,input);
    q.fieldEvents();
    if(i>steps-17)view.update(.05,{time:op.time,third,calmOn:calm,shakeOn:false});
   }
   q.hudNow();q.draw();
   const fx=view.enemyAction;
   return {id:e.id,speech:document.querySelector('#say')?.textContent,unit:e.unit,mode:e.ai.mode,grabbed:p.grabbedBy,disarmed:!!e.surrendered,
    cloud:op.hostiles.obscurants.length,canister:op.hostiles.canisters.length,mask:fx.mask.visible,fx:fx.batch.count,
    attach:e.climb,tracker:e.trackerSpeed,glare:p.dazzle??0,prompt:document.querySelector('#pr')?.textContent,
    arms:e.throwing?.kind,signals:events.filter(e=>e.type==='enemyCall').map(e=>e.line),
    events:events.map(e=>e.type),draws:renderer.info.render.calls,
    live:scene.visible&&fx.root.parent===view.root};
  };
 });
 const trial={...missionById('ch05-borealis-relay'),hazard:'clear',threat:{merc:2,joe:1,pirate:1,stalker:1}};
 // Isolated contacts use the hold stage. Clearing the previous guard squad would supersede radio calls.
 trial.objectives=trial.objectives.slice(1);
 const raid=crisisMission('OR-11',{kind:'upp_raider',severity:1});
 for(const label of (process.env.CONTACTS??'joe,grip,control,disarm,prisoner,command,armed,flight,flash,smoke,ceiling,jump,talk').split(',')){
  const mission=label==='talk'?raid:['ceiling','jump'].includes(label)?missionById('E13'):trial;
  const r=results[label]=await page.evaluate(([m,l])=>window.encounter(m,l),[mission,label]);
  console.log(label,r.mode,r.prompt,r.fx,r.mask,r.attach,r.glare);
  await shot(label);
  assert.ok(r.live);assert.ok(r.draws>0);
 }
 await writeFile(resolve(output,'summary.json'),JSON.stringify(results,null,2));
 const {grip,disarm,prisoner,command,armed,flight,flash,smoke,ceiling,jump,talk}=results;
 if(grip){assert.ok(grip.grabbed);assert.match(grip.prompt,/dégager/);}
 if(disarm)assert.match(disarm.prompt,/Disarm/);
 if(prisoner)assert.ok(prisoner.disarmed);
 if(command){assert.ok(command.events.includes('enemyShot'));assert.match(command.speech,/Intercept/);}
 if(armed)assert.equal(armed.arms,'flash');
 if(flight)assert.equal(flight.canister,1);
 if(flash)assert.ok(flash.events.includes('enemyCanister')&&flash.mask&&flash.glare>.4);
 if(smoke)assert.ok(smoke.cloud===1&&smoke.fx>0);
 if(ceiling){assert.equal(ceiling.attach,1);assert.equal(ceiling.tracker,0);}
 if(jump)assert.ok(jump.events.includes('ceilingRush'));
 if(talk){assert.equal(talk.unit,'upp');assert.match(talk.prompt,/ceasefire/);}
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
