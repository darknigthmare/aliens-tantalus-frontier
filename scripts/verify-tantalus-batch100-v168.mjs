import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HUB_DECKS, HUB_WORLD } from '../src/hub-game.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { HUB_ANNEXES_V137 } from '../src/hub-annex-registry-v137.js';
import { getHubAnnexRuntimeGeometryV139 } from '../src/hub-annex-runtime-geometry-v139.js';
import { getHubRoomLifePlanV136, drawHubRoomLifeV136 } from '../src/hub-room-life-v136.js';
import { HUB_ROOM_BATCH_DETAILS_V168, HUB_BATCH_SECTORS_V168,
  getHubRoomBatchDetailPlanV168, drawHubRoomBatchDetailsV168 } from '../src/hub-room-batch-details-v168.js';
import { HUB_PROP_ATLAS_V136 } from '../src/hub-prop-atlas-v136.js';
import { HUB_FURNISHING_ATLAS_V137 } from '../src/hub-furnishing-atlas-v137.js';
import { getHubDropshipHangarPlacementV139 } from '../src/hub-dropship-hangar-art-v139.js';

const rooms = [...HUB_DECKS.flatMap(deck => deck.rooms), ...HUB_ANNEXES_V137.map(getHubAnnexRuntimeGeometryV139)];
// Use the same traversal reservations as the live RoomLife wrapper. A bare
// room omits ladders, vent approaches and the native deck faces around them.
function optionsFor(room) {
  const deck = HUB_DECKS.findIndex(item => item.rooms.includes(room));
  if (deck < 0) return { doors: [], ladders: room.ladders || [], vents: room.vents || [], platforms: room.platforms || [] };
  const geometry = buildHubTraversalGeometryV87(deck);
  return { doors: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, deck),
    ladders: geometry.ladders, vents: geometry.vents,
    platforms: geometry.platforms.filter(platform => platform.x < room.xEnd && platform.x + platform.w > room.xStart) };
}
const overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
const ctx = () => {
  let depth=0;const draws=[];
  return new Proxy({draws, save(){depth++;},restore(){assert.ok(depth>0);depth--;},
    drawImage(...args){draws.push(args);},balanced(){assert.equal(depth,0);},
    measureText(text){return{width:text.length*6};}}, {get:(object,key)=>key in object?object[key]:()=>{}});
};
const images = new Map([HUB_PROP_ATLAS_V136,HUB_FURNISHING_ATLAS_V137].map(atlas => [atlas.asset,
  {complete:true,naturalWidth:atlas.width,naturalHeight:atlas.height,src:atlas.asset}]));
const reviewedHangarOmissions = [
  { id: 'T168-E02', kind: 'hydraulic-accumulator', bounds: { x: 640, y: 350, w: 80, h: 56 }, reason: 'existing-reservation', conflicts: ['parked-vehicle'] },
  { id: 'T168-E03', kind: 'battery-charger', bounds: { x: 800, y: 350, w: 80, h: 56 }, reason: 'existing-reservation', conflicts: ['parked-vehicle'] }
];

test('batch100 is exactly four authored25-installation sectors covering every existing ship compartment', () => {
  assert.equal(HUB_ROOM_BATCH_DETAILS_V168.length,100);
  assert.equal(new Set(HUB_ROOM_BATCH_DETAILS_V168.map(item=>item.id)).size,100);
  assert.equal(rooms.length,35);
  assert.deepEqual([...new Set(HUB_ROOM_BATCH_DETAILS_V168.map(item=>item.roomId))].sort(),rooms.map(room=>room.id).sort());
  assert.ok(new Set(HUB_ROOM_BATCH_DETAILS_V168.map(item=>item.kind)).size>=30);
  const ledger=JSON.parse(readFileSync(new URL('../docs/forge/xeno-trials/batch100-v168.json',import.meta.url)));
  assert.equal(ledger.installations,100);assert.equal(ledger.rooms,35);
  assert.deepEqual(ledger.entries,HUB_ROOM_BATCH_DETAILS_V168);
  for(const entries of Object.values(HUB_BATCH_SECTORS_V168)){
    assert.equal(entries.length,25);assert.ok(new Set(entries.map(item=>item.kind)).size>=8);
    for(const item of entries){assert.equal(item.mount,'rear-wall');assert.ok(item.purpose.length>8);assert.ok(item.note.length>10);}
  }
});

test('all100 active placements pass native admission after the explicit V196 service-wall reorganization', () => {
  let admitted=0;
  for(const room of rooms){
    const before=JSON.stringify(room),composition=getHubRoomLifePlanV136(room,optionsFor(room)),plan=composition.batchDetailsV168;
    assert.ok(plan,room.id);assert.deepEqual(plan.omitted,[],room.id);
    if(room.id==='dropship-hangar')assert.deepEqual(plan.items.map(item=>({id:item.id,bounds:item.bounds})),[
      {id:'T168-E01',bounds:{x:244,y:190,w:80,h:56}},
      {id:'T168-E02',bounds:{x:632,y:190,w:80,h:56}},
      {id:'T168-E03',bounds:{x:724,y:190,w:80,h:56}}
    ]);
    else assert.ok(plan.items.length>=2&&plan.items.length<=4,room.id);
    admitted+=plan.items.length;
    assert.equal(plan.projection,composition.spatial.projection.kind);
    assert.equal(plan.projectionDxPerY,composition.spatial.projection.dxPerY);
    assert.equal(plan.interactive,false);assert.equal(plan.collidable,false);
    const reserved=[...composition.spatial.reservations,...composition.items,
      ...composition.workstationDetailsV139.items.map(item=>item.target),
      ...(composition.clinicalBayV139?.parts||[]).map(part=>part.bounds),
      ...(composition.serviceDetailsV165?.items||[]).map(item=>item.clearanceBounds)].filter(Boolean);
    for(const item of plan.items){
      assert.equal(item.support,'flush-rear-wall');assert.ok(item.bounds.y+item.bounds.h<=510);
      assert.ok(reserved.every(b=>!overlap(item.clearanceBounds,b)),item.id);
      assert.ok(plan.items.every(other=>other===item||!overlap(item.clearanceBounds,other.clearanceBounds)),item.id);
    }
    assert.equal(JSON.stringify(room),before);
  }
  assert.equal(admitted,100);
});

test('explicit unchanged V195 poses retain exactly the historical98 admissions, while only the immutable V139 reservation re-admits their old poses', () => {
  const room=rooms.find(room=>room.id==='dropship-hangar'),composition=getHubRoomLifePlanV136(room,optionsFor(room)),before=structuredClone(composition);
  const explicitHistorical=getHubRoomBatchDetailPlanV168(room,composition,{entries:HUB_ROOM_BATCH_DETAILS_V168});
  assert.deepEqual(explicitHistorical.omitted,reviewedHangarOmissions);
  assert.deepEqual(explicitHistorical.items.map(item=>item.id),['T168-E01']);
  const elsewhere=rooms.filter(item=>item!==room).reduce((sum,item)=>{
    const composed=getHubRoomLifePlanV136(item,optionsFor(item));
    const plan=getHubRoomBatchDetailPlanV168(item,composed,{entries:HUB_ROOM_BATCH_DETAILS_V168});
    assert.deepEqual(plan.omitted,[]);return sum+plan.items.length;
  },0);
  assert.equal(elsewhere+explicitHistorical.items.length,98);
  const historical=getHubDropshipHangarPlacementV139(room),b=historical.renderBounds;
  assert.deepEqual(historical.source,{x:48,y:83,w:2076,h:558});
  const oldReservation={x:b.x-12,y:b.y-12,w:b.w+24,h:b.h+24,role:'parked-vehicle'};
  const current=composition.spatial.reservations.find(item=>item.role==='parked-vehicle');
  assert.ok(current.y<oldReservation.y);
  for(const entry of reviewedHangarOmissions){
    const envelope={x:entry.bounds.x-4,y:entry.bounds.y-4,w:entry.bounds.w+8,h:entry.bounds.h+8};
    assert.equal(overlap(envelope,current),true,entry.id);assert.equal(overlap(envelope,oldReservation),false,entry.id);
  }
  const counterfactual={...composition,spatial:{...composition.spatial,reservations:composition.spatial.reservations.map(item=>item.role==='parked-vehicle'?oldReservation:item)}};
  const restored=getHubRoomBatchDetailPlanV168(room,counterfactual,{entries:HUB_ROOM_BATCH_DETAILS_V168});
  assert.deepEqual(restored.omitted,[]);
  assert.deepEqual(restored.items.map(item=>item.id),['T168-E01','T168-E02','T168-E03']);
  assert.deepEqual(restored.items.filter(item=>!explicitHistorical.items.some(old=>old.id===item.id)).map(item=>item.id),['T168-E02','T168-E03']);
  assert.equal(elsewhere+restored.items.length,HUB_ROOM_BATCH_DETAILS_V168.length);assert.equal(elsewhere+restored.items.length,100);
  assert.deepEqual(composition,before);
});

test('the real painter draws every admitted silhouette, keeps atlas aspect and records unavailable images as pending', () => {
  let total=0,bitmapDraws=0;
  for(const room of rooms){
    const options=optionsFor(room),composition=getHubRoomLifePlanV136(room,options),canvas=ctx(),before=JSON.stringify(composition.batchDetailsV168);
    const report=drawHubRoomBatchDetailsV168(canvas,composition.batchDetailsV168,{images});
    total+=report.painted.length;assert.equal(report.pending.length,0);assert.deepEqual(report.omitted,[]);
    for(const draw of canvas.draws){const [,sx,sy,sw,sh,x,y,w,h]=draw;assert.ok(sx>=0&&sy>=0&&x>=0&&y>=0);
      assert.ok(Math.abs(w/sw-h/sh)<1e-10);assert.ok(w<=sw&&h<=sh);bitmapDraws++;}
    canvas.balanced();assert.equal(JSON.stringify(composition.batchDetailsV168),before);
    const empty=ctx(),missing=drawHubRoomBatchDetailsV168(empty,composition.batchDetailsV168);
    assert.equal(missing.pending.length+missing.painted.length,report.painted.length);empty.balanced();
    const actual=drawHubRoomLifeV136(ctx(),room,{...options,images});assert.ok(actual.batchDetailsV168);
    assert.deepEqual(actual.batchDetailsV168.painted.map(item=>item.id),report.painted.map(item=>item.id));
  }
  assert.equal(total,100);assert.ok(bitmapDraws>=10);
});

test('bad wall placements and duplicate or unsupported installations are omitted explicitly without relocation', () => {
  const room=rooms.find(r=>r.id==='briefing'),composition=getHubRoomLifePlanV136(room,optionsFor(room));
  const source=HUB_ROOM_BATCH_DETAILS_V168.find(item=>item.roomId===room.id),start=composition.spatial.bounds.x;
  const reserved=composition.spatial.reservations.find(b=>b.w>40&&b.h>24);
  assert.ok(reserved);
  const variants=[{...source,id:'bad-floor',bounds:{...source.bounds,y:550}},
    {...source,id:'bad-existing',bounds:{x:reserved.x-start,y:reserved.y,w:60,h:40}},
    {...source,id:'bad-kind',kind:'unreviewed-furniture'},source,{...source}];
  const before=JSON.stringify(variants),plan=getHubRoomBatchDetailPlanV168(room,composition,{entries:variants});
  assert.equal(plan.items.length,1);assert.equal(plan.items[0].id,source.id);assert.equal(plan.omitted.length,4);
  assert.deepEqual(plan.items[0].bounds,{...source.bounds,x:start+source.bounds.x});
  assert.equal(JSON.stringify(variants),before);
});
