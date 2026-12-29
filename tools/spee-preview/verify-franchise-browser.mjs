// Dev preview: run the real field controllers and render shipped scenery at key encounter states.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const base=process.env.BASE_URL??'http://127.0.0.1:5173/',out=resolve(process.argv[2]??'.qa/spee-franchise'),root=fileURLToPath(new URL('../../',import.meta.url)).replace(/\\/g,'/');await mkdir(out,{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:600}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
 await page.goto(new URL('game.html?qa',base).href);await page.waitForFunction(()=>window.__SPEE_QA,null,{timeout:60000});
 const sulaco=await page.evaluate(async root=>{
  const {createAutopilot}=await import('/@fs'+root+'src/spee/game/autopilot.mjs'),q=window.__SPEE_QA,c=q.createCareer({name:'Archive review'}),mission=c.missions().find(e=>e.mission.id==='archive-sulaco').mission;
  q.opt.quality=0;q.opt.shake=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.5);q.setCareer(c);q.startField({mission,seed:2179,squad:[]});q.G.panel='photo';
  const op=q.G.op,bot=createAutopilot(op),render=()=>{q.G.view.update(.05,{time:op.time,shakeOn:false});q.scene.updateMatrixWorld(true);},drive=done=>{let i=0;while(op.status==='active'&&!done()&&i++<2000)bot(.05);if(!done())throw Error('Archive stalled at '+op.objective?.id);render();};
  render();const lock=q.G.view.site.root.getObjectByName('sulaco_airlock');if(!lock)throw Error('Missing actual airlock GLB');const leaves=['leaf_l','leaf_r'].map(n=>lock.getObjectByName(n)),closed=leaves.map(o=>o.position.x);
  drive(()=>op.sulaco.queenPinned&&op.objectiveIndex===2);const queen=op.enemies.find(e=>e.archiveQueen),pinned={hp:queen.hp,grapple:queen.grapple,y:queen.y,kills:op.player.kills};
  const parked=q.G.view.site.root.getObjectByName('parked-loader');if(parked?.visible)throw Error('Duplicate parked loader after boarding');
  drive(()=>op.sulaco.airlockFlushed&&op.sulaco.airlockAge>=1.2);const opened=leaves.map(o=>o.position.x),phase={open:op.site.airlock.open,loader:op.site.airlock.loader,queenY:queen.y,hp:queen.hp};
  drive(()=>op.status==='complete');return {closed,opened,pinned,phase,result:op.result(),completed:op.sulaco.completed,queenGone:!op.enemies.some(e=>e.archiveQueen&&!e.hidden)};
 },root);
 assert.equal(sulaco.pinned.grapple,1);assert.ok(sulaco.pinned.hp>0&&sulaco.pinned.y<0);assert.equal(sulaco.pinned.kills,0);assert.ok(sulaco.opened[0]-sulaco.closed[0]>1.79&&sulaco.opened[1]-sulaco.closed[1]<-1.79);assert.equal(sulaco.phase.open,1);assert.equal(sulaco.phase.loader,'falling');assert.ok(sulaco.phase.queenY< -2.5&&sulaco.phase.hp>0);assert.ok(sulaco.completed&&sulaco.result.ok&&sulaco.queenGone);assert.equal(sulaco.result.kills,0);assert.equal(sulaco.result.shots,0);console.log({sulaco});
 const hadley=await page.evaluate(async root=>{
  const {createAutopilot}=await import('/@fs'+root+'src/spee/game/autopilot.mjs'),q=window.__SPEE_QA,c=q.createCareer({name:'Hadley review'}),mission=c.missions().find(e=>e.mission.id==='homage-hadley').mission;
  q.setCareer(c);q.startField({mission,seed:2179,squad:[]});q.G.panel='photo';let op=q.G.op;
  // Controlled fixture starts at the completed operations console; real simulation inputs/rules perform the weld and cut.
  const saved=op.checkpoint();saved.objective=1;saved.cleared=100;q.startField({mission,resume:saved,squad:[]});q.G.panel='photo';op=q.G.op;for(const e of op.enemies)e.hp=0;
  const seam=op.devices.find(d=>d.doorId),door=op.site.doors.find(d=>d.id===seam.doorId);Object.assign(op.player,{x:door.x,z:door.z+1.35,vx:0,vz:0});
  const step=i=>{op.step(.05,{yaw:Math.PI,pitch:0,...i});for(const e of op.drain())q.G.view.event(e);};
  for(let i=0;i<110;i++)step({use:true});q.G.view.update(.05,{time:op.time,shakeOn:false});const sealed={stage:op.objectiveIndex,welded:door.welded,open:door.open,blocked:!op.nav.free(op.nav.cell(door.x,door.z)),fuel:op.arsenal.state.welderFuelPct,save:op.checkpoint().welds};
  step({});for(let i=0;i<70;i++)step({use:true});q.G.view.update(.05,{time:op.time,shakeOn:false});const cut={welded:door.welded,save:op.checkpoint().welds};
  const cp=op.checkpoint();q.startField({mission,resume:cp,squad:[]});q.G.panel='photo';const restored=q.G.op.site.doors.find(d=>d.id===door.id);return {sealed,cut,restored:restored.welded};
 },root);
 assert.equal(hadley.sealed.stage,2);assert.ok(hadley.sealed.welded&&hadley.sealed.blocked);assert.equal(hadley.sealed.open,0);assert.ok(hadley.sealed.fuel<100);assert.equal(hadley.cut.welded,false);assert.equal(hadley.restored,false);console.log({hadley,errors});assert.deepEqual(errors,[]);
 const nostromo=await page.evaluate(async root=>{
  const {createAutopilot}=await import('/@fs'+root+'src/spee/game/autopilot.mjs'),q=window.__SPEE_QA,c=q.createCareer({name:'Narcissus review'}),mission=c.missions().find(e=>e.mission.id==='archive-nostromo').mission;
  q.setCareer(c);q.startField({mission,seed:2122,squad:[]});q.G.panel='photo';const saved=q.G.op.checkpoint();saved.objective=3;
  q.startField({mission,resume:saved,squad:[]});q.G.panel='photo';const op=q.G.op;for(const e of op.enemies)e.hp=0;
  // Controlled last-objective checkpoint: verify the route and actual exterior GLB, not campaign balance or a cabin interior.
  Object.assign(op.player,{x:-3.2,z:60,yaw:-Math.PI/2});for(let i=0;i<80;i++)op.step(.05,{use:true,yaw:-Math.PI/2});const oldObjective=op.objectiveIndex;
  q.G.view.update(.05,{time:op.time,shakeOn:false});q.scene.updateMatrixWorld(true);const shuttle=q.G.view.site.root.getObjectByName('narcissus-berth');if(!shuttle)throw Error('Missing actual Narcissus GLB');
  const bounds=new q.T.Box3().setFromObject(shuttle),box=op.site.shuttle.body,dock=op.site.rooms.find(r=>r.id===op.site.boarding.room),door=op.site.doors.find(d=>d.id===op.site.boarding.doorId);
  // The former point is now beside a real door: held use can legitimately weld it. Cut it through the same rules before walking.
  const oldDoorWelded=Boolean(door.welded);if(oldDoorWelded){op.step(.05,{});for(let n=0;n<70;n++)op.step(.05,{use:true,yaw:-Math.PI/2});op.step(.05,{});}const cutDoorWelded=Boolean(door.welded);
  const bot=createAutopilot(op);for(let n=0;n<2000&&op.status==='active';n++)bot(.05);q.G.view.update(.05,{time:op.time,shakeOn:false});
  return {oldObjective,oldDoorWelded,cutDoorWelded,completed:op.status==='complete',objective:op.objectiveIndex,position:{x:op.player.x,z:op.player.z},exit:op.site.exit,doorX:door.x,shuttle:{scale:shuttle.scale.toArray(),min:bounds.min.toArray(),max:bounds.max.toArray()},body:box,ceiling:dock.tall};
 },root);
 assert.equal(nostromo.oldObjective,3,'old wall must not validate boarding');assert.ok(nostromo.oldDoorWelded);assert.equal(nostromo.cutDoorWelded,false);assert.ok(nostromo.completed);assert.ok(nostromo.position.x<nostromo.doorX-2);assert.deepEqual(nostromo.shuttle.scale,[1,1,1]);assert.ok(nostromo.shuttle.max[1]<nostromo.ceiling);for(let k=0;k<3;k++){assert.ok(nostromo.shuttle.min[k]>=nostromo.body.min[k]-.1);assert.ok(nostromo.shuttle.max[k]<=nostromo.body.max[k]+.1);}assert.deepEqual(errors,[]);console.log({nostromo,errors});
 await writeFile(resolve(out,'franchise-browser.json'),JSON.stringify({sulaco,hadley,nostromo,errors},null,2));
}finally{await browser.close();}
