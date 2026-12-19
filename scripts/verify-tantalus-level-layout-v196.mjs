import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { HUB_DECKS, HUB_WORLD } from '../src/hub-game.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { HubGame as NativeAnnexHub } from '../src/hub-v71-runtime.js';
import { HUB_ANNEXES_V137 } from '../src/hub-annex-registry-v137.js';
import { getHubAnnexRuntimeGeometryV139 } from '../src/hub-annex-runtime-geometry-v139.js';
import { getHubRoomLifePlanV136, drawHubRoomLifeV136 } from '../src/hub-room-life-v136.js';
import { getHubSpatialPlanV136, hubSpatialPlacementClearV136 } from '../src/hub-spatial-design-v136.js';
import { HUB_ROOM_BATCH_DETAILS_V168, getHubRoomBatchDetailPlanV168 } from '../src/hub-room-batch-details-v168.js';
import { HUB_ROOM_ENRICHMENT_V177, getHubRoomEnrichmentPlanV177 } from '../src/hub-room-enrichment-v177.js';
import { getHubRoomPlaqueBoundsV134, drawHubRoomPlaqueV134 } from '../src/hub-room-dressing-v134.js';
import { HUB_PROP_ATLAS_V136 } from '../src/hub-prop-atlas-v136.js';
import { HUB_FURNISHING_ATLAS_V137 } from '../src/hub-furnishing-atlas-v137.js';
import { getHubCirculationPlanV137 } from '../src/hub-circulation-v137.js';
import { getTantalusDoorMountV193 } from '../src/tantalus-door-mounts-v193.js';
import { drawTantalusDoorMountV193 } from '../src/tantalus-door-mount-renderer-v193.js';
import { TANTALUS_LEVEL_LAYOUT_V196, getTantalusLevelLayoutV196, getTantalusLevelOptionsV196,
  getTantalusRoomPlaqueBoundsV196, reviseTantalusLevelSpatialV196, reserveTantalusLevelWorkBayV196,
  reviseTantalusLevelCompositionV196, reviseTantalusBatchEntriesV196,
  reviseTantalusEnrichmentEntriesV196 } from '../src/tantalus-level-layout-v196.js';

const overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8, `${a} != ${b}`);
const room = HUB_DECKS[3].rooms.find(room => room.id === 'dropship-hangar');
const geometry = buildHubTraversalGeometryV87(3);
const options = { ...geometry, doors: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, 3) };
const rooms = [...HUB_DECKS.flatMap(deck => deck.rooms), ...HUB_ANNEXES_V137.map(getHubAnnexRuntimeGeometryV139)];
function optionsFor(space) {
  const deck = HUB_DECKS.findIndex(deck => deck.rooms.includes(space));
  return deck < 0 ? { ladders: space.ladders, platforms: space.platforms, vents: space.vents }
    : { ...buildHubTraversalGeometryV87(deck), doors: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, deck) };
}
function canvas() {
  let depth=0,path=[];const fills=[],clips=[],labels=[];
  const ctx=new Proxy({save(){depth++;},restore(){assert.ok(depth>0);depth--;},beginPath(){path=[];},
    rect(...b){path.push(b);},clip(rule){clips.push({path:structuredClone(path),rule});},
    fillRect(...b){fills.push({bounds:b,color:ctx.fillStyle});},fillText(...args){labels.push(args);},
    measureText(text){return {width:text.length*6};}}, {get:(object,key)=>key in object?object[key]:()=>{}});
  return {ctx,fills,clips,labels,balanced(){assert.equal(depth,0);}};
}

test('the authored service-wall allocation is local, immutable and retains source dimensions, purposes and saved content IDs', () => {
  const before=structuredClone(HUB_ROOM_BATCH_DETAILS_V168), enrichedBefore=structuredClone(HUB_ROOM_ENRICHMENT_V177);
  assert.deepEqual(Object.keys(TANTALUS_LEVEL_LAYOUT_V196),['schema','dropship-hangar']);
  assert.ok(Object.isFrozen(getTantalusLevelLayoutV196(room).batch['T168-E02'].bounds));
  const revised=reviseTantalusBatchEntriesV196(room,HUB_ROOM_BATCH_DETAILS_V168);
  const enrichment=reviseTantalusEnrichmentEntriesV196(room,HUB_ROOM_ENRICHMENT_V177);
  assert.deepEqual(revised.filter((entry,i)=>entry!==HUB_ROOM_BATCH_DETAILS_V168[i]).map(entry=>entry.id),['T168-E02','T168-E03']);
  assert.deepEqual(enrichment.filter((entry,i)=>entry!==HUB_ROOM_ENRICHMENT_V177[i]).map(entry=>entry.id),['T177-E01','T177-E02']);
  for(const entry of revised){const old=before.find(item=>item.id===entry.id);for(const key of ['id','roomId','kind','purpose','mount','sector'])assert.equal(entry[key],old[key]);assert.equal(entry.bounds.w,old.bounds.w);assert.equal(entry.bounds.h,old.bounds.h);}
  const ledger=JSON.parse(readFileSync(new URL('../docs/forge/xeno-trials/batch100-v168.json',import.meta.url)));
  assert.deepEqual(ledger.entries,HUB_ROOM_BATCH_DETAILS_V168);assert.deepEqual(HUB_ROOM_BATCH_DETAILS_V168,before);assert.deepEqual(HUB_ROOM_ENRICHMENT_V177,enrichedBefore);
  const foreign={id:'foreign'},unchanged={legacySupplyOverrides:{test:{x:17}}},bounds={x:1,y:190,w:260,h:40};
  assert.equal(getTantalusLevelLayoutV196(foreign),null);assert.equal(getTantalusLevelOptionsV196(foreign,unchanged),unchanged);
  assert.equal(getTantalusRoomPlaqueBoundsV196(foreign,bounds),bounds);assert.equal(reviseTantalusBatchEntriesV196(foreign,before),before);
  const configured=getTantalusLevelOptionsV196(room,unchanged);assert.equal(configured.legacySupplyOverrides.test,unchanged.legacySupplyOverrides.test);
  for(const role of Object.keys(getTantalusLevelLayoutV196(room).supplies))assert.equal(configured.legacySupplyOverrides[role].y,250);
  assert.deepEqual(unchanged,{legacySupplyOverrides:{test:{x:17}}});
});

test('the live35-space composition readmits exactly the hydraulic and battery roles without losing any other batch or enrichment installation', () => {
  let batch=0,enrichment=0;
  for(const space of rooms){
    const before=structuredClone(space),composition=getHubRoomLifePlanV136(space,optionsFor(space));
    assert.deepEqual(composition.batchDetailsV168.omitted,[],space.id);assert.deepEqual(composition.enrichmentV177.omitted,[],space.id);
    batch+=composition.batchDetailsV168.items.length;enrichment+=composition.enrichmentV177.items.length;
    assert.equal(composition.spatial.reservations.some(item=>item.allocationOwnerV196),false,space.id);
    assert.deepEqual(space,before);
  }
  assert.equal(rooms.length,35);assert.equal(batch,HUB_ROOM_BATCH_DETAILS_V168.length);assert.equal(batch,100);assert.equal(enrichment,HUB_ROOM_ENRICHMENT_V177.length);assert.equal(enrichment,100);
  const composition=getHubRoomLifePlanV136(room,options);
  assert.deepEqual(composition.batchDetailsV168.items.map(item=>({id:item.id,bounds:item.bounds})),[
    {id:'T168-E01',bounds:{x:244,y:190,w:80,h:56}},
    {id:'T168-E02',bounds:{x:632,y:190,w:80,h:56}},
    {id:'T168-E03',bounds:{x:724,y:190,w:80,h:56}}
  ]);
  assert.deepEqual(composition.enrichmentV177.items.map(item=>({id:item.id,bounds:item.bounds})),[
    {id:'T177-E01',bounds:{x:816,y:194,w:40,h:24}}, {id:'T177-E02',bounds:{x:888,y:194,w:40,h:24}}
  ]);
  const retained=[['ground-support-kit',630,72,59.91724137931035],['flight-checklists',710,80,57.47899159663866],['gantry-service-tools',794,72,59.91724137931035]];
  for(const [role,x,w,h]of retained){const item=composition.items.find(item=>item.role===role);assert.ok(item,role);assert.equal(item.x,x);assert.equal(item.y,250);near(item.w,w);near(item.h,h);assert.equal(item.support,'rear-wall');assert.equal(item.collidable,false);assert.equal(item.interactive,false);assert.ok(hubSpatialPlacementClearV136(item,composition.spatial,{margin:3}),role);assert.equal(composition.supplies.find(item=>item.role===role),item);}
  assert.ok(composition.items.some(item=>item.role==='hangar-fire-safety'));
  const clearLeftLamp=composition.items.filter(item=>item.kind==='lamp'&&item.role==='flight-safety');
  assert.equal(clearLeftLamp.length,1);near(clearLeftLamp[0].x,450.8);assert.equal(clearLeftLamp[0].y,191);
  assert.ok(composition.legacyOmissionsV138.some(item=>item.kind==='vent'&&item.reservations.includes('allocated-passive-work-bay')),'The old decorative vent cannot occupy the newly allocated equipment bay.');
});

test('temporary work-bay allocation blocks eager legacy fill, is idempotent and disappears before independent native admission', () => {
  const spatial=getHubSpatialPlanV136(room,{...options,platforms:[]}),before=structuredClone(spatial);
  const allocated=reserveTantalusLevelWorkBayV196(room,spatial),again=reserveTantalusLevelWorkBayV196(room,allocated);
  assert.deepEqual(again,allocated);assert.deepEqual(spatial,before);
  const slots=allocated.reservations.filter(item=>item.allocationOwnerV196);
  assert.deepEqual(slots.map(item=>({id:item.installationId,x:item.x,y:item.y,w:item.w,h:item.h})),[
    {id:'T168-E02',x:632,y:190,w:80,h:56},{id:'T168-E03',x:724,y:190,w:80,h:56}]);
  const oldVent={x:702.5,y:208,w:125,h:25};
  assert.equal(hubSpatialPlacementClearV136(oldVent,spatial,{margin:3}),true);
  assert.equal(hubSpatialPlacementClearV136(oldVent,allocated,{margin:3}),false);
  const composition=getHubRoomLifePlanV136(room,options),revised=reviseTantalusLevelCompositionV196(room,{...composition,spatial:allocated});
  assert.equal(revised.spatial.reservations.some(item=>item.allocationOwnerV196),false);
  assert.deepEqual(revised.spatial.reservations,reviseTantalusLevelSpatialV196(room,spatial).reservations);
  const critical=spatial.reservations.filter(item=>item.role!=='room-sign');
  for(const reservation of critical)assert.ok(revised.spatial.reservations.includes(reservation),'No real reservation may be stripped with the temporary allocation.');
  const invalid={...HUB_ROOM_BATCH_DETAILS_V168.find(item=>item.id==='T168-E02'),bounds:{x:90,y:190,w:80,h:56}};
  assert.equal(getHubRoomBatchDetailPlanV168(room,composition,{entries:[invalid]}).items.length,0,'Explicit invalid editor/test data is never repaired by a default-entry revision.');
  const badSensor={...HUB_ROOM_ENRICHMENT_V177.find(item=>item.id==='T177-E02'),bounds:{x:940,y:194,w:40,h:24}};
  assert.equal(getHubRoomEnrichmentPlanV177(room,composition,{...options,entries:[badSensor]}).items.length,0);
});

test('native portal stiles, ladder openings, steel faces and the104px underpass remain clear of all upper-wall equipment', () => {
  const high=geometry.platforms.find(item=>item.id==='hangar-observation'),low=geometry.platforms.find(item=>item.id==='hangar-maintenance-alcove-v133');
  assert.deepEqual([high.x,high.y,high.w,high.h],[70,316,1210,20]);assert.deepEqual([low.x,low.y,low.w,low.h],[980,440,300,20]);
  assert.equal(low.y-high.y-high.h,104);assert.equal(low.y-high.y-high.h-92,12);
  assert.deepEqual(geometry.ladders.filter(item=>item.roomId===room.id).map(({id,x,top,bottom,w})=>({id,x,top,bottom,w})),[
    {id:'hangar-observation-link',x:160,top:316,bottom:624,w:48},{id:'hangar-maintenance-access-v133',x:988,top:440,bottom:624,w:44}]);
  assert.deepEqual(geometry.vents.filter(item=>item.roomId===room.id).map(({id,x,y,w,h})=>({id,x,y,w,h})),[{id:'hangar-vent',x:90,y:258,w:132,h:58}]);
  const circulation=getHubCirculationPlanV137(high,{...options,room});assert.ok(circulation.openings.some(opening=>opening.left===126&&opening.right===194));
  const composition=getHubRoomLifePlanV136(room,options),all=[...composition.items.map(item=>({x:item.x,y:item.y,w:item.w,h:item.h})),...composition.batchDetailsV168.items.map(item=>item.clearanceBounds),...composition.enrichmentV177.items.map(item=>item.clearanceBounds)];
  const native=Object.create(NativeAnnexHub.prototype);Object.assign(native,{state:{deck:3},v51Platforms:geometry.platforms,currentRoom:()=>room,isAnnexActiveV71:()=>false});
  const annexes=native.parentAnnexesForRoomV137(room.id);assert.deepEqual(annexes.map(item=>item.id).sort(),['arrival-airlock','frontier-civil-counter']);
  const mounts=annexes.map(annex=>getTantalusDoorMountV193(room,native.hubDoorPairV142(annex).parent));
  assert.equal(mounts.flatMap(mount=>mount.stiles).length,4);
  for(const mount of mounts){
    assert.equal(mount.standingY,624);assert.equal(mount.projectionDxPerY,0);
    for(const bounds of [mount.opening,mount.header,...mount.stiles])for(const fitting of all)assert.equal(overlap(bounds,fitting),false,'Real door frame or aperture intersects equipment.');
    const paint=canvas();drawTantalusDoorMountV193(paint.ctx,mount,{phase:'front'});paint.balanced();
    assert.ok(paint.clips.some(clip=>clip.rule==='evenodd'&&clip.path.some(b=>b[0]===mount.target.x&&b[1]===mount.target.y&&b[2]===mount.target.w&&b[3]===mount.target.h)),'The native moving aperture is actually cut out of the front surround.');
  }
  for(const item of composition.batchDetailsV168.items){
    const reserved=[...composition.spatial.reservations,...composition.items,...composition.serviceDetailsV165.items.map(item=>item.clearanceBounds)];
    assert.ok(reserved.every(bounds=>!overlap(item.clearanceBounds,bounds)),item.id);
  }
});

test('actual plaque and room painters use the new wall allocation with loaded and pending images', () => {
  const plaque=canvas(),bounds=getHubRoomPlaqueBoundsV134(room),layout=getTantalusLevelLayoutV196(room);
  assert.deepEqual(bounds,{x:510,y:132,w:260,h:40});assert.equal(drawHubRoomPlaqueV134(plaque.ctx,room).bounds.y,132);plaque.balanced();
  assert.ok(bounds.y>=layout.plaque.supportBounds.y&&bounds.y+bounds.h<=layout.plaque.supportBounds.y+layout.plaque.supportBounds.h);
  assert.ok(plaque.fills.some(item=>item.bounds.join(',')==='510,132,260,40'));
  const images=new Map([HUB_PROP_ATLAS_V136,HUB_FURNISHING_ATLAS_V137].map(atlas=>[atlas.asset,{complete:true,naturalWidth:atlas.width,naturalHeight:atlas.height}]));
  const paint=canvas(),report=drawHubRoomLifeV136(paint.ctx,room,{...options,images});paint.balanced();
  assert.deepEqual(report.batchDetailsV168.painted.map(item=>item.id),['T168-E01','T168-E02','T168-E03']);
  assert.deepEqual(report.batchDetailsV168.omitted,[]);assert.deepEqual(report.enrichmentV177.omitted,[]);
  for(const {x,y,w,h}of Object.values(layout.batch).map(pose=>pose.bounds)){
    assert.ok(paint.clips.some(clip=>clip.path.some(b=>b.join(',')===[x-4,y-4,w+8,h+8].join(','))));
    assert.ok(paint.fills.some(item=>item.bounds.join(',')===[x+5,y-2,3,h+4].join(',')),'The real native wall bracket follows the relocated equipment.');
  }
  const pending=canvas(),pendingReport=drawHubRoomLifeV136(pending.ctx,room,options);pending.balanced();
  assert.deepEqual(pendingReport.batchDetailsV168.painted.map(item=>item.id),['T168-E01','T168-E02','T168-E03']);
  assert.deepEqual(pendingReport.batchDetailsV168.omitted,[]);assert.equal(pendingReport.reservations.some(item=>item.allocationOwnerV196),false);
});
