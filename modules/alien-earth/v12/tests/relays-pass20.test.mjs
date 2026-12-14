import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { EarthEngine, blocked } from '../src/alien-earth-core.js';
import { EARTH_DATA } from '../src/alien-earth-data.js';
import { EARTH_FIELD_RECORDS_V12 } from '../src/alien-earth-records-pass12.js';
import { EARTH_RELAY_SHEETS_V20 as sheets } from '../src/alien-earth-relay-art-pass20.js';
import { EARTH_RELAYS_V20 as routes, EarthRelayEngineV20 as Relay,
  earthEscortStrideV20 as escort, readEarthRelayV20 as read } from '../src/alien-earth-relays-pass20.js';
import { EARTH_RASTER_ASSETS_V12 as assets, getEarthRasterPlacementV12 as placement,
  drawEarthRelayV20 as draw } from '../src/alien-earth-raster-v12.js';

const doc=name=>JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/'+name+'.json',import.meta.url)));
const manifest=doc('manifest'), inventory=doc('inventory');

test('All 25 roles, both Curly outfits and the 20 original archive pairings are represented',()=>{
  assert.equal(routes.length,26);
  assert.equal(new Set(routes.map(r=>r.costume)).size,26);
  assert.deepEqual(new Set(routes.map(r=>r.role)),new Set(EARTH_DATA.referenceCast.map(c=>c.id)));
  assert.deepEqual(routes.filter(r=>r.role==='curly').map(r=>r.costume).sort(),['curly','curly-neverland']);
  for(const a of EARTH_FIELD_RECORDS_V12){
    const r=routes.find(r=>r.costume===a.role);
    assert.equal(r.room,a.room);assert.equal(r.archive,a.archive);
  }
  const catalog=inventory.characters.flatMap(c=>c.relays);
  for(const {costume,role,room,archive,sheets} of routes){
    assert.deepEqual(catalog.find(c=>c.costume===costume),{costume,role,room,archive,sheets});
  }
  assert.equal(Object.keys(sheets).length,25);
  assert.deepEqual(routes.find(r=>r.role==='wendy').sheets,['wendy-walk-left','wendy-walk-right']);
  assert.equal(inventory.totals.humanPhysicalAnimatedCostumes,routes.length);
  assert.equal(inventory.totals.humanTerminalAnimatedCostumes,EARTH_FIELD_RECORDS_V12.length);
  assert.equal(inventory.totals.humanAnimationSheets,inventory.characters.flatMap(c=>c.movementSheets).length);
  assert.equal(inventory.totals.humanAnimationFrames,inventory.characters.flatMap(c=>c.movementSheets).reduce((n,id)=>n+assets[id].frames.length,0));
});

test('200 source rectangles remain separate, upright and anchored on the measured floor',()=>{
  for(const [id,sheet] of Object.entries(sheets)){
    const spec=manifest.assets.find(a=>a.id===id);
    assert.equal(sheet,assets[id]);assert.deepEqual(sheet.frames,spec.frames);assert.equal(sheet.frames.length,8);
    const source=spec.costume==='joe'?'joe-mcsx-idle':spec.costume+'-idle';
    const reference=manifest.references.find(r=>r.id==='earth-pass20-'+source);
    const src=manifest.assets.find(a=>a.id===source);
    assert.equal(reference.path,src.path);assert.equal(reference.sha256,src.sha256);
    assert.deepEqual(spec.referenceKeys,[reference.id]);assert.equal(spec.screenExact,false);
    for(const [i,[x,y,w,h,px,py]] of sheet.frames.entries()){
      const [left,top,width,height]=spec.frameAlpha128XYWH[i],bottom=top+height;
      assert.ok(x>=0&&y>=0&&x+w<=sheet.width&&y+h<=sheet.height);
      assert.ok(x<=left&&y<=top&&x+w>=left+width&&y+h>=bottom);
      assert.ok(px>left&&px<left+width&&py===bottom);
      assert.equal(y<sheet.height/2,i<4);assert.equal(width/height>.55,i%2===0);
      for(const [a,b,c,d] of sheet.frames.slice(0,i))assert.ok(a+c<=x||x+w<=a||b+d<=y||y+h<=b);
      const q=placement(id,{x:211,y:578,scale:1.07,frame:i});
      assert.equal(q.facing,1);
      assert.ok(Math.abs(q.offsetY+(bottom-y)*q.factor)<1e-8);
      assert.ok(Math.abs(height*q.factor-122*1.07)<.001);
    }
    for(const frame of [-1,8,2.5,null])assert.equal(placement(id,{frame}),null);
  }
  assert.equal(draw(null,'unknown',{facing:1,distance:20},1,2,1),false);
  assert.equal(draw(null,'joe',{facing:0,distance:20},1,2,1),false);
  assert.equal(draw(null,'joe',{facing:1,distance:NaN},1,2,1),false);
});

function moveTo(engine,mark){
  for(let i=0;i<360&&Math.abs(engine.player.x-mark.x)>5;i++){
    engine.update(.04,{x:Math.sign(mark.x-engine.player.x),z:1});
    assert.equal(engine.player.z,mark.z);
    assert.equal(blocked(engine.room,engine.player.x,engine.player.z),false);
  }
  assert.ok(Math.abs(engine.player.x-mark.x)<=5);
}

for(const route of routes)test(route.costume+' · collect and deliver in '+route.room+' without altering the campaign',()=>{
  const e=new Relay(route.costume);
  assert.ok(e instanceof EarthEngine);
  assert.equal(e.room.id,route.room);assert.equal(e.room.archive.id,route.archive);
  assert.equal(e.relay.z,e.room.mode==='SIDE'?125:184);
  assert.equal(e.interact(),'far');
  moveTo(e,route.marks[0]);
  assert.equal(e.interact(),'collected');assert.equal(e.interact(),'wrong');
  const resume=new Relay(route.costume,JSON.parse(JSON.stringify(e.relayProgress())));
  assert.equal(resume.player.x,e.player.x);assert.equal(resume.loaded,true);
  moveTo(resume,route.marks[3-route.receiver]);
  assert.equal(resume.interact(),'wrong');assert.equal(resume.arrived,false);
  moveTo(resume,resume.target);
  assert.equal(resume.interact(),'delivered');assert.equal(resume.interact(),'complete');
  const p=resume.player.x;resume.update(.05,{x:-1});assert.equal(resume.player.x,p);
  assert.deepEqual(resume.relayProgress(),{done:[route.costume],current:null});
  for(const engine of [e,resume]){
    assert.deepEqual(engine.state.archives,[]);assert.deepEqual(engine.state.completed,[]);
    assert.ok(!engine.events.some(event=>event.type==='save'));
  }
});

test('Save reader rejects unknown routes, duplicated deliveries, corrupt locations and wrong types',()=>{
  const s=new Relay('joe').relayProgress();
  for(const bad of [null,'{}',{done:['bad']},{done:['joe','joe']},{done:['__proto__']}])assert.deepEqual(read(bad),{done:[],current:null});
  for(const bad of [{costume:'bad'},{facing:2},{loaded:'false'},{x:NaN},{x:Infinity},{x:0},{x:1800}]){
    assert.deepEqual(read({done:['wendy'],current:{...s.current,...bad}}),{done:['wendy'],current:null});
  }
  assert.throws(()=>new Relay('unknown'),RangeError);
  const e=new Relay('joe',{done:['joe'],current:null});
  moveTo(e,e.target);e.interact();moveTo(e,e.target);e.interact();
  assert.deepEqual(e.relayProgress().done,['joe']);
});

test('Campaign escort follows its own path, never the player animation clock',()=>{
  const memory=new WeakMap(),e=new EarthEngine();
  assert.equal(escort(memory,e),null);
  e.state.escort=true;e.player.facing=-1;
  assert.equal(escort(memory,e).moving,false);
  e.state.playSeconds+=.04;e.escortActor.x+=7;
  const step=escort(memory,e);
  assert.equal(step.moving,true);assert.equal(step.facing,1);assert.equal(step.distance,7);
  assert.equal(escort(memory,e),step);
  e.state.playSeconds+=.04;e.escortActor.x-=7;
  assert.equal(escort(memory,e).facing,-1);
  e.state.playSeconds+=.04;e.escortActor.x+=400;
  assert.equal(escort(memory,e).moving,false);
  e.loadRoom('R51');assert.equal(escort(memory,e),null);
});
