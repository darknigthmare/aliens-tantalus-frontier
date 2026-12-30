// V225 — A living town on the real Earth. The tiles are built by hand: an invented town, no recorded map data, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deflateSync,crc32} from 'node:zlib';
import {column,row} from '../src/spee/earth/tiles.mjs';
import {projection} from '../src/spee/earth/shapes.mjs';
import {createTileLoader,loadEarth,ZOOM} from '../src/spee/earth/sources.mjs';
import {buildZone} from '../src/spee/earth/zone.mjs';
import {createStreets,keepsLeft} from '../src/spee/earth/lanes.mjs';
import {createTraffic} from '../src/spee/earth/traffic.mjs';
import {createLife,bustle} from '../src/spee/earth/life.mjs';
import {createMovers} from '../src/spee/earth/movers.mjs';
import {createEarthWalk} from '../src/spee/earth/walk.mjs';
import {createEarthRide,parkBeside} from '../src/spee/earth/drive.mjs';
import {LINES,lineFor} from '../src/spee/earth/talk.mjs';
import {doppler,mixOf,VOICES} from '../src/spee/rendering/earth-audio.mjs';
import {createCareer} from '../src/spee/game/career.mjs';
import {TEXT_KEYS,TEXT_PAIRS} from '../src/spee/game/text.mjs';

const TEXT=Object.fromEntries(TEXT_KEYS.map((k,i)=>[k,TEXT_PAIRS[i]])),LAT=44.5,LON=3.2,EXT=4096,P=projection(LAT,LON);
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
for(let i=-5;i<5;i++)for(let j=-5;j<5;j++)if(j!==3&&j!==4)WORLD.building.push({id:id++,type:3,pts:rect(i*60+12,j*60+12,34,30),tags:{render_height:14}});
for(let i=-5;i<=5;i++)WORLD.transportation.push({id:id++,type:2,pts:[[i*60,-330],[i*60,170]],tags:{class:'minor',...(i===2?{oneway:1}:{})}});
for(let i=-5;i<=2;i++)WORLD.transportation.push({id:id++,type:2,pts:[[-330,i*60],[330,i*60]],tags:{class:i?'minor':'primary'}});
WORLD.transportation.push({id:id++,type:2,pts:[[-900,-345],[900,-345]],tags:{class:'rail'}});
WORLD.water.push({id:id++,type:3,pts:rect(-700,200,1400,400),tags:{class:'lake'}});
const asked=[],serve=world=>async(url,opt)=>{asked.push([url,opt]);let m;const body=/planet$/.test(url)?new TextEncoder().encode('{"tiles":["https://tiles.openfreemap.org/planet/x/{z}/{x}/{y}.pbf"]}'):(m=url.match(/(\d+)\/(\d+)\/(\d+)\.pbf$/))?tile(+m[2],+m[3],world):(m=url.match(/(\d+)\/(\d+)\/(\d+)\.png$/))?relief(+m[1],+m[2]):null;return {ok:true,status:200,arrayBuffer:async()=>body.buffer.slice(body.byteOffset,body.byteOffset+body.byteLength)};};
const memory=()=>{const m=new Map();return {m,get:async k=>m.get(k),set:async(k,v)=>void m.set(k,v),trim:async()=>0};};
const zone=buildZone(await loadEarth({lat:LAT,lon:LON},{loader:createTileLoader({fetch:serve(WORLD),cache:memory()})}),{name:'Essai',bloc:'wy'}),unit=()=>{const q=createCareer({name:'Petrel'}).motorPool();return {id:q.pick,...q.units[q.pick]};};
const full=()=>createLife(zone,{traffic:26,people:46,hour:12,fleet:{boats:4,moored:0,craft:4}}),body=(x=0,z=0)=>({x,z,y:zone.land(x,z),vx:0,vz:0,yaw:0});

test('streets join into one graph, one-way streets stay one-way, the side follows the country',()=>{
 const s=createStreets(zone);s.follow(0,0,1e9);assert.ok(s.net.edges.length>100);
 const E=s.net.edges.filter(e=>e.drive);assert.ok(E.some(e=>e.way===1)&&E.some(e=>e.way===-1),'the invented one-way street has a right and a wrong way');
 const t=createTraffic(zone,s,{count:26,seed:2});let along=0;for(let i=0;i<3000;i++){t.step(.05,{x:0,y:0,z:0},{soft:[],share:1});for(const c of t.cars){assert.notEqual(c.edge.way,-1,'nobody may drive back up a one-way street');if(c.edge.way===1)along++;}}assert.ok(along>0);
 assert.equal(keepsLeft(LAT,LON),false);assert.equal(keepsLeft(51.5,-.12),true);assert.equal(keepsLeft(35.66,139.7),true);assert.equal(keepsLeft(40.7,-74),false);
});
test('traffic drives without overlaps, off no road, and gives way to someone on the street',()=>{
 const s=createStreets(zone);s.follow(0,0,1e9);const t=createTraffic(zone,s,{count:26,seed:4}),eye={x:0,y:0,z:0};let over=0,n=0,off=0,sum=0;
 for(let i=0;i<2400;i++){t.step(.05,eye,{soft:[],share:1});if(i%10||i<400)continue;for(const c of t.cars){n++;sum+=c.v;if(!zone.onRoad(c.x,c.z,2.5))off++;for(const o of t.cars)if(o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<1.2)over++;}}
 assert.ok(n>500);assert.ok(sum/n>1.5,'traffic must flow: '+sum/n);assert.ok(off/n<.01,'off the road: '+off/n);assert.ok(over/n<.01,'overlaps: '+over/n);
 // Someone stands well ahead of a moving car: it brakes and does not hit them.
 // The spot itself must be free: nobody is dropped onto another car.
 const c=t.cars.find(q=>q.v>4&&!t.cars.some(o=>o!==q&&Math.hypot(o.x-q.x-q.fx*22,o.z-q.z-q.fz*22)<14));assert.ok(c);const o={x:c.x+c.fx*22,z:c.z+c.fz*22,r:.35,vx:0,vz:0,player:true};let hit=0;for(let i=0;i<200;i++){t.step(.05,eye,{soft:[o],share:1});hit+=t.events.filter(e=>e.type==='hit'&&e.speed>1.5).length;}assert.equal(hit,0);
});
test('same place, same steps, same town; a town of people stays out of walls',()=>{
 const run=()=>{const l=full(),p=body(),q=[];for(let i=0;i<900;i++)l.step(.05,p,[]);for(const c of l.cars.cars)q.push(c.x,c.z);for(const m of l.crowd.people)q.push(m.x,m.z);return{l,s:q.map(v=>v.toFixed(3)).join()};};
 const a=run(),b=run();assert.equal(a.s,b.s);assert.ok(a.l.crowd.people.length>15);assert.equal(a.l.crowd.people.filter(m=>zone.blocked(m.x,m.z)).length,0);
 assert.ok(bustle(3)<bustle(12)*.5,'fewer people at night');assert.ok(bustle(12,'rain')<bustle(12));
});
test('people run from a noise and from a weapon in hand',()=>{
 const l=full(),p=body();for(let i=0;i<600;i++)l.step(.05,p,[]);assert.equal(l.crowd.people.filter(m=>m.fear>0).length,0);const m=l.crowd.people[0];l.crowd.noise(m.x,m.z,40,'shot');l.step(.05,p,[]);assert.ok(m.fear>0);
 // The player's machine drives straight at people: they get clear of it, whatever stands beside them.
 const t=full(),q=body();for(let i=0;i<600;i++)t.step(.05,q,[]);t.driving=true;let near=9,met=0;for(const o of t.crowd.people.filter(o=>o.moving).slice(0,8)){met++;const d={x:o.x-25,z:o.z,r:1.3,vx:12,vz:0};for(let i=0;i<60;i++){d.x+=.6;t.ride=[d];q.x=d.x;q.z=d.z;t.step(.05,q,[]);if(t.crowd.people.includes(o))near=Math.min(near,Math.hypot(o.x-d.x,o.z-d.z));}}assert.ok(met>3);assert.ok(near>1.3,'someone under the machine: '+near);
});
test('being run over hurts, is announced, and never puts a healthy player down at once',()=>{
 const l=full(),p=body();for(let i=0;i<600;i++)l.step(.05,p,[]);let hits=0,horns=0;for(let i=0;i<40&&!hits;i++){const c=l.cars.cars.find(q=>q.v>5);if(!c){for(let k=0;k<20;k++)l.step(.05,p,[]);continue;}p.x=c.x+c.fx*6;p.z=c.z+c.fz*6;for(let k=0;k<30;k++){l.step(.05,p,[]);for(const e of l.events){if(e.type==='hit')hits++;if(e.type==='horn')horns++;}if(hits)break;}}
 assert.ok(hits,'a car six metres away at speed cannot stop');assert.ok(horns>0);assert.ok(l.body.health>=60&&l.body.health<100);
});
test('trains keep to the rails, boats to the water, craft above the roofs',()=>{
 const m=createMovers(zone,{boats:4,trains:2,craft:4,moored:0,seed:3}),eye={x:0,y:500,z:0};let boats=0;
 for(let i=0;i<1600;i++){m.step(.05,eye,{x:1e6,z:1e6});if(i%20)continue;for(const b of m.ships){boats++;assert.notEqual(zone.wetAt(b.x,b.z),null);assert.ok(zone.wetAt(b.x,b.z)!==false);}for(const t of m.trains)for(const c of t.cars)if(!c.gone)assert.ok(Math.abs(c.z-345)<4,'off the rails '+c.z);for(const a of m.air)assert.ok(a.y>zone.land(a.x,a.z)+60);}
 assert.ok(boats>0);assert.ok(m.lines.length>0);
});
test('a machine waits by the craft; one climbs in by the door, drives in the town, never into a wall or the water',()=>{
 const spot=parkBeside(zone,unit().id);assert.ok(spot);assert.equal(zone.blocked(spot.x,spot.z,1),false);
 const w=createEarthWalk(zone,{people:4,life:{traffic:14,people:26},ride:unit()}),v=w.op.rig.ride,p=w.player,D=w.op.rig.spec.seats.drive.door,c=Math.cos(v.yaw),s=Math.sin(v.yaw),dx=v.x+D[0]*c+D[1]*s,dz=v.z-D[0]*s+D[1]*c;
 p.x=dx+Math.sign(D[0])*.9*c;p.z=dz-Math.sign(D[0])*.9*s;p.yaw=Math.atan2(dx-p.x,dz-p.z);p.pitch=-.15;w.work(.05,{});assert.equal(w.focus()?.id,'vh_in_drive');assert.ok(TEXT[w.focus().id]);
 w.work(.05,{use:true,usePressed:true});for(let i=0;i<40;i++){w.step(.05,{yaw:p.yaw});w.work(.05,{});}assert.equal(p.vehicle,true);
 let far=0;const x0=v.x,z0=v.z;for(let i=0;i<3000;i++){w.step(.05,{forward:Math.sin(i*.004)>-.7?1:-1,side:Math.sin(i*.013)*.9,yaw:v.yaw});w.work(.05,{});far=Math.max(far,Math.hypot(v.x-x0,v.z-z0));assert.ok(Number.isFinite(v.x+v.z+v.y));assert.equal(zone.blocked(v.x,v.z),false);assert.equal(zone.wetAt(v.x,v.z)&&true||false,false);}
 assert.ok(far>25,'drove '+far);for(let i=0;i<80;i++)w.step(.05,{jump:true,yaw:v.yaw});w.work(.05,{use:true,usePressed:true});for(let i=0;i<60;i++){w.step(.05,{yaw:p.yaw});w.work(.05,{});}assert.ok(!p.vehicle);assert.equal(zone.blocked(p.x,p.z),false);
 assert.equal(createEarthRide(zone,{unit:{...unit(),fuel:0},player:p,site:w.site,solids:w.solids,ground:zone.land,deckAt:()=>null}),null,'an empty machine stays aboard');
});
test('the machine goes back to the hangar in the state it is in, and the save keeps its shape',()=>{
 const c=createCareer({name:'Petrel'}),before=Object.keys(c.motorPool().units[c.motorPool().pick]).sort(),id=c.motorPool().pick,u=c.motorPool().units[id];assert.equal(c.parkRide({id,...u,hull:61,fuel:17}),true);const now=c.motorPool().units[id];assert.equal(Math.round(now.hull),61);assert.equal(Math.round(now.fuel),17);assert.deepEqual(Object.keys(now).sort(),before);assert.equal(c.parkRide({id:'nothing'}),false);
});
test('people talk about where and when they are, in both languages, without repeating themselves',()=>{
 for(const k of [...Object.values(LINES).flat(),'el_talk','el_talkKid','el_talkGuard','el_dodge1','el_dodge2','el_hit1','el_hit2','el_carried']){assert.ok(TEXT[k],k);assert.ok(TEXT[k][0]&&TEXT[k][1]&&TEXT[k][0]!==TEXT[k][1],k);}
 const at=(o,c)=>{const n={i:1,x:0,z:0,fear:0,...o};return Array.from({length:4},()=>lineFor(zone,n,c));},night=at({},{hour:23,weather:'rain'});assert.equal(new Set(night).size,4);assert.ok(night.some(k=>LINES.rain.includes(k)));assert.ok(night.some(k=>LINES.night.includes(k)));
 assert.ok(at({},{hour:12}).some(k=>LINES.wy.includes(k)||LINES.street.includes(k)));assert.ok(at({z:-190},{hour:12}).some(k=>LINES.water.includes(k)));assert.ok(at({fear:2},{}).every(k=>LINES.fear.includes(k)));assert.ok(at({outfit:'merc'},{hour:12}).every(k=>LINES.guard.includes(k)));assert.ok(at({child:true},{}).every(k=>LINES.child.includes(k)));
});
test('engines rise when they come and fall when they leave; the beds follow the place',()=>{
 assert.ok(doppler(0,20,0,-15)>1.03);assert.ok(doppler(0,20,0,15)<.97);assert.equal(doppler(0,20,15,0),1);for(const k of ['pod','saloon','van','bike','hauler','bus','patrol','rail','transit','guided','launch','ferry','barge','hopper','lifter','liner'])assert.ok(VOICES[k],k);
 const port=mixOf({water:8,cars:4}),peak=mixOf({altitude:1600}),wet=mixOf({weather:'rain'});assert.ok(port.water>.7&&port.gulls);assert.ok(peak.wind>port.wind*3);assert.ok(wet.rain>.5&&!wet.birds);
});
test('the logic draws nothing and asks nothing of the network',()=>{
 for(const f of ['lanes','traffic','people','movers','life','drive','talk']){const s=readFileSync(new URL(`../src/spee/earth/${f}.mjs`,import.meta.url),'utf8');assert.doesNotMatch(s,/from ['"]three|fetch\(|localStorage|Math\.random\(\)/,f);}
});
