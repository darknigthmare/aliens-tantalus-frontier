import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V248 as entries } from '../src/xeno-trials-painted-synth-v248.js';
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

import { XENO_TRIALS_PAINTED_FRAMES_V247, getXenoTrialsPaintedEntriesV247 } from '../src/xeno-trials-painted-atlas-v247.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from '../src/xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240 } from '../src/xeno-trials-painted-atlas-v240.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
const pins=new Map([
  ['synth-heavy',{profile:'pose-v94-afe-synth-heavy',stature:500,facing:1,
    png:'af762b64d6521f27bc71dc04dcb06820d5bd913d2ad417469e7009b130ea3427',neutral:'71a4ad45aafe454e33eb7a90a9f4574b59c731fe9406f19a5382987a6a9d5a4d',work:'Aliens: Fireteam Elite (2021)',keys:[['pose','anti-air','windup'],['pose','anti-air','recovery'],['low',null,null],['evade',null,null]]}],
  ['synth-enforcer',{profile:'pose-v111-afe-synth-enforcer',stature:505,facing:-1,
    png:'12591e8dd2f0ae186a4b7a5c95005c23bc3aca57f9b56e9e6b48f98119df51e6',neutral:'028ef6780368173b86af8774c45f0c74856002b730afed8e8e4e7071bcacfe25',work:'Aliens: Fireteam Elite — adaptation Enforcer',keys:[['pose','light','windup'],['pose','light','contact'],['pose','light','recovery'],['evade',null,null]]}],
  ['synth-detonator',{profile:'pose-v110-afe-synth-detonator',stature:472,facing:1,
    png:'3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011',neutral:'7d8f8003e80da96f8a045462ab789d86a1c39900ac55edc6db8627e17b553483',work:'Aliens: Fireteam Elite — adaptation de synthétique',keys:[['pose','low','windup'],['pose','low','contact'],['pose','low','recovery'],['pose','anti-air','contact']]}]
]);
const key=frame=>[frame.kind,frame.action??null,frame.phase??null];
const sameKey=(a,b)=>a.kind===b.kind&&(a.action??null)===(b.action??null)&&(a.phase??null)===(b.phase??null);

test('three pinned untouched RGBA PNGs contain twelve distinct measured complete cells with strict alpha',()=>{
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
    assert.ok(zero/(w*h)>.65&&peak>=240&&peak<=255);assert.ok(low/mass<=.002,entry.id);assert.ok(Math.abs(low/mass-entry.lowAlphaMassFraction)<1e-12);
    assert.equal(edge,entry.cutEdgeAlphaMax);assert.ok(edge<=2,entry.id);assert.ok(Math.min(l,t,w-r-1,h-b-1)>=4,entry.id+' intact silhouette clearance');
    assert.equal(entry.rootY,b);assert.equal(entry.supports.length,2);assert.equal(entry.rootX,entry.supports.reduce((sum,p)=>sum+p[0],0)/2);
    for(const[x,y]of entry.supports)assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=l&&x<=r&&y>=b-35&&y<=b&&image.alpha(sx+x,sy+y)>=128,entry.id);
    assert.ok(entry.rootY-Math.max(...entry.supports.map(p=>p[1]))<=2,entry.id);
  }
  assert.equal(unique.size,12);
});

test('only the twelve locked keys are drawn with one preserved family stature and exact facing per atlas',()=>{
  assert.equal(new Set(entries.map(e=>e.fighterId)).size,3);
  for(const[id,pin]of pins){const group=entries.filter(e=>e.fighterId===id);assert.deepEqual(group.map(key),pin.keys);assert.equal(new Set(group.map(e=>e.path)).size,1);assert.ok(group.every(e=>e.statureHeight===pin.stature&&e.sourceFacing===pin.facing&&e.variant===null));
    for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);}
  }
  const heavy=entries.filter(e=>e.fighterId==='synth-heavy'),low=heavy.find(e=>e.kind==='low'),up=heavy.find(e=>e.phase==='recovery');
  assert.ok(low.alphaBounds[3]-low.alphaBounds[1]<(up.alphaBounds[3]-up.alphaBounds[1])*.85);
  assert.equal(entries.filter(e=>e.kind==='evade').length,2);
});

test('all neutral profiles, full physical/logical PNGs, edition labels and source rectangles remain exact',async()=>{
  for(const entry of entries){const pin=pins.get(entry.fighterId),art=getXenoTrialsArtV96(entry.fighterId,null),ref=entry.referenceSource;
    assert.equal(entry.profileId,pin.profile);assert.equal(entry.profileId,art.profileId);assert.equal(ref.path,art.path);assert.equal(ref.sha256,pin.neutral);assert.equal(ref.sha256,art.sha256);
    assert.deepEqual([ref.width,ref.height],[1024,1536]);assert.deepEqual([art.sourceWidth,art.sourceHeight],[1024,1536]);assert.deepEqual(ref.rect,[0,0,1024,1536]);assert.equal(ref.facing,pin.facing);assert.equal(ref.facing,art.sourceFacing);
    const bytes=await readFile(new URL(`..${ref.path}`,import.meta.url));assert.equal(hash(bytes),pin.neutral);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1024,1536]);
    assert.equal(entry.referenceWork,pin.work);assert.ok(entry.path.startsWith('/assets/openai/xeno-trials-v248/synth/'));
  }
});

test('data are deeply frozen and distinguish the retained headless mechanical V110 from the V111 rifleman',()=>{
  const frozen=v=>{if(v&&typeof v==='object'){assert.ok(Object.isFrozen(v));Object.values(v).forEach(frozen);}};frozen(entries);
  for(const e of entries){assert.equal(e.visualRevision,248);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);assert.equal(e.sourceStatus,'generated-pose-adaptation-of-current-neutral');assert.equal(e.sourceKind,'franchise-project-pose-adaptation');}
  assert.ok(entries.filter(e=>e.fighterId==='synth-detonator').every(e=>/V110 headless mechanical android/.test(e.sourceInterpretation)));
  assert.ok(entries.filter(e=>e.fighterId==='synth-enforcer').every(e=>/V111 humanoid rifleman/.test(e.sourceInterpretation)));
});

test('all twelve exact new keys were absent from cumulative V247 and its identity-bound getter',()=>{
  for(const e of entries){assert.equal(XENO_TRIALS_PAINTED_FRAMES_V247.filter(f=>f.fighterId===e.fighterId&&(f.variant??null)===null&&sameKey(f,e)).length,0,e.id);assert.equal(getXenoTrialsPaintedEntriesV247({id:e.fighterId,variant:null},getXenoTrialsArtV96(e.fighterId)).filter(f=>sameKey(f,e)).length,0,e.id);}
});

test('unchanged V241 measured-cell admission accepts only these own revision/action/passive contracts',()=>{
  const policy={revision:248,prefix:'/assets/openai/xeno-trials-v248/',actions:['light','low','anti-air'],passiveKinds:['low','evade']};
  for(const e of entries){assert.ok(normalizeXenoTrialsPaintedFrameContractV241(e,policy),e.id);for(const change of[{visualRevision:247},{canonExact:true},{sourceFacing:0},{profileId:'wrong-profile'},{rootY:-1},{path:'/assets/openai/xeno-trials-v247/wrong.png'}])assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...e,...change},policy),null,e.id);}
});

test('native phase sampling selects new light/low/contact bookends, old Heavy contact and both grounded evades',()=>{
  for(const[id]of pins){const def=getXenoTrialsFighterV96(id),old=getXenoTrialsPaintedEntriesV247({id,variant:null},getXenoTrialsArtV96(id)),fresh=entries.filter(e=>e.fighterId===id),frames=[...fresh,...old];
    for(const action of new Set(fresh.map(e=>e.action).filter(Boolean))){const spec=getXenoTrialsAttackV147(def,action,XENO_TRIALS_ATTACKS_V96[action]);assert.ok(spec);
      for(const[phase,age]of[['windup',spec.startup*.5],['contact',spec.startup+spec.active*.5],['recovery',spec.startup+spec.active+spec.recovery*.5]]){
        const expected=frames.find(f=>f.action===action&&f.phase===phase)||null,fighter={id,variant:null,hp:def.hp,y:0,stun:0,attack:{kind:action,age}};
        assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames,{spec}),expected,id+'/'+action+'/'+phase);
        if(id==='synth-heavy'&&phase==='contact')assert.ok(expected.path.includes('/xeno-trials-v246/'));
        assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,y:1},frames,{spec}),null);assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames,{spec,reducedMotion:true}),null);
      }
    }
    for(const frame of fresh.filter(e=>e.kind!=='pose')){const fighter={id,variant:null,hp:def.hp,y:0,stun:0,attack:null,movesetV207:frame.kind==='low'?{low:true}:{evade:{ticks:3}}};assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames),frame);assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,hp:0},frames),null);}
  }
});


const historicalPins=[{"id":"v246-synth-heavy-low-windup","fighterId":"synth-heavy","path":"/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png","sha256":"b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2","sourceRect":[0,0,731,466],"alphaBounds":[190,16,647,460],"rootX":333,"rootY":459,"statureHeight":500,"sourceFacing":1,"supports":[[233,458],[433,440]]},{"id":"v246-synth-heavy-low-contact","fighterId":"synth-heavy","path":"/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png","sha256":"b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2","sourceRect":[731,0,805,466],"alphaBounds":[82,18,761,452],"rootX":296.5,"rootY":451,"statureHeight":500,"sourceFacing":1,"supports":[[117,450],[476,436]]},{"id":"v246-synth-heavy-low-recovery","fighterId":"synth-heavy","path":"/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png","sha256":"b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2","sourceRect":[0,466,775,558],"alphaBounds":[171,70,649,543],"rootX":356.5,"rootY":542,"statureHeight":500,"sourceFacing":1,"supports":[[208,541],[505,532]]},{"id":"v246-synth-heavy-anti-air-contact","fighterId":"synth-heavy","path":"/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png","sha256":"b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2","sourceRect":[775,466,761,558],"alphaBounds":[127,6,576,546],"rootX":325.5,"rootY":545,"statureHeight":500,"sourceFacing":1,"supports":[[158,545],[493,540]]},{"id":"v241-synth-heavy-select","fighterId":"synth-heavy","path":"/assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png","sha256":"93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6","sourceRect":[0,0,768,501],"alphaBounds":[246,16,600,492],"rootX":373,"rootY":491,"statureHeight":500,"sourceFacing":1,"supports":[[307,490],[439,486]]},{"id":"v241-synth-heavy-intro","fighterId":"synth-heavy","path":"/assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png","sha256":"93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6","sourceRect":[768,0,768,512],"alphaBounds":[206,18,593,489],"rootX":344.5,"rootY":488,"statureHeight":500,"sourceFacing":1,"supports":[[242,488],[447,480]]},{"id":"v241-synth-heavy-victory","fighterId":"synth-heavy","path":"/assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png","sha256":"93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6","sourceRect":[0,501,768,523],"alphaBounds":[271,9,546,514],"rootX":383.5,"rootY":513,"statureHeight":500,"sourceFacing":1,"supports":[[319,512],[448,507]]},{"id":"v241-synth-heavy-guard","fighterId":"synth-heavy","path":"/assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png","sha256":"93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6","sourceRect":[768,512,768,512],"alphaBounds":[144,35,581,496],"rootX":340,"rootY":495,"statureHeight":500,"sourceFacing":1,"supports":[[172,494],[508,493]]},{"id":"v247-synth-enforcer-anti-air-windup","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png","sha256":"9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9","sourceRect":[0,0,768,496],"alphaBounds":[251,61,656,476],"rootX":465,"rootY":475,"statureHeight":505,"sourceFacing":-1,"supports":[[298,473],[632,474]]},{"id":"v247-synth-enforcer-anti-air-recovery","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png","sha256":"9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9","sourceRect":[768,0,768,496],"alphaBounds":[195,13,559,483],"rootX":396,"rootY":482,"statureHeight":505,"sourceFacing":-1,"supports":[[257,480],[535,482]]},{"id":"v247-synth-enforcer-guard","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png","sha256":"9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9","sourceRect":[0,496,768,528],"alphaBounds":[248,10,594,509],"rootX":443.5,"rootY":508,"statureHeight":505,"sourceFacing":-1,"supports":[[319,505],[568,507]]},{"id":"v247-synth-enforcer-low","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png","sha256":"9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9","sourceRect":[768,496,768,528],"alphaBounds":[173,127,543,503],"rootX":397,"rootY":502,"statureHeight":505,"sourceFacing":-1,"supports":[[278,496],[516,501]]},{"id":"v246-synth-enforcer-low-windup","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png","sha256":"8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c","sourceRect":[0,0,735,482],"alphaBounds":[192,23,653,466],"rootX":478,"rootY":465,"statureHeight":505,"sourceFacing":-1,"supports":[[339,457],[617,465]]},{"id":"v246-synth-enforcer-low-contact","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png","sha256":"8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c","sourceRect":[735,0,801,482],"alphaBounds":[84,48,760,463],"rootX":512.5,"rootY":462,"statureHeight":505,"sourceFacing":-1,"supports":[[301,455],[724,461]]},{"id":"v246-synth-enforcer-low-recovery","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png","sha256":"8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c","sourceRect":[0,482,783,542],"alphaBounds":[200,66,651,532],"rootX":468.5,"rootY":531,"statureHeight":505,"sourceFacing":-1,"supports":[[321,522],[616,530]]},{"id":"v246-synth-enforcer-anti-air-contact","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png","sha256":"8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c","sourceRect":[783,482,753,542],"alphaBounds":[132,14,600,533],"rootX":402,"rootY":532,"statureHeight":505,"sourceFacing":-1,"supports":[[232,529],[572,531]]},{"id":"v242-synth-detonator-select","fighterId":"synth-detonator","path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","sourceRect":[0,0,768,512],"alphaBounds":[274,6,503,478],"rootX":377.5,"rootY":477,"statureHeight":472,"sourceFacing":1,"supports":[[301,476],[454,470]]},{"id":"v242-synth-detonator-intro","fighterId":"synth-detonator","path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","sourceRect":[768,0,768,512],"alphaBounds":[196,20,575,467],"rootX":341,"rootY":466,"statureHeight":472,"sourceFacing":1,"supports":[[228,463],[454,464]]},{"id":"v242-synth-detonator-victory","fighterId":"synth-detonator","path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","sourceRect":[0,512,768,512],"alphaBounds":[276,1,541,484],"rootX":390.5,"rootY":483,"statureHeight":472,"sourceFacing":1,"supports":[[298,483],[483,478]]},{"id":"v242-synth-detonator-guard","fighterId":"synth-detonator","path":"/assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png","sha256":"9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85","sourceRect":[768,512,768,512],"alphaBounds":[205,61,514,478],"rootX":349,"rootY":477,"statureHeight":472,"sourceFacing":1,"supports":[[234,476],[464,464]]}];
test('all twenty historical drawings retain their exact PNG bytes, roots, supports, scales and key identities',async()=>{
  const checked=new Set();assert.equal(historicalPins.length,20);
  for(const pin of historicalPins){const f=getXenoTrialsPaintedEntriesV247({id:pin.fighterId,variant:null},getXenoTrialsArtV96(pin.fighterId)).find(f=>f.id===pin.id);assert.ok(f,pin.id);for(const[k,v]of Object.entries(pin))assert.deepEqual(f[k],v,pin.id+'/'+k);assert.equal(entries.some(e=>e.id===pin.id),false);
    if(!checked.has(pin.path)){assert.equal(hash(await readFile(new URL(`..${pin.path}`,import.meta.url))),pin.sha256);checked.add(pin.path);}
  }
  assert.equal(checked.size,5);
});
