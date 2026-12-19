import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EARTH_DATA} from '../src/alien-earth-data.js';
import {EarthEngine,newState} from '../src/alien-earth-core.js';
import {EARTH_STRIDE_ROOMS_V17 as rooms,EARTH_STRIDE_SHEETS_V17 as sheets,
  earthStrideStudiesV17 as studies,earthStrideMotionV17 as motion,selectEarthStrideV17 as select} from '../src/alien-earth-strides-pass17.js';
import {getEarthRasterPlacementV12 as place,resetEarthRasterV12 as reset,
  drawEarthRasterHumanV12 as draw,getEarthRasterDiagnosticsV12 as diagnostics} from '../src/alien-earth-raster-v12.js';

const manifest=JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/manifest.json',import.meta.url)));
function fixture(){
  const s=newState();
  s.chapter=2;s.room='R09';s.visited=['R09'];
  s.completed=EARTH_DATA.chapters.slice(0,2).flatMap(c=>c.goals);
  s.player.x=630;s.player.z=145;
  return new EarthEngine(s);
}
afterEach(()=>reset());

test('Wendy has four distinct unmodified RGBA sheets from the rescue outfit. Every pose fits its own rectangle',()=>{
  const hashes=new Set();
  for(const asset of Object.values(sheets)){
    const row=manifest.assets.find(a=>a.id===asset.id);
    const bytes=readFileSync(new URL('../'+asset.path,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
    hashes.add(row.sha256);
    assert.equal(bytes[25],6);
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[asset.width,asset.height]);
    assert.deepEqual(row.frames,asset.frames);
    assert.deepEqual(row.lifts,asset.lifts);
    assert.deepEqual(row.rooms,rooms);
    assert.equal(row.screenExact,false);
    assert.equal(row.sourcePixelsModifiedAfterGeneration,false);
    assert.equal(asset.frames.length,4);
    for(const [i,[x,y,w,h,ax,ay]] of asset.frames.entries()){
      const [bx,by,bw,bh]=row.frameAlpha128XYWH[i];
      assert.ok(x>=0&&y>=0&&x+w<=asset.width&&y+h<=asset.height);
      assert.ok(bx>=x&&by>=y&&bx+bw<=x+w&&by+bh<=y+h);
      assert.ok(ax>=bx&&ax<=bx+bw);
      assert.equal(ay,by+bh);
      for(const [xx,yy,ww,hh] of asset.frames.slice(0,i)){
        assert.ok(xx+ww<=x||x+w<=xx||yy+hh<=y||y+h<=yy);
      }
      const p=place(asset.id,{x:90,y:180,scale:1.1,frame:i,facing:-1});
      assert.equal(p.facing,1);
      assert.equal(p.y,180-1.1*row.lifts[i]);
      assert.ok(Math.abs(p.width/w-p.height/h)<1e-10);
      assert.equal(p.y<180,asset.id.includes('-run-')&&i%2===0);
    }
  }
  assert.equal(hashes.size,4);
  for(const language of ['fr','en'])assert.deepEqual(studies(language).map(s=>s.id),Object.keys(sheets));
  assert.deepEqual(rooms,EARTH_DATA.rooms.filter(r=>r.chapter==='C03'&&!r.duct).map(r=>r.id));
});

test('Actual engine distance drives both gaits at either heading, in depth and diagonally, without changing saves',()=>{
  for(const sprint of [true,false])for(const x of [-1,0,1])for(const z of [-1,0,1]){
    if(!x&&!z)continue;
    const engine=fixture(),tracks=new WeakMap(),frames=new Set();
    assert.equal(motion(tracks,engine,false),null);
    for(let i=0;i<10;i++){
      engine.update(.05,{x,z,sprint});
      const before=engine.snapshot(),step=motion(tracks,engine,false);
      const pose=select('wendy',{stride:step,chapter:2,weapon:'none',moving:true,facing:engine.player.facing});
      assert.equal(pose.id,'wendy-'+(sprint?'run':'walk')+(x===-1?'-left':'-right'));
      frames.add(pose.frame);
      assert.deepEqual(motion(tracks,engine,false),step);
      assert.deepEqual(engine.snapshot(),before);
    }
    assert.equal(frames.size,4);
    engine.update(.01,{});
    assert.equal(motion(tracks,engine,false),null);
  }
});

test('Pause holds phase, speed changes preserve phase and impossible movement cannot create strides',()=>{
  const engine=fixture(),tracks=new WeakMap();
  motion(tracks,engine,false);
  engine.update(.05,{x:1});
  const walk=motion(tracks,engine,false);
  assert.strictEqual(motion(tracks,engine,false),walk);
  engine.update(.05,{x:-1,sprint:true});
  const run=motion(tracks,engine,false);
  assert.equal(run.gait,'run');
  assert.ok(run.phase>walk.phase);
  engine.player.x+=500;
  assert.equal(motion(tracks,engine,false),null);
  engine.update(.05,{x:-1});
  assert.equal(motion(tracks,engine,true),null);
  engine.update(.05,{x:-1,crouch:true});
  assert.equal(motion(tracks,engine,false),null);
  engine.player.x=40;
  engine.update(.05,{x:-1});
  assert.equal(motion(tracks,engine,false),null);
  engine.update(.05,{x:1});
  engine.player.hp=0;
  assert.equal(motion(tracks,engine,false),null);
});

test('Unsupported actions, room, costume, character and invalid phase never request the moving body',()=>{
  const pose={chapter:2,stride:{gait:'walk',room:'R09',phase:1.5},moving:true,weapon:'none',facing:1};
  assert.equal(select('joe',pose),null);
  assert.equal(select('wendy',{}),null);
  for(const patch of [{chapter:0},{chapter:3},{moving:false},{lowPassage:true},{initial:true},{raster:false},
    {acting:true},{crouching:true},{carrying:true},{facing:0},{stride:null},{weapon:undefined}]){
    assert.equal(select('wendy',{...pose,...patch}),null);
  }
  for(const patch of [{gait:'rest'},{phase:NaN},{phase:-1},{phase:4},{room:'R51'},{room:'R02'}]){
    assert.equal(select('wendy',{...pose,stride:{...pose.stride,...patch}}),null);
  }
  const requests=[];
  class Broken{set src(value){requests.push(value);this.onerror();}}
  reset({baseURI:'https://example.invalid/',ImageCtor:Broken,inline:{},notify:()=>{}});
  const ctx={drawImage(){assert.fail('broken sheet drawn');}};
  assert.equal(draw(ctx,120,240,'wendy',{...pose,acting:true}),false);
  assert.equal(requests.length,0);
  assert.equal(draw(ctx,120,240,'wendy',pose),false);
  assert.equal(draw(ctx,120,240,'wendy',pose),false);
  assert.equal(requests.length,1);
  assert.equal(diagnostics().assets.find(a=>a.id==='wendy-walk-right').error,'image-load-failed');
});
