import test from 'node:test';
import assert from 'node:assert/strict';
import {tile} from './fixtures/flight-relief-v226.mjs';
import {createFlightRelief} from '../src/spee/earth/flight-relief.mjs';
import {packRelief,unpackRelief} from '../src/spee/earth/flight-relief-grid.mjs';
import {SOURCES,createTileLoader} from '../src/spee/earth/sources.mjs';
import {clearEarthAtlas,setEarthAtlas,mapRevision,mapHeight,mapWater,captureEarthRelief,flightFootprint} from '../src/spee/game/planet-maps.mjs';
import {terrainHeight,terrainKey} from '../src/spee/game/planet-terrain.mjs';
import {solarBody} from '../src/spee/game/solar-system.mjs';
import {evaluateLanding} from '../src/spee/game/planet-site.mjs';
import {createSpaceFlight} from '../src/spee/game/space-flight.mjs';

const earth=solarBody('earth'),start={lat:0,lon:0},rad=Math.PI/180;
const near=(x,y,d=.00001)=>assert.ok(Math.abs(x-y)<d,x+' vs '+y);
const copy=o=>JSON.parse(JSON.stringify(o));
const dead=async()=>{throw Error('offline');};
const solid=(r,g,b)=>({width:8,height:4,data:new Uint8Array(Array.from({length:32},()=>[r,g,b,255]).flat())});
const atlas=(land=255)=>setEarthAtlas({data:solid(20,0,land),day:solid(121,118,90)});
const sample=(p=start)=>mapHeight(earth,p.lat,p.lon);
const memory=()=>{const m=new Map();return {m,get:k=>m.get(k),set:(k,b)=>m.set(k,b),trim:()=>0};};
function server(ground=(x,y)=>430+.07*x-.03*y){
 const hits=[];
 const fetch=async(url,o)=>{
  const [x,y]=url.slice(SOURCES.relief.tile.length+4,-4).split('/').map(Number);
  hits.push({url,o,x,y});
  return new Response(tile(x,y,ground));
 };
 return {hits,fetch};
}
const visit=(h=975)=>captureEarthRelief({lat:0,lon:0,patch(x,y,step,n,grid){grid.fill(h);}});
test.afterEach(()=>clearEarthAtlas());

test('no URL before selection, no location leak, one atomic revision for the whole grid',async()=>{
 const {hits,fetch}=server(),cache=memory(),progress=[];
 atlas();
 const r=createFlightRelief({fetch,cache,onStep:p=>progress.push(p)});
 const revision=mapRevision(earth),key=terrainKey(earth),initial=sample();
 assert.equal(hits.length,0);assert.equal(r.restore(null),true);
 assert.equal(r.apply(),false);assert.equal(r.checkpoint(),null);
 const pending=r.request(start);
 assert.equal(r.status().pending,true);
 const result=await pending;
 assert.deepEqual(result,{ok:true,...start,radiusM:1024,source:'network'});
 assert.equal(hits.length,4);assert.equal(cache.m.size,4);
 for(const {url,o,x,y} of hits){
  assert.equal(url,SOURCES.relief.tile+'/14/'+x+'/'+y+'.png');
  assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer');
  assert.ok([8191,8192].includes(x)&&[8191,8192].includes(y));
 }
 assert.deepEqual(progress,[0,.25,.5,.75,1]);
 assert.equal(r.status().pending,false);assert.equal(r.status().ready,true);
 assert.equal(flightFootprint(earth),null);
 assert.equal(r.used(start),false);assert.equal(sample(),initial);assert.equal(mapRevision(earth),revision);
 assert.equal(r.apply(),true);assert.equal(r.apply(),false);
 assert.equal(r.status().active.source,'network');
 const box=flightFootprint(earth);
 assert.equal(box.radiusM,1024);near(box.halfLon,1024/6378137);
 assert.ok(r.used({lat:box.halfLat*.99,lon:-box.halfLon*.99}));
 assert.ok(!r.used({lat:box.halfLat*1.01,lon:-box.halfLon*.99}));
 assert.equal(flightFootprint(solarBody('moon')),null);
 assert.equal(mapRevision(earth),revision+1);assert.notEqual(terrainKey(earth),key);
 assert.ok(r.used(start));assert.ok(r.used({lat:0,lon:2*Math.PI}));assert.ok(!r.used({lat:.01,lon:0}));
 near(sample(),430,.001);assert.equal(sample(),terrainHeight(earth,0,0));
 assert.ok(sample({lat:.00005,lon:.00005})>432);
 assert.ok(sample({lat:-.00005,lon:-.00005})<428);
 near(sample({lat:0,lon:1024/6378137}),initial);
 const saved=copy(r.checkpoint());
 assert.ok(Buffer.byteLength(JSON.stringify(saved),'utf16le')<90000);
 saved.data='bad';assert.notEqual(saved.data,r.checkpoint().data);
 assert.ok(r.clear());assert.equal(sample(),initial);assert.equal(r.used(start),false);
 assert.equal(mapRevision(earth),revision+2);assert.equal(r.checkpoint(),null);assert.equal(flightFootprint(earth),null);
 r.dispose();r.dispose();assert.equal(r.status().closed,true);
 assert.deepEqual(await r.request(start),{ok:false,reason:'cancelled'});
});

test('V224 raw cache is shared, broken entries retried, offline cache-only reload',async()=>{
 atlas();const {hits,fetch}=server(),cache=memory();
 const v224=createTileLoader({fetch,cache});
 await v224.tile('relief',14,8191,8191);
 cache.m.set('relief/14/8191/8192',new Uint8Array(0));
 cache.m.set('relief/14/8192/8191',new Uint8Array([0,8,7]));
 const r=createFlightRelief({fetch,cache});
 assert.equal((await r.request(start)).source,'mixed');
 assert.equal(hits.length,4);r.apply();
 const saved=r.checkpoint();r.dispose();
 const offline=createFlightRelief({fetch:dead,cache});
 assert.equal((await offline.request(start)).source,'cache');offline.apply();
 assert.deepEqual(offline.checkpoint(),saved);
 await v224.tile('relief',14,8191,8192);assert.equal(hits.length,4);
 const revision=mapRevision(earth);
 assert.equal((await offline.request({lat:1,lon:-2})).reason,'offline');
 assert.equal(mapRevision(earth),revision);assert.equal(offline.apply(),false);
 assert.equal(offline.status().reason,'offline');assert.ok(offline.used(start));
 assert.deepEqual(offline.checkpoint(),saved);offline.dispose();
});

test('wrong coordinates, poles, no atlas, missing, malformed and incomplete tiles never move a contact',async()=>{
 const {fetch,hits}=server(),r=createFlightRelief({fetch});
 assert.equal((await r.request(start)).reason,'atlas');
 atlas();
 for(const target of [null,{}, {lat:2,lon:0},{lat:0,lon:Infinity}]){
  assert.equal((await r.request(target)).reason,'coordinates');
 }
 assert.equal((await r.request({lat:85*rad,lon:0})).reason,'polar');
 const aborted=new AbortController();aborted.abort();
 assert.equal((await r.request(start,{signal:aborted.signal})).reason,'cancelled');
 assert.equal(hits.length,0);r.dispose();
 const height=sample(),revision=mapRevision(earth);
 for(const [get,why] of [
  [async()=>new Response(null,{status:404}),'missing'],[async()=>new Response(new Uint8Array(0)),'missing'],
  [async()=>new Response(new Uint8Array(200)),'invalid'],
  [async()=>new Response(tile(8192,8192,()=>100).slice(0,-12)),'invalid'],
  [async(url,o)=>url.endsWith('8192/8192.png')?new Response(null,{status:204}):fetch(url,o),'missing'],
  [dead,'offline']
 ]){
  const c=createFlightRelief({fetch:get});
  assert.equal((await c.request(start)).reason,why);assert.equal(c.apply(),false);
  assert.equal(c.checkpoint(),null);assert.equal(sample(),height);assert.equal(mapRevision(earth),revision);
  c.dispose();
 }
});

test('a late response, cancellation before publication and a superseded owner cannot install a grid',async()=>{
 atlas();let stop=0,begin;
 const commenced=new Promise(ok=>{begin=ok;});
 const fetch=async(url,o)=>new Promise((resolve,reject)=>{
  o.signal.addEventListener('abort',()=>{stop++;reject(Error('interrupted'));},{once:true});
  begin();
 });
 const r=createFlightRelief({fetch});
 const first=r.request(start);await commenced;
 const next=r.request({lat:Math.PI/2,lon:0});
 assert.equal((await first).reason,'cancelled');assert.equal((await next).reason,'polar');assert.ok(stop);
 assert.equal(r.status().reason,'polar');
 const hung=createFlightRelief({fetch:async()=>new Promise(()=>{})});
 const taking=hung.request(start);hung.cancel();
 assert.equal((await taking).reason,'cancelled');assert.equal(hung.cancel(),false);hung.dispose();
 const q=createFlightRelief(server()),control=new AbortController();
 assert.ok((await q.request(start,{signal:control.signal})).ok);
 control.abort();assert.equal(q.status().ready,false);assert.equal(q.apply(),false);
 await q.request(start);assert.equal(q.apply(),true);
 const newer=createFlightRelief(server(()=>32));await newer.request(start);assert.equal(newer.apply(),true);
 assert.equal(sample(),32);assert.equal(q.clear(),false);
 q.dispose();r.dispose();assert.equal(sample(),32);newer.dispose();
});

test('a single signed grid preserves the shoreline, high plateaux, precision and the 90 kB budget',()=>{
 const at={lat:1.3241257563224,lon:-1.415617232342352};
 for(const values of [[0],[8632.235],[1,1.001,1.002],[-3421.5,-3221.3125,-2952.75],[-71,0,-.00001],[-10000,-1,-.01,0,.01,1,9261],[0,1e-5,1.5,50]]){
  const packed=packRelief(at,{patch(x,y,step,n,grid){
   for(let i=0;i<grid.length;i++)grid[i]=values[i%values.length];
   return true;
  }});
  const data=copy(packed.payload),resumed=unpackRelief(data);
  assert.deepEqual(packed.patch.grid,resumed.patch.grid);
  assert.ok(Buffer.byteLength(JSON.stringify(data),'utf16le')<90000);
  const delta=Math.max(...values)-Math.min(...values);
  for(let i=0;i<values.length;i++){
   const h=resumed.patch.grid.at(-1-i);
   near(h,values[i],delta/65533+.001);
   assert.equal(Math.sign(h),Math.sign(values[i]));
  }
 }
 assert.equal(packRelief(at,{patch(){return false;}}),null);
 assert.equal(packRelief(at,{patch(x,y,step,n,grid){grid.fill(NaN);return true;}}),null);
});

test('both sides of the date line, both high latitudes, masked island and submerged ground',async()=>{
 atlas(0);
 for(const sign of [-1,1]){
  const p={lat:84*rad*sign,lon:179.9999*rad*sign},cross={...p,lon:-p.lon};
  const source=server(()=>98.25);
  const r=createFlightRelief({...source,quality:2});
  const result=await r.request(p);
  assert.ok(result.ok,JSON.stringify(result));assert.ok(r.apply());assert.ok(r.used(cross));
  assert.ok(source.hits.length<=16);
  assert.ok(source.hits.some(h=>h.x===0));assert.ok(source.hits.some(h=>h.x===16383));
  assert.equal(sample(p),98.25);assert.equal(sample(cross),98.25);
  assert.equal(mapWater(earth,cross.lat,cross.lon),false);
  r.dispose();assert.equal(mapWater(earth,cross.lat,cross.lon),true);
 }
 atlas(255);const below=createFlightRelief(server(()=>-70));
 await below.request(start);below.apply();
 assert.equal(sample(),0);assert.equal(mapWater(earth,0,0),true);
 assert.equal(evaluateLanding(earth,0,0).reason,'water');below.dispose();
});

test('historical visits cannot shift an active checkpoint, corrupt saves never replace a good surface',async()=>{
 atlas();const global=sample();
 visit();assert.equal(sample(),975);
 const r=createFlightRelief(server());assert.equal(sample(),global);
 assert.ok((await r.request(start)).ok);r.apply();
 const saved=r.checkpoint(),original=sample(),revision=mapRevision(earth);
 visit(980);assert.equal(mapRevision(earth),revision);assert.equal(sample(),original);
 const altered=saved.data.replace(/^./,saved.data[0]==='0'?'1':'0');
 for(const bad of [{version:2},{lat:.3},{lon:3.3},{lo:-50000},{hi:25000},{radiusM:2},
  {sum:0},{data:saved.data.slice(2)},{data:altered},{data:null},{data:[]}]){
  assert.equal(r.restore({...saved,...bad}),false);
  assert.equal(r.status().reason,'invalid');assert.deepEqual(r.checkpoint(),saved);
  assert.equal(sample(),original);assert.equal(mapRevision(earth),revision);
 }
 r.dispose();assert.equal(sample(),980);
 clearEarthAtlas();
 const fresh=createFlightRelief({fetch:dead});
 assert.equal(fresh.restore(saved),false);assert.equal(fresh.status().reason,'atlas');
 atlas();assert.equal(fresh.restore(saved),true);
 assert.equal(sample(),original);assert.equal(fresh.status().active.source,'save');
 assert.ok(fresh.restore(undefined));assert.equal(sample(),global);
 fresh.dispose();
});

test('offline resume in descent and after walking keeps exact vessel, APC and Marine contacts',async()=>{
 atlas();
 const opts={systemId:'sol',bodyId:'earth'};
 let relief=createFlightRelief(server()),flight=createSpaceFlight(opts);
 const before=flight.s.target;
 assert.ok((await relief.request(start)).ok);
 assert.deepEqual(flight.s.target,before);
 assert.ok(relief.apply());
 assert.ok(flight.command('target',{...start,yaw:0}).ok);
 assert.equal(flight.s.target.groundM,sample());assert.ok(flight.s.target.apcReady);
 assert.ok(flight.command('approach').ok);
 for(let i=0;i<98;i++)flight.step(.1);
 assert.equal(flight.s.mode,'approach');
 function resume(){
  const saved=copy({...flight.checkpoint(),relief:relief.checkpoint()});
  const h=sample(),ground=evaluateLanding(earth,0,0);
  flight.dispose();relief.dispose();clearEarthAtlas();
  atlas();visit(1932);
  relief=createFlightRelief({fetch:dead,cache:memory()});
  assert.ok(relief.restore(saved.relief));assert.deepEqual(relief.checkpoint(),saved.relief);
  flight=createSpaceFlight(opts,saved);
  assert.equal(sample(),h);assert.deepEqual(evaluateLanding(earth,0,0),ground);
 }
 const airborne=flight.observer({sky:false});
 resume();assert.equal(flight.s.mode,'approach');
 assert.equal(flight.observer({sky:false}).heightM,airborne.heightM);
 for(let i=0;i<3000&&!flight.site;i++)flight.step(.1);
 assert.equal(flight.s.mode,'landed');
 assert.ok(flight.site.command('deploy').ok);
 for(let i=0;i<420;i++)flight.step(.05);
 assert.equal(flight.site.cargo.state.phase,'deployed');
 assert.ok(flight.site.command('leave').ok);
 for(let i=0;i<30;i++)flight.step(.05,{forward:1,yaw:.25});
 for(let i=0;i<15;i++)flight.step(.05,{yaw:.25});
 const contacts=()=>{
  const pose=({x,y,z,yaw})=>({x,y,z,yaw});
  return [pose(flight.site.state.main),pose(flight.site.state.apc),pose(flight.site.field.player)];
 };
 const landed=contacts();
 resume();assert.equal(flight.s.mode,'landed');assert.equal(flight.site.state.role,'marine');
 assert.deepEqual(contacts(),landed);
 flight.step(.05,{yaw:.25});
 near(flight.site.field.player.y,landed[2].y,.002);
 assert.equal(flight.site.cargo.state.phase,'deployed');
 flight.dispose();relief.dispose();
});

test('a blocked device cache does not prevent an explicit load or its self-contained save',async()=>{
 atlas();
 const r=createFlightRelief({...server(()=>723.25),cache:{get:dead,set:dead,trim:dead}});
 assert.equal((await r.request(start)).source,'network');r.apply();
 assert.equal(sample(),723.25);
 const saved=copy(r.checkpoint());
 const other=createFlightRelief({fetch:dead,cache:null});
 assert.ok(other.restore(saved));assert.equal(sample(),723.25);
 other.dispose();r.dispose();
});
