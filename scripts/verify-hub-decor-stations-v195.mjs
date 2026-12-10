import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile}from'node:fs/promises';
import {createHash}from'node:crypto';
import {inflateSync}from'node:zlib';
import {HUB_DECKS}from'../src/hub-game.js';
import {HUB_ANNEXES_V137}from'../src/hub-annex-registry-v137.js';
import {getHubAnnexRuntimeGeometryV139}from'../src/hub-annex-runtime-geometry-v139.js';
import {getHubNativePropPlacementV139}from'../src/hub-prop-placements-v136.js';
import {HUB_DECOR_STATION_ASSETS_V195,HUB_DECOR_STATIONS_V195,getHubDecorStationCellV195,
  getHubDecorStationPlacementV195,drawHubDecorStationV195}from'../src/hub-decor-stations-v195.js';
const root=new URL('../',import.meta.url);
function decode(bytes){
  const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20),parts=[];
  assert.equal(bytes[24],8);assert.equal(bytes[25],6);assert.equal(bytes[28],0);
  for(let i=8;i<bytes.length;){const n=bytes.readUInt32BE(i);if(bytes.toString('ascii',i+4,i+8)==='IDAT')parts.push(bytes.subarray(i+8,i+8+n));i+=n+12;}
  const raw=inflateSync(Buffer.concat(parts)),stride=width*4,pixels=Buffer.alloc(stride*height);
  const paeth=(a,b,c)=>{const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;};
  for(let y=0;y<height;y++){const start=y*(stride+1),f=raw[start];assert.ok(f<=4);for(let x=0;x<stride;x++){
    const i=y*stride+x,a=x>=4?pixels[i-4]:0,b=y?pixels[i-stride]:0,c=y&&x>=4?pixels[i-stride-4]:0;
    pixels[i]=(raw[start+1+x]+(f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}}
  return{width,height,pixel:(x,y)=>pixels.subarray((y*width+x)*4,(y*width+x)*4+4)};
}
function fixture(){let depth=0;const calls=[],ctx={save(){depth++;calls.push(['save']);},restore(){depth--;calls.push(['restore']);},
  drawImage(...args){calls.push(['drawImage',...args]);},beginPath(){},rect(...args){calls.push(['rect',...args]);},clip(){}};
  const images=new Map(HUB_DECOR_STATION_ASSETS_V195.map(a=>[a.path,{complete:true,naturalWidth:a.width,naturalHeight:a.height}]));
  return{ctx,images,calls,balanced:()=>assert.equal(depth,0)};}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);

test('four original PNGs and eleven source cells have real alpha feet and actual opaque physical tops',async()=>{
  const images=new Map();
  for(const a of HUB_DECOR_STATION_ASSETS_V195){const bytes=await readFile(new URL(a.path.slice(1),root));
    assert.equal(bytes.length,a.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);
    const im=decode(bytes);assert.equal(im.width,a.width);assert.equal(im.height,a.height);assert.equal(a.exact,false);images.set(a.path,im);}
  assert.equal(Object.keys(HUB_DECOR_STATIONS_V195.cells).length,11);
  for(const c of Object.values(HUB_DECOR_STATIONS_V195.cells)){
    const im=images.get(c.asset),s=c.source;assert.ok(s.x>=0&&s.y>=0&&s.x+s.w<=im.width&&s.y+s.h<=im.height);
    let foot=0;
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(im.pixel(s.x+x,s.y+y)[3]>=192)foot=Math.max(foot,y+1);
    assert.equal(foot,c.footSourceY,c.roomId);
    const cap=c.collisionTopSource;
    for(let x=cap.x;x<cap.x+cap.w;x++)assert.ok(im.pixel(s.x+x,s.y+cap.y)[3]>=192,`${c.roomId}: invisible physical top pixel${x}`);
    for(const screen of c.screenRects||[]){
      assert.ok(screen.x>=0&&screen.y>=0&&screen.x+screen.w<=s.w&&screen.y+screen.h<=s.h);
      let light=0,count=0;
      for(let y=screen.y;y<screen.y+screen.h;y+=4)for(let x=screen.x;x<screen.x+screen.w;x+=4){const p=im.pixel(s.x+x,s.y+y);light+=(p[0]+p[1]+p[2])/3;count++;}
      assert.ok(light/count<65,`${c.roomId}: live content crop must be inside dark CRT glass.`);
    }
  }
});

test('all ten real annex sockets admit role-specific new art, opaque supports and unchanged floor/doors/IDs',()=>{
  for(const a of HUB_ANNEXES_V137){const c=getHubDecorStationCellV195(a.id);if(!c)continue;
    const before=structuredClone(a),old=getHubAnnexRuntimeGeometryV139(a),p=getHubDecorStationPlacementV195(a.id,
      {bounds:a.station.bounds,interactionBounds:old.propPlacementV139.interactionBounds});
    assert.ok(p,a.id);assert.equal(p.cellId,a.id+'-station-v195');assert.equal(p.opaqueFoot.y,624);
    assert.equal(old.propPlacementV139.asset,c.asset,'Actual native annex factory must consume the new admitted image.');
    assert.equal(old.propPlacementV139.cellId,c.id);assert.deepEqual(old.propPlacementV139.physicalBounds,p.physicalBounds);
    close(p.renderBounds.x+p.renderBounds.w/2,a.station.bounds.x+a.station.bounds.w/2);
    close(p.renderBounds.w/c.source.w,p.renderBounds.h/c.source.h);
    assert.ok(p.physicalBounds.w>0&&p.physicalBounds.h>0);close(p.physicalBounds.y+p.physicalBounds.h,624);
    assert.deepEqual(p.interactionBounds,old.propPlacementV139.interactionBounds);assert.deepEqual(a,before);
    if(a.id==='morgue'){
      assert.equal(c.capacity,'lying-adult');assert.ok(p.usefulSurface.bounds.w>=110);assert.ok(p.interiorBounds.h>30);
      assert.ok(p.physicalBounds.h>=40&&p.physicalBounds.h<=52,'Forensic table stays near adult waist height, not a low cryobed.');
      assert.equal(p.colliders[0].y,p.usefulSurface.supportY);
    }else{assert.ok(p.physicalBounds.h>60,'A full cabinet does not acquire a forced short40px desk.');}
  }
});

test('sensor uses its new signal console with the native40px physical worktop rather than the old incompatible fallback',()=>{
  const room=HUB_DECKS.flatMap(d=>d.rooms).find(r=>r.id==='sensor-array'),c=getHubDecorStationCellV195(room.id);
  const p=getHubNativePropPlacementV139({id:room.id,xStart:room.xStart,asset:room.prop,sourceSize:{width:1254,height:1254},
    collider:{width:150,height:50},artCell:c});
  assert.equal(p.asset,c.asset);assert.equal(p.cellId,c.id);close(p.opaqueFoot.y,624);close(p.tableHeight,40);
  close(p.colliders[0].y,584);close(p.colliders[0].w,p.usefulSurface.bounds.w);assert.ok(p.colliders[0].w<134.74);
  const projected=getHubDecorStationPlacementV195(room.id,{bounds:room.propRenderBounds});
  close(projected.physicalBounds.h,40);close(projected.renderBounds.w,p.renderBounds.w);
  close(projected.renderBounds.h,p.renderBounds.h);assert.equal(p.artReady,true);
});

test('all eleven native-cell placements paint isotropically and optional live screen content runs after the housing in its own clip',()=>{
  const f=fixture();let count=0;
  for(const a of HUB_ANNEXES_V137){if(!getHubDecorStationCellV195(a.id))continue;
    const p=getHubDecorStationPlacementV195(a.id,{bounds:a.station.bounds}),before=structuredClone(p);f.calls.length=0;let screens=0;
    const result=drawHubDecorStationV195(f.ctx,f.images,p,{paintScreen(ctx,screen,placement){
      screens++;assert.equal(placement,p);assert.ok(screen.bounds.w>0);assert.ok(f.calls.some(c=>c[0]==='drawImage'));}});
    assert.ok(result,a.id);count++;assert.equal(screens,result.screens.length);assert.equal(result.exact,false);
    assert.deepEqual(p,before);f.balanced();
  }
  const room=HUB_DECKS.flatMap(d=>d.rooms).find(r=>r.id==='sensor-array'),p=getHubDecorStationPlacementV195(room.id,{bounds:room.propRenderBounds});
  assert.ok(drawHubDecorStationV195(f.ctx,f.images,p));count++;assert.equal(count,11);f.balanced();
});

test('missing/wrong-size originals and mismatched or stretched legacy placements paint nothing and retain the host fallback',()=>{
  const f=fixture(),a=HUB_ANNEXES_V137.find(a=>a.id==='cctv'),p=getHubDecorStationPlacementV195(a.id,{bounds:a.station.bounds});
  assert.equal(drawHubDecorStationV195(f.ctx,new Map(),p),null);f.images.get(p.asset).complete=false;
  assert.equal(drawHubDecorStationV195(f.ctx,f.images,p),null);f.images.get(p.asset).complete=true;f.images.get(p.asset).naturalWidth=1;
  assert.equal(drawHubDecorStationV195(f.ctx,f.images,p),null);assert.deepEqual(f.calls,[]);
  const g=fixture(),stretched=structuredClone(p);stretched.renderBounds.w*=2;
  assert.equal(drawHubDecorStationV195(g.ctx,g.images,stretched),null);
  const legacy={...getHubAnnexRuntimeGeometryV139(a).propPlacementV139,cellId:'cctv',asset:'/assets/openai/hub/props/v139/annex-stations-front-atlas.png'};
  assert.equal(drawHubDecorStationV195(g.ctx,g.images,legacy),null);
  assert.deepEqual(g.calls,[]);
});

test('world translations move the whole station only once and a failed native feed restores every canvas save',()=>{
  const a=HUB_ANNEXES_V137.find(a=>a.id==='cctv'),base=getHubDecorStationPlacementV195(a.id,{bounds:a.station.bounds});
  const shifted=getHubDecorStationPlacementV195(a.id,{bounds:{...a.station.bounds,x:a.station.bounds.x+40000}});
  close(shifted.renderBounds.x-base.renderBounds.x,40000);close(shifted.physicalBounds.x-base.physicalBounds.x,40000);
  assert.equal(shifted.physicalBounds.y,base.physicalBounds.y);const f=fixture();
  assert.throws(()=>drawHubDecorStationV195(f.ctx,f.images,base,{paintScreen(){throw Error('native feed failure');}}),/native feed failure/);f.balanced();
});
