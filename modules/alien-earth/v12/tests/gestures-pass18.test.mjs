import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EARTH_DATA as data} from '../src/alien-earth-data.js';
import {EarthEngine,newState,ROOM_BY_ID} from '../src/alien-earth-core.js';
import {EARTH_GESTURE_SHEETS_V18 as sheets,EARTH_SPEAKERS_V18 as speakers,
  earthGestureFrameV18 as phase,earthCrouchMotionV18 as low,earthGestureStudiesV18 as studies,
  earthSpeakerV18 as speaker,earthGreetingV18 as greet,selectEarthGestureV18 as select} from '../src/alien-earth-gestures-pass18.js';
import {getEarthRasterPlacementV12 as place,resetEarthRasterV12 as reset,
  drawEarthRasterHumanV12 as draw,getEarthRasterDiagnosticsV12 as diagnostics} from '../src/alien-earth-raster-v12.js';

const read=name=>JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/'+name,import.meta.url)));
const manifest=read('manifest.json'),inventory=read('inventory.json'),ledger=read('generation-ledger.json');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const lowRooms=data.rooms.filter(r=>r.chapter==='C03');
function fixture(id,side=-1){
  const r=ROOM_BY_ID[id],s=newState();
  s.chapter=data.chapters.findIndex(c=>c.id===r.chapter);s.room=id;s.visited=[id];
  s.completed=data.chapters.slice(0,s.chapter).flatMap(c=>c.goals);
  if(r.duct){
    const hatch=r.portals.find(p=>p.hatchKey);
    s.completed=[...new Set([...s.completed,...(hatch.requires||[])])];
    s.ducts.opened.push(hatch.hatchKey);
  }
  s.player.x=r.task.kind==='talk'?r.task.x+side*63:550;
  s.player.z=r.task.kind==='talk'?r.task.z:r.mode==='SIDE'?125:174;
  return new EarthEngine(s);
}
afterEach(()=>reset());

test('The ten original RGBA sheets retain all forty frames, recipe, hash and source pose',()=>{
  const hashes=new Set();
  assert.equal(Object.keys(sheets).length,10);
  for(const asset of Object.values(sheets)){
    const row=manifest.assets.find(a=>a.id===asset.id);
    const entry=ledger.entries.find(a=>a.id===row.id);
    const source=manifest.references.find(r=>r.id===row.referenceKeys[0]);
    const bytes=readFileSync(new URL('../'+asset.path,import.meta.url));
    assert.equal(source.sha256,digest(readFileSync(new URL('../../../../'+source.path,import.meta.url))));
    assert.equal(digest(bytes),row.sha256);
    hashes.add(row.sha256);
    assert.equal(row.sha256,entry.sha256);
    assert.deepEqual(entry.refs,row.referenceKeys);
    assert.ok(entry.prompt.length>250);
    assert.equal(bytes[25],6);
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[asset.width,asset.height]);
    assert.deepEqual(row.frames,asset.frames);
    assert.equal(row.screenExact,false);
    assert.equal(row.sourcePixelsModifiedAfterGeneration,false);
    assert.equal(asset.frames.length,4);
    assert.ok(inventory.characters.find(c=>c.id===row.character).movementSheets.includes(asset.id));
    for(const [i,[x,y,w,h,ax,ay]] of asset.frames.entries()){
      const [bx,by,bw,bh]=row.frameAlpha128XYWH[i];
      assert.ok(x>=0&&y>=0&&x+w<=asset.width&&y+h<=asset.height);
      assert.ok(bx>=x&&by>=y&&bx+bw<=x+w&&by+bh<=y+h);
      assert.ok(ax>=bx&&ax<=bx+bw);
      assert.equal(ay,by+bh);
      for(const [xx,yy,ww,hh] of asset.frames.slice(0,i)){
        assert.ok(xx+ww<=x||x+w<=xx||yy+hh<=y||y+h<=yy);
      }
      const p=place(asset.id,{x:140,y:330,scale:2.4,frame:i,facing:-1});
      assert.equal(p.facing,1);
      assert.ok(Math.abs(p.width/w-p.height/h)<1e-10);
      assert.ok(Math.abs(p.y+p.offsetY+(ay-y)*p.factor-330)<.001);
      if(row.character!=='wendy'){
        assert.ok(p.x+p.offsetX>=0&&p.x+p.offsetX+p.width<=280,'Dialogue width '+asset.id);
        assert.ok(p.y+p.offsetY>=0&&p.y+p.offsetY+p.height<=360);
      }
    }
  }
  assert.equal(hashes.size,10);
});

test('The codex lists only available gestures and separates the two Curly costumes',()=>{
  for(const lang of ['fr','en']){
    const rows=data.referenceCast.flatMap(c=>studies(c.id,lang));
    assert.deepEqual(rows.map(s=>s.id).sort(),Object.keys(sheets).sort());
    for(const row of rows)assert.ok(row.label);
    assert.deepEqual(studies('constructor',lang),[]);
    assert.ok(studies('curly',lang).every(s=>s.id.startsWith('curly-neverland-')));
  }
  const roles=data.rooms.filter(r=>r.task.kind==='talk'&&r.task.speaker!=='Wendy').map(r=>data.speakerRoles[r.task.speaker]);
  assert.deepEqual(Object.keys(speakers),roles);
  assert.equal(speaker('wendy',7,'R32','AE-32'),null);
  assert.deepEqual([0,.35,.72,1.36,1.82,4.8,5.2,-1,NaN].map(phase),[0,1,2,3,0,0,1,0,0]);
});

for(const [role,actor] of Object.entries(speakers)){
  test(role+' reacts to the approaching player, respects pause, and keeps both dialogue outcomes',()=>{
    for(const side of [-1,1]){
      const e=fixture(actor.room,side),tracks=new WeakMap();
      const task=e.room.task;
      assert.equal(task.id,actor.task);
      const pose={chapter:e.state.chapter,nativeTaskId:task.id,nativeRoomId:e.room.id,facing:side};
      const id=actor.costume+'-gesture-'+(side===1?'right':'left');
      for(const [seconds,frame] of [[0,0],[.4,1],[.8,2],[1.4,3],[2,0]]){
        e.state.playSeconds=seconds;
        const before=e.snapshot(),body=greet(tracks,e,role,false);
        assert.deepEqual(body,{facing:side,frame});
        assert.deepEqual(greet(tracks,e,role,false),body);
        assert.deepEqual(select(role,{...pose,gesture:frame}),{id,frame,usage:'gesture:'+role});
        assert.deepEqual(select(role,{...pose,gesture:frame,inDialogue:true}),{id,frame,usage:'dialog:'+role});
        assert.deepEqual(e.snapshot(),before);
      }
      for(const delta of [{chapter:99},{nativeRoomId:'R02'},{nativeTaskId:'AE-32'},{moving:true},{crouching:true},
        {carrying:true},{raster:false},{acting:true},{initial:true},{gesture:NaN},{gesture:4},{facing:0}]){
        assert.equal(select(role,{...pose,gesture:0,...delta}),null);
      }
      assert.equal(greet(tracks,e,role,true),null);
      e.player.x=task.x+240;
      assert.equal(greet(tracks,e,role,false),null);
      e.player.x=task.x-side*63;
      assert.deepEqual(greet(tracks,e,role,false),{facing:-side,frame:0});
      const choice=side===1?1:0;
      assert.equal(e.interact().id,task.id);
      assert.equal(e.resolveDialog(choice),true);
      assert.equal(e.state.choices[task.id],choice);
      assert.equal(greet(tracks,e,role,false),null);
      assert.equal(new EarthEngine(e.snapshot()).state.choices[task.id],choice);
    }
  });
}

test('Crouch phase follows the physical step in every C03 room, including forced low traversal in R51',()=>{
  assert.equal(lowRooms.length,7);
  for(const room of lowRooms)for(const x of [-1,1]){
    const e=fixture(room.id),tracks=new WeakMap(),frames=new Set();
    for(let i=0;i<15;i++){
      e.update(.05,{x,crouch:!room.duct,sprint:!!room.duct});
      assert.equal(e.crouching,true);
      const before=e.snapshot(),step=low(tracks,e,false);
      const pose={chapter:2,weapon:'none',moving:e.moving,crouching:true,lowPassage:!!room.duct,facing:x,lowStep:step};
      assert.equal(select('wendy',pose).id,'wendy-crouch-'+(x===1?'right':'left'));
      assert.deepEqual(low(tracks,e,false),step);
      assert.deepEqual(e.snapshot(),before);
      frames.add(step.frame);
    }
    assert.equal(frames.size,4);
    assert.equal(low(tracks,e,true).frame,0);
    e.update(.05,{crouch:true});
    assert.equal(e.moving,false);
    assert.equal(low(tracks,e,false).frame,0);
    e.update(.05,{x,crouch:true});
    e.player.x+=120;
    assert.equal(low(tracks,e,false).frame,0);
    e.player.hp=0;
    assert.equal(low(tracks,e,false),null);
  }
});

test('Unsupported poses never load sheets, and a missing gesture falls back to its own still',()=>{
  const pose={chapter:2,crouching:true,weapon:'none',lowStep:{room:'R09',frame:1},moving:true,facing:1};
  for(const patch of [{initial:true},{chapter:0},{crouching:false},{weapon:undefined},{acting:true},{moving:false},
    {lowPassage:true},{carrying:true},{lowStep:{room:'R51',frame:0}},{lowStep:{room:'R01',frame:1}}]){
    assert.equal(select('wendy',{...pose,...patch}),null);
  }
  const requests=[];
  class Broken{set src(value){requests.push(value);this.onerror();}}
  reset({baseURI:'https://example.invalid/',ImageCtor:Broken,inline:{},notify:()=>{}});
  const ctx={drawImage(){assert.fail('broken sheet drawn');}};
  assert.equal(draw(ctx,120,240,'wendy',{...pose,acting:true}),false);
  assert.equal(requests.length,0);
  const ready={chapter:5,nativeRoomId:'R21',nativeTaskId:'AE-21',gesture:2,facing:-1};
  assert.equal(draw(ctx,120,240,'curly',ready),false);
  assert.equal(draw(ctx,120,240,'curly',ready),false);
  assert.deepEqual(requests.map(r=>r.split('/').pop()),['curly-neverland-gesture-left.png','curly-neverland-idle.png']);
  assert.equal(diagnostics().assets.find(a=>a.id==='curly-neverland-gesture-left').error,'image-load-failed');
});
