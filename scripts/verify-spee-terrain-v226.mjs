import {test} from 'node:test';
import assert from 'node:assert/strict';
import {children,direction} from '../src/spee/core/terrain.mjs';
import {dot} from '../src/spee/core/spatial.mjs';
import {
 terrainHeight,terrainFrame,terrainSample,terrainNormal,terrainPoint,
 terrainCoordinates,terrainRelative,terrainKey,terrainProfile
} from '../src/spee/game/planet-terrain.mjs';
import {clearEarthAtlas,setEarthAtlas,mapHeight,captureEarthRelief} from '../src/spee/game/planet-maps.mjs';
import {ROOTS,horizonAngle,surfaceLimits} from '../src/spee/rendering/planet-lod.mjs';
import {buildPlanetTile,planetBuffers,tileBytes} from '../src/spee/rendering/planet-surface.mjs';
import {joinPlanetTiles} from '../src/spee/rendering/planet-join.mjs';
import {createPlanetStream} from '../src/spee/rendering/planet-stream.mjs';

const earth={id:'earth',seed:'earth',kind:'rock',radiusM:6371008,pressurePa:101325};
const rock={id:'trial',kind:'moon',radiusM:1737400,pressurePa:0,seed:'trial'};
const pi=Math.PI;
const close=(a,b,tolerance=1e-7)=>assert.ok(Math.abs(a-b)<tolerance,`${a} vs ${b}`);
const fixture=(red,blue)=>{
 const data=new Uint8Array(8*4*4);
 for(let i=0;i<data.length;i+=4)data.set([red,0,blue,255],i);
 return {width:8,height:4,data};
};

test('SI basis points west, up and north, round-trips the poles and preserves 1 cm displacements',()=>{
 const b=terrainFrame(0,0),origin=terrainPoint(earth,0,0,0);
 close(origin[2],earth.radiusM);close(b.west[0],-1);close(b.north[1],1);
 const nearby=terrainRelative(earth,b,terrainPoint(earth,.01/earth.radiusM,-.01/earth.radiusM,.01));
 for(const k of ['x','y','z'])close(nearby[k],.01);
 for(const lat of [-pi/2,-.81,0,.7,pi/2])for(const lon of [-pi,-pi/2,0,pi/2,pi]){
  const frame=terrainFrame(lat,lon),p=terrainPoint(earth,lat,lon,-193.55),a=terrainCoordinates(earth,p);
  close(a.lat,lat);close(a.altitudeM,-193.55);
  const local=terrainRelative(earth,frame,p);
  close(local.x,0);close(local.z,0);close(local.y,-193.55);
  close(dot(frame.up,frame.north),0);close(dot(frame.west,frame.north),0);
 }
 assert.throws(()=>terrainHeight(earth,90,0));assert.throws(()=>terrainHeight(earth,0,NaN));
 assert.throws(()=>terrainCoordinates(earth,[0,0,0]));
 assert.throws(()=>terrainNormal(earth,0,0,0));
});

test('one seeded surface spans all cube faces, the date line and both poles',()=>{
 const edge=new Map();
 let overlaps=0;
 for(const {face} of ROOTS)for(let k=0;k<=16;k++)for(const [x,y] of [[0,k],[16,k],[k,0],[k,16]]){
  const d=direction(face,x/8-1,y/8-1),key=d.join(':'),a=terrainCoordinates(rock,d);
  const h=terrainHeight(rock,a.lat,a.lon),other=terrainSample(rock,terrainProfile(rock),...d);
  close(other,h,1e-5);
  if(edge.has(key)){close(edge.get(key),h,1e-5);overlaps++;}
  else edge.set(key,h);
 }
 assert.ok(overlaps>190);
 for(const lat of [-pi/2,-.8,0,.12,pi/2]){
  close(terrainHeight(rock,lat,-pi),terrainHeight(rock,lat,pi));
  close(terrainHeight(rock,lat,-pi+1e-11),terrainHeight(rock,lat,pi-1e-11),.001);
 }
 assert.notEqual(terrainHeight(rock,.14,1),terrainHeight({...rock,seed:'other'},.14,1));
 const changed={...rock};
 const before=terrainKey(changed);changed.seed='test';
 assert.notEqual(terrainKey(changed),before);
 assert.notEqual(terrainHeight(rock,.1,1),terrainHeight(changed,.1,1));
});

test('solid worlds have continuous relief and outward contact normals, gas and stellar shells have no false mountains',()=>{
 for(const kind of ['moon','rock','ocean','ice','gas','star']){
  const body={...rock,kind},profile=terrainProfile(body),heights=new Set();
  for(let i=0;i<80;i++){
   const lat=Math.sin(i)*1.51,lon=Math.cos(i*.91)*3,h=terrainHeight(body,lat,lon),n=terrainNormal(body,lat,lon);
   assert.ok(h>=profile.minM&&h<=profile.maxM);
   close(Math.hypot(n.x,n.y,n.z),1);assert.ok(n.y>0);
   heights.add(h);
  }
  if(kind==='gas'||kind==='star')assert.deepEqual([...heights],[0]);
  else assert.ok(heights.size>6);
 }
});

test('mesh packets agree with the physical radius, have outward normals, and can transfer without sharing buffers',()=>{
 const base=ROOTS.at(-1),t=children(children(base)[2])[0],n=12,packet=buildPlanetTile(rock,t,n);
 assert.deepEqual(packet,buildPlanetTile(rock,t,n));
 const buffers=planetBuffers(packet);
 assert.equal(buffers.reduce((m,b)=>m+b.byteLength,0),tileBytes(n));
 for(let k=0;k<packet.position.length;k+=3){
  const v=Array.from(packet.position.slice(k,k+3)),normal=Array.from(packet.normal.slice(k,k+3));
  assert.ok(dot(v,normal)>0);close(Math.hypot(...normal),1);
  const {lat,lon,altitudeM}=terrainCoordinates(rock,v);close(altitudeM,terrainHeight(rock,lat,lon),1e-5);
 }
 const moved=structuredClone(packet,{transfer:buffers});
 assert.equal(packet.position.byteLength,0);assert.ok(moved.position.byteLength>0);
});

// Every directed edge must meet one opposite directed edge. The Euler
// characteristic rejects disconnected duplicates and missing corner fans.
function watertight(tiles,n){
 const indices=new Uint32Array(tiles.length*(n*n*6+12*n)),{used,stitches}=joinPlanetTiles(tiles,n,indices);
 const vertices=new Set(),edges=new Map();
 for(let i=0;i<used;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2];
  assert.ok(a!==b&&b!==c&&a!==c);
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   const code=Math.min(u,v)*1e6+Math.max(u,v),count=edges.get(code)??0;
   assert.ok(!count||count===(u<v?-1:1));
   edges.set(code,count+(u<v?1:-1));vertices.add(u);
  }
 }
 assert.equal(used,3*(tiles.reduce((v,t)=>v+t.n*t.n*2,0)+stitches));
 assert.ok([...edges.values()].every(v=>v===0));
 assert.equal(3*(used/3),2*edges.size);
 assert.equal(vertices.size-edges.size+used/3,2);
 return stitches;
}
test('cross-face triangulation is closed at uniform resolution and with a 24-level mismatch',()=>{
 for(const n of [8,10,12]){
  const uniform=ROOTS.map(t=>({t,n}));
  assert.equal(watertight(uniform,n),0);
  const adjacent=uniform.slice();
  for(let level=0;level<24;level++){
   const item=adjacent.pop();
   adjacent.push(...children(item.t).map((t,i)=>({t,n:i%2?n:n===10?5:4})));
  }
  assert.ok(watertight(adjacent,n)>0);
 }
});

test('a changing DEM revision updates both physical and rendered heights without modifying the source',()=>{
 try{
  const empty=terrainKey(earth),land=fixture(110,255);
  setEarthAtlas({data:land,day:fixture(90,120),night:fixture(19,44)});
  const atlas=terrainKey(earth),h=terrainHeight(earth,0,0);
  assert.notEqual(atlas,empty);close(h,mapHeight(earth,0,0));
  assert.ok(h>500);assert.deepEqual(land,fixture(110,255));
  const ok=captureEarthRelief({lat:0,lon:0,projection:{metres:()=>[111100,111100]},patch(_a,_b,_s,_n,out){out.fill(175.26);}}, {radius:220,n:11});
  assert.ok(ok);assert.notEqual(terrainKey(earth),atlas);close(terrainHeight(earth,0,0),175.26,.001);
  const tile=buildPlanetTile(earth,ROOTS.find(t=>t.face==='pz'),8);
  close(tile.position[(4*9+4)*3+2]-earth.radiusM,175.26,.001);
  setEarthAtlas({data:fixture(0,0),day:fixture(10,230)});
  assert.equal(terrainHeight(earth,.49,.5),0);
 }finally{clearEarthAtlas();}
});

test('horizon uses an opaque inner sphere and allows elevated peaks beyond the sea-level tangent',()=>{
 const r=earth.radiusM,c=r+450000;
 close(horizonAngle(c,r,r),Math.acos(r/c));
 assert.ok(horizonAngle(c,r-7400,r+8800)>horizonAngle(c,r,r));
 close(horizonAngle(r-10,r-10,r-10),0);
});

function recipe(t,hot=false){
 const kids=children(t).map(t=>({t,score:1,hot:false,children:null}));
 return {roots:[{t,score:100,hot,children:kids}],tiles:new Set([t.id,...kids.map(v=>v.t.id)])};
}
test('stream retains the parent while children load, cancels a turn, and releases all packet bytes',async()=>{
 const limits=surfaceLimits(0),cache=createPlanetStream(rock,limits,{worker:false});
 try{
  const a=recipe(ROOTS[0]),b=recipe(ROOTS[4]);
  assert.deepEqual(cache.select(a).map(v=>v.id),[ROOTS[0].id]);
  assert.ok(cache.stats().pending===4);
  assert.deepEqual(cache.select(b).map(v=>v.id),[ROOTS[4].id]);
  assert.equal(cache.stats().cancelled,4);
  for(let i=0;i<90&&cache.stats().pending;i++)await new Promise(r=>setTimeout(r,1));
  assert.equal(cache.stats().failures,0);
  assert.equal(cache.select(b).length,4);
  assert.ok(cache.stats().bytes<=cache.stats().capacity);
 }finally{cache.dispose();}
 assert.equal(cache.stats().bytes,0);assert.deepEqual(cache.select(recipe(ROOTS[5])),[]);
});
test('a required landing corner is available immediately and coarser neighbours can refine independently',async()=>{
 const t=children(ROOTS[3])[1],plan=recipe(t,true),stream=createPlanetStream(rock,surfaceLimits(2));
 plan.roots[0].children[1].hot=true;
 try{
  const current=stream.select(plan);
  assert.deepEqual(current.map(v=>v.n),[4,12,4,4]);
  assert.equal(stream.stats().worker,false);
  for(let i=0;i<90&&stream.stats().pending;i++)await new Promise(r=>setTimeout(r,1));
  const settled=stream.select(plan);
  assert.ok(settled.every(v=>v.n===12));
 }finally{stream.dispose();}
});
