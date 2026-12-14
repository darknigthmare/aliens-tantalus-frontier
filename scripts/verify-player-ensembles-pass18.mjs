import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { SQUAD_CREW_ART_SLOTS_V188, SQUAD_CREW_LIKENESS_V188, squadCrewIdentityPainterV188 } from '../src/squad-crew-likeness-v188.js';
import { SQUAD_CREW_PROFILES_PASS18 as profiles, SQUAD_CREW_SHEETS_PASS18 as sheets } from '../src/squad-crew-profiles-pass18.js';
import { verifyPublicPlayerEnsemblesPass18, publicPlayerEnsemblesPathAdmissionPass18 as admit } from './public-player-ensembles-pass18.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const people = Object.values(SQUAD_CREW_LIKENESS_V188);
const read = path => readFile(new URL('..' + path, import.meta.url));
const hash = data => createHash('sha256').update(data).digest('hex');

test('PASS18 squad heads and jackets use 8 pinned RGBA sheets, 32 distinct slices and the original slot IDs', async () => {
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass18(root, {strict:true}), { originals:8, approved1to1:0 });
  assert.equal(sheets.length,8);
  assert.equal(new Set(sheets.map(s => s.sha256)).size,8);
  assert.equal(people.length,16);
  assert.deepEqual(people.map(p => p.slug),Object.keys(profiles));
  assert.equal(SQUAD_CREW_ART_SLOTS_V188.filter(s => s.status==='adapted-art-pass18').length,32);
  assert.equal(SQUAD_CREW_ART_SLOTS_V188.filter(s => s.status==='adapted-art-pass19').length,32);
  assert.equal(SQUAD_CREW_ART_SLOTS_V188.filter(s => s.status==='awaiting-final-art').length,0);
  for (const sheet of sheets) {
    const path = sheet.path.slice(1);
    assert.equal(admit(path,{built:true}), true);
    assert.equal(admit(path+'.bak'),false);
    assert.equal(hash(await read(sheet.path)),sheet.sha256);
    const parts = [];
    for (const look of people) for (const kind of ['head','torso']) {
      const part = profiles[look.slug][kind];
      if (part.sheet !== sheet) continue;
      const slot = SQUAD_CREW_ART_SLOTS_V188.find(s => s.id===look.slots[kind]);
      assert.equal(slot.imageKey,sheet.imageKey);
      assert.equal(slot.path,sheet.path);
      assert.equal(slot.status,'adapted-art-pass18');
      assert.ok(Object.isFrozen(part) && Object.isFrozen(part.origin));
      assert.ok(part.x>=0 && part.y>=0 && part.x+part.width<=sheet.width && part.y+part.height<=sheet.height);
      for (const p of [part.origin,part.end]) {
        assert.ok(p.x>=part.x && p.x<part.x+part.width && p.y>=part.y && p.y<part.y+part.height);
      }
      for (const other of parts) {
        assert.ok(other.x+other.width<=part.x || other.y+other.height<=part.y ||
          part.x+part.width<=other.x || part.y+part.height<=other.y);
      }
      parts.push(part);
    }
    assert.equal(parts.length,4);
  }
});

function recorder() {
  const draws=[];
  const ctx = {draws, depth:0, lines:0,
    save(){ this.depth++; }, restore(){ this.depth--; },
    transform(...m){ this.matrix=m; },
    drawImage(image,...args){ draws.push({matrix:this.matrix,image,args}); },
    beginPath(){ this.lines++; }, moveTo(){}, lineTo(){}, closePath(){}, arc(){}, fill(){}, stroke(){} };
  return ctx;
}
function fixture(facing,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(x,y)=>({x:100+facing*(x*c-y*s),y:80+x*s+y*c});
  return {facing,scale:.5,ear:p(0,-6),nose:p(6,-5.6),neck:p(0,0),near:p(-6,5),far:p(5,5),waist:p(0,31),belt:p(-2,32)};
}

test('PASS18 sheets load on demand once each, with per-part fallback and rigid anchors in both directions', t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'Image');
  t.after(()=>{ if(old) Object.defineProperty(globalThis,'Image',old); else delete globalThis.Image; });
  const requests=[];
  globalThis.Image=class {
    constructor(){ this.complete=false; requests.push(this); }
  };
  const pose=fixture(1,0);
  function pair(look,g) {
    const painter=squadCrewIdentityPainterV188(look), ctx=recorder();
    assert.equal(painter.drawTorso(ctx,g),true);
    assert.equal(painter.drawHead(ctx,g),true);
    assert.equal(ctx.depth,0);
    return {ctx,used:painter.images};
  }
  for(const look of people) {
    const {ctx,used}=pair(look,pose);
    assert.ok(ctx.lines>10);assert.deepEqual(used,{});assert.equal(ctx.draws.length,0);
  }
  assert.equal(requests.length,8);
  assert.deepEqual(requests.map(o=>o.src).sort(),sheets.map(o=>o.path).sort());
  for(const image of requests) Object.assign(image,{complete:true,naturalWidth:1254,naturalHeight:1254});
  const first=requests.find(o=>o.src.includes('crew-01'));
  first.naturalWidth=0;
  assert.deepEqual(pair(people[0],pose).used,{torso:'squad-pass18:jackets-01'});
  first.naturalWidth=1253;
  assert.deepEqual(pair(people[0],pose).used,{torso:'squad-pass18:jackets-01'});
  first.naturalWidth=1254;
  let count=0, error=0;
  for(const look of people) for(const facing of [-1,1]) for(let tick=0;tick<60;tick++){
    const g=fixture(facing,.25*Math.sin(tick*Math.PI/30));
    if(tick%2)g.belt=null;
    const prior=structuredClone(g);
    const {ctx,used}=pair(look,g);
    assert.deepEqual(g,prior);
    assert.equal(ctx.draws.length,2);
    for(const [i,kind] of ['torso','head'].entries()){
      const part=profiles[look.slug][kind];
      const {image,matrix:[a,b,c,d,x,y],args}=ctx.draws[i];
      assert.equal(image.src,part.sheet.path);
      assert.equal(used[kind],part.sheet.imageKey);
      assert.deepEqual(args,[part.x,part.y,part.width,part.height,part.x-part.origin.x,part.y-part.origin.y,part.width,part.height]);
      assert.equal(Math.sign(a*d-b*c),facing);
      const [base,tip]=kind==='head'?[g.ear,g.nose]:[g.neck,g.belt||g.waist];
      assert.equal(x,base.x);assert.equal(y,base.y);
      const dx=part.end.x-part.origin.x,dy=part.end.y-part.origin.y;
      error=Math.max(error,Math.hypot(a*dx+c*dy+x-tip.x,b*dx+d*dy+y-tip.y));
      if (kind==='head')assert.equal(Math.hypot(a,b),Math.hypot(c,d));
    }
    count++;
  }
  assert.ok(error<1e-9);assert.equal(count,1920);assert.equal(requests.length,8);
  t.diagnostic(`${count} moving poses, ${count*2} registered parts, worst anchor drift ${error} px.`);
});

test('PASS18 records the 16 original project references and distinguishes each open uniform and prior refusal', async () => {
  const report = JSON.parse(await read('/docs/development/PLAYER_ENSEMBLES_PASS18_20261214.json'));
  assert.equal(report.approved1to1,0);
  assert.equal(report.history.complete,27);
  assert.equal(report.history.incomplete,4);
  assert.equal(report.history.open.length,4);
  const prior = JSON.parse(await read('/docs/development/BIBLES_CONTINUATION_PASS17_20261214.json'));
  const refusals = Object.values(prior).find(value => Array.isArray(value?.refusals)).refusals;
  assert.deepEqual(report.refusals.map(r=>r.id),refusals.map(r=>r.id));
  assert.equal(report.assets.length,8);
  const references = new Set();
  for (const [i, asset] of report.assets.entries()) {
    const sheet = sheets[i];
    assert.equal('/'+asset.path,sheet.path);
    assert.equal(asset.sha256,sheet.sha256);
    assert.equal(asset.members.length,4);
    assert.equal(asset.slot,i<4?'head':'torso');
    for(const [j, member] of asset.members.entries()) {
      assert.equal(member.slug, people[(i%4)*4+j].slug);
      assert.equal(member.source,'assets/openai/sprites/normalized/npcs/'+member.slug+'-locomotion-sheet.png');
      assert.equal(hash(await read('/'+member.source)),member.sha256);
      references.add(member.sha256);
    }
  }
  assert.equal(references.size,16);
  assert.equal(report.browser.captures,24);
  assert.equal(new Set(Object.values(report.browser.examples)).size,24);
  assert.equal(report.browser.errors,0);
});
