import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync}from'node:fs';
import {createHash}from'node:crypto';
import {inflateSync}from'node:zlib';
import {HUB_DECKS,HUB_WORLD}from'../src/hub-game.js';
import {HUB_ANNEXES_V137}from'../src/hub-annex-registry-v137.js';
import {getHubRoomLifePlanV136}from'../src/hub-room-life-v136.js';
import {buildHubTraversalGeometryV87}from'../src/hub-v51-runtime.js';
import {buildHubDoorNetworkV58}from'../src/topology-coherence-v58.js';
import {HUB_DECOR_INSTRUMENT_ASSETS_V196,HUB_DECOR_INSTRUMENTS_V196,
  getHubDecorInstrumentPlacementV196,drawHubDecorInstrumentV196}from'../src/hub-decor-instruments-v196.js';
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
function optionsFor(room){const i=HUB_DECKS.findIndex(d=>d.rooms.includes(room));return i<0?{platforms:room.platforms,ladders:room.ladders}:
  {...buildHubTraversalGeometryV87(i),doors:buildHubDoorNetworkV58(HUB_DECKS,HUB_WORLD,i)};}
const admitted=()=>rooms.flatMap(room=>getHubRoomLifePlanV136(room,optionsFor(room)).items
  .flatMap(entry=>getHubDecorInstrumentPlacementV196(entry,{roomId:room.id})?[{room,entry}]:[]));
function browser(){let depth=0;const calls=[],ctx={save(){depth++;},restore(){assert.ok(depth>0);depth--;},
  drawImage(...args){calls.push(['image',...args]);},beginPath(){},arc(...args){calls.push(['arc',...args]);},clip(){calls.push(['clip']);}};
  const images=new Map(HUB_DECOR_INSTRUMENT_ASSETS_V196.map(a=>[a.path,{complete:true,naturalWidth:a.width,naturalHeight:a.height}]));
  return{ctx,calls,images,balanced:()=>assert.equal(depth,0)};
}

test('two original complete housing crops preserve real alpha silhouettes and all four overlay circles lie inside opaque pale faces',()=>{
  const[a]=HUB_DECOR_INSTRUMENT_ASSETS_V196,bytes=readFileSync(new URL(a.path.slice(1),root)),im=rgba(bytes);
  assert.equal(bytes.length,a.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);
  assert.equal(im.width,a.width);assert.equal(im.height,a.height);assert.equal(a.exact,false);assert.equal(a.canonExact,false);
  const cells=Object.values(HUB_DECOR_INSTRUMENTS_V196.cells);assert.equal(cells.length,2);
  for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(im.pixel(x,y)[3]>=16)
    assert.equal(cells.filter(c=>x>=c.source.x&&x<c.source.x+c.source.w&&y>=c.source.y&&y<c.source.y+c.source.h).length,1,`clipped/duplicated physical source pixel${x},${y}`);
  for(const c of cells)for(const d of c.dials)for(let angle=0;angle<360;angle++){
    const x=Math.round(c.source.x+d.cx+d.r*Math.cos(angle*Math.PI/180)),y=Math.round(c.source.y+d.cy+d.r*Math.sin(angle*Math.PI/180)),p=im.pixel(x,y);
    assert.ok(p[3]>=192);assert.ok(p[1]-p[0]>=5,'An overlay circle crosses the metal rim rather than the real pale face.');
  }
});

test('exactly11 actual admitted dressing objects in10spaces keep complete isotropic housings inside their own reservations',()=>{
  const rows=admitted();assert.equal(rows.length,11);assert.equal(new Set(rows.map(row=>row.room.id)).size,10);
  assert.equal(rows.filter(row=>row.entry.kind==='clock').length,5);assert.equal(rows.filter(row=>row.entry.kind==='chronometers').length,6);
  for(const{room,entry}of rows){const before=structuredClone(entry),p=getHubDecorInstrumentPlacementV196(entry,{roomId:room.id});
    near(p.bounds.w/p.source.w,p.bounds.h/p.source.h);near(p.bounds.x+p.bounds.w/2,entry.x+entry.w/2);near(p.bounds.y+p.bounds.h/2,entry.y+entry.h/2);
    assert.ok(p.bounds.x>=entry.x-1e-8&&p.bounds.y>=entry.y-1e-8&&p.bounds.x+p.bounds.w<=entry.x+entry.w+1e-8&&p.bounds.y+p.bounds.h<=entry.y+entry.h+1e-8);
    assert.equal(p.dials.length,entry.kind==='clock'?1:3);assert.equal(p.physicalGeometryChanged,false);assert.equal(p.exact,false);
    for(const d of p.dials){near(d.bounds.w,d.bounds.h);assert.ok(d.r>6);assert.ok(d.bounds.x>=p.bounds.x&&d.bounds.y>=p.bounds.y&&d.bounds.x+d.bounds.w<=p.bounds.x+p.bounds.w&&d.bounds.y+d.bounds.h<=p.bounds.y+p.bounds.h);}
    if(room.id==='flight-control-cockpit'){near(entry.w,110);near(entry.h,42);near(p.bounds.w,110);assert.ok(p.bounds.h<42);}
    assert.deepEqual(entry,before);
  }
});

test('source housing paints once before mandatory native face callbacks clipped to their measured circular faces',()=>{
  for(const{room,entry}of admitted()){const b=browser();let faces=0;
    const p=drawHubDecorInstrumentV196(b.ctx,b.images,entry,{roomId:room.id,paintFace(ctx,d){
      assert.equal(ctx,b.ctx);assert.equal(b.calls[0][0],'image');assert.equal(b.calls.at(-1)[0],'clip');faces++;
      assert.ok(d.r>0);assert.equal(d.role,entry.role);assert.equal(d.kind,entry.kind);
    }});assert.ok(p);assert.equal(faces,p.dials.length);assert.equal(p.nativeFacesPainted,faces);
    const[_,image,sx,sy,sw,sh,x,y,w,h]=b.calls[0];assert.equal(image,b.images.get(p.asset));
    assert.deepEqual({x:sx,y:sy,w:sw,h:sh},p.source);assert.deepEqual({x,y,w,h},p.bounds);b.balanced();
  }
});

test('missing callback/image and undeclared handset or batch clock-bank consumers preserve the native fallback',()=>{
  const{room,entry}=admitted()[0],b=browser(),a=HUB_DECOR_INSTRUMENT_ASSETS_V196[0];
  assert.equal(drawHubDecorInstrumentV196(b.ctx,b.images,entry,{roomId:room.id}),null);assert.deepEqual(b.calls,[]);
  const opts={roomId:room.id,paintFace(){assert.fail('Native callback must not run before a valid source admission.');}};
  assert.equal(drawHubDecorInstrumentV196(b.ctx,new Map(),entry,opts),null);b.images.get(a.path).naturalHeight=1;
  assert.equal(drawHubDecorInstrumentV196(b.ctx,b.images,entry,opts),null);assert.deepEqual(b.calls,[]);
  for(const candidate of [{...entry,kind:'handset'},{...entry,kind:'clock-bank'},{...entry,projectionDxPerY:19/12},
    {...entry,support:'rear-floor'},{...entry,role:'future-wall-clock'}])assert.equal(getHubDecorInstrumentPlacementV196(candidate,{roomId:room.id}),null);
  assert.equal(getHubDecorInstrumentPlacementV196(entry,{roomId:'constructor'}),null);b.balanced();
});

test('world translation applies once and failed native face callbacks restore the full Canvas state',()=>{
  const{room,entry}=admitted()[0],a=getHubDecorInstrumentPlacementV196(entry,{roomId:room.id}),dx=15000,
    moved={...entry,x:entry.x+dx},b=getHubDecorInstrumentPlacementV196(moved,{roomId:room.id});
  near(b.bounds.x-a.bounds.x,dx);near(b.bounds.y,a.bounds.y);b.dials.forEach((d,i)=>near(d.cx-a.dials[i].cx,dx));
  const f=browser();assert.throws(()=>drawHubDecorInstrumentV196(f.ctx,f.images,entry,{roomId:room.id,paintFace(){throw Error('native-face-failed');}}),/native-face-failed/);f.balanced();
});
