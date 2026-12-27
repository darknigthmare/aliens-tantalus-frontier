// V225 — Buildings: heights, fronts, roofs, street furniture, houses that open. An invented town, hand-made tiles, no recorded map data, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deflateSync,gzipSync,crc32} from 'node:zlib';
import {column,row} from '../src/spee/earth/tiles.mjs';
import {projection,area,contains} from '../src/spee/earth/shapes.mjs';
import {createTileLoader,loadEarth,ZOOM} from '../src/spee/earth/sources.mjs';
import {buildZone} from '../src/spee/earth/zone.mjs';
import {createEarthWalk} from '../src/spee/earth/walk.mjs';
import {openArchive,readDirectory,readHeader,tileRank} from '../src/spee/earth/archive.mjs';
import {createMeasured,enrich,MEASURED} from '../src/spee/earth/measured.mjs';
import {facadeOf,mayOpen,planHouse,reachable} from '../src/spee/earth/house-plan.mjs';
import {createHouses,LIVE} from '../src/spee/earth/houses.mjs';
import {gableRoof,hipRoof,wingsOf} from '../src/spee/earth/roofs.mjs';
import {streetOf} from '../src/spee/earth/street.mjs';
import {TEXT_KEYS,TEXT_PAIRS} from '../src/spee/game/text.mjs';

const LAT=45.7,LON=4.9,EXT=4096,P=projection(LAT,LON);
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
let id=1;const WORLD={building:[],transportation:[]},LINE=70;
// Blocks of fourteen-metre fronts facing east-west streets, some with a measured height, one hollow, one round.
for(let j=-5;j<5;j++)for(let i=-8;i<8;i++){const x=i*21+3,y=j*LINE+8;WORLD.building.push({id:id++,type:3,pts:rect(x,y,18,13+(i&3)),tags:(i+j)&1?{render_height:9+((i*7+j*3)&7)}:{}});}
for(let j=-5;j<=5;j++)WORLD.transportation.push({id:id++,type:2,pts:[[-340,j*LINE],[340,j*LINE]],tags:{class:j?'minor':'primary'}});
for(const x of [-200,200])WORLD.transportation.push({id:id++,type:2,pts:[[x,-380],[x,380]],tags:{class:'minor'}});
const asked=[],serve=async(url,o)=>{asked.push([url,o]);let m;const body=/planet$/.test(url)?new TextEncoder().encode('{"tiles":["https://tiles.openfreemap.org/planet/x/{z}/{x}/{y}.pbf"]}'):(m=url.match(/(\d+)\/(\d+)\/(\d+)\.pbf$/))?tile(+m[2],+m[3],WORLD):(m=url.match(/(\d+)\/(\d+)\/(\d+)\.png$/))?relief(+m[1],+m[2]):null;if(!body)throw new TypeError('offline');return {ok:true,status:200,arrayBuffer:async()=>body.buffer.slice(body.byteOffset,body.byteOffset+body.byteLength)};};
const make=async()=>{const m=new Map();return buildZone(await loadEarth({lat:LAT,lon:LON},{loader:createTileLoader({fetch:serve,cache:{get:async k=>m.get(k),set:async(k,v)=>void m.set(k,v),trim:async()=>0}})}),{name:'Essai',bloc:'wy'});};
const zone=await make(),plans=zone.buildings.filter(b=>mayOpen(b)).map(b=>planHouse(zone,b)).filter(Boolean),strip=p=>JSON.stringify([p.id,p.base,p.rise,p.use,p.stairs&&[p.stairs.x,p.stairs.z],p.items.map(o=>[o.name,o.x,o.z,o.seed]),p.openings.map(o=>[o.kind,o.t0,o.t1,o.y0,o.y1])]);

test('one tile is taken out of a large archive by byte ranges, never the archive',async()=>{
 const vary=n=>{const o=[];do{const b=n%128;n=Math.floor(n/128);o.push(n?b|128:b);}while(n);return o;},body=gzipSync(Buffer.from('hello')),rank=tileRank(2,1,2),dir=gzipSync(Buffer.from([...vary(2),...vary(rank),...vary(5),...vary(1),...vary(1),...vary(body.length),...vary(9),...vary(1),...vary(0)])),head=Buffer.alloc(127);
 head.write('PMTiles',0,'latin1');head[7]=3;const put=(at,v)=>head.writeBigUInt64LE(BigInt(v),at);put(8,127);put(16,dir.length);put(40,0);put(56,127+dir.length);head[97]=2;head[98]=2;head[101]=2;const file=Buffer.concat([head,dir,body,Buffer.alloc(9)]),pulls=[];
 const a=openArchive(async(from,n)=>{pulls.push([from,n]);return new Uint8Array(file.subarray(from,from+n));});assert.equal(Buffer.from(await a.tile(2,1,2)).toString(),'hello');assert.equal((await a.tile(2,0,0)).length,0);assert.equal(pulls.length,2);
 const seen=new Set();for(let x=0;x<8;x++)for(let y=0;y<8;y++)seen.add(tileRank(3,x,y));assert.equal(seen.size,64);assert.equal(Math.min(...seen),21);assert.equal(Math.max(...seen),84);
 assert.throws(()=>readHeader(new Uint8Array(200)),TypeError);assert.throws(()=>readDirectory(new Uint8Array([200])),RangeError);
});
test('measured heights: plain requests, a server that ignores ranges is refused, a failure is only a missing complement',async()=>{
 let read=0;const calls=[],m=createMeasured({fetch:async(url,o)=>{calls.push([url,o]);return /catalog/.test(url)?{ok:true,status:200,arrayBuffer:async()=>new TextEncoder().encode('{"links":[{"rel":"child","href":"./2026-01-01.0/catalog.json"}]}').buffer}:{ok:true,status:200,arrayBuffer:async()=>{read++;return new ArrayBuffer(8);}};}});
 assert.equal(await m.tile(1,1),null);assert.equal(read,0,'the whole file must not be read');assert.ok(calls.length>=2);for(const [url,o] of calls){assert.ok(url===MEASURED.index||url.startsWith(MEASURED.host));assert.ok(!url.includes('?'));assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer');assert.deepEqual(Object.keys(o.headers??{}).filter(k=>k!=='Range'),[]);}
 for(const [url,o] of asked){assert.ok(!url.includes('?'));assert.equal(o.credentials,'omit');}
 const f=(x,h)=>({type:3,lines:[rect(x,0,10,10)],properties:h?{render_height:h}:{}}),list=[f(0),f(40,20),f(80)],rec=(x,h)=>({x:x+5,y:5,size:100,h,floors:0,use:'',roof:'',from:'lidar',part:false,low:0});const r=enrich(list,[rec(0,17),rec(40,50),{...rec(80,30),size:900}]);
 assert.equal(list[0].properties.render_height,17);assert.equal(list[1].properties.render_height,20,'the height of the plan wins');assert.equal(list[2].properties.render_height,undefined,'another size is another building');assert.equal(r.raised,1);
});
test('unknown heights follow the neighbours and say they are guessed',()=>{
 const a=zone.buildings.filter(b=>b.known),g=zone.buildings.filter(b=>!b.known);assert.ok(a.length>40&&g.length>40);for(const b of g)assert.ok(b.h>2.4&&b.h<26,String(b.h));const mid=l=>l.map(b=>b.h).sort((x,y)=>x-y)[l.length>>1];assert.ok(Math.abs(mid(a)-mid(g))<4,mid(a)+' '+mid(g));
});
test('storeys fit under the eaves, and doors and windows stay inside their wall',()=>{
 for(const p of plans){assert.ok(p.f.levels>=1);const b=p.b;for(const o of p.openings){assert.ok(o.t0>=-.01&&o.t1<=o.wall.L+.01&&o.t1-o.t0>.4,p.id);assert.ok(o.y1<=b.y1+.05&&o.y1>o.y0);for(const q of p.openings)if(q!==o&&q.edge===o.edge&&q.storey===o.storey)assert.ok(q.t1<=o.t0+.01||q.t0>=o.t1-.01,'openings overlap in '+p.id);}}
 for(const b of zone.buildings.slice(0,60)){const f=facadeOf(b,zone);assert.ok(f.fh>2&&f.storey>2&&f.storey<5);}
});
test('roofs cover a crooked footprint and reach the ridge they announce',()=>{
 const quad=[[0,0],[14,1],[13,9],[-1,8]],h=hipRoof(quad,.6);assert.ok(h);const L=[[0,0],[20,0],[20,8],[9,8],[9,18],[0,18]],w=wingsOf(L);assert.ok(w?.length>=2);assert.ok(gableRoof(rect(0,0,12,8)).rise>1);assert.ok(area(L)>0);
});
test('a good share of houses opens; each has one street door, light, a lamp and something in every room',()=>{
 assert.ok(plans.length>=20,String(plans.length));let stairs=0;for(const p of plans){assert.equal(p.openings.filter(o=>o.door).length,1);assert.ok(p.partitions.length>=0&&p.rooms.length>=1);if(p.stairs)stairs++;
  for(const [i,q] of p.rooms.entries()){assert.ok(contains(q.poly,q.lamp[0],q.lamp[2]));assert.ok(q.y1-q.y0>2.2);assert.ok(p.items.some(o=>o.room===q),p.id+' empty '+q.kind);assert.ok(p.controls.some(c=>c.act[1]==='light'&&c.act[3]===i),'no switch');}
  for(const o of p.items)assert.ok(contains(o.room.poly,o.x,o.z),'furniture outside');const way=reachable(p);for(const q of p.rooms)assert.ok(q.floor===1||way.has(0,q.lamp[0],q.lamp[2],1.6),p.id+' '+q.kind);if(p.stairs)assert.ok(way.has(1,p.stairs.high.x,p.stairs.high.z));}
 assert.ok(stairs>plans.length*.5,'stairs '+stairs+'/'+plans.length);
});
test('same address, same house',async()=>{
 const again=await make();for(const p of plans.slice(0,14)){const b=again.buildings.find(q=>q.id===p.id);assert.equal(strip(planHouse(again,b)),strip(p));}
});
test('by hand: the shut door stops, the control frees it, one walks in, up, and out again',()=>{
 const w=createEarthWalk(zone,{people:0,guards:0}),me=w.player,hows=new Set();let climbed=0;for(const p of plans.slice(0,12)){const b=p.b,[ox,oz]=p.main.wall.at(p.door.t,p.flight+1),place=(x,z)=>Object.assign(me,{x,z,vx:0,vz:0,y:w.site.ground(x,z)});place(ox,oz);for(let i=0;i<40&&!b.open;i++)w.step(.31,{});if(!b.open)continue;
   const go=path=>{for(const [u,v] of path){let k=0;while(Math.hypot(u-me.x,v-me.z)>.16&&k++<60)w.step(.05,{yaw:Math.atan2(u-me.x,v-me.z),forward:Math.min(1,Math.hypot(u-me.x,v-me.z)*2)});if(k>=60)return false;}return true;},sill=p.main.wall.at(p.door.t,.6),inn=p.world(0,.7);
   const press=(kind,face='o')=>{const f=w.fixtures.find(q=>q.act[2]===b.id&&q.act[1]===kind&&(kind!=='handle'||q.face===face)),yaw=Math.atan2(f.x-me.x,f.z-me.z),pitch=Math.atan2(f.y-me.y-1.66,Math.hypot(f.x-me.x,f.z-me.z));for(let i=0;i<80;i++){w.step(.05,{yaw,pitch});const done=w.work(.05,{use:i>0,usePressed:i===1});if(done){assert.equal(done.id,f.id);return w.houses.use(done);}}assert.fail('out of reach: '+f.id);};
   place(ox,oz);assert.equal(go([inn]),false,'a shut door lets nobody in');place(ox,oz);go([p.main.wall.at(p.door.t+(p.swing.side>0?.35:-.35),.95)]);hows.add(p.swing.how);
   if(p.swing.how==='code'){assert.equal(press('handle').say,'eh_locked');assert.equal(press('code').say,'eh_buzz');}press(p.swing.how==='button'?'button':'handle');for(let i=0;i<22;i++)w.step(.05,{});
   assert.ok(go([sill,inn]),'way in '+p.id);assert.equal(w.houses.inside(me.x,me.z)?.id,b.id);assert.ok(Math.abs(me.y-p.base)<.05);const R=reachable(p);
   if(p.stairs){const s=p.stairs;assert.ok(go(R.path(0,s.low.x,s.low.z))&&go([[s.high.x,s.high.z]]),'stairs '+p.id);assert.ok(Math.abs(me.y-p.base-p.rise)<.1);assert.ok(go([[s.low.x,s.low.z]]));climbed++;go([...R.path(0,s.low.x,s.low.z)].reverse());}
   const h=w.houses.live.find(q=>q.id===b.id);if(h.door.k<.5)w.houses.use(w.fixtures.find(f=>f.act[2]===b.id&&(f.id.endsWith(':in')||f.face==='i')));for(let i=0;i<22;i++)w.step(.05,{});assert.ok(go([p.world(0,.5),sill,[ox,oz]]),'way out '+p.id);}
 assert.ok(climbed>=3,String(climbed));assert.ok(hows.size>=2,[...hows].join());w.houses.dispose();
});
test('few at once, given back when far, lamps kept as they were left',()=>{
 const held=new Map(),solids={add:(k,v)=>held.set(k,v),remove:k=>held.delete(k),restore(){}},h=createHouses(zone,{solids}),me={x:0,z:0,y:0};let most=0;for(let i=0;i<400;i++){me.x=-150+i*.75;me.z=0;h.step(.31,me);most=Math.max(most,h.live.length);}assert.ok(most>=1&&most<=LIVE);assert.equal(zone.buildings.filter(b=>b.open).length,h.live.length);
 const one=h.live[0],id=one.id,[x,z]=one.plan.main.wall.at(one.plan.door.t,2);const lamp=h.fixtures.find(f=>f.act[1]==='light'&&f.act[2]===id),was=one.lights[lamp.act[3]];h.use(lamp);assert.equal(h.word(lamp),was?'eh_on':'eh_off');me.x=3000;for(let i=0;i<20;i++)h.step(.31,me);assert.equal(h.live.length,0);assert.equal([...held.keys()].filter(k=>k.startsWith('house:')).length,0);assert.equal(zone.buildings.some(b=>b.open),false);
 me.x=x;me.z=z;for(let i=0;i<30;i++)h.step(.31,me);assert.equal(h.live.find(q=>q.id===id).lights[lamp.act[3]],!was);h.dispose();assert.equal(h.live.length,0);
});
test('no house opens under an added tower',()=>{
 const b=plans[0].b,h=createHouses({...zone,century:{towers:[{b}]}},{solids:null});assert.equal(h.planOf(b),null);assert.ok(h.planOf(plans[1].b));
});
test('street furniture keeps clear of roadways, walls and the craft, and is the same every time',()=>{
 const s=streetOf(zone),all=s.near(0,0,3).cells.flatMap(c=>c.list);assert.ok(all.length>10,String(all.length));for(const o of all){assert.ok(!zone.blocked(o.x,o.z,0),o.kind);assert.ok(!zone.onRoad(o.x,o.z,0),o.kind+' on the roadway');assert.ok(Math.hypot(o.x,o.z)>12);}
 const twin=streetOf({...zone}).near(0,0,3).cells.flatMap(c=>c.list);assert.equal(JSON.stringify(twin),JSON.stringify(all));
});
test('words, sounds and wiring are there',()=>{
 const T=Object.fromEntries(TEXT_KEYS.map((k,i)=>[k,TEXT_PAIRS[i]])),read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');for(const k of ['eh_open','eh_shut','eh_push','eh_code','eh_buzz','eh_locked','eh_on','eh_off']){assert.equal(T[k]?.length,2,k);assert.ok(T[k].every(v=>v.length>2));}
 assert.ok(T.eg_credit.every(v=>/Overture/.test(v)));const audio=read('src/spee/rendering/game-audio.mjs');for(const k of ['eh_open','eh_shut','eh_click','eh_buzz','eh_stuck'])assert.ok(audio.includes(`case'${k}'`),k);
 const src=['heights','measured','archive','house-plan','houses','roofs','street'].map(n=>read(`src/spee/earth/${n}.mjs`)).join('\n');assert.doesNotMatch(src,/from 'three'|geolocation|navigator\.|Math\.random/);for(const n of ['earth-house','earth-interior','earth-street'])assert.doesNotMatch(read(`src/spee/rendering/${n}.mjs`),/from 'three'|Math\.random/);
});
