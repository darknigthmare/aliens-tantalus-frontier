// V224 — The real Earth on foot. Tiles below are built by hand: an invented town, no recorded map data, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deflateSync,crc32} from 'node:zlib';
import {vector,column,row} from '../src/spee/earth/tiles.mjs';
import {projection,area,contains} from '../src/spee/earth/shapes.mjs';
import {createTileLoader,loadEarth,openTileCache,EarthOffline,ATTRIBUTION,CACHE,ZOOM,covering} from '../src/spee/earth/sources.mjs';
import {buildZone,heightField,PLAY,BLOCS,UNKNOWN_HEIGHT} from '../src/spee/earth/zone.mjs';
import {createEarthWalk} from '../src/spee/earth/walk.mjs';
import {sunAt,weatherAt} from '../src/spee/earth/sun.mjs';
import {TEXT_KEYS,TEXT_PAIRS} from '../src/spee/game/text.mjs';

const TEXT=Object.fromEntries(TEXT_KEYS.map((k,i)=>[k,TEXT_PAIRS[i]]));
const LAT=44.5,LON=3.2,EXT=4096,P=projection(LAT,LON);
// --- A tiny vector-tile writer (only what the reader needs) -----------------------------------------------------------------
const varint=n=>{const o=[];do{let b=n%128;n=Math.floor(n/128);o.push(n?b|128:b);}while(n);return o;},field=(id,wire,body)=>[...varint(id*8+wire),...(wire===2?[...varint(body.length),...body]:body)],str=s=>[...new TextEncoder().encode(s)],zig=n=>n<0?-n*2-1:n*2;
function tile(x,y,world){const layers=[];for(const [name,items] of Object.entries(world)){const keys=[],values=[],feats=[];for(const f of items){
  const pts=f.pts.map(([e,s])=>{const [la,lo]=P.degrees(e,s);return [Math.round((column(lo,ZOOM)-x)*EXT),Math.round((row(la,ZOOM)-y)*EXT)];}),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);if(Math.max(...xs)<0||Math.min(...xs)>EXT||Math.max(...ys)<0||Math.min(...ys)>EXT)continue;
  const tags=[];for(const [k,v] of Object.entries(f.tags??{})){let i=keys.indexOf(k);if(i<0)i=keys.push(k)-1;let j=values.indexOf(v);if(j<0)j=values.push(v)-1;tags.push(i,j);}
  const g=[];let cx=0,cy=0;pts.forEach(([a,b],i)=>{if(i===0)g.push(9);if(i===1)g.push((pts.length-1)*8+2);g.push(zig(a-cx),zig(b-cy));cx=a;cy=b;});if(f.type===3)g.push(15);
  feats.push(field(2,2,[...field(1,0,varint(f.id)),...field(2,2,tags.flatMap(varint)),...field(3,0,varint(f.type)),...field(4,2,g.flatMap(varint))]));}
 if(feats.length)layers.push(...field(3,2,[...field(15,0,varint(2)),...field(1,2,str(name)),...feats.flat(),...keys.flatMap(k=>field(3,2,str(k))),...values.flatMap(v=>field(4,2,typeof v==='number'?field(4,0,varint(v)):field(1,2,str(v)))),...field(5,0,varint(EXT))]));}
 return new Uint8Array(layers);}
const chunk=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'latin1');d.copy(b,8);b.writeUInt32BE(crc32(b.subarray(4,8+d.length)),8+d.length);return b;};
// A relief picture whose height is a plane: h = 500 + slope along x, in Terrarium colours.
const relief=(z,x)=>{const raw=Buffer.alloc(256*769);for(let j=0;j<256;j++)for(let i=0;i<256;i++){const e=(((x+(i+.5)/256)/2**z*360-180)-LON)*79600,h=500+e*.02+32768,o=j*769+1+i*3;raw[o]=h>>8;raw[o+1]=h&255;raw[o+2]=Math.floor(h%1*256);}const head=Buffer.alloc(13);head.writeUInt32BE(256,0);head.writeUInt32BE(256,4);head[8]=8;head[9]=2;return new Uint8Array(Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));};
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
let id=1;const WORLD={building:[],transportation:[],transportation_name:[],water:[]};
for(let i=-5;i<5;i++)for(let j=-5;j<5;j++)WORLD.building.push({id:id++,type:3,pts:rect(i*60+12,j*60+12,34,30),tags:(i+j)%2?{render_height:14}:{}});
for(let i=-5;i<=5;i++){WORLD.transportation.push({id:id++,type:2,pts:[[i*60,-330],[i*60,330]],tags:{class:'minor'}},{id:id++,type:2,pts:[[-330,i*60],[330,i*60]],tags:{class:i?'minor':'primary'}});}
WORLD.transportation_name.push({id:id++,type:2,pts:[[-330,0],[330,0]],tags:{class:'primary',name:'Rue des Essais'}});
WORLD.water.push({id:id++,type:3,pts:rect(-600,200,1200,300),tags:{class:'lake'}});
const asked=[],serve=world=>async(url,opt)=>{asked.push([url,opt]);let m;const body=/planet$/.test(url)?new TextEncoder().encode('{"tiles":["https://tiles.openfreemap.org/planet/x/{z}/{x}/{y}.pbf"]}'):(m=url.match(/(\d+)\/(\d+)\/(\d+)\.pbf$/))?tile(+m[2],+m[3],world):(m=url.match(/(\d+)\/(\d+)\/(\d+)\.png$/))?relief(+m[1],+m[2]):null;return {ok:true,status:200,arrayBuffer:async()=>body.buffer.slice(body.byteOffset,body.byteOffset+body.byteLength)};};
const memory=()=>{const m=new Map();return {m,get:async k=>m.get(k),set:async(k,v)=>void m.set(k,v),trim:async()=>0};};
const cache=memory(),raw=await loadEarth({lat:LAT,lon:LON},{loader:createTileLoader({fetch:serve(WORLD),cache})}),zone=buildZone(raw,{name:'Essai',bloc:'wy'});

test('tiles are decoded, sewn and placed in metres; relief is read',()=>{
 assert.ok(Math.abs(raw.relief(0,0)-500)<1.5);assert.ok(raw.relief(300,0)>raw.relief(-300,0)+8);
 assert.equal(raw.layers.building.length,100,'a building cut by a tile edge must come back as one');
 const b=raw.layers.building.find(q=>q.lines[0].some(([x,y])=>Math.abs(x-12)<.6&&Math.abs(y-12)<.6));assert.ok(b);assert.ok(Math.abs(Math.abs(area(b.lines[0]))-34*30)<30);
 assert.throws(()=>vector(new Uint8Array([26,200,1]),['water']),RangeError);
 assert.ok(covering(LAT,LON,1700,ZOOM).length<=16);
});
test('requests say nothing about the player, and only the landing asks for them',async()=>{
 for(const [url,o] of asked){assert.match(url,/^https:\/\/(tiles\.openfreemap\.org|s3\.amazonaws\.com\/elevation-tiles-prod)\//);assert.ok(!url.includes('?'));assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer');assert.equal(o.headers,undefined);}
 const src=['tiles','shapes','sources','zone','walk','sun'].map(n=>readFileSync(new URL(`../src/spee/earth/${n}.mjs`,import.meta.url),'utf8')).join('\n');assert.doesNotMatch(src,/geolocation|navigator\./);assert.match(CACHE,/^uscm\.spee\./);
 const main=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');assert.doesNotMatch(main,/^import .*earth\/(sources|zone|walk)/m);assert.match(main,/import\('\.\.\/\.\.\/src\/spee\/earth\/sources\.mjs'\)/);
});
test('a place already visited works from the device; a new one offline is refused cleanly',async()=>{
 const dead=async()=>{throw new TypeError('offline');},again=await loadEarth({lat:LAT,lon:LON},{loader:createTileLoader({fetch:dead,cache})});assert.equal(again.layers.building.length,100);
 await assert.rejects(loadEarth({lat:LAT,lon:LON},{loader:createTileLoader({fetch:dead,cache:memory()})}),EarthOffline);await assert.rejects(loadEarth({lat:NaN,lon:0}),EarthOffline);
 const none=openTileCache(null);assert.equal(await none.get('a'),undefined);await none.set('a',1);assert.equal(await none.trim(),0);
});
test('the zone keeps real outlines and says which heights are guessed',()=>{
 assert.equal(zone.ok,true);assert.equal(zone.bloc,'wy');assert.equal(zone.buildings.filter(b=>b.known).length,50);
 for(const b of zone.buildings){assert.ok(b.known?Math.abs(b.h-14)<.01:b.h>2&&b.h<40);assert.ok(b.y1>b.yb);assert.equal(b.known,b.h===14&&b.known);}
 assert.ok(UNKNOWN_HEIGHT>0);assert.ok(zone.streetAt(0,0)==='Rue des Essais'||zone.streetAt(-zone.spot.x,zone.spot.y)==='Rue des Essais');
 assert.ok(!zone.blocked(0,0,4),'the craft needs clear ground');assert.ok(Math.abs(zone.land(0,0))<.5,'height zero is the landing spot');
 assert.ok(zone.wetAt(zone.spot.x,zone.spot.y-330),'the lake is where the map puts it');
 assert.ok(zone.parked.every(p=>!zone.blocked(p.x,p.z)&&!zone.wetAt(p.x,p.z)&&Math.hypot(p.x,p.z)>15));
});
test('open sea is refused with its own reason',async()=>{const sea=await loadEarth({lat:LAT,lon:LON},{loader:createTileLoader({fetch:serve({water:[{id:1,type:3,pts:rect(-4000,-4000,8000,8000),tags:{class:'ocean'}}]}),cache:memory()})});assert.deepEqual([buildZone(sea,{}).ok,buildZone(sea,{}).reason],[false,'water']);});
test('walking stays out of walls and water, stops at the limit, and the craft can be boarded',()=>{
 const w=createEarthWalk(zone,{people:8,label:()=>'x'}),p=w.player,s={x:p.x,z:p.z,y:p.y};let far=0;
 for(let k=0;k<12;k++){Object.assign(p,s,{vx:0,vz:0});for(let i=0;i<900;i++){w.step(.05,{yaw:k*.5236+Math.sin(i*.013)*.5,forward:1,sprint:true});assert.ok(!zone.blocked(p.x,p.z),`inside a wall at ${p.x},${p.z}`);assert.ok(!zone.wetAt(p.x,p.z));assert.ok(Number.isFinite(p.y));far=Math.max(far,Math.abs(p.x),Math.abs(p.z));}}
 assert.ok(far>60&&far<=PLAY+1);assert.ok(w.npcs.length>=8,'someone lives here: '+w.npcs.length);assert.ok(w.npcs.some(n=>n.outfit)&&w.npcs.some(n=>!n.outfit));
 assert.deepEqual(w.lever.act,['earthBoard']);assert.ok(w.lever.hold>=1);assert.ok(Math.hypot(w.lever.x,w.lever.z)<14);
});
test('height field agrees with its corners and planes',()=>{const f=heightField(20,5,(x,z)=>x*.5+z*.25);for(const [x,z] of [[0,0],[3.3,-7.1],[19,19]])assert.ok(Math.abs(f.at(x,z)-(x*.5+z*.25))<1e-4);assert.ok(contains(rect(0,0,2,2),1,1));});
test('sun follows longitude and season; weather is stable for a day',()=>{
 const noon=sunAt(0,0,new Date('2026-03-20T12:00Z')),other=sunAt(0,180,new Date('2026-03-20T12:00Z'));assert.ok(noon.elevation>80&&other.elevation<-80);assert.ok(sunAt(60,0,new Date('2026-06-21T12:00Z')).elevation>sunAt(60,0,new Date('2026-12-21T12:00Z')).elevation+40);
 const d=new Date('2026-05-05T10:00Z');assert.equal(weatherAt(LAT,LON,d),weatherAt(LAT,LON,d));
});
test('credits, texts and bloc marks are complete',()=>{
 for(const w of ['OpenStreetMap','OpenMapTiles','OpenFreeMap','Terrarium'])assert.ok(ATTRIBUTION.includes(w));
 for(const [k,v] of Object.entries(TEXT))if(k.startsWith('eg_')){assert.equal(v.length,2);assert.ok(v[0]&&v[1]);}assert.match(TEXT.eg_credit[0],/ODbL/);assert.match(TEXT.eg_credit[1],/OpenStreetMap contributors/);
 for(const b of ['wy','prodigy','threshold','lynch','dynamic','none'])for(const k of ['fr','en','colour','light','glyph'])assert.ok(BLOCS[b][k]!==undefined,b+k);
 const main=readFileSync(new URL('../tools/spee-preview/game-main.mjs',import.meta.url),'utf8');for(const m of main.matchAll(/L\('(eg_\w+)'/g))assert.ok(TEXT[m[1]],m[1]);assert.match(main,/q\.credit/);
});
test('a small building alone on a square stays a pavilion; the same one in a row does not',async()=>{
 const world={...WORLD,building:[...WORLD.building,{id:9001,type:3,pts:rect(-3,46,11,8),tags:{}},{id:9002,type:3,pts:rect(46.5,20,8,12),tags:{}}]},z=buildZone(await loadEarth({lat:LAT,lon:LON},{loader:createTileLoader({fetch:serve(world),cache:memory()})}),{});
 const small=z.buildings.filter(b=>b.size<150);assert.equal(small.length,2);const [lone,row]=small.sort((a,b)=>a.h-b.h);assert.ok(lone.h<4.5,String(lone.h));assert.ok(row.h>7,String(row.h));
});
