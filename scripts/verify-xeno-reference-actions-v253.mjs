import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { ENEMY_REFERENCE_VARIANTS_V251 as profiles } from '../src/enemy-reference-variants-v251.js';
import { createUserCasteActorV87, drawUserCastePoseV87, updateUserCasteActorV87 } from '../src/enemy-user-pose-runtime-v87.js';
import { XENO_REFERENCE_ANIMATIONS_V252 as walk } from '../src/xeno-reference-animation-v252.js';
import { XENO_REFERENCE_ACTION_DATA_V253 as data } from '../src/xeno-reference-action-data-v253.js';
import { XENO_REFERENCE_ACTIONS_V253 as actions, createXenoReferenceActionsV253 as make, getXenoReferenceActionsV253 as action,
  drawXenoReferenceActionV253 as draw, sampleXenoReferenceActionV253 as sample, sampleXenoLabActionV253 as lab } from '../src/xeno-reference-actions-v253.js';
import { host, trialId, decoded } from './xeno-reference-runtime-host-v253.mjs';

const sha = path => createHash('sha256').update(readFileSync(new URL('..'+path,import.meta.url))).digest('hex');
const receipt = state => state.rigViewsV154.find(view=>view.side==='player')?.referenceActionV253;

test('22 intact base silhouettes and movement sheets, each with a unique, measured 12-cell lossless sheet', () => {
  assert.equal(actions.length,22);
  assert.equal(new Set(actions.map(x=>x.sha256)).size,22);
  for (const row of walk) {
    const art=getXenoTrialsArtV96(trialId(row)),sheet=action(art),image=decoded(sheet.path);
    assert.ok(sheet && sheet.frames.length===12 && Object.isFrozen(sheet.frames));
    assert.deepEqual([image.naturalWidth,image.naturalHeight],[sheet.sourceWidth,sheet.sourceHeight]);
    assert.equal(sha(sheet.path),sheet.sha256);
    assert.equal(sha(art.path),sheet.sourcePoseSha256);
    assert.equal(sha(row.path),row.sha256);
    assert.equal(action({...art,sourceWidth:art.sourceWidth-1}),null);
    assert.equal(new Set(sheet.frames.map(x=>x.id)).size,12);
    assert.equal(readFileSync(new URL('..'+sheet.path,import.meta.url)).toString('ascii',12,16),'VP8L');
  }
  for(const damage of [a=>a.slug='bad',a=>a.motionSha256='0'.repeat(64),a=>a.sourcePoseSha256='0'.repeat(64),
    a=>a.cells.pop(),a=>a.cells[0][0]=-1,a=>a.cells[0][4]=0,a=>a.cells[0]=a.cells[1],a=>a.width=9999]){
    const a=structuredClone(data[0]);damage(a);assert.throws(()=>make(a),/Invalid V253/);
  }
});
test('264 cells at both facings use a single scale, preserved anchor, valid extent and floor',()=>{
  let calls=0;
  for (const row of walk) {
    const art=getXenoTrialsArtV96(trialId(row)),sheet=action(art),image=decoded(sheet.path),images=new Map([[sheet.path,image]]);
    const height=art.sourceHeight, visible=art.alphaBounds[3]-art.alphaBounds[1];
    const pose={x:500,y:365,height,floor:450,anchor:'opaque-bottom'};
    assert.equal(draw(null,art,new Map(),{index:2},pose),false);
    assert.equal(draw(null,art,new Map([[sheet.path,{...image,naturalWidth:1}]]),{index:2},pose),false);
    for(const frame of sheet.frames) {
      let depth=0;
      const ctx={save(){depth++;},restore(){depth--;},scale(x,y){assert.equal(Math.abs(x),1);assert.equal(y,1);},
        translate(x,y){assert.equal(x,500);assert.ok(y===365||y===450);},
        drawImage(sheetImage,...args){
          calls++;assert.equal(sheetImage,image);assert.deepEqual(args.slice(0,4),frame.rect);
          assert.ok(Math.abs(args[6]/args[2]-args[7]/args[3])<1e-8);
          assert.ok(Math.abs(args[6]/args[2]-visible/sheet.stature)<1e-8);
        }};
      const pair=[-1,1].map(facing=>draw(ctx,art,images,{index:frame.index,drop:frame.index===11?1:0},{...pose,facing}).referenceActionV253.bounds);
      assert.equal(depth,0);assert.ok(Math.abs(pair[0].left+pair[1].right-1000)<1e-6);
      for(const b of pair) {
        assert.ok(b.left>=500-sheet.extent*visible-1e-6 && b.right<=500+sheet.extent*visible+1e-6);
        assert.equal(b.bottom,frame.index===11?450:365);
        assert.ok(b.top>=b.bottom-visible-1e-6, row.slug+' '+frame.id);
      }
    }
  }
  assert.equal(calls,528);
});
test('simulation time determines attack, block, wound and landing. Air descent is not a guard',()=>{
  const spec={startup:.2,active:.1,recovery:.2};
  const attack=(age,reducedMotion=false)=>sample({attack:{age}},{spec,reducedMotion})?.index;
  assert.deepEqual([-.1,0,.15,.2,.29,.31,.50,NaN].map(x=>attack(x)),[undefined,0,1,2,2,3,undefined,undefined]);
  assert.equal(attack(.15,true),0);
  assert.equal(sample({y:50,guard:true}),null);
  for(const [state,actor,a,b] of [['guard',{guard:true},4,5],['hurt',{hitFlash:.1},6,7]]) {
    assert.equal(sample(actor,{cue:{state,progress:0}}).index,a);
    assert.equal(sample(actor,{cue:{state,progress:.9}}).index,b);
    assert.equal(sample(actor,{cue:{state,progress:0},reducedMotion:true}).index,b);
  }
  const dead={hp:0,attack:{age:0},guard:true,stun:1};
  const ko=[0,.25,.5,.75,1].map(progress=>sample(dead,{cue:{state:'ko',progress}}));
  assert.deepEqual(ko.map(p=>p.index),[8,9,10,11,11]);assert.equal(ko[0].drop,0);assert.equal(ko[4].drop,1);
  assert.deepEqual(sample(dead,{cue:{state:'ko',progress:0},reducedMotion:true}),ko[4]);
  assert.deepEqual([{attackWindupClock:.2},{attackWindupClock:.05},{attacking:true},{attackAnimationClock:.1},
    {v52HurtClock:.14,attacking:true},{hurtClock:.02}].map(actor=>lab(actor,false).index),[0,1,2,3,6,7]);
});
test('real local inputs select every action atlas, unblock ground guards and select the three aerial dives',async()=>{
  for (const row of walk) {
    const h=host(trialId(row));await h.start();
    try{
      const sheet=action(getXenoTrialsArtV96(trialId(row)));
      assert.ok(h.loaded.has(sheet.path));
      const flight=row.kind==='flight',code=flight?'KeyL':'KeyK',poses=new Set();
      h.key(code);
      for(let i=0;i<180;i++){
        h.frames();if(i===0)h.key(code,false);
        const state=h.state(),view=receipt(state);
        if(view) {
          poses.add(view.index); assert.equal(view.path,sheet.path);
          assert.ok(h.draws.some(call=>call.path===sheet.path && call.args.slice(0,4).every((n,j)=>n===sheet.frames[view.index].rect[j])));
          if(i===2){h.runtime.pause();h.frames(20);assert.deepEqual(receipt(h.state()),view);h.runtime.resume();}
        }
        if(!state.fighters[0].attack&&i>8)break;
      }
      assert.deepEqual([...poses],[0,1,2,3],row.slug);
      if(flight)assert.ok(h.state().events.some(e=>e.kind==='air-dive-v252'));
      else {
        const block=new Set();h.key('KeyS');
        for(let i=0;i<30;i++){h.frames();const pose=receipt(h.state());if(pose)block.add(pose.index);}
        h.key('KeyS',false);h.frames(4);
        assert.deepEqual([...block],[4,5],row.slug);
        assert.equal(receipt(h.state()),undefined);
      }
    }finally{h.runtime.stop();}
  }
});
test('real P2 attacks trigger the two wound and four knockout poses before the body settles',async()=>{
  const h=host(trialId(walk.find(a=>a.kind==='servo')));await h.start();
  try{
    h.key('ArrowLeft');const seen=new Set();
    for(let i=0;i<4800;i++){
      if(i%90===0)h.key('Numpad2');
      if(i%90===1)h.key('Numpad2',false);
      h.frames();const pose=receipt(h.state());if(pose)seen.add(pose.index);
      if(seen.has(11))break;
    }
    assert.ok(h.state().fighters[0].hp<=0);
    assert.deepEqual([...seen].sort((a,b)=>a-b),[6,7,8,9,10,11]);
  }finally{h.runtime.stop();}
});
test('a neutral of the wrong size fails admission even when a motion sheet is valid',async()=>{
  const h=host(trialId(walk[0]),{badBody:true});
  try{assert.equal(await h.runtime.start(),false);}
  finally{h.runtime.stop();}
});

test('BIOFORGE resolves a single close impact after the four visible attack beats. All 22 can flinch and fall',()=>{
  for (const profile of profiles) {
    const actor=createUserCasteActorV87({profileId:profile.id,id:'lab'},700);
    actor.x=600;
    if(profile.locomotion==='flying')actor.y-=80;
    const player={alive:true,x:actor.x-20,y:actor.y+actor.h/2-36,w:32,h:72};
    if(profile.locomotion!=='flying')player.y=actor.groundY-player.h;
    const hits=[],engine={player,groundY:700,damagePlayer(target,amount){assert.equal(target,player);hits.push(amount);}};
    const original=decoded(profile.path),sheet=action(profile),atlas=decoded(sheet.path);
    const images=new Map([[sheet.path,atlas]]),poses=new Set();
    let ground,frame;
    const ctx={save(){},restore(){},translate(x,y){ground=y;},scale(){},drawImage(image,...args){
      assert.equal(image,atlas);
      frame=sheet.frames.find(f=>f.rect.every((n,i)=>n===args[i]))?.index;
      assert.ok(Number.isInteger(frame));
    }};
    const render=collapseV253=>{
      assert.equal(drawUserCastePoseV87(ctx,actor,original,{imageStore:images,collapseV253}),true);
      return frame;
    };
    actor.attackClock=0;
    for(let i=0;i<30;i++){
      updateUserCasteActorV87(engine,actor,1/60);
      poses.add(render());
      if(i<14)assert.deepEqual(hits,[]);
      if(actor.attacking)assert.equal(frame,2);
    }
    assert.deepEqual(hits,[actor.damage],profile.basename);
    assert.deepEqual([...poses],[0,1,2,3],profile.basename);
    actor.v52HurtClock=.15;assert.equal(render(),6);
    actor.v52HurtClock=.06;assert.equal(render(),7);
    actor.alive=false;
    assert.deepEqual([0,.25,.5,1].map(render),[8,9,10,11]);
    assert.ok(Math.abs(ground-700)<1e-6,profile.basename);
  }
});
test('leaving range, blocking the path or staggering the attacker cancels a laboratory lunge and forces a fresh warning',()=>{
  const profile=profiles.find(p=>p.basename==='xeno-serpentine');
  for(const reason of ['movement','wall','stagger']){
    const actor=createUserCasteActorV87({profileId:profile.id,id:'lab'},700);
    const player={alive:true,x:80,y:628,w:32,h:72};
    let wall=false,hits=0;
    const engine={player,damagePlayer(){hits++;},enemyMeleePathClearV64:()=>!wall};
    const step=count=>{for(let i=0;i<count;i++)updateUserCasteActorV87(engine,actor,1/60);};
    actor.attackClock=0;step(12);assert.ok(actor.attackWindupClock>0);
    if(reason==='movement')player.x+=300;
    if(reason==='wall')wall=true;
    if(reason==='stagger')actor.staggerClock=.1;
    step(3);
    assert.equal(hits,0);assert.equal(actor.attackWindupClock,0);
    player.x=80;wall=false;actor.staggerClock=0;
    step(1);assert.equal(actor.attackWindupClock,.22);
    step(12);assert.equal(hits,0);
    step(4);assert.equal(hits,1);
  }
});
