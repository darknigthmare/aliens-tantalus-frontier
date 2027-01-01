// M577 handling and relief smoke test on an isolated trial, with real WebGL textures.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-apc-driver');await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:695},hasTouch:true}),errors=[],results={};
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
page.setDefaultTimeout(210000);
const view=async(width,height)=>{
 await page.setViewportSize({width,height});
 await page.waitForFunction(([w,h])=>Math.abs(window.__SPEE_QA.camera.aspect-w/h)<.001,[width,height]);
};
const click=selector=>page.locator(selector).click();
async function pedals(){
 const panel=id=>page.locator('[data-helm-pedal="'+id+'"]');
 const client=await page.context().newCDPSession(page);
 const sample=()=>page.evaluate(()=>{
  const i={forward:0,side:0};
  window.__SPEE_QA.flight.mapInput(i,{hit:()=>false,down:()=>false,H:()=>false,P:()=>false});
  return [i.forward,i.side,i.brake];
 });
 const finger=async(id,index)=>{
  const {x,y,width,height}=await panel(id).boundingBox();
  return {x:x+width*.5,y:y+height*.5,id:index};
 };
 const touch=(type,touchPoints=[])=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
 await touch('touchStart',[await finger('left',1),await finger('throttle',2)]);
 assert.deepEqual(await sample(),[1,-1,false]);
 await touch('touchEnd');assert.deepEqual(await sample(),[0,0,false]);
 await touch('touchStart',[await finger('brake',3)]);assert.deepEqual(await sample(),[0,0,true]);
 await touch('touchCancel');assert.deepEqual(await sample(),[0,0,false]);
 await client.detach();
}
const step=(seconds=0,input={},action='',arg=null)=>page.evaluate(args=>window.driveStep(...args),[seconds,input,action,arg]);
const shot=async label=>{
 const details=await page.evaluate(()=>{
  const {G,camera}=window.__SPEE_QA,sim=G.patrol,b=G.view.bridges.get('main'),r=sim.drive.read();
  return {role:sim.role(),fov:camera.fov,pilot:r.pilot,speed:r.speed,door:r.door,travel:r.wheels.map(w=>w.travel),terrain:r.kind,
   live:b.dash.liveRear,captures:window.cameraFrames,steering:r.steer,commands:b.dash.buttons.size,locker:r.locker,kits:b.cabin.kits.filter(o=>o.visible).length,belts:b.cabin.belts.filter(o=>o.visible).length,glass:r.systems.glass,soil:r.soil,
   controls:[...document.querySelectorAll('.ad-row,.ad-bank')].map(e=>e.scrollWidth-e.clientWidth)};
 });
 results[label]=details;
 await page.screenshot({path:resolve(output,label+'.jpg'),type:'jpeg',quality:92,timeout:90000});console.log(label,details);
 return details;
};
async function tap(id){
 const p=await page.evaluate(id=>{
  const q=window.__SPEE_QA,view=q.G.view,d=view.bridges.get('main').dash,mesh=d.buttons.get(id);
  const a=mesh.getWorldPosition(mesh.position.clone()).project(q.camera),x=a.x*.5+.5,y=.5-a.y*.5;
  return {x:x*innerWidth,y:y*innerHeight,seen:view.pickDrive(x,y),blocked:document.elementFromPoint(x*innerWidth,y*innerHeight)?.tagName};
 },id);
 assert.equal(p.seen,id);assert.equal(p.blocked,'CANVAS',id);
 await page.touchscreen.tap(p.x,p.y);await step(.2);
}
try{
 await page.addInitScript(()=>localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0})));
 await page.goto(new URL('game.html?qa&lang=fr',process.env.BASE_URL??'http://127.0.0.1:5173/').href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__SPEE_QA?.G.ready);
 const saves=()=>page.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.includes('career')));
 const initial=await saves();
 await click('[data-open-pool]');await page.waitForSelector('[data-pool-tab]');await page.waitForFunction(()=>!window.__SPEE_QA.G.fadeBusy);

 await click('[data-motor^="vehicle-001-"]');await click('[data-launch-patrol^="vehicle-001-"]');
 await page.waitForFunction(()=>window.__SPEE_QA.G.mode==='patrol'&&!window.__SPEE_QA.G.fadeBusy);
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,p=q.G.patrol;
  q.G.panel='photo';p.s.camera='cockpit';window.cameraFrames=0;window.mountEvents=[];
  const render=q.renderer.render.bind(q.renderer);
  q.renderer.render=(scene,camera)=>{
   if(camera?.name==='apc-reversing-camera')window.cameraFrames++;
   return render(scene,camera);
  };
  window.driveStep=(seconds=0,input={},action,arg)=>{
   if(action){const r=q.flight.send(action,arg??undefined);if(!r?.ok)throw Error(action+' '+r?.reason);}
   for(let j=0;j<Math.ceil(seconds*10);j++)p.step(.1,input);
   for(const event of [...p.drain(),...p.field?.drain()??[]]){
    if(event.key==='mountShot')window.mountEvents.push(event);
    q.G.view.event(event);
   }
   q.G.view.update(.103,{fov:74,shakeOn:false,viewPitch:0,viewYaw:0});
   q.flight.panel.update(true);q.draw();
   const r=p.drive.read();
   return {lights:r.lights,low:r.low,rear:r.rear,selected:r.selected,automatic:r.automatic,door:r.door,role:p.role(),zone:p.zone()?.id,soil:r.soil,speed:r.speed};
  };
  window.driveStep(4,{},'board');
 });
 const initialSeat=await shot('01-driver');assert.equal(initialSeat.role,'driver');assert.equal(initialSeat.commands,12);
 const state=await step();
 await tap('lights');assert.notEqual((await step()).lights,state.lights);
 await tap('ignition');await tap('low');assert.ok((await step()).low);
 await tap('rear');const rear=await shot('02-rear-camera');assert.ok(rear.live&&rear.captures>0);
 await tap('rear');await tap('low');
 await page.evaluate(()=>{
  const q=window.__SPEE_QA;
  const pad=button=>q.flight.mapInput({forward:0,side:0},{hit:()=>false,down:()=>false,P:()=>false,H:n=>n===button});
  pad(15);pad(0);
 });
 assert.equal((await step()).selected,'traction');
 await shot('03-panel');await click('[data-helm="switches"]');
 await step(5.65,{forward:1});const wet=await shot('04-dirt');
 assert.ok(wet.speed>14);assert.ok(wet.travel.some(x=>Math.abs(x)>.01));
 await step(4,{brake:true});await tap('wash');await step(.6);await shot('05-wash');
 await step(1.6);assert.ok((await step()).soil<.02);
 await tap('relief');const guest=await step(5);assert.equal(guest.role,'passenger');
 const handoff=await shot('06-passenger');assert.ok(handoff.pilot);
 await click('[data-helm-switch="go"]');assert.ok((await step()).automatic);
 assert.equal((await step(40)).zone,'quarry');
 await click('[data-helm-switch="relief"]');assert.equal((await step(4)).role,'driver');
 await step(3,{},'cabin');
 await step(.9,{forward:1,side:.193});await step(.1,{lookX:-1.56,lookY:-.30});
 const locker=await step(1,{},'use');assert.equal(locker.role,'cabin');
 const cases=await shot('06b-locker');assert.deepEqual([cases.locker,cases.kits,cases.belts],[1,2,3]);
 await step(.8,{},'use');
 await step(.1,{lookX:1.56,lookY:.30});await step(.9,{forward:-1,side:-.193});await step(.1,{lookX:-1.55});
 const door=await step(1,{},'use');assert.equal(door.door,1);
 await shot('07-open-door');
 await step(1,{},'door');await step(4,{},'seat',0);
 await view(390,844);await step(.1);await click('[data-helm="switches"]');await shot('08-mobile');
 await click('[data-helm="switches"]');await pedals();await view(844,390);await step(.1);await shot('09-landscape');await pedals();
 await view(980,650);await step(3,{},'seat',1);await step(.1,{},'exercise');
 async function scope(){
  return page.evaluate(()=>{
   const {G,camera}=window.__SPEE_QA,gun=G.patrol.turret,r=gun.read(),rig=G.view.turretRig.rigs[r.station];
   const p=rig.tips[0].getWorldPosition(camera.position.clone()),o=gun.optics();
   const deviation=Math.hypot(p.x-o.from.x,p.y-o.from.y,p.z-o.from.z);
   return {station:r.station,lock:r.kind,zoom:r.zoom,flag:r.flag,deviation,active:gun.active,
    barrels:rig.tubes.map(b=>b.children.filter(m=>m.isMesh).length),
    shots:window.mountEvents.map(e=>[e.turret,e.barrel,e.hit]),rounds:r.rounds,belts:r.belts,
    overflow:[...document.querySelectorAll('.ag-row')].map(e=>e.scrollWidth-e.clientWidth)};
  });
 }
 const fire=async duration=>{
  const b=await page.locator('[data-gunner=fire]').boundingBox();
  await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5);await page.mouse.down();
  await page.evaluate(t=>{
   const i={forward:0,side:0};window.__SPEE_QA.flight.mapInput(i,{hit:()=>false,down:()=>false,P:()=>false,H:()=>false});
   if(!i.fire)throw Error('Missing fire input');
   window.driveStep(t,i);
  },duration);
  await page.mouse.up();
 };
 const roof=await scope();assert.equal(roof.station,'roof');assert.equal(roof.lock,'drone');
 assert.ok(roof.active&&roof.barrels.every(n=>n>0)&&roof.deviation<.00001);
 await shot('10-roof');await fire(.3);
 const fired=await scope();assert.equal(fired.rounds,46);assert.deepEqual(fired.shots,[['roof',0,true],['roof',1,true]]);
 await step(.5);await click('[data-gunner=select]');await step(.6);await click('[data-gunner=zoom]');await step(.1);
 const nose=await scope();assert.equal(nose.station,'nose');assert.equal(nose.zoom,2);
 assert.ok(nose.barrels.every(n=>n>0)&&nose.deviation<.00001);
 await shot('11-nose');await fire(.3);assert.ok((await scope()).rounds<46);
 await click('[data-gunner=safe]');await step(.4);const safe=await scope();
 assert.equal(safe.flag,'safe');await fire(.3);assert.equal((await scope()).rounds,safe.rounds);
 await click('[data-gunner=reload]');await step(3);assert.equal((await scope()).belts,2);
 await view(390,844);await step(.1);await shot('12-mobile-sight');
 const portrait=await scope();assert.ok(portrait.overflow.every(px=>px<2));
 for(const d of Object.values(results))assert.ok(d.controls.every(px=>px<2));
 results.optics={roof,fired,nose,portrait};
 assert.deepEqual(await saves(),initial);assert.deepEqual(errors,[]);
 console.log('APC driver passed');
}finally{
 await writeFile(resolve(output,'status.json'),JSON.stringify({results,errors},null,2));
 await browser.close();
}
