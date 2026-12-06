import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V250 as entries } from '../src/xeno-trials-painted-synth-v250.js';
const assets = [...new Set(entries.map(entry => entry.path))];
// Independent PNG decode establishes the stored-byte/crop contract. These
// measurements do not claim a native match or a franchise 1:1 certification.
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
  const stride = width * 4, raw = inflateSync(Buffer.concat(parts)), rgba = Buffer.alloc(width * height * 4);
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
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const decoded = new Map(await Promise.all(assets.map(async path => {
  const bytes = await readFile(new URL(`..${path}`, import.meta.url));
  return [path, { bytes, ...decodePng(bytes) }];
})));

import { XENO_TRIALS_PAINTED_FRAMES_V249, getXenoTrialsPaintedEntriesV249 } from '../src/xeno-trials-painted-atlas-v249.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from '../src/xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV240 } from '../src/xeno-trials-painted-atlas-v240.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsGroundedPaintedActionsV223 } from '../src/xeno-trials-poses-v209.js';
const pins = new Map([
  [
    "drive-v123-game-working-joe-hazard",
    {
      "profile": "pose-v123-drive-game-working-joe-hazard",
      "stature": 493,
      "facing": 1,
      "size": [
        1024,
        1536
      ],
      "png": "0f84f0f9fb01912441496276600f8750f1c6cac4513c3abd40946c0502d213ef",
      "neutral": "15f264d12367d9bc3377839864ade8e9eb502126f16fc58bff832456ceec8b07",
      "work": "Alien: Isolation (2014)",
      "keys": [
        [
          "pose",
          "low",
          "windup"
        ],
        [
          "pose",
          "low",
          "contact"
        ],
        [
          "pose",
          "low",
          "recovery"
        ],
        [
          "guard",
          null,
          null
        ]
      ]
    }
  ],
  [
    "drive-v123-game-combat-synthetic-avp2",
    {
      "profile": "pose-v123-drive-game-combat-synthetic-avp2",
      "stature": 477,
      "facing": 1,
      "size": [
        1024,
        1536
      ],
      "png": "ac2fb7548e0e173a9dbefe23ff384e749d23fb7b7b5bfba53d25b19777ff7ca2",
      "neutral": "152450addbfcb4bdd7e8ec35c7c1f43a465d51056028551b26261090cb091ed6",
      "work": "Aliens versus Predator 2 (2001)",
      "keys": [
        [
          "pose",
          "heavy",
          "windup"
        ],
        [
          "pose",
          "heavy",
          "contact"
        ],
        [
          "pose",
          "heavy",
          "recovery"
        ],
        [
          "guard",
          null,
          null
        ]
      ]
    }
  ],
  [
    "import-wy-covenant-david",
    {
      "profile": "pose-v106-import-wy-covenant-david",
      "stature": 486,
      "facing": -1,
      "size": [
        1198,
        1313
      ],
      "png": "1d9ef6cd7a2eda3004c4a52e700387d8bc91b3edfa5518c3f47ad67428f49ee8",
      "neutral": "f0b7e966868af9f5020ad84f9413ec20de0932bbd1b304ae507e7acf9ca6bf73",
      "work": "Pack 270926 — design utilisateur, simulation non canonique",
      "keys": [
        [
          "pose",
          "light",
          "windup"
        ],
        [
          "pose",
          "light",
          "contact"
        ],
        [
          "pose",
          "light",
          "recovery"
        ],
        [
          "guard",
          null,
          null
        ]
      ]
    }
  ],
  [
    "import-game-afe-synth-warden",
    {
      "profile": "pose-v106-import-game-afe-synth-warden",
      "stature": 454,
      "facing": -1,
      "size": [
        1024,
        1536
      ],
      "png": "98d8dbf7e002bdc9a78b5f5fe6002ab46db54c180eae2f9b0c887b18dad19ced",
      "neutral": "019e4e3a3c1c184b8ded522ce17d129ba844965abbfbcb62d61d0f7598d9462e",
      "work": "Aliens: Fireteam Elite (2021)",
      "keys": [
        [
          "pose",
          "anti-air",
          "windup"
        ],
        [
          "pose",
          "anti-air",
          "contact"
        ],
        [
          "pose",
          "anti-air",
          "recovery"
        ],
        [
          "low",
          null,
          null
        ]
      ]
    }
  ]
]);
const key = frame => [frame.kind,frame.action??null,frame.phase??null];
const sameKey = (a,b) => JSON.stringify(key(a))===JSON.stringify(key(b));
test('four intact native RGBA atlases contain sixteen distinct measured cells with usable alpha',()=>{
  assert.equal(assets.length,4);assert.equal(entries.length,16);assert.equal(new Set(entries.map(f=>f.id)).size,16);
  const unique=new Set();
  for(const frame of entries){
    const image=decoded.get(frame.path),pin=pins.get(frame.fighterId);assert.equal(hash(image.bytes),pin.png);assert.equal(frame.sha256,pin.png);
    assert.deepEqual([image.width,image.height],[1536,1024]);assert.deepEqual([frame.sourceWidth,frame.sourceHeight],[1536,1024]);
    const[sx,sy,w,h]=frame.sourceRect;assert.ok([sx,sy,w,h].every(Number.isInteger));assert.ok(sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=image.width&&sy+h<=image.height);
    const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,zero=0,mass=0,low=0,peak=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=image.alpha(sx+x,sy+y),at=((sy+y)*image.width+sx+x)*4;image.rgba.copy(crop,(y*w+x)*4,at,at+4);
      if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}if(x===0||y===0||x===w-1||y===h-1)edge=Math.max(edge,a);
      if(a===0)zero++;mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);
    }
    assert.equal(hash(crop),frame.pixelSha256);unique.add(hash(crop));assert.deepEqual([l,t,r+1,b+1],frame.alphaBounds);
    assert.ok(zero/(w*h)>.65&&peak>=240);assert.ok(low/mass<=.002,frame.id);assert.ok(Math.abs(low/mass-frame.lowAlphaMassFraction)<1e-12);
    assert.equal(edge,frame.cutEdgeAlphaMax);assert.ok(edge<=2);assert.ok(Math.min(l,t,w-r-1,h-b-1)>=4,frame.id+' silhouette clearance');
    assert.equal(frame.rootY,b);assert.equal(frame.supports.length,2);assert.equal(frame.rootX,frame.supports.reduce((sum,p)=>sum+p[0],0)/2);
    for(const[x,y]of frame.supports)assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=b-35&&y<=b&&image.alpha(sx+x,sy+y)>=128,frame.id);
    assert.ok(frame.rootY-Math.max(...frame.supports.map(p=>p[1]))<=2,frame.id);
  }
  assert.equal(unique.size,16);
});
test('four exact current identity bindings retain twelve attack phases, three guards and one passive low',()=>{
  assert.equal(new Set(entries.map(f=>f.fighterId)).size,4);
  for(const[id,pin]of pins){const group=entries.filter(f=>f.fighterId===id);assert.deepEqual(group.map(key),pin.keys);assert.equal(new Set(group.map(f=>f.path)).size,1);assert.ok(group.every(f=>f.statureHeight===pin.stature&&f.sourceFacing===pin.facing&&f.variant===null));
    for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);}
  }
  assert.equal(entries.filter(f=>f.kind==='pose').length,12);assert.equal(entries.filter(f=>f.kind==='guard').length,3);assert.equal(entries.filter(f=>f.kind==='low').length,1);
  const warden=entries.filter(f=>f.fighterId==='import-game-afe-synth-warden'),low=warden.find(f=>f.kind==='low'),up=warden.find(f=>f.phase==='recovery');
  assert.ok(low.alphaBounds[3]-low.alphaBounds[1]<(up.alphaBounds[3]-up.alphaBounds[1])*.8);
});
test('source paths, full logical crops, physical dimensions and SHA match the four unchanged neutral files',async()=>{
  for(const frame of entries){const pin=pins.get(frame.fighterId),art=getXenoTrialsArtV96(frame.fighterId,null),source=frame.referenceSource;
    assert.equal(frame.profileId,pin.profile);assert.equal(frame.profileId,art.profileId);assert.equal(source.path,art.path);assert.equal(source.sha256,pin.neutral);assert.equal(source.sha256,art.sha256);
    assert.deepEqual([source.width,source.height],pin.size);assert.deepEqual([art.sourceWidth,art.sourceHeight],pin.size);assert.deepEqual(source.rect,[0,0,...pin.size]);assert.equal(source.facing,pin.facing);assert.equal(source.facing,art.sourceFacing);
    const bytes=await readFile(new URL(`..${source.path}`,import.meta.url));assert.equal(hash(bytes),pin.neutral);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],pin.size);assert.equal(frame.referenceWork,pin.work);
  }
});
test('frozen provenance keeps two unarmed Altered designs, user David and current Warden rifle separate',()=>{
  const frozen=value=>{if(value&&typeof value==='object'){assert.ok(Object.isFrozen(value));Object.values(value).forEach(frozen);}};frozen(entries);
  for(const frame of entries){assert.equal(frame.visualRevision,250);assert.equal(frame.canonExact,false);assert.equal(frame.alphaThreshold,16);assert.equal(frame.sourceStatus,'generated-pose-adaptation-of-current-neutral');assert.ok(frame.path.startsWith('/assets/openai/xeno-trials-v250/synth/'));
    assert.equal(frame.sourceKind,frame.fighterId==='import-game-afe-synth-warden'?'franchise-project-pose-adaptation':'user-project-pose-adaptation');
  }
  assert.ok(entries.filter(f=>f.fighterId==='drive-v123-game-working-joe-hazard').every(f=>/V123 Altered.*Working Joe/.test(f.sourceInterpretation)));
  assert.ok(entries.filter(f=>f.fighterId==='drive-v123-game-combat-synthetic-avp2').every(f=>/unarmed Combat Synthetic/.test(f.sourceInterpretation)));
  assert.ok(entries.filter(f=>f.fighterId==='import-wy-covenant-david').every(f=>/Pack270926.*David/.test(f.sourceInterpretation)));
  assert.ok(entries.filter(f=>f.fighterId==='import-game-afe-synth-warden').every(f=>/2021.*same complete white-black rifle/.test(f.sourceInterpretation)));
});
test('sixteen exact keys and all four action chains were absent from cumulative V249 and legacy PNG actions',()=>{
  for(const frame of entries){const art=getXenoTrialsArtV96(frame.fighterId),fighter={id:frame.fighterId,variant:null};
    assert.equal(XENO_TRIALS_PAINTED_FRAMES_V249.filter(f=>f.fighterId===frame.fighterId&&(f.variant??null)===null&&sameKey(f,frame)).length,0,frame.id);
    assert.equal(getXenoTrialsPaintedEntriesV249(fighter,art).filter(f=>sameKey(f,frame)).length,0,frame.id);
    assert.deepEqual(getXenoTrialsGroundedPaintedActionsV223(fighter,art),[]);
  }
});
test('native grounded action sampling selects all twelve phases and preserves incompatible-state fallbacks',()=>{
  for(const[id,pin]of pins){const def=getXenoTrialsFighterV96(id),frames=entries.filter(f=>f.fighterId===id),action=pin.keys[0][1],spec=getXenoTrialsAttackV147(def,action,XENO_TRIALS_ATTACKS_V96[action]);assert.ok(spec);
    for(const[phase,age]of[['windup',spec.startup*.5],['contact',spec.startup+spec.active*.5],['recovery',spec.startup+spec.active+spec.recovery*.5]]){
      const expected=frames.find(f=>f.action===action&&f.phase===phase),fighter={id,variant:null,hp:def.hp,y:0,stun:0,attack:{kind:action,age}};assert.ok(expected);assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames,{spec}),expected);
      assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,y:1},frames,{spec}),null);assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,stun:1},frames,{spec}),null);assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,hp:0},frames,{spec}),null);assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames,{spec,reducedMotion:true}),null);
    }
    const passive=frames.find(f=>f.kind!=='pose'),fighter={id,variant:null,hp:def.hp,y:0,stun:0,attack:null,guard:passive.kind==='guard',movesetV207:passive.kind==='low'?{low:true}:{}};
    assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames),passive);assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,guard:false,movesetV207:{}},frames),null);
  }
});
test('shared measured contract rejects unrelated metadata and mirrored envelopes retain grounded scale',()=>{
  const policy={revision:250,prefix:'/assets/openai/xeno-trials-v250/',actions:['light','heavy','low','anti-air'],passiveKinds:['guard','low']};
  for(const frame of entries){assert.ok(normalizeXenoTrialsPaintedFrameContractV241(frame,policy),frame.id);
    for(const change of[{visualRevision:249},{canonExact:true},{sourceFacing:0},{profileId:'wrong-profile'},{rootY:-1},{path:'/assets/openai/xeno-trials-v249/wrong.png'}])assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...frame,...change},policy),null,frame.id);
    const a=getXenoTrialsPaintedEnvelopeV240(frame,100,1),b=getXenoTrialsPaintedEnvelopeV240(frame,100,-1);assert.equal(a.top,b.top);assert.equal(a.bottom,b.bottom);assert.equal(a.left,-b.right);assert.equal(a.right,-b.left);
  }
});
