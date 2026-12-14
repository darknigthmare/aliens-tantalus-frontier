import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { EARTH_DATA } from '../src/alien-earth-data.js';
import { newState, blocked, ROOM_BY_ID, SAVE_KEY, sanitizeSave } from '../src/alien-earth-core.js';
import { persistEarthProgress } from '../src/alien-earth-storage-v2.js';
import { EARTH_RASTER_ASSETS_V12 as assets } from '../src/alien-earth-raster-v12.js';
import { EARTH_FIELD_RECORDS_V12 } from '../src/alien-earth-records-pass12.js';
import { EarthGuidedEngineV21 as Engine, EARTH_GUIDES_V21 as guides, earthMorrowStepV21 as step,
  guideCaptionV21 as caption, sanitizeGuidedSaveV21 as read } from '../src/alien-earth-guides-pass21.js';

function start(g){
  const s=newState(),r=ROOM_BY_ID[g.room];
  s.room=r.id;s.chapter=EARTH_DATA.chapters.findIndex(c=>c.id===r.chapter);
  s.completed=EARTH_DATA.chapters.slice(0,s.chapter).flatMap(c=>c.goals);
  Object.assign(s.player,{x:r.archive.x,z:r.archive.z});
  const e=new Engine(s);
  assert.equal(e.character.id,EARTH_DATA.chapters[s.chapter].pov);
  return e;
}
function walk(e,condition,input={}){
  for(let i=0;i<500&&!condition();i++){
    e.update(.025,input);
    assert.equal(blocked(e.room,e.player.x,e.player.z),false);
    const a=e.guideActor;
    if(a)assert.equal(blocked(e.room,a.x,a.z),false);
  }
  assert.ok(condition(),e.room.id);
}
function saved(e){
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  const bytes=persistEarthProgress(storage,e.snapshot(),null);
  assert.equal(storage.getItem(SAVE_KEY),bytes);
  assert.throws(()=>persistEarthProgress(storage,e.snapshot(),null),{code:'EARTH_SAVE_CONFLICT'});
  const restored=new Engine(read(bytes));
  assert.deepEqual(restored.guideStep,e.guideStep);
  assert.deepEqual(restored.guideActor,e.guideActor);
  assert.deepEqual(restored.state.archives,e.state.archives);
  assert.deepEqual(restored.state.completed,e.state.completed);
  return restored;
}

test('Campaign roles keep their exact archive, task, outfit and underlying sheet',()=>{
  const inv=JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/inventory.json',import.meta.url)));
  assert.equal(guides.length,20);
  assert.equal(guides.filter(g=>g.mode==='companion').length,18);
  assert.deepEqual(guides.filter(g=>g.mode==='player').map(g=>g.role),['morrow']);
  assert.deepEqual(guides.filter(g=>g.mode==='transmission').map(g=>g.role),['yutani']);
  assert.equal(new Set(guides.map(g=>g.room)).size,20);
  for(const g of guides){
    const record=EARTH_FIELD_RECORDS_V12.find(r=>r.role===g.role);
    assert.equal(g.archive,record.archive);assert.equal(g.room,record.room);
    assert.equal(g.task,ROOM_BY_ID[g.room].task.id);
    assert.equal(g.sheet,g.role+'-relay');assert.equal(assets[g.sheet].frames.length,8);
    assert.ok(inv.characters.find(c=>c.id===g.role).movementSheets.includes(g.sheet));
    if(g.mode==='player')continue;
    assert.ok(g.fr&&g.en&&g.fr!==g.en);
    assert.ok(g.start-g.meet>=120&&g.end-g.meet>=120);
    for(let x=g.meet;x<=Math.max(g.end,g.start);x++)assert.equal(blocked(ROOM_BY_ID[g.room],x,g.z),false);
  }
});

for(const g of guides.filter(row=>row.mode!=='player'))test(g.room+' · '+g.role+' · actual walk, contact, follow, save, resume and objective',()=>{
  let e=start(g);
  assert.equal(e.guideActor,null);assert.equal(e.localGuide,null);
  assert.equal(e.callGuide(g.archive),false);
  e.interact();
  assert.equal(e.guideActor,null);
  assert.equal(e.callGuide('AR-00'),false);
  assert.equal(e.callGuide(g.archive),true);
  assert.equal(e.callGuide(g.archive),false);
  const initial=e.guideStep.x;
  e.update(.04,{});assert.ok(e.guideStep.x<initial);
  e=saved(e);
  if(g.room==='R02')walk(e,()=>e.player.x>=551,{x:1});
  walk(e,()=>e.player.z>=163,{z:1});
  walk(e,()=>e.guideAction==='meeting');
  assert.equal(e.guideStep.phase,'meeting');
  assert.match(caption(e,false),/Suivre/);assert.match(caption(e,true),/Follow/);
  if(g.mode==='transmission')assert.match(caption(e,true),/Transmission/);
  assert.equal(e.interact(),true);
  assert.equal(e.guideAction,null);
  e.update(.025,{});assert.equal(e.guideActor.facing,1);
  assert.ok(e.guideActor.x>g.meet);e=saved(e);
  walk(e,()=>e.player.x>=g.end-60,{x:1});
  walk(e,()=>e.guideAction==='arrival');
  assert.equal(e.guideStep.x,g.end);assert.equal(e.interact(),true);
  assert.equal(e.state.journal.at(-1).type,'guide');
  assert.equal(e.guideStep.phase,'charted');assert.equal(e.guideActor,null);
  assert.match(caption(e,true),new RegExp(g.task));
  e=saved(e);e.restartCheckpoint();assert.equal(e.guideStep.phase,'charted');
  assert.equal(e.state.journal.filter(j=>j.type==='guide').length,1);
  assert.equal(e.state.completed.includes(g.task),false);assert.equal(e.callGuide(g.archive),false);
  assert.deepEqual(e.state.archives,[g.archive]);
  // Existing task interactions retain their own reach and completion rules.
  Object.assign(e.player,{x:e.room.task.x,z:e.room.task.z});
  assert.equal(e.guideAction,null);assert.equal(e.nearestInteraction().id,g.task);
  assert.equal(e.completeGoal(g.task),true);
  assert.equal(e.localGuide,null);assert.equal(e.guideActor,null);
  assert.equal(caption(e,false),'');
  saved(e);
});

test('No duplicate Morrow, no running, static, low-passage or teleport walk',()=>{
  const e=start(guides.find(g=>g.role==='morrow')),tracks=new WeakMap();
  e.interact();assert.equal(e.localGuide,null);assert.equal(e.guideActor,null);
  assert.equal(step(tracks,e,false),null);
  e.update(.04,{x:1});const walk=step(tracks,e,false);
  assert.ok(walk.moving&&walk.facing===1);assert.equal(step(tracks,e,false),walk);
  e.update(.04,{x:-1});assert.equal(step(tracks,e,false).facing,-1);
  e.update(.04,{x:1,sprint:true});assert.equal(step(tracks,e,false),null);
  e.update(.04,{x:1,crouch:true});assert.equal(step(tracks,e,false),null);
  e.update(.04,{x:1});assert.equal(step(tracks,e,true),null);
  e.update(.04,{x:1});e.player.x+=200;assert.equal(step(tracks,e,false),null);
  e.update(.04,{});assert.equal(step(tracks,e,false),null);
  e.loadRoom('R53');assert.equal(step(tracks,e,false),null);
});

test('Caller may return to the terminal, postpone assistance and revisit a suspended room',()=>{
  const g=guides.find(g=>g.room==='R11');
  const e=start(g);
  e.interact();assert.equal(e.guideAction,'call');e.interact();
  walk(e,()=>e.guideStep.phase==='meeting');
  assert.equal(e.guideAction,'meeting');e.interact();
  for(let i=0;i<70;i++)e.update(.05,{});
  assert.equal(e.guideActor.moving,false);assert.ok(e.guideActor.x<=e.player.x+230);
  const prior=e.guideActor.x;
  const door=e.room.portals.find(d=>d.to==='R10');
  assert.deepEqual(door.requires,['AE-10']);
  e.state.completed.push('AE-10');
  Object.assign(e.player,{x:door.x,z:door.z});
  assert.equal(e.guideAction,null);e.interact();assert.equal(e.room.id,'R10');
  assert.equal(e.guideActor,null);
  for(let i=0;i<25;i++)e.update(.05,{});
  assert.equal(e.state.guidesV21.R11.x,prior);
  const back=e.room.portals.find(d=>d.to==='R11');
  Object.assign(e.player,{x:back.x,z:back.z});
  assert.deepEqual(back.requires,door.requires);
  e.interact();assert.equal(e.room.id,'R11');assert.equal(e.guideActor.x,prior);
  saved(e);
});

test('Old V11 snapshots survive untouched and corrupt optional guides are rejected',()=>{
  const old=newState();assert.deepEqual(read(old),sanitizeSave(old));
  const e=start(guides[0]);e.interact();e.callGuide(e.room.archive.id);
  const s=e.snapshot(),x=e.guideStep.x;
  for(const value of [null,[],{R99:{}},{R02:null},{R02:{phase:'wrong',x}},{R02:{phase:'meeting',x}},
    {R02:{phase:'lead',x:NaN}},{R02:{phase:'charted',x}},{R02:{phase:'approach',x:0}},
    {R20:{phase:'lead',x:600}}]){
    assert.throws(()=>read({...s,guidesV21:value}),/accompagnateurs/);
  }
  assert.throws(()=>read({...s,archives:[]}),/accompagnateurs/);
  assert.throws(()=>read({...s,visited:['R01'],room:'R01'}),/accompagnateurs/);
  assert.throws(()=>read('{'),/JSON/);
});
