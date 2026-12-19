import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { SQUAD_CREW_ART_SLOTS_V188 as slots, SQUAD_CREW_LIKENESS_V188, squadCrewIdentityPainterV188 } from '../src/squad-crew-likeness-v188.js';
import { SQUAD_CREW_LIMBS_PASS19 as limbs, SQUAD_CREW_SHEETS_PASS19 as sheets } from '../src/squad-crew-limbs-pass19.js';
import { verifyPublicPlayerEnsemblesPass19, publicPlayerEnsemblesPathAdmissionPass19 as admit } from './public-player-ensembles-pass19.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const people = Object.values(SQUAD_CREW_LIKENESS_V188);
const read = path => readFile(new URL('../' + path, import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('Q-M5: eight RGBA sheets supply 112 distinct pieces and join the 32 existing slots', async () => {
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass19(root,{strict:true}),{originals:8,approved1to1:0});
  assert.deepEqual(Object.keys(limbs),people.map(p=>p.slug));
  assert.equal(slots.length,64);
  assert.equal(new Set(slots.map(s=>s.id)).size,64);
  assert.equal(slots.filter(s=>s.status==='adapted-art-pass18').length,32);
  assert.equal(slots.filter(s=>s.status==='adapted-art-pass19').length,32);
  assert.equal(new Set(sheets.map(s=>s.sha256)).size,8);
  const pieces=[];
  for (const sheet of sheets) {
    assert.equal(admit(sheet.path.slice(1),{built:true}),true);
    assert.equal(admit(sheet.path.slice(1)+'.bak'),false);
    const rows=[];
    for (const look of people) for (const family of ['arms','legs']) {
      const parts=limbs[look.slug][family];
      if (parts.sheet!==sheet) continue;
      const slot=slots.find(s=>s.id===look.slots[family]);
      assert.equal(slot.path,sheet.path);
      assert.equal(slot.imageKey,sheet.imageKey);
      rows.push(look.slug);
      for (const key of family==='arms'?['upper','fore','grip','service']:['thigh','shin','boot']) {
        const p=parts[key];
        assert.ok(Object.isFrozen(p) && p.x>=0 && p.y>=0 && p.x+p.width<=sheet.width && p.y+p.height<=sheet.height);
        for (const q of pieces) if (q.sheet===sheet) {
          assert.ok(p.x+p.width<=q.x||q.x+q.width<=p.x||p.y+p.height<=q.y||q.y+q.height<=p.y);
        }
        pieces.push({sheet,...p});
      }
    }
    assert.equal(rows.length,4);
  }
  assert.equal(pieces.length,112);
});

function recorder() {
  return { depth:0, draws:[], lines:0, save(){this.depth++},restore(){this.depth--},
    transform(...m){this.m=m},drawImage(image,...args){this.draws.push({m:this.m,image,args})},
    beginPath(){this.lines++},moveTo(){},lineTo(){},stroke(){},fill(){},closePath(){},arc(){} };
}
test('Q-M5: painted sleeves and boots meet the joint and sole anchors, mirrored and rolling, with per-sheet fallback', t => {
  const old=Object.getOwnPropertyDescriptor(globalThis,'Image');
  t.after(()=>{if(old)Object.defineProperty(globalThis,'Image',old);else delete globalThis.Image});
  const requests=[];
  globalThis.Image=class {constructor(){this.complete=false;requests.push(this)}};
  const p=(x,y)=>({x,y});
  const arm={from:p(20,5),to:p(15,24),width:7,kind:'upper',side:'near',facing:1};
  const leg={hip:p(0,0),knee:p(10,20),ankle:p(0,40),heel:p(-5,45.5),toe:p(11.5,45.5)};
  const grouped={legs:{near:leg,far:leg},facing:1,scale:.5};
  for (const look of people) {
    const painter=squadCrewIdentityPainterV188(look),c=recorder();
    assert.equal(painter.sleeveInFront(),false);
    painter.drawArm(c,arm); painter.drawLegs(c,grouped);
    assert.ok(c.lines>10);assert.deepEqual(painter.images,{});assert.equal(c.draws.length,0);
  }
  assert.equal(requests.length,8);
  const ready=image=>{
    const sheet=sheets.find(s=>s.path===image.src);
    Object.assign(image,{complete:true,naturalWidth:sheet.width,naturalHeight:sheet.height});
  };
  requests.forEach(ready);
  const first=requests.find(i=>i.src.endsWith('arms-01.png'));
  for (const width of [0,first.naturalWidth+1]) {
    first.naturalWidth=width;
    const painter=squadCrewIdentityPainterV188(people[0]),c=recorder();
    painter.drawArm(c,arm); painter.drawLegs(c,grouped);
    assert.deepEqual(painter.images,{legs:'squad-pass19:legs-01'});
    assert.equal(c.draws.length,6);
  }
  ready(first);
  let worst=0,poses=0,painted=0;
  function verify(draw,part,from,to,facing,shoe=false){
    const {m:[a,b,c,d,x,y],args}=draw;
    assert.equal(Math.sign(a*d-b*c),facing);
    const at=(u,v,target)=>{const dx=u+args[4]+2,dy=v+args[5]+2;
      worst=Math.max(worst,Math.hypot(a*dx+c*dy+x-target.x,b*dx+d*dy+y-target.y));};
    if (shoe){at(0,part.h,from);at(part.w,part.h,to)}
    else {at(part.originX,part.originY,from);at(part.originX,part.endY,to)}
    assert.deepEqual(args.slice(0,4),[part.x,part.y,part.width,part.height]);
    painted++;
  }
  for(const look of people)for(const f of [-1,1])for(let tick=0;tick<60;tick++){
    const angle=tick*Math.PI/30,roll=Math.sin(angle)*.8;
    const at=(x,y)=>p(100+f*(Math.cos(roll)*x-Math.sin(roll)*y)*.5,80+(Math.sin(roll)*x+Math.cos(roll)*y)*.5);
    const active={hip:at(-3,-78),knee:at(16+10*Math.cos(angle),-40),ankle:at(0,0),heel:at(-10,11),toe:at(23,11)};
    const painter=squadCrewIdentityPainterV188(look),ctx=recorder(),{arms,legs}=limbs[look.slug];
    const geometry={legs:{near:active,far:active},scale:.5,facing:f};
    const prior=structuredClone(geometry);
    painter.drawLegs(ctx,geometry);
    assert.deepEqual(prior,geometry);
    for(const [i,side] of ['far','near'].entries()){
      verify(ctx.draws[i*3],legs.shin,active.knee,active.ankle,f);
      verify(ctx.draws[i*3+1],legs.thigh,active.hip,active.knee,f);
      verify(ctx.draws[i*3+2],legs.boot,active.heel,active.toe,f,true);
      for(const type of ['upper','fore',tick%2?'service':'grip']){
        const kind=['service','grip'].includes(type)?'hand':type;
        const from=at(-8,-70),to=at(12,-40);
        painter.drawArm(ctx,{side,kind,type,from,to,width:6,facing:f});
        verify(ctx.draws.at(-1),arms[type],from,to,f);
      }
    }
    assert.equal(ctx.depth,0); assert.equal(ctx.draws.length,12);
    assert.deepEqual(painter.images,{legs:legs.sheet.imageKey,arms:arms.sheet.imageKey});
    poses++;
  }
  assert.equal(requests.length,8);assert.equal(poses,1920);assert.equal(painted,23040);assert.ok(worst<1e-9);
  t.diagnostic(JSON.stringify({poses,painted,worst}));
});

test('Q-M5: the committed receipt ties both layers of each uniform to the same supplied crew atlas',async()=>{
  const report=JSON.parse(await read('docs/development/PLAYER_ENSEMBLES_PASS19_20261214.json'));
  const prior=JSON.parse(await read('docs/development/PLAYER_ENSEMBLES_PASS18_20261214.json'));
  assert.equal(report.approved1to1,0);
  assert.equal(report.squad.before.adapted,prior.squad.adapted);
  assert.equal(report.squad.added,32);
  assert.equal(report.squad.adapted,slots.length);
  assert.equal(report.squad.awaitingFinalArt,0);
  assert.equal(report.assets.length,8);
  for (const [i,item] of report.assets.entries()){
    assert.equal('/'+item.path,sheets[i].path);
    assert.equal(item.sha256,sheets[i].sha256);
    assert.deepEqual(item.members,prior.assets[i].members);
    for(const member of item.members)assert.equal(hash(await read(member.source)),member.sha256);
  }
  assert.equal(report.browser.captures,40);
  assert.equal(report.browser.errors,0);
});
