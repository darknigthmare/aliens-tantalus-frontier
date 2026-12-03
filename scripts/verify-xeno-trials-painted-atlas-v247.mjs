import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V247 as rawXeno } from '../src/xeno-trials-painted-xeno-v247.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V247 as rawSynth } from '../src/xeno-trials-painted-synth-v247.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V247 as rawHuman } from '../src/xeno-trials-painted-humanoid-v247.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V247 as rawRetry } from '../src/xeno-trials-painted-retries-v247.js';
import { XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V247 as normal,
  XENO_TRIALS_RETRIED_PAINTED_FRAMES_V247 as retried, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V247 as added,
  XENO_TRIALS_PAINTED_FRAMES_V247 as all, normalizeXenoTrialsPaintedFrameV247 as normalize,
  getXenoTrialsPaintedAssetsV247 as assets, getXenoTrialsPaintedEntriesV247 as entries,
  getXenoTrialsPaintedPresentationV247 as plate, getXenoTrialsPaintedNativePoseV247 as pose,
  drawXenoTrialsPaintedFrameV247 as draw, getXenoTrialsPaintedFighterEnvelopeV247 as envelope
} from '../src/xeno-trials-painted-atlas-v247.js';
import { XENO_TRIALS_PAINTED_FRAMES_V246 as previous,
  getXenoTrialsPaintedNativePoseV246 as previousPose,
  getXenoTrialsPaintedPresentationV246 as previousPlate,
  getXenoTrialsPaintedEntriesV246 as previousEntries } from '../src/xeno-trials-painted-atlas-v246.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsGeometryV105 } from '../src/xeno-trials-geometry-v105.js';
import { getEnemyDisplayDimensionsV110 } from '../src/enemy-display-scale-v110.js';
import { getXenoTrialsPresentationPlateLayoutV230, drawXenoTrialsPresentationPlateV230 } from '../src/xeno-trials-presentation-v230.js';
import { getXenoTrialsSelectionVisualV230, admitXenoTrialsSelectionPlateV230,
  drawXenoTrialsSelectionVisualV230 } from '../src/xeno-trials-selection-motion-v230.js';

const normalIds = ['runner','ravager','mire-v210-scorched','mire-v209-blight','drive-v123-acm-crusher',
  'synth-trooper','synth-guard','synth-enforcer','import-game-dd-guardian','import-game-dd-wy-commando'];
const retryIds = ['mire-v209-deacon','gorilla'];
const ids = [...normalIds,...retryIds];
const triplets = [['mire-v210-scorched','light'],['drive-v123-acm-crusher','heavy'],['import-game-dd-guardian','anti-air']];
const partials = [['runner','anti-air',['windup','recovery']],['ravager','low',['windup','recovery']],
  ['mire-v209-blight','anti-air',['windup','recovery']],['synth-trooper','low',['recovery']],
  ['synth-trooper','anti-air',['windup','recovery']],['synth-guard','low',['recovery']],
  ['synth-guard','anti-air',['windup','recovery']],['synth-enforcer','anti-air',['windup','recovery']],
  ['import-game-dd-guardian','low',['recovery']],['import-game-dd-wy-commando','low',['windup','recovery']],
  ['gorilla','anti-air',['contact']]];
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
  { get: (target, key) => target[key] ?? ((...args) => commands.push([key, ...args])) }); }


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
// These are explicit rendering projections, not played hits or earned ownership.
// Native input, results and state transitions require the separate runtime and browser checks.
test('40 normal and 5 retried drawings form45 additional cells, retaining334 exact previous objects and96 total PNGs', () => {
  assert.equal(normal.length, 40); assert.equal(retried.length, 5); assert.equal(added.length, 45);
  assert.equal(all.length, 379); assert.equal(assets().length, 96);
  assert.deepEqual([...new Set(normal.map(row => row.fighterId))].sort(), [...normalIds].sort());
  assert.deepEqual([...new Set(retried.map(row => row.fighterId))].sort(), [...retryIds].sort());
  assert.equal(new Set(added.map(frame => frame.path)).size, 12);
  assert.equal(new Set(all.map(frame => `${frame.path}:${frame.sourceRect}`)).size, 379);
  assert.equal(added.filter(frame => frame.kind === 'pose').length, 27);
  assert.equal(added.filter(frame => ['select', 'intro', 'victory'].includes(frame.kind)).length, 3);
  assert.deepEqual([...new Set(added.filter(frame=>['select','intro','victory'].includes(frame.kind)).map(frame=>frame.fighterId))],['mire-v209-deacon']);
  assert.equal(new Set(added.map(frame=>frame.fighterId)).size,12);
  for (const [kind, count] of [['guard', 3], ['low', 8], ['evade', 4]]) assert.equal(added.filter(frame => frame.kind === kind).length, count);
  assert.deepEqual(all.filter(frame => frame.visualRevision !== 247), previous);
  for (const frame of added) {
    assert.equal(createHash('sha256').update(bytes(frame.path)).digest('hex'), frame.sha256);
    assert.equal(createHash('sha256').update(bytes(frame.referenceSource.path)).digest('hex'), frame.referenceSource.sha256);
    assert.deepEqual(dimensions(bytes(frame.path)), [frame.sourceWidth, frame.sourceHeight]);
    const ref = frame.referenceSource;
    assert.deepEqual(dimensions(bytes(ref.path)), [ref.textureWidth ?? ref.width, ref.textureHeight ?? ref.height]);
    assert.equal(frame.canonExact, false);
  }
  for (const id of ['warrior','crusher-acm','mire-v209-praetorian']) assert.ok(!added.some(frame => frame.fighterId === id));
  assert.deepEqual(normal,[...rawXeno,...rawSynth,...rawHuman].map(normalize));
  assert.deepEqual(retried,rawRetry.map(normalize));
  assert.equal(new Set(added.map(key)).size,45);
  assert.ok([...rawXeno,...rawSynth,...rawHuman,...rawRetry].every(frame=>normalize(frame)));
  for(let i=0;i<previous.length;i++)assert.equal(all[45+i],previous[i]);
});

for (const id of ids) test(`${id}: independent crops, real dimensions, anatomical support and mirrors fit the admitted envelope`, () => {
  const own = added.filter(frame => frame.fighterId === id), art = getXenoTrialsArtV96(id);
  const height = getXenoTrialsRenderMetricsV110(id).visibleHeight, before = JSON.stringify(own);
  assert.equal(own.length, id === 'gorilla' ? 1 : 4);
  assert.equal(new Set(own.map(frame => frame.statureHeight)).size, 1);
  assert.equal(entries(actor(id), art).filter(frame => frame.visualRevision === 247).length, own.length);
  for (const frame of own) for (const facing of [-1, 1]) {
    const ctx = context(), receipt = draw(ctx, image(frame.path), frame, { x: 500, ground: 450, visibleHeight: height, facing });
    assert.deepEqual(receipt.poseV240.support, [500, 450]);
    assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect);
    assert.ok(receipt.poseV240.bounds.bottom >= 449 && receipt.poseV240.bounds.bottom <= 455);
    assert.ok(frame.supports.some(point => Math.abs(point[1] - frame.rootY) <= 3));
    assert.ok(frame.supports.every(([, y]) => y <= frame.rootY + 3));
    if (!['select', 'intro', 'victory'].includes(frame.kind)) {
      const safe = envelope({ ...actor(id), facing }, art, height);
      assert.ok(safe.left <= receipt.poseV240.bounds.left - 500 + 1e-8);
      assert.ok(safe.right >= receipt.poseV240.bounds.right - 500 - 1e-8);
      assert.ok(safe.top >= 450 - receipt.poseV240.bounds.top - 1e-8);
    }
  }
  assert.equal(JSON.stringify(own), before);
});

test('wrong neutral editions, profile IDs, hashes, facings and variants cannot borrow any new pose', () => {
  for (const id of ids) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const bad of [{ ...art, profileId: 'other' }, { ...art, path: '/assets/other.png' }, { ...art, sha256: '0'.repeat(64) },
      { ...art, sourceWidth: art.sourceWidth + 1 }, { ...art, sourceHeight: art.sourceHeight + 1 },
      { ...art, sourceFacing: -art.sourceFacing }, { ...art, sourceRectV209: [1, 0, art.sourceWidth - 1, art.sourceHeight] }])
      assert.equal(entries(fighter, bad).filter(frame => frame.visualRevision === 247).length, 0);
    assert.equal(entries({ ...fighter, variant: 'purple' }, art).filter(frame => frame.visualRevision === 247).length, 0);
  }
});

test('bad crops, roots, sources and unsupported role/action pairs are rejected without changing historical policy', () => {
  const frame = added[0];
  for (const patch of [{ sourceRect: [-1, 0, 10, 10] }, { sourceRect: [0, 0, 99999, 10] }, { alphaBounds: [0, 0, 99999, 10] },
    { rootY: 0 }, { statureHeight: 0 }, { sourceFacing: 0 }, { sha256: 'missing' }, { referenceSource: null },
    { profileId: 'other' }, { visualRevision: 245 }, { kind: 'select', action: 'low' },
    { kind: 'pose', action: 'invented', phase: 'contact' }, { groundExtensionPx: 99 }]) assert.equal(normalize({ ...frame, ...patch }), null);
  assert.equal(draw(context(), { ...image(frame.path), naturalHeight: 1 }, frame, { x: 500, ground: 450, visibleHeight: 200 }), null);
});

test('3 full triplets and11 partial attack groups project only their authored new phases', () => {
  for (const [id, action, phases] of [...triplets.map(([id, action]) => [id, action, ['windup', 'contact', 'recovery']]), ...partials]) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const [age, phase] of [[0, 'windup'], [.1, 'contact'], [.2, 'recovery']]) {
      fighter.attack = { kind: action, age }; const before = JSON.stringify(fighter), frame = pose(fighter, art, { spec });
      if (phases.includes(phase)) { assert.equal(frame?.visualRevision, 247); assert.equal(frame.phase, phase); }
      else assert.equal(frame, previousPose(fighter, art, { spec }));
      assert.equal(JSON.stringify(fighter), before);
    }
    fighter.attack.age = .4; assert.equal(pose(fighter, art, { spec }), null);
    fighter.attack.age = .1;
    for (const options of [{ phase: 'match-over' }, { reducedMotion: true }]) assert.equal(pose(fighter, art, { spec, ...options }), null);
    fighter.y = 1; assert.equal(pose(fighter, art, { spec }), null);
  }
});

test('held guard, held crouch and native evade remain distinct and cannot show while stunned or defeated', () => {
  for (const frame of added.filter(frame => ['guard', 'low', 'evade'].includes(frame.kind))) {
    const fighter = actor(frame.fighterId), art = getXenoTrialsArtV96(frame.fighterId);
    fighter.guard = frame.kind === 'guard';
    if (frame.kind === 'low') fighter.movesetV207.low = true;
    if (frame.kind === 'evade') fighter.movesetV207.evade = { age: .05 };
    const before = JSON.stringify(fighter); assert.equal(pose(fighter, art), frame); assert.equal(JSON.stringify(fighter), before);
    fighter.stun = .1; assert.equal(pose(fighter, art), null);
    fighter.stun = 0; fighter.hp = 0; assert.equal(pose(fighter, art), null);
  }
});

test('all three new presentation plates preserve the historical selection owners consume one exact measured crop', () => {
  let count = 0, selections = 0;
  for (const frame of added.filter(frame => ['select', 'intro', 'victory'].includes(frame.kind))) {
    const fighter = actor(frame.fighterId), metrics = getXenoTrialsRenderMetricsV110(frame.fighterId), ctx = context();
    assert.equal(plate(frame.kind, frame.fighterId), frame);
    const layout = getXenoTrialsPresentationPlateLayoutV230(frame, fighter, metrics, frame.kind);
    assert.ok(layout); assert.equal(drawXenoTrialsPresentationPlateV230(ctx, image(frame.path), layout, 400, 450), true);
    assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect); count++;
    if (frame.kind === 'select') {
      const visual = admitXenoTrialsSelectionPlateV230(getXenoTrialsSelectionVisualV230(frame.fighterId, null), frame), selectedContext = context();
      assert.ok(visual?.atlasCrop);
      assert.equal(drawXenoTrialsSelectionVisualV230(selectedContext, visual, image(frame.path), { width: 300, height: 240 },
        { opacity: 1, slide: 0, gesture: 0 }).mode, 'drawn-plate');
      assert.deepEqual(selectedContext.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect); selections++;
    }
  }
  assert.equal(count, 3); assert.equal(selections, 1);
  for (const id of ids.filter(id => id !== 'mire-v209-deacon')) assert.equal(plate('select', id), previousPlate('select', id));
});

test('the334 historical cells and their earlier native action projections keep their exact objects', () => {
  for (const frame of previous) assert.ok(all.includes(frame));
  for (const [id, action] of [['runner','low'],['synth-guard','light'],['warrior','light'],['chrysalis','low']]) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const age of [0, .1, .2]) { fighter.attack = { kind: action, age }; assert.equal(pose(fighter, art, { spec }), previousPose(fighter, art, { spec })); }
  }
});

const inheritedPins = [
  [
    "runner",
    "anti-air",
    0.1,
    "v241-runner-anti-air-contact",
    "/assets/openai/xeno-trials-v241/xeno/runner-low-anti-air-atlas-v241.png",
    "bba3c1eb4dce8e429845518b596e30ee7352e5c4e20176f9c22eb0c9c16b9c50",
    [
      744,
      512,
      792,
      512
    ]
  ],
  [
    "ravager",
    "low",
    0.1,
    "v241-ravager-low-contact",
    "/assets/openai/xeno-trials-v241/xeno/ravager-presentations-low-atlas-v241.png",
    "b5432e9869e7b4bae418cda460a5f4edbf4cf7747e87d008019a2b6849cf9818",
    [
      720,
      512,
      816,
      512
    ]
  ],
  [
    "mire-v209-blight",
    "anti-air",
    0.1,
    "blight-anti-air-contact-v242",
    "/assets/openai/xeno-trials-v242/research/blight-light-atlas-v242.png",
    "4a085ad7682c6de0697e297fb1f5031a0756ea6a26b0a5ad3f820a153792b8c8",
    [
      600,
      600,
      654,
      654
    ]
  ],
  [
    "synth-trooper",
    "low",
    0,
    "v241-synth-trooper-low-windup",
    "/assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png",
    "74d54d29cf506fcca2ec751049d9d692be141f29745d522df4519deef86cbb2d",
    [
      768,
      512,
      768,
      512
    ]
  ],
  [
    "synth-trooper",
    "low",
    0.1,
    "v240-synth-trooper-low-hit",
    "/assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png",
    "2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058",
    [
      0,
      0,
      768,
      540
    ]
  ],
  [
    "synth-trooper",
    "anti-air",
    0.1,
    "v240-synth-trooper-anti-air",
    "/assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png",
    "2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058",
    [
      768,
      0,
      768,
      540
    ]
  ],
  [
    "synth-guard",
    "low",
    0,
    "v241-synth-guard-low-windup",
    "/assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png",
    "1096b3ca5ead748ce5361212938da5e0620301c5da2b51a7a2c9cd809c47179b",
    [
      768,
      512,
      768,
      512
    ]
  ],
  [
    "synth-guard",
    "low",
    0.1,
    "v240-synth-guard-low-hit",
    "/assets/openai/xeno-trials-v240/synth/synth-guard-actions.png",
    "d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e",
    [
      0,
      0,
      768,
      540
    ]
  ],
  [
    "synth-guard",
    "anti-air",
    0.1,
    "v240-synth-guard-anti-air",
    "/assets/openai/xeno-trials-v240/synth/synth-guard-actions.png",
    "d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e",
    [
      768,
      0,
      768,
      540
    ]
  ],
  [
    "synth-enforcer",
    "anti-air",
    0.1,
    "v246-synth-enforcer-anti-air-contact",
    "/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png",
    "8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c",
    [
      783,
      482,
      753,
      542
    ]
  ],
  [
    "import-game-dd-guardian",
    "low",
    0,
    "v246-guardian-low-windup",
    "/assets/openai/xeno-trials-v246/humanoid/guardian-heavy-low-windup-atlas-v246.png",
    "5cbdc0d31900a7ca63573505dc8380b8c1a9ddbf2507cd9b6b6f016d44693329",
    [
      650,
      595,
      650,
      615
    ]
  ],
  [
    "import-game-dd-guardian",
    "low",
    0.1,
    "v245-guardian-low-contact",
    "/assets/openai/xeno-trials-v245/humanoid/guardian-light-low-contact-atlas-v245.png",
    "0d89f3885846014fa2bf9d6f67d21e922faeff081148d9c4d77401ad23d9770d",
    [
      580,
      605,
      720,
      605
    ]
  ],
  [
    "import-game-dd-wy-commando",
    "low",
    0.1,
    "v246-wy-commando-low-contact",
    "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    [
      560,
      640,
      701,
      607
    ]
  ]
];
test('13 earlier attack seams preserve exact baseline objects, paths, SHA and crops including revision-onlyV240 contacts',()=>{
  assert.equal(inheritedPins.length,13);
  for(const[id,action,age,frameId,path,sha,rect]of inheritedPins){
    const fighter=actor(id),art=getXenoTrialsArtV96(id);fighter.attack={kind:action,age};
    const before=previousPose(fighter,art,{spec}),after=pose(fighter,art,{spec});
    assert.equal(after,before);assert.equal(after.id,frameId);assert.equal(after.path,path);assert.equal(after.sha256,sha);
    assert.deepEqual(after.sourceRect,rect);assert.equal(digest(bytes(path)),sha);assert.ok(previous.includes(after));
    if(path.includes('/xeno-trials-v240/')){assert.equal(after.revision,240);assert.equal(after.visualRevision,undefined);}
  }
  for(const age of[0,.2]){const fighter=actor('gorilla');fighter.attack={kind:'anti-air',age};assert.equal(pose(fighter,getXenoTrialsArtV96('gorilla'),{spec}),previousPose(fighter,getXenoTrialsArtV96('gorilla'),{spec}));}
});

test('all45 cells decode from untouched PNGs with exact alpha bounds, unique complete crops and solid anatomical supports',()=>{
  const signatures=new Set(),xenoIds=new Set(rawXeno.map(f=>f.id));
  for(const frame of added){
    const im=rgba(frame.path),[sx,sy,w,h]=frame.sourceRect,crop=Buffer.alloc(w*h*4);
    assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
    let l=w,t=h,r=0,b=0,edge=0;
    // Xeno authoring records meaningful alpha>16; the other families preserve
    // their established inclusive alpha>=16 measurements. Neither is widened.
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.pixels.copy(crop,(y*w+x)*4,at,at+4);
      if(xenoIds.has(frame.id)?a>16:a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}
      if(!x||!y||x===w-1||y===h-1)edge=Math.max(edge,a);
    }
    assert.deepEqual([l,t,r,b],frame.alphaBounds);assert.ok(l>0&&t>0&&r<w&&b<h,frame.id+' uncut meaningful silhouette');
    assert.equal(edge,frame.cutEdgeAlphaMax);assert.ok(edge<16,'No meaningful alpha is cut at a cell edge');
    const hash=digest(crop);signatures.add(hash);if(frame.pixelSha256)assert.equal(hash,frame.pixelSha256);
    assert.ok(frame.supports.length>0&&frame.supports.every(([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<r&&y>=t&&y<b&&im.alpha(sx+x,sy+y)>=128),frame.id+' real solid feet');
    assert.ok(frame.supports.some(([,y])=>frame.rootY>=y&&frame.rootY-y<=2),frame.id+' root follows a real floor toe');
    assert.ok(frame.rootY>=b-3&&frame.rootY<=b);
    for(const other of added.filter(f=>f.path===frame.path&&f!==frame)){
      const[ox,oy,ow,oh]=other.sourceRect;assert.ok(sx+w<=ox||ox+ow<=sx||sy+h<=oy||oy+oh<=sy,'Distinct cell rectangles cannot overlap');
    }
  }
  assert.equal(signatures.size,45);
});

test('current neutral editions and Scorched logical/physical dimensions remain separate and exact',()=>{
  for(const id of ids){
    const art=getXenoTrialsArtV96(id),fighter=getXenoTrialsFighterV96(id),own=added.filter(f=>f.fighterId===id);
    for(const frame of own){const ref=frame.referenceSource;
      assert.equal(frame.profileId,fighter.profileId);assert.equal(ref.path,art.path);
      assert.deepEqual([ref.width,ref.height],[art.sourceWidth,art.sourceHeight]);
      assert.deepEqual(ref.rect,art.sourceRectV209??[0,0,art.sourceWidth,art.sourceHeight]);assert.equal(ref.facing,art.sourceFacing);
      if(art.sha256)assert.equal(ref.sha256,art.sha256);
      assert.ok(!previousEntries(actor(id),art).some(prior=>key(prior)===key(frame)),frame.id+' genuinely missing key');
    }
  }
  const frames=added.filter(f=>f.fighterId==='mire-v210-scorched');assert.equal(frames.length,4);
  for(const frame of frames){assert.deepEqual([frame.referenceSource.width,frame.referenceSource.height],[631,600]);
    assert.deepEqual(frame.referenceSource.rect,[0,0,631,600]);assert.deepEqual(dimensions(bytes(frame.referenceSource.path)),[1262,1246]);
    assert.equal(frame.referenceSource.sha256,'cbe56984ea1f42b12c7093676627b46a7314ec769e9ee37100515b126a887cab');}
});
