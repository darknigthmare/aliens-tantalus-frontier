import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { XENO_REFERENCE_ASSETS_V251 as sources } from '../src/xeno-reference-assets-v251.js';
import { ENEMY_REFERENCE_VARIANTS_V251 as profiles } from '../src/enemy-reference-variants-v251.js';
import { XENO_REFERENCE_ANIMATIONS_V252 as animations, createXenoReferenceAnimationV252,
  getXenoReferenceAnimationV252, getXenoReferenceAnimationPathsV252, createXenoReferenceMotionTrackerV252,
  sampleXenoReferenceFrameV252, getXenoReferenceFrameLayoutV252, requestXenoReferenceAnimationV252,
  drawXenoReferenceFrameV252, getXenoReferenceAnimationEnvelopeV252 } from '../src/xeno-reference-animation-v252.js';
import { createUserCasteActorV87, drawUserCastePoseV87 } from '../src/enemy-user-pose-runtime-v87.js';

const root = fileURLToPath(new URL('../',import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const clone = value => JSON.parse(JSON.stringify(value));
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-7,`${a} != ${b}`);
// Same independent PNG/RGBA decoding approach as the V251 source checks;
// CI needs Node only, and the atlas cells are measured from decoded pixels.
function decodedCells(bytes,frames) {
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
  assert.deepEqual([bytes[24],bytes[25],bytes[28]],[8,6,0]);
  const chunks=[];
  for(let offset=8;offset<bytes.length;){
    const size=bytes.readUInt32BE(offset);
    if(bytes.toString('ascii',offset+4,offset+8)==='IDAT')chunks.push(bytes.subarray(offset+8,offset+8+size));
    offset+=size+12;
  }
  const raw=inflateSync(Buffer.concat(chunks)),stride=width*4,pixels=Buffer.alloc(stride*height);
  assert.equal(raw.length,(stride+1)*height);
  const paeth=(a,b,c)=>{const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;};
  let at=0;
  for(let y=0;y<height;y++){
    const kind=raw[at++];assert.ok(kind<=4);
    for(let i=0;i<stride;i++){
      const offset=y*stride+i,a=i>=4?pixels[offset-4]:0,b=y?pixels[offset-stride]:0,c=y&&i>=4?pixels[offset-stride-4]:0;
      const predictor=kind===0?0:kind===1?a:kind===2?b:kind===3?Math.floor((a+b)/2):paeth(a,b,c);
      pixels[offset]=(raw[at++]+predictor)&255;
    }
  }
  return {width,height,frames:frames.map(frame=>{
    const [left,top,w,h]=frame.rect,cell=Buffer.alloc(w*h*4),bounds=[w,h,0,0];let transparent=0;
    for(let y=0;y<h;y++){
      pixels.copy(cell,y*w*4,(top+y)*stride+left*4,(top+y)*stride+(left+w)*4);
      for(let x=0;x<w;x++)if(cell[(y*w+x)*4+3]){
        bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);bounds[2]=Math.max(bounds[2],x+1);bounds[3]=Math.max(bounds[3],y+1);
      }else transparent++;
    }
    return{bounds,sha256:hash(cell),transparent};
  })};
}
function fixture(source = sources[0]) {
  return { slug:source.slug,profileId:`pose-v${source.series}-${source.slug}`,sourcePoseSha256:source.sha256,
    path:`/assets/openai/sprites/reference-motion-v252/${source.slug}.png`,sha256:'a'.repeat(64),
    sourceWidth:1024,sourceHeight:1024,sourceFacing:source.sourceFacing,referenceHeight:470,
    frames:Array.from({ length:4 },(_,index) => ({ id:`motion-${index}`,rect:[index % 2 * 512,Math.floor(index / 2) * 512,512,512],
      alphaBounds:[20,20,490,490],pivot:{ x:.48 + index * .01,y:source.slug.includes('flying') ? .5 : 490 / 512 } })) };
}
const isFlyer = slug => ['xeno-flying-azure','xeno-flying-crown','queen-four-wings-flying'].includes(slug);

test('unit: atlas admission is bound to the exact source identity, four rectangles and measured support',()=>{
  const raw=fixture(), row=createXenoReferenceAnimationV252(raw);
  assert.equal(row.frames.length,4);assert.equal(row.kind,'serpentine');assert.equal(Object.isFrozen(row.frames[0].pivot),true);
  for(const change of [r=>r.slug='unknown',r=>r.profileId='pose-v194-unknown',r=>r.sourcePoseSha256='b'.repeat(64),
    r=>r.path=r.path.replace('.png','.jpg'),r=>r.sourceFacing=-raw.sourceFacing,r=>r.frames[1].rect=r.frames[0].rect,
    r=>r.frames[0].alphaBounds[0]=0,r=>r.frames[0].pivot.y=.5,r=>r.referenceHeight=1,r=>r.frames.pop()]){
    const bad=clone(raw);change(bad);assert.throws(()=>createXenoReferenceAnimationV252(bad),/Invalid reference motion V252/);
  }
});

test('unit: every pose preserves opaque stature and the unchanged contact body at both facings and anchor conventions',()=>{
  for(const source of sources){
    const raw=fixture(source);if(isFlyer(source.slug))raw.frames.forEach(frame=>frame.pivot.y=.5);
    const row=createXenoReferenceAnimationV252(raw),definition=profiles.find(p=>p.id===row.profileId);
    for(const frame of row.frames)for(const facing of [-1,1])for(const anchor of ['pivot','opaque-bottom']){
      const height=definition.renderHeight * 1.28,x=900,y=450;
      const layout=getXenoReferenceFrameLayoutV252(definition,row,frame,{height,x,y,facing,anchor});assert.ok(layout);
      const scale=height/source.sourceHeight,baseY=y-(anchor==='opaque-bottom'?(source.alphaBounds[3]/source.sourceHeight-source.pivot.y)*height:0);
      near(layout.bounds.bottom-layout.bounds.top,(source.alphaBounds[3]-source.alphaBounds[1])*scale);
      const factor=height/definition.renderHeight,bodyWidth=definition.bodyWidth*factor,bodyHeight=definition.bodyHeight*factor;
      const bottom=baseY+(isFlyer(source.slug)?bodyHeight/2:0);
      assert.ok(layout.bounds.left<=x-bodyWidth/2+1e-7);
      assert.ok(layout.bounds.right>=x+bodyWidth/2-1e-7);
      assert.ok(layout.bounds.top<=bottom-bodyHeight+1e-7);
      assert.ok(layout.bounds.bottom>=bottom-1e-7);
      assert.equal(getXenoReferenceFrameLayoutV252({...definition,sha256:'f'.repeat(64)},row,frame,{height,x,y}),null);
      if(!isFlyer(source.slug))near(layout.bounds.bottom,y);
    }
  }
});

test('unit: observed travel owns ground cadence; pause, repeated rendering and teleport spend no distance',()=>{
  const observe=createXenoReferenceMotionTrackerV252(),actor={x:100,y:0,alive:true};
  const options={context:'fixture',enabled:true,stature:100,stride:.7};
  const initial=observe(actor,0,options);actor.x=130;
  const moved=observe(actor,.1,options);assert.equal(moved.distance,30);assert.equal(moved.moving,true);
  assert.equal(observe(actor,.1,options),moved);
  const still=observe(actor,.2,options);assert.equal(still.distance,30);assert.equal(still.moving,false);
  actor.x=3000;const teleported=observe(actor,.3,options);assert.equal(teleported.distance,30);assert.equal(teleported.moving,false);
  actor.x+=10;const paused=observe(actor,.4,{...options,enabled:false});assert.equal(paused.distance,30);
  assert.equal(observe(actor,.5,{...options,context:'new-scene'}).distance,0);
  assert.equal(initial.distance,0);assert.equal(Object.hasOwn(actor,'distance'),false);
});

test('unit: ground stops at neutral while airborne cycles and attack phases use simulation time',()=>{
  const ground=createXenoReferenceAnimationV252(fixture()),actor={hp:200,x:100,y:0};
  assert.equal(sampleXenoReferenceFrameV252(ground,actor,100).id,'motion-0');
  assert.equal(sampleXenoReferenceFrameV252(ground,actor,100,{motion:{moving:true,cycles:.6}}).id,'motion-2');
  assert.equal(sampleXenoReferenceFrameV252(ground,actor,100,{motion:{moving:true,cycles:.6},attacking:true}).id,'motion-0');
  const raw=fixture(sources.find(source=>source.slug==='xeno-flying-azure'));raw.frames.forEach(frame=>frame.pivot.y=.5);
  const fly=createXenoReferenceAnimationV252(raw);
  assert.notEqual(sampleXenoReferenceFrameV252(fly,actor,0).id,sampleXenoReferenceFrameV252(fly,actor,.2).id);
  for(const phase of ['windup','dive','recovery'])for(const progress of [0,.5,1]){
    const options={airAttack:{phase,progress}};
    assert.equal(sampleXenoReferenceFrameV252(fly,actor,12,options),sampleXenoReferenceFrameV252(fly,actor,12,options));
    assert.equal(sampleXenoReferenceFrameV252(fly,actor,12,{...options,reducedMotion:true}).id,'motion-0');
  }
  assert.equal(sampleXenoReferenceFrameV252(fly,actor,12,{enabled:false}).id,'motion-0');
});

test('all 22 source identities have four distinct measured PNG poses with transparent cell margins',()=>{
  assert.equal(animations.length,22);assert.equal(new Set(animations.map(row=>row.profileId)).size,22);
  assert.equal(new Set(animations.map(row=>row.sha256)).size,22);
});

for(const row of animations)test(`${row.slug}: native BIOFORGE drawing uses its atlas, returns unchanged actor state and falls back on load failure`,async()=>{
  const bytes=readFileSync(resolve(root,'.'+row.path)),decoded=decodedCells(bytes,row.frames);
  assert.equal(hash(bytes),row.sha256);
  assert.deepEqual([decoded.width,decoded.height],[row.sourceWidth,row.sourceHeight]);
  assert.equal(new Set(decoded.frames.map(frame=>frame.sha256)).size,4);
  row.frames.forEach((frame,i)=>{assert.deepEqual(decoded.frames[i].bounds,frame.alphaBounds);assert.ok(decoded.frames[i].transparent>0);});
  const definition=profiles.find(p=>p.id===row.profileId),actor=createUserCasteActorV87({id:'motion-fixture',profileId:row.profileId},700);
  for(const frame of row.frames)for(const facing of [-1,1]){
    const layout=getXenoReferenceFrameLayoutV252(definition,row,frame,{x:0,y:0,facing});
    const union=getXenoReferenceAnimationEnvelopeV252(definition,{x:0,y:0,facing});
    const bottom=definition.groundContact===false?definition.bodyHeight/2:0;
    assert.ok(layout.bounds.left<=-definition.bodyWidth/2+1e-7,`${row.slug}/${frame.id}: body left inside alpha`);
    assert.ok(layout.bounds.right>=definition.bodyWidth/2-1e-7,`${row.slug}/${frame.id}: body right inside alpha`);
    assert.ok(layout.bounds.top<=bottom-definition.bodyHeight+1e-7,`${row.slug}/${frame.id}: body top inside alpha`);
    assert.ok(layout.bounds.bottom>=bottom-1e-7,`${row.slug}/${frame.id}: body bottom inside alpha`);
    near(layout.bounds.bottom-layout.bounds.top,definition.targetOpaqueHeight);
    assert.ok(layout.bounds.left>=union.left-1e-7&&layout.bounds.right<=union.right+1e-7
      &&layout.bounds.top>=union.top-1e-7&&layout.bounds.bottom<=union.bottom+1e-7);
  }
  actor.humanVisualV133=null; // Existing renderer cache, not animation state.
  const original={src:definition.path,complete:true,naturalWidth:definition.sourceWidth,naturalHeight:definition.sourceHeight};
  const image={src:row.path,complete:true,naturalWidth:row.sourceWidth,naturalHeight:row.sourceHeight};
  const calls=[],stack=[],ctx={save(){stack.push(1);},restore(){assert.equal(stack.pop(),1);},translate(){},scale(){},
    drawImage(...args){calls.push(args);}};
  const images=new Map(), before=clone(actor);
  assert.equal(await requestXenoReferenceAnimationV252(images,definition,async()=>image),true);
  for(const facing of [-1,1]){
    actor.facing=facing;const snapshot=clone(actor);drawUserCastePoseV87(ctx,actor,original,{imageStore:images,timeSeconds:1});
    assert.deepEqual(actor,snapshot);assert.equal(calls.at(-1)[0],image);assert.equal(calls.at(-1).length,9);
  }
  const frame=row.frames[0], receipt=drawXenoReferenceFrameV252(ctx,definition,images,frame,{x:500,y:450,anchor:'opaque-bottom',facing:1});
  assert.equal(receipt.referenceMotionV252.profileId,row.profileId);
  assert.equal(getXenoReferenceAnimationV252({...definition,sourceWidth:1}),null);
  assert.deepEqual(getXenoReferenceAnimationPathsV252(definition),[row.path]);
  const failed=new Map();let attempts=0;
  assert.equal(await requestXenoReferenceAnimationV252(failed,definition,async()=>{attempts++;throw new Error('fixture unavailable');}),false);
  assert.equal(await requestXenoReferenceAnimationV252(failed,definition,async()=>{attempts++;return image;}),false);
  assert.equal(attempts,1);drawUserCastePoseV87(ctx,actor,original,{imageStore:failed,timeSeconds:2});
  assert.equal(calls.at(-1)[0],original);assert.equal(stack.length,0);
  assert.equal(before.profileId,actor.profileId);
});
