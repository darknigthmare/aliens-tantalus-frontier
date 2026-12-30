// Real WebGL fixtures: shipped models, site-view update, native E and career persistence.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const out=resolve(process.argv[2]??'.qa/spee-medlab'),base=process.env.BASE_URL??'http://127.0.0.1:5173/';await mkdir(out,{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:640}}),errors=[];
page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.text().startsWith('[medlab]'))console.log(m.text());});
await page.addInitScript(()=>{
 localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0}));
 const native=window.requestAnimationFrame.bind(window);let pending;window.requestAnimationFrame=cb=>{pending=cb;return 0;};window.medlabFrame=()=>{const cb=pending;pending=null;if(cb)native(cb);};
});
try{
 await page.goto(new URL('game.html?qa',base).href);await page.waitForFunction(()=>window.__SPEE_QA,null,{polling:100,timeout:120000});
 console.log('Models ready; inspecting real tube and specimen geometry.');
 const initial=await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Medlab review'}),mission=c.missions().find(e=>e.mission.id==='homage-hadley').mission;
  console.info('[medlab] Creating the Hadley fixture');q.setCareer(c);q.opt.quality=0;q.opt.shake=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.5);q.startField({mission,seed:2179,squad:[]});
  const cp=q.G.op.checkpoint();cp.objective=2;cp.cleared=100;q.startField({mission,resume:cp,squad:[]});q.G.panel='photo';console.info('[medlab] Fixture created');for(const e of q.G.op.enemies)e.hp=0;
  window.medlabMission=mission;window.medlabEvents=[];window.medlabDraws={};const event=q.G.view.event.bind(q.G.view);q.G.view.event=e=>{event(e);if(e.type==='specimen'){window.medlabEvents.push(structuredClone(e));console.info('[medlab] Native specimen record reached');q.G.panel='photo';}};
  window.inspectTubes=()=>{
   q.scene.updateMatrixWorld(true);return q.G.view.site.specimens.map(({h,record})=>{
    const tank=q.G.view.site.root.getObjectByName(record.propId);if(!tank)throw Error('Missing actual tube '+record.propId);const cavity=tank.userData.cavity,inv=tank.matrixWorld.clone().invert(),v=new q.T.Vector3(),bound=new q.T.Box3().setFromObject(tank);let radius=0,minY=Infinity,maxY=-Infinity,vertices=0;
    h.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();m.onBeforeRender=()=>window.medlabDraws[record.id]=(window.medlabDraws[record.id]??0)+1;for(let i=0;i<m.geometry.attributes.position.count;i++){m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).applyMatrix4(inv);radius=Math.max(radius,Math.hypot(v.x,v.z));minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y);vertices++;}});
    const glass=[];tank.traverse(m=>{if(m.isMesh&&m.material.transparent){m.onBeforeRender=()=>window.medlabDraws[record.propId]=(window.medlabDraws[record.propId]??0)+1;glass.push({opacity:m.material.opacity,depthWrite:m.material.depthWrite});}});
    return {id:record.id,recorded:record.recorded,renderRecorded:h.root.userData.recorded,scale:h.root.scale.toArray(),radius,minY,maxY,vertices,cavity,glass,bounds:bound.getSize(new q.T.Vector3()).toArray(),sac:h.sacs[0].scale.toArray()};
   });
  };
  Object.assign(q.G.op.player,{x:20,z:56,y:0,yaw:-.3,pitch:-.08});q.G.view.update(0,{time:q.G.op.time,shakeOn:false});q.hudNow();
  const tubes=window.inspectTubes();console.info('[medlab] Drawing the overview');q.draw();console.info('[medlab] Exporting the overview canvas');return {image:q.renderer.domElement.toDataURL('image/jpeg',.92),tubes,draws:{...window.medlabDraws},fixture:{mission:mission.id,objectiveCheckpoint:2,seed:2179,enemiesNeutralised:true,squad:[],quality:0,shadows:false,pixelRatio:.5,deferredLoop:true,nativeInput:'KeyE after 2.55s declared preparation',nativeFrameRendering:'paused; actual WebGL draws and captures performed separately'}};
 });
 for(const row of initial.tubes){assert.ok(row.vertices>16000);assert.ok(row.radius<row.cavity.safeRadius);assert.ok(row.minY>=row.cavity.safeMinY&&row.maxY<=row.cavity.safeMaxY);assert.ok(Math.abs(row.bounds[1]-1.785)<.002);assert.ok(row.glass.some(g=>g.opacity>0&&g.opacity<1&&!g.depthWrite));}
 assert.equal(initial.tubes.length,2);for(const row of initial.tubes){assert.ok(initial.draws[row.id]>0,'actual specimen submitted to WebGL');assert.ok(initial.draws[row.id.replace('specimen','medlab_tank')]>0,'actual transparent glass submitted to WebGL');}await writeFile(resolve(out,'hadley-medlab-overview.jpg'),Buffer.from(initial.image.split(',')[1],'base64'));delete initial.image;console.log('Real geometry drawn; preparing native E inspection.');
 const prepared=await page.evaluate(()=>{
  const q=window.__SPEE_QA,op=q.G.op,s=op.specimens[0];window.medlabRealRender=q.renderer.render;window.medlabPausedDraws=0;q.renderer.render=()=>window.medlabPausedDraws++;Object.assign(op.player,{...s.approach,y:0,pitch:Math.atan2(s.scan.y-1.5,Math.hypot(s.scan.x-s.approach.x,s.scan.z-s.approach.z))});
  q.look.yaw=op.player.yaw;q.look.pitch=op.player.pitch;
  for(let i=0;i<51;i++)op.step(.05,{use:true,yaw:op.player.yaw,pitch:op.player.pitch});op.drain();console.info('[medlab] Hold simulated to 2.55 seconds');q.G.view.update(.05,{time:op.time,shakeOn:false});q.G.panel=null;q.hide();q.hudNow();
  return {progress:op.player.use,recorded:op.checkpoint().specimens,prompt:op.player.prompt};
 });
 assert.ok(prepared.progress>2.5&&prepared.progress<2.6);assert.deepEqual(prepared.recorded,[]);assert.equal(prepared.prompt,'scan');console.log('Hold prepared:',prepared);
 await page.keyboard.down('KeyE');console.log('Native E pressed');const scheduled=await page.evaluate(()=>{const q=window.__SPEE_QA,s=q.G.op.specimens[0];q.look.yaw=Math.atan2(s.scan.x-q.G.op.player.x,s.scan.z-q.G.op.player.z);q.look.pitch=Math.atan2(s.scan.y-1.5,Math.hypot(s.scan.x-q.G.op.player.x,s.scan.z-q.G.op.player.z));window.medlabFrame();return {panel:q.G.panel,fadeBusy:q.G.fadeBusy,yaw:q.look.yaw,pitch:q.look.pitch};});console.log('Native frame scheduled:',scheduled);await page.waitForFunction(()=>window.medlabEvents.length===1,null,{polling:100});await page.keyboard.up('KeyE');
 const native=await page.evaluate(()=>{
  const q=window.__SPEE_QA;q.renderer.render=window.medlabRealRender;q.G.view.update(0,{time:q.G.op.time,shakeOn:false});q.hudNow();window.medlabSavedCareer=q.G.career.save();window.medlabSavedCheckpoint=q.G.op.checkpoint();
  return {pausedDraws:window.medlabPausedDraws,events:window.medlabEvents,objective:q.G.op.objectiveIndex,checkpoint:q.G.op.checkpoint().specimens,career:q.G.career.state.op.specimens,storedSpecimens:JSON.parse(localStorage.getItem('uscm.spee.career.v1.3'))?.op?.specimens,tubes:window.inspectTubes()};
 });
 assert.ok(native.pausedDraws>0);assert.equal(native.objective,2);assert.equal(native.events.length,1);assert.deepEqual(native.checkpoint,[initial.tubes[0].id]);assert.deepEqual(native.career,native.checkpoint);assert.deepEqual(native.storedSpecimens,native.checkpoint);assert.equal(native.tubes[0].renderRecorded,true);
 // The close view uses the same camera and geometry as play, with a declared inspection position.
 const closeImage=await page.evaluate(()=>{const q=window.__SPEE_QA,s=q.G.op.specimens[0];Object.assign(q.G.op.player,{x:s.x+.82,z:s.z,y:0,yaw:-Math.PI/2,pitch:-.18});q.G.view.update(0,{time:q.G.op.time,shakeOn:false});q.hudNow();q.draw();return q.renderer.domElement.toDataURL('image/jpeg',.94);});
 await writeFile(resolve(out,'hadley-stasis-inspection.jpg'),Buffer.from(closeImage.split(',')[1],'base64'));console.log('Native record saved; checking localStorage resume and site animation.');
 const resumed=await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({},JSON.parse(localStorage.getItem('uscm.spee.career.v1.3')));q.setCareer(c);q.startField({mission:window.medlabMission,resume:c.state.op,squad:[]});q.G.panel='photo';const op=q.G.op;for(const e of op.enemies)e.hp=0;
  q.G.view.update(0,{time:op.time,shakeOn:false});const before=window.inspectTubes();q.G.view.update(.5,{time:op.time+.5,shakeOn:false});const after=window.inspectTubes();
  const s=op.specimens[1];Object.assign(op.player,{...s.approach,y:0,pitch:Math.atan2(s.scan.y-1.5,Math.hypot(s.scan.x-s.approach.x,s.scan.z-s.approach.z))});
  for(let i=0;i<54;i++)op.step(.05,{use:true,yaw:op.player.yaw,pitch:op.player.pitch});q.G.view.update(.05,{time:op.time,shakeOn:false});
  return {before,after,objective:op.objectiveIndex,recorded:op.checkpoint().specimens,target:op.target,progressAtResume:window.medlabSavedCheckpoint.specimens};
 });
 assert.deepEqual(resumed.progressAtResume,[initial.tubes[0].id]);assert.equal(resumed.before[0].recorded,true);assert.equal(resumed.before[1].recorded,false);assert.notDeepEqual(resumed.before[0].sac,resumed.after[0].sac,'site-view drives contained breathing');assert.equal(resumed.objective,3);assert.equal(resumed.recorded.length,2);
 for(const row of resumed.after){assert.ok(row.radius<row.cavity.safeRadius);assert.ok(row.minY>=row.cavity.safeMinY&&row.maxY<=row.cavity.safeMaxY);}
 assert.deepEqual(errors,[]);console.log({prepared,native,resumed,errors});await writeFile(resolve(out,'medlab-browser.json'),JSON.stringify({initial,prepared,native,resumed,errors},null,2));
}finally{await browser.close();}
