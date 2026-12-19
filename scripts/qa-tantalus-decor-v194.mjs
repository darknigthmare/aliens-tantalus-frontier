import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve, relative, isAbsolute, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createDefaultSave } from '../src/save.js';
import { HUB_DECKS } from '../src/hub-game.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { HUB_ANNEXES_V137, createHubCommercialStateV137 } from '../src/hub-annex-registry-v137.js';
import { HUB_SHIP_CONNECTIONS_V137 } from '../src/hub-ship-layout-v137.js';
import { requestShipPortDockV87, stepShipPortV87, SHIP_PORT_DEFINITION_V87 } from '../src/ship-port-state-v87.js';
import { devPrologueSaveV188 } from '../devtools/dev-fixtures-v188.js';
let playwright; try { playwright=await import('playwright'); } catch(error) { if(!process.env.ATF_PLAYWRIGHT_MODULE)throw error;playwright=await import(pathToFileURL(resolve(process.env.ATF_PLAYWRIGHT_MODULE)).href); }
const {chromium}=playwright;
const root=fileURLToPath(new URL('../',import.meta.url)), output=resolve(process.env.ATF_FIDELITY_OUTPUT||join(tmpdir(),'atf-tantalus-decor-v194-final')), base=process.env.ATF_BASE_URL||'http://127.0.0.1:4173';
const baselineDir=resolve(process.env.ATF_BASELINE_DIR||'/workspace/tantalus-fidelity-inventory/render-baseline');
const outputRelative=relative(root,output);if(!outputRelative||(!outputRelative.startsWith('..')&&!isAbsolute(outputRelative)))throw Error('QA output must remain outside checkout.');
const baselineReport=JSON.parse(await fs.readFile(join(baselineDir,'report.json'),'utf8'));
assert.equal(baselineReport.status,'passed');assert.equal(baselineReport.captures.length,82);
const baselineFrames=new Map(baselineReport.captures.map(frame=>[frame.id,frame]));
const report={status:'running',revision:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),startedAt:new Date().toISOString(),method:'Native h.start rendering fixtures for all35 Tantalus spaces, except REFUGE entered with real E and walked because its native save boundary intentionally projects a visit back to crew quarters. Each frozen draw is observed through passthrough Canvas.drawImage instrumentation installed before boot. No production source, art, coordinates, collisions or draw commands are replaced. Screen bounds are conservative; they do not prove final visibility after clipping/occlusion.',baselineRevision:baselineReport.revision,geometryChecks:[],semanticReceipts:[],passageChecks:[],passageCaptures:[],captures:[],pageErrors:[],failedResponses:[],requestFailures:[]};
const allTracked=execFileSync('git',['ls-tree','-r','HEAD','--','src','assets'],{cwd:root,encoding:'utf8',maxBuffer:20*1024*1024}).trim().split('\n').map(line=>{const [head,path]=line.split('\t');return {path,sha:head.split(' ')[2]};});
const expectedBlobs=new Map(allTracked.map(row=>[row.path,row.sha]));
const decorNames=(await fs.readdir(join(root,'assets/openai/hub/fidelity-v194'))).filter(name=>/\.(?:png|webp)$/.test(name)).map(name=>'assets/openai/hub/fidelity-v194/'+name);
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
async function sourcePins(){
  const currentSources=(await fs.readdir(join(root,'src'),{recursive:true})).filter(name=>/\.(?:js|json)$/.test(name)).map(name=>'src/'+name);
  const currentDecor=(await fs.readdir(join(root,'assets/openai/hub/fidelity-v194'))).filter(name=>/\.(?:png|webp)$/.test(name)).map(name=>'assets/openai/hub/fidelity-v194/'+name);
  return Object.fromEntries(await Promise.all([...currentSources,...currentDecor,'scripts/qa-tantalus-decor-v194.mjs'].sort().map(async name=>[name,hash(await fs.readFile(join(root,name)))])));
}
const segment=process.env.ATF_DECOR_QA_SEGMENT||'all';assert.ok(['all','frames','passages'].includes(segment));report.segment=segment;
const selectedIds=process.env.ATF_DECOR_QA_CAPTURE_IDS?.split(',').filter(Boolean)||null;
const assets=new Map();let browser,page;
process.once('SIGINT',()=>{report.cancelRequested='SIGINT';browser?.close().catch(()=>{});});

function basicPose(deck,x,y=532,z=0){const save=createDefaultSave();save.needsPlayerCreationV84=false;save.scene='hub';save.settings.reducedMotion=true;Object.assign(save.hub,{deck,roomId:HUB_DECKS[deck].rooms[Math.min(3,Math.floor(x/1280))].id,positionX:x,positionY:y,facing:1,visited:[],depthV188:deck===3&&x<1280?{roomId:'dropship-hangar',z}:null});return save;}
function dock(save){const scope=SHIP_PORT_DEFINITION_V87,context={careReady:true,manifestReady:true,physical:{roomId:'dropship-hangar'},authorization:{granted:true,portId:scope.id,sectorId:scope.sectorId,campaignHours:6}};let result=requestShipPortDockV87(save,{transactionId:'fidelity-baseline-dock',portId:scope.id},context);assert.equal(result.ok,true);save=result.save;for(let t=1;t<=14;t++){result=stepShipPortV87(save,{dtSeconds:1,simulationTime:t},context);assert.equal(result.ok,true);save=result.save;}return save;}
function annexPose(space,x,y=532,endpoint=null){const deck=HUB_DECKS.findIndex(row=>row.id===(endpoint?.parentDeck||space.parentDeck));let save=basicPose(deck,endpoint?endpoint.parentDoorBounds.x+37:HUB_DECKS[deck].rooms.find(room=>room.id===space.parentRoomId).xStart+250);if(space.id==='frontier-civil-counter')save=dock(save);const raw=structuredClone(createHubCommercialStateV137());Object.assign(raw,{activeAnnexId:space.id,annexPositionX:x,annexPositionY:y,annexClimbing:false,returnContext:{endpointId:endpoint?.id,deckId:endpoint?.parentDeck||space.parentDeck,roomId:endpoint?.parentRoomId||space.parentRoomId,x:save.hub.positionX,facing:1}});save.hub.hubCommercialV71=createHubCommercialStateV137(raw);assert.equal(save.hub.hubCommercialV71.activeAnnexId,space.id,'Canonical annex fixture rejected '+space.id);return save;}
const variants=[];
for(let deck=0;deck<4;deck++)for(const room of HUB_DECKS[deck].rooms){variants.push({id:`main-${room.id}-rail`,spaceId:room.id,kind:'main',variant:'rail',save:basicPose(deck,room.xStart+640)});const p=buildHubTraversalGeometryV87(deck).platforms.filter(p=>p.roomId===room.id&&p.type!=='floor').sort((a,b)=>a.y-b.y)[0];if(p)variants.push({id:`main-${room.id}-high`,spaceId:room.id,kind:'main',variant:'highest-platform',supportId:p.id,save:basicPose(deck,p.x+p.w/2-22,p.y-92)});}
for(const space of HUB_ANNEXES_V137){const points=space.world.width>1280?[['west',120],['east',space.world.width-120]]:[['whole',640]];for(const [variant,x]of points)variants.push({id:`annex-${space.id}-${variant}`,spaceId:space.id,kind:'annex',variant,save:annexPose(space,x)});const p=(space.platforms||[]).filter(p=>p.role!=='floor').sort((a,b)=>a.y-b.y)[0];if(p)variants.push({id:`annex-${space.id}-high`,spaceId:space.id,kind:'annex',variant:'highest-platform',supportId:p.id,save:annexPose(space,p.x+p.w/2-22,p.y-92)});if(space.id==='maintenance-spine'){const e=HUB_SHIP_CONNECTIONS_V137.find(e=>e.id==='maintenance-spine:workshop');variants.push({id:'annex-maintenance-spine-east-endpoint',spaceId:space.id,kind:'annex',variant:'elevated-east-endpoint',save:annexPose(space,e.annexDoorBounds.x+37,e.annexDoorBounds.y+e.annexDoorBounds.h-92,e)});}}
for(const [id,x,z]of[['hangar-near-center',640,-80],['hangar-cart-far',880,0],['hangar-cart-near',880,-80]])variants.push({id,spaceId:'dropship-hangar',kind:'main',variant:z<0?'near-depth':'far-depth',save:basicPose(3,x,532,z)});
const selectedVariants=segment==='passages'?[]:selectedIds?variants.filter(v=>selectedIds.includes(v.id)):variants;
if(selectedIds)assert.equal(selectedVariants.length,selectedIds.length,'Unknown capture id');
function observe(){const h=globalThis.__ATF_HUB__,fullSnapshot=h.getSnapshot(),snapshot=Object.fromEntries(['hubPropPlacementV139','hubAnnexNativePlacementV139','playerSupportV139','roomPresentationV119','tantalusHullV193','tantalusVolumeV193','tantalusDecorV194','ventActiveV62','ventTransitV62','promptV71','running'].filter(k=>k in fullSnapshot).map(k=>[k,fullSnapshot[k]]));return {geometry:{platforms:h.v51Platforms,ladders:h.v51Ladders,vents:h.v51Vents,occluders:h.v51Occluders,floorY:h.floorY,annex:h.currentAnnexV71?.()?{id:h.currentAnnexV71().id,world:h.currentAnnexV71().world,platforms:h.currentAnnexV71().platforms,ladders:h.currentAnnexV71().ladders}:null},spaceId:h.currentAnnexV71?.()?.id||h.currentRoom().id,deck:h.state.deck,cameraX:snapshot.cameraX,annexCameraX:h.annexCameraV71?.x,animationTime:h.animationTime,player:{x:h.player.x,y:h.player.y,w:h.player.w,h:h.player.h,z:h.player.depthZ||0},snapshot};}
async function recordAsset(path,captureId){if(!path?.startsWith('/assets/')||path.includes('..'))return;const file=decodeURIComponent(path).replace(/^\//,'');let row=assets.get(file);if(!row){const bytes=await fs.readFile(join(root,file));const gitBlob=createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');row={path:'/'+file,bytes:bytes.length,sha256:hash(bytes),gitBlob,expectedHeadBlob:expectedBlobs.get(file)||null,headExact:gitBlob===expectedBlobs.get(file),captures:[]};assets.set(file,row);}if(!row.captures.includes(captureId))row.captures.push(captureId);}
async function capture(v){await fs.writeFile(join(output,'fixtures',v.id+'.json'),JSON.stringify(v.save,null,2));await page.evaluate(save=>{const h=globalThis.__ATF_HUB__;h.stop(false);h.setReducedMotion(true);h.start(save.hub,{routineContextV62:{save},asphodeleSaveViewV188:null});},v.save);if(v.spaceId==='personal-refuge'){
 await page.waitForFunction(()=>globalThis.__ATF_HUB__?.running);await page.locator('#hub-canvas').focus();
 const deadline=Date.now()+30000;for(;;){await page.keyboard.press('KeyE');try{await page.waitForFunction(()=>Boolean(globalThis.__ATF_HUB__.annexTransitionV71||globalThis.__ATF_HUB__.currentAnnexV71?.()?.id==='personal-refuge'),null,{timeout:1500});break;}catch(error){if(Date.now()>deadline)throw error;}}
 await page.waitForFunction(()=>{const h=globalThis.__ATF_HUB__;return h.currentAnnexV71?.()?.id==='personal-refuge'&&!h.annexTransitionV71&&!h.hubDoorClosingV142;});
 await page.locator('#hub-canvas').focus();const target=v.save.hub.hubCommercialV71.annexPositionX,before=await page.evaluate(()=>globalThis.__ATF_HUB__.player.x);
 if(Math.abs(target-before)>40){const right=target>before,key=right?'KeyD':'KeyA';await page.keyboard.down('ShiftLeft');await page.keyboard.down(key);try{await page.waitForFunction(({target,right})=>{const p=globalThis.__ATF_HUB__.player;return right?p.x>=target-25:p.x<=target+25;},{target,right},{timeout:20000});}finally{await page.keyboard.up(key);await page.keyboard.up('ShiftLeft');}await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.vx===0);}
}else await page.waitForFunction(id=>{const h=globalThis.__ATF_HUB__;return h.running&&(h.currentAnnexV71?.()?.id||h.currentRoom().id)===id;},v.spaceId);await page.waitForLoadState('networkidle');const data=await page.evaluate(()=>{const h=globalThis.__ATF_HUB__,o=globalThis.__ATF_FIDELITY_OBSERVER__;h.stop(false);o.calls=[];o.armed=true;try{h.draw();}finally{o.armed=false;}return {state:observe(),drawImages:o.calls,loadedImages:[...o.images.values()]};});assert.equal(data.state.spaceId,v.spaceId);try{await verifyFrame(v,data);}catch(error){report.failureContext={frameId:v.id,state:data.state,image:'failure-context.png',trace:'failure-context.json'};await fs.writeFile(join(output,'failure-context.json'),JSON.stringify(data,null,2));await page.locator('#hub-canvas').screenshot({path:join(output,'failure-context.png')});throw error;}const name=v.id+'.png';await page.locator('#hub-canvas').screenshot({path:join(output,'captures',name)});const frame={id:v.id,spaceId:v.spaceId,kind:v.kind,variant:v.variant,supportId:v.supportId||null,image:'captures/'+name,fixture:'fixtures/'+v.id+'.json',state:{spaceId:data.state.spaceId,deck:data.state.deck,player:data.state.player,cameraX:data.state.cameraX,annexCameraX:data.state.annexCameraX},snapshotFile:'snapshots/'+v.id+'.json',drawImages:'draw-images/'+v.id+'.json',imageCount:data.drawImages.length,onViewportCount:data.drawImages.filter(row=>row.intersectsViewport).length,unresolvedSourceCount:data.drawImages.filter(row=>!row.source.paths.length).length,loadedImageCount:data.loadedImages.length};await fs.writeFile(join(output,frame.snapshotFile),JSON.stringify(data.state,null,2));await fs.writeFile(join(output,frame.drawImages),JSON.stringify({captureId:v.id,method:report.method,drawImages:data.drawImages,loadedImages:data.loadedImages},null,2));for(const path of new Set(data.drawImages.flatMap(row=>row.source.paths)))await recordAsset(path,v.id);report.captures.push(frame);await fs.writeFile(join(output,'progress.json'),JSON.stringify({status:'running',revision:report.revision,completed:report.captures.length,total:variants.length,last:v.id},null,2));console.log(JSON.stringify({capture:v.id,space:v.spaceId,drawImages:frame.imageCount,unresolved:frame.unresolvedSourceCount}));}
async function main(){await fs.mkdir(output,{recursive:true});for(const dir of['captures','draw-images','fixtures','snapshots','receipts'])await fs.mkdir(join(output,dir),{recursive:true});await prepareBaselineGeometry();const currentPins=await sourcePins();if(report.sourcePinsBefore)assert.deepEqual(currentPins,report.sourcePinsBefore);else report.sourcePinsBefore=currentPins;await fs.writeFile(join(output,'source-pins.json'),JSON.stringify({before:report.sourcePinsBefore},null,2));await fs.writeFile(join(output,'variants.json'),JSON.stringify(variants.map(({save,...row})=>row),null,2));browser=await chromium.launch({headless:true,executablePath:process.env.ATF_CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});const context=await browser.newContext({viewport:{width:1600,height:1000},serviceWorkers:'block'});await context.addInitScript(()=>{
const origins=new WeakMap(),ids=new WeakMap();let serial=0;const tracker={armed:false,calls:[],images:new Map()};globalThis.__ATF_FIDELITY_OBSERVER__=tracker;const id=o=>{if(!ids.has(o))ids.set(o,++serial);return ids.get(o);};const path=value=>{try{return new URL(value,location.href).pathname;}catch{return null;}};const srcDescriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...srcDescriptor,set(value){if(!ids.has(this)){id(this);this.addEventListener('load',()=>tracker.images.set(id(this),{id:id(this),path:path(this.currentSrc||this.src),width:this.naturalWidth,height:this.naturalHeight,complete:this.complete,status:'loaded'}));this.addEventListener('error',()=>tracker.images.set(id(this),{id:id(this),path:path(this.currentSrc||this.src),width:this.naturalWidth,height:this.naturalHeight,complete:this.complete,status:'error'}));}return srcDescriptor.set.call(this,value);}});const original=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(source,...args){const result=Reflect.apply(original,this,[source,...args]);let paths=[];const direct=source?.currentSrc||source?.src;if(typeof direct==='string'&&direct)paths=[path(direct)].filter(Boolean);else paths=[...(origins.get(source)||[])];const ownOrigins=origins.get(this.canvas)||new Set();paths.forEach(p=>ownOrigins.add(p));origins.set(this.canvas,ownOrigins);if(!tracker.armed||this.canvas.id!=='hub-canvas')return result;const width=source?.naturalWidth||source?.videoWidth||source?.width||0,height=source?.naturalHeight||source?.videoHeight||source?.height||0;const src=args.length===8?{x:args[0],y:args[1],w:args[2],h:args[3]}:{x:0,y:0,w:width,h:height};const dst=args.length===8?{x:args[4],y:args[5],w:args[6],h:args[7]}:args.length===4?{x:args[0],y:args[1],w:args[2],h:args[3]}:{x:args[0],y:args[1],w:width,h:height};const m=this.getTransform(),project=(x,y)=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f});const quad=[project(dst.x,dst.y),project(dst.x+dst.w,dst.y),project(dst.x+dst.w,dst.y+dst.h),project(dst.x,dst.y+dst.h)],xs=quad.map(p=>p.x),ys=quad.map(p=>p.y);const screen={x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};tracker.calls.push({index:tracker.calls.length,source:{type:source?.constructor?.name||typeof source,id:id(source),paths,width,height,derived:!direct},arguments:args,sourceRect:src,targetRect:dst,transform:[m.a,m.b,m.c,m.d,m.e,m.f],screenQuad:quad,screenBounds:screen,intersectsViewport:screen.x+screen.w>0&&screen.y+screen.h>0&&screen.x<this.canvas.width&&screen.y<this.canvas.height,globalAlpha:this.globalAlpha,composite:this.globalCompositeOperation,filter:this.filter,stack:new Error().stack.split('\n').slice(2,8)});return result;};
});page=await context.newPage();await page.exposeFunction('noop',()=>{});await page.addInitScript({content:'globalThis.observe = '+observe.toString()});page.setDefaultTimeout(20000);page.on('pageerror',error=>report.pageErrors.push(error.message));page.on('response',response=>{if(response.status()>=400)report.failedResponses.push({url:response.url(),status:response.status()});});page.on('requestfailed',request=>report.requestFailures.push({url:request.url(),error:request.failure()?.errorText}));await page.goto(base,{waitUntil:'domcontentloaded'});await page.locator('#title-start').click();await page.locator('#title-options').click();await page.locator('[data-view="settings"]').click();const initial=basicPose(0,640);await page.locator('#save-import').setInputFiles({name:'fidelity-baseline.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(initial))});await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();await page.locator('[data-view="hub"]').click();await page.waitForFunction(()=>globalThis.__ATF_HUB__?.running);for(const v of selectedVariants){if(!report.captures.some(frame=>frame.id===v.id))await capture(v);}if(segment!=='frames')await nativePassages();if(segment==='all'||process.env.ATF_DECOR_QA_CRYO==='1')await nativeCryoChecks();await buildGallery();report.sourcePinsAfter=await sourcePins();await fs.writeFile(join(output,'source-pins.json'),JSON.stringify({before:report.sourcePinsBefore,after:report.sourcePinsAfter},null,2));report.revisionAfter=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();assert.deepEqual(report.sourcePinsAfter,report.sourcePinsBefore,'Source files changed during baseline.');report.revisionChangedWithIdenticalSourcePins=report.revisionAfter!==report.revision;assert.equal(new Set(report.captures.map(c=>c.spaceId)).size,new Set(selectedVariants.map(v=>v.spaceId)).size);assert.deepEqual(report.pageErrors,[]);assert.deepEqual(report.failedResponses.filter(row=>row.url.includes('/assets/')),[]);for(const row of assets.values())assert.equal(hash(await fs.readFile(join(root,row.path.slice(1)))),row.sha256,'Consumed raster changed during run: '+row.path);if(selectedVariants.length===82)for(const name of decorNames)assert.ok(assets.has(name),'New decor PNG has no actual drawImage consumer: '+name);assert.equal(report.captures.length,selectedVariants.length);assert.equal(report.semanticReceipts.length,selectedVariants.length);assert.deepEqual(report.requestFailures,[]);await fs.writeFile(join(output,'semantic-receipts.json'),JSON.stringify(report.semanticReceipts,null,2));await fs.writeFile(join(output,'geometry-comparison.json'),JSON.stringify({baselineRevision:baselineReport.revision,method:'Pinned original native exported geometry compared against live hub traversal/world coordinates and prior native collider/opening snapshot values. No trust in geometryPreserved metadata.',checks:report.geometryChecks},null,2));report.status='passed';}

// Rendering fixtures stay separate from the representative passages below.
let baselineGeometry;
async function prepareBaselineGeometry(){
  const temporary=await fs.mkdtemp(join(tmpdir(),'atf-decor-baseline-'));
  try{
    const archive=execFileSync('git',['archive',baselineReport.revision,'src'],{cwd:root,maxBuffer:40*1024*1024});
    execFileSync('tar',['-x','-C',temporary],{input:archive});
    await fs.writeFile(join(temporary,'package.json'),'{"type":"module"}');
    const original=await import(pathToFileURL(join(temporary,'src/hub-v51-runtime.js')).href);
    const registry=await import(pathToFileURL(join(temporary,'src/hub-annex-registry-v137.js')).href);
    const game=await import(pathToFileURL(join(temporary,'src/hub-game.js')).href);
    baselineGeometry=JSON.parse(JSON.stringify({revision:baselineReport.revision,floorY:game.HUB_WORLD.floorY,
      decks:game.HUB_DECKS.map((_,deck)=>original.buildHubTraversalGeometryV87(deck)),
      annexes:registry.HUB_ANNEXES_V137.map(a=>({id:a.id,world:a.world,platforms:a.platforms,ladders:a.ladders}))}));
    await fs.writeFile(join(output,'baseline-native-geometry.json'),JSON.stringify(baselineGeometry,null,2));
  }finally{await fs.rm(temporary,{recursive:true,force:true});}
}
const clean=value=>JSON.parse(JSON.stringify(value));
function nativePropGeometry(snapshot){
  return (snapshot.hubPropPlacementV139?.rendered||[]).map(e=>({roomId:e.roomId,colliders:e.colliders,
    interactionBounds:e.interactionBounds,footprint:e.footprint,attachmentSockets:e.attachmentSockets,
    supportPlanes:e.supportPlanes}));
}
const cryoColliderBefore={x:4631.920289855072,y:535.5217391304348,w:176.15942028985506,h:88.47826086956525,collisionMode:'one-way-top',physicalPlane:'rear'};
const cryoColliderAfter={x:4663,y:610.768115942029,w:110,h:13.231884057971001,collisionMode:'one-way-top',physicalPlane:'rear'};
function assertReviewedNumbers(actual,expected,label){
  if(typeof expected==='number'){assert.ok(typeof actual==='number'&&Math.abs(actual-expected)<1e-8,`${label}: ${actual} != ${expected}`);return;}
  if(Array.isArray(expected)){assert.ok(Array.isArray(actual));assert.equal(actual.length,expected.length,label);expected.forEach((value,i)=>assertReviewedNumbers(actual[i],value,`${label}/${i}`));return;}
  if(expected&&typeof expected==='object'){assert.deepEqual(Object.keys(actual).sort(),Object.keys(expected).sort(),label);for(const [key,value]of Object.entries(expected))assertReviewedNumbers(actual[key],value,`${label}/${key}`);return;}
  assert.equal(actual,expected,label);
}
function compareNativeProps(actualSnapshot,previousSnapshot,label){
  const actual=clean(nativePropGeometry(actualSnapshot)),previous=clean(nativePropGeometry(previousSnapshot));assert.equal(actual.length,previous.length,label);
  const changes=[];
  previous.forEach((old,i)=>{
    if(old.roomId!=='cryo-bay'){assert.deepEqual(actual[i],old,label);return;}
    assert.deepEqual(old.colliders,[cryoColliderBefore],'Only the known legacy canopy collider may be remapped.');
    const expected={...old,colliders:[cryoColliderAfter],
      footprint:{...old.footprint,x:4654.869565217391,w:126.26086956521738},
      attachmentSockets:{operator:{x:4720,y:624},wallMount:{x:4720,y:602.7492753623188},service:{x:4662.869565217391,y:610.768115942029}}};
    // The old access envelope and native floor/projection stay exact. Only
    // this reviewed body's physical support/footprint/socket geometry changes.
    assertReviewedNumbers(actual[i],expected,`${label}/reviewed-cryo03`);
    changes.push({roomId:'cryo-bay',before:cryoColliderBefore,after:cryoColliderAfter,retainedInteractionBounds:old.interactionBounds});
  });return changes;
}
function openingGeometry(snapshot){
  const v=snapshot.tantalusVolumeV193;
  return {spaceId:v.spaceId,plane:v.plane,z:v.z,deckIndex:v.deckIndex,primaryDeckIndex:v.primaryDeckIndex,
    deckIndices:v.deckIndices,section:v.section,
    mounts:(v.doorMounts||[]).map(m=>({roomId:m.roomId,target:m.target,standingY:m.standingY})),
    cues:(v.doorCues||[]).map(c=>({endpointId:c.endpointId,bounds:c.bounds,sourceSpaceId:c.sourceSpaceId,targetSpaceId:c.targetSpaceId}))};
}
async function verifyFrame(v,data){
  const previous=baselineFrames.get(v.id);assert.ok(previous,'Unknown baseline fixture '+v.id);
  const expected=baselineGeometry.decks[data.state.deck],actual=data.state.geometry;
  for(const name of ['platforms','ladders','vents','occluders'])assert.deepEqual(actual[name],expected[name],`${v.id}: live native ${name} geometry changed`);
  assert.equal(actual.floorY,baselineGeometry.floorY,`${v.id}: native floor changed`);
  if(v.kind==='annex')assert.deepEqual(actual.annex,baselineGeometry.annexes.find(a=>a.id===v.spaceId),`${v.id}: live annex world/support geometry changed`);
  else assert.equal(actual.annex,null);
  const reviewedExceptions=compareNativeProps(data.state.snapshot,previous.state.snapshot,`${v.id}: native prop collision/interaction/support geometry changed`);
  assert.deepEqual(clean(openingGeometry(data.state.snapshot)),clean(openingGeometry(previous.state.snapshot)),`${v.id}: native openings/depth section changed`);
  const decor=data.state.snapshot.tantalusDecorV194;
  assert.equal(decor?.active,true,`${v.id}: decor guard inactive`);assert.equal(decor.exact,false);
  assert.ok(decor.receipts?.length>0,`${v.id}: no semantic decor paint receipt`);
  const newDraws=data.drawImages.filter(d=>d.source.paths.some(p=>p.includes('/fidelity-v194/')));
  assert.ok(newDraws.length>0,`${v.id}: no new PNG drawImage consumer`);
  assert.equal(data.drawImages.filter(d=>!d.source.paths.length).length,0,`${v.id}: unresolved image provenance`);
  const loaded=data.loadedImages.filter(i=>i.path?.includes('/fidelity-v194/'));
  assert.ok(loaded.length>=decorNames.length,`${v.id}: decor PNGs not decoded`);
  assert.ok(loaded.every(i=>i.status==='loaded'&&i.width>0&&i.height>0));
  if(v.spaceId==='cryo-bay'){
    const pods=decor.receipts.filter(r=>/^cryo:[124]$/.test(r.key));assert.equal(pods.length,3,'Three closed cryobeds must paint on the rear rail.');
    for(const pod of pods){assert.equal(pod.footY,624);assert.equal(pod.collidable,false);assert.equal(pod.interactive,false);}
    const podCalls=data.drawImages.filter(d=>d.source.paths.some(p=>p.endsWith('/furnishings-cryo.png')));
    const actorCalls=data.drawImages.filter(d=>d.source.paths.some(p=>/normalized\/(?:npcs|player)\//.test(p)));
    assert.ok(podCalls.length>=3&&actorCalls.length>0);
    assert.ok(Math.max(...podCalls.map(d=>d.index))<Math.min(...actorCalls.map(d=>d.index)),'Rear cryobeds must draw before actors.');
    const open=decor.receipts.find(r=>r.key==='cryo:open');assert.ok(open,'Open03 has no native paint receipt.');
    assert.equal(open.footY,624);assertReviewedNumbers(open.mattress,{x:4663,y:610.768115942029,w:110,h:0.3188405797101449},'Open03 mattress');
    const placement=data.state.snapshot.hubPropPlacementV139.rendered.find(p=>p.roomId==='cryo-bay');
    assert.equal(placement.usefulSurface.kind,'mattress');assert.equal(placement.usefulSurface.side,'visible-long-side');
    assert.equal(placement.inspectionX,4720);assert.equal(placement.attachmentSockets.operator.x,4720);
    assertReviewedNumbers(placement.interiorBounds,{x:4663,y:573.304347826087,w:110,h:37.46376811594203},'Open03 lying clearance');
    const openCalls=data.drawImages.filter(d=>d.source.paths.some(p=>p.endsWith('/furnishings-cryo-open.png')));assert.equal(openCalls.length,2);
    assert.ok(openCalls.some(d=>d.globalAlpha>0&&d.globalAlpha<1),'The raised hood must retain real transparency.');
  }
  report.geometryChecks.push({frameId:v.id,spaceId:v.spaceId,status:reviewedExceptions.length?'equal-with-reviewed-cryo03-delta':'equal',reviewedExceptions,compared:['live native platforms','live native ladders','live native vents','live native occluders','native floor','native annex world/supports','native prop colliders/interactions/supports','native opening sockets/standingY/depth section'],baseline:baselineReport.revision});
  await fs.writeFile(join(output,'receipts',v.id+'.json'),JSON.stringify(decor.receipts,null,2));
  report.semanticReceipts.push({frameId:v.id,spaceId:v.spaceId,active:decor.active,exact:decor.exact,receiptFile:'receipts/'+v.id+'.json',receipts:decor.receipts.map(({key,asset,kind,exact,status,sourceStatus})=>({key,asset,kind,exact,status,sourceStatus})),newPngDrawCalls:newDraws.length,newPngPaths:[...new Set(newDraws.flatMap(d=>d.source.paths))],newPngViewportCandidates:[...new Set(newDraws.filter(d=>d.intersectsViewport&&d.globalAlpha>0).flatMap(d=>d.source.paths))]});
}
async function loadNative(save,spaceId){
  await page.evaluate(save=>{const h=globalThis.__ATF_HUB__;h.stop(false);h.setReducedMotion(true);h.start(save.hub,{routineContextV62:{save},asphodeleSaveViewV188:null});},save);
  await page.waitForFunction(id=>{const h=globalThis.__ATF_HUB__;return h.running&&(h.currentAnnexV71?.()?.id||h.currentRoom().id)===id;},spaceId);
  await page.locator('#hub-canvas').focus();
}
async function nativeCapture(id){
  await page.waitForLoadState('networkidle');
  const data=await page.evaluate(()=>{const h=globalThis.__ATF_HUB__,o=globalThis.__ATF_FIDELITY_OBSERVER__;o.calls=[];o.armed=true;try{h.draw();}finally{o.armed=false;}return{state:observe(),drawImages:o.calls,loadedImages:[...o.images.values()]};});
  const image=`passages/${id}.png`,trace=`passages/${id}.json`;await fs.mkdir(join(output,'passages'),{recursive:true});
  await page.locator('#hub-canvas').screenshot({path:join(output,image)});
  await fs.writeFile(join(output,trace),JSON.stringify(data,null,2));
  for(const path of new Set(data.drawImages.flatMap(d=>d.source.paths)))await recordAsset(path,id);
  report.passageCaptures.push({id,image,drawImages:trace,state:{spaceId:data.state.spaceId,deck:data.state.deck,player:data.state.player,cameraX:data.state.cameraX,annexCameraX:data.state.annexCameraX},snapshotFile:trace});return data.state;
}
async function pressEUntil(predicate,label){
  const deadline=Date.now()+30000;
  for(;;){await page.locator('#hub-canvas').focus();await page.keyboard.press('KeyE');try{await page.waitForFunction(predicate,null,{timeout:1500});return;}catch(error){if(Date.now()>deadline)throw Error(label,{cause:error});}}
}
async function nativePassages(){
  for(const endpoint of HUB_SHIP_CONNECTIONS_V137.filter(e=>e.spaceId==='maintenance-spine')){
    const annex=HUB_ANNEXES_V137.find(a=>a.id==='maintenance-spine'),x=endpoint.annexDoorBounds.x+37,y=endpoint.annexDoorBounds.y+endpoint.annexDoorBounds.h-92;
    await loadNative(annexPose(annex,x,y,endpoint),'maintenance-spine');
    const before=await nativeCapture(`maintenance-${endpoint.entranceSide}-before`);
    await pressEUntil(()=>{const h=globalThis.__ATF_HUB__;return Boolean(h.annexTransitionV71||!h.currentAnnexV71?.());},'Maintenance exit E remained blocked');
    await page.waitForFunction(()=>{const h=globalThis.__ATF_HUB__;return !h.currentAnnexV71?.()&&!h.annexTransitionV71&&!h.hubDoorClosingV142;});
    const outside=await nativeCapture(`maintenance-${endpoint.entranceSide}-outside`);
    assert.equal(outside.spaceId,endpoint.parentRoomId);assert.equal(outside.deck,HUB_DECKS.findIndex(d=>d.id===endpoint.parentDeck));
    assert.equal(outside.player.y+outside.player.h,endpoint.parentDoorBounds.y+endpoint.parentDoorBounds.h);
    await pressEUntil(()=>{const h=globalThis.__ATF_HUB__;return Boolean(h.annexTransitionV71||h.currentAnnexV71?.());},'Maintenance return E remained blocked');
    await page.waitForFunction(()=>{const h=globalThis.__ATF_HUB__;return h.currentAnnexV71?.()?.id==='maintenance-spine'&&!h.annexTransitionV71&&!h.hubDoorClosingV142;});
    const returned=await nativeCapture(`maintenance-${endpoint.entranceSide}-returned`);
    assert.equal(returned.player.y+returned.player.h,endpoint.annexDoorBounds.y+endpoint.annexDoorBounds.h);
    assert.equal(returned.deck,outside.deck);
    if(endpoint.entranceSide==='east')assert.ok(returned.player.x>2300);else assert.ok(returned.player.x<300);
    report.passageChecks.push({id:`maintenance-${endpoint.entranceSide}`,method:'Native E exit and return from declared start fixture; no teleport after start',before:before.player,outside:{spaceId:outside.spaceId,deck:outside.deck,player:outside.player},returned:returned.player,status:'passed'});
  }
  const vent=baselineGeometry.decks[0].vents.find(v=>v.roomId==='bridge');
  await loadNative(basicPose(0,vent.x-70,vent.y+vent.h-92),'bridge');
  await page.keyboard.down('KeyC');await page.keyboard.down('KeyD');
  try{await page.waitForFunction(()=>Boolean(globalThis.__ATF_HUB__.nearestVent?.()),null,{timeout:8000});}finally{await page.keyboard.up('KeyD');}
  await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.vx===0);
  await nativeCapture('bridge-hatch-contact');
  await pressEUntil(()=>globalThis.__ATF_HUB__.isVentActiveV62?.(),'Native hatch E remained unavailable');
  await page.waitForFunction(()=>globalThis.__ATF_HUB__.ventActorV62?.ventTransit?.phase==='at-node');
  await page.keyboard.up('KeyC');const duct=await nativeCapture('bridge-hatch-inside');
  assert.equal(duct.snapshot.ventActiveV62,true);
  await page.keyboard.press('KeyE');await page.waitForFunction(()=>!globalThis.__ATF_HUB__.isVentActiveV62?.());
  const hatchExit=await nativeCapture('bridge-hatch-return');assert.equal(hatchExit.spaceId,'bridge');
  report.passageChecks.push({id:'bridge-hatch',method:'Native held C+D to acquire physical hatch contact, then E enter/exit; no vent actor injection',inside:duct.snapshot.ventTransitV62,returned:hatchExit.player,status:'passed'});
  await loadNative(basicPose(3,880),'dropship-hangar');await nativeCapture('hangar-cart-far');
  await page.keyboard.down('KeyD');try{await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.x>=930);}finally{await page.keyboard.up('KeyD');}
  await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.vx===0);
  await page.keyboard.down('KeyS');try{await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.depthZ<=-79.9);}finally{await page.keyboard.up('KeyS');}
  await page.keyboard.down('KeyA');try{await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.x<=898);}finally{await page.keyboard.up('KeyA');}
  await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.vx===0);
  const near=await nativeCapture('hangar-cart-near');assert.equal(near.player.z,-80);assert.equal(near.player.y,532);
  report.passageChecks.push({id:'hangar-cart',method:'Native held D/S/A movement around real cart footprint from rail to near z=-80',player:near.player,status:'passed'});
}
async function nativeCryoChecks(){
  // This fixture enters through the real import UI so the application owns
  // its onboarding state and commits the real wake action to that timeline.
  const wake=devPrologueSaveV188('p1-wake');
  await fs.writeFile(join(output,'fixtures','native-wake.json'),JSON.stringify(wake,null,2));
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('#title-start').click();await page.locator('#title-options').click();
  await page.locator('[data-view="settings"]').click();
  await page.locator('#save-import').setInputFiles({name:'native-wake.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(wake))});
  await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();await page.locator('[data-view="hub"]').click();
  const dismissCinematic=async()=>{
    for(let n=0;n<3;n++){
      const overlay=page.locator('.ingame-stage-v188,.cinematic-v188').last();
      try{await overlay.waitFor({state:'visible',timeout:2500});}catch(error){if(String(error.message).includes('Timeout'))return;throw error;}
      await page.keyboard.press('Escape');await overlay.waitFor({state:'hidden'});
    }
  };
  await dismissCinematic();
  await page.waitForFunction(()=>globalThis.__ATF_HUB__?.running&&globalThis.__ATF_HUB__.onboardingV84?.phase==='wake');
  await page.locator('#hub-canvas').focus();const before=await nativeCapture('cryo-native-wake');
  assert.equal(before.player.x,4560);await page.keyboard.press('KeyE');
  await page.waitForFunction(()=>globalThis.__ATF_HUB__.onboardingV84?.phase==='medical');
  await dismissCinematic();
  await page.waitForFunction(()=>globalThis.__ATF_HUB__?.running);
  const confirmed=await nativeCapture('cryo-wake-confirmed');
  report.passageChecks.push({id:'cryo-wake',method:'Real UI import of new-timeline fixture, native Escape dismissal of directed beat/cinematic, native E wake action',before:before.player,phase:'medical',status:'passed'});
  // Jump from the real floor at the right side, travel in the air, then let
  // the native one-way support resolve onto the visible mattress.
  await loadNative(basicPose(0,4790),'cryo-bay');await page.keyboard.press('Space');await page.keyboard.down('KeyA');
  try{await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.x<=4710);}finally{await page.keyboard.up('KeyA');}
  await page.waitForFunction(()=>{const p=globalThis.__ATF_HUB__.player;return p.grounded&&Math.abs(p.y+p.h-610.768115942029)<.01;});
  const landed=await nativeCapture('cryo-jump-on-mattress');
  assert.ok(landed.player.x+landed.player.w>4663&&landed.player.x<4773);
  report.passageChecks.push({id:'cryo-mattress-jump',method:'Native Space+A from floor, gravity lands on reviewed physical mattress; no actor teleport after start',player:landed.player,supportY:610.768115942029,status:'passed'});
  const old=basicPose(0,4700,535.5217391304348-92);await fs.writeFile(join(output,'fixtures','old-canopy-resume.json'),JSON.stringify(old,null,2));
  await loadNative(old,'cryo-bay');
  await page.waitForFunction(()=>{const p=globalThis.__ATF_HUB__.player;return p.grounded&&Math.abs(p.y+p.h-610.768115942029)<.01;});
  const resumed=await nativeCapture('cryo-old-canopy-resume');
  report.passageChecks.push({id:'cryo-old-canopy-resume',method:'Explicit old-save height535.52 resumes under native gravity to actual mattress610.768; no invented support or position injection after start',oldFeetY:535.5217391304348,player:resumed.player,status:'passed'});
}
async function buildGallery(){
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css='body{background:#071013;color:#d7e3dd;font:14px system-ui;margin:20px}a{color:#abd2c5}h1{font-size:24px}h2{font-size:18px}.frames{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}figure{margin:0}img{width:100%;display:block}figcaption{padding:8px}section{border-top:1px solid #38554d;margin-top:24px}';
  const spaces=[...new Set(report.captures.map(c=>c.spaceId))];
  const consumerSpaces=[];
  for(const id of spaces){
    const frames=[];
    for(const frame of report.captures.filter(c=>c.spaceId===id)){
      const raw=JSON.parse(await fs.readFile(join(output,frame.drawImages),'utf8'));
      const paths=[...new Set(raw.drawImages.flatMap(d=>d.source.paths))].sort();
      const candidatePaths=[...new Set(raw.drawImages.filter(d=>d.intersectsViewport&&d.globalAlpha>0).flatMap(d=>d.source.paths))].sort();
      frames.push({id:frame.id,image:frame.image,drawImages:frame.drawImages,drawnAssetPaths:paths,viewportCandidateAssetPaths:candidatePaths,
        semanticReceiptKeys:report.semanticReceipts.find(r=>r.frameId===frame.id).receipts.map(r=>r.key)});
    }
    consumerSpaces.push({spaceId:id,frames,drawnAssetPaths:[...new Set(frames.flatMap(f=>f.drawnAssetPaths))].sort(),
      viewportCandidateAssetPaths:[...new Set(frames.flatMap(f=>f.viewportCandidateAssetPaths))].sort(),
      geometryMatchesReviewedBaseline:report.geometryChecks.filter(c=>c.spaceId===id).every(c=>['equal','equal-with-reviewed-cryo03-delta'].includes(c.status)),franchiseExact:false});
  }
  await fs.writeFile(join(output,'consumer-index.json'),JSON.stringify({baselineRevision:baselineReport.revision,spaces:consumerSpaces,
    limits:['drawImage records raster draws only; semantic receipts supplement procedural/vector painters.','Candidate viewport intersection is not proof of visibility after clipping, alpha or later occlusion.','A rendered kit or geometry equality does not certify 1:1 franchise fidelity.']},null,2));
  const sections=spaces.map(id=>`<section><h2>${esc(id)}</h2><div class="frames">${report.captures.filter(c=>c.spaceId===id).map(c=>`<figure><a href="${c.image}"><img loading="lazy" src="${c.image}" alt="${esc(id)}"></a><figcaption>${esc(c.variant)} · <a href="${c.drawImages}">drawImage records</a> · <a href="${c.fixture}">fixture</a></figcaption></figure>`).join('')}</div></section>`).join('');
  await fs.writeFile(join(output,'index.html'),`<!doctype html><meta charset="utf-8"><title>Tantalus decor v194 QA</title><style>${css}</style><h1>Tantalus decor v194 — ${spaces.length} spaces / ${report.captures.length} rendering fixtures</h1><p>Real source assets. Geometry compared with original native baseline. Rendering fixtures are separate from E passages and held-keyboard depth movement. No franchise fidelity certification.</p><p><a href="report.json">Report</a> · <a href="geometry-comparison.json">Geometry comparison</a> · <a href="semantic-receipts.json">Semantic receipts</a></p>${sections}<section><h2>Representative native input passages</h2><div class="frames">${report.passageCaptures.map(c=>`<figure><img src="${c.image}" alt="${esc(c.id)}"><figcaption>${esc(c.id)} · <a href="${c.drawImages}">native trace</a></figcaption></figure>`).join('')}</div></section>`);
  const representatives=spaces.map(id=>report.captures.find(c=>c.spaceId===id&&(c.variant==='rail'||c.variant==='whole'))||report.captures.find(c=>c.spaceId===id));
  const cards=await Promise.all(representatives.map(async c=>`<figure><img src="data:image/png;base64,${(await fs.readFile(join(output,c.image))).toString('base64')}"><figcaption>${esc(c.spaceId)} · ${esc(c.variant)}</figcaption></figure>`));
  const gallery=await page.context().newPage();try{await gallery.setViewportSize({width:2000,height:1900});await gallery.setContent(`<!doctype html><meta charset="utf-8"><style>${css}.frames{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}figcaption{font-size:11px;padding:4px}</style><h1>Tantalus decor v194 — ${spaces.length} representative native rendering fixtures</h1><p>Not a 35-room playthrough or 1:1 franchise certification.</p><div class="frames">${cards.join('')}</div>`);await gallery.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));await gallery.screenshot({path:join(output,'contact-sheet-35.png'),fullPage:true});}finally{await gallery.close();}
}
await runDecorQa();
async function runDecorQa(){await main().catch(error=>{report.status=report.cancelRequested?'interrupted':'failed';report.error={message:error.message,stack:error.stack};process.exitCode=1;}).finally(async()=>{report.finishedAt=new Date().toISOString();await fs.mkdir(output,{recursive:true});await fs.writeFile(join(output,'asset-manifest.json'),JSON.stringify({revision:report.revision,assets:[...assets.values()]},null,2));await fs.writeFile(join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();console.log(JSON.stringify({status:report.status,spaces:new Set(report.captures.map(c=>c.spaceId)).size,captures:report.captures.length,assets:assets.size,error:report.error?.message,report:join(output,'report.json')}));});}
