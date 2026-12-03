import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V247 as entries } from '../src/xeno-trials-painted-synth-v247.js';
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

import { XENO_TRIALS_PAINTED_FRAMES_V246, getXenoTrialsPaintedEntriesV246 } from '../src/xeno-trials-painted-atlas-v246.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from '../src/xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240 } from '../src/xeno-trials-painted-atlas-v240.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
const pins = new Map([
  ['synth-trooper', { profile: 'pose-v94-afe-synth-trooper', stature: 520,
    png: 'ee5725d5541c1adb7e7ccd2ef23ef7df7672315ae5f63e1688fd10d6ad8a84d5',
    neutral: '524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338',
    work: 'Aliens: Fireteam Elite (2021)', keys: [['pose','low','recovery'], ['pose','anti-air','windup'], ['pose','anti-air','recovery'], ['low',null,null]] }],
  ['synth-guard', { profile: 'pose-v94-afe-synth-guard', stature: 540,
    png: '15a596c9548bdf39dc0f06449691af0caf46a6567c2699ed045b9f554e254ba2',
    neutral: 'b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05', work: 'Aliens: Fireteam Elite (2021)',
    keys: [['pose','low','recovery'], ['pose','anti-air','windup'], ['pose','anti-air','recovery'], ['low',null,null]] }],
  ['synth-enforcer', { profile: 'pose-v111-afe-synth-enforcer', stature: 505,
    png: '9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9',
    neutral: '028ef6780368173b86af8774c45f0c74856002b730afed8e8e4e7071bcacfe25',
    work: 'Aliens: Fireteam Elite — adaptation Enforcer',
    keys: [['pose','anti-air','windup'], ['pose','anti-air','recovery'], ['guard',null,null], ['low',null,null]] }]
]);
const key = frame => [frame.kind,frame.action ?? null,frame.phase ?? null];
const sameKey = (a,b) => a.kind===b.kind && (a.action??null)===(b.action??null) && (a.phase??null)===(b.phase??null);

test('three pinned untouched RGBA PNGs contain twelve distinct complete measured cells with strict alpha', () => {
  assert.equal(assets.length,3); assert.equal(entries.length,12);
  assert.equal(new Set(entries.map(e=>e.id)).size,12);
  const crops=new Set();
  for(const entry of entries){
    const image=decoded.get(entry.path),pin=pins.get(entry.fighterId);
    assert.equal(hash(image.bytes),pin.png);assert.equal(entry.sha256,pin.png);
    assert.deepEqual([image.width,image.height],[1536,1024]);
    assert.deepEqual([entry.sourceWidth,entry.sourceHeight],[1536,1024]);
    const [sx,sy,w,h]=entry.sourceRect;
    assert.ok([sx,sy,w,h].every(Number.isInteger));assert.ok(sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=image.width&&sy+h<=image.height);
    const crop=Buffer.alloc(w*h*4);let l=w,t=h,r=-1,b=-1,edge=0,zero=0,mass=0,low=0,peak=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const alpha=image.alpha(sx+x,sy+y),at=((sy+y)*image.width+sx+x)*4;
      image.rgba.copy(crop,(y*w+x)*4,at,at+4);
      if(alpha>=16){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
      if(x===0||y===0||x===w-1||y===h-1)edge=Math.max(edge,alpha);
      if(alpha===0)zero++;peak=Math.max(peak,alpha);mass+=alpha;if(alpha<16)low+=alpha;
    }
    assert.equal(hash(crop),entry.pixelSha256);crops.add(hash(crop));
    assert.deepEqual([l,t,r+1,b+1],entry.alphaBounds);assert.ok(zero/(w*h)>.65);
    assert.ok(peak>=240&&peak<=255);assert.ok(mass>0&&low/mass<=.002,entry.id);
    assert.equal(edge,entry.cutEdgeAlphaMax);assert.ok(edge<=2,entry.id);
    assert.ok(Math.abs(low/mass-entry.lowAlphaMassFraction)<1e-12);
    assert.ok(l>=9&&t>=9&&w-r-1>=9&&h-b-1>=9,entry.id+' silhouette clearance');
    assert.equal(entry.rootY,b);assert.ok(entry.rootX>=l&&entry.rootX<=r);
    assert.equal(entry.supports.length,2);
    assert.equal(entry.rootX,entry.supports.reduce((sum,p)=>sum+p[0],0)/2);
    for(const [x,y]of entry.supports)assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&image.alpha(sx+x,sy+y)>=128,entry.id);
    assert.ok(entry.rootY-Math.max(...entry.supports.map(p=>p[1]))<=2,entry.id);
  }
  assert.equal(crops.size,12);
});

test('only the twelve locked missing keys are added at the preserved standing-equivalent contact scales', () => {
  assert.equal(new Set(entries.map(e=>e.fighterId)).size,3);
  for(const[id,pin]of pins){
    const group=entries.filter(e=>e.fighterId===id);assert.deepEqual(group.map(key),pin.keys);
    assert.equal(new Set(group.map(e=>e.path)).size,1);
    assert.ok(group.every(e=>e.statureHeight===pin.stature&&e.sourceFacing===-1&&e.variant===null));
    for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
      const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);
    }
    const low=group.find(e=>e.kind==='low'),recovery=group.find(e=>e.action==='anti-air'&&e.phase==='recovery');
    assert.ok(low.alphaBounds[3]-low.alphaBounds[1]<(recovery.alphaBounds[3]-recovery.alphaBounds[1])*.95,id);
  }
});

test('neutral editions, profiles, facing, logical rectangles and full physical PNG hashes stay exact', async () => {
  for(const entry of entries){
    const art=getXenoTrialsArtV96(entry.fighterId,null),pin=pins.get(entry.fighterId),ref=entry.referenceSource;
    assert.equal(entry.profileId,pin.profile);assert.equal(entry.profileId,art.profileId);
    assert.equal(ref.path,art.path);assert.equal(ref.sha256,pin.neutral);assert.equal(ref.sha256,art.sha256);
    assert.deepEqual([ref.width,ref.height],[1024,1536]);assert.deepEqual([art.sourceWidth,art.sourceHeight],[1024,1536]);
    assert.deepEqual(ref.rect,[0,0,1024,1536]);assert.equal(ref.facing,-1);assert.equal(ref.facing,art.sourceFacing);
    const bytes=await readFile(new URL(`..${ref.path}`,import.meta.url));assert.equal(hash(bytes),pin.neutral);
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1024,1536]);
    assert.equal(entry.referenceWork,pin.work);assert.ok(entry.path.startsWith('/assets/openai/xeno-trials-v247/synth/'));
  }
});

test('metadata and all nested measurements are frozen and declare only project pose adaptations', () => {
  const frozen=value=>{if(value&&typeof value==='object'){assert.ok(Object.isFrozen(value));Object.values(value).forEach(frozen);}};
  frozen(entries);
  for(const entry of entries){
    assert.equal(entry.visualRevision,247);assert.equal(entry.canonExact,false);assert.equal(entry.alphaThreshold,16);
    assert.equal(entry.sourceKind,'franchise-project-pose-adaptation');assert.equal(entry.sourceStatus,'generated-pose-adaptation-of-current-neutral');
  }
});

test('every added exact key is absent from both cumulative V246 registry and admitted getter', () => {
  for(const entry of entries){
    assert.equal(XENO_TRIALS_PAINTED_FRAMES_V246.filter(e=>e.fighterId===entry.fighterId&&(e.variant??null)===null&&sameKey(e,entry)).length,0,entry.id);
    assert.equal(getXenoTrialsPaintedEntriesV246({id:entry.fighterId,variant:null},getXenoTrialsArtV96(entry.fighterId)).filter(e=>sameKey(e,entry)).length,0,entry.id);
  }
});

test('shared V241 measured-cell admission accepts this family without weakening historical policy', () => {
  const policy={revision:247,prefix:'/assets/openai/xeno-trials-v247/',actions:['low','anti-air'],passiveKinds:['guard','low']};
  for(const entry of entries){
    assert.ok(normalizeXenoTrialsPaintedFrameContractV241(entry,policy),entry.id);
    for(const change of[{visualRevision:246},{canonExact:true},{sourceFacing:0},{profileId:'wrong-profile'},{rootY:-1},{path:'/assets/openai/xeno-trials-v246/wrong.png'}])
      assert.equal(normalizeXenoTrialsPaintedFrameContractV241({...entry,...change},policy),null,entry.id);
  }
});

test('native phase sampling stitches unchanged old contact cells to new bookends and passive holds', () => {
  for(const[id,pin]of pins){
    const definition=getXenoTrialsFighterV96(id),old=getXenoTrialsPaintedEntriesV246({id,variant:null},getXenoTrialsArtV96(id));
    const fresh=entries.filter(e=>e.fighterId===id),frames=[...fresh,...old];
    for(const action of['low','anti-air']){
      const spec=getXenoTrialsAttackV147(definition,action,XENO_TRIALS_ATTACKS_V96[action]);assert.ok(spec);
      for(const[phase,age]of[['windup',spec.startup*.5],['contact',spec.startup+spec.active*.5],['recovery',spec.startup+spec.active+spec.recovery*.5]]){
        const expected=frames.find(e=>e.action===action&&e.phase===phase);assert.ok(expected,id+'/'+action+'/'+phase);
        const fighter={id,variant:null,hp:definition.hp,y:0,stun:0,attack:{kind:action,age}};
        assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames,{spec}),expected);
        if(phase==='contact')assert.ok(old.includes(expected),id+' historical contact');
        assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,y:1},frames,{spec}),null);
        assert.equal(sampleXenoTrialsPaintedNativePoseV240(fighter,frames,{spec,reducedMotion:true}),null);
      }
    }
    const fighter={id,variant:null,hp:definition.hp,y:0,stun:0,attack:null};
    assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,movesetV207:{low:true}},frames),fresh.find(e=>e.kind==='low'));
    if(id==='synth-enforcer')assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,guard:true},frames),fresh.find(e=>e.kind==='guard'));
    assert.equal(sampleXenoTrialsPaintedNativePoseV240({...fighter,hp:0,movesetV207:{low:true}},frames),null);
  }
});


const historicalSeamPins = [{"id":"v241-synth-trooper-low-windup","fighterId":"synth-trooper","path":"/assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png","sha256":"74d54d29cf506fcca2ec751049d9d692be141f29745d522df4519deef86cbb2d","sourceRect":[768,512,768,512],"alphaBounds":[161,106,540,481],"rootX":328.5,"rootY":480,"statureHeight":482,"sourceFacing":1,"supports":[[196,479],[461,470]]},{"id":"v240-synth-trooper-low-hit","fighterId":"synth-trooper","path":"/assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png","sha256":"2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058","sourceRect":[0,0,768,540],"alphaBounds":[191,150,669,511],"rootX":340,"rootY":510,"statureHeight":520,"sourceFacing":1,"supports":[[231,508]]},{"id":"v240-synth-trooper-anti-air","fighterId":"synth-trooper","path":"/assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png","sha256":"2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058","sourceRect":[768,0,768,540],"alphaBounds":[165,8,510,512],"rootX":320,"rootY":511,"statureHeight":520,"sourceFacing":1,"supports":[[202,509]]},{"id":"v241-synth-guard-low-windup","fighterId":"synth-guard","path":"/assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png","sha256":"1096b3ca5ead748ce5361212938da5e0620301c5da2b51a7a2c9cd809c47179b","sourceRect":[768,512,768,512],"alphaBounds":[186,85,540,480],"rootX":330.5,"rootY":479,"statureHeight":487,"sourceFacing":1,"supports":[[225,479],[436,467]]},{"id":"v240-synth-guard-low-hit","fighterId":"synth-guard","path":"/assets/openai/xeno-trials-v240/synth/synth-guard-actions.png","sha256":"d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e","sourceRect":[0,0,768,540],"alphaBounds":[170,141,657,507],"rootX":350,"rootY":506,"statureHeight":540,"sourceFacing":1,"supports":[[212,504]]},{"id":"v240-synth-guard-anti-air","fighterId":"synth-guard","path":"/assets/openai/xeno-trials-v240/synth/synth-guard-actions.png","sha256":"d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e","sourceRect":[768,0,768,540],"alphaBounds":[176,9,558,513],"rootX":340,"rootY":512,"statureHeight":540,"sourceFacing":1,"supports":[[219,510]]},{"id":"v246-synth-enforcer-anti-air-contact","fighterId":"synth-enforcer","path":"/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png","sha256":"8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c","sourceRect":[783,482,753,542],"alphaBounds":[132,14,600,533],"rootX":402,"rootY":532,"statureHeight":505,"sourceFacing":-1,"supports":[[232,529],[572,531]]}];
test('all seven old seam cells retain exact PNG hashes, crops, boots, pivots, facing and stature', async () => {
  const checked=new Set();
  for(const pin of historicalSeamPins){
    const frame=getXenoTrialsPaintedEntriesV246({id:pin.fighterId,variant:null},getXenoTrialsArtV96(pin.fighterId)).find(e=>e.id===pin.id);
    assert.ok(frame,pin.id);
    for(const[key,value]of Object.entries(pin))assert.deepEqual(frame[key],value,pin.id+'/'+key);
    if(!checked.has(pin.path)){assert.equal(hash(await readFile(new URL(`..${pin.path}`,import.meta.url))),pin.sha256);checked.add(pin.path);}
    assert.equal(entries.some(e=>e.id===pin.id),false,pin.id+' is historical, not a new drawing');
  }
  assert.equal(historicalSeamPins.length,7);assert.equal(checked.size,5);
});
