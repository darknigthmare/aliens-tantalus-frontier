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
import { HUB_DECOR_INSTRUMENTS_V196 } from '../src/hub-decor-instruments-v196.js';
import { HUB_EVACUATION_BAY_V196 } from '../src/hub-evacuation-bay-v196.js';
import { getHubDecorServiceFloorCellV196 } from '../src/hub-decor-service-floor-v196.js';
import { HUB_DECOR_SMALL_FURNITURE_V195, HUB_DECOR_SMALL_FURNITURE_ASSETS_V195 } from '../src/hub-decor-small-furniture-v195.js';
import { HUB_DECOR_VEHICLES_V195, HUB_DECOR_VEHICLE_ASSETS_V195 } from '../src/hub-decor-vehicles-v195.js';
import { getHubDecorMachineryCellV195, HUB_DECOR_MACHINERY_ASSETS_V195 } from '../src/hub-decor-machinery-v195.js';
import { getHubDecorEnvelopeMaterialV195 } from '../src/hub-decor-envelopes-v195.js';
import { getHubDecorStationCellV195 } from '../src/hub-decor-stations-v195.js';
import { HUB_SURFACE_DETAILS_ATLAS_V139 } from '../src/hub-surface-details-atlas-v139.js';
import { devPrologueSaveV188 } from '../devtools/dev-fixtures-v188.js';
let playwright; try { playwright=await import('playwright'); } catch(error) { if(!process.env.ATF_PLAYWRIGHT_MODULE)throw error;playwright=await import(pathToFileURL(resolve(process.env.ATF_PLAYWRIGHT_MODULE)).href); }
const {chromium}=playwright;
const root=fileURLToPath(new URL('../',import.meta.url)), output=resolve(process.env.ATF_FIDELITY_OUTPUT||join(tmpdir(),'atf-tantalus-interior-v196-frames')), base=process.env.ATF_BASE_URL||'http://127.0.0.1:4173';
const baselineDir=resolve(process.env.ATF_BASELINE_DIR||join(root,'..','tantalus-v195-evidence/final-aggregate'));
const outputRelative=relative(root,output);if(!outputRelative||(!outputRelative.startsWith('..')&&!isAbsolute(outputRelative)))throw Error('QA output must remain outside checkout.');
const baselineReport=JSON.parse(await fs.readFile(join(baselineDir,'report.json'),'utf8'));
assert.equal(baselineReport.status,'passed');assert.equal(baselineReport.captures.length,38);assert.equal(baselineReport.receiptKind,'explicit-aggregation-of-rendering-and-native-segments;not-an-all-mode-CLI-success');
const baselineInputHash=createHash('sha256').update(await fs.readFile(join(baselineDir,'report.json'))).digest('hex');
const baselineFrames=new Map(baselineReport.captures.map(frame=>[frame.id,frame]));
const report={status:'running',revision:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),startedAt:new Date().toISOString(),method:'Declared native h.start rendering fixtures across 35 Tantalus spaces, except REFUGE entered with real E and walked because its native save boundary intentionally projects a visit back to crew quarters. Each frozen draw is observed through passthrough Canvas.drawImage instrumentation installed before boot. No production source, art, coordinates, collisions or draw commands are replaced. Screen bounds are conservative; they do not prove final visibility after clipping/occlusion.',baselineRevision:'dae4e5604b732023501450946195a97d1d3ee3fc',baselineEvidenceReceiptKind:baselineReport.receiptKind,baselineInputSha256:baselineInputHash,geometryChecks:[],semanticReceipts:[],passageChecks:[],passageCaptures:[],captures:[],pageErrors:[],failedResponses:[],requestFailures:[]};
const allTracked=execFileSync('git',['ls-tree','-r','HEAD','--','src','assets'],{cwd:root,encoding:'utf8',maxBuffer:20*1024*1024}).trim().split('\n').map(line=>{const [head,path]=line.split('\t');return {path,sha:head.split(' ')[2]};});
const expectedBlobs=new Map(allTracked.map(row=>[row.path,row.sha]));
const decorNames=(await fs.readdir(join(root,'assets/openai/hub/fidelity-v196')).catch(error=>{if(error.code==='ENOENT')return [];throw error;})).filter(name=>/\.(?:png|webp)$/.test(name)).map(name=>'assets/openai/hub/fidelity-v196/'+name);
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
async function sourcePins(){
  const currentSources=(await fs.readdir(join(root,'src'),{recursive:true})).filter(name=>/\.(?:js|json)$/.test(name)).map(name=>'src/'+name);
  const currentDecor=(await Promise.all(['fidelity-v194','fidelity-v195','fidelity-v196'].map(async family=>(await fs.readdir(join(root,'assets/openai/hub',family)).catch(error=>{if(error.code==='ENOENT')return [];throw error;})).filter(name=>/\.(?:png|webp)$/.test(name)).map(name=>'assets/openai/hub/'+family+'/'+name)))).flat();
  return Object.fromEntries(await Promise.all([...new Set([...currentSources,...currentDecor,...HUB_DECOR_VEHICLE_ASSETS_V195.map(a=>a.path.slice(1))]),'devtools/dev-fixtures-v188.js','scripts/qa-tantalus-interior-v196.mjs'].sort().map(async name=>[name,hash(await fs.readFile(join(root,name)))])));
}
const segment=process.env.ATF_INTERIOR196_QA_SEGMENT||'frames';assert.ok(['frames','routes','actions'].includes(segment),'Choose an independent frames, routes or actions segment. There is no combined all mode.');report.segment=segment;
const selectedIds=process.env.ATF_INTERIOR196_QA_CAPTURE_IDS?.split(',').filter(Boolean)||null;
const assets=new Map();let browser,page;
process.once('SIGINT',()=>{report.cancelRequested='SIGINT';browser?.close().catch(()=>{});});

function basicPose(deck,x,y=532,z=0){const save=createDefaultSave();save.needsPlayerCreationV84=false;save.scene='hub';save.settings.reducedMotion=true;Object.assign(save.hub,{deck,roomId:HUB_DECKS[deck].rooms[Math.min(3,Math.floor(x/1280))].id,positionX:x,positionY:y,facing:1,visited:[],depthV188:deck===3&&x<1280?{roomId:'dropship-hangar',z}:null});return save;}
function dock(save){const scope=SHIP_PORT_DEFINITION_V87,context={careReady:true,manifestReady:true,physical:{roomId:'dropship-hangar'},authorization:{granted:true,portId:scope.id,sectorId:scope.sectorId,campaignHours:6}};let result=requestShipPortDockV87(save,{transactionId:'fidelity-baseline-dock',portId:scope.id},context);assert.equal(result.ok,true);save=result.save;for(let t=1;t<=14;t++){result=stepShipPortV87(save,{dtSeconds:1,simulationTime:t},context);assert.equal(result.ok,true);save=result.save;}return save;}
function annexPose(space,x,y=532,endpoint=null){const deck=HUB_DECKS.findIndex(row=>row.id===(endpoint?.parentDeck||space.parentDeck));let save=basicPose(deck,endpoint?endpoint.parentDoorBounds.x+37:HUB_DECKS[deck].rooms.find(room=>room.id===space.parentRoomId).xStart+250);if(space.id==='frontier-civil-counter')save=dock(save);const raw=structuredClone(createHubCommercialStateV137());Object.assign(raw,{activeAnnexId:space.id,annexPositionX:x,annexPositionY:y,annexClimbing:false,returnContext:{endpointId:endpoint?.id,deckId:endpoint?.parentDeck||space.parentDeck,roomId:endpoint?.parentRoomId||space.parentRoomId,x:save.hub.positionX,facing:1}});save.hub.hubCommercialV71=createHubCommercialStateV137(raw);assert.equal(save.hub.hubCommercialV71.activeAnnexId,space.id,'Canonical annex fixture rejected '+space.id);return save;}
const variants=[];
// One representative view per real space; extra views target changed consumers.
for(let deck=0;deck<4;deck++)for(const room of HUB_DECKS[deck].rooms)
  variants.push({id:`main-${room.id}-rail`,baselineId:`main-${room.id}-rail`,spaceId:room.id,kind:'main',variant:'rail',save:basicPose(deck,room.xStart+640)});
for(const space of HUB_ANNEXES_V137){
  const x=space.station?.bounds?Math.max(100,space.station.bounds.x-84):Math.min(640,space.world.width/2);
  variants.push({id:`annex-${space.id}-station`,baselineId:`annex-${space.id}-${space.world.width>1280?'west':'whole'}`,spaceId:space.id,kind:'annex',variant:'station-consumer',save:annexPose(space,x)});
}
for(const id of ['arrival-airlock','escape-pods']){const space=HUB_ANNEXES_V137.find(a=>a.id===id);variants.push({id:`annex-${id}-west-detail`,baselineId:`annex-${id}-west`,spaceId:id,kind:'annex',variant:'supported-detail',save:annexPose(space,120)});}
variants.push({id:'hangar-cart-near',baselineId:'hangar-cart-near',spaceId:'dropship-hangar',kind:'main',variant:'near-depth',save:basicPose(3,880,532,-80)});
variants.push({id:'main-bridge-hull-fore',comparisonFrameId:'main-bridge-rail',spaceId:'bridge',kind:'main',variant:'hull-fore-end',save:basicPose(0,30)});
variants.push({id:'main-cryo-bay-hull-aft',comparisonFrameId:'main-cryo-bay-rail',spaceId:'cryo-bay',kind:'main',variant:'hull-aft-end',save:basicPose(0,5020)});
{const space=HUB_ANNEXES_V137.find(a=>a.id==='escape-pods');variants.push({id:'annex-escape-pods-bank',comparisonFrameId:'annex-escape-pods-station',spaceId:space.id,kind:'annex',variant:'survival-bank-review',save:annexPose(space,640)});}
const selectedVariants=segment!=='frames'?[]:selectedIds?variants.filter(v=>selectedIds.includes(v.id)):variants;
if(selectedIds)assert.equal(selectedVariants.length,selectedIds.length,'Unknown capture id');
function observe(){
  const h=globalThis.__ATF_HUB__,full=h.getSnapshot(),annex=h.currentAnnexV71?.(),room=annex||h.currentRoom();
  const keys=['hubPropPlacementV139','hubAnnexNativePlacementV139','playerSupportV139','roomPresentationV119','tantalusHullV193','tantalusVolumeV193','tantalusDecorV194','tantalusInteriorV195','tantalusLevelDesignV196','ventActiveV62','ventTransitV62','promptV71','running'];
  const snapshot=Object.fromEntries(keys.filter(k=>k in full).map(k=>[k,full[k]]));
  snapshot.hubRoomLifeV136={current:full.hubRoomLifeV136?.current,vehicles:full.hubRoomLifeV136?.vehicles};
  return {geometry:{obstacles:h.obstacles,platforms:h.v51Platforms,ladders:h.v51Ladders,vents:h.v51Vents,occluders:h.v51Occluders,floorY:h.floorY,
    annex:annex?{id:annex.id,world:annex.world,platforms:annex.platforms,ladders:annex.ladders}:null,
    annexColliders:annex?.colliders,annexPlacement:annex?.propPlacementV139,annexDoors:annex?.doors,annexProps:annex?.props,annexStation:annex?.station},
    spaceId:room.id,deck:h.state.deck,cameraX:full.cameraX,annexCameraX:h.annexCameraV71?.x,animationTime:h.animationTime,
    player:{x:h.player.x,y:h.player.y,w:h.player.w,h:h.player.h,z:h.player.depthZ||0,grounded:h.player.grounded,climbing:h.player.climbing,vy:h.player.vy},snapshot};
}
// Passthrough wrappers annotate the real frame; no production return value,
// coordinate, call order or rendering command is replaced.
function installRuntimeObserver(){
 const h=globalThis.__ATF_HUB__,o=globalThis.__ATF_FIDELITY_OBSERVER__;if(h.__interiorQaObserved)return;
 Object.defineProperty(h,'__interiorQaObserved',{value:true});o.phases=[];o.events=[];o.actions=[];
 const action=h.onAction;h.onAction=function(event){o.actions.push({id:event?.id,roomId:event?.roomId,action:event?.action,vehicleId:event?.vehicleId,deck:event?.deck});if(o.actions.length>200)o.actions.shift();return Reflect.apply(action,this,[event]);};
 for(const name of ['drawHubRoomDressingV136','prepareTantalusDoorBaysV195','drawTantalusWallDoorMountsV193','paintHubDecorFurnishingV194','paintHubDecorEquipmentV194','paintHubDecorRearEquipmentV195']){
  const original=h[name];if(typeof original!=='function')continue;
  h[name]=function(...args){const entry=args[1],roomId=name==='drawHubRoomDressingV136'||name.includes('DoorBays')||name.includes('WallDoorMounts')?entry?.id:args[2]?.roomId||entry?.roomId||o.phases.at(-1)?.roomId||null;
    const phase={name,roomId};o.phases.push(phase);if(o.armed)o.events.push({type:'begin',...phase,index:o.calls.length,alreadyPainted:name.includes('WallDoorMounts')?this.tantalusDoorBaysPaintedV195?.has(roomId):undefined});
    try{return Reflect.apply(original,this,args);}finally{if(o.armed)o.events.push({type:'end',...phase,index:o.calls.length});o.phases.pop();}
  };
 }
}
async function recordAsset(path,captureId){if(!path?.startsWith('/assets/')||path.includes('..'))return;const file=decodeURIComponent(path).replace(/^\//,'');let row=assets.get(file);if(!row){const bytes=await fs.readFile(join(root,file));const gitBlob=createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');row={path:'/'+file,bytes:bytes.length,sha256:hash(bytes),gitBlob,expectedHeadBlob:expectedBlobs.get(file)||null,headExact:gitBlob===expectedBlobs.get(file),captures:[]};assets.set(file,row);}if(!row.captures.includes(captureId))row.captures.push(captureId);}
async function capture(v){await fs.writeFile(join(output,'fixtures',v.id+'.json'),JSON.stringify(v.save,null,2));await page.evaluate(save=>{const h=globalThis.__ATF_HUB__;h.stop(false);h.setReducedMotion(true);h.start(save.hub,{routineContextV62:{save},asphodeleSaveViewV188:null});},v.save);if(v.spaceId==='personal-refuge'){
 await page.waitForFunction(()=>globalThis.__ATF_HUB__?.running);await page.locator('#hub-canvas').focus();
 const deadline=Date.now()+30000;for(;;){await page.keyboard.press('KeyE');try{await page.waitForFunction(()=>Boolean(globalThis.__ATF_HUB__.annexTransitionV71||globalThis.__ATF_HUB__.currentAnnexV71?.()?.id==='personal-refuge'),null,{timeout:1500});break;}catch(error){if(Date.now()>deadline)throw error;}}
 await page.waitForFunction(()=>{const h=globalThis.__ATF_HUB__;return h.currentAnnexV71?.()?.id==='personal-refuge'&&!h.annexTransitionV71&&!h.hubDoorClosingV142;});
 await page.locator('#hub-canvas').focus();const target=v.save.hub.hubCommercialV71.annexPositionX,before=await page.evaluate(()=>globalThis.__ATF_HUB__.player.x);
 if(Math.abs(target-before)>40){const right=target>before,key=right?'KeyD':'KeyA';await page.keyboard.down('ShiftLeft');await page.keyboard.down(key);try{await page.waitForFunction(({target,right})=>{const p=globalThis.__ATF_HUB__.player;return right?p.x>=target-25:p.x<=target+25;},{target,right},{timeout:20000});}finally{await page.keyboard.up(key);await page.keyboard.up('ShiftLeft');}await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.vx===0);}
}else await page.waitForFunction(id=>{const h=globalThis.__ATF_HUB__;return h.running&&(h.currentAnnexV71?.()?.id||h.currentRoom().id)===id;},v.spaceId);await page.waitForLoadState('networkidle');const data=await page.evaluate(()=>{const h=globalThis.__ATF_HUB__,o=globalThis.__ATF_FIDELITY_OBSERVER__;h.stop(false);o.calls=[];o.events=[];o.vectorCalls=[];o.armed=true;try{h.draw();}finally{o.armed=false;}return {state:observe(),drawImages:o.calls,events:o.events,vectorCalls:o.vectorCalls,loadedImages:[...o.images.values()]};});assert.equal(data.state.spaceId,v.spaceId);try{await verifyFrame(v,data);}catch(error){report.failureContext={frameId:v.id,state:data.state,image:'failure-context.png',trace:'failure-context.json'};await fs.writeFile(join(output,'failure-context.json'),JSON.stringify(data,null,2));await page.locator('#hub-canvas').screenshot({path:join(output,'failure-context.png')});throw error;}const name=v.id+'.png';await page.locator('#hub-canvas').screenshot({path:join(output,'captures',name)});const frame={id:v.id,spaceId:v.spaceId,kind:v.kind,variant:v.variant,supportId:v.supportId||null,image:'captures/'+name,fixture:'fixtures/'+v.id+'.json',state:{spaceId:data.state.spaceId,deck:data.state.deck,player:data.state.player,cameraX:data.state.cameraX,annexCameraX:data.state.annexCameraX},snapshotFile:'snapshots/'+v.id+'.json',drawImages:'draw-images/'+v.id+'.json',imageCount:data.drawImages.length,onViewportCount:data.drawImages.filter(row=>row.intersectsViewport).length,unresolvedSourceCount:data.drawImages.filter(row=>!row.source.paths.length).length,loadedImageCount:data.loadedImages.length};await fs.writeFile(join(output,frame.snapshotFile),JSON.stringify(data.state,null,2));await fs.writeFile(join(output,frame.drawImages),JSON.stringify({captureId:v.id,method:report.method,drawImages:data.drawImages,vectorCalls:data.vectorCalls,loadedImages:data.loadedImages},null,2));for(const path of new Set(data.drawImages.flatMap(row=>row.source.paths)))await recordAsset(path,v.id);report.captures.push(frame);await fs.writeFile(join(output,'progress.json'),JSON.stringify({status:'running',revision:report.revision,completed:report.captures.length,total:variants.length,last:v.id},null,2));console.log(JSON.stringify({capture:v.id,space:v.spaceId,drawImages:frame.imageCount,unresolved:frame.unresolvedSourceCount}));}
async function main(){await fs.mkdir(output,{recursive:true});for(const dir of['captures','draw-images','fixtures','snapshots','receipts'])await fs.mkdir(join(output,dir),{recursive:true});await prepareBaselineGeometry();const currentPins=await sourcePins();if(report.sourcePinsBefore)assert.deepEqual(currentPins,report.sourcePinsBefore);else report.sourcePinsBefore=currentPins;await fs.writeFile(join(output,'source-pins.json'),JSON.stringify({before:report.sourcePinsBefore},null,2));await fs.writeFile(join(output,'variants.json'),JSON.stringify(variants.map(({save,...row})=>row),null,2));browser=await chromium.launch({headless:true,executablePath:process.env.ATF_CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});const context=await browser.newContext({viewport:{width:1600,height:1000},serviceWorkers:'block'});await context.addInitScript(()=>{
const origins=new WeakMap(),ids=new WeakMap();let serial=0;const tracker={armed:false,calls:[],images:new Map()};globalThis.__ATF_FIDELITY_OBSERVER__=tracker;const id=o=>{if(!ids.has(o))ids.set(o,++serial);return ids.get(o);};const path=value=>{try{return new URL(value,location.href).pathname;}catch{return null;}};const srcDescriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...srcDescriptor,set(value){if(!ids.has(this)){id(this);this.addEventListener('load',()=>tracker.images.set(id(this),{id:id(this),path:path(this.currentSrc||this.src),width:this.naturalWidth,height:this.naturalHeight,complete:this.complete,status:'loaded'}));this.addEventListener('error',()=>tracker.images.set(id(this),{id:id(this),path:path(this.currentSrc||this.src),width:this.naturalWidth,height:this.naturalHeight,complete:this.complete,status:'error'}));}return srcDescriptor.set.call(this,value);}});const original=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(source,...args){const result=Reflect.apply(original,this,[source,...args]);let paths=[];const direct=source?.currentSrc||source?.src;if(typeof direct==='string'&&direct)paths=[path(direct)].filter(Boolean);else paths=[...(origins.get(source)||[])];const ownOrigins=origins.get(this.canvas)||new Set();paths.forEach(p=>ownOrigins.add(p));origins.set(this.canvas,ownOrigins);if(!tracker.armed||this.canvas.id!=='hub-canvas')return result;const width=source?.naturalWidth||source?.videoWidth||source?.width||0,height=source?.naturalHeight||source?.videoHeight||source?.height||0;const src=args.length===8?{x:args[0],y:args[1],w:args[2],h:args[3]}:{x:0,y:0,w:width,h:height};const dst=args.length===8?{x:args[4],y:args[5],w:args[6],h:args[7]}:args.length===4?{x:args[0],y:args[1],w:args[2],h:args[3]}:{x:args[0],y:args[1],w:width,h:height};const m=this.getTransform(),project=(x,y)=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f});const quad=[project(dst.x,dst.y),project(dst.x+dst.w,dst.y),project(dst.x+dst.w,dst.y+dst.h),project(dst.x,dst.y+dst.h)],xs=quad.map(p=>p.x),ys=quad.map(p=>p.y);const screen={x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};tracker.calls.push({index:tracker.calls.length,source:{type:source?.constructor?.name||typeof source,id:id(source),paths,width,height,derived:!direct},arguments:args,sourceRect:src,targetRect:dst,transform:[m.a,m.b,m.c,m.d,m.e,m.f],screenQuad:quad,screenBounds:screen,intersectsViewport:screen.x+screen.w>0&&screen.y+screen.h>0&&screen.x<this.canvas.width&&screen.y<this.canvas.height,globalAlpha:this.globalAlpha,composite:this.globalCompositeOperation,filter:this.filter,phases:[...(tracker.phases||[])],stack:new Error().stack.split('\n').slice(2,8)});return result;};
for(const method of ['arc','ellipse']){const originalVector=CanvasRenderingContext2D.prototype[method];CanvasRenderingContext2D.prototype[method]=function(...args){const result=Reflect.apply(originalVector,this,args);if(tracker.armed&&this.canvas.id==='hub-canvas'){tracker.vectorCalls||=[];const m=this.getTransform();tracker.vectorCalls.push({type:method,arguments:args,drawImageIndex:tracker.calls.length,transform:[m.a,m.b,m.c,m.d,m.e,m.f],stack:new Error().stack.split('\n').slice(2,8)});}return result;};}
});page=await context.newPage();await page.exposeFunction('noop',()=>{});await page.addInitScript({content:'globalThis.observe = '+observe.toString()+'; globalThis.installRuntimeObserver = '+installRuntimeObserver.toString()});page.setDefaultTimeout(20000);page.on('pageerror',error=>report.pageErrors.push(error.message));page.on('response',response=>{if(response.status()>=400)report.failedResponses.push({url:response.url(),status:response.status()});});page.on('requestfailed',request=>report.requestFailures.push({url:request.url(),error:request.failure()?.errorText}));await page.goto(base,{waitUntil:'domcontentloaded'});await page.locator('#title-start').click();await page.locator('#title-options').click();await page.locator('[data-view="settings"]').click();const initial=basicPose(0,640);await page.locator('#save-import').setInputFiles({name:'fidelity-baseline.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(initial))});await page.getByText('Sauvegarde importée et migrée.',{exact:true}).last().waitFor();await page.locator('[data-view="hub"]').click();await page.waitForFunction(()=>globalThis.__ATF_HUB__?.running);await page.evaluate(()=>installRuntimeObserver());for(const v of selectedVariants){if(!report.captures.some(frame=>frame.id===v.id))await capture(v);}if(segment==='routes')await nativePassages();if(segment==='actions'){await nativeVehicleInspections();await nativeCryoChecks();}await buildGallery();report.sourcePinsAfter=await sourcePins();await fs.writeFile(join(output,'source-pins.json'),JSON.stringify({before:report.sourcePinsBefore,after:report.sourcePinsAfter},null,2));report.revisionAfter=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();assert.deepEqual(report.sourcePinsAfter,report.sourcePinsBefore,'Source files changed during baseline.');report.revisionChangedWithIdenticalSourcePins=report.revisionAfter!==report.revision;assert.equal(hash(await fs.readFile(join(baselineDir,'report.json'))),baselineInputHash,'Baseline evidence input changed during QA');assert.equal(new Set(report.captures.map(c=>c.spaceId)).size,new Set(selectedVariants.map(v=>v.spaceId)).size);assert.deepEqual(report.pageErrors,[]);assert.deepEqual(report.failedResponses.filter(row=>row.url.includes('/assets/')),[]);for(const row of assets.values())assert.equal(hash(await fs.readFile(join(root,row.path.slice(1)))),row.sha256,'Consumed raster changed during run: '+row.path);if(new Set(selectedVariants.map(v=>v.spaceId)).size===35){assert.ok(decorNames.length>0,'V196 production rasters are not installed yet.');for(const name of decorNames)assert.ok(assets.has(name),'New decor PNG has no actual drawImage consumer: '+name);}assert.equal(report.captures.length,selectedVariants.length);assert.equal(report.semanticReceipts.length,selectedVariants.length);assert.deepEqual(report.requestFailures,[]);await fs.writeFile(join(output,'semantic-receipts.json'),JSON.stringify(report.semanticReceipts,null,2));await fs.writeFile(join(output,'geometry-comparison.json'),JSON.stringify({baselineRevision:baselineGeometry.revision,method:'Native geometry archived at shipped V195 HEADdae4e560 compared with live traversal/world. V195 station caps and vehicle supports are independently projected from source landmarks and actual raster targets; their archived geometry and old capsule models remain strict. V196 booth reach is checked through native inputs in the routes segment. The closed V195 rendering snapshots are compared directly; their historical CLI outcomes remain explicitly separate. No trust in geometryPreserved metadata.',checks:report.geometryChecks},null,2));assert.ok(report.captures.length+report.passageChecks.length>0,'An empty QA run is not verification');report.status='passed';}

// Rendering fixtures stay separate from the representative passages below.
let baselineGeometry;
async function prepareBaselineGeometry(){
  const temporary=await fs.mkdtemp(join(tmpdir(),'atf-decor-baseline-'));
  try{
    const archive=execFileSync('git',['archive','dae4e5604b732023501450946195a97d1d3ee3fc','src'],{cwd:root,maxBuffer:40*1024*1024});
    execFileSync('tar',['-x','-C',temporary],{input:archive});
    await fs.writeFile(join(temporary,'package.json'),'{"type":"module"}');
    const original=await import(pathToFileURL(join(temporary,'src/hub-v51-runtime.js')).href);
    const registry=await import(pathToFileURL(join(temporary,'src/hub-annex-registry-v137.js')).href);
    const art55=await import(pathToFileURL(join(temporary,'src/hub-art-runtime-v55.js')).href);
    const art58=await import(pathToFileURL(join(temporary,'src/hub-art-runtime-v58.js')).href);
    const props=await import(pathToFileURL(join(temporary,'src/hub-prop-placements-v136.js')).href);
    const annexRuntime=await import(pathToFileURL(join(temporary,'src/hub-annex-runtime-geometry-v139.js')).href);
    const game=await import(pathToFileURL(join(temporary,'src/hub-game.js')).href);
    baselineGeometry=JSON.parse(JSON.stringify({revision:'dae4e5604b732023501450946195a97d1d3ee3fc',floorY:game.HUB_WORLD.floorY,propSockets:props.HUB_NATIVE_PROP_SOCKETS_V139,rooms:game.HUB_DECKS.flatMap(d=>d.rooms.map(({id,xStart,xEnd})=>({id,xStart,xEnd}))),obstacles:game.HUB_DECKS.map((_,deck)=>game.buildHubObstacleGeometryV87(deck)),vehicles:[art55.DROPSHIP_HANGAR_ART_V55.dropship,art58.VEHICLE_BAY_ART_V58.vehicle].map(actor=>{const room=game.HUB_DECKS.flatMap(d=>d.rooms).find(r=>r.id===(actor.id.startsWith('dropship')?'dropship-hangar':'vehicle-bay'));return {...props.getHubVehiclePlacementV136(room,actor),action:actor.action,vehicleId:actor.vehicleId,roomId:room.id};}),
      decks:game.HUB_DECKS.map((_,deck)=>original.buildHubTraversalGeometryV87(deck)),
      annexes:registry.HUB_ANNEXES_V137.map(a=>annexRuntime.getHubAnnexRuntimeGeometryV139(a)).map(a=>({id:a.id,world:a.world,platforms:a.platforms,ladders:a.ladders,doors:a.doors,colliders:a.colliders,props:a.props,station:a.station,placement:a.propPlacementV139}))}));
    await fs.writeFile(join(output,'baseline-native-geometry.json'),JSON.stringify(baselineGeometry,null,2));
  }finally{await fs.rm(temporary,{recursive:true,force:true});}
}
const clean=value=>JSON.parse(JSON.stringify(value));
function nativePropGeometry(snapshot){
  return (snapshot.hubPropPlacementV139?.rendered||[]).map(e=>({roomId:e.roomId,colliders:e.colliders,
    interactionBounds:e.interactionBounds,footprint:e.footprint,attachmentSockets:e.attachmentSockets,
    supportPlanes:e.supportPlanes}));
}
function assertReviewedNumbers(actual,expected,label){
  if(typeof expected==='number'){assert.ok(typeof actual==='number'&&Math.abs(actual-expected)<1e-8,`${label}: ${actual} != ${expected}`);return;}
  if(Array.isArray(expected)){assert.ok(Array.isArray(actual));assert.equal(actual.length,expected.length,label);expected.forEach((value,i)=>assertReviewedNumbers(actual[i],value,`${label}/${i}`));return;}
  if(expected&&typeof expected==='object'){assert.deepEqual(Object.keys(actual).sort(),Object.keys(expected).sort(),label);for(const [key,value]of Object.entries(expected))assertReviewedNumbers(actual[key],value,`${label}/${key}`);return;}
  assert.equal(actual,expected,label);
}
function openingGeometry(snapshot){
  const v=snapshot.tantalusVolumeV193;
  return {spaceId:v.spaceId,plane:v.plane,z:v.z,deckIndex:v.deckIndex,primaryDeckIndex:v.primaryDeckIndex,
    deckIndices:v.deckIndices,section:v.section,
    mounts:(v.doorMounts||[]).map(m=>({roomId:m.roomId,target:m.target,standingY:m.standingY})),
    cues:(v.doorCues||[]).map(c=>({endpointId:c.endpointId,bounds:c.bounds,sourceSpaceId:c.sourceSpaceId,targetSpaceId:c.targetSpaceId}))};
}
function expectedVehicle(actorId){
 const definition=HUB_DECOR_VEHICLES_V195[actorId],old=baselineGeometry.vehicles.find(v=>v.actorId===actorId),scale=old.renderBounds.w/definition.source.w;
 const renderBounds={x:old.renderBounds.x,y:624-definition.footSourceY*scale,w:old.renderBounds.w,h:definition.source.h*scale};
 const segments=definition.supports.map(part=>({x:renderBounds.x+part.source.x*scale,y:renderBounds.y+part.source.y*scale,w:part.source.w*scale,h:part.source.h*scale,id:part.id,roomId:definition.roomId,role:part.role,actorId,collisionOnly:true,physicalPlane:'rear',collisionMode:'one-way-top'}));
 return {definition,old,scale,renderBounds,segments,asset:HUB_DECOR_VEHICLE_ASSETS_V195.find(a=>a.id===definition.assetId).path};
}
function expectedSensor(){
 const cell=getHubDecorStationCellV195('sensor-array'),scale=40/(cell.footSourceY-cell.collisionTopSource.y),room=baselineGeometry.rooms.find(r=>r.id==='sensor-array'),center=room.xStart+baselineGeometry.propSockets['sensor-array'];
 const render={x:center-cell.source.w*scale/2,y:624-cell.footSourceY*scale,w:cell.source.w*scale,h:cell.source.h*scale};
 return {render,collider:{x:render.x+cell.collisionTopSource.x*scale,y:584,w:cell.collisionTopSource.w*scale,h:40}};
}
async function verifyFrame(v,data){
 const previous=baselineFrames.get(v.comparisonFrameId||v.id);assert.ok(previous,'Unknown V195 baseline fixture '+v.id);const previousState=JSON.parse(await fs.readFile(join(baselineDir,previous.snapshotFile),'utf8'));const previousSnapshot=previousState.snapshot;
 const expected=baselineGeometry.decks[data.state.deck],actual=data.state.geometry,admissions=[];
 for(const name of ['platforms','ladders','occluders'])assert.deepEqual(actual[name],expected[name],`${v.id}: live native ${name} geometry changed`);
 const vents=clean(expected.vents);
 assert.deepEqual(actual.vents,vents,`${v.id}: unreviewed hatch geometry changed`);
 assert.equal(actual.floorY,baselineGeometry.floorY);assertReviewedNumbers(actual.obstacles,baselineGeometry.obstacles[data.state.deck],v.id+'/strict-V195-live-obstacles');
 const retained=clean(baselineGeometry.obstacles[data.state.deck].filter(row=>!Object.hasOwn(HUB_DECOR_VEHICLES_V195,row.actorId||''))).map(row=>row.roomId==='sensor-array'&&row.role==='interaction-prop'?{...row,...expectedSensor().collider}:row);
 assertReviewedNumbers(actual.obstacles.filter(row=>!Object.hasOwn(HUB_DECOR_VEHICLES_V195,row.actorId||'')),retained,v.id+'/retained-live-obstacles');
 for(const actorId of Object.keys(HUB_DECOR_VEHICLES_V195)){
  const projected=expectedVehicle(actorId),live=actual.obstacles.filter(row=>row.actorId===actorId);
  if(baselineGeometry.obstacles[data.state.deck].some(row=>row.actorId===actorId)){
   assertReviewedNumbers(live,projected.segments,v.id+'/measured-vehicle-supports/'+actorId);
   admissions.push({kind:'reviewed-source-vehicle-supports',actorId,before:baselineGeometry.obstacles[data.state.deck].filter(row=>row.actorId===actorId),after:live,retained:'parkingX, width, foot624, action, E envelope, depth footprint'});
  }else assert.equal(live.length,0);
 }
 if(v.kind==='annex'){
  const old=baselineGeometry.annexes.find(a=>a.id===v.spaceId);assert.deepEqual(actual.annex,{id:old.id,world:old.world,platforms:old.platforms,ladders:old.ladders});assert.deepEqual(actual.annexDoors,old.doors);
  const station=getHubDecorStationCellV195(v.spaceId),placement=actual.annexPlacement;assertReviewedNumbers(actual.annexColliders,old.colliders,v.id+'/strict-V195-annex-colliders');
  if(old.placement)for(const field of ['physicalBounds','colliders','renderBounds','source','asset','cellId','interactionBounds'])assertReviewedNumbers(placement[field],old.placement[field],v.id+'/strict-V195-annex-model/'+field);
  assert.deepEqual((actual.annexColliders||[]).map(c=>c.id).sort(),(old.colliders||[]).map(c=>c.id).sort(),v.id+'/collider-identities');
  if(station){
   const socket=old.placement.sourceBounds,scale=Math.min(socket.w/station.source.w,socket.h/station.source.h);
   const measured={x:socket.x+(socket.w-station.source.w*scale)/2,y:624-station.footSourceY*scale,w:station.source.w*scale,h:station.source.h*scale};
   assertReviewedNumbers(placement.renderBounds,measured,v.id+'/native-socket-source-fit');assert.ok(Math.abs(placement.scale-scale)<1e-8);
   assert.deepEqual(actual.annexStation,{...old.station,bounds:{...old.station.bounds,...measured}},v.id+'/station-descriptor');
  }else assert.deepEqual(actual.annexStation,old.station);
  assert.deepEqual(actual.annexProps,(old.props||[]).map(prop=>station&&prop.id===v.spaceId+'-prop-console'?{...prop,...placement.renderBounds}:prop),v.id+'/annex-props');
  for(const collider of actual.annexColliders||[]){const before=old.colliders.find(c=>c.id===collider.id);assert.ok(before);if(station&&collider.id===v.spaceId+'-collider-station'){
    const scale=placement.renderBounds.w/station.source.w,top=station.collisionTopSource;
    assertReviewedNumbers(collider,{...before,x:placement.renderBounds.x+top.x*scale,y:placement.renderBounds.y+top.y*scale,w:top.w*scale,h:624-(placement.renderBounds.y+top.y*scale)},v.id+'/measured-station-cap');
   }else assert.deepEqual(collider,before);}
  assert.equal(actual.annexColliders?.length,old.colliders?.length);
  if(station){
    assert.equal(placement.cellId,station.id);assert.equal(placement.asset,station.asset);assert.deepEqual(placement.interactionBounds,old.placement.interactionBounds);
    const call=data.drawImages.find(d=>d.source.paths.includes(station.asset)&&JSON.stringify(d.sourceRect)===JSON.stringify(station.source));assert.ok(call,`${v.id}: no actual new station raster`);
    assertReviewedNumbers(call.targetRect,placement.renderBounds,v.id+'/station-render');
    assert.ok(Math.abs(call.targetRect.y+station.footSourceY*call.targetRect.h/station.source.h-624)<1e-8);
    admissions.push({kind:'reviewed-source-station',roomId:v.spaceId,before:old.placement.physicalBounds,after:placement.physicalBounds,retainedInteractionBounds:placement.interactionBounds});
  }
 }else assert.equal(actual.annex,null);
 const a=clean(nativePropGeometry(data.state.snapshot)),p=clean(nativePropGeometry(previousSnapshot));assertReviewedNumbers(a,p,v.id+'/V195-native-prop-supports-and-access');
 assert.deepEqual(clean(openingGeometry(data.state.snapshot)),clean(openingGeometry(previousSnapshot)),`${v.id}: native opening geometry changed`);
 const decor=data.state.snapshot.tantalusDecorV194,interior=data.state.snapshot.tantalusInteriorV195;
 assert.equal(decor?.active,true);assert.equal(interior?.active,true);assert.equal(interior.exact,false);assert.ok(decor.receipts?.length);
 const level=data.state.snapshot.tantalusLevelDesignV196;assert.equal(level?.active,true,v.id+': V196 guard inactive');
 const receipts=level.receipts||[],floor=receipts.find(r=>r.key==='rear-floor:'+v.spaceId),cell=getHubDecorServiceFloorCellV196(v.spaceId);
 assert.ok(floor&&cell,v.id+': native rear floor material callback missing');assert.equal(floor.asset,cell.asset);assert.equal(floor.bounds.y,566);assert.equal(floor.bounds.h,58);assert.equal(floor.railY,624);
 assert.equal(floor.projectionDxPerY,v.spaceId==='maintenance-spine'?19/12:0);
 const floorCalls=data.drawImages.filter(d=>d.source.paths.includes(cell.asset)&&d.stack.some(line=>line.includes('paintHubDecorServiceFloorV196')));assert.ok(floorCalls.length>0,v.id+': rear-floor PNG was not actually consumed');
 for(const call of floorCalls)assert.ok(Math.abs(call.targetRect.w/call.sourceRect.w-call.targetRect.h/call.sourceRect.h)<1e-8,v.id+': floor source stretched');
 const actorCalls=data.drawImages.filter(d=>d.source.paths.some(path=>/normalized\/(?:npcs|player)\//.test(path)));
 if(actorCalls.length)assert.ok(Math.max(...floorCalls.map(d=>d.index))<Math.min(...actorCalls.map(d=>d.index)),v.id+': rear floor painted after actors');
 const ceiling=receipts.find(r=>r.key==='ceiling:'+v.spaceId);assert.ok(ceiling,v.id+': structural ceiling callback missing');assert.equal(ceiling.bounds.h,42);
 const instrumentRoles=HUB_DECOR_INSTRUMENTS_V196.roles[v.spaceId]||{};
 for(const [role,kind]of Object.entries(instrumentRoles)){
  const receipt=receipts.find(r=>r.key===`instrument:${v.spaceId}:${role}:${kind}`),cell=HUB_DECOR_INSTRUMENTS_V196.cells[kind];assert.ok(receipt,v.id+': admitted instrument callback missing '+role);
  const previousItem=previousSnapshot.hubRoomLifeV136.current.items.find(i=>i.role===role&&i.kind===kind);assert.ok(previousItem,v.id+': original instrument socket missing');const b=previousItem.bounds,scale=Math.min(1,b.w/cell.source.w,b.h/cell.source.h);
  const expected={x:b.x+(b.w-cell.source.w*scale)/2,y:b.y+(b.h-cell.source.h*scale)/2,w:cell.source.w*scale,h:cell.source.h*scale};assertReviewedNumbers(receipt.bounds,expected,v.id+'/instrument-native-fit/'+role);assert.deepEqual(receipt.nativeBounds,b);assert.equal(receipt.nativeFacesPainted,cell.dials.length);assert.equal(receipt.exact,false);assert.equal(receipt.canonExact,false);
  const call=data.drawImages.find(d=>d.source.paths.includes(receipt.asset)&&JSON.stringify(d.sourceRect)===JSON.stringify(cell.source)&&Math.abs(d.targetRect.x-expected.x)<1e-8&&Math.abs(d.targetRect.y-expected.y)<1e-8);assert.ok(call,v.id+': actual instrument PNG cell missing '+role);assertReviewedNumbers(call.targetRect,expected,v.id+'/instrument-actual-target/'+role);
  for(const dial of cell.dials){const cx=expected.x+dial.cx*scale,cy=expected.y+dial.cy*scale,r=dial.r*scale;assert.ok(data.vectorCalls.some(c=>c.type==='ellipse'&&c.drawImageIndex>call.index&&c.stack.some(s=>s.includes('drawHubDressingClockFaceV196'))&&Math.abs(c.arguments[0]-cx)<1e-8&&Math.abs(c.arguments[1]-cy)<1e-8&&Math.abs(c.arguments[2]-r)<1e-8&&Math.abs(c.arguments[3]-r)<1e-8),v.id+': original native face glyph was not actually called '+role);}
 }
 if(v.spaceId==='escape-pods'){
  const evacuation=receipts.find(r=>r.key==='evacuation:escape-pods');assert.ok(evacuation,v.id+': evacuation-bay callback missing');assert.equal(evacuation.modules.length,2);assert.equal(evacuation.painted.length,2);assert.deepEqual(evacuation.pending,[]);assert.deepEqual(evacuation.omitted,[]);assert.deepEqual(evacuation.collisionSegments,[]);assert.deepEqual(evacuation.interactions,[]);assert.deepEqual(evacuation.graphEdges,[]);assert.equal(evacuation.savedState,null);
  const actorCalls=data.drawImages.filter(d=>d.source.paths.some(path=>/normalized\/(?:npcs|player)\//.test(path)));
  for(const [cellId,x,width,foot]of[['open',904,150,624],['closed',288,148,586]]){
   const cell=HUB_EVACUATION_BAY_V196.cells[cellId],scale=width/cell.source.w,target={x,y:foot-cell.footSourceY*scale,w:width,h:cell.source.h*scale},module=evacuation.modules.find(m=>m.cell===cellId);assert.ok(module);assertReviewedNumbers(module.target,target,v.id+'/reviewed-survival-berth/'+cellId);assert.equal(module.collidable,false);assert.equal(module.interactive,false);assert.equal(module.canonExact,false);assert.equal(module.footY,foot);assert.ok(module.capacity.w>=110&&module.capacity.h>=30);
   const call=data.drawImages.find(d=>d.source.paths.includes(module.asset)&&JSON.stringify(d.sourceRect)===JSON.stringify(cell.source));assert.ok(call,v.id+': survival-berth PNG body missing '+cellId);assertReviewedNumbers(call.targetRect,target,v.id+'/berth-actual-target/'+cellId);if(actorCalls.length)assert.ok(call.index<Math.min(...actorCalls.map(d=>d.index)),v.id+': survival berth must paint before actors');
   if(v.variant==='survival-bank-review')assert.ok(call.intersectsViewport&&call.globalAlpha>0,v.id+': both original survival-craft bodies must be in the review view');
   if(cellId==='closed'){const bottom=module.console.beam.target.y+module.console.beam.target.h,crates=previousSnapshot.hubRoomLifeV136.current.items.filter(i=>i.kind==='case'&&i.bounds.x<target.x+target.w&&i.bounds.x+i.bounds.w>target.x&&i.bounds.y>foot);assert.ok(crates.length);assert.ok(Math.min(...crates.map(i=>i.bounds.y))-bottom>=4-1e-8,v.id+': wall cradle console crowds retained floor crate');}
  }
 }
 if(v.kind==='main'){
  const hull=receipts.find(r=>r.key==='hull');assert.ok(hull?.drawn>0,v.id+': actual hull texture missing');
  const hullCalls=data.drawImages.filter(d=>d.stack.some(line=>line.includes('paintTantalusStructureV196')));assert.ok(hullCalls.length>0);
  for(const call of hullCalls){const [a,b,c,d]=call.transform;assert.ok(Math.abs(a*c+b*d)<1e-7&&Math.abs(Math.hypot(a,b)-Math.hypot(c,d))<1e-7,v.id+': hull edge-local material sheared');}
  for(const occlusion of expected.occluders.filter(o=>o.roomId===v.spaceId&&o.art==='ceilingCables')){
   const tray=receipts.find(r=>r.key==='ceiling-tray:'+occlusion.id);assert.ok(tray,v.id+': complete ceiling tray callback missing');
   assertReviewedNumbers(tray.bounds,{x:occlusion.x,y:132,w:occlusion.w,h:38},v.id+'/tray-native-envelope');assert.equal(tray.phase,'front');
   assert.ok(data.drawImages.some(d=>d.source.paths.includes(tray.asset)&&d.stack.some(line=>line.includes('paintTantalusCeilingTrayV196'))),v.id+': tray source was not actually drawn');
   const plaque=v.spaceId==='dropship-hangar'?{x:510,y:132,w:260,h:40}:null;
   if(plaque)for(const region of tray.regions)assert.ok(!(region.x<plaque.x+plaque.w&&region.x+region.w>plaque.x&&region.y<plaque.y+plaque.h&&region.y+region.h>plaque.y),v.id+': tray covers native room sign');
  }
 }
 const newDraws=data.drawImages.filter(d=>d.source.paths.some(p=>/\/fidelity-v19[456]\//.test(p)));assert.ok(newDraws.length>0);
 assert.equal(data.drawImages.filter(d=>!d.source.paths.length).length,0);
 const loaded=data.loadedImages.filter(i=>decorNames.some(name=>i.path==='/'+name));assert.ok(loaded.length>0,v.id+': no V196 raster decoded');assert.ok(loaded.every(i=>i.status==='loaded'&&i.width>0&&i.height>0));
 if(v.spaceId==='cryo-bay'){
  const pods=decor.receipts.filter(r=>/^cryo:[124]$/.test(r.key));assert.equal(pods.length,3);
  for(const pod of pods){assert.equal(pod.footY,pod.key==='cryo:4'?376:624);assert.equal(pod.collidable,false);assert.equal(pod.interactive,false);}
  const calls=data.drawImages.filter(d=>d.source.paths.some(p=>p.endsWith('/furnishings-cryo.png'))),actors=data.drawImages.filter(d=>d.source.paths.some(p=>/normalized\/(?:npcs|player)\//.test(p)));
  assert.ok(calls.length>=3&&actors.length>0);assert.ok(Math.max(...calls.map(d=>d.index))<Math.min(...actors.map(d=>d.index)));
  assert.ok(pods.find(p=>p.key==='cryo:4').bounds.x>=4518);
 }
 for(const cell of Object.values(HUB_DECOR_SMALL_FURNITURE_V195.cells).filter(c=>c.roomId===v.spaceId)){
  const receipt=decor.receipts.find(r=>r.cellId===cell.id);assert.ok(receipt,v.id+': small native furnishing not substituted '+cell.id);
  assert.equal(receipt.footY,624);assert.ok(Math.abs(receipt.surface.y-602)<1e-8);assert.ok(Math.abs(receipt.surface.w-(cell.width-6))<1e-8);assert.equal(receipt.collidable,false);assert.equal(receipt.exact,false);
  const call=data.drawImages.find(d=>d.source.paths.includes(HUB_DECOR_SMALL_FURNITURE_ASSETS_V195[0].path)&&JSON.stringify(d.sourceRect)===JSON.stringify(cell.source));assert.ok(call,v.id+': small furnishing has no real raster draw '+cell.id);assertReviewedNumbers(call.targetRect,receipt.bounds,v.id+'/small-furniture-target/'+cell.id);
 }
 const envelope=getHubDecorEnvelopeMaterialV195(v.spaceId);
 if(envelope){
  const wall=decor.receipts.find(r=>r.key==='wall:'+v.spaceId);assert.equal(wall?.materialVersion,195,`${v.id}: native lining consumer missing`);
  assert.ok(data.drawImages.some(d=>d.source.paths.includes(envelope.asset.path)&&d.stack.some(s=>s.includes('paintHubDecorEnvelopeV195'))),`${v.id}: no actual native-envelope raster draw`);
 }
 const machineryId={'crew-quarters':'bunk',quarantine:'quarantine',reactor:'reactor','life-support':'scrubber',armory:'counter'}[v.spaceId];
 if(v.kind==='main'&&machineryId){
  const cell=getHubDecorMachineryCellV195(machineryId),asset=HUB_DECOR_MACHINERY_ASSETS_V195.find(a=>a.id===cell.assetId);
  assert.ok(data.drawImages.some(d=>d.source.paths.includes(asset.path)&&JSON.stringify(d.sourceRect)===JSON.stringify(cell.source)),`${v.id}: primary machinery source cell has no actual consumer`);
  assert.ok(decor.receipts.some(r=>r.key.startsWith('interior:'+v.spaceId+':')&&r.asset===asset.path),`${v.id}: primary machinery native hook receipt absent`);
 }
 if(v.spaceId==='dropship-hangar'||v.spaceId==='vehicle-bay'){
  const actorId=v.spaceId==='dropship-hangar'?'dropship-hangar-ud4l':'vehicle-bay-m577-apc',expected=expectedVehicle(actorId),placement=data.state.snapshot.hubRoomLifeV136.vehicles?.find(p=>p.actorId===actorId);
  assert.ok(placement,v.id+': actual native vehicle placement missing');assert.equal(placement.asset,expected.asset);assertReviewedNumbers(placement.renderBounds,expected.renderBounds,v.id+'/vehicle-native-fit');assert.deepEqual(placement.interactionBounds,expected.old.interactionBounds);
  assert.deepEqual(placement.source,expected.definition.source);assert.equal(placement.opaqueFoot.y,624);
  const calls=data.drawImages.filter(d=>d.source.paths.includes(expected.asset)&&JSON.stringify(d.sourceRect)===JSON.stringify(expected.definition.source));assert.ok(calls.length>0,v.id+': admitted vehicle has no actual raster consumer');
  for(const call of calls){assert.ok(Math.abs(call.targetRect.w-expected.renderBounds.w)<1e-8);assert.ok(Math.abs(call.targetRect.h-expected.renderBounds.h)<1e-8);}
 }
 if(v.spaceId==='dropship-hangar'){
  const calls=data.drawImages.filter(d=>d.source.paths.some(p=>p.endsWith('/fidelity-v195/machinery-industrial.png'))&&d.sourceRect.x===1222&&d.sourceRect.y===192&&d.sourceRect.w===946&&d.sourceRect.h===476);
  assert.equal(calls.length,1,`${v.id}: native control booth must actually draw the admitted kiosk cell once`);
  const receipt=decor.receipts.find(r=>r.key==='machinery:dropship-hangar-control-booth');assert.ok(receipt,`${v.id}: actual actor-ID booth receipt missing`);
  assert.equal(receipt.exact,false);assert.ok(Math.abs(calls[0].targetRect.w/946-calls[0].targetRect.h/476)<1e-8,'Booth raster must retain its source aspect');
 }
 const order=[];
 for(const roomId of interior.paintedDoorBayRooms){
  const panel=data.drawImages.filter(d=>d.phases?.some(p=>p.name==='drawTantalusWallDoorMountsV193'&&p.roomId===roomId));
  const dressing=data.drawImages.filter(d=>d.phases?.some(p=>p.name==='drawHubRoomDressingV136'&&p.roomId===roomId)&&!d.phases?.some(p=>p.name==='drawTantalusWallDoorMountsV193'));
  if(panel.length&&dressing.length){assert.ok(Math.max(...panel.map(d=>d.index))<Math.min(...dressing.map(d=>d.index)),v.id+': panel material overpainted equipment '+roomId);order.push({roomId,lastPanelIndex:Math.max(...panel.map(d=>d.index)),firstDressingIndex:Math.min(...dressing.map(d=>d.index))});}
 }
 const bays=data.events.filter(e=>e.type==='begin'&&e.name==='drawTantalusWallDoorMountsV193');
 for(const roomId of new Set(bays.map(e=>e.roomId)))assert.equal(bays.filter(e=>e.roomId===roomId&&!e.alreadyPainted).length,1,v.id+': door bay painted twice');
 const surfaces=[];
 if(v.spaceId==='arrival-airlock'||v.spaceId==='escape-pods'){
  const hosts=data.drawImages.filter(d=>d.source.paths.some(p=>p.endsWith('/furnishings-rest.png'))&&d.sourceRect.x===1034&&d.sourceRect.y===242);
  for(const detail of data.drawImages.filter(d=>d.source.paths.includes(HUB_SURFACE_DETAILS_ATLAS_V139.asset)&&((v.spaceId==='arrival-airlock'&&d.sourceRect.x===908)||(v.spaceId==='escape-pods'&&d.sourceRect.x===901)))){
   const host=hosts.find(h=>h.targetRect.x<=detail.targetRect.x&&h.targetRect.x+h.targetRect.w>=detail.targetRect.x+detail.targetRect.w);if(v.variant==='supported-detail')assert.ok(host,v.id+': measured detail host was not drawn');if(!host)continue;
   const cell=Object.values(HUB_SURFACE_DETAILS_ATLAS_V139.cells).find(c=>JSON.stringify(c.source)===JSON.stringify(detail.sourceRect));assert.ok(cell);
   const seatY=host.targetRect.y+217*host.targetRect.w/912,foot=detail.targetRect.y+cell.footSourceY*detail.targetRect.w/cell.source.w;
   assert.ok(Math.abs(foot-seatY)<1e-7,`${v.id}: detail foot ${foot} misses measured seat ${seatY}`);surfaces.push({hostIndex:host.index,detailIndex:detail.index,measuredSeatY:seatY,detailFootY:foot});
  }
 }
 if(v.variant==='supported-detail')assert.equal(surfaces.length,1,v.id+': exactly one actual detail/seat pair is required');
 report.geometryChecks.push({frameId:v.id,spaceId:v.spaceId,status:'equal-to-V195',reviewedExceptions:admissions,doorBayDrawOrder:order,supportedDetails:surfaces,baseline:baselineGeometry.revision});
 await fs.writeFile(join(output,'receipts',v.id+'.json'),JSON.stringify({decor:decor.receipts,interior,level,events:data.events},null,2));
 report.semanticReceipts.push({frameId:v.id,spaceId:v.spaceId,active:decor.active,exact:false,receiptFile:'receipts/'+v.id+'.json',receipts:decor.receipts.map(({key,asset,kind,exact,status,sourceStatus})=>({key,asset,kind,exact,status,sourceStatus})),decorPngDrawCalls:newDraws.length,newV196PngDrawCalls:newDraws.filter(d=>d.source.paths.some(p=>p.includes('/fidelity-v196/'))).length,newV196PngPaths:[...new Set(newDraws.flatMap(d=>d.source.paths).filter(p=>p.includes('/fidelity-v196/')))],retainedV195PngPaths:[...new Set(newDraws.flatMap(d=>d.source.paths).filter(p=>p.includes('/fidelity-v195/')))],reusedV194PngPaths:[...new Set(newDraws.flatMap(d=>d.source.paths).filter(p=>p.includes('/fidelity-v194/')))],v196ReceiptKeys:receipts.map(r=>r.key),legacyV195ConsumerReceiptKeys:decor.receipts.filter(r=>r.materialVersion===195||/^(interior|rear-equipment|metal|cabin|machinery|small-furniture):/.test(r.key)).map(r=>r.key)});
}
async function loadNative(save,spaceId){
  await page.evaluate(save=>{const h=globalThis.__ATF_HUB__;h.stop(false);h.setReducedMotion(true);h.start(save.hub,{routineContextV62:{save},asphodeleSaveViewV188:null});},save);
  await page.waitForFunction(id=>{const h=globalThis.__ATF_HUB__;return h.running&&(h.currentAnnexV71?.()?.id||h.currentRoom().id)===id;},spaceId);
  await page.locator('#hub-canvas').focus();
}
async function nativeCapture(id){
  await page.waitForLoadState('networkidle');
  const data=await page.evaluate(()=>{const h=globalThis.__ATF_HUB__,o=globalThis.__ATF_FIDELITY_OBSERVER__;o.calls=[];o.events=[];o.vectorCalls=[];o.armed=true;try{h.draw();}finally{o.armed=false;}return{state:observe(),drawImages:o.calls,events:o.events,vectorCalls:o.vectorCalls,loadedImages:[...o.images.values()]};});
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
  const cases=[
    {id:'cryo-bay',deck:0,startX:4318,steps:[{type:'climb',y:500},{type:'move',x:4448},{type:'climb',y:376}],expectedY:376},
    {id:'vehicle-bay',deck:2,startX:3998,steps:[{type:'climb',y:370},{type:'move',x:4090}],expectedY:370},
    {id:'reactor',deck:3,startX:2018,steps:[{type:'climb',y:492},{type:'move',x:1798},{type:'climb',y:328},{type:'move',x:1640}],expectedY:328},
    {id:'life-support',deck:3,startX:2788,steps:[{type:'climb',y:500},{type:'move',x:3178},{type:'climb',y:376},{type:'move',x:3240}],expectedY:376},
    {id:'hangar-observation',spaceId:'dropship-hangar',deck:3,startX:138,steps:[{type:'climb',y:316},{type:'move',x:300},{type:'jump-tray'},{type:'move',x:1056}],expectedY:316},
    {id:'hangar-alcove',spaceId:'dropship-hangar',deck:3,startX:966,steps:[{type:'climb',y:440}],expectedY:440}
  ];
  const routeIds=process.env.ATF_INTERIOR196_QA_ROUTE_IDS?.split(',').filter(Boolean);
  if(routeIds){assert.ok(routeIds.length>0,'Explicit route selection cannot be empty');assert.equal(new Set(routeIds).size,routeIds.length,'Duplicate native route ID');assert.ok(routeIds.every(id=>cases.some(c=>c.id===id)),'Unknown native route ID');}
  for(const item of cases.filter(c=>!routeIds||routeIds.includes(c.id))){
    if(item.id==='hangar-observation'){
  await loadNative(basicPose(3,1056),'dropship-hangar');
  await page.waitForFunction(()=>{const p=globalThis.__ATF_HUB__.player;return p.grounded&&!p.climbing&&Math.abs(p.y+p.h-624)<.01;});
  report.boothFloorContact=await page.evaluate(()=>{const h=globalThis.__ATF_HUB__;return{player:{x:h.player.x,y:h.player.y,w:h.player.w,h:h.player.h,grounded:h.player.grounded,climbing:h.player.climbing,feetY:h.player.y+h.player.h},nativeNearestInteractionId:h.nearestInteraction?.()?.id||null,nearbyCrewId:h.nearestHubNpc?.()?.crewId||null};});
  assert.notEqual(report.boothFloorContact.nativeNearestInteractionId,'dropship-hangar-control-booth','Booth must no longer trigger remotely from floor624 below its observation316');
  await nativeCapture('booth-floor-unreachable');
    }
    await loadNative(basicPose(item.deck,item.startX),item.spaceId||item.id);const start=await nativeCapture(item.id+'-floor-start');
    for(const step of item.steps){
      if(step.type==='climb'){
        await page.keyboard.down('KeyW');try{await page.waitForFunction(y=>{const p=globalThis.__ATF_HUB__.player;return p.y+p.h<=y+.01&&p.grounded&&!p.climbing;},step.y,{timeout:10000});}finally{await page.keyboard.up('KeyW');}
        await page.waitForFunction(y=>{const p=globalThis.__ATF_HUB__.player;return p.grounded&&Math.abs(p.y+p.h-y)<.01;},step.y,{timeout:8000});
      }else if(step.type==='jump-tray'){
        await page.keyboard.press('Space');
        await page.evaluate(()=>new Promise((resolve,reject)=>{const deadline=performance.now()+8000;const sample=()=>{const h=globalThis.__ATF_HUB__,p=h.player;if(p.vy<0&&p.y>=116&&p.y<=138){h.stop(false);resolve();return;}if(performance.now()>deadline){reject(Error('Native jump did not reach tray band'));return;}requestAnimationFrame(sample);};sample();}));
        const jump=await nativeCapture('hangar-tray-human-clearance'),tray=jump.snapshot.tantalusLevelDesignV196.receipts.find(r=>r.key==='ceiling-tray:hangar-cables');assert.ok(tray);
        const p=jump.player;assert.ok(p.y<170&&p.y+p.h>132);assert.ok(tray.holes.some(h=>h.x<=p.x&&h.y<=p.y&&h.x+h.w>=p.x+p.w&&h.y+h.h>=p.y+p.h),'Foreground tray must reserve the actual native airborne human');
        for(const b of tray.regions)assert.ok(!(b.x<p.x+p.w&&b.x+b.w>p.x&&b.y<p.y+p.h&&b.y+b.h>p.y),'Foreground tray region crosses human body');
        const trace=JSON.parse(await fs.readFile(join(output,'passages','hangar-tray-human-clearance.json'),'utf8')),actorCall=trace.drawImages.find(d=>d.source.paths.some(path=>path.includes('/normalized/player/')));assert.ok(actorCall);
        const pixelProbe=await page.evaluate(async({path,s,t,bounds,regions})=>{
          const im=new Image();im.src=path;await im.decode();const c=document.createElement('canvas');c.width=s.w;c.height=s.h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,s.x,s.y,s.w,s.h,0,0,s.w,s.h);const rgba=ctx.getImageData(0,0,s.w,s.h).data;
          let opaqueOverlapPixels=0,unreservedOpaquePixels=0;for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){if(rgba[(y*s.w+x)*4+3]<192)continue;const wx=t.x+(x+.5)*t.w/s.w,wy=t.y+(y+.5)*t.h/s.h;if(wx<bounds.x||wx>=bounds.x+bounds.w||wy<bounds.y||wy>=bounds.y+bounds.h)continue;opaqueOverlapPixels++;if(regions.some(r=>wx>=r.x&&wx<r.x+r.w&&wy>=r.y&&wy<r.y+r.h))unreservedOpaquePixels++;}return{opaqueOverlapPixels,unreservedOpaquePixels};
        },{path:actorCall.source.paths.find(path=>path.includes('/normalized/player/')),s:actorCall.sourceRect,t:actorCall.targetRect,bounds:tray.bounds,regions:tray.regions});
        assert.ok(pixelProbe.opaqueOverlapPixels>0,'Native opaque player pixels must actually overlap the foreground tray band');assert.equal(pixelProbe.unreservedOpaquePixels,0,'Foreground tray may not paint opaque native human pixels');
        report.passageChecks.push({id:'hangar-ceiling-tray-human-clearance',status:'passed',method:'Real Space jump from observation316, briefly frozen by native stop(false) in the132..170 band for a deterministic render witness; coordinates/velocity untouched, then native resume.',player:p,trayBounds:tray.bounds,holes:tray.holes,pixelProbe});
        await page.evaluate(()=>globalThis.__ATF_HUB__.resume());await page.waitForFunction(()=>{const p=globalThis.__ATF_HUB__.player;return p.grounded&&Math.abs(p.y+p.h-316)<.01;});
      }else{
        const x=await page.evaluate(()=>globalThis.__ATF_HUB__.player.x),right=step.x>x,key=right?'KeyD':'KeyA';
        await page.keyboard.down(key);try{await page.waitForFunction(({x,right})=>{const p=globalThis.__ATF_HUB__.player;return right?p.x>=x:p.x<=x;},{x:step.x,right},{timeout:10000});}finally{await page.keyboard.up(key);}
        await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.vx===0);
      }
    }
    const upper=await nativeCapture(item.id+'-actual-high');assert.ok(Math.abs(upper.player.y+upper.player.h-item.expectedY)<.01);
    report.passageChecks.push({id:item.id+'-native-high',status:'passed',method:'Declared floor fixture followed by native held W and horizontal movement; no actor pose mutation after start',steps:item.steps,start:start.player,upper:upper.player,expectedFeetY:item.expectedY});
    console.log(JSON.stringify({nativeRoute:item.id,actualFeet:upper.player.y+upper.player.h,expectedFeet:item.expectedY}));
    if(item.id==='hangar-observation'){
      await page.keyboard.press('Space');const airborneProbe=await page.evaluate(()=>new Promise((resolve,reject)=>{const end=performance.now()+8000;const sample=()=>{const h=globalThis.__ATF_HUB__,p=h.player;if(!p.grounded&&p.vy<0){resolve({x:p.x,y:p.y,w:p.w,h:p.h,feetY:p.y+p.h,grounded:p.grounded,climbing:p.climbing,nearestInteractionId:h.nearestInteraction?.()?.id||null});return;}if(performance.now()>end){reject(Error('Booth airborne gate sample missing'));return;}requestAnimationFrame(sample);};sample();}));
      assert.notEqual(airborneProbe.nearestInteractionId,'dropship-hangar-control-booth','Cabin E must remain unavailable while airborne within its visual box');await page.waitForFunction(()=>{const p=globalThis.__ATF_HUB__.player;return p.grounded&&!p.climbing&&Math.abs(p.y+p.h-316)<.01;});
      await page.waitForFunction(()=>{const h=globalThis.__ATF_HUB__;return h.nearestInteraction?.()?.id==='dropship-hangar-control-booth'&&!h.nearestHubNpc?.();});
      await page.evaluate(()=>{globalThis.__ATF_FIDELITY_OBSERVER__.actions=[];});await page.keyboard.press('KeyE');
      await page.waitForFunction(()=>globalThis.__ATF_FIDELITY_OBSERVER__.actions.some(a=>a.id==='dropship-hangar-control-booth'&&a.action==='navigate:operations'));
      await page.locator('#hub-dialogue').waitFor({state:'visible'});await page.screenshot({path:join(output,'passages','booth-observation-ui.png')});
      await page.locator('#hub-dialogue-cancel').click();await page.locator('#hub-dialogue').waitFor({state:'hidden'});await page.waitForFunction(()=>globalThis.__ATF_HUB__.running);
      const returned=await nativeCapture('booth-observation-return');assert.ok(Math.abs(returned.player.y+returned.player.h-316)<.01);
      report.passageChecks.push({id:'booth-native-observation-E',status:'passed',method:'Native W on left ladder160 then D along real observation316, native E without NPC bypass and cancel; native action preserved.',floorContact:report.boothFloorContact,airborneProbe,upper:upper.player,returned:returned.player});
    }
    if(item.id==='cryo-bay'){
      await page.keyboard.down('KeyC');await page.keyboard.down('KeyD');
      try{await page.waitForFunction(()=>globalThis.__ATF_HUB__.nearestVent?.()?.id==='cryo-vent',null,{timeout:10000});}finally{await page.keyboard.up('KeyD');}
      await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.vx===0);const contact=await nativeCapture('cryo-hatch-contact');
      await pressEUntil(()=>globalThis.__ATF_HUB__.isVentActiveV62?.(),'Moved cryo hatch E remained unavailable');
      await page.waitForFunction(()=>globalThis.__ATF_HUB__.ventActorV62?.ventTransit?.phase==='at-node');await page.keyboard.up('KeyC');
      const inside=await nativeCapture('cryo-hatch-inside');assert.equal(inside.snapshot.ventActiveV62,true);
      await page.keyboard.press('KeyE');await page.waitForFunction(()=>!globalThis.__ATF_HUB__.isVentActiveV62?.());
      const returned=await nativeCapture('cryo-hatch-return');assert.equal(returned.spaceId,'cryo-bay');
      assert.ok(Math.abs(returned.player.y+returned.player.h-376)<.01,'Moved cryo hatch must return to the real high deck');
      report.passageChecks.push({id:'cryo-moved-hatch',status:'passed',method:'Native floor start then W/D ladders, crouch+D to real hatch contact, E enter and return. No vent actor or later coordinate injection.',hatchId:'cryo-vent',hatchX:4640,contact:contact.player,transit:inside.snapshot.ventTransitV62,returned:returned.player});
    }
  }
}

async function nativeVehicleInspections(){
 for(const actorId of ['vehicle-bay-m577-apc','dropship-hangar-ud4l']){
  const old=baselineGeometry.vehicles.find(v=>v.actorId===actorId),hangar=actorId==='dropship-hangar-ud4l',deck=hangar?3:2;
  const x=hangar?old.renderBounds.x+70:old.renderBounds.x+old.renderBounds.w-52;await loadNative(basicPose(deck,x),old.roomId);
  if(hangar){await page.keyboard.down('KeyS');try{await page.waitForFunction(()=>globalThis.__ATF_HUB__.player.depthZ<=-49.9,null,{timeout:8000});}finally{await page.keyboard.up('KeyS');}}
  await page.waitForFunction(id=>{const h=globalThis.__ATF_HUB__;return h.nearestInteraction?.()?.id===id&&!h.nearestHubNpc?.();},actorId);
  const before=await nativeCapture(actorId+'-inspection-contact');
  await page.waitForFunction(id=>{const h=globalThis.__ATF_HUB__;return h.nearestInteraction?.()?.id===id&&!h.nearestHubNpc?.();},actorId);await page.evaluate(()=>{globalThis.__ATF_FIDELITY_OBSERVER__.actions=[];});await page.keyboard.press('KeyE');
  await page.waitForFunction(id=>globalThis.__ATF_FIDELITY_OBSERVER__.actions.some(a=>a.id===id),actorId);
  if(hangar)await page.locator('#hub-dialogue').waitFor({state:'visible'});else await page.locator('[data-panel=\"vehicles\"].active').waitFor({state:'visible'});
  const action=await page.evaluate(id=>globalThis.__ATF_FIDELITY_OBSERVER__.actions.find(a=>a.id===id),actorId);
  assert.equal(action.action,old.action);assert.equal(action.vehicleId,old.vehicleId);
  const ui='passages/'+actorId+'-inspection-ui.png';await page.screenshot({path:join(output,ui)});
  if(hangar){await page.locator('#hub-dialogue-cancel').click();await page.locator('#hub-dialogue').waitFor({state:'hidden'});}else await page.locator('[data-view=\"hub\"]').click();
  await page.waitForFunction(()=>globalThis.__ATF_HUB__.running);
  const returned=await nativeCapture(actorId+'-inspection-return');assert.equal(returned.spaceId,old.roomId);
  report.passageChecks.push({id:actorId+'-native-E-inspection',status:'passed',method:'Declared start inside archived648 E envelope, native S depth approach for dropship, physical nearestInteraction and real E; original action opens the native vehicle catalogue or flight dialogue, then native hub navigation/cancel. No station remote call and no departure choice.',oldInteractionBounds:old.interactionBounds,before:before.player,action,inspectionUi:ui,returned:returned.player});
 }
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
  await page.waitForFunction(()=>globalThis.__ATF_HUB__?.running&&globalThis.__ATF_HUB__.onboardingV84?.phase==='wake');await page.evaluate(()=>installRuntimeObserver());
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
      geometryMatchesReviewedBaseline:report.geometryChecks.filter(c=>c.spaceId===id).every(c=>['equal-to-V195'].includes(c.status)),franchiseExact:false});
  }
  await fs.writeFile(join(output,'consumer-index.json'),JSON.stringify({baselineRevision:baselineReport.revision,spaces:consumerSpaces,
    limits:['drawImage records raster draws only; semantic receipts supplement procedural/vector painters.','Candidate viewport intersection is not proof of visibility after clipping, alpha or later occlusion.','A rendered kit or geometry equality does not certify 1:1 franchise fidelity.']},null,2));
  const sections=spaces.map(id=>`<section><h2>${esc(id)}</h2><div class="frames">${report.captures.filter(c=>c.spaceId===id).map(c=>`<figure><a href="${c.image}"><img loading="lazy" src="${c.image}" alt="${esc(id)}"></a><figcaption>${esc(c.variant)} · <a href="${c.drawImages}">drawImage records</a> · <a href="${c.fixture}">fixture</a></figcaption></figure>`).join('')}</div></section>`).join('');
  await fs.writeFile(join(output,'index.html'),`<!doctype html><meta charset="utf-8"><title>Tantalus interior v196 QA</title><style>${css}</style><h1>Tantalus interior v196 — ${spaces.length} spaces / ${report.captures.length} rendering fixtures</h1><p>Real source assets. Geometry compared with original native baseline. Rendering fixtures are separate from E passages and held-keyboard depth movement. No franchise fidelity certification.</p><p><a href="report.json">Report</a> · <a href="geometry-comparison.json">Geometry comparison</a> · <a href="semantic-receipts.json">Semantic receipts</a></p>${sections}<section><h2>Representative native input passages</h2><div class="frames">${report.passageCaptures.map(c=>`<figure><img src="${c.image}" alt="${esc(c.id)}"><figcaption>${esc(c.id)} · <a href="${c.drawImages}">native trace</a></figcaption></figure>`).join('')}</div></section>`);
  const representatives=spaces.map(id=>report.captures.find(c=>c.spaceId===id&&(c.variant==='rail'||c.variant==='whole'))||report.captures.find(c=>c.spaceId===id));
  const cards=await Promise.all(representatives.map(async c=>`<figure><img src="data:image/png;base64,${(await fs.readFile(join(output,c.image))).toString('base64')}"><figcaption>${esc(c.spaceId)} · ${esc(c.variant)}</figcaption></figure>`));
  const gallery=await page.context().newPage();try{await gallery.setViewportSize({width:2000,height:Math.max(500,Math.ceil(cards.length/4)*315+120)});await gallery.setContent(`<!doctype html><meta charset="utf-8"><style>${css}.frames{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}figcaption{font-size:11px;padding:4px}</style><h1>Tantalus interior v196 — ${spaces.length} representative native rendering fixtures</h1><p>Not a 35-room playthrough or 1:1 franchise certification.</p><div class="frames">${cards.join('')}</div>`);await gallery.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));await gallery.screenshot({path:join(output,'contact-sheet-35.png'),fullPage:true});}finally{await gallery.close();}
}
await runDecorQa();
async function runDecorQa(){await main().catch(error=>{report.status=report.cancelRequested?'interrupted':'failed';report.error={message:error.message,stack:error.stack};process.exitCode=1;}).finally(async()=>{report.finishedAt=new Date().toISOString();await fs.mkdir(output,{recursive:true});await fs.writeFile(join(output,'asset-manifest.json'),JSON.stringify({revision:report.revision,assets:[...assets.values()]},null,2));await fs.writeFile(join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();console.log(JSON.stringify({status:report.status,spaces:new Set(report.captures.map(c=>c.spaceId)).size,captures:report.captures.length,assets:assets.size,error:report.error?.message,report:join(output,'report.json')}));});}
