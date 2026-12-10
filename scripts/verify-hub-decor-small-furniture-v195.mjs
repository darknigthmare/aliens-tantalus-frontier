import assert from'node:assert/strict';
import test from'node:test';
import{readFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{inflateSync}from'node:zlib';
import{HUB_DECKS}from'../src/hub-game.js';
import{HUB_ANNEXES_V137}from'../src/hub-annex-registry-v137.js';
import{getHubRoomLifePlanV136}from'../src/hub-room-life-v136.js';
import{getHubWorkstationDetailPlanV139,getHubWorkstationSurfacesV139}from'../src/hub-workstation-details-v139.js';
import{HUB_DECOR_SMALL_FURNITURE_ASSETS_V195 as assets,HUB_DECOR_SMALL_FURNITURE_V195 as data,
  getHubDecorSmallFurnitureCellV195,getHubDecorSmallFurniturePlacementV195,drawHubDecorSmallFurnitureV195}from'../src/hub-decor-small-furniture-v195.js';
const root=new URL('../',import.meta.url),a=assets[0];
const rooms=[HUB_DECKS.flatMap(d=>d.rooms).find(r=>r.id==='crew-quarters'),HUB_ANNEXES_V137.find(r=>r.id==='personal-refuge')];
const entries=rooms.flatMap(room=>getHubRoomLifePlanV136(room).items.filter(e=>e.kind==='stool').map(entry=>({room,entry})));
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,`${x} != ${y}`);
function fixture(){let depth=0;const calls=[],ctx={save(){depth++;},restore(){depth--;},beginPath(){},clip(){},rect(...args){calls.push(['clip',...args]);},drawImage(...args){calls.push(['paint',...args]);}};
  return{ctx,calls,images:new Map([[a.path,{complete:true,naturalWidth:a.width,naturalHeight:a.height}]]),balanced:()=>assert.equal(depth,0)};}
function decode(bytes){
  const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20),parts=[];assert.equal(bytes[24],8);assert.equal(bytes[25],6);assert.equal(bytes[28],0);
  for(let i=8;i<bytes.length;){const n=bytes.readUInt32BE(i);if(bytes.toString('ascii',i+4,i+8)==='IDAT')parts.push(bytes.subarray(i+8,i+8+n));i+=n+12;}
  const raw=inflateSync(Buffer.concat(parts)),stride=width*4,pixels=Buffer.alloc(stride*height),paeth=(a,b,c)=>{const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;};
  for(let y=0;y<height;y++){const start=y*(stride+1),f=raw[start];assert.ok(f<=4);for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=4?pixels[i-4]:0,b=y?pixels[i-stride]:0,c=y&&x>=4?pixels[i-stride-4]:0;
    pixels[i]=(raw[start+1+x]+(f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}}
  return{x:width,y:height,alpha:(x,y)=>pixels[(y*width+x)*4+3]};
}

test('one intact original and three complete objects have real opaque feet and continuous usable top pixels',async()=>{
  const bytes=await readFile(new URL(a.path.slice(1),root));assert.equal(bytes.length,a.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);
  const im=decode(bytes);assert.equal(im.x,a.width);assert.equal(im.y,a.height);assert.equal(a.exact,false);assert.equal(a.canonExact,false);
  for(const c of Object.values(data.cells)){
    const s=c.source;assert.ok(s.x>=0&&s.y>=0&&s.x+s.w<=im.x&&s.y+s.h<=im.y);let maxFoot=0,minOpaque=Infinity;
    for(let y=Math.ceil(s.y);y<Math.floor(s.y+s.h);y++)for(let x=Math.ceil(s.x);x<Math.floor(s.x+s.w);x++)if(im.alpha(x,y)>=192){maxFoot=Math.max(maxFoot,y+1);minOpaque=Math.min(minOpaque,y);}
    assert.equal(maxFoot,c.globalFootPixelY,c.id);
    for(let x=Math.ceil(s.x+c.surface.x);x<Math.floor(s.x+c.surface.x+c.surface.w);x++)assert.ok(im.alpha(x,c.globalSurfacePixelY)>=192,`${c.id}: unsupported useful top at source${x}`);
    const scale=22/(c.globalFootPixelY-c.globalSurfacePixelY),firstWorldY=602+(minOpaque-c.globalSurfacePixelY)*scale;
    assert.ok(firstWorldY>601.6&&firstWorldY<=602,'The body is22px high plus only a subpixel bevel, never a32px-tall box.');
  }
});

test('all three real native pieces retain exact widths, foot624, useful602 and original32px reserved boxes',()=>{
  assert.equal(entries.length,3);const f=fixture();
  for(const{room,entry}of entries){const before=structuredClone(entry),p=drawHubDecorSmallFurnitureV195(f.ctx,f.images,entry,{roomId:room.id});
    assert.ok(p,entry.role);close(p.bounds.w,entry.w);close(p.bounds.w/p.source.w,p.bounds.h/p.source.h);
    close(p.footY,624);close(p.surface.y,602);close(p.surface.x,entry.x+3);close(p.surface.w,entry.w-6);
    assert.equal(p.nativeBounds.h,32);assert.ok(p.bounds.h<23);assert.deepEqual(entry,before);
    assert.deepEqual(f.calls.filter(c=>c[0]==='clip').at(-1),['clip',entry.x,entry.y,entry.w,entry.h]);
    assert.equal(p.exact,false);assert.equal(p.canonExact,false);f.balanced();
  }
});

test('native books and mug remain on the identical useful surface after the sprite replacement',()=>{
  for(const room of rooms){const composition=getHubRoomLifePlanV136(room),before=getHubWorkstationDetailPlanV139(room,composition);
    for(const entry of composition.items.filter(e=>e.kind==='stool')){
      const p=getHubDecorSmallFurniturePlacementV195(entry,{roomId:room.id}),native=getHubWorkstationSurfacesV139(room,composition).find(s=>s.hostRole===entry.role);
      assert.ok(p);assert.ok(native);close(p.surface.y,native.supportY);close(p.surface.x,native.bounds.x);close(p.surface.w,native.bounds.w);
    }
    const after=getHubWorkstationDetailPlanV139(room,composition);assert.deepEqual(after,before);
    for(const detail of after.items)if(detail.hostRole==='crew-bedside-table'||detail.hostRole==='private-reading-table'){
      close(detail.contactY,602);close(detail.target.y+detail.sourceFootY*detail.scaleY,602);
    }
  }
});

test('changed geometry, room, projection or missing/wrong-size PNG never paints a false replacement',()=>{
  const f=fixture(),{room,entry}=entries[0];
  for(const changed of[{...entry,w:40},{...entry,h:22},{...entry,contactYV139:620},{...entry,projectionDxPerY:19/12},{...entry,role:'unknown'}])assert.equal(drawHubDecorSmallFurnitureV195(f.ctx,f.images,changed,{roomId:room.id}),null);
  assert.equal(drawHubDecorSmallFurnitureV195(f.ctx,f.images,entry,{roomId:'medical'}),null);
  assert.equal(drawHubDecorSmallFurnitureV195(f.ctx,new Map(),entry,{roomId:room.id}),null);
  f.images.get(a.path).naturalWidth=1;assert.equal(drawHubDecorSmallFurnitureV195(f.ctx,f.images,entry,{roomId:room.id}),null);assert.deepEqual(f.calls,[]);
});

test('world translations preserve contact offsets and failed drawing restores the native canvas state',()=>{
  const{room,entry}=entries[0],p=getHubDecorSmallFurniturePlacementV195(entry,{roomId:room.id}),shift=getHubDecorSmallFurniturePlacementV195({...entry,x:entry.x+50000},{roomId:room.id});
  close(shift.bounds.x-p.bounds.x,50000);close(shift.surface.x-p.surface.x,50000);close(shift.footY,p.footY);
  const f=fixture();f.ctx.drawImage=()=>{throw Error('decode failure');};assert.throws(()=>drawHubDecorSmallFurnitureV195(f.ctx,f.images,entry,{roomId:room.id}),/decode failure/);f.balanced();
  assert.equal(getHubDecorSmallFurnitureCellV195('unknown'),null);
});
