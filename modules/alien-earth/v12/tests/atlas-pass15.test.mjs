import test,{afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {EARTH_DATA} from '../src/alien-earth-data.js';
import {EARTH_ATLAS_IDS_V15 as ids,EARTH_RASTER_ASSETS_V12 as assets,
  earthAtlasRoomV15 as room,drawEarthAtlasV15 as draw,resetEarthRasterV12 as reset,
  getEarthRasterDiagnosticsV12 as diagnostics} from '../src/alien-earth-raster-v12.js';

afterEach(()=>reset());

test('The atlas identifies four existing rooms without registering a new actor or a door',()=>{
  const expected={'earth-day':'R59','earth-night':'R61','vehicle-ambulance':'R35','vehicle-launch':'R28'};
  assert.deepEqual(ids,Object.keys(expected));
  assert.ok(Object.isFrozen(ids));
  for(const id of ids){
    const row=assets[id];
    assert.equal(room(id),expected[id]);
    assert.equal(EARTH_DATA.rooms.filter(r=>r.id===room(id)).length,1);
    assert.equal(row.kind,id.startsWith('earth-')?'planet':'vehicle');
    assert.equal(row.exact,false);
    assert.ok(Object.isFrozen(row.bounds));
    assert.deepEqual(row.source,[0,0,1774,887]);
    assert.deepEqual(row.pivot,[887,887]);
  }
});

test('All four plates draw their full native rectangle, remain cached and retain their authored side',()=>{
  const requests=[],calls=[];
  class ImageDouble{
    set src(value){
      requests.push(value);
      Object.assign(this,{complete:true,naturalWidth:1774,naturalHeight:887});
      this.onload();
    }
  }
  const c={save(){},restore(){},translate(x,y){assert.deepEqual([x,y],[887,887]);},
    scale(x,y){assert.deepEqual([x,y],[1,1]);},drawImage(image,...args){calls.push(args);}};
  reset({baseURI:'https://example.invalid/',ImageCtor:ImageDouble,inline:{},notify:()=>{}});
  for(const id of ids){
    assert.equal(draw(c,id),'ready');
    assert.equal(draw(c,id),'ready');
    const row=diagnostics().assets.find(a=>a.id===id);
    assert.equal(row.draws,2);
    assert.equal(row.lastDraw.usage,'atlas:'+room(id));
  }
  assert.equal(requests.length,4);
  assert.equal(calls.length,8);
  for(const args of calls)assert.deepEqual(args,[0,0,1774,887,-887,-887,1774,887]);
});

test('The atlas rejects unregistered ids and preserves explicit loading and failure states',()=>{
  const requests=[];
  class ImageDouble{set src(value){requests.push(this);}}
  reset({baseURI:'https://example.invalid/',ImageCtor:ImageDouble,inline:{},notify:()=>{}});
  for(const id of ['constructor','__proto__','room-r35','species19-adult',null]){
    assert.equal(room(id),null);
    assert.equal(draw({},id),'error');
  }
  assert.equal(requests.length,0);
  assert.equal(draw({},ids[0]),'loading');
  requests[0].onerror();
  assert.equal(draw({},ids[0]),'error');
  assert.equal(draw({},ids[1]),'loading');
  requests[1].onload();
  assert.equal(draw({},ids[1]),'error');
  assert.equal(requests.length,2);
});
