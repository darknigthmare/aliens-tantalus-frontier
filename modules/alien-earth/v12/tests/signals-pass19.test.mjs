import assert from 'node:assert/strict';
import test,{afterEach} from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EARTH_DATA} from '../src/alien-earth-data.js';
import {EARTH_FIELD_RECORDS_V12 as records,drawEarthArchiveTerminalV12 as drawTerminal} from '../src/alien-earth-records-pass12.js';
import {EARTH_SIGNAL_SHEETS_V19 as sheets,startEarthSignalsV19 as start,readEarthSignalV19 as read,
  answerEarthSignalV19 as answer,earthSignalFrameV19 as frame} from '../src/alien-earth-signals-pass19.js';
import {EARTH_RASTER_ASSETS_V12 as assets,getEarthRasterPlacementV12 as placement,drawEarthSignalV19 as draw,
  getEarthRasterDiagnosticsV12 as diagnostics,resetEarthRasterV12 as reset} from '../src/alien-earth-raster-v12.js';

const manifest=JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/manifest.json',import.meta.url)));
const info=id=>diagnostics().assets.find(row=>row.id===id);
afterEach(()=>reset());

test('Every terminal uses the matching project reference, with four unique source rectangles',()=>{
  assert.equal(records.length,20);
  assert.deepEqual(Object.keys(sheets),records.map(record=>record.role+'-signal'));
  for(const {room,archive,role,asset} of records){
    const id=role+'-signal',sheet=sheets[id];
    const spec=manifest.assets.find(a=>a.id===id);
    assert.equal(spec.archive,archive);assert.deepEqual(spec.rooms,[room]);
    assert.deepEqual(spec.referenceKeys,['earth-pass19-'+asset]);
    assert.equal(assets[id],sheet);assert.deepEqual(sheet.frames,spec.frames);
    assert.equal(sheet.exact,false);assert.equal(new Set(sheet.frames.map(f=>f.slice(0,4).join())).size,4);
    const bytes=readFileSync(new URL('../'+sheet.path,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),spec.sha256);
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20),bytes[24],bytes[25]],[sheet.width,sheet.height,8,6]);
  }
});

test('The fingertip and feet stay inside both displays with native handedness',()=>{
  for(const sheet of Object.values(sheets)){
    for(const [i,[x,y,w,h,ax,ay]] of sheet.frames.entries()){
      assert.ok(x>=0&&y>=0&&x+w<=sheet.width&&y+h<=sheet.height);
      assert.ok(x<ax&&ax<x+w&&y<ay&&ay<=y+h);
      assert.equal(w>h*.41,i%2===1);
      if(i%2)assert.equal(ax-x>w/2,i===1);
      for(const [height,left,top,right,bottom] of [[115,-67,-123,67,29],[345,-260,-374,260,26]]){
        const p=placement(sheet.id,{x:0,y:0,frame:i,scale:height/122});
        assert.equal(p.facing,1);
        assert.ok(p.offsetX>=left&&p.offsetX+p.width<=right&&p.offsetY>=top&&p.offsetY+p.height<=bottom,sheet.id);
      }
    }
  }
});

test('The simulation clock determines the terminal phase, and reduced motion holds the cue',()=>{
  for(const [side,first] of [[-1,0],[1,2]]){
    assert.equal(frame(side,0),first);
    assert.equal(frame(side,.53),first);
    assert.equal(frame(side,.54),first+1);
    assert.equal(frame(side,2.11),first);
    assert.equal(frame(side,2.11,true),first+1);
  }
  for(const [side,t] of [[0,1],[-2,1],[1,-1],[-1,NaN],[1,Infinity]])assert.equal(frame(side,t),null);
});

test('The archive directs the portrait toward the active terminal and disappears on collection',()=>{
  class Photo{
    set src(url){
      const id=url.split('/').at(-1).slice(0,-4);
      this.complete=true;this.naturalWidth=assets[id].width;this.naturalHeight=assets[id].height;this.onload();
    }
  }
  reset({baseURI:'https://example.invalid/',ImageCtor:Photo,inline:{}});
  const c=new Proxy({},{get:()=>()=>{}});
  for(const {room,role,archive,asset} of records){
    const r=EARTH_DATA.rooms.find(row=>row.id===room),ar=r.archive,id=role+'-signal';
    const engine={room:r,player:{x:ar.x-32},state:{playSeconds:1,archives:[]},nearestInteraction:()=>ar};
    const drawHere=(anchor,reduced)=>drawTerminal(c,engine,ar.x-anchor,385,reduced);
    assert.ok(drawHere(500));assert.equal(info(id).lastDraw.frame,1);
    engine.player.x=ar.x+32;
    assert.ok(drawHere(500));assert.equal(info(id).lastDraw.frame,3);
    assert.ok(drawHere(150));assert.equal(info(id).lastDraw.frame,1);
    assert.ok(drawHere(1100));assert.equal(info(id).lastDraw.frame,3);
    assert.ok(drawHere(500,true));assert.equal(info(asset).lastDraw.usage,'terminal:'+asset);
    engine.state.archives.push(archive);
    assert.equal(drawHere(500),false);assert.equal(info(id).draws,4);
  }
});

test('An absent or invalid signal never silently chooses a different portrait',()=>{
  reset({baseURI:'https://example.invalid/',ImageCtor:null,inline:{}});
  for(const [role,index,surface] of [['__proto__',0,'terminal'],['smee',4,'drill'],['kirsh',0,'field']]){
    assert.equal(draw(null,role,index,0,0,115,surface),'error');
  }
  assert.equal(draw(null,'kirsh',0,0,0,115,'terminal'),'unavailable');
  assert.equal(info('kirsh-signal').draws,0);
});

test('A full drill presents each role once per side and scores the answers, including mistakes',()=>{
  const drill=start(),pairs=new Set();
  for(let n=0;n<40;n++){
    const state=read(drill);
    assert.equal(state.done,n);assert.equal(state.complete,false);
    assert.ok(Object.hasOwn(sheets,state.sheet));pairs.add(state.sheet+state.side);
    assert.equal(answer(drill,n%2?state.side:-state.side),Boolean(n%2));
    assert.deepEqual(read(start(JSON.parse(JSON.stringify(drill)))),read(drill));
  }
  assert.equal(pairs.size,40);
  assert.deepEqual(read(drill),{done:40,size:40,complete:true,score:20,sheet:null,side:null});
  assert.equal(answer(drill,1),null);
});

test('Untrusted tab state cannot supply a score, an unknown sheet, a duplicate card or invalid answer',()=>{
  const drill=start();
  assert.equal(answer(drill,0),null);
  assert.equal(read(start({...drill,score:40})).score,0);
  for(const delta of [{answers:[0]},{answers:['1']},{answers:Array(41).fill(1)},
    {order:Array(40).fill(0)},{order:[-1,...drill.order.slice(1)]},{order:[]}]){
    const resumed=start({...drill,answers:[1],...delta});
    assert.equal(read(resumed).done,0);
    assert.equal(new Set(resumed.order).size,40);
  }
});
