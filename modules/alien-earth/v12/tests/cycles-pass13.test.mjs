import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EARTH_DATA} from '../src/alien-earth-data.js';
import {EARTH_CYCLE_SHEETS_V13 as sheets,earthCycleMotionV13 as motion,selectEarthCycleV13 as select} from '../src/alien-earth-cycles-pass13.js';
import {drawEarthRasterCreatureV12 as draw,getEarthRasterPlacementV12 as place,resetEarthRasterV12 as reset} from '../src/alien-earth-raster-v12.js';

const manifest=JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/manifest.json',import.meta.url)));
const enemies=EARTH_DATA.rooms.flatMap(room=>room.enemies);
const tick=(seconds=0,distance=0)=>({seconds,distance});
const actor=(id,mode='patrol',facing=1,timer=0)=>Object.freeze({...enemies.find(e=>e.id===id),mode,facing,timer});
afterEach(()=>reset());

test('Eight sheets carry 32 separate source rectangles with measured content and fixed anchors',()=>{
  assert.equal(Object.keys(sheets).length,8);
  for(const sheet of Object.values(sheets)){
    const row=manifest.assets.find(a=>a.id===sheet.id);
    assert.equal(row.animationFrames,4);
    assert.deepEqual(sheet.frames,row.frames);
    assert.equal(sheet.frames.length,4);
    assert.equal(sheet.exact,false);
    assert.ok(Object.isFrozen(sheet.frames)&&sheet.frames.every(frame=>Object.isFrozen(frame)));
    for(const [index,[x,y,w,h,ax,ay]] of sheet.frames.entries()){
      const [bx,by,bw,bh]=row.frameAlpha128XYWH[index];
      assert.ok(x>=0&&y>=0&&x+w<=sheet.width&&y+h<=sheet.height);
      assert.ok(bx>=x&&by>=y&&bx+bw<=x+w&&by+bh<=y+h,bx+' '+sheet.id);
      assert.ok(x<=ax&&ax<=x+w&&y<=ay&&ay<=y+h);
      for(const [left,top,width,height] of sheet.frames.slice(0,index)){
        assert.ok(left+width<=x||x+w<=left||top+height<=y||y+h<=top);
      }
      const pos=place(sheet.id,{x:80,y:120,frame:index,scale:1.1});
      assert.equal(pos.facing,1);
      assert.ok(Math.abs(pos.width/w-pos.height/h)<1e-10);
      assert.ok(Math.abs(pos.offsetX+(ax-x)*pos.factor)<1e-9);
      assert.ok(Math.abs(pos.offsetY+(ay-y)*pos.factor)<1e-9);
    }
    for(const bad of [null,-1,1.1,4,NaN])assert.equal(place(sheet.id,{frame:bad}),null);
  }
});

test('Distance controls steps without changing a save, with no steps while still or after a teleport',()=>{
  const tracks=new WeakMap(),e={...actor('EN-27')};
  assert.deepEqual(motion(tracks,e,1),tick(1));
  e.x+=12;
  assert.equal(motion(tracks,e,1.05).distance,12);
  assert.equal(motion(tracks,e,1.1).distance,12);
  e.x+=12;
  assert.equal(motion(tracks,e,1.15).distance,24);
  assert.equal(motion(tracks,e,1.15).distance,24);
  e.x+=200;
  assert.equal(motion(tracks,e,1.2).distance,0);
  assert.equal(motion(tracks,e,0).distance,0);
  assert.ok(!('distance' in e));
});

test('Every authored walking or flying body selects its own side and supports a complete four-frame loop',()=>{
  for(const [kind,prefix,count,stride] of [['facehugger','crawl',8,10],['eye_host','host',1,24],['fly','flight',8,0]]){
    const defs=enemies.filter(e=>e.kind===kind);
    assert.equal(defs.length,count);
    for(const e of defs)for(const side of [-1,1])for(const mode of ['patrol','investigate','hunt']){
      const body=actor(e.id,mode,side),before=JSON.stringify(body);
      for(let i=0;i<=4;i++){
        assert.deepEqual(select(body,tick(i/16,i*stride)),{id:'cycle-'+prefix+(side<0?'-left':'-right'),frame:i%4});
      }
      for(const invalid of [{id:'foreign'},{kind:'tick'},{mode:'arriving'},{hp:0},{stun:1},{x:NaN},{arrivalGrace:1},{facing:0}]){
        assert.equal(select({...body,...invalid},tick()),null);
      }
      assert.equal(JSON.stringify(body),before);
    }
  }
});

test('A native half-second leap has a lower arc in ducts and no extension after recovery',()=>{
  for(const [id,height] of [['EN-24',41],['R52-facehugger-v7',22]]){
    const pose=timer=>select(actor(id,'strike',1,timer),tick());
    assert.equal(pose(.52).rise,0);
    assert.equal(pose(.26).rise,height);
    assert.equal(pose(.39).rise,pose(.13).rise);
    assert.equal(pose(0),null);
    assert.equal(pose(.53),null);
    assert.equal(select(actor(id,'cooldown'),tick()),null);
  }
});

test('The eye blinks and reopens. Both orchids unfold, hold the full pose, then close',()=>{
  const eye=actor('EN-16','observing');
  assert.deepEqual([0,2.5,2.6,2.7,2.8].map(t=>select(eye,tick(t)).frame),[0,1,2,3,0]);
  for(const id of ['EN-26','EN-45']){
    const pose=(mode,timer)=>select(actor(id,mode,1,timer),tick());
    assert.deepEqual([1.1,.97,.84,.71].map(t=>pose('windup',t).frame),[0,1,2,3]);
    assert.equal(pose('windup',.6),null);
    assert.deepEqual([1.6,.56,.33,.1].map(t=>pose('cooldown',t).frame),[3,2,1,0]);
    assert.equal(pose('cooldown',NaN),null);
    assert.equal(pose('patrol',1),null);
  }
});

test('Absent sheet, invalid phase or disabled motion do not request an unrelated pose',()=>{
  assert.equal(select(actor('EN-24'),null),null);
  assert.equal(select(actor('EN-24'),tick(NaN)),null);
  const requests=[];
  class ImageDouble{set src(value){requests.push(value);this.onerror();}}
  reset({baseURI:'https://example.invalid/',ImageCtor:ImageDouble,inline:{},notify:()=>{}});
  const c={drawImage(){assert.fail('Invalid image drawn');}};
  assert.equal(draw(c,0,0,actor('EN-24'),0,1,null),false);
  assert.equal(requests.length,0);
  assert.equal(draw(c,0,0,actor('EN-24'),0,1,tick()),false);
  assert.equal(requests.length,1);
  assert.ok(requests[0].endsWith('/cycle-crawl-right.png'));
});
