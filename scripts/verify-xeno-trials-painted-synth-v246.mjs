import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V246 as entries } from '../src/xeno-trials-painted-synth-v246.js';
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

import { XENO_TRIALS_PAINTED_FRAMES_V245, getXenoTrialsPaintedEntriesV245 } from '../src/xeno-trials-painted-atlas-v245.js';
import { sampleXenoTrialsPaintedNativePoseV240 } from '../src/xeno-trials-painted-atlas-v240.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
// Root-reviewed exception only for the exact native Enforcer AA contact.
// All eleven other cells retain edge<=2 and low-alpha mass<=.002.
const nativeFringeAdmissions = new Map([
  ['v246-synth-enforcer-anti-air-contact', {
    sha256:'8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c',
    sourceRect:[783,482,753,542],alphaBounds:[132,14,600,533],
    root:[402,532],stature:505,supports:[[232,529],[572,531]],lowAlphaMassCap:.00216
  }]
]);
const wanted = new Map([
  ['combat-synth', [['low','windup'],['low','recovery'],['anti-air','windup'],['anti-air','recovery']]],
  ['synth-heavy', [['low','windup'],['low','contact'],['low','recovery'],['anti-air','contact']]],
  ['synth-enforcer', [['low','windup'],['low','contact'],['low','recovery'],['anti-air','contact']]]
]);
test('three unmodified RGBA atlases contain twelve distinct measured additional drawings', () => {
  assert.equal(assets.length, 3); assert.equal(entries.length, 12);
  assert.equal(nativeFringeAdmissions.size,1);
  assert.equal(entries.filter(e=>nativeFringeAdmissions.has(e.id)).length,1);
  assert.equal(new Set(entries.map(e => e.id)).size, 12);
  const unique = new Set();
  for (const entry of entries) {
    const image = decoded.get(entry.path);
    assert.equal(hash(image.bytes), entry.sha256);
    assert.deepEqual([image.width, image.height], [entry.sourceWidth, entry.sourceHeight]);
    const [sx, sy, w, h] = entry.sourceRect;
    assert.ok([sx, sy, w, h].every(Number.isInteger));
    assert.ok(sx >= 0 && sy >= 0 && w > 0 && h > 0 && sx + w <= image.width && sy + h <= image.height);
    const crop = Buffer.alloc(w * h * 4);
    let minX = w, minY = h, maxX = -1, maxY = -1, edge = 0, zero = 0, mass = 0, low = 0, peak = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const alpha = image.alpha(sx + x, sy + y);
      image.rgba.copy(crop, (y * w + x) * 4, ((sy + y) * image.width + sx + x) * 4,
        ((sy + y) * image.width + sx + x) * 4 + 4);
      if (alpha >= entry.alphaThreshold) {
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = Math.max(edge, alpha);
      if (alpha === 0) zero++;
      peak = Math.max(peak, alpha); mass += alpha; if (alpha < 16) low += alpha;
    }
    assert.equal(hash(crop), entry.pixelSha256); unique.add(hash(crop));
    assert.deepEqual([minX, minY, maxX + 1, maxY + 1], entry.alphaBounds);
    assert.ok(zero / (w * h) > .65, entry.id);
    assert.ok(peak >= 240 && peak <= 255, entry.id);
    assert.ok(mass > 0 && low / mass <= (nativeFringeAdmissions.get(entry.id)?.lowAlphaMassCap ?? .002), entry.id);
    assert.equal(edge, entry.cutEdgeAlphaMax);
    const fringe = nativeFringeAdmissions.get(entry.id);
    if (fringe) {
      assert.equal(entry.sha256, fringe.sha256);
      assert.deepEqual(entry.sourceRect, fringe.sourceRect);
      assert.deepEqual(entry.alphaBounds, fringe.alphaBounds);
      assert.deepEqual([entry.rootX,entry.rootY],fringe.root);
      assert.equal(entry.statureHeight,fringe.stature);assert.deepEqual(entry.supports,fringe.supports);
      assert.equal(edge, 3, entry.id); assert.ok(edge < entry.alphaThreshold);
      assert.ok(minX >= 9 && minY >= 9 && w - maxX - 1 >= 9 && h - maxY - 1 >= 9);
    } else assert.ok(edge <= 2, entry.id);
    assert.ok(Math.abs(low / mass - entry.lowAlphaMassFraction) < 1e-12);
    assert.ok(entry.rootX >= minX && entry.rootX <= maxX);
    assert.equal(entry.rootY, maxY);
    assert.equal(entry.supports.length, 2);
    for (const [x, y] of entry.supports) {
      assert.ok(x >= 0 && x < w && y >= 0 && y < h);
      assert.ok(image.alpha(sx + x, sy + y) >= 128, entry.id);
    }
  }
  assert.equal(unique.size, 12);
});


test('only the twelve locked absent phase keys have complete cells and common anatomical scale', () => {
  for (const [id, keys] of wanted) {
    const group=entries.filter(e=>e.fighterId===id);
    assert.deepEqual(group.map(e=>[e.action,e.phase]),keys); assert.equal(group.length,4);
    assert.ok(group.every(e=>e.kind==='pose'&&e.variant===null));
    assert.equal(new Set(group.map(e=>e.statureHeight)).size,1);
    assert.equal(new Set(group.map(e=>e.path)).size,1);
    assert.equal(new Set(group.map(e=>e.sourceFacing)).size,1);
    assert.equal(group[0].sourceFacing,id==='synth-enforcer'?-1:1);
    assert.ok(group[0].statureHeight>400);
    for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
      const[x,y,w,h]=group[i].sourceRect,[a,b,c,d]=group[j].sourceRect;
      assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y);
    }
    const aa=group.find(e=>e.action==='anti-air');
    for(const frame of group.filter(e=>e.action==='low'))
      assert.ok(frame.alphaBounds[3]-frame.alphaBounds[1]<.90*(aa.alphaBounds[3]-aa.alphaBounds[1]),frame.id);
    for(const frame of group)assert.ok(frame.rootY-Math.max(...frame.supports.map(p=>p[1]))<=2,frame.id);
  }
});

test('every source is the exact neutral profile, full logical/physical PNG, facing and edition', async () => {
  const expected=new Map([
    ['combat-synth',{profile:'enemy-146-armored-combat-synthetic',size:[1205,1306],facing:1,work:'Original Tantalus/MIRE project synthetic; exact franchise edition not documented'}],
    ['synth-heavy',{profile:'pose-v94-afe-synth-heavy',size:[1024,1536],facing:1,work:'Aliens: Fireteam Elite (2021)'}],
    ['synth-enforcer',{profile:'pose-v111-afe-synth-enforcer',size:[1024,1536],facing:-1,work:'Aliens: Fireteam Elite — adaptation Enforcer'}]
  ]);
  for(const entry of entries){
    const art=getXenoTrialsArtV96(entry.fighterId,null),ref=entry.referenceSource,pin=expected.get(entry.fighterId);
    assert.equal(entry.profileId,art.profileId);assert.equal(entry.profileId,pin.profile);
    assert.equal(ref.path,art.path);assert.equal(ref.sha256,art.sha256);
    assert.deepEqual([ref.width,ref.height],pin.size);
    assert.deepEqual([art.sourceWidth,art.sourceHeight],pin.size);
    assert.deepEqual(ref.rect,[0,0,...pin.size]);assert.equal(ref.facing,pin.facing);
    const bytes=await readFile(new URL(`..${ref.path}`,import.meta.url));
    assert.equal(hash(bytes),ref.sha256);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],pin.size);
    assert.equal(entry.referenceWork,pin.work);
    assert.ok(entry.path.startsWith('/assets/openai/xeno-trials-v246/synth/'));
    assert.ok(['low','anti-air'].includes(entry.action));
    assert.ok(['windup','contact','recovery'].includes(entry.phase));
  }
  assert.equal(new Set(entries.map(e=>e.referenceSource.path)).size,3);
});

test('metadata is immutable and separates the project robot from two franchise adaptations', () => {
  assert.ok(Object.isFrozen(entries));
  for(const e of entries){
    assert.equal(e.visualRevision,246);assert.equal(e.canonExact,false);assert.equal(e.alphaThreshold,16);
    assert.equal(e.sourceKind,e.fighterId==='combat-synth'?'project-source-pose-adaptation':'franchise-project-pose-adaptation');
    for(const v of[e,e.referenceSource,e.referenceSource.rect,e.sourceRect,e.alphaBounds,e.supports,...e.supports])assert.ok(Object.isFrozen(v));
  }
});

test('all twelve new phases were absent from cumulative and legacy admitted V245; contacts240 stay old', () => {
  for(const e of entries){
    const prior=XENO_TRIALS_PAINTED_FRAMES_V245.filter(f=>f.fighterId===e.fighterId&&(f.variant??null)===null&&f.action===e.action&&f.phase===e.phase);
    assert.equal(prior.length,0,e.id);
    assert.equal(getXenoTrialsPaintedEntriesV245({id:e.fighterId,variant:null},getXenoTrialsArtV96(e.fighterId)).filter(f=>f.action===e.action&&f.phase===e.phase).length,0,e.id);
  }
  const old=getXenoTrialsPaintedEntriesV245({id:'combat-synth',variant:null},getXenoTrialsArtV96('combat-synth')).filter(f=>['low','anti-air'].includes(f.action)&&f.phase==='contact');
  assert.equal(old.length,2);assert.ok(old.every(f=>f.path==='/assets/openai/xeno-trials-v240/synth/combat-synth-actions.png'&&f.statureHeight===510));
  assert.ok(entries.filter(f=>f.fighterId==='combat-synth').every(f=>f.statureHeight===510&&f.phase!=='contact'));
});

test('existing native phase sampler joins new Combat Synth bookends to the unchanged contact cells', () => {
  for(const id of wanted.keys()){
    const definition=getXenoTrialsFighterV96(id),art=getXenoTrialsArtV96(id);
    const fresh=entries.filter(e=>e.fighterId===id),prior=getXenoTrialsPaintedEntriesV245({id,variant:null},art);
    for(const action of['low','anti-air']){
      const spec=getXenoTrialsAttackV147(definition,action,XENO_TRIALS_ATTACKS_V96[action]);assert.ok(spec);
      for(const[phase,age]of[['windup',spec.startup*.5],['contact',spec.startup+spec.active*.5],['recovery',spec.startup+spec.active+spec.recovery*.5]]){
        const expected=[...fresh,...prior].find(f=>f.action===action&&f.phase===phase);
        if(!expected)continue;
        const sample=sampleXenoTrialsPaintedNativePoseV240({id,variant:null,hp:definition.hp,y:0,stun:0,attack:{kind:action,age}},[...fresh,...prior],{spec,phase:'active'});
        assert.equal(sample,expected,id+'/'+action+'/'+phase);
        if(id==='combat-synth'&&phase==='contact')assert.ok(sample.path.includes('/xeno-trials-v240/'));
      }
    }
  }
});
