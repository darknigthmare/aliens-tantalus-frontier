import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync}from'node:fs';
import {createHash}from'node:crypto';
import {inflateSync}from'node:zlib';
import {HUB_DECKS}from'../src/hub-game.js';
import {HUB_ANNEXES_V137}from'../src/hub-annex-registry-v137.js';
import {getHubSpatialPlanV136}from'../src/hub-spatial-design-v136.js';
import {HUB_DECOR_SURFACE_ASSETS_V194}from'../src/hub-decor-surfaces-v194.js';
import {HUB_DECOR_SERVICE_FLOOR_ASSETS_V196,HUB_DECOR_SERVICE_FLOOR_V196,
  getHubDecorServiceFloorCellV196,getHubDecorServiceFloorPlanV196,paintHubDecorServiceFloorV196}from'../src/hub-decor-service-floor-v196.js';
const root=new URL('../',import.meta.url),rooms=[...HUB_DECKS.flatMap(d=>d.rooms),...HUB_ANNEXES_V137];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function rgba(bytes){
  const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20),chunks=[];
  assert.equal(bytes[24],8);assert.equal(bytes[25],6);assert.equal(bytes[28],0);
  for(let p=8;p<bytes.length;){const n=bytes.readUInt32BE(p);if(bytes.toString('ascii',p+4,p+8)==='IDAT')chunks.push(bytes.subarray(p+8,p+8+n));p+=n+12;}
  const raw=inflateSync(Buffer.concat(chunks)),stride=width*4,pixels=Buffer.alloc(stride*height);
  const paeth=(a,b,c)=>{const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;};
  for(let y=0;y<height;y++){const offset=y*(stride+1),filter=raw[offset];assert.ok(filter<=4);
    for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=4?pixels[i-4]:0,b=y?pixels[i-stride]:0,c=y&&x>=4?pixels[i-stride-4]:0;
      pixels[i]=(raw[offset+x+1]+(filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}}
  return{width,height,pixel:(x,y)=>pixels.subarray((y*width+x)*4,(y*width+x)*4+4)};
}
function browser(){
  const stack=[],calls=[],clips=[];let matrix=[1,0,0,1,0,0],pending=[];
  const mul=n=>{const[a,b,c,d,e,f]=matrix,[g,h,i,j,k,l]=n;matrix=[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];};
  const map=(x,y)=>[matrix[0]*x+matrix[2]*y+matrix[4],matrix[1]*x+matrix[3]*y+matrix[5]];
  const ctx={save(){stack.push([...matrix]);},restore(){assert.ok(stack.length);matrix=stack.pop();},
    transform(...n){mul(n);},translate(x,y){mul([1,0,0,1,x,y]);},scale(x,y){mul([x,0,0,y,0,0]);},
    beginPath(){pending=[];},rect(x,y,w,h){pending.push([map(x,y),map(x+w,y),map(x+w,y+h),map(x,y+h)]);},
    clip(){clips.push(pending);},drawImage(image,sx,sy,sw,sh,x,y,w,h){calls.push({image,source:{x:sx,y:sy,w:sw,h:sh},
      target:{x,y,w,h},corners:[map(x,y),map(x+w,y),map(x+w,y+h),map(x,y+h)],matrix:[...matrix]});}};
  const images=new Map([...HUB_DECOR_SERVICE_FLOOR_ASSETS_V196,...HUB_DECOR_SURFACE_ASSETS_V194].map(a=>
    [a.path,{complete:true,naturalWidth:a.width,naturalHeight:a.height}]));
  return{ctx,images,calls,clips,balanced:()=>{assert.equal(stack.length,0);assert.deepEqual(matrix,[1,0,0,1,0,0]);}};
}

test('the original material PNG is pinned and both measured floor crops including drain recesses are solid raster surfaces',()=>{
  const[a]=HUB_DECOR_SERVICE_FLOOR_ASSETS_V196,bytes=readFileSync(new URL(a.path.slice(1),root)),im=rgba(bytes);
  assert.equal(bytes.length,a.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);
  assert.equal(im.width,a.width);assert.equal(im.height,a.height);assert.equal(a.exact,false);assert.equal(a.canonExact,false);
  assert.equal(a.authorship,'original-Tantalus-project-materials');
  for(const family of ['habitat','washable']){const c=HUB_DECOR_SERVICE_FLOOR_V196.cells[family],s=c.source;
    assert.equal(c.asset,a.path);assert.equal(c.projection,'orthographic-top-down-material');assert.equal(c.exact,false);
    for(let y=s.y;y<s.y+s.h;y++)for(let x=s.x;x<s.x+s.w;x++)assert.ok(im.pixel(x,y)[3]>=192,`${family}: a transparent floor pixel at${x},${y}`);
  }
  assert.equal(im.pixel(20,20)[3],0);assert.equal(im.pixel(800,450)[3],0);
  const wet=HUB_DECOR_SERVICE_FLOOR_V196.cells.washable.source;let darkSlots=0;
  for(let x=wet.x;x<wet.x+wet.w;x++){const p=im.pixel(x,530);if(Math.max(...p.subarray(0,3))<45)darkSlots++;}
  assert.ok(darkSlots>650,'The narrow drain has actual dark slots, not an alpha gap or a painted label.');
  assert.ok(darkSlots<900,'The drain retains solid metal between the slots.');
});

test('all35 real spatial plans retain the exact rear floor strip and only the maintenance room uses its authored oblique projection',()=>{
  assert.equal(rooms.length,35);assert.equal(new Set(Object.values(HUB_DECOR_SERVICE_FLOOR_V196.rooms).flat()).size,35);
  let oblique=0;
  for(const room of rooms){const before=structuredClone(room),native=getHubSpatialPlanV136(room),plan=getHubDecorServiceFloorPlanV196(room,native);
    assert.ok(plan,room.id);assert.deepEqual(plan.bounds,{x:native.bounds.x,y:566,w:native.bounds.w,h:58});
    assert.equal(plan.nativeFloorY,624);assert.equal(plan.physicalGeometryChanged,false);assert.equal(plan.exact,false);
    assert.equal(plan.cellId,getHubDecorServiceFloorCellV196(room).id);assert.ok(plan.tiles.length>0);
    for(const t of plan.tiles){near(t.target.w/t.source.w,plan.scale);near(t.target.h/t.source.h,plan.scale);near(t.target.y+t.target.h,624);}
    if(room.id==='maintenance-spine'){near(plan.projectionDxPerY,19/12);oblique++;}else near(plan.projectionDxPerY,0);
    assert.deepEqual(room,before);
  }
  assert.equal(oblique,1);
});

test('camera changes preserve world-fixed pattern phase and reflected neighbors meet at identical source edges',()=>{
  const room=rooms.find(r=>r.id==='crew-quarters'),native=getHubSpatialPlanV136(room),a=getHubDecorServiceFloorPlanV196(room,native),
    b=getHubDecorServiceFloorPlanV196(room,native,{cameraX:native.bounds.x+420,width:520});
  for(const tile of b.tiles)assert.deepEqual(tile,a.tiles.find(t=>t.index===tile.index));
  for(let i=1;i<a.tiles.length;i++){
    const left=a.tiles[i-1],right=a.tiles[i];near(left.target.x+left.target.w,right.target.x);assert.notEqual(left.mirrorX,right.mirrorX);
    const leftEdge=left.mirrorX?left.source.x:left.source.x+left.source.w-1;
    const rightEdge=right.mirrorX?right.source.x+right.source.w-1:right.source.x;assert.equal(leftEdge,rightEdge);
  }
  const dx=25000,moved={...native,bounds:{...native.bounds,x:native.bounds.x+dx}},translated=getHubDecorServiceFloorPlanV196(room,moved);
  translated.tiles.forEach((tile,i)=>{near(tile.target.x-a.tiles[i].target.x,dx);near(tile.target.y,a.tiles[i].target.y);});
});

test('the actual painter clips before the native shear and samples every admitted tile at one uniform scale',()=>{
  for(const id of ['crew-quarters','sanitary-bay','maintenance-spine']){
    const room=rooms.find(r=>r.id===id),native=getHubSpatialPlanV136(room),before=structuredClone(native),b=browser(),
      receipt=paintHubDecorServiceFloorV196(b.ctx,b.images,room,native);assert.ok(receipt,id);
    assert.equal(b.calls.length,receipt.tiles.length);assert.equal(receipt.drawn,b.calls.length);
    const r=receipt.bounds;assert.deepEqual(b.clips[0],[[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]]]);
    b.calls.forEach((call,i)=>{const tile=receipt.tiles[i];assert.equal(call.image,b.images.get(receipt.asset));assert.deepEqual(call.source,tile.source);
      near(call.target.w/call.source.w,receipt.scale);near(call.target.h/call.source.h,receipt.scale);
      const xs=call.corners.map(p=>p[0]),ys=call.corners.map(p=>p[1]);near(Math.min(...ys),566);near(Math.max(...ys),624);
      near(Math.max(...xs)-Math.min(...xs),tile.target.w+Math.abs(receipt.projectionDxPerY*58));
    });
    assert.deepEqual(native,before);b.balanced();
  }
});

test('unloaded/wrong-size sources, foreign rooms and incompatible projections retain the native fallback without painting',()=>{
  const room=rooms.find(r=>r.id==='sanitary-bay'),native=getHubSpatialPlanV136(room),b=browser();
  assert.equal(paintHubDecorServiceFloorV196(b.ctx,new Map(),room,native),null);
  b.images.get(HUB_DECOR_SERVICE_FLOOR_ASSETS_V196[0].path).naturalWidth=1;
  assert.equal(paintHubDecorServiceFloorV196(b.ctx,b.images,room,native),null);assert.deepEqual(b.calls,[]);
  for(const [candidate,model]of [[{id:'future-room'},native],[room,{...native,id:'future-room'}],
    [room,{...native,floorMode:'isometric'}],[room,{...native,projection:{dxPerY:19/12}}],
    [room,{...native,floorMode:'parallel-oblique',projection:{dxPerY:19/12}}],
    [room,{...native,planes:{...native.planes,walkY:500}}]])assert.equal(getHubDecorServiceFloorPlanV196(candidate,model),null);
  assert.equal(getHubDecorServiceFloorPlanV196(room,native,{cameraX:NaN}),null);b.balanced();
});

test('a thrown native draw still restores nested reflection and outer clip state',()=>{
  const room=rooms.find(r=>r.id==='crew-quarters'),native=getHubSpatialPlanV136(room),b=browser();
  b.ctx.drawImage=()=>{throw Error('draw-failed');};
  assert.throws(()=>paintHubDecorServiceFloorV196(b.ctx,b.images,room,native),/draw-failed/);b.balanced();
});
