import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { HUB_DECOR_CRYO_ASSETS_V194,HUB_DECOR_CRYO_V194,getHubDecorOpenCryoCellV194,
  getHubDecorOpenCryoPresentationV194,drawHubDecorOpenCryoV194 } from '../src/hub-decor-cryo-v194.js';
const {getHubNativePropPlacementV139}=await import(process.env.ATF_CRYO_NATIVE_FACTORY||'../src/hub-prop-placements-v136.js');
const asset=HUB_DECOR_CRYO_ASSETS_V194[0],root=new URL('../',import.meta.url);
const native=({offset=3840,cell=getHubDecorOpenCryoCellV194()}={})=>getHubNativePropPlacementV139({
  id:'cryo-bay',xStart:offset,centerX:880,asset:'/native-legacy-source.png',sourceSize:{width:241,height:131},
  renderHeight:88.47826086956522,collider:{width:176.15942028985506,height:88.47826086956522},artCell:cell});
function fixture(){
  let depth=0;const calls=[],ctx={globalAlpha:1,save(){depth++;calls.push(['save']);},restore(){depth--;calls.push(['restore']);},
    translate(...args){calls.push(['translate',...args]);},scale(...args){calls.push(['scale',...args]);},drawImage(...args){calls.push(['drawImage',...args]);}};
  return{ctx,calls,images:new Map([[asset.path,{complete:true,naturalWidth:asset.width,naturalHeight:asset.height}]]),balanced:()=>assert.equal(depth,0)};
}
function alpha(bytes){
  const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20),parts=[];
  assert.equal(bytes[24],8);assert.equal(bytes[25],6);assert.equal(bytes[28],0);
  for(let i=8;i<bytes.length;){const n=bytes.readUInt32BE(i);if(bytes.toString('ascii',i+4,i+8)==='IDAT')parts.push(bytes.subarray(i+8,i+8+n));i+=n+12;}
  const raw=inflateSync(Buffer.concat(parts)),stride=width*4,pixels=Buffer.alloc(stride*height);
  const paeth=(a,b,c)=>{const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;};
  for(let y=0;y<height;y++){const start=y*(stride+1),f=raw[start];assert.ok(f<=4);for(let x=0;x<stride;x++){
    const i=y*stride+x,a=x>=4?pixels[i-4]:0,b=y?pixels[i-stride]:0,c=y&&x>=4?pixels[i-stride-4]:0;
    pixels[i]=(raw[start+1+x]+(f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}}
  return(x,y)=>pixels[(y*width+x)*4+3];
}

test('one intact original has separated complete components and a measured opaque bed foot',async()=>{
  const bytes=await readFile(new URL(asset.path.slice(1),root));assert.equal(bytes.length,asset.bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);assert.equal(bytes.readUInt32BE(16),asset.width);assert.equal(bytes.readUInt32BE(20),asset.height);assert.equal(asset.exact,false);
  const a=alpha(bytes),body=HUB_DECOR_CRYO_V194.body,hood=HUB_DECOR_CRYO_V194.hood;
  assert.ok(hood.source.x+hood.source.w<body.source.x,'Components cannot contaminate the other source rectangle.');
  let foot=0;
  for(let y=0;y<body.source.h;y++)for(let x=0;x<body.source.w;x++)if(a(body.source.x+x,body.source.y+y)>=192)foot=Math.max(foot,y+1);
  assert.equal(foot,body.footSourceY);
  for(const s of[body.source,hood.source]){
    assert.ok(s.x>0&&s.y>0&&s.x+s.w<asset.width&&s.y+s.h<asset.height);
    for(let x=s.x;x<s.x+s.w;x++){assert.ok(a(x,s.y)<192);assert.ok(a(x,s.y+s.h-1)<192);}
  }
});

test('native factory admits110px lying clearance and a real mattress top instead of the obsolete canopy top',()=>{
  const placement=native(),before=structuredClone(placement),plan=getHubDecorOpenCryoPresentationV194(placement);
  assert.ok(plan);assert.ok(Math.abs(placement.interiorBounds.w-110)<1e-8);assert.ok(Math.abs(plan.mattress.w-110)<1e-8);assert.equal(plan.footY,624);
  assert.equal(placement.inspectionX,4720);assert.ok(plan.mattress.y>600&&plan.mattress.y<624);
  assert.ok(Math.abs((plan.body.bounds.x+plan.body.bounds.w/2)-4718)<1e-8);
  assert.ok(placement.interiorBounds.h>30,'An open bed requires adult air clearance above its cushion, not only padding pixels.');
  assert.ok(Math.abs(placement.interiorBounds.h-37.46376811594203)<1e-8);
  const wakeStationRight=4606+22;
  assert.ok(plan.body.bounds.x-wakeStationRight<51,'The wake console must stay within the native1m service distance.');
  assert.ok(Math.abs(plan.body.bounds.w/plan.body.source.w-plan.body.bounds.h/plan.body.source.h)<1e-12);
  for(const c of placement.colliders){assert.equal(c.y,plan.mattress.y);assert.equal(c.h,624-plan.mattress.y);assert.ok(Math.abs(c.w-110)<1e-8);}
  assert.notEqual(placement.colliders[0].y,535.5217391304348);assert.deepEqual(placement,before);
  assert.equal(getHubDecorOpenCryoPresentationV194(native({cell:null})),null,'An old blueprint cannot be called a matching new mattress.');
});

test('the full canopy is independently isotropic, attached at the body hinge and nonphysical',()=>{
  const plan=getHubDecorOpenCryoPresentationV194(native()),h=plan.hood,s=h.source,scale=h.scale;
  assert.ok(Math.abs(h.bounds.w/s.w-h.bounds.h/s.h)<1e-12);
  const hingeX=h.mirrored?h.bounds.x+h.bounds.w-h.sourceHinge.x*scale:h.bounds.x+h.sourceHinge.x*scale;
  assert.ok(Math.abs(hingeX-h.hinge.x)<1e-8);assert.ok(Math.abs(h.bounds.y+h.sourceHinge.y*scale-h.hinge.y)<1e-8);
  assert.ok(h.bounds.y<plan.body.bounds.y);assert.equal(h.collidable,false);assert.equal(h.interactive,false);
  assert.ok(h.opacity>0&&h.opacity<1);assert.equal(HUB_DECOR_CRYO_V194.exact,false);
});

test('image readiness and incompatible surface/foot guards keep the native fallback intact',()=>{
  const f=fixture(),placement=native();assert.equal(drawHubDecorOpenCryoV194(f.ctx,new Map(),placement),null);
  f.images.get(asset.path).complete=false;assert.equal(drawHubDecorOpenCryoV194(f.ctx,f.images,placement),null);
  f.images.get(asset.path).complete=true;f.images.get(asset.path).naturalWidth=1;assert.equal(drawHubDecorOpenCryoV194(f.ctx,f.images,placement),null);
  assert.deepEqual(f.calls,[]);
  const wrong=structuredClone(placement);wrong.usefulSurface.supportY-=8;assert.equal(getHubDecorOpenCryoPresentationV194(wrong),null);
  const wrongTop=structuredClone(placement);wrongTop.colliders[0].y=535.5217391304348;assert.equal(getHubDecorOpenCryoPresentationV194(wrongTop),null);
});

test('separate draw phases keep canopy behind body and restore canvas even on drawing error',()=>{
  const f=fixture(),placement=native(),before=structuredClone(placement);
  const all=drawHubDecorOpenCryoV194(f.ctx,f.images,placement);assert.deepEqual(all.paints,['hood','body']);f.balanced();
  for(const phase of['body','hood']){f.calls.length=0;const result=drawHubDecorOpenCryoV194(f.ctx,f.images,placement,{phase});assert.deepEqual(result.paints,[phase]);assert.equal(f.calls.filter(c=>c[0]==='drawImage').length,1);f.balanced();}
  assert.deepEqual(placement,before);const fail=fixture();fail.ctx.drawImage=()=>{throw Error('decode failure');};assert.throws(()=>drawHubDecorOpenCryoV194(fail.ctx,fail.images,placement),/decode failure/);fail.balanced();
});

test('world translations move the body, mattress and canopy hinge exactly once',()=>{
  const a=getHubDecorOpenCryoPresentationV194(native()),b=getHubDecorOpenCryoPresentationV194(native({offset:153840}));
  for(const key of['body','hood'])assert.ok(Math.abs(b[key].bounds.x-a[key].bounds.x-150000)<1e-8);
  assert.ok(Math.abs(b.hood.hinge.x-a.hood.hinge.x-150000)<1e-8);assert.equal(b.mattress.y,a.mattress.y);assert.equal(b.footY,a.footY);
});
