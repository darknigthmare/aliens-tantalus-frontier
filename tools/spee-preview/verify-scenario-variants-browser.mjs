// Declared camera/after-chapter-one fixtures complement the native FIELD traversal tests.
// Menus below use native clicks; field starts and camera poses are explicit review fixtures.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const out=resolve(process.argv[2]??'.qa/scenario-variants'),base=process.env.BASE_URL??'http://127.0.0.1:5183/';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:640}}),report={base,ok:false,fixtures:{simulationFrozen:true,quality:0,pixelRatio:.75,shadows:false,chapterOne:'completed through the real campaign stage API before menu checks',field:'actual startField({mission,seed:2179,squad:[]}); declared camera poses and enemy hp=0; no native traversal claimed'},menus:[],captures:[],openings:[],errors:[],failures:[]};page.setDefaultTimeout(120000);
page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
await page.addInitScript(()=>{localStorage.setItem('uscm.spee.options.v1',JSON.stringify({quality:0,shake:false,music:0,lang:'fr'}));window.requestAnimationFrame=()=>0;});
async function check(name,fn){try{await fn();console.log('[variants] PASS '+name);}catch(e){report.failures.push({name,error:String(e.stack??e)});console.error('[variants] FAIL '+name+': '+e.message);}}
async function capture(f){
 const row=await page.evaluate(f=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Scenario render review'}),mission=c.missions().find(e=>e.mission.id===f.mission)?.mission;if(!mission)throw Error('Missing mission '+f.mission);
  q.setCareer(c);q.opt.quality=0;q.opt.shake=false;q.opt.third=false;q.renderer.shadowMap.enabled=false;q.renderer.setPixelRatio(.75);q.startField({mission,seed:2179,squad:[]});q.G.panel='photo';for(const e of q.G.op.enemies)e.hp=0;
  const op=q.G.op,site=op.site,p=op.player;let pose,expect,expectedDevice=null;
  if(f.kind==='approach')pose={x:site.spawn.x,z:site.spawn.z,yaw:0,pitch:.04};
  else if(f.kind==='console'){const c=site.sentryConsole;pose={x:c.x,z:c.z+1.8,yaw:Math.PI,pitch:Math.atan2(c.y-1.66,1.8)};expect=c.id;}
  else if(f.kind==='specimens'){const s=site.specimens[0];pose={...s.approach,pitch:Math.atan2(s.y-1.66,1.6)};expect=s.propId;}
  else if(f.kind==='relay'){const index=mission.objectives.findIndex(o=>o.stage==='hh_sentry_relay'),d=op.devices.find(d=>d.index===index);if(d?.kind!=='breaker')throw Error('Missing physical relay breaker');expectedDevice={index,kind:d.kind,x:d.x,z:d.z,yaw:d.yaw};pose={x:d.x+Math.sin(d.yaw)*1.5,z:d.z+Math.cos(d.yaw)*1.5,yaw:d.yaw+Math.PI,pitch:Math.atan2(1.1-1.66,1.5)};expect='relay-breaker:'+index;}
  else{pose=f.pose;expect=f.expect;}
  Object.assign(p,{...pose,y:0});q.look.yaw=p.yaw;q.look.pitch=p.pitch;q.G.view.update(0,{time:op.time,shakeOn:false,fov:f.fov??76});q.hudNow();q.scene.updateMatrixWorld(true);
  const view=q.G.view.site,active=site.deckAt(p.x),bounds=site.deckBounds[active],materials=new Set();view.root.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.clippingPlanes?.length)materials.add(m);});
  const clipped=[...materials].map(m=>m.clippingPlanes.slice(-4).map(p=>({normal:p.normal.toArray(),constant:p.constant})));let object=expect?q.scene.getObjectByName(expect):null,draws=0,totalDraws=0;
  if(expectedDevice)q.G.view.root.traverse(o=>{if(o.isGroup&&o.position.x===expectedDevice.x&&o.position.z===expectedDevice.z&&o.rotation.y===expectedDevice.yaw)object=o;});
  const before=[];q.scene.traverse(o=>{if(o.isMesh){const old=o.onBeforeRender;before.push([o,old]);o.onBeforeRender=function(...a){totalDraws++;return old.apply(this,a);};}});
  if(object)object.traverse(o=>{if(o.isMesh){const old=o.onBeforeRender;o.onBeforeRender=function(...a){draws++;return old.apply(this,a);};}});
  q.draw();for(const [o,old]of before)o.onBeforeRender=old;
  const canvas=q.renderer.domElement,scratch=document.createElement('canvas');scratch.width=canvas.width;scratch.height=canvas.height;const ctx=scratch.getContext('2d');ctx.drawImage(canvas,0,0);const data=ctx.getImageData(0,0,canvas.width,canvas.height).data,colors=new Set();let luminance=0,n=0;
  for(let i=0;i<data.length;i+=64){colors.add((data[i]<<16)|(data[i+1]<<8)|data[i+2]);luminance+=(data[i]+data[i+1]+data[i+2])/3;n++;}
  const gl=q.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');return {image:canvas.toDataURL('image/jpeg',.93),mission:mission.id,pose:{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch},active,bounds,clippingEnabled:q.renderer.localClippingEnabled,clipped,expectedObject:expect??null,device:expectedDevice,objectPresent:!!object,draws,totalDraws,uniqueSampleColors:colors.size,meanSampleLuminance:luminance/n,console:site.sentryConsole?op.sentryCommandContext():null,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),drawingBuffer:[canvas.width,canvas.height],far:q.camera.far};
 },f);
 const name=f.name+'.jpg';await writeFile(resolve(out,name),Buffer.from(row.image.split(',')[1],'base64'));delete row.image;report.captures.push({name,...row});
 assert.equal(row.active,f.deck);assert.equal(row.clippingEnabled,true);assert.ok(row.clipped.length>0,'the real site must have locally clipped materials');
 const b=row.bounds,expected=[{normal:[1,0,0],constant:-b.minX},{normal:[-1,0,0],constant:b.maxX},{normal:[0,0,1],constant:-b.minZ},{normal:[0,0,-1],constant:b.maxZ}];for(const planes of row.clipped)assert.deepEqual(planes,expected);
 assert.ok(row.totalDraws>0);assert.ok(row.uniqueSampleColors>8,'GPU capture must contain more than a flat clear');assert.ok(row.meanSampleLuminance>.2,'GPU capture must not be black');assert.deepEqual(row.drawingBuffer,[720,480]);if(row.expectedObject){assert.ok(row.objectPresent,'missing '+row.expectedObject);assert.ok(row.draws>0,'expected object must reach a real GPU draw');}if(f.kind==='console')assert.equal(row.console.readable,true);
 return row;
}
try{
 const entry=await page.goto(new URL('game.html?qa',base).href);report.build={html:{url:entry.url(),sha256:createHash('sha256').update(await entry.body()).digest('hex')},scripts:[]};await page.waitForFunction(()=>window.__SPEE_QA?.G.ready&&window.__SPEE_QA.F.figuresReady(),null,{polling:100});await page.waitForLoadState('networkidle');
 for(const url of await page.locator('script[src]').evaluateAll(nodes=>nodes.map(n=>n.src))){const response=await page.request.get(url);assert.equal(response.ok(),true);report.build.scripts.push({url,sha256:createHash('sha256').update(await response.body()).digest('hex')});}
 await page.evaluate(()=>{
  const q=window.__SPEE_QA,c=q.createCareer({name:'Variants menu fixture'}),chapter=c.campaign.chapters.find(m=>m.chapter===1);for(const stage of chapter.stages){const r=c.campaign.completeChapterStage(1,stage);if(!r.ok)throw Error('Declared chapter-one fixture refused '+stage);}
  if(c.state.completed!==1||Object.hasOwn(c,'s'))throw Error('Invalid career fixture');q.setCareer(c);
  localStorage.setItem('qa.scenario-variants.sentinel','preserve-variant-review');localStorage.setItem('uscm.spee.career.v1.1',JSON.stringify(q.createCareer({name:'Untouched profile sentinel'}).save()));
  window.variantBefore={career:JSON.stringify(c.save()),storage:JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))};
 });
 for(const lang of ['fr','en'])for(const family of [{id:'hadley',films:'homage-hadley',rpg:'homage-hadley-rpg'},{id:'hadley-sentries',films:'homage-hadley-sentries',rpg:'homage-hadley-sentries-rpg'},{id:'derelict',films:'homage-derelict',rpg:'homage-derelict-rpg'}])await check('native menu '+lang+' '+family.id,async()=>{
  await page.evaluate(lang=>{window.__SPEE_QA.opt.lang=lang;},lang);
  await page.evaluate(id=>window.__SPEE_QA.mapScreen('homage',id),family.films);
  for(const mode of ['rpg','films','rpg']){
   await page.locator(`[data-scenario-variant="${mode}"]`).click();const state=await page.evaluate(({mode,id,lang})=>{const q=window.__SPEE_QA,mission=q.G.career.missions().find(e=>e.mission.id===id),selected=document.querySelector('#ui .list .item.sel span')?.textContent;return{pressed:document.querySelector(`[data-scenario-variant="${mode}"]`)?.getAttribute('aria-pressed'),selected,expected:mission.mission[lang],available:mission.available,careerUnchanged:JSON.stringify(q.G.career.save())===window.variantBefore.career,storageUnchanged:JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))===window.variantBefore.storage,noFictionalState:!Object.hasOwn(q.G.career,'s')};},{mode,id:family[mode],lang});
   report.menus.push({family:family.id,lang,mode,...state});assert.equal(state.pressed,'true');assert.equal(state.selected,state.expected);assert.equal(state.available,true);assert.equal(state.careerUnchanged,true);assert.equal(state.storageUnchanged,true);assert.equal(state.noFictionalState,true);
  }
  await page.screenshot({path:resolve(out,'menu-'+lang+'-'+family.id+'.png')});
 });
 await page.evaluate(()=>{window.__SPEE_QA.opt.lang='fr';});
 for(const f of [
  {name:'hadley-rpg-approach',mission:'homage-hadley-rpg',kind:'approach',deck:'L1',fov:92},
  {name:'hadley-rpg-console-l2',mission:'homage-hadley-rpg',kind:'console',deck:'L2'},
  {name:'hadley-rpg-specimens-l2',mission:'homage-hadley-rpg',kind:'specimens',deck:'L2'},
  {name:'hadley-rpg-relay-s1',mission:'homage-hadley-rpg',kind:'relay',deck:'S1'},
  {name:'derelict-rpg-mid-east',mission:'homage-derelict-rpg',deck:'mid',pose:{x:54,z:15,yaw:Math.PI/2,pitch:0},fov:82},
  {name:'derelict-rpg-pilot',mission:'homage-derelict-rpg',deck:'mid',pose:{x:-26.4,z:13.5,yaw:-2.342,pitch:.24},expect:'derelict_pilot'},
  {name:'derelict-rpg-low-eggs',mission:'homage-derelict-rpg',deck:'low',pose:{x:70,z:14,yaw:Math.PI,pitch:-.18},expect:'derelict_wall'}
 ])await check('GPU '+f.name,()=>capture(f));
 for(const missionId of ['homage-hadley-rpg','homage-derelict-rpg'])await check('physical shaft surfaces '+missionId,async()=>{
  const rows=await page.evaluate(missionId=>{
   const q=window.__SPEE_QA,c=q.createCareer({name:'Shaft surface fixture'}),mission=c.missions().find(e=>e.mission.id===missionId).mission;q.setCareer(c);q.startField({mission,seed:2179,squad:[]});q.G.panel='photo';for(const e of q.G.op.enemies)e.hp=0;const site=q.G.op.site,root=q.G.view.site.root,floor=root.userData.floor,roof=root.userData.roof;if(!floor||!roof)throw Error('Floor and roof review surfaces must be exposed');q.scene.updateMatrixWorld(true);
   const ray=new q.T.Raycaster(),hit=(object,x,z,up)=>{ray.set(new q.T.Vector3(x,up?.3:site.height+2,z),new q.T.Vector3(0,up?1:-1,0));ray.far=20;return ray.intersectObject(object,true).length>0;};
   return site.wells.map(w=>{const up=w.dir>0,surface=up?roof:floor,closed=up?floor:roof;return{id:w.id,deck:w.deck,dir:w.dir,x:w.x,z:w.z,opening:up?'roof':'floor',centreHit:hit(surface,w.x,w.z,up),rimHits:[[.68,0],[-.68,0],[0,.68],[0,-.68]].map(([x,z])=>hit(surface,w.x+x,w.z+z,up)),otherSurfaceClosed:hit(closed,w.x,w.z,!up)};});
  },missionId);report.openings.push({mission:missionId,wells:rows});assert.ok(rows.length>=2);for(const r of rows){assert.equal(r.centreHit,false,r.id+' must have an open shaft centre');assert.ok(r.rimHits.every(Boolean),r.id+' must retain its solid shaft rim');assert.equal(r.otherSurfaceClosed,true,r.id+' must preserve the opposite slab');}
 });
 assert.deepEqual(report.errors,[],'browser/GPU console errors');report.ok=report.failures.length===0;
}catch(e){report.failures.push({name:'browser setup/final checks',error:String(e.stack??e)});}finally{report.ok=report.ok&&report.errors.length===0;await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
console.log(JSON.stringify({ok:report.ok,menuChecks:report.menus.length,captures:report.captures.length,shafts:report.openings.reduce((n,q)=>n+q.wells.length,0),errors:report.errors,failures:report.failures.map(q=>q.name)}));
if(!report.ok)process.exitCode=1;
