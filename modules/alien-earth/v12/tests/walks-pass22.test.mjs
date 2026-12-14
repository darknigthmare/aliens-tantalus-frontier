import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { EARTH_DATA } from '../src/alien-earth-data.js';
import { newState, blocked, ROOM_BY_ID, sanitizeSave } from '../src/alien-earth-core.js';
import { EARTH_SPEAKERS_V18 } from '../src/alien-earth-gestures-pass18.js';
import { EarthGuidedEngineV21 as Engine, EARTH_SPEAKER_WALKS_V22 as routes,
  sanitizeGuidedSaveV21 as read } from '../src/alien-earth-guides-pass21.js';
import { EARTH_RASTER_ASSETS_V12 as assets, resetEarthRasterV12, getEarthRasterDiagnosticsV12 }
  from '../src/alien-earth-raster-v12.js';
import { EarthRenderer } from '../src/alien-earth-renderer.js';

function start(room,side=-1){
  const s=newState(),r=ROOM_BY_ID[room];
  s.room=room;s.chapter=EARTH_DATA.chapters.findIndex(c=>c.id===r.chapter);
  s.completed=EARTH_DATA.chapters.slice(0,s.chapter).flatMap(c=>c.goals);
  Object.assign(s.player,{x:r.task.x+side*63,z:r.task.z});
  return new Engine(s);
}
function begin(e,choice=0){
  assert.equal(e.speakerActor,null);
  assert.equal(e.interact().id,e.room.task.id);
  assert.equal(e.resolveDialog(choice),true);
  assert.ok(e.speakerActor);
}
function resume(e){
  const raw=JSON.stringify(e.snapshot()),copy=read(raw);
  assert.deepEqual(new Engine(copy).speakerActor,e.speakerActor);
  assert.equal(JSON.stringify(e.snapshot()),raw);
  return new Engine(raw);
}

test('Each speaker keeps the chapter, task, room, role and exact outfit of the existing conversation',()=>{
  assert.deepEqual(routes.map(r=>r.costume),['sylvia','arthur','curly-neverland','boy']);
  for(const r of routes){
    const room=ROOM_BY_ID[r.room];
    assert.equal(EARTH_DATA.speakerRoles[room.task.speaker],r.role);
    const {room:id,task,chapter,costume}=r;
    assert.deepEqual({room:id,task,chapter,costume},EARTH_SPEAKERS_V18[r.role]);
    assert.equal(r.task,room.task.id);assert.equal(r.sheet,costume+'-relay');
    assert.equal(assets[r.sheet].frames.length,8);
    for(let x=r.x-r.left;x<=r.x+r.right;x++){
      assert.equal(blocked(room,x,r.z),false);
      assert.ok(room.portals.every(p=>Math.abs(p.z-r.z)>31||Math.abs(p.x-x)>86));
    }
  }
});

for(const r of routes)for(const side of [-1,1])test(r.room+' · '+r.costume+' · speaker steps away from '+side+' and returns to the same mark',()=>{
  let e=start(r.room,side);
  const choice=side===1?1:0,player={...e.player};
  const rewards=e.state.completed.length;
  assert.equal(e.resolveDialog(choice),false);
  assert.equal(e.interact().id,r.task);
  assert.equal(e.resolveDialog(2),false);
  e.update(.04,{});
  assert.equal(e.speakerActor,null);
  e.cancelInteraction();
  begin(e,choice);
  assert.equal(e.resolveDialog(1-choice),false);
  assert.deepEqual(e.state.choices,{[r.task]:choice});
  assert.equal(e.nearestInteraction()?.id===r.task,false);
  const frames=new Set(),directions=new Set(),phases=new Set();
  let x=r.x;
  for(let i=0;e.speakerActor&&i<200;i++){
    const a=e.speakerActor;
    assert.equal(a.z,r.z);assert.equal(a.costume,r.costume);
    assert.equal(blocked(e.room,a.x,a.z),false);
    assert.ok((a.x-r.x)*side<=0);
    assert.ok(Math.abs(a.x-x)<=r.speed*.035+.00001);
    const phase=!a.moving?'look':a.facing===side?'return':'out';
    if(!phases.has(phase)){
      phases.add(phase);e=resume(e);
      const pose=e.speakerActor;
      e.restartCheckpoint();
      assert.deepEqual(e.speakerActor,pose);
    }
    if(a.moving){
      directions.add(a.facing);
      frames.add((a.facing>0?4:0)+Math.floor(a.distance/30)%4);
    }else{
      assert.equal(a.x,r.x+(side===1?-r.left:r.right));assert.equal(a.facing,side);
    }
    assert.equal(e.guideActor,null);
    x=a.x;e.update(.035,{});
  }
  assert.deepEqual([...phases],['out','look','return']);
  assert.deepEqual([...directions],[-side,side]);
  assert.equal(frames.size,8);assert.ok(Math.abs(r.x-x)<=r.speed*.035+.00001);
  assert.equal(e.speakerActor,null);assert.ok(!Object.hasOwn(e.snapshot(),'speakerWalkV22'));
  assert.equal(e.player.x,player.x);assert.equal(e.player.z,player.z);
  assert.equal(e.state.completed.length,rewards+1);
  assert.equal(e.state.completed.filter(id=>id===r.task).length,1);
  assert.equal(resume(e).speakerActor,null);
});

test('Optional speaker state rejects invalid clock, task, direction, choice and room without changing old saves',()=>{
  const e=start('R01');
  assert.deepEqual(read(e.snapshot()),sanitizeSave(e.snapshot()));
  begin(e);
  const raw=e.snapshot(),step=raw.speakerWalkV22;
  for(const row of [null,[],{}, {...step,task:'AE-21'},{...step,facing:0},{...step,elapsed:-1},
    {...step,elapsed:99},{...step,elapsed:Infinity},{...step,elapsed:NaN},{...step,elapsed:'0'}]){
    assert.throws(()=>read({...raw,speakerWalkV22:row}),/Marche/);
  }
  for(const patch of [{completed:[]},{choices:{}},{room:'R02'}]){
    assert.throws(()=>new Engine({...raw,...patch}),/Marche/);
  }
  assert.deepEqual(read({...raw,speakerWalkV22:{...step,x:99999,costume:'kirsh'}}).speakerWalkV22,step);
  delete raw.speakerWalkV22;
  assert.equal(new Engine(raw).speakerActor,null);
});

test('Going through the R01 door ends the walk and a later visit cannot play it twice',()=>{
  const e=start('R01');
  begin(e);e.update(.05,{x:1});
  assert.ok(e.player.x>e.room.task.x-63);
  const door=e.room.portals.find(d=>d.to==='R02');
  Object.assign(e.player,{x:door.x,z:door.z});
  e.interact();assert.equal(e.room.id,'R02');assert.equal(e.speakerActor,null);
  e.enter('R01');assert.equal(e.speakerActor,null);
  assert.equal(e.state.choices['AE-01'],0);
  assert.equal(resume(e).speakerActor,null);
});

test('Only Kavalier walks after AE-31, and the Wendy monologue never spawns a second Wendy',()=>{
  const e=start('R31');
  const g=e.room.archive;
  Object.assign(e.player,{x:g.x,z:g.z});e.interact();
  assert.equal(e.callGuide(g.id),true);
  assert.ok(e.guideActor);e.update(.05,{});
  Object.assign(e.player,{x:e.room.task.x-63,z:e.room.task.z});begin(e);
  assert.equal(e.speakerActor.costume,'boy');assert.equal(e.guideActor,null);
  const reloaded=resume(e);
  assert.deepEqual(reloaded.state.guidesV21,e.state.guidesV21);
  const w=start('R32');w.interact();assert.equal(w.resolveDialog(0),true);
  assert.equal(w.speakerActor,null);
});

test('The campaign renderer uses the two source profiles, never a reflected or sliding still',()=>{
  // Explicit loader and recording canvas doubles. Chromium tests real decoding.
  class Sheet {
    set src(url){
      this.id=url.split('/').at(-1).replace(/\.png$/,'');
      this.complete=true;
      this.naturalWidth=assets[this.id].width;this.naturalHeight=assets[this.id].height;
      this.onload();
    }
  }
  const seen=[];
  const ctx=new Proxy({drawImage(image){seen.push(image.id);}},{
    get(target,key){return target[key]??(()=>{});}
  });
  const renderer=new EarthRenderer({getContext:()=>ctx});
  try{
    for(const route of routes){
      resetEarthRasterV12({ImageCtor:Sheet,inline:{},baseURI:'https://example.invalid/'});
      const e=start(route.room);
      begin(e);const ids=new Set();
      while(e.speakerActor){
        const a=e.speakerActor,original=JSON.stringify(e.state);
        seen.length=0;renderer.task(e);
        assert.equal(seen.length,1);
        assert.equal(seen[0],a.moving?route.sheet:route.costume+'-idle');
        const draw=getEarthRasterDiagnosticsV12().assets.find(v=>v.id===seen[0]).lastDraw;
        assert.equal(draw.x,a.x);assert.equal(draw.y,renderer.foot(a.z));
        assert.equal(draw.usage,'campaign:'+route.costume+(a.moving?'':':idle'));
        if(a.moving){
          assert.equal(draw.facing,1);assert.equal(draw.frame>=4,a.facing===1);ids.add(draw.frame);
        }
        assert.equal(JSON.stringify(e.state),original);
        e.update(.045,{});
      }
      assert.equal(ids.size,8);
    }
  }finally{resetEarthRasterV12();}
});

test('The receipt reuses four existing movement sheets, covers the 26 relay outfits and admits no new PNG',()=>{
  const doc=id=>JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/'+id+'.json',import.meta.url)));
  const inventory=doc('inventory'),prev=doc('PASS21_20261214'),next=doc('PASS22_20261214');
  assert.deepEqual(next.before,prev.after);
  assert.deepEqual(next.after,{...prev.after,campaignWalkCostumes:26});
  assert.deepEqual(inventory.pass22_20261214.campaignWalks,next.walks);
  const prior=new Set(['wendy','joe',...prev.guides.map(g=>g.costume)]);
  assert.equal(prior.size,next.before.campaignWalkCostumes);
  for(const r of routes){
    const record=next.walks.find(w=>w.costume===r.costume);
    assert.equal(record.sheet,r.sheet);assert.equal(record.task,r.task);assert.equal(record.room,r.room);
    assert.equal(record.sheetPath,'modules/alien-earth/v12/'+assets[r.sheet].path);
    const file=readFileSync(new URL('../'+assets[r.sheet].path,import.meta.url));
    assert.equal(createHash('sha256').update(file).digest('hex'),record.sheetSha256);
    assert.deepEqual(record.observedFrameOrder,[4,5,6,7,0,1,2,3]);
    assert.equal(prior.has(r.costume),false);prior.add(r.costume);
  }
  assert.deepEqual(prior,new Set(prev.relays.map(x=>x.costume)));
});
