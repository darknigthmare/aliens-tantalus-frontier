import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V250 as rawXeno } from '../src/xeno-trials-painted-xeno-v250.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V250 as rawSynth } from '../src/xeno-trials-painted-synth-v250.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V250 as rawHuman } from '../src/xeno-trials-painted-humanoid-v250.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V250 as rawRetry } from '../src/xeno-trials-painted-retries-v250.js';
import { XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V250 as normal,
  XENO_TRIALS_RETRIED_PAINTED_FRAMES_V250 as retried, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V250 as added,
  XENO_TRIALS_PAINTED_FRAMES_V250 as all, normalizeXenoTrialsPaintedFrameV250 as normalize,
  getXenoTrialsPaintedAssetsV250 as assets, getXenoTrialsPaintedEntriesV250 as entries,
  getXenoTrialsPaintedPresentationV250 as plate, getXenoTrialsPaintedNativePoseV250 as pose,
  drawXenoTrialsPaintedFrameV250 as draw, getXenoTrialsPaintedFighterEnvelopeV250 as envelope
} from '../src/xeno-trials-painted-atlas-v250.js';
import { XENO_TRIALS_PAINTED_FRAMES_V249 as previous,
  getXenoTrialsPaintedNativePoseV249 as previousPose,
  getXenoTrialsPaintedPresentationV249 as previousPlate,
  getXenoTrialsPaintedEntriesV249 as previousEntries } from '../src/xeno-trials-painted-atlas-v249.js';
import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsGeometryV105 } from '../src/xeno-trials-geometry-v105.js';

const normalIds = ["drive-v123-acm-crusher", "panther", "mantis", "xenoborg", "drive-v123-game-working-joe-hazard", "drive-v123-game-combat-synthetic-avp2", "import-wy-covenant-david", "import-game-afe-synth-warden", "import-engineer-armorsuit", "import-engineer-battlesuit", "import-engineer-respirator", "drive-v123-prometheus-engineer-chair-suit-v16"];
const retryIds = ["mire-v209-bigchap", "mire-v209-deacon"];
const ids = [...normalIds,...retryIds];
const triplets = [["drive-v123-acm-crusher", "low"], ["panther", "low"], ["mantis", "low"], ["xenoborg", "anti-air"], ["drive-v123-game-working-joe-hazard", "low"], ["drive-v123-game-combat-synthetic-avp2", "heavy"], ["import-wy-covenant-david", "light"], ["import-game-afe-synth-warden", "anti-air"], ["import-engineer-armorsuit", "heavy"], ["import-engineer-battlesuit", "heavy"], ["import-engineer-respirator", "low"], ["drive-v123-prometheus-engineer-chair-suit-v16", "low"], ["mire-v209-bigchap", "anti-air"], ["mire-v209-deacon", "low"]];
const partials = [];
const authoredPlan = [{"id": "drive-v123-acm-crusher", "profile": "pose-v123-drive-acm-crusher", "states": ["low.windup", "low.contact", "low.recovery", "evade"]}, {"id": "panther", "profile": "pose-v94-kenner-panther", "states": ["low.windup", "low.contact", "low.recovery", "guard"]}, {"id": "mantis", "profile": "pose-v96-kenner-mantis", "states": ["low.windup", "low.contact", "low.recovery", "guard"]}, {"id": "xenoborg", "profile": "castes-game_xenoborg_avp1999", "states": ["anti-air.windup", "anti-air.contact", "anti-air.recovery", "guard"]}, {"id": "drive-v123-game-working-joe-hazard", "profile": "pose-v123-drive-game-working-joe-hazard", "states": ["low.windup", "low.contact", "low.recovery", "guard"]}, {"id": "drive-v123-game-combat-synthetic-avp2", "profile": "pose-v123-drive-game-combat-synthetic-avp2", "states": ["heavy.windup", "heavy.contact", "heavy.recovery", "guard"]}, {"id": "import-wy-covenant-david", "profile": "pose-v106-import-wy-covenant-david", "states": ["light.windup", "light.contact", "light.recovery", "guard"]}, {"id": "import-game-afe-synth-warden", "profile": "pose-v106-import-game-afe-synth-warden", "states": ["anti-air.windup", "anti-air.contact", "anti-air.recovery", "low"]}, {"id": "import-engineer-armorsuit", "profile": "pose-v105-import-engineer-armorsuit", "states": ["heavy.windup", "heavy.contact", "heavy.recovery", "guard"]}, {"id": "import-engineer-battlesuit", "profile": "pose-v106-import-engineer-battlesuit", "states": ["heavy.windup", "heavy.contact", "heavy.recovery", "guard"]}, {"id": "import-engineer-respirator", "profile": "pose-v106-import-engineer-respirator", "states": ["low.windup", "low.contact", "low.recovery", "guard"]}, {"id": "drive-v123-prometheus-engineer-chair-suit-v16", "profile": "pose-v123-drive-prometheus-engineer-chair-suit-v16", "states": ["low.windup", "low.contact", "low.recovery", "evade"]}, {"id": "mire-v209-bigchap", "profile": "v209-big-chap", "states": ["anti-air.windup", "anti-air.contact", "anti-air.recovery", "low"]}, {"id": "mire-v209-deacon", "profile": "castes-film_deacon_2012", "states": ["low.windup", "low.contact", "low.recovery", "evade"]}];
const key = frame => `${frame.fighterId}:${frame.kind}:${frame.action??''}:${frame.phase??''}`;
const actor = id => ({ id, variant: null, hp: 200, y: 0, facing: 1, stun: 0, guard: false, movesetV207: {} });
const spec = { startup: .1, active: .1, recovery: .2 };
const bytes = path => readFileSync(new URL('..' + path, import.meta.url));
function dimensions(data) {
  if (data.subarray(1, 4).toString() === 'PNG') return [data.readUInt32BE(16), data.readUInt32BE(20)];
  const kind = data.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1];
  if (kind === 'VP8L') { const n = data.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1]; }
  assert.equal(kind, 'VP8 '); return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
}
function image(path) { const [naturalWidth, naturalHeight] = dimensions(bytes(path)); return { path, complete: true, naturalWidth, naturalHeight }; }
function context() { const commands = []; return new Proxy({ commands, globalAlpha: 1 },
  { get: (target, key) => target[key] ?? ((...args) => (assert.ok(commands.length < 64), commands.push([key, ...args]))) }); }


const decoded = new Map();
const digest = value => createHash('sha256').update(value).digest('hex');
function rgba(path) {
  if(decoded.has(path))return decoded.get(path);
  const data=bytes(path);assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(data[24],8);assert.equal(data[25],6);assert.equal(data[28],0);
  const [width,height]=dimensions(data),parts=[];
  for(let at=8;at<data.length;){const n=data.readUInt32BE(at);assert.ok(at+n+12<=data.length);
    if(data.toString('ascii',at+4,at+8)==='IDAT')parts.push(data.subarray(at+8,at+8+n));at+=n+12;}
  const stride=width*4,raw=inflateSync(Buffer.concat(parts)),pixels=Buffer.alloc(width*height*4);
  assert.equal(raw.length,(stride+1)*height);
  const paeth=(a,b,c)=>{const p=a+b-c,aa=Math.abs(p-a),bb=Math.abs(p-b),cc=Math.abs(p-c);return aa<=bb&&aa<=cc?a:bb<=cc?b:c;};
  for(let y=0;y<height;y++){const start=y*(stride+1),filter=raw[start];assert.ok(filter<=4);
    for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=4?pixels[i-4]:0,b=y?pixels[i-stride]:0,c=y&&x>=4?pixels[i-stride-4]:0;
      pixels[i]=(raw[start+1+x]+(filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}}
  const result={width,height,pixels,alpha:(x,y)=>pixels[(y*width+x)*4+3]};decoded.set(path,result);return result;
}
// Actor/spec fixtures below are isolated read-only projections, never played
// hits, native resource acquisition or CPU completion. The runtime file earns
// all positive witnesses through real inputs and ordinary full-HP spawns.
test('48 normal plus8 successful retries form56 new keys while preserving476 exact prior objects and134 PNGs', () => {
 assert.equal(normal.length,48);assert.equal(retried.length,8);assert.equal(added.length,56);assert.equal(all.length,532);assert.equal(assets().length,134);
 assert.deepEqual([...new Set(normal.map(f=>f.fighterId))].sort(),[...normalIds].sort());
 assert.deepEqual([...new Set(retried.map(f=>f.fighterId))].sort(),[...retryIds].sort());
 assert.equal(new Set(added.map(f=>f.path)).size,14);assert.equal(new Set(added.map(key)).size,56);
 assert.equal(new Set(all.map(f=>f.path+':'+f.sourceRect)).size,532);
 assert.equal(added.filter(f=>f.kind==='pose').length,42);
 for(const[kind,count]of[['low',2],['evade',3],['guard',9],['select',0],['intro',0],['victory',0]])assert.equal(added.filter(f=>f.kind===kind).length,count);
 assert.deepEqual(normal,[...rawXeno,...rawSynth,...rawHuman].map(normalize));assert.deepEqual(retried,rawRetry.map(normalize));
 assert.ok([...rawXeno,...rawSynth,...rawHuman,...rawRetry].every(f=>normalize(f)));
 assert.deepEqual(all.filter(f=>f.visualRevision!==250),previous);for(let i=0;i<476;i++)assert.equal(all[56+i],previous[i]);
 for(const row of authoredPlan){const own=added.filter(f=>f.fighterId===row.id);assert.ok(own.every(f=>f.profileId===row.profile&&f.variant===null));assert.deepEqual(own.map(f=>f.action?f.action+'.'+f.phase:f.kind).sort(),[...row.states].sort());}
 for(const f of added){assert.equal(digest(bytes(f.path)),f.sha256);assert.equal(digest(bytes(f.referenceSource.path)),f.referenceSource.sha256);assert.deepEqual(dimensions(bytes(f.path)),[f.sourceWidth,f.sourceHeight]);assert.equal(f.canonExact,false);}
});

for(const id of ids)test(`${id}: exact measured crops, opaque supports and mirror projections fit the conservative envelope`,()=>{
 const own=added.filter(f=>f.fighterId===id),art=getXenoTrialsArtV96(id),height=getXenoTrialsRenderMetricsV110(id).visibleHeight,before=JSON.stringify(own);
 assert.equal(own.length,4);assert.equal(new Set(own.map(f=>f.statureHeight)).size,1);
 assert.equal(entries(actor(id),art).filter(f=>f.visualRevision===250).length,own.length);
 for(const f of own)for(const facing of[-1,1]){
  const ctx=context(),receipt=draw(ctx,image(f.path),f,{x:500,ground:450,visibleHeight:height,facing});assert.equal(receipt.drawn,true);
  assert.deepEqual(receipt.poseV240.support,[500,450]);assert.deepEqual(ctx.commands.find(r=>r[0]==='drawImage').slice(2,6),f.sourceRect);
  assert.deepEqual(ctx.commands.find(r=>r[0]==='scale'),['scale',facing*f.sourceFacing,1]);
  assert.ok(receipt.poseV240.bounds.bottom>=449&&receipt.poseV240.bounds.bottom<=455);
  assert.ok(f.supports.some(([,y])=>Math.abs(y-f.rootY)<=3));assert.ok(f.supports.every(([,y])=>y<=f.rootY+3));
  const safe=envelope({...actor(id),facing},art,height);assert.ok(safe.left<=receipt.poseV240.bounds.left-500+1e-8);assert.ok(safe.right>=receipt.poseV240.bounds.right-500-1e-8);assert.ok(safe.top>=450-receipt.poseV240.bounds.top-1e-8);assert.ok(safe.bottom>=receipt.poseV240.bounds.bottom-450-1e-8);
 }
 assert.equal(JSON.stringify(own),before);
});

test('foreign neutral editions, profiles, hashes, sizes, crops, facings and variants cannot borrow new drawings',()=>{
 for(const id of ids){const fighter=actor(id),art=getXenoTrialsArtV96(id);
  for(const bad of[{...art,profileId:'other'},{...art,path:'/assets/other.png'},{...art,sha256:'0'.repeat(64)},{...art,sourceWidth:art.sourceWidth+1},{...art,sourceHeight:art.sourceHeight+1},{...art,sourceFacing:-art.sourceFacing},{...art,sourceRectV209:[1,0,art.sourceWidth-1,art.sourceHeight]}])assert.equal(entries(fighter,bad).filter(f=>f.visualRevision===250).length,0);
  assert.equal(entries({...fighter,variant:'purple'},art).filter(f=>f.visualRevision===250).length,0);
 }
});

test('invalid measured cells are rejected without changing historical admission policy',()=>{
 const f=added[0];for(const patch of[{sourceRect:[-1,0,10,10]},{sourceRect:[0,0,99999,10]},{alphaBounds:[0,0,99999,10]},{rootY:0},{statureHeight:0},{sourceFacing:0},{sha256:'missing'},{referenceSource:null},{profileId:'other'},{visualRevision:247},{kind:'select',action:'low'},{kind:'pose',action:'invented',phase:'contact'},{groundExtensionPx:99}])assert.equal(normalize({...f,...patch}),null);
 assert.equal(draw(context(),{...image(f.path),naturalHeight:1},f,{x:500,ground:450,visibleHeight:200}),null);
});

test('14 entirely new triplets with no historical phase borrowing use new cells only at their authored accepted phase',()=>{
 assert.equal(triplets.length,14);assert.equal(partials.length,0);
 for(const[id,action,phases]of[...triplets.map(([id,a])=>[id,a,['windup','contact','recovery']]),...partials]){
  const fighter=actor(id),art=getXenoTrialsArtV96(id);
  for(const[age,phase]of[[0,'windup'],[.1,'contact'],[.2,'recovery']]){fighter.attack={kind:action,age};const before=JSON.stringify(fighter),f=pose(fighter,art,{spec});
   if(phases.includes(phase)){assert.equal(previousPose(fighter,art,{spec}),null);assert.equal(f?.visualRevision,250);assert.equal(f.phase,phase);}else assert.equal(f,previousPose(fighter,art,{spec}));assert.equal(JSON.stringify(fighter),before);}
  fighter.attack.age=.4;assert.equal(pose(fighter,art,{spec}),null);fighter.attack.age=.1;
  for(const options of[{phase:'match-over'},{reducedMotion:true}])assert.equal(pose(fighter,art,{spec,...options}),null);
  fighter.y=1;assert.equal(pose(fighter,art,{spec}),null);
 }
});

test('nine guards, two passive crouches and three evades stay distinct from attacks',()=>{
 for(const f of added.filter(f=>['guard','low','evade'].includes(f.kind))){
  const fighter=actor(f.fighterId),art=getXenoTrialsArtV96(f.fighterId);if(f.kind==='guard')fighter.guard=true;else if(f.kind==='low')fighter.movesetV207.low=true;else fighter.movesetV207.evade={age:.05};
  const before=JSON.stringify(fighter);assert.equal(pose(fighter,art),f);assert.equal(JSON.stringify(fighter),before);
  for(const patch of[{stun:1},{hp:0},{y:1}])assert.equal(pose({...fighter,...patch},art),null);
 }
});

test('every previous presentation and all unmodified old guard selections retain their exact prior objects',()=>{
 for(const id of new Set(previous.map(f=>f.fighterId))){
  for(const kind of['select','intro','victory'])assert.equal(plate(kind,id),previousPlate(kind,id));
  if(!added.some(f=>f.fighterId===id&&f.kind==='guard')){const fighter=actor(id);fighter.guard=true;assert.equal(pose(fighter,getXenoTrialsArtV96(id)),previousPose(fighter,getXenoTrialsArtV96(id)));}
 }
});

test('56 unique unchanged PNG crops reproduce exact alpha bounds with complete silhouettes and solid anatomical feet',()=>{
 const signatures=new Set(),wholeAlpha=new Map();
 for(const f of added){const im=rgba(f.path),[sx,sy,w,h]=f.sourceRect,crop=Buffer.alloc(w*h*4);let l=w,t=h,r=0,b=0,edge=0,mass=0,low=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.pixels.copy(crop,(y*w+x)*4,at,at+4);
   mass+=a;if(a<16)low+=a;
   if(a>=(f.alphaThreshold??16)){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}if(!x||!y||x===w-1||y===h-1)edge=Math.max(edge,a);}
  assert.deepEqual([l,t,r,b],f.alphaBounds);assert.ok(l>0&&t>0&&r<w&&b<h);assert.equal(edge,f.cutEdgeAlphaMax);assert.ok(edge<16);
  assert.ok(mass>0&&low/mass<.008,f.id+' crop low-alpha mass');
  if(!wholeAlpha.has(f.path)){
   let total=0,faint=0,zeros=0;for(let i=3;i<im.pixels.length;i+=4){const a=im.pixels[i];total+=a;if(a<16)faint+=a;if(a===0)zeros++;}
   wholeAlpha.set(f.path,{low:faint/total,transparent:zeros/(im.width*im.height)});
  }
  const whole=wholeAlpha.get(f.path);assert.ok(whole.low<.008&&whole.transparent>.5,f.id+' whole-PNG alpha');
  const pngScoped=Object.hasOwn(f,'transparentFraction'),recordedLow=pngScoped?whole.low:low/mass;
  assert.ok(Math.abs(recordedLow-f.lowAlphaMassFraction)<1e-12,f.id+' declared alpha-mass scope');
  if(pngScoped)assert.ok(Math.abs(whole.transparent-f.transparentFraction)<1e-12,f.id+' whole-PNG transparent fraction');
  const sha=digest(crop);signatures.add(sha);if(f.pixelSha256)assert.equal(sha,f.pixelSha256);
  assert.ok(f.supports.length>0&&f.supports.every(([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<r&&y>=t&&y<b&&im.alpha(sx+x,sy+y)>=128));
  assert.ok(f.supports.some(([,y])=>f.rootY>=y&&f.rootY-y<=2));assert.ok(f.rootY>=b-3&&f.rootY<=b);
  for(const other of added.filter(g=>g.path===f.path&&g!==f)){const[x,y,v,z]=other.sourceRect;assert.ok(sx+w<=x||x+v<=sx||sy+h<=y||y+z<=sy);}
 }
 assert.equal(signatures.size,56);
});

test('logical neutral references and the recovered BigChap physical WebP atlas remain separate and exact',()=>{
 for(const id of ids){const art=getXenoTrialsArtV96(id),fighter=getXenoTrialsFighterV96(id);
  for(const f of added.filter(f=>f.fighterId===id)){const ref=f.referenceSource;assert.equal(f.profileId,fighter.profileId);assert.equal(ref.path,art.path);assert.equal(digest(bytes(ref.path)),ref.sha256);
   assert.deepEqual([ref.width,ref.height],[art.sourceWidth,art.sourceHeight]);assert.deepEqual(ref.rect,art.sourceRectV209??[0,0,art.sourceWidth,art.sourceHeight]);assert.equal(ref.facing,art.sourceFacing);if(art.sha256)assert.equal(ref.sha256,art.sha256);
   assert.deepEqual(dimensions(bytes(ref.path)),[ref.textureWidth??ref.width,ref.textureHeight??ref.height]);assert.ok(!previousEntries(actor(id),art).some(prior=>key(prior)===key(f)));
  }
 }
 const art=getXenoTrialsArtV96('mire-v209-bigchap');assert.match(art.path,/\.webp$/);assert.deepEqual([art.sourceWidth,art.sourceHeight],[256,256]);assert.deepEqual(art.sourceRectV209,[0,0,256,256]);assert.deepEqual(dimensions(bytes(art.path)),[1024,2048]);
 for(const f of added.filter(f=>f.fighterId==='mire-v209-bigchap')){assert.deepEqual(f.referenceSource.rect,[0,0,256,256]);assert.deepEqual([f.referenceSource.textureWidth,f.referenceSource.textureHeight],[1024,2048]);}
});

test('202 historical models and 22 added references keep separate geometry contracts',()=>{
 const fields=['id','profileId','role','hp','speed','power','reach','special','stamina','jump','width','height','family','variants'];
 const allModels=XENO_TRIALS_FIGHTERS_V96.map(f=>({definition:Object.fromEntries(fields.map(k=>[k,getXenoTrialsFighterV96(f.id)[k]])),variants:[null,...f.variants].map(variant=>({variant,geometry:getXenoTrialsGeometryV105(f.id,variant),metrics:getXenoTrialsRenderMetricsV110(f.id,variant)}))}));
 const contracts=allModels.slice(0,202), references=allModels.slice(202);
 assert.equal(references.length,22);
 assert.equal(digest(JSON.stringify(references)),'5d0c4f11b5904654d200a4fc82ef9553fe414dc6e7e3820694aa5141957ac400');
 assert.equal(contracts.length,202);assert.equal(contracts.reduce((sum,c)=>sum+c.variants.length,0),204);
 assert.equal(digest(JSON.stringify(contracts)),'39cbd07cb3261b802783d61ff9bdabcbb4f709dada95e51cf5cf9adb49068ff8');
});
