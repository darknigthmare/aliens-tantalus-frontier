import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V249 as entries } from '../src/xeno-trials-painted-synth-v249.js';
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

import { XENO_TRIALS_PAINTED_FRAMES_V248, getXenoTrialsPaintedEntriesV248 } from '../src/xeno-trials-painted-atlas-v248.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from '../src/xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV240 } from '../src/xeno-trials-painted-atlas-v240.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsGroundedPaintedActionsV223 } from '../src/xeno-trials-poses-v209.js';
import { ENEMY_IMPORT_ATTACKS_V109 } from '../src/enemy-import-attacks-v109.js';
const pins=new Map([
  ['synth-detonator',{profile:'pose-v110-afe-synth-detonator',stature:500,facing:1,size:[1024,1536],
    png:'69dc05dde1d11a7c46c75f40c91718a4dfdd8c26dad192aada87c62fa0d20c33',neutral:'7d8f8003e80da96f8a045462ab789d86a1c39900ac55edc6db8627e17b553483',work:'Aliens: Fireteam Elite — existing project synth adaptation',keys:[['pose','anti-air','windup'],['pose','anti-air','recovery'],['low',null,null],['evade',null,null]]}],
  ['synth-sniper',{profile:'pose-v94-afe-synth-sniper',stature:539,facing:1,size:[1024,1536],
    png:'79840e93011d7af980525e5848a704659787eead937b3e650cee34c5cca65cac',neutral:'6541a21be18321c71b2e8e2a8b76f5ac7e58581babe5e190a3dcde6247f5977b',work:'Aliens: Fireteam Elite (2021)',keys:[['pose','low','windup'],['pose','low','contact'],['pose','low','recovery'],['guard',null,null]]}],
  ['import-joe-classic',{profile:'pose-v103-import-synth-workingjoe-classic',stature:500,facing:-1,size:[1671,941],
    png:'ef6cf15fc206e5f2c671ea01e4cea8d2a39ed0cf838c3f4d9f83bf7ff7235192',neutral:'c22e85f1bce901d74cd62f5616413ba0d1d365a354e3b5d601eb8d1c9a37f422',work:'Pack270926 — Working Joe Classic Altered user adaptation',keys:[['pose','heavy','windup'],['pose','heavy','contact'],['pose','heavy','recovery'],['guard',null,null]]}]
]);
const key=f=>[f.kind,f.action??null,f.phase??null];
const sameKey=(a,b)=>a.kind===b.kind&&(a.action??null)===(b.action??null)&&(a.phase??null)===(b.phase??null);
test('three untouched RGBA atlas PNGs contain twelve distinct complete measured cells and real alpha',()=>{
  assert.equal(assets.length,3);assert.equal(entries.length,12);assert.equal(new Set(entries.map(e=>e.id)).size,12);const unique=new Set();
  for(const entry of entries){
    const image=decoded.get(entry.path),pin=pins.get(entry.fighterId);assert.equal(hash(image.bytes),pin.png);assert.equal(entry.sha256,pin.png);
    assert.deepEqual([image.width,image.height],[1536,1024]);assert.deepEqual([entry.sourceWidth,entry.sourceHeight],[1536,1024]);
    const[sx,sy,w,h]=entry.sourceRect;assert.ok([sx,sy,w,h].every(Number.isInteger));assert.ok(sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=image.width&&sy+h<=image.height);
    const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,zero=0,mass=0,low=0,peak=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=image.alpha(sx+x,sy+y),at=((sy+y)*image.width+sx+x)*4;image.rgba.copy(crop,(y*w+x)*4,at,at+4);
      if(a>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}if(x===0||y===0||x===w-1||y===h-1)edge=Math.max(edge,a);
      if(a===0)zero++;mass+=a;if(a<16)low+=a;peak=Math.max(peak,a);
    }
    assert.equal(hash(crop),entry.pixelSha256);unique.add(hash(crop));assert.deepEqual([l,t,r+1,b+1],entry.alphaBounds);
    assert.ok(zero/(w*h)>.65&&peak>=240);assert.ok(low/mass<=.002,entry.id);assert.ok(Math.abs(low/mass-entry.lowAlphaMassFraction)<1e-12);
    assert.equal(edge,entry.cutEdgeAlphaMax);assert.ok(edge<=2);assert.ok(Math.min(l,t,w-r-1,h-b-1)>=4,entry.id+' silhouette clearance');
    assert.equal(entry.rootY,b);assert.equal(entry.supports.length,2);assert.equal(entry.rootX,entry.supports.reduce((sum,p)=>sum+p[0],0)/2);
    for(const[x,y]of entry.supports)assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=b-35&&y<=b&&image.alpha(sx+x,sy+y)>=128,entry.id);
    assert.ok(entry.rootY-Math.max(...entry.supports.map(p=>p[1]))<=2,entry.id);
  }
  assert.equal(unique.size,12);
});
test('only twelve locked keys use three constant measured statures and actual separate gutter crops',()=>{
  assert.equal(new Set(entries.map(e=>e.fighterId)).size,3);
  for(const[id,pin]of pins){const group=entries.filter(e=>e.fighterId===id);assert.deepEqual(group.map(key),pin.keys);assert.equal(new Set(group.map(e=>e.path)).size,1);assert.ok(group.every(e=>e.statureHeight===pin.stature&&e.sourceFacing===pin.facing&&e.variant===null));
    for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);}
  }
  const det=entries.filter(e=>e.fighterId==='synth-detonator'),low=det.find(e=>e.kind==='low'),up=det.find(e=>e.phase==='recovery');assert.ok(low.alphaBounds[3]-low.alphaBounds[1]<(up.alphaBounds[3]-up.alphaBounds[1])*.85);
  assert.deepEqual(entries.find(e=>e.id==='v249-synth-sniper-low-contact').sourceRect,[684,0,852,458]);
  assert.equal(entries.filter(e=>e.kind==='guard').length,2);assert.equal(entries.filter(e=>e.kind==='evade').length,1);
});
test('neutral identity sources preserve physical/logical dimensions including Joe full narrow user texture',async()=>{
  for(const e of entries){const pin=pins.get(e.fighterId),art=getXenoTrialsArtV96(e.fighterId,null),ref=e.referenceSource;
    assert.equal(e.profileId,pin.profile);assert.equal(e.profileId,art.profileId);assert.equal(ref.path,art.path);assert.equal(ref.sha256,pin.neutral);assert.equal(ref.sha256,art.sha256);
    assert.deepEqual([ref.width,ref.height],pin.size);assert.deepEqual([art.sourceWidth,art.sourceHeight],pin.size);assert.deepEqual(ref.rect,[0,0,...pin.size]);assert.equal(ref.facing,pin.facing);assert.equal(ref.facing,art.sourceFacing);
    const bytes=await readFile(new URL(`..${ref.path}`,import.meta.url));assert.equal(hash(bytes),pin.neutral);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],pin.size);assert.equal(e.referenceWork,pin.work);
  }
});
test('frozen provenance retains headless mechanical V110 and the noncanonical Pack270926 Joe adaptation',()=>{
  const frozen=v=>{if(v&&typeof v==='object'){assert.ok(Object.isFrozen(v));Object.values(v).forEach(frozen);}};frozen(entries);
  for(const e of entries){assert.equal(e.visualRevision,249);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);assert.equal(e.sourceStatus,'generated-pose-adaptation-of-current-neutral');assert.ok(e.path.startsWith('/assets/openai/xeno-trials-v249/synth/'));}
  assert.ok(entries.filter(e=>e.fighterId==='synth-detonator').every(e=>/V110 headless mechanical android/.test(e.sourceInterpretation)));
  assert.ok(entries.filter(e=>e.fighterId==='import-joe-classic').every(e=>/Pack270926.*Altered user adaptation/.test(e.sourceInterpretation)&&e.sourceKind==='user-project-pose-adaptation'));
});
test('twelve exact keys were absent from both cumulative V248 rows and its identity-bound getter',()=>{
  for(const e of entries){assert.equal(XENO_TRIALS_PAINTED_FRAMES_V248.filter(f=>f.fighterId===e.fighterId&&(f.variant??null)===null&&sameKey(f,e)).length,0,e.id);assert.equal(getXenoTrialsPaintedEntriesV248({id:e.fighterId,variant:null},getXenoTrialsArtV96(e.fighterId)).filter(f=>sameKey(f,e)).length,0,e.id);}
});
test('shared measured contract and native sampling combine Detonator old contact with new bookends',()=>{
  const policy={revision:249,prefix:'/assets/openai/xeno-trials-v249/',actions:['heavy','low','anti-air'],passiveKinds:['guard','low','evade']};
  for(const e of entries){assert.ok(normalizeXenoTrialsPaintedFrameContractV241(e,policy),e.id);for(const change of[{visualRevision:248},{canonExact:true},{sourceFacing:0},{profileId:'wrong-profile'},{rootY:-1},{path:'/assets/openai/xeno-trials-v248/wrong.png'}])assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...e,...change},policy),null,e.id);
    const a=getXenoTrialsPaintedEnvelopeV240(e,100,1),b=getXenoTrialsPaintedEnvelopeV240(e,100,-1);assert.equal(a.top,b.top);assert.equal(a.bottom,b.bottom);assert.equal(a.left,-b.right);assert.equal(a.right,-b.left);
  }
  for(const[id]of pins){const def=getXenoTrialsFighterV96(id),old=getXenoTrialsPaintedEntriesV248({id,variant:null},getXenoTrialsArtV96(id)),fresh=entries.filter(e=>e.fighterId===id),frames=[...fresh,...old];
    for(const action of new Set(fresh.map(e=>e.action).filter(Boolean))){const spec=getXenoTrialsAttackV147(def,action,XENO_TRIALS_ATTACKS_V96[action]);assert.ok(spec);
      for(const[phase,age]of[['windup',spec.startup*.5],['contact',spec.startup+spec.active*.5],['recovery',spec.startup+spec.active+spec.recovery*.5]]){
        const expected=frames.find(f=>f.action===action&&f.phase===phase)||null,fighter={id,variant:null,hp:def.hp,y:0,stun:0,attack:{kind:action,age}};assert.ok(expected);
        assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames,{spec}),expected,id+'/'+action+'/'+phase);
        if(id==='synth-detonator'&&phase==='contact')assert.equal(expected.id,'v248-synth-detonator-anti-air-contact');
        assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,y:1},frames,{spec}),null);assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames,{spec,reducedMotion:true}),null);
      }
    }
    for(const frame of fresh.filter(e=>e.kind!=='pose')){const fighter={id,variant:null,hp:def.hp,y:0,stun:0,attack:null,guard:frame.kind==='guard',movesetV207:frame.kind==='low'?{low:true}:frame.kind==='evade'?{evade:{ticks:3}}:{}};assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames),frame);assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,hp:0},frames),null);}
  }
});

const historicalPins=[{"id":"v248-synth-detonator-low-windup","kind":"pose","action":"low","phase":"windup","path":"/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png","sha256":"3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011","sourceRect":[0,0,768,494],"alphaBounds":[226,20,569,458],"rootX":387,"rootY":457,"supports":[[265,456],[509,439]],"statureHeight":472,"sourceFacing":1},{"id":"v248-synth-detonator-low-contact","kind":"pose","action":"low","phase":"contact","path":"/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png","sha256":"3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011","sourceRect":[768,0,768,474],"alphaBounds":[100,50,618,452],"rootX":313,"rootY":451,"supports":[[136,450],[490,439]],"statureHeight":472,"sourceFacing":1},{"id":"v248-synth-detonator-low-recovery","kind":"pose","action":"low","phase":"recovery","path":"/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png","sha256":"3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011","sourceRect":[0,494,768,530],"alphaBounds":[233,37,569,515],"rootX":389,"rootY":514,"supports":[[269,513],[509,499]],"statureHeight":472,"sourceFacing":1},{"id":"v248-synth-detonator-anti-air-contact","kind":"pose","action":"anti-air","phase":"contact","path":"/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png","sha256":"3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011","sourceRect":[768,474,768,550],"alphaBounds":[197,22,522,534],"rootX":347,"rootY":533,"supports":[[230,533],[464,524]],"statureHeight":472,"sourceFacing":1},{"id":"v242-synth-detonator-select","kind":"select","action":null,"phase":null,"path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","sourceRect":[0,0,768,512],"alphaBounds":[274,6,503,478],"rootX":377.5,"rootY":477,"supports":[[301,476],[454,470]],"statureHeight":472,"sourceFacing":1},{"id":"v242-synth-detonator-intro","kind":"intro","action":null,"phase":null,"path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","sourceRect":[768,0,768,512],"alphaBounds":[196,20,575,467],"rootX":341,"rootY":466,"supports":[[228,463],[454,464]],"statureHeight":472,"sourceFacing":1},{"id":"v242-synth-detonator-victory","kind":"victory","action":null,"phase":null,"path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","sourceRect":[0,512,768,512],"alphaBounds":[276,1,541,484],"rootX":390.5,"rootY":483,"supports":[[298,483],[483,478]],"statureHeight":472,"sourceFacing":1},{"id":"v242-synth-detonator-guard","kind":"guard","action":null,"phase":null,"path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","sourceRect":[768,512,768,512],"alphaBounds":[205,61,514,478],"rootX":349,"rootY":477,"supports":[[234,476],[464,464]],"statureHeight":472,"sourceFacing":1}];
const historicalAssets=[{"path":"/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png","sha256":"3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011","physicalWidth":1536,"physicalHeight":1024},{"path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","physicalWidth":1536,"physicalHeight":1024},{"path":"/assets/openai/xeno-trials-v209/characters/synth-sniper-light-windup-v228.png","sha256":"cbde1074f428f1720e500710f51b42bda1c58e4fce8672dea8db35957d457aaa","physicalWidth":1536,"physicalHeight":1024},{"path":"/assets/openai/xeno-trials-v209/characters/synth-sniper-light-contact-v228.png","sha256":"b97c4b05f1119c76535e4ddcd2db58ccfa8b4e24dac0045f4e90a715d302804a","physicalWidth":1536,"physicalHeight":1024},{"path":"/assets/openai/xeno-trials-v209/characters/synth-sniper-light-recovery-v228.png","sha256":"4e44d75e394428b7abcbba481e125dc0b63231438281c91626a52f0d27c89d96","physicalWidth":1536,"physicalHeight":1024},{"path":"/assets/openai/xeno-trials-v209/characters/synth-sniper-heavy-windup-v228.png","sha256":"daee6fb1ee65e417322c660cf94cf2571db24b080bc2b26f9272800b5526be74","physicalWidth":1536,"physicalHeight":1024},{"path":"/assets/openai/xeno-trials-v209/characters/synth-sniper-heavy-contact-v228.png","sha256":"e888e73e30ccd3261d17ae5de1a0726f5ef80ed7d07ad2a31e45dcc3c8ae1aa9","physicalWidth":1536,"physicalHeight":1024},{"path":"/assets/openai/xeno-trials-v209/characters/synth-sniper-heavy-recovery-v228.png","sha256":"466ce98bdd389b427f9fa3ab4983a8b06ed5b96830cf53bb51e995ab865d4073","physicalWidth":1536,"physicalHeight":1024},{"path":"/assets/openai/sprites/animated-import-v109/synth-workingjoe-classic-light.png","sha256":"fc69f1c078f66d69fd28091ce26dddffe70a880a552cd7681e7d17d7c950cbf7","physicalWidth":1254,"physicalHeight":1254}];
test('all historical Detonator cells, six V228 sniper PNGs and V109 Joe light atlas remain unchanged',async()=>{
  assert.equal(historicalPins.length,8);assert.equal(historicalAssets.length,9);
  for(const pin of historicalPins){const f=getXenoTrialsPaintedEntriesV248({id:'synth-detonator',variant:null},getXenoTrialsArtV96('synth-detonator')).find(f=>f.id===pin.id);assert.ok(f);for(const[k,v]of Object.entries(pin))assert.deepEqual(f[k]??null,v,pin.id+'/'+k);assert.equal(entries.some(e=>e.id===pin.id),false);}
  for(const pin of historicalAssets){const bytes=await readFile(new URL(`..${pin.path}`,import.meta.url));assert.equal(hash(bytes),pin.sha256);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[pin.physicalWidth,pin.physicalHeight]);}
  const sniper=getXenoTrialsGroundedPaintedActionsV223({id:'synth-sniper',variant:null},getXenoTrialsArtV96('synth-sniper'));assert.deepEqual(sniper.map(a=>[a.action,a.revision,a.density]),[['light',228,1.38],['heavy',228,1.28]]);assert.equal(new Set(sniper.flatMap(a=>a.paths)).size,6);
  const joe=ENEMY_IMPORT_ATTACKS_V109.find(a=>a.profileId==='pose-v103-import-synth-workingjoe-classic');assert.ok(joe);assert.equal(joe.referenceHeight,606);assert.equal(joe.sourceFacing,-1);assert.equal(joe.frames.length,4);assert.deepEqual(joe.frames.map(f=>f.id),['light-0','light-1','light-2','light-3']);
});
