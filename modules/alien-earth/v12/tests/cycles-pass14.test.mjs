import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EARTH_DATA} from '../src/alien-earth-data.js';
import {EARTH_CYCLE_SHEETS_V13 as older,earthCycleMotionV13 as motion} from '../src/alien-earth-cycles-pass13.js';
import {EARTH_CYCLE_SHEETS_V14 as sheets,selectEarthCycleV14 as select,earthMotionStudiesV14 as studies} from '../src/alien-earth-cycles-pass14.js';
import {drawEarthMotionPlateV14 as plate,getEarthRasterPlacementV12 as place,resetEarthRasterV12 as reset} from '../src/alien-earth-raster-v12.js';

const manifest=JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/manifest.json',import.meta.url)));
const bodies=kind=>EARTH_DATA.rooms.flatMap(room=>room.enemies).filter(e=>e.kind===kind);
const phase=(distance=0)=>({seconds:1,distance});
afterEach(()=>reset());

test('Ten original PNG sheets match their measured boxes, frame coordinates and byte hashes',()=>{
  assert.equal(Object.keys(sheets).length,10);
  for(const sheet of Object.values(sheets)){
    const row=manifest.assets.find(a=>a.id===sheet.id);
    const bytes=readFileSync(new URL('../'+sheet.path,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
    assert.equal(bytes[25],6);
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[sheet.width,sheet.height]);
    assert.deepEqual(row.frames,sheet.frames);
    assert.equal(sheet.frames.length,4);
    assert.equal(row.screenExact,false);
    for(const [i,[x,y,w,h,ax,ay]] of sheet.frames.entries()){
      const [bx,by,bw,bh]=row.frameAlpha128XYWH[i];
      assert.ok(x>=0&&y>=0&&x+w<=sheet.width&&y+h<=sheet.height);
      assert.ok(bx>=x&&by>=y&&bx+bw<=x+w&&by+bh<=y+h);
      assert.ok(x<=ax&&ax<=x+w&&y<=ay&&ay<=y+h);
      for(const [xx,yy,ww,hh] of sheet.frames.slice(0,i)){
        assert.ok(xx+ww<=x||x+w<=xx||yy+hh<=y||y+h<=yy);
      }
      const p=place(sheet.id,{x:80,y:120,frame:i,scale:1.05});
      assert.equal(p.facing,1);
      assert.ok(Math.abs(p.width/w-p.height/h)<1e-10);
      if(row.creature!=='fly')assert.equal(ay,by+bh);
    }
  }
});

test('Distance drives the sixteen remaining patrols, with a distinct side and stride for each family',()=>{
  for(const [kind,prefix,count,stride] of [['xeno_maginot','maginot',4,29],['xeno_neverland','neverland',1,24],['tick','tick',11,9]]){
    const group=bodies(kind);
    assert.equal(group.length,count);
    for(const e of group)for(const side of [-1,1])for(const mode of ['patrol','investigate','hunt']){
      const body={...e,mode,facing:side},tracks=new WeakMap();
      for(let i=0;i<=4;i++){
        body.x=e.x+i*stride*side;
        const distance=motion(tracks,body,1+i*.1);
        assert.deepEqual(select(body,distance),{id:'cycle-'+prefix+(side<0?'-left':'-right'),frame:i%4});
      }
      body.x+=stride;
      assert.equal(motion(tracks,body,1.4).distance,4*stride);
      body.x+=200;
      assert.equal(motion(tracks,body,1.5).distance,0);
      assert.equal('distance' in body,false);
    }
  }
});

test('Each leap starts coiled, peaks at native mid-flight and ends on time under both ceiling heights',()=>{
  const group=bodies('facehugger');
  assert.equal(group.length,8);
  for(const e of group)for(const side of [-1,1]){
    const pose=(timer,mode='strike')=>select({...e,mode,facing:side,timer},phase());
    const id='cycle-leap-'+(side===1?'right':'left');
    assert.deepEqual(pose(.78,'windup'),{id,frame:0,rise:0});
    assert.equal(pose(.52).rise,0);
    assert.equal(pose(.26).rise,e.id.startsWith('R')?22:41);
    assert.deepEqual([.52,.37,.24,.11].map(t=>pose(t).frame),[0,1,2,3]);
    for(const t of [0,NaN,.53,-1])assert.equal(pose(t),null);
    assert.equal(pose(1,'cooldown'),null);
  }
});

test('Swelling follows the existing 0.95 s timer and reverses only at the start of recovery',()=>{
  const group=bodies('fly');
  assert.equal(group.length,8);
  for(const e of group)for(const side of [-1,1]){
    const pose=(timer,mode='windup')=>select({...e,mode,timer,facing:side},phase());
    assert.equal(pose(.95).id,'cycle-swell-'+(side===1?'right':'left'));
    assert.deepEqual([.95,.65,.4,.1].map(t=>pose(t).frame),[0,1,2,3]);
    assert.deepEqual([1.05,.95,.85,.75].map(t=>pose(t,'cooldown').frame),[3,2,1,0]);
    for(const t of [0,.70,1.11])assert.equal(pose(t,'cooldown'),null);
    assert.equal(pose(.96),null);
    assert.equal(pose(.86,'patrol'),null);
  }
});

test('Invalid and inactive bodies never request a motion study',()=>{
  for(const kind of ['tick','xeno_neverland','xeno_maginot','facehugger','fly']){
    const body=Object.freeze({...bodies(kind)[0],mode:['fly','facehugger'].includes(kind)?'windup':'hunt',facing:-1,timer:.65});
    assert.ok(select(body,phase()));
    for(const patch of [{id:'other'},{mode:'arriving'},{hp:0},{stun:1},{stationary:true},{x:NaN},{arrivalGrace:1},{facing:0}]){
      assert.equal(select({...body,...patch},phase()),null);
    }
    for(const clock of [null,phase(-1),phase(NaN)])assert.equal(select(body,clock),null);
  }
});

test('Both languages expose every sheet once under its own creature. Invalid frames never load',()=>{
  for(const lang of ['fr','en']){
    const rows=EARTH_DATA.creatures.flatMap(c=>studies(c.id,lang));
    assert.equal(rows.length,18);
    assert.deepEqual(rows.map(r=>r.id).sort(),Object.keys({...older,...sheets}).sort());
    for(const r of rows)assert.ok(r.label);
  }
  assert.deepEqual(studies('constructor','fr'),[]);
  const requests=[];
  class ImageDouble{set src(value){requests.push(value);this.onerror();}}
  reset({baseURI:'https://example.invalid/',ImageCtor:ImageDouble,inline:{},notify:()=>{}});
  for(const frame of [null,-1,.5,4,NaN])assert.equal(plate({},'cycle-leap-left',frame),'error');
  assert.equal(plate({},'species19-adult',0),'error');
  assert.equal(requests.length,0);
  assert.equal(plate({},'cycle-leap-left',0),'error');
  assert.equal(requests.length,1);
});
