import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {XENO_TRIALS_FIGHTERS_V96,getXenoTrialsArtV96} from '../src/xeno-trials-data-v96.js';
import {normalizeXenoTrialsPaintedFrameContractV241} from '../src/xeno-trials-painted-atlas-v241.js';
import {XENO_TRIALS_PAINTED_FRAMES_V247 as previous} from '../src/xeno-trials-painted-atlas-v247.js';
import {XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V248 as entries} from '../src/xeno-trials-painted-humanoid-v248.js';
import {getXenoTrialsSpriteAtlasV188} from '../src/xeno-trials-sprite-atlas-v188.js';
import {getXenoTrialsSpriteAtlasV189} from '../src/xeno-trials-sprite-atlas-v189.js';
import {getXenoTrialsRuntimeSpriteAtlas} from '../src/xeno-trials-sprite-atlas-v191.js';
import {getEnemyImportAttackV109} from '../src/enemy-import-attacks-v109.js';
import {getXenoTrialsGroundedPaintedActionsV223} from '../src/xeno-trials-poses-v209.js';
import {getXenoTrialsRuntimeActionAtlases} from '../src/xeno-trials-action-atlas-v199.js';
const assets=[...new Set(entries.map(e=>e.path))];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const key=e=>JSON.stringify([e.fighterId,e.profileId,e.variant??null,e.kind,e.action??null,e.phase??null]);
const commando='import-game-dd-wy-commando',cultist='dd-darwin-era-cultist';
const sourceSpecs=new Map([
 [commando,{profile:'pose-v106-import-game-dd-wy-commando',sha:'1bcafd4c6b5e06611d0184c317f76422749d43e4b97a14f39316eef3eca3c012',facing:-1,stature:600,status:'source-qualified-project-adaptation',edition:'Aliens: Dark Descent (2023)',keys:['heavy.windup','heavy.contact','heavy.recovery','anti-air.contact'],rects:[[0,0,545,595],[545,0,709,595],[0,595,545,659],[545,595,709,659]]}],
 [cultist,{profile:'pose-v118-dd-darwin-era-cultist',sha:'63ad74726db54f2943fed909f0027cb5d489a5f4ca58484b41871140219fa182',facing:1,stature:575,status:'production-concept-not-final-game-model',edition:'Aliens: Dark Descent — concept de production',keys:['light.windup','light.contact','light.recovery','low.contact'],rects:[[0,0,620,615],[620,0,634,615],[0,615,620,639],[620,615,634,639]]}]
]);
function decodePng(bytes) {
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  let width, height; const parts = [];
  for (let at = 8; at < bytes.length;) {
    const count = bytes.readUInt32BE(at), type = bytes.toString('ascii', at + 4, at + 8);
    const body = bytes.subarray(at + 8, at + 8 + count);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      assert.equal(body[8], 8); assert.equal(body[9], 6); assert.equal(body[12], 0);
    }
    if (type === 'IDAT') parts.push(body);
    at += count + 12;
  }
  const stride = width * 4, raw = inflateSync(Buffer.concat(parts));
  const rgba = Buffer.alloc(width * height * 4);
  assert.equal(raw.length, height * (stride + 1));
  const paeth = (a, b, c) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]; assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x, a = x >= 4 ? rgba[at - 4] : 0;
      const b = y ? rgba[at - stride] : 0, c = x >= 4 && y ? rgba[at - stride - 4] : 0;
      const predictor = filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b
        : filter === 3 ? Math.floor((a + b) / 2) : paeth(a, b, c);
      rgba[at] = (raw[y * (stride + 1) + 1 + x] + predictor) & 255;
    }
  }
  return { width, height, rgba, alpha: (x, y) => rgba[(y * width + x) * 4 + 3] };
}
const decoded = new Map(await Promise.all(assets.map(async path => {
  const bytes = await readFile(new URL(`..${path}`, import.meta.url));
  return [path, { bytes, ...decodePng(bytes) }];
})));

test('two original full RGBA PNGs contain eight distinct complete measured cells',()=>{
 assert.equal(entries.length,8);assert.equal(assets.length,2);assert.equal(new Set(entries.map(e=>e.id)).size,8);const signatures=new Set();
 for(const e of entries){
  const im=decoded.get(e.path),[sx,sy,w,h]=e.sourceRect;assert.equal(hash(im.bytes),e.sha256);assert.deepEqual([im.width,im.height],[e.sourceWidth,e.sourceHeight]);
  assert.ok(im.width>1000&&im.height>1000&&im.bytes.length>300000);assert.ok([sx,sy,w,h].every(Number.isInteger)&&sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=im.width&&sy+h<=im.height);
  const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,opaqueBorder=0,zero=0,mass=0,low=0,peak=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=im.alpha(sx+x,sy+y),at=((sy+y)*im.width+sx+x)*4;im.rgba.copy(crop,(y*w+x)*4,at,at+4);
   if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
   if(x===0||y===0||x===w-1||y===h-1){edge=Math.max(edge,a);if(a>=128)opaqueBorder++}if(!a)zero++;mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);
  }
  assert.deepEqual([l,t,r+1,b+1],e.alphaBounds);assert.equal(hash(crop),e.pixelSha256);signatures.add(e.pixelSha256);
  assert.ok(zero/(w*h)>.65&&mass>1e6&&peak>=240);assert.ok(low/mass<.002);assert.ok(Math.abs(low/mass-e.lowAlphaMassFraction)<1e-12);
  assert.equal(edge,e.cutEdgeAlphaMax);assert.equal(opaqueBorder,0);
  assert.ok(edge<=2,e.id);assert.ok(l>=4&&t>=4&&r<w-4&&b<h-4,e.id);
  assert.equal(e.supports.length,2);assert.notDeepEqual(e.supports[0],e.supports[1]);assert.equal(e.rootY,Math.max(...e.supports.map(p=>p[1])));
  assert.ok(e.rootX>=l&&e.rootX<=r&&e.rootY<=b&&b-e.rootY<=2);
  for(const[x,y]of e.supports){assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=e.rootY-35&&y<=e.rootY);assert.ok(im.alpha(sx+x,sy+y)>=128,e.id)}
 }
 assert.equal(signatures.size,8);
});
test('each family keeps its exact phase plan, one scale and nonoverlapping true crops',()=>{
 assert.deepEqual([...new Set(entries.map(e=>e.fighterId))],[commando,cultist]);
 for(const[id,s]of sourceSpecs){
  const group=entries.filter(e=>e.fighterId===id);assert.equal(group.length,4);assert.deepEqual(group.map(e=>e.action?e.action+'.'+e.phase:e.kind),s.keys);
  assert.equal(new Set(group.map(e=>e.path)).size,1);assert.deepEqual([...new Set(group.map(e=>e.statureHeight))],[s.stature]);assert.deepEqual(group.map(e=>e.sourceRect),s.rects);
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y)}
 }
 // Raised rifle extends above standing stature; low contact retains bent joints.
 assert.ok(entries[3].alphaBounds[3]-entries[3].alphaBounds[1]>entries[3].statureHeight);
 assert.ok(entries[7].alphaBounds[3]-entries[7].alphaBounds[1]<entries[6].alphaBounds[3]-entries[6].alphaBounds[1]);
 assert.ok(entries[2].alphaBounds[3]-entries[2].alphaBounds[1]<600);
 assert.ok(entries[6].alphaBounds[3]-entries[6].alphaBounds[1]<575);
});
test('each frame independently pins neutral profile/hash/full crop/facing and observed atlas facing',async()=>{
 for(const[id,s]of sourceSpecs){const art=getXenoTrialsArtV96(id,null),bytes=await readFile(new URL('..'+art.path,import.meta.url)),im=decodePng(bytes);assert.deepEqual([im.width,im.height],[1024,1536]);
  for(const e of entries.filter(e=>e.fighterId===id)){const ref=e.referenceSource;assert.equal(e.profileId,s.profile);assert.equal(e.profileId,art.profileId);assert.equal(e.variant,null);
   assert.equal(ref.path,art.path);assert.equal(ref.sha256,s.sha);assert.equal(hash(bytes),ref.sha256);assert.equal(ref.sha256,art.sha256);
   assert.deepEqual([ref.width,ref.height],[1024,1536]);assert.deepEqual(ref.rect,[0,0,1024,1536]);assert.equal(ref.facing,art.sourceFacing);assert.equal(ref.facing,s.facing);
   assert.equal(e.sourceFacing,s.facing);assert.equal(e.sourceKind,'franchise-project-pose-adaptation');assert.equal(e.sourceStatus,s.status);assert.equal(e.edition,s.edition);assert.ok(e.editionQualification.length>20);assert.ok(e.referenceUrls.length>0);assert.ok(e.path.startsWith('/assets/openai/xeno-trials-v248/humanoid/'));
  }
 }
});
test('eight keys are genuinely additional to the post-V247 registry',()=>{
 const old=new Set(previous.map(key));assert.equal(new Set(entries.map(key)).size,8);for(const e of entries)assert.ok(!old.has(key(e)),e.id);
 assert.equal(previous.length,379);assert.equal(previous.filter(e=>e.fighterId===commando).length,12);assert.equal(previous.filter(e=>e.fighterId===cultist).length,4);
});
test('deeply frozen V248 raw data obeys the unchanged strict V241 measured-cell contract',()=>{
 const policy={revision:248,prefix:'/assets/openai/xeno-trials-v248/',actions:['light','heavy','low','anti-air'],passiveKinds:[]};assert.ok(Object.isFrozen(entries));
 for(const e of entries){assert.equal(e.kind,'pose');assert.equal(e.visualRevision,248);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);
  for(const v of[e,e.sourceRect,e.alphaBounds,e.referenceSource,e.referenceSource.rect,e.supports,...e.supports,e.referenceUrls])assert.ok(Object.isFrozen(v));
  assert.ok(normalizeXenoTrialsPaintedFrameContractV241(e,policy),e.id);
 }
 for(const patch of[{visualRevision:244},{variant:'other'},{sourceWidth:1},{profileId:'different'},{canonExact:true},{action:'unsupported'},{sourceRect:[0,0,1,1]},{rootY:-1}])assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...entries[0],...patch},policy),null);
});

test('neither identity already owns a legacy or shared attack bitmap',()=>{
 for(const id of sourceSpecs.keys()){
  const fighter={...XENO_TRIALS_FIGHTERS_V96.find(f=>f.id===id),variant:null,x:500,y:0,facing:1,stun:0},art=getXenoTrialsArtV96(id,null);
  assert.equal(getXenoTrialsSpriteAtlasV188(fighter,art),null);assert.equal(getXenoTrialsSpriteAtlasV189(fighter,art),null);assert.equal(getXenoTrialsRuntimeSpriteAtlas(fighter,art),null);
  assert.equal(getEnemyImportAttackV109(art),null);assert.deepEqual(getXenoTrialsGroundedPaintedActionsV223(fighter,art),[]);assert.deepEqual(getXenoTrialsRuntimeActionAtlases(fighter,art),[]);
 }
});

const historicalDrawings = [
  {
    "id": "v247-wy-commando-low-windup",
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "sourceRect": [
      0,
      0,
      627,
      690
    ],
    "alphaBounds": [
      116,
      124,
      532,
      628
    ],
    "rootX": 314.5,
    "rootY": 626,
    "supports": [
      [
        154,
        619
      ],
      [
        475,
        626
      ]
    ],
    "statureHeight": 587,
    "sourceFacing": -1
  },
  {
    "id": "v247-wy-commando-low-recovery",
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "sourceRect": [
      627,
      0,
      627,
      690
    ],
    "alphaBounds": [
      79,
      64,
      531,
      628
    ],
    "rootX": 291,
    "rootY": 627,
    "supports": [
      [
        117,
        619
      ],
      [
        465,
        627
      ]
    ],
    "statureHeight": 587,
    "sourceFacing": -1
  },
  {
    "id": "v247-wy-commando-low",
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "sourceRect": [
      0,
      690,
      627,
      564
    ],
    "alphaBounds": [
      137,
      71,
      493,
      532
    ],
    "rootX": 315.5,
    "rootY": 530,
    "supports": [
      [
        233,
        521
      ],
      [
        398,
        530
      ]
    ],
    "statureHeight": 587,
    "sourceFacing": -1
  },
  {
    "id": "v247-wy-commando-evade",
    "kind": "evade",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "sourceRect": [
      627,
      690,
      627,
      564
    ],
    "alphaBounds": [
      15,
      65,
      522,
      521
    ],
    "rootX": 257.5,
    "rootY": 520,
    "supports": [
      [
        49,
        520
      ],
      [
        466,
        520
      ]
    ],
    "statureHeight": 587,
    "sourceFacing": -1
  },
  {
    "id": "v246-wy-commando-light-windup",
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "sourceRect": [
      0,
      0,
      560,
      640
    ],
    "alphaBounds": [
      202,
      30,
      494,
      617
    ],
    "rootX": 322,
    "rootY": 615,
    "supports": [
      [
        234,
        614
      ],
      [
        410,
        615
      ]
    ],
    "statureHeight": 587,
    "sourceFacing": -1
  },
  {
    "id": "v246-wy-commando-light-contact",
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "sourceRect": [
      560,
      0,
      701,
      640
    ],
    "alphaBounds": [
      66,
      43,
      581,
      619
    ],
    "rootX": 365,
    "rootY": 618,
    "supports": [
      [
        223,
        618
      ],
      [
        507,
        610
      ]
    ],
    "statureHeight": 587,
    "sourceFacing": -1
  },
  {
    "id": "v246-wy-commando-light-recovery",
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "sourceRect": [
      0,
      640,
      560,
      607
    ],
    "alphaBounds": [
      215,
      9,
      516,
      581
    ],
    "rootX": 348,
    "rootY": 579,
    "supports": [
      [
        246,
        567
      ],
      [
        450,
        579
      ]
    ],
    "statureHeight": 587,
    "sourceFacing": -1
  },
  {
    "id": "v246-wy-commando-low-contact",
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "sourceRect": [
      560,
      640,
      701,
      607
    ],
    "alphaBounds": [
      69,
      101,
      566,
      580
    ],
    "rootX": 380.5,
    "rootY": 578,
    "supports": [
      [
        262,
        566
      ],
      [
        499,
        578
      ]
    ],
    "statureHeight": 587,
    "sourceFacing": -1
  },
  {
    "id": "v242-wy-commando-presentations-guard-select",
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "sourceRect": [
      0,
      0,
      623,
      600
    ],
    "alphaBounds": [
      170,
      7,
      419,
      584
    ],
    "rootX": 294.5,
    "rootY": 583,
    "supports": [
      [
        235,
        575
      ],
      [
        354,
        583
      ]
    ],
    "statureHeight": 577,
    "sourceFacing": -1
  },
  {
    "id": "v242-wy-commando-presentations-guard-intro",
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "sourceRect": [
      623,
      0,
      624,
      630
    ],
    "alphaBounds": [
      92,
      24,
      497,
      586
    ],
    "rootX": 274.5,
    "rootY": 585,
    "supports": [
      [
        126,
        585
      ],
      [
        423,
        571
      ]
    ],
    "statureHeight": 577,
    "sourceFacing": -1
  },
  {
    "id": "v242-wy-commando-presentations-guard-victory",
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "sourceRect": [
      0,
      600,
      623,
      661
    ],
    "alphaBounds": [
      169,
      20,
      448,
      640
    ],
    "rootX": 312,
    "rootY": 639,
    "supports": [
      [
        240,
        626
      ],
      [
        384,
        639
      ]
    ],
    "statureHeight": 577,
    "sourceFacing": -1
  },
  {
    "id": "v242-wy-commando-presentations-guard-guard",
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "sourceRect": [
      623,
      630,
      624,
      631
    ],
    "alphaBounds": [
      83,
      44,
      508,
      612
    ],
    "rootX": 310,
    "rootY": 611,
    "supports": [
      [
        178,
        590
      ],
      [
        442,
        610
      ]
    ],
    "statureHeight": 577,
    "sourceFacing": -1
  },
  {
    "id": "v242-darwin-cultist-presentations-guard-select",
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "sourceRect": [
      0,
      0,
      618,
      635
    ],
    "alphaBounds": [
      208,
      45,
      411,
      603
    ],
    "rootX": 306,
    "rootY": 602,
    "supports": [
      [
        249,
        601
      ],
      [
        363,
        592
      ]
    ],
    "statureHeight": 558,
    "sourceFacing": 1
  },
  {
    "id": "v242-darwin-cultist-presentations-guard-intro",
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "sourceRect": [
      618,
      0,
      619,
      635
    ],
    "alphaBounds": [
      121,
      80,
      457,
      599
    ],
    "rootX": 268.5,
    "rootY": 598,
    "supports": [
      [
        161,
        597
      ],
      [
        376,
        590
      ]
    ],
    "statureHeight": 558,
    "sourceFacing": 1
  },
  {
    "id": "v242-darwin-cultist-presentations-guard-victory",
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "sourceRect": [
      0,
      635,
      618,
      636
    ],
    "alphaBounds": [
      192,
      27,
      406,
      593
    ],
    "rootX": 317.5,
    "rootY": 592,
    "supports": [
      [
        258,
        591
      ],
      [
        377,
        583
      ]
    ],
    "statureHeight": 558,
    "sourceFacing": 1
  },
  {
    "id": "v242-darwin-cultist-presentations-guard-guard",
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "sourceRect": [
      618,
      635,
      619,
      636
    ],
    "alphaBounds": [
      125,
      108,
      486,
      581
    ],
    "rootX": 275.5,
    "rootY": 580,
    "supports": [
      [
        157,
        580
      ],
      [
        394,
        565
      ]
    ],
    "statureHeight": 558,
    "sourceFacing": 1
  }
];
test('sixteen exact older family drawings remain historical and are not recounted',async()=>{
 assert.equal(historicalDrawings.length,16);assert.equal(entries.length,8);
 for(const expected of historicalDrawings){
  const old=previous.find(row=>row.id===expected.id);assert.ok(old,expected.id);
  for(const[field,value]of Object.entries(expected))assert.deepEqual(old[field],value,expected.id+': '+field);
  assert.ok(!entries.some(row=>row.id===expected.id||row.path===expected.path));
  assert.equal(hash(await readFile(new URL('..'+old.path,import.meta.url))),expected.sha256);
 }
 assert.deepEqual(entries.filter(e=>e.fighterId===commando&&e.action==='heavy').map(e=>e.phase),['windup','contact','recovery']);
 assert.deepEqual(entries.filter(e=>e.fighterId===cultist&&e.action==='light').map(e=>e.phase),['windup','contact','recovery']);
 assert.deepEqual(entries.filter(e=>e.fighterId===cultist&&e.action==='low').map(e=>e.phase),['contact']);
});
