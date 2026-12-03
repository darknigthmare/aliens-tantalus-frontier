import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {CONFRONTATION_PORTRAITS_V192 as profiles,confrontationPortraitProfileV192 as select,
  createConfrontationPortraitPoolV192 as pool,drawConfrontationPortraitV192 as draw} from '../src/confrontation-portrait-art-v192.js';
import {drawConfrontationStageV188 as currentStage} from '../src/confrontation-ui-v188.js';
const view = p => ({...p,status:'open',citation:'A native hearing',role:'Regional office',interlocutor:'HALLORAN',
  round:0,rounds:7,ground:0,target:10,credibility:3,credibilityMax:3,pieces:[],winnable:true,last:null});
const image = () => ({complete:true,naturalWidth:1254,naturalHeight:1254});
const gradient = Object.freeze({addColorStop(){}});
const context = () => {
  const calls=[]; let depth=0;
  const ctx=new Proxy({calls,get depth(){return depth;},save(){depth++;calls.push(['save']);},restore(){depth--;calls.push(['restore']);},
    measureText(text){return{width:String(text).length*8};},createRadialGradient(){return gradient;}},
    {get(target,key){if(key in target)return target[key];return(...args)=>calls.push([key,...args]);},
      set(target,key,value){target[key]=value;calls.push(['set',key,value]);return true;}});
  return ctx;
};
test('only both exact native hearing identities and slots admit their own art',()=>{
  for(const p of profiles){assert.equal(select(view(p)),p);assert.equal(p.exact,false);assert.ok(Object.isFrozen(p));
    for(const delta of[{id:'unlisted'},{slot:'unlisted'},{portrait:'synthetic-bust'}])assert.equal(select({...view(p),...delta}),null);}
  assert.equal(select(null),null);assert.ok(Object.isFrozen(profiles));
});
test('a pending or failed image never replaces the complete native placeholder',()=>{
  for(const invalid of[{complete:false},{naturalWidth:512},{naturalHeight:512}]){
    const img={...image(),...invalid};let ready=0;const p=pool(view(profiles[0]),{makeImage:()=>img,onReady:()=>ready++});
    assert.equal(p.get(view(profiles[0])),null);img.onload();assert.equal(p.get(view(profiles[0])),null);assert.equal(ready,0);assert.equal(img.onload,null);assert.equal(img.onerror,null);
  }
  const img=image(),p=pool(view(profiles[0]),{makeImage:()=>img});img.onerror();assert.equal(p.get(view(profiles[0])),null);p.dispose();
});
test('ready portraits preserve identity, dimensions and source ownership on every frame',()=>{
  const img=image();let ready=0;const p=pool(view(profiles[0]),{makeImage:()=>img,onReady:()=>ready++});img.onload();
  assert.equal(ready,1);assert.equal(p.get(view(profiles[0])).image,img);assert.equal(p.get(view(profiles[1])),null);
  img.src='/assets/unrelated.png';assert.equal(p.get(view(profiles[0])),null);img.src=profiles[0].path;
  img.naturalWidth=1;assert.equal(p.get(view(profiles[0])),null);img.naturalWidth=1254;
  assert.equal(p.get(view(profiles[0])).profile,profiles[0]);p.dispose();assert.equal(p.get(view(profiles[0])),null);
});
test('late load or error events after closing cannot paint or retain an image handler',()=>{
  const img=image();let ready=0;const p=pool(view(profiles[0]),{makeImage:()=>img,onReady:()=>ready++});
  const lateLoad=img.onload,lateError=img.onerror;p.dispose();lateLoad();lateError();
  assert.equal(ready,0);assert.equal(img.onload,null);assert.equal(img.onerror,null);assert.equal(p.get(view(profiles[0])),null);
  assert.doesNotThrow(()=>p.dispose());
});
test('image-construction failure and unavailable Image keep rendering optional',()=>{
  assert.equal(pool(view(profiles[0]),{makeImage:()=>{throw Error('unavailable');}}).get(view(profiles[0])),null);
  assert.equal(pool(view(profiles[0]),{makeImage:()=>null}).get(view(profiles[0])),null);
  assert.equal(pool({...view(profiles[0]),id:'unknown'},{makeImage:()=>{throw Error('must not run');}}).get(view(profiles[0])),null);
});
test('accepted image drawing clips isotropically and restores Canvas state even when drawImage throws',()=>{
  for(const profile of profiles){const img=image(),p=pool(view(profile),{makeImage:()=>img});img.onload();
    const ctx=context(),v=Object.freeze(view(profile)),before=JSON.stringify(v);
    assert.equal(draw(ctx,v,p,{x:28,y:52,size:176,time:1,still:true}).path,profile.path);
    const call=ctx.calls.find(c=>c[0]==='drawImage');assert.deepEqual(call.slice(2),[0,0,1254,1254,28,52,176,176]);
    assert.equal(ctx.depth,0);assert.equal(JSON.stringify(v),before);
    ctx.drawImage=()=>{throw Error('decode failure');};assert.equal(draw(ctx,v,p,{x:28,y:52,size:176,time:1}),null);assert.equal(ctx.depth,0);
    assert.equal(draw(ctx,v,p,{x:28,y:52,size:-1,time:1}),null);p.dispose();
  }
});
test('without accepted images every historical portrait and stage draw call stays exactly unchanged',async()=>{
  const source=execFileSync('git',['show','a2066f8015412aee1cf33b98c02e26e300399d1c:src/confrontation-ui-v188.js'],{encoding:'utf8'});
  const {drawConfrontationStageV188:previousStage}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  for(const portrait of['crt-bust','core-eye','synthetic-bust','scientist-bust','unknown'])for(const reducedMotion of[false,true]){
    const v=view({...profiles[0],portrait}),oldCtx=context(),newCtx=context();
    const opts={time:1.75,reveal:.5,reducedMotion};
    assert.deepEqual(currentStage(newCtx,v,opts),previousStage(oldCtx,v,opts));
    assert.deepEqual(newCtx.calls,oldCtx.calls,portrait);assert.equal(newCtx.depth,0);
  }
});
