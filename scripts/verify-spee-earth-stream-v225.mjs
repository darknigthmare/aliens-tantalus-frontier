// V225 — A map that follows the walker. The tiles are built by hand: an invented town several kilometres wide, no recorded map data, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deflateSync,crc32} from 'node:zlib';
import {column,row} from '../src/spee/earth/tiles.mjs';
import {projection} from '../src/spee/earth/shapes.mjs';
import {createTileLoader,loadEarth,ZOOM} from '../src/spee/earth/sources.mjs';
import {buildZone} from '../src/spee/earth/zone.mjs';
import {createEarthStream} from '../src/spee/earth/stream.mjs';
import {createJobs} from '../src/spee/earth/jobs.mjs';
import {createSolids} from '../src/spee/earth/solids.mjs';
import {createStreets} from '../src/spee/earth/lanes.mjs';
import {createEarthWalk} from '../src/spee/earth/walk.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {TEXT_KEYS,TEXT_PAIRS} from '../src/spee/game/text.mjs';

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
for(let i=-50;i<18;i++)for(let j=-9;j<9;j++)WORLD.building.push({id:id++,type:3,pts:rect(i*100+20,j*100+20,34,30),tags:{render_height:14}});
for(let i=-50;i<18;i++)for(let j=-9;j<=9;j++){WORLD.transportation.push({id:id++,type:2,pts:[[i*100,j*100],[i*100+100,j*100]],tags:{class:j?'minor':'primary'}});if(j<9)WORLD.transportation.push({id:id++,type:2,pts:[[i*100,j*100],[i*100,j*100+100]],tags:{class:'minor'}});}
const link={up:true},asked=[],serve=world=>async(url,opt)=>{asked.push([url,opt]);if(!link.up)throw new TypeError('no link');let m;const body=/planet$/.test(url)?new TextEncoder().encode('{"tiles":["https://tiles.openfreemap.org/planet/x/{z}/{x}/{y}.pbf"]}'):(m=url.match(/(\d+)\/(\d+)\/(\d+)\.pbf$/))?tile(+m[2],+m[3],world):(m=url.match(/(\d+)\/(\d+)\/(\d+)\.png$/))?relief(+m[1],+m[2]):null;return {ok:true,status:200,arrayBuffer:async()=>body.buffer.slice(body.byteOffset,body.byteOffset+body.byteLength)};};
const memory=()=>{const m=new Map();return {m,get:async k=>m.get(k),set:async(k,v)=>void m.set(k,v),trim:async()=>0};};
const place=async()=>{link.up=true;const zone=buildZone(await loadEarth({lat:LAT,lon:LON},{radius:1200,loader:createTileLoader({fetch:serve(WORLD),cache:memory()})}),{name:'Essai',bloc:'wy'});assert.ok(zone.ok);zone.stream=createEarthStream(zone);return zone;};
const breathe=()=>new Promise(ok=>setImmediate(ok)),unit=()=>{const q=createCareer({name:'Petrel'}).motorPool();return {id:q.pick,...q.units[q.pick]};};
// Moves the eye in a straight line, as a vehicle would, and lets the work go on a little every step.
async function run(zone,from,to,speed=25,each=()=>{}){const L=Math.hypot(to.x-from.x,to.z-from.z),n=Math.ceil(L/speed/.05),e={x:from.x,z:from.z};for(let i=0;i<=n;i++){e.x=from.x+(to.x-from.x)*i/n;e.z=from.z+(to.z-from.z)*i/n;zone.stream.step(e,.05);zone.jobs.run(6);await breathe();each(e,i);}}

test('work is spread, ordered, never doubled, and one failure stops nothing else',()=>{
 let t=0;const j=createJobs({now:()=>t}),log=[],g=function*(n,k){for(let i=0;i<k;i++){t+=1;log.push(n);yield;}return n;};
 assert.ok(j.add(g('b',4),{rank:2,key:'b'}));assert.ok(!j.add(g('b',4),{rank:2,key:'b'}));j.add(g('a',3),{rank:1,key:'a',then:v=>log.push('done '+v)});j.run(2);assert.deepEqual(log,['a','a']);
 const say=console.error;console.error=()=>{};j.add((function*(){yield;throw Error('x');})(),{rank:0});for(let i=0;i<12;i++)j.run(2);console.error=say;assert.equal(j.stats.failed,1);assert.equal(j.size,0);assert.equal(log.filter(x=>x==='b').length,4);assert.ok(log.includes('done a'));
 let freed=false;j.add((function*(){try{for(;;){t+=1;yield;}}finally{freed=true;}})(),{key:'c'});j.run(1);t+=1;j.cancel('c');assert.ok(freed);assert.equal(j.size,0);
});
test('the ground stays under the wheels for four kilometres at 25 m/s; what is behind is let go; coming back finds the same town',async()=>{
 const zone=await place(),v=zone.version,was=[...zone.buildingsNear(60,60,120)].map(b=>[b.id,b.h,b.x.toFixed(2)].join()).sort(),land=zone.land(40,40),lists=[zone.roads,zone.buildings,zone.water];let lost=0,most=0,first=zone.tiles.length;assert.ok(was.length>1);
 await run(zone,{x:0,z:0},{x:4000,z:0},25,e=>{if(!zone.ready(e.x,e.z))lost++;most=Math.max(most,zone.tiles.length);});
 assert.equal(lost,0);assert.ok(zone.version>v);assert.ok(zone.stream.stats.built>3&&zone.stream.stats.dropped>0,JSON.stringify(zone.stream.stats));assert.ok(most<first+22,'tiles kept: '+most);assert.ok(!zone.ready(-1100,0),'the first tiles are let go');
 // Everything others ask of the zone answers out there.
 const near=[...zone.buildingsNear(4000,0,150)],b=near[0];assert.ok(near.length>2);assert.ok(zone.blocked(b.x,b.z));assert.ok([...zone.roadsNear(4000,0,60)].length>2);assert.ok(zone.onRoad(4000,zone.spot.y));assert.ok(Number.isFinite(zone.land(4000,0)));
 const s=createSolids(zone),o={x:b.box.x0-.1,z:b.z,y:zone.land(b.x,b.z)};s.settle(o);assert.ok(o.x<b.box.x0-.3||zone.blocked(b.box.x0-.6,b.z));
 assert.ok(lists.every((l,i)=>l===[zone.roads,zone.buildings,zone.water][i]),'lists keep their identity');
 await run(zone,{x:4000,z:0},{x:0,z:0});for(let i=0;i<400&&zone.jobs.size;i++){zone.jobs.run(20);await breathe();}
 assert.deepEqual([...zone.buildingsNear(60,60,120)].map(b=>[b.id,b.h,b.x.toFixed(2)].join()).sort(),was);assert.equal(zone.land(40,40),land);zone.stream.close();
});
test('walls are filed by name: posed, replaced, removed, given back',async()=>{
 const zone=await place(),s=createSolids(zone),b=[...zone.buildingsNear(60,60,120)][0],y=zone.land(b.x,b.z),at=()=>{const o={x:b.box.x0+.05,z:(b.box.y0+b.box.y1)/2,y};s.settle(o);return Math.abs(o.x-b.box.x0-.05);};
 assert.ok(at()>.1);s.remove(b.id);assert.ok(at()<1e-6);s.restore(b.id);assert.ok(at()>.1);
 const free={x:0,z:30},wall=[{ax:-2,az:30,bx:2,bz:30,y0:-1e3,y1:1e3}],hit=()=>{const o={x:0,z:29.9,y:zone.land(0,30)};s.settle(o);return Math.abs(o.z-29.9)>.1;};assert.ok(free&&!hit());s.add('gate',wall);assert.ok(hit());assert.ok(s.ray([0,zone.land(0,25)+1,25],[0,0,1],20)<5.1);s.add('gate',[]);assert.ok(!hit());s.add('gate',wall);s.remove('gate');assert.ok(!hit());zone.stream.close();
});
test('without a link one slows, stops and is told; the way opens again when tiles come back',async()=>{
 const zone=await place(),w=createEarthWalk(zone,{people:0,guards:0}),p=w.player;link.up=false;let edge=zone.tiles.reduce((m,t)=>Math.max(m,t.x1),-1e9);
 p.x=edge-160;p.z=zone.spot.y+3;p.y=zone.land(p.x,p.z);let worst=0,last=null;for(let i=0;i<1500;i++){w.step(.05,{forward:1,sprint:true,yaw:Math.PI/2});const v=Math.hypot(p.vx,p.vz);if(last!==null)worst=Math.max(worst,last-v);last=v;if(i%10===0)await breathe();}
 assert.ok(p.x>edge-60&&p.x<edge,'stops near the edge: '+(edge-p.x));assert.ok(zone.ready(p.x,p.z));assert.ok(w.edge>1);assert.ok(worst<1.5,'no jolt: '+worst);assert.ok(zone.stream.silent);
 link.up=true;const x=p.x;for(let i=0;i<2400&&p.x<x+120;i++){w.step(.05,{forward:1,sprint:true,yaw:Math.PI/2});zone.jobs.run(8);await breathe();}assert.ok(p.x>x+100,'opens again: '+(p.x-x));assert.ok(!zone.stream.silent);zone.stream.close();
});
test('at the wheel the same edge: the machine brakes before it, and can turn back',async()=>{
 const zone=await place(),w=createEarthWalk(zone,{people:0,guards:0,ride:unit()});assert.ok(w.machine);link.up=false;const p=w.player,v=w.machine.rig.ride,edge=zone.tiles.reduce((m,t)=>Math.max(m,t.x1),-1e9);
 // Beside the pylons of the guided line, which stand in the middle of the avenue.
 const lane=zone.spot.y+3;p.vehicle=true;p.seat='drive';v.on=true;v.x=edge-330;v.z=lane;v.yaw=Math.PI/2;let top=0;for(let i=0;i<1400;i++){const h=Math.PI/2+Math.atan((v.z-lane)*.05);w.step(.05,{forward:1,side:Math.max(-1,Math.min(1,(h-v.yaw)*2)),yaw:v.yaw});top=Math.max(top,v.speed);if(i%10===0)await breathe();}
 assert.ok(top>6,'it did drive: '+top);assert.ok(v.x>edge-90&&v.x<edge-4,'held at '+(edge-v.x));assert.ok(Math.abs(v.speed)<1);assert.ok(w.edge>1);
 const x=v.x;for(let i=0;i<200;i++)w.step(.05,{forward:-1,side:0,yaw:v.yaw});assert.ok(v.x<x-5,'backs away: '+(x-v.x));assert.equal(w.edge,0);link.up=true;zone.stream.close();
});
test('streets follow, and a tile that comes in far away does not start them over',async()=>{
 const zone=await place(),s=createStreets(zone);s.follow(0,0,1e9);const n=s.built;zone.version++;for(let i=0;i<50;i++)s.follow(0,0,5);assert.equal(s.built,n);
 await run(zone,{x:0,z:0},{x:2600,z:0});for(let i=0;i<4000&&!s.follow(2600,0,5);i++);assert.ok(s.built>n);const e=s.net.index.near(2600,0,60);assert.ok([...e].some(q=>q.drive));zone.stream.close();
});
test('requests carry a tile number and nothing else; the words exist in both languages; the logic draws nothing',()=>{
 assert.ok(asked.length>20);for(const [u,o] of asked){assert.match(u,/^https:\/\/(tiles\.openfreemap\.org|s3\.amazonaws\.com)\//);assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer');}
 for(const k of ['es_silent','es_slow']){const t=TEXT_PAIRS[TEXT_KEYS.indexOf(k)];assert.ok(t?.[0]&&t[1]&&t[0]!==t[1]);}
 for(const f of ['stream','jobs','solids','zone','walk'])assert.doesNotMatch(readFileSync(new URL('../src/spee/earth/'+f+'.mjs',import.meta.url),'utf8'),/from 'three'|geolocation|navigator\.|Math\.random/);
});
