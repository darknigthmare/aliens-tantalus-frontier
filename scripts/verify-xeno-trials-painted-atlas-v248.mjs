import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V248 as rawXeno } from '../src/xeno-trials-painted-xeno-v248.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V248 as rawSynth } from '../src/xeno-trials-painted-synth-v248.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V248 as rawHuman } from '../src/xeno-trials-painted-humanoid-v248.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V248 as rawRetry } from '../src/xeno-trials-painted-retries-v248.js';
import { XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V248 as normal,
  XENO_TRIALS_RETRIED_PAINTED_FRAMES_V248 as retried, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V248 as added,
  XENO_TRIALS_PAINTED_FRAMES_V248 as all, normalizeXenoTrialsPaintedFrameV248 as normalize,
  getXenoTrialsPaintedAssetsV248 as assets, getXenoTrialsPaintedEntriesV248 as entries,
  getXenoTrialsPaintedPresentationV248 as plate, getXenoTrialsPaintedNativePoseV248 as pose,
  drawXenoTrialsPaintedFrameV248 as draw, getXenoTrialsPaintedFighterEnvelopeV248 as envelope
} from '../src/xeno-trials-painted-atlas-v248.js';
import { XENO_TRIALS_PAINTED_FRAMES_V247 as previous,
  getXenoTrialsPaintedNativePoseV247 as previousPose,
  getXenoTrialsPaintedPresentationV247 as previousPlate,
  getXenoTrialsPaintedEntriesV247 as previousEntries } from '../src/xeno-trials-painted-atlas-v247.js';
import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsGeometryV105 } from '../src/xeno-trials-geometry-v105.js';

const normalIds = ["gorilla", "mire-v209-blight", "mire-v209-bigchap", "drive-v123-afe-prowler", "drive-v123-acm-boiler", "synth-heavy", "synth-enforcer", "synth-detonator", "import-game-dd-wy-commando", "dd-darwin-era-cultist"];
const retryIds = ["warrior", "crusher-acm"];
const ids = [...normalIds,...retryIds];
const triplets = [["mire-v209-blight", "heavy"], ["mire-v209-bigchap", "low"], ["drive-v123-afe-prowler", "heavy"], ["drive-v123-acm-boiler", "heavy"], ["synth-enforcer", "light"], ["synth-detonator", "low"], ["import-game-dd-wy-commando", "heavy"], ["dd-darwin-era-cultist", "light"], ["warrior", "low"], ["crusher-acm", "low"]];
const partials = [["gorilla", "anti-air", ["windup", "recovery"]], ["mire-v209-blight", "low", ["contact"]], ["synth-heavy", "anti-air", ["windup", "recovery"]], ["synth-detonator", "anti-air", ["contact"]], ["import-game-dd-wy-commando", "anti-air", ["contact"]], ["dd-darwin-era-cultist", "low", ["contact"]], ["warrior", "anti-air", ["contact"]]];
const authoredPlan = [{"id": "gorilla", "profile": "pose-v94-kenner-gorilla", "states": ["anti-air.windup", "anti-air.recovery", "low", "evade"]}, {"id": "mire-v209-blight", "profile": "castes-game_pathogen_blight", "states": ["heavy.windup", "heavy.contact", "heavy.recovery", "low.contact"]}, {"id": "mire-v209-bigchap", "profile": "v209-big-chap", "states": ["low.windup", "low.contact", "low.recovery", "evade"]}, {"id": "drive-v123-afe-prowler", "profile": "pose-v123-drive-afe-prowler", "states": ["heavy.windup", "heavy.contact", "heavy.recovery", "evade"]}, {"id": "drive-v123-acm-boiler", "profile": "pose-v123-drive-acm-boiler", "states": ["heavy.windup", "heavy.contact", "heavy.recovery", "evade"]}, {"id": "synth-heavy", "profile": "pose-v94-afe-synth-heavy", "states": ["anti-air.windup", "anti-air.recovery", "low", "evade"]}, {"id": "synth-enforcer", "profile": "pose-v111-afe-synth-enforcer", "states": ["light.windup", "light.contact", "light.recovery", "evade"]}, {"id": "synth-detonator", "profile": "pose-v110-afe-synth-detonator", "states": ["low.windup", "low.contact", "low.recovery", "anti-air.contact"]}, {"id": "import-game-dd-wy-commando", "profile": "pose-v106-import-game-dd-wy-commando", "states": ["heavy.windup", "heavy.contact", "heavy.recovery", "anti-air.contact"]}, {"id": "dd-darwin-era-cultist", "profile": "pose-v118-dd-darwin-era-cultist", "states": ["light.windup", "light.contact", "light.recovery", "low.contact"]}, {"id": "warrior", "profile": "castes-film_warrior_aliens_1986", "states": ["low.windup", "low.contact", "low.recovery", "anti-air.contact", "low", "evade"]}, {"id": "crusher-acm", "profile": "castes-game_acm_crusher", "states": ["low.windup", "low.contact", "low.recovery"]}];
const inheritedPins = [
  {
    "fighterId": "gorilla",
    "action": "anti-air",
    "phase": "contact",
    "id": "v247-retry-gorilla-anti-air-contact",
    "path": "/assets/openai/xeno-trials-v247/retries/gorilla-anti-air-contact-v247.png",
    "sha256": "7d1d38fe0f64c05d6ac222825a82b77168281534f8f5a29890a3556a8c21fe88",
    "sourceRect": [
      0,
      0,
      1536,
      1024
    ]
  },
  {
    "fighterId": "synth-heavy",
    "action": "anti-air",
    "phase": "contact",
    "id": "v246-synth-heavy-anti-air-contact",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png",
    "sha256": "b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2",
    "sourceRect": [
      775,
      466,
      761,
      558
    ]
  }
];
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
test('40 normal plus9 successful retries form49 new keys while preserving379 exact prior objects and108 PNGs', () => {
 assert.equal(normal.length,40);assert.equal(retried.length,9);assert.equal(added.length,49);assert.equal(all.length,428);assert.equal(assets().length,108);
 assert.deepEqual([...new Set(normal.map(f=>f.fighterId))].sort(),[...normalIds].sort());
 assert.deepEqual([...new Set(retried.map(f=>f.fighterId))].sort(),[...retryIds].sort());
 assert.equal(new Set(added.map(f=>f.path)).size,12);assert.equal(new Set(added.map(key)).size,49);
 assert.equal(new Set(all.map(f=>f.path+':'+f.sourceRect)).size,428);
 assert.equal(added.filter(f=>f.kind==='pose').length,39);
 for(const[kind,count]of[['low',3],['evade',7],['guard',0],['select',0],['intro',0],['victory',0]])assert.equal(added.filter(f=>f.kind===kind).length,count);
 assert.deepEqual(normal,[...rawXeno,...rawSynth,...rawHuman].map(normalize));assert.deepEqual(retried,rawRetry.map(normalize));
 assert.ok([...rawXeno,...rawSynth,...rawHuman,...rawRetry].every(f=>normalize(f)));
 assert.deepEqual(all.filter(f=>f.visualRevision!==248),previous);for(let i=0;i<379;i++)assert.equal(all[49+i],previous[i]);
 for(const id of['mire-v210-scorched','grid','mire-v210-predalien-avpr'])assert.ok(!added.some(f=>f.fighterId===id),'The12 refused initial keys remain absent');
 for(const row of authoredPlan){const own=added.filter(f=>f.fighterId===row.id);assert.ok(own.every(f=>f.profileId===row.profile&&f.variant===null));assert.deepEqual(own.map(f=>f.action?f.action+'.'+f.phase:f.kind).sort(),[...row.states].sort());}
 for(const f of added){assert.equal(digest(bytes(f.path)),f.sha256);assert.equal(digest(bytes(f.referenceSource.path)),f.referenceSource.sha256);assert.deepEqual(dimensions(bytes(f.path)),[f.sourceWidth,f.sourceHeight]);assert.equal(f.canonExact,false);}
});

for(const id of ids)test(`${id}: exact measured crops, opaque supports and mirror projections fit the conservative envelope`,()=>{
 const own=added.filter(f=>f.fighterId===id),art=getXenoTrialsArtV96(id),height=getXenoTrialsRenderMetricsV110(id).visibleHeight,before=JSON.stringify(own);
 assert.equal(own.length,id==='warrior'?6:id==='crusher-acm'?3:4);assert.equal(new Set(own.map(f=>f.statureHeight)).size,1);
 assert.equal(entries(actor(id),art).filter(f=>f.visualRevision===248).length,own.length);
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
  for(const bad of[{...art,profileId:'other'},{...art,path:'/assets/other.png'},{...art,sha256:'0'.repeat(64)},{...art,sourceWidth:art.sourceWidth+1},{...art,sourceHeight:art.sourceHeight+1},{...art,sourceFacing:-art.sourceFacing},{...art,sourceRectV209:[1,0,art.sourceWidth-1,art.sourceHeight]}])assert.equal(entries(fighter,bad).filter(f=>f.visualRevision===248).length,0);
  assert.equal(entries({...fighter,variant:'purple'},art).filter(f=>f.visualRevision===248).length,0);
 }
});

test('invalid measured cells are rejected without changing historical admission policy',()=>{
 const f=added[0];for(const patch of[{sourceRect:[-1,0,10,10]},{sourceRect:[0,0,99999,10]},{alphaBounds:[0,0,99999,10]},{rootY:0},{statureHeight:0},{sourceFacing:0},{sha256:'missing'},{referenceSource:null},{profileId:'other'},{visualRevision:247},{kind:'select',action:'low'},{kind:'pose',action:'invented',phase:'contact'},{groundExtensionPx:99}])assert.equal(normalize({...f,...patch}),null);
 assert.equal(draw(context(),{...image(f.path),naturalHeight:1},f,{x:500,ground:450,visibleHeight:200}),null);
});

test('10 complete triplets and7 partial groups use new cells only at their authored accepted phase',()=>{
 assert.equal(triplets.length,10);assert.equal(partials.length,7);
 for(const[id,action,phases]of[...triplets.map(([id,a])=>[id,a,['windup','contact','recovery']]),...partials]){
  const fighter=actor(id),art=getXenoTrialsArtV96(id);
  for(const[age,phase]of[[0,'windup'],[.1,'contact'],[.2,'recovery']]){fighter.attack={kind:action,age};const before=JSON.stringify(fighter),f=pose(fighter,art,{spec});
   if(phases.includes(phase)){assert.equal(f?.visualRevision,248);assert.equal(f.phase,phase);}else assert.equal(f,previousPose(fighter,art,{spec}));assert.equal(JSON.stringify(fighter),before);}
  fighter.attack.age=.4;assert.equal(pose(fighter,art,{spec}),null);fighter.attack.age=.1;
  for(const options of[{phase:'match-over'},{reducedMotion:true}])assert.equal(pose(fighter,art,{spec,...options}),null);
  fighter.y=1;assert.equal(pose(fighter,art,{spec}),null);
 }
});

test('three passive crouches and seven native evades stay distinct from attacks and guards',()=>{
 for(const f of added.filter(f=>f.kind==='low'||f.kind==='evade')){
  const fighter=actor(f.fighterId),art=getXenoTrialsArtV96(f.fighterId);if(f.kind==='low')fighter.movesetV207.low=true;else fighter.movesetV207.evade={age:.05};
  const before=JSON.stringify(fighter);assert.equal(pose(fighter,art),f);assert.equal(JSON.stringify(fighter),before);
  for(const patch of[{stun:1},{hp:0},{y:1}])assert.equal(pose({...fighter,...patch},art),null);
 }
});

test('every previous presentation and guard retains its prior exact identity object',()=>{
 for(const id of new Set(previous.map(f=>f.fighterId))){
  for(const kind of['select','intro','victory'])assert.equal(plate(kind,id),previousPlate(kind,id));
  const fighter=actor(id);fighter.guard=true;assert.equal(pose(fighter,getXenoTrialsArtV96(id)),previousPose(fighter,getXenoTrialsArtV96(id)));
 }
});

test('the two interleaved old anti-air contacts retain exact objects, textures, hashes and source crops',()=>{
 assert.equal(inheritedPins.length,2);
 for(const pin of inheritedPins){const fighter=actor(pin.fighterId),art=getXenoTrialsArtV96(pin.fighterId);fighter.attack={kind:pin.action,age:.1};const before=previousPose(fighter,art,{spec}),after=pose(fighter,art,{spec});
  assert.equal(after,before);assert.ok(previous.includes(after));for(const field of['id','path','sha256','sourceRect'])assert.deepEqual(after[field],pin[field]);assert.equal(digest(bytes(pin.path)),pin.sha256);
 }
 // All other missing phases compare to previousPose above, including null;
 // a terminal recovery snapshot is never substituted for a contact witness.
});

test('49 unique unchanged PNG crops reproduce exact alpha bounds with complete silhouettes and solid anatomical feet',()=>{
 const signatures=new Set();
 for(const f of added){const im=rgba(f.path),[sx,sy,w,h]=f.sourceRect,crop=Buffer.alloc(w*h*4);let l=w,t=h,r=0,b=0,edge=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.pixels.copy(crop,(y*w+x)*4,at,at+4);
   if(a>=(f.alphaThreshold??16)){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}if(!x||!y||x===w-1||y===h-1)edge=Math.max(edge,a);}
  assert.deepEqual([l,t,r,b],f.alphaBounds);assert.ok(l>0&&t>0&&r<w&&b<h);assert.equal(edge,f.cutEdgeAlphaMax);assert.ok(edge<16);
  const sha=digest(crop);signatures.add(sha);if(f.pixelSha256)assert.equal(sha,f.pixelSha256);
  assert.ok(f.supports.length>0&&f.supports.every(([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<r&&y>=t&&y<b&&im.alpha(sx+x,sy+y)>=128));
  assert.ok(f.supports.some(([,y])=>f.rootY>=y&&f.rootY-y<=2));assert.ok(f.rootY>=b-3&&f.rootY<=b);
  for(const other of added.filter(g=>g.path===f.path&&g!==f)){const[x,y,v,z]=other.sourceRect;assert.ok(sx+w<=x||x+v<=sx||sy+h<=y||y+z<=sy);}
 }
 assert.equal(signatures.size,49);
});

test('logical neutral references and the BigChap physical WebP atlas remain separate and exact',()=>{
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
