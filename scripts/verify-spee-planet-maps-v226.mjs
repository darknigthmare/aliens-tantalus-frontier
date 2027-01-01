import test from 'node:test';
import assert from 'node:assert/strict';
import {clearEarthAtlas,setEarthAtlas,mapHeight,mapWater,mapLights,mapColor,mapTexture,mapTextureLand,
 mapTextureNight,mapRevision,mapMemory,captureEarthRelief} from '../src/spee/game/planet-maps.mjs';
import {solarBody} from '../src/spee/game/solar-system.mjs';
import {projection} from '../src/spee/earth/shapes.mjs';
import {reliefSampler} from '../src/spee/earth/sources.mjs';
import {terrainHeight} from '../src/spee/game/planet-terrain.mjs';

const earth=solarBody('earth'),mars=solarBody('mars'),rad=Math.PI/180;
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`);
const image=(w,pixel)=>{
 const data=new Uint8ClampedArray(w*w*2);
 for(let i=0;i<data.length/4;i++)data.set(pixel(i%w,Math.floor(i/w)),i*4);
 return {width:w,height:w/2,data};
};
const solid=(r,g,b,w=16)=>image(w,()=>[r,g,b,255]);
const elevation=r=>Math.round(8800*(r/255)**2);
const zone=(lat,lon,height)=>({lat,lon,projection:projection(lat,lon),
 patch(x,y,step,n,grid){
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)grid[i+n*j]=height(x-step*i,y-step*j);
 }});
const sample=(p,e,s,read=mapHeight)=>read(earth,...p.projection.degrees(e,s).map(x=>x*rad));
test.afterEach(()=>clearEarthAtlas());

test('atlas en mémoire, emprunt des textures sans transfert, révision et repli explicite',()=>{
 assert.equal(mapRevision(earth),0);
 for(const fn of [mapHeight,mapColor,mapLights,mapWater,mapTexture,mapTextureLand,mapTextureNight])assert.equal(fn(earth,0,0),null);
 const day=solid(12,75,170),night=solid(60,0,0,8),data=solid(215,4,255);
 const flag=setEarthAtlas({data,day,night});
 assert.equal(mapRevision(earth),flag);assert.equal(mapRevision(mars),0);
 assert.equal(mapMemory().globalBytes,128*7+32);
 assert.equal(mapTexture(earth).data.buffer,day.data.buffer);
 assert.equal(mapTexture(earth).data.byteLength,512);
 assert.equal(mapTextureNight(earth).data.length,32);assert.equal(mapTextureLand(earth).data.length,128);
 assert.equal(mapHeight(earth,0,0),elevation(215));assert.equal(mapWater(earth,0,0),false);
 assert.equal(mapColor(earth,0,0),0x0c4baa);near(mapLights(earth,0,0),60/255);
 for(const fn of [mapHeight,mapColor,mapLights,mapWater]){
  assert.equal(fn(mars,0,0),null);assert.equal(fn(earth,Math.PI,0),null);assert.equal(fn(earth,0,NaN),null);
 }
 for(const fn of [mapTexture,mapTextureLand,mapTextureNight])assert.equal(fn(mars),null);
 assert.throws(()=>setEarthAtlas({data:{...data,width:17},day}));assert.equal(mapRevision(earth),flag);
 setEarthAtlas({data:solid(255,230,0),day});
 assert.equal(mapLights(earth,0,0),null);assert.equal(mapTextureNight(earth),null);
 assert.equal(mapWater(earth,0,0),true);assert.equal(mapHeight(earth,0,0),0);
 clearEarthAtlas();assert.equal(mapMemory().globalBytes,0);assert.equal(mapMemory().localBytes,0);
});

test('bilinéaire à l’antéméridien, côtes sans marche et pôles sans singularité',()=>{
 const data=image(8,(x,y)=>[25*(x+1),0,y===1&&x<4?0:255,255]);
 const day=image(8,(x,y)=>[20*x,80*y,32,255]);
 setEarthAtlas({data,day});
 for(let i=-90;i<=90;i++){
  const lat=i*rad;
  near(mapHeight(earth,lat,-Math.PI),mapHeight(earth,lat,Math.PI));
  near(mapHeight(earth,lat,-Math.PI+1e-10),mapHeight(earth,lat,Math.PI-1e-10),1e-4);
  assert.equal(mapColor(earth,lat,-Math.PI),mapColor(earth,lat,Math.PI));
 }
 for(const lat of [-90*rad,90*rad])for(let i=-180;i<=180;i++){
  near(mapHeight(earth,lat,0),mapHeight(earth,lat,i*rad));
  assert.equal(mapWater(earth,lat,0),mapWater(earth,lat,i*rad));
 }
 const lat=22.5*rad,lon=45*rad*(128/255-.5);
 near(mapHeight(earth,lat,lon-1e-8),0);near(mapHeight(earth,lat,lon+1e-8),0,1e-7);
 assert.equal(mapWater(earth,lat,-22.5*rad),true);
 assert.equal(mapHeight(earth,lat,22.5*rad),elevation(125));
 assert.equal(mapColor(earth,0,Math.PI),0x467820);
});

test('orientation et altitude exactes du lecteur V224, relief local et contacts du vol',()=>{
 const data=solid(0,0,0);setEarthAtlas({data,day:solid(0,80,170)});
 const zoom=14,tiles=new Map(),mid=2**(zoom-1);
 for(let y=-1;y<1;y++)for(let x=-1;x<1;x++){
  const metres=Float32Array.from({length:256*256},(_,i)=>200+((i%256)+256*x)*.3+(Math.floor(i/256)+256*y)*.15);
  tiles.set([mid+x,mid+y].join(','),{metres});
 }
 const p=projection(0,0),read=reliefSampler(tiles,zoom,p),site={lat:0,lon:0,projection:p,patch:read.patch};
 const prev=mapRevision(earth);assert.ok(captureEarthRelief(site,{radius:1200,n:193}));assert.notEqual(mapRevision(earth),prev);
 for(const e of [-800,-375,0,675,800])for(const s of [-500,-12.5,0,225]){
  const coords=p.degrees(e,s).map(a=>a*rad);
  near(sample(site,e,s),read(e,s),.001);near(terrainHeight(earth,...coords),read(e,s),.001);
  assert.equal(sample(site,e,s,mapWater),false);
 }
 near(sample(site,1200,0),0);assert.equal(sample(site,1300,0,mapWater),true);
 assert.equal(mapMemory().localBytes,193**2*4);
});

test('zones superposées, cellules absentes, prise en compte du détail côtier et boucle de longitude',()=>{
 setEarthAtlas({data:solid(195,0,255),day:solid(85,92,60)});
 const base=zone(10,179.9999,()=>160);
 const overlap=zone(10,179.99991,(e,s)=>e<-25?NaN:490);
 assert.ok(captureEarthRelief(base,{radius:1000,n:81}));
 assert.ok(captureEarthRelief(overlap,{radius:200,n:17}));
 const [la,lo]=overlap.projection.degrees(120,0);
 near(mapHeight(earth,la*rad,(lo-360)*rad),490,.0001);
 near(sample(overlap,-60,0),160);
 near(sample(overlap,200,0),160);near(sample(overlap,199.999,0),160,.0001);
 near(sample(overlap,-50.001,0),sample(overlap,-49.999,0),.0001);
 const coast=zone(24,18,(e,s)=>e/2);
 assert.ok(captureEarthRelief(coast,{radius:300,n:31}));
 near(sample(coast,-100,0),0);assert.equal(sample(coast,-100,0,mapWater),true);
 near(sample(coast,60,0),30);assert.equal(sample(coast,60,0,mapWater),false);
});

test('cache borné aux quatre dernières visites, aucun ajout vide et remplacement au même point',()=>{
 setEarthAtlas({data:solid(200,0,255),day:solid(85,92,60)});
 const add=(i,h)=>captureEarthRelief(zone(i,i,()=>h),{radius:250,n:11});
 for(let i=0;i<5;i++)assert.ok(add(i,160+i));
 assert.equal(mapMemory().count,4);assert.equal(mapMemory().localBytes,4*121*4);
 near(mapHeight(earth,0,0),elevation(200));
 near(mapHeight(earth,rad,rad),161);
 assert.ok(add(1,604));near(mapHeight(earth,rad,rad),604);
 const rev=mapRevision(earth);
 assert.equal(add(3,NaN),false);assert.equal(add(85,15),false);
 assert.equal(captureEarthRelief({}),false);
 assert.equal(captureEarthRelief(zone(40,2,()=>1),{n:514}),false);
 assert.equal(mapRevision(earth),rev);assert.equal(mapMemory().count,4);
 const direct=zone(36,8,()=>175);delete direct.projection;
 assert.ok(captureEarthRelief(direct));near(mapHeight(earth,36*rad,8*rad),175);
});
