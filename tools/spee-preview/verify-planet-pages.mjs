import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {setEarthAtlas,clearEarthAtlas,beginFlightMap,mapTexture,mapTextureLand,mapTextureRelief,mapHeight} from '../../src/spee/game/planet-maps.mjs';
import {terrainPoint} from '../../src/spee/game/planet-terrain.mjs';
import {PAGE,EDGE,SLOPE,RIM,readDay,readSlopes,localSlopes,pageOverview,slotBytes} from '../../src/spee/rendering/planet-pages-source.mjs';
import {createPlanetPages} from '../../src/spee/rendering/planet-pages.mjs';
import {createPlanetTiles} from '../../src/spee/rendering/planet-tiles.mjs';
import {solarBody} from '../../src/spee/game/solar-system.mjs';
import {createMaterialLayers} from '../../src/spee/rendering/material-layers.mjs';

const earth=solarBody('earth'),w=2048,h=1024,cols=w/PAGE;
function prepare(){
 const image=()=>({width:w,height:h,data:new Uint8Array(w*h*4)});
 const day=image(),data=image();
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
  day.data[k]=i%253;day.data[k+1]=j%251;day.data[k+2]=56;day.data[k+3]=255;
  data.data[k]=i%250;data.data[k+2]=255;data.data[k+3]=255;
 }
 setEarthAtlas({data,day});return day;
}
function renderer(limit=256){
 const record=[];
 const gl={texStorage3D(){},getParameter:()=>limit};
 return {capabilities:{maxTextures:16},record,domElement:new EventTarget(),getContext:()=>gl,
  initTexture(t){assert.ok(t.isDataArrayTexture&&t.layerUpdates.size);record.push(t.layerUpdates.size);t.clearLayerUpdates();}};
}
test('planet pages · one-pixel overlap at both mips, including the date line, north and south',()=>{
 const day=prepare(),fallback=pageOverview(day);
 assert.equal(pageOverview(day),fallback);assert.equal(fallback.width,w/4);
 const world={topo:mapTextureRelief(earth),land:mapTextureLand(earth),cols,radiusM:earth.radiusM};
 const tile=(k,x,y)=>{
  const rgb=new Uint8Array(EDGE**2*4),n=new Uint8Array(RIM**2*2);
  readDay(day,k,x,y,rgb,0);readSlopes(world,k,x,y,n,0,new Float32Array((RIM+2)**2));
  return [{data:rgb,side:EDGE,channels:4},{data:n,side:RIM,channels:2}];
 };
 const row=(a,i,j)=>a.data.subarray((j*a.side+i)*a.channels,(j*a.side+i+1)*a.channels);
 for(const level of [0,1]){
  const n=cols>>level;
  for(const x of [0,2,n-1]){
   const a=tile(level,x,1),b=tile(level,(x+1)%n,1),c=tile(level,x,2);
   for(const [k,q] of a.entries())for(let j=0;j<q.side;j++)for(let d=0;d<2;d++){
    assert.deepEqual(row(q,q.side-2+d,j),row(b[k],d,j));
    assert.deepEqual(row(q,j,q.side-2+d),row(c[k],j,d));
   }
  }
  for(const y of [0,n/2-1]){
   const a=tile(level,0,y)[0],j=y?EDGE-1:0;
   for(let i=0;i<EDGE;i++)assert.deepEqual(row(a,i,j),row(a,i,y?j-1:1));
  }
 }
 clearEarthAtlas();
});
test('planet pages · physical slots, predictive look-ahead, fades and restoration never upload the complete array',()=>{
 const day=prepare(),gpu=renderer();
 const pages=createPlanetPages(T,earth,day,{quality:1,renderer:gpu});
 assert.ok(pages.active);const point=t=>({body:earth,lat:0,lon:t,heightM:62000,speedMps:7800,heading:-Math.PI/2,time:t+4,viewportHeight:720});
 for(let k=0;k<200;k++){
  const lon=k<100?k*.065:13-k*.065;
  const f=point(lon);f.lat=.25*Math.sin(k*.085);
  pages.update(f,terrainPoint(earth,f.lat,f.lon,62000),[]);
  const a=pages.stats();assert.ok(a.uploadBytes<=a.maxUploadBytes&&a.resident<=a.slots);
 }
 const before=pages.stats();
 assert.ok(before.prefetched&&before.usedAhead&&before.evictions);
 assert.ok(before.bytes<slotBytes*42);assert.ok(gpu.record.every(n=>n<=2));
 const f=point(0),eye=terrainPoint(earth,0,0,62000);
 for(let i=0;i<16;i++)pages.update(f,eye,[]);
 assert.equal(pages.stats().uploadBytes,0);
 gpu.domElement.dispatchEvent(new Event('webglcontextlost'));
 const frame=pages.stats().frame;pages.update(f,eye,[]);assert.equal(pages.stats().frame,frame);
 gpu.domElement.dispatchEvent(new Event('webglcontextrestored'));
 assert.equal(pages.stats().resident,0);
 for(let i=0;i<16;i++)pages.update(f,eye,[]);
 const done=pages.stats();assert.equal(done.restores,1);assert.ok(done.resident>0&&!done.fading&&!done.pending);
 pages.dispose();gpu.domElement.dispatchEvent(new Event('webglcontextrestored'));assert.equal(pages.stats().restores,1);
 assert.equal(pages.stats().bytes,0);clearEarthAtlas();
});
test('planet pages · local relief revision recreates the material, shading is aligned with the actual flight map at its mobile origin',()=>{
 prepare();const owner=beginFlightMap(),gpu=renderer(),camera=new T.PerspectiveCamera(64,16/9,.05,1e8);
 const world=new T.Scene(),tiles=createPlanetTiles(T,world,{renderer:gpu,worker:false});
 const f={body:earth,camera,lat:.47,lon:Math.PI,heightM:36,quality:2,texturePages:true,viewportHeight:600};
 function draw(){
  f.altitudeM=f.heightM+mapHeight(earth,f.lat,f.lon);camera.position.y=f.altitudeM;
  camera.rotation.set(-1.3,Math.PI,0,'YXZ');camera.updateMatrixWorld(true);tiles.update(f);return tiles.stats();
 }
 try{
  const a=draw();assert.ok(a.pages.active&&!a.pages.patch);
  const old=tiles.mesh,grid=Float32Array.from({length:129**2},(_,i)=>420+i%129+2*Math.floor(i/129));
  const radiusM=earth.radiusM,east=radiusM*Math.cos(f.lat);
  owner.set({n:129,grid,lat:f.lat,lon:f.lon,step:16,radius:1024,north:radiusM,east});
  const local=localSlopes(earth),mid=2*(129*64+64);
  assert.ok(Math.abs(local.data[mid]-132)<=1&&Math.abs(local.data[mid+1]-120)<=1);
  const b=draw();assert.ok(b.pages.patch&&tiles.mesh!==old);assert.ok(Math.abs(b.groundM-612)<1e-8);
  const current=tiles.mesh;
  f.texturePages=false;const c=draw();assert.equal(c.pages.active,false);assert.equal(c.groundM,b.groundM);assert.equal(tiles.mesh,current);
  f.texturePages=true;const d=draw();assert.ok(d.pages.active);assert.equal(tiles.mesh,current);
  f.quality=0;assert.equal(draw().pages.active,false);
 }finally{tiles.dispose();owner.dispose();clearEarthAtlas();}
 assert.equal(world.children.length,0);
});
test('planet pages · compact fallback on unsupported contexts, non-survey bodies and low quality',()=>{
 const day=prepare();
 for(const q of [{quality:2},{quality:0,renderer:renderer()},{quality:1,renderer:renderer(32)},{quality:2,renderer:renderer(),texturePages:false}]){
  const c=createPlanetPages(T,earth,day,q);assert.ok(!c.active);assert.equal(c.stats().bytes,0);c.dispose();
 }
 const b=solarBody('mars');assert.equal(createPlanetPages(T,b,mapTexture(b),{quality:2,renderer:renderer()}).active,false);
 clearEarthAtlas();
});
test('context loss also detaches the retired neutral map and unreferenced material textures before the tier switch',async()=>{
 const gpu=renderer(),scene=new T.Scene(),model=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
 model.material.userData.microstructure='painted';scene.add(model);
 const m=createMaterialLayers(T,gpu,{makeWorker:null});
 m.prepare(scene,{level:1});
 const unit=m.inspect('painted'),neutral=unit.n.value;
 assert.equal(unit.o.value,neutral);
 await m.settle();
 const loaded=[neutral,unit.n.value,unit.o.value];
 assert.equal(new Set(loaded).size,3);
 const bytes=loaded.map(t=>t.image.data);
 const old=new Set(loaded);
 for(const t of loaded)t.addEventListener('dispose',()=>old.delete(t));
 scene.remove(model);
 gpu.domElement.dispatchEvent(new Event('webglcontextlost'));
 assert.equal(old.size,0);
 for(const [i,t] of loaded.entries())assert.equal(t.image.data,bytes[i]);
 m.prepare(scene,{level:0});
 assert.equal(m.stats().ready,0);m.dispose(scene);
 gpu.domElement.dispatchEvent(new Event('webglcontextlost'));
});
