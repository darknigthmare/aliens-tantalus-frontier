import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openSync,readSync,closeSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HubGame as ProductionHub,HUB_DECKS } from '../src/hub-opening-v88.js';
import { HUB_WORLD } from '../src/hub-game.js';
import { HUB_ANNEX_BY_ID_V71 } from '../src/tantalus-hub-expansion-v71.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { getHubBulkheadColliderV134 } from '../src/hub-bulkhead-depth-v134.js';
import { withHubTrainingV132,HUB_LOADER_ROOM_V132,createHubLoaderTrainingV132,
  validateHubLoaderTrainingV132,normalizeHubTrainingV132,validateHubLoaderReceiptV132,hubSecurityRoutesValidV132,
  planHubSecurityLockdownV180 } from '../src/hub-training-v132.js';
import { createDefaultSave,getHubTrainingOperatorIdV132,recordHubLoaderQualificationV132,migrateSave } from '../src/save.js';
import { HUB_ANNEX_STATION_ATLAS_V139, getHubAnnexStationCellV139 } from '../src/hub-annex-station-atlas-v139.js';
import { auditWeaponPngV120 } from './audit-weapon-png-v120.mjs';

// Only browser APIs are substituted. The final hub stack and authored loader
// physics, contacts, certificates and persistence run without method mocks.
const Engine=withHubTrainingV132(ProductionHub),root=fileURLToPath(new URL('../',import.meta.url));
function size(source){let descriptor;try{descriptor=openSync(resolve(root,`.${new URL(source,'http://fixture.invalid').pathname}`),'r');
  const header=Buffer.alloc(32);readSync(descriptor,header,0,32,0);
  if(header.subarray(1,4).toString()==='PNG')return [header.readUInt32BE(16),header.readUInt32BE(20)];
  if(header.subarray(0,4).toString()==='RIFF'&&header.subarray(12,16).toString()==='VP8X')return [header.readUIntLE(24,3)+1,header.readUIntLE(27,3)+1];
  if(header.subarray(0,4).toString()==='RIFF'&&header.subarray(12,16).toString()==='VP8L'&&header[20]===0x2f){
    const packed=header.readUInt32LE(21);return[(packed&0x3fff)+1,((packed>>>14)&0x3fff)+1];}
  if(header.subarray(0,4).toString()==='RIFF'&&header.subarray(12,16).toString()==='VP8 '&&header.subarray(23,26).toString('hex')==='9d012a')return[header.readUInt16LE(26)&0x3fff,header.readUInt16LE(28)&0x3fff];
  return [0,0];}catch{return [0,0];}finally{if(descriptor!==undefined)closeSync(descriptor);}}
function host(){const events=new EventTarget();for(const name of ['addEventListener','removeEventListener'])globalThis[name]=events[name].bind(events);
  globalThis.document=Object.assign(new EventTarget(),{hidden:false,activeElement:null,hasFocus:()=>true});
  globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
  globalThis.Image=class extends EventTarget{complete=true;naturalWidth=0;naturalHeight=0;set src(source){this._src=source;[this.naturalWidth,this.naturalHeight]=size(source);
    queueMicrotask(()=>{const event=new Event(this.naturalWidth?'load':'error');this.dispatchEvent(event);this[`on${event.type}`]?.(event);});}get src(){return this._src;}
    async decode(){if(!this.naturalWidth)throw new Error('Missing fixture image');}};
  let depth=0,matrix=[1,0,0,1,0,0],clips=[],pathRects=[],pathComplex=false;const stack=[];
  const multiply=right=>{const [a,b,c,d,e,f]=matrix,[g,h,i,j,k,l]=right;matrix=[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];};
  const transformedRect=(x,y,w,h)=>{const [a,b,c,d,e,f]=matrix;
    const points=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([px,py])=>({x:a*px+c*py+e,y:b*px+d*py+f}));
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};};
  const texts=[],images=[],ctx=new Proxy({save(){depth++;stack.push({matrix:[...matrix],clips:structuredClone(clips)});},
    restore(){assert.ok(depth>0);depth--;({matrix,clips}=stack.pop());},fillText(text){texts.push(String(text));},
    translate(x,y){multiply([1,0,0,1,x,y]);},scale(x,y){multiply([x,0,0,y,0,0]);},
    rotate(angle){multiply([Math.cos(angle),Math.sin(angle),-Math.sin(angle),Math.cos(angle),0,0]);},
    transform(...values){multiply(values);},setTransform(...values){matrix=[...values];},resetTransform(){matrix=[1,0,0,1,0,0];},
    beginPath(){pathRects=[];pathComplex=false;},rect(x,y,w,h){pathRects.push(transformedRect(x,y,w,h));},
    moveTo(){pathComplex=true;},lineTo(){pathComplex=true;},arc(){pathComplex=true;},ellipse(){pathComplex=true;},
    clip(){clips.push(pathRects.length===1&&!pathComplex?{kind:'rect',bounds:{...pathRects[0]}}:{kind:'path'});},
    drawImage(image,...bounds){const destination=bounds.length===8?bounds.slice(4):bounds.length===4?bounds:[...bounds,image.naturalWidth,image.naturalHeight];
      images.push({source:image.src,bounds,matrix:[...matrix],clips:structuredClone(clips),screenTarget:transformedRect(...destination)});},
    measureText:text=>({width:String(text).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
    getImageData:()=>({data:new Uint8ClampedArray(4),width:1,height:1})},{get:(target,key)=>key in target?target[key]:()=>{}});
  const canvas=Object.assign(new EventTarget(),{width:1280,height:720,getContext:()=>ctx,focus(){document.activeElement=this;},getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})});
  const key=(type,code)=>{const event=new Event(type,{cancelable:true});Object.assign(event,{code,repeat:false,ctrlKey:false,metaKey:false,altKey:false});events.dispatchEvent(event);};
  return {canvas,ctx,texts,images,key,balanced:()=>assert.equal(depth,0)};
}
async function fixture(hubState=null,annex='proving-ground',operatorId='operator-fixture'){
  const browser=host(),events=[],patches=[],hub=new Engine(browser.canvas,{onAction:event=>events.push(event),onTrainingEventV132:event=>{events.push(event);return true;},
    onPersist:patch=>patches.push(structuredClone(patch)),onStatus:()=>{}});
  const definition=HUB_ANNEX_BY_ID_V71[annex],deck=HUB_DECKS.findIndex(deck=>deck.id===definition.parentDeck);
  const parentRoom=HUB_DECKS[deck].rooms.find(room=>room.id===definition.parentRoomId);
  hub.start(hubState||{deck,roomId:parentRoom.id,positionX:parentRoom.xStart+180,visited:[parentRoom.id]},{trainingOperatorIdV132:operatorId});
  for(let index=0;index<6;index++)await Promise.resolve();
  if(!hubState){hub.activateAnnexV71(HUB_ANNEX_BY_ID_V71[annex]);const station=HUB_ANNEX_BY_ID_V71[annex].station.bounds;
    Object.assign(hub.player,{x:station.x+station.w+8,y:532,vx:0,vy:0,grounded:true});}
  return {...browser,hub,events,patches};
}
function tick(hub,seconds){for(let elapsed=0;elapsed<seconds-1e-9;elapsed+=1/60)hub.update(Math.min(1/60,seconds-elapsed));}
function motion(subject,code,seconds){subject.key('keydown',code);tick(subject.hub,seconds);subject.key('keyup',code);}
function tap(subject,code){subject.key('keydown',code);subject.key('keyup',code);}
function driveTo(subject,x){const state=subject.hub.hubTrainingV132.course,dir=x>state.loader.x?'KeyD':'KeyA';
  for(let frame=0;frame<6000&&Math.abs(state.loader.x-x)>1.8;frame++){subject.key('keydown',dir);subject.hub.update(1/60);subject.key('keyup',dir);
    if(state.phase==='failed')assert.fail('Unexpected course failure');}
  assert.ok(Math.abs(state.loader.x-x)<3,`Drive stopped at ${state.loader.x}, wanted ${x}`);}
function liftTo(subject,height){const state=subject.hub.hubTrainingV132.course,dir=height>state.loader.lift?'KeyW':'KeyS';
  for(let frame=0;frame<600&&Math.abs(state.loader.lift-height)>.8;frame++){subject.key('keydown',dir);subject.hub.update(1/60);subject.key('keyup',dir);}
  assert.ok(Math.abs(state.loader.lift-height)<1.5,`Lift stopped at ${state.loader.lift}, wanted ${height}`);}
async function completeCourse(operatorId='operator-fixture',onEvent=null){const subject=await fixture(null,'proving-ground',operatorId);
  if(onEvent)subject.hub.onTrainingEventV132=event=>{subject.events.push(event);return onEvent(event,subject.hub);};
  tap(subject,'KeyH');assert.equal(subject.hub.hubTrainingV132.active,true);
  motion(subject,'KeyD',.5);tap(subject,'KeyE');assert.equal(subject.hub.hubTrainingV132.course.mounted,true);
  for(const cargo of HUB_LOADER_ROOM_V132.cargo){
    liftTo(subject,0);driveTo(subject,cargo.x-110);tap(subject,'KeyE');assert.equal(subject.hub.hubTrainingV132.course.heldId,cargo.id);
    if(cargo.id==='training-cargo-b'){liftTo(subject,100);driveTo(subject,1203);}
    driveTo(subject,cargo.targetX-110);liftTo(subject,566-cargo.targetY);tap(subject,'KeyE');
    assert.equal(subject.hub.hubTrainingV132.course.cargo.find(item=>item.id===cargo.id).placed,true);
  }
  driveTo(subject,230);tap(subject,'KeyE');assert.equal(subject.hub.hubTrainingV132.course.phase,'confirm');tap(subject,'KeyE');
  assert.equal(subject.hub.hubTrainingV132.course.phase,'complete');return subject;
}

test('P-5000 human course is distinct from automatic support and cannot start away from its physical console',async()=>{
  const subject=await fixture(),identity=subject.hub.playerAppearanceV126;
  subject.hub.player.x=1700;assert.equal(subject.hub.startHubLoaderTrainingV132().started,false);
  const base=createHubLoaderTrainingV132();assert.equal(base.operatorMode,'human');assert.equal(base.vehicleId,'vehicle-007-p-5000-powered-work-loader');
  assert.equal(validateHubLoaderTrainingV132(base).valid,true);assert.equal(subject.hub.playerAppearanceV126,identity);
});
test('the active V81 range console crops its admitted frontal atlas once and keeps opaque192 feet on the actual floor',async()=>{
  const subject=await fixture(),annex=subject.hub.currentAnnexV71(),asset=HUB_ANNEX_STATION_ATLAS_V139,
    cell=getHubAnnexStationCellV139(annex.id),station=annex.station.bounds;
  const png=auditWeaponPngV120(resolve(root,`.${asset.asset}`));
  assert.equal(png.sha256,asset.sha256);assert.equal(annex.art.prop,asset.asset);
  assert.equal(annex.propPlacementV139.cellId,cell.id);
  subject.images.length=0;subject.hub.draw();
  const paints=subject.images.filter(row=>row.source===asset.asset);assert.equal(paints.length,1,'The inherited V81 production path must draw its real console once');
  const [sx,sy,sw,sh,x,y,w,h]=paints[0].bounds;
  assert.equal(paints[0].bounds.length,8,'Source crop and target must both reach Canvas');
  assert.deepEqual([sx,sy,sx+sw,sy+sh],annex.art.alphaBounds.prop);
  assert.deepEqual({x:sx,y:sy,w:sw,h:sh},cell.source);
  assert.ok(Math.abs(w/h-sw/sh)<1e-12,'The console must keep the native visible ratio');
  assert.ok(x>=station.x-1e-9&&x+w<=station.x+station.w+1e-9);
  assert.ok(y>=station.y-1e-9&&y+h<=station.y+station.h+1e-9);
  assert.ok(Math.abs(y+cell.footSourceY*h/sh-HUB_WORLD.floorY)<1e-9,'The real opaque feet must meet the physical floor');
  const foot=sy+cell.footSourceY;
  assert.ok(Array.from({length:sw},(_,offset)=>png.pixelAlpha(sx+offset,foot-1)).some(alpha=>alpha>=192));
  for(let py=foot;py<sy+sh;py++)for(let px=sx;px<sx+sw;px++)assert.ok(png.pixelAlpha(px,py)<192,'The remaining original fringe cannot be a physical foot');
  const report=subject.hub.getSnapshot().provingGroundConsoleV136;
  assert.equal(report.painted,true);assert.deepEqual(report.bounds,{x,y,w,h});assert.equal(report.floorY,HUB_WORLD.floorY);
  assert.equal(report.asset,asset.asset);assert.equal(report.footAlphaThreshold,192);
  report.bounds.y=-1000;assert.equal(subject.hub.getSnapshot().provingGroundConsoleV136.bounds.y,y);
  subject.balanced();
});
test('the other nine frontal annex stations draw once inside their current geometry and preserve the opaque192 floor anchor',async()=>{
  for(const source of Object.values(HUB_ANNEX_BY_ID_V71).filter(row=>row.id!=='proving-ground')){
    const subject=await fixture(null,source.id),annex=subject.hub.currentAnnexV71(),cell=getHubAnnexStationCellV139(annex.id);
    subject.images.length=0;subject.hub.draw();
    // CCTV also paints its live bridge feed. Since V142 the bridge shares
    // this atlas, but samples another crop; count the actual annex cabinet,
    // retaining the once-only assertion for its exact source rectangle.
    const nativeCrop=[cell.source.x,cell.source.y,cell.source.w,cell.source.h];
    const atlasPaints=subject.images.filter(row=>row.source===annex.art.prop);
    const paints=atlasPaints.filter(row=>row.bounds.length===8&&nativeCrop.every((value,index)=>row.bounds[index]===value));
    assert.equal(paints.length,1,annex.id);
    for(const extra of atlasPaints.filter(row=>!paints.includes(row))){
      assert.equal(annex.id,'cctv','Another annex must not paint a main-deck station');
      const feed=subject.hub.getHubTrainingCommandsV132().selectedFeed,room=HUB_DECKS[feed.deckIndex].rooms.find(room=>room.id===feed.id);
      assert.ok(room,'The extra crop needs a real selected CCTV feed');
      const s=room.propPlacementV139.source,t=room.propRenderBounds,expected=[s.x,s.y,s.w,s.h,t.x,t.y,t.w,t.h];
      assert.equal(extra.bounds.length,8);expected.forEach((value,index)=>assert.ok(Math.abs(extra.bounds[index]-value)<1e-9));
      // Observe the real Canvas clip/transform commands, not merely the fact
      // that a crop belongs to some other station. The feed is an inset screen
      // and must never leak its world coordinates onto the annex floor.
      const monitor={x:710,y:116,w:530,h:180};
      assert.ok(extra.clips.some(clip=>clip.kind==='rect'&&Object.keys(monitor).every(key=>Math.abs(clip.bounds[key]-monitor[key])<1e-9)),
        'The remote station must be inside the explicit CCTV monitor clip');
      const width=room.profile?.worldWidth||HUB_WORLD.roomWidth,expectedMatrix=[530/width,0,0,180/720,710-room.xStart*530/width,116];
      expectedMatrix.forEach((value,index)=>assert.ok(Math.abs(extra.matrix[index]-value)<1e-9));
      const screen=extra.screenTarget;
      assert.ok(screen.x>=monitor.x&&screen.x+screen.w<=monitor.x+monitor.w&&screen.y>=monitor.y&&screen.y+screen.h<=monitor.y+monitor.h,
        'The painted remote station stays entirely inside the top monitor');
      assert.ok(screen.y+screen.h<300,'The remote station cannot reach the actual floor624');
    }
    const [sx,sy,sw,sh,x,y,w,h]=paints[0].bounds,station=annex.station.bounds;
    [1,0,0,1,-subject.hub.annexCameraV71.x,0].forEach((value,index)=>assert.ok(Math.abs(paints[0].matrix[index]-value)<1e-9,
      'The actual cabinet must be painted in the annex world, outside the reduced CCTV feed'));
    assert.equal(paints[0].bounds.length,8,annex.id);
    assert.equal(annex.art.prop,HUB_ANNEX_STATION_ATLAS_V139.asset);
    assert.deepEqual({x:sx,y:sy,w:sw,h:sh},cell.source);
    assert.ok(Math.abs(w/h-sw/sh)<1e-12,annex.id);
    assert.equal(subject.images.filter(row=>row.source===source.art.prop).length,0,'The replaced historical station cannot also be painted');
    assert.ok(x>=station.x-1e-9&&x+w<=station.x+station.w+1e-9,annex.id);
    assert.ok(y>=station.y-1e-9&&y+h<=station.y+station.h+1e-9,annex.id);
    assert.ok(Math.abs(y+cell.footSourceY*h/sh-annex.world.floorY)<1e-9,annex.id);
    const physical=annex.propPlacementV139.physicalBounds;
    assert.ok(physical.x>=x-1e-9&&physical.x+physical.w<=x+w+1e-9&&physical.y>=y-1e-9);
    assert.ok(Math.abs(physical.y+physical.h-annex.world.floorY)<1e-9,annex.id);subject.balanced();
  }
});
test('real keyboard course lifts, transports, clears the beam, places three loads and parks before certificate issuance',async()=>{
  const subject=await completeCourse(),state=subject.hub.hubTrainingV132.course;
  assert.equal(validateHubLoaderTrainingV132(state).valid,true);assert.ok(state.distance>3000);assert.ok(state.energy<100);assert.ok(state.hydraulics<100);
  assert.ok(state.cargo[1].clearancePassed);assert.equal(state.placements.length,3);assert.equal(state.mounted,false);
  const receipt=subject.events.find(event=>event.action==='hub:loader-training-qualified-v132')?.receipt;
  assert.ok(receipt);assert.equal(validateHubLoaderReceiptV132(receipt).valid,true);
  const last=subject.patches.at(-1);assert.equal(last.hubTrainingV132.active,true);assert.equal(last.hubTrainingV132.course.complete,true);
  assert.equal(subject.hub.deliverHubLoaderReceiptV132(),false);subject.hub.draw();subject.balanced();
});
test('swept loader and held cargo contacts prevent crossing the crate, overhead beam and end stop on a dropped frame',async()=>{
  const subject=await fixture();tap(subject,'KeyH');motion(subject,'KeyD',.5);tap(subject,'KeyE');
  driveTo(subject,340);tap(subject,'KeyE');liftTo(subject,180);
  driveTo(subject,550-110);motion(subject,'KeyD',2);const blocked=subject.hub.hubTrainingV132.course.loader.x;
  assert.ok(blocked+110+58<=790+.01);assert.ok(subject.hub.hubTrainingV132.course.collisionStops>0);
  subject.hub.update(20);assert.equal(subject.hub.hubTrainingV132.course.loader.x,blocked);
  liftTo(subject,54);driveTo(subject,590);tap(subject,'KeyE');
  assert.equal(subject.hub.hubTrainingV132.course.cargo[0].placed,true);
});
test('pause freezes training position, time, resources and actions, then resume continues the same human session',async()=>{
  const subject=await fixture();tap(subject,'KeyH');const before=structuredClone(subject.hub.hubTrainingV132);
  tap(subject,'KeyP');assert.equal(subject.hub.running,false);motion(subject,'KeyD',2);tap(subject,'KeyE');assert.deepEqual(subject.hub.hubTrainingV132,before);
  tap(subject,'KeyP');assert.equal(subject.hub.running,true);motion(subject,'KeyD',.2);assert.ok(subject.hub.hubTrainingV132.course.human.x>before.course.human.x);
});
test('active exercise resumes its owned loader and held cargo while keeping the real parent room and human identity',async()=>{
  const subject=await fixture();tap(subject,'KeyH');motion(subject,'KeyD',.5);tap(subject,'KeyE');driveTo(subject,340);tap(subject,'KeyE');liftTo(subject,54);subject.hub.persist();
  const patch=subject.patches.at(-1);assert.equal(patch.hubTrainingV132.active,true);assert.equal(patch.hubCommercialV71.activeAnnexId,'proving-ground');
  const restored=await fixture(patch);assert.equal(restored.hub.hubTrainingV132.active,true);
  assert.equal(restored.hub.hubTrainingV132.course.heldId,'training-cargo-a');assert.equal(restored.hub.hubTrainingV132.course.loader.lift,subject.hub.hubTrainingV132.course.loader.lift);
  tap(restored,'Escape');assert.equal(restored.hub.hubTrainingV132.active,false);assert.equal(restored.hub.currentAnnexV71().id,'proving-ground');
});
test('unearned flags, missing loads, missing beam clearance, foreign vehicle, automation and pending receipt divergence cannot qualify',async()=>{
  const subject=await completeCourse(),receipt=subject.events.find(event=>event.action==='hub:loader-training-qualified-v132').receipt;
  assert.equal(validateHubLoaderReceiptV132({qualified:true}).valid,false);
  for(const corrupt of [raw=>{raw.state.placements.pop();},raw=>{raw.state.cargo[1].clearancePassed=false;},raw=>{raw.state.vehicleId='vehicle-automatic-loader';},
    raw=>{raw.state.operatorMode='automatic';},raw=>{raw.state.parked=false;},raw=>{raw.state.distance=0;},raw=>{raw.serial++;}]){
    const forged=structuredClone(receipt);corrupt(forged);assert.equal(validateHubLoaderReceiptV132(forged).valid,false);
  }
  const other=structuredClone(receipt);other.operatorId='foreign';assert.equal(validateHubLoaderReceiptV132(receipt,other).valid,false);
});
test('security locks preserve a route from every room to a physical lift and cannot pinch an occupied doorway',async()=>{
  assert.equal(hubSecurityRoutesValidV132(['command:hub-west-bulkhead']),false);
  assert.equal(hubSecurityRoutesValidV132(['command:hub-central-bulkhead']),true);
  const subject=await fixture(null,'cctv');assert.equal(subject.hub.executeHubTrainingCommandV132('door-toggle','command:hub-west-bulkhead'),false);
  assert.equal(subject.hub.executeHubTrainingCommandV132('door-toggle','command:hub-central-bulkhead'),true);
  assert.equal(subject.hub.executeHubTrainingCommandV132('door-toggle','command:hub-central-bulkhead'),true);
  const door=buildHubDoorNetworkV58(HUB_DECKS,HUB_WORLD,0).find(door=>door.id==='command:hub-central-bulkhead'),bounds=getHubBulkheadColliderV134(door);
  subject.hub.npcs.push({id:'occupied-door-fixture',x:bounds.x+2,y:532,w:44,h:92,alive:true});
  assert.equal(subject.hub.executeHubTrainingCommandV132('door-toggle','command:hub-central-bulkhead'),false);
  subject.hub.npcs.pop();assert.equal(subject.hub.executeHubTrainingCommandV132('door-toggle','command:hub-central-bulkhead'),true);
  subject.hub.deactivateAnnexV71(HUB_ANNEX_BY_ID_V71.cctv);Object.assign(subject.hub.player,{x:2400,y:532,vx:0,vy:0,grounded:true});
  motion(subject,'KeyD',3);assert.ok(subject.hub.player.x+44<=bounds.x+.01,'A closed remote lock remains a real walking collider');
  assert.ok(Math.abs(subject.hub.player.x+44-bounds.x)<.01,'The locked leaf blocks at its drawn 16 px cross-section, not at the old bitmap edge');
  const normalized=normalizeHubTrainingV132({...subject.hub.hubTrainingV132,lockedDoorIds:['command:hub-west-bulkhead']});assert.deepEqual(normalized.lockedDoorIds,[]);
});
test('CCTV confinement follows the observed deck, preserves lift access and survives a real hub restart',async()=>{
  const subject=await fixture(null,'cctv');
  const before=structuredClone(subject.hub.hubTrainingV132),events=subject.events.length,patches=subject.patches.length;
  assert.equal(subject.hub.executeHubTrainingCommandV132('security-lockdown','engineering'),false,'A stale control cannot confine an unobserved deck');
  assert.deepEqual(subject.hub.hubTrainingV132,before);assert.equal(subject.events.length,events);assert.equal(subject.patches.length,patches);
  for(const [index,deck] of HUB_DECKS.entries()){
    while(subject.hub.getHubTrainingCommandsV132().selectedFeed.deckIndex!==index)tap(subject,'KeyN');
    const command=subject.hub.getHubTrainingCommandsV132().commands.find(command=>command.id==='security-lockdown');
    assert.equal(command.value,deck.id);assert.equal(command.enabled,true);
    assert.equal(subject.hub.executeHubTrainingCommandV132(command.id,command.value),true);
    assert.ok(subject.hub.hubTrainingV132.lockedDoorIds.includes(`${deck.id}:hub-central-bulkhead`));
    assert.equal(hubSecurityRoutesValidV132(subject.hub.hubTrainingV132.lockedDoorIds),true,'Every room keeps physical lift egress');
    assert.equal(subject.hub.executeHubTrainingCommandV132(command.id,command.value),false,'The same confinement order is idempotent');
  }
  assert.equal(subject.hub.hubTrainingV132.lockedDoorIds.length,4);
  const patch=subject.patches.at(-1),restored=await fixture(patch);
  assert.deepEqual(restored.hub.hubTrainingV132.lockedDoorIds,subject.hub.hubTrainingV132.lockedDoorIds);
  assert.equal(restored.hub.executeHubTrainingCommandV132('security-release'),true);
  assert.deepEqual(restored.hub.hubTrainingV132.lockedDoorIds,[]);
  assert.equal(restored.events.at(-1).action,'hub:security-release-v180');assert.equal(restored.events.at(-1).doorIds.length,4);
  const reopened=await fixture(restored.patches.at(-1));assert.deepEqual(reopened.hub.hubTrainingV132.lockedDoorIds,[]);
  assert.equal(reopened.hub.executeHubTrainingCommandV132('security-release'),false);
});
test('confinement is rejected without mutations when a physical leaf is occupied or the console unavailable',async()=>{
  const subject=await fixture(null,'cctv'),id='command:hub-central-bulkhead';
  const door=buildHubDoorNetworkV58(HUB_DECKS,HUB_WORLD,0).find(door=>door.id===id),bounds=getHubBulkheadColliderV134(door);
  subject.hub.npcs.push({id:'occupied-confinement-fixture',x:bounds.x+2,y:532,w:44,h:92,alive:true});
  const before=structuredClone(subject.hub.hubTrainingV132),events=subject.events.length,patches=subject.patches.length;
  assert.equal(subject.hub.getHubTrainingCommandsV132().commands.find(command=>command.id==='security-lockdown').enabled,false);
  assert.equal(subject.hub.executeHubTrainingCommandV132('security-lockdown','command'),false);
  assert.deepEqual(subject.hub.hubTrainingV132,before);assert.equal(subject.events.length,events);assert.equal(subject.patches.length,patches);
  subject.hub.npcs.pop();assert.equal(subject.hub.executeHubTrainingCommandV132('security-lockdown','command'),true);
  subject.hub.pause();const paused=structuredClone(subject.hub.hubTrainingV132);
  assert.equal(subject.hub.executeHubTrainingCommandV132('security-release'),false);assert.deepEqual(subject.hub.hubTrainingV132,paused);
  subject.hub.resume();subject.hub.player.x=1700;
  assert.equal(subject.hub.executeHubTrainingCommandV132('security-release'),false,'Remote access is rejected');
  assert.deepEqual(subject.hub.hubTrainingV132,paused);
  assert.equal(planHubSecurityLockdownV180(['command:hub-west-bulkhead'],'command'),null);
  assert.equal(planHubSecurityLockdownV180(['invented-door'],'command'),null);
  assert.equal(planHubSecurityLockdownV180([],'invented-deck'),null);
});
test('a rejected pending issuance never calls qualified or marks the receipt claimed',async()=>{
  const subject=await completeCourse(),receipt=subject.events.find(event=>event.action==='hub:loader-training-qualified-v132').receipt;
  subject.hub.hubTrainingV132.pendingReceipt=structuredClone(receipt);subject.hub.hubTrainingV132.claimedReceiptIds=[];subject.hub.trainingReceiptAttemptV132=null;
  const calls=[];subject.hub.onTrainingEventV132=event=>{calls.push(event.action);return false;};
  assert.equal(subject.hub.deliverHubLoaderReceiptV132(),false);assert.deepEqual(calls,['hub:loader-training-issued-v132']);
  assert.deepEqual(subject.hub.hubTrainingV132.claimedReceiptIds,[]);assert.ok(subject.hub.hubTrainingV132.pendingReceipt);
});
test('CCTV and MIRE actions require real local consoles; feed selection persists and replay names the native Nostromo campaign',async()=>{
  const security=await fixture(null,'cctv');tap(security,'KeyN');assert.equal(security.hub.hubTrainingV132.cameraIndex,1);
  const actors=structuredClone(security.hub.npcs),events=security.events.length;security.images.length=0;
  security.hub.drawSecurityFeedV132();security.balanced();
  for(const layer of ['far','mid','overhead','foreground'])assert.ok(security.images.some(image=>image.source.endsWith(`command-briefing-${layer}.png`)),`CCTV is missing its ${layer} composition`);
  assert.deepEqual(security.hub.npcs,actors);assert.equal(security.events.length,events);
  for(let index=0;index<4;index++)tap(security,'KeyN');security.images.length=0;security.hub.drawSecurityFeedV132();security.balanced();
  assert.ok(security.texts.some(text=>text.includes('AUTRE PONT · DÉCOR')));
  assert.ok(!security.images.some(image=>image.source.includes('/sprites/normalized/npcs/')),'An inactive deck must not borrow the active deck NPCs');
  security.hub.player.x=1700;assert.equal(security.hub.executeHubTrainingCommandV132('camera-next'),false);
  const mire=await fixture(null,'mire-archives');tap(mire,'KeyM');
  const event=mire.events.find(event=>event.action==='hub:mire-replay-v132');assert.equal(event.campaignId,'special-nostromo-v131');assert.equal(event.preserveIdentity,true);
});
test('save helpers accept only the issued physical course for the current operator and preserve a single qualification through migration',async()=>{
  const save=createDefaultSave(),beforeResources=structuredClone(save.galaxy.resources),beforeCrew=structuredClone(save.crew);
  let qualified=null;
  await completeCourse(getHubTrainingOperatorIdV132(save),(event,hub)=>{
    if(event.action==='hub:loader-training-issued-v132'){save.hub.hubTrainingV132=hub.hubTrainingSnapshotV132();delete save.hub.hubTrainingV132.commands;return true;}
    if(event.action==='hub:loader-training-qualified-v132'){qualified=event.receipt;assert.equal(recordHubLoaderQualificationV132(save,event.receipt).applied,true);return true;}
    return true;
  });
  assert.ok(qualified);assert.equal(save.hub.loaderQualificationV132.receipt.id,qualified.id);
  assert.equal(recordHubLoaderQualificationV132(save,qualified).reason,'already-qualified');
  assert.deepEqual(save.galaxy.resources,beforeResources);assert.deepEqual(save.crew,beforeCrew);
  const migrated=migrateSave(save);assert.equal(migrated.hub.loaderQualificationV132.receipt.id,qualified.id);
  assert.equal(recordHubLoaderQualificationV132(migrated,qualified).reason,'already-qualified');
  const noIssuance=createDefaultSave();assert.equal(recordHubLoaderQualificationV132(noIssuance,qualified).applied,false);
  const foreign=structuredClone(save);foreign.profile=2;foreign.hub.loaderQualificationV132={schema:132,serial:0,receipt:null};
  assert.equal(recordHubLoaderQualificationV132(foreign,qualified).applied,false);
  const forged=structuredClone(save);forged.hub.loaderQualificationV132={schema:132,serial:0,receipt:null};forged.hub.hubTrainingV132.course.parked=false;
  assert.equal(recordHubLoaderQualificationV132(forged,qualified).applied,false);
});
