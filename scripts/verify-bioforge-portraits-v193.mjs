import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {BIOFORGE_PORTRAITS_V193 as profiles,bioforgePortraitProfileV193 as select,
  createBioforgePortraitPoolV193 as pool,drawBioforgePortraitV193 as draw} from '../src/bioforge-portrait-art-v193.js';
import {drawConfrontationStageV188 as currentStage} from '../src/confrontation-ui-v188.js';
import {createDefaultSave} from '../src/save.js';
import {startConfrontationV188,confrontationViewV188} from '../src/confrontation-v188.js';
const root=new URL('../',import.meta.url);
const nativeView=()=>{const save=createDefaultSave();startConfrontationV188(save,'ship-bioforge-care');return confrontationViewV188(save,'ship-bioforge-care');};
const image=()=>({complete:true,naturalWidth:1254,naturalHeight:1254});
const gradient=Object.freeze({addColorStop(){}});
function context(){let depth=0;const calls=[];return new Proxy({calls,get depth(){return depth;},save(){depth++;calls.push(['save']);},restore(){depth--;calls.push(['restore']);},
  measureText:t=>({width:String(t).length*8}),createRadialGradient:()=>gradient},{get:(target,key)=>key in target?target[key]:(...args)=>calls.push([key,...args]),set:(target,key,value)=>{target[key]=value;calls.push(['set',key,value]);return true;}});}

test('only the existing Bioforge identity and exact speaker/witness slots select their own project portraits',()=>{
  const view=nativeView();assert.ok(Object.isFrozen(profiles));
  for(const p of profiles){assert.equal(select(view,p.role),p);assert.equal(p.exact,false);assert.ok(Object.isFrozen(p));
    for(const delta of[{id:'foreign'},p.role==='speaker'?{slot:'foreign'}:{witnessSlot:'foreign'},p.role==='speaker'?{portrait:'crt-bust'}:{witnessPortrait:'crt-bust'}])assert.equal(select({...view,...delta},p.role),null);
  }
  assert.equal(select(view,'foreign'),null);assert.equal(select(null),null);
  let created=0;pool({...view,id:'foreign'},{makeImage:()=>{created++;return image();}});assert.equal(created,0);
});

test('loading is independent per role and ready images cannot borrow a foreign source, size or hearing',()=>{
  const view=nativeView(),images=[],ready=[];const p=pool(view,{makeImage:()=>{const im=image();images.push(im);return im;},onReady:q=>ready.push(q.role)});
  assert.equal(images.length,2);assert.equal(p.get(view),null);assert.equal(p.get(view,'witness'),null);
  images[0].onload();images[1].onerror();assert.deepEqual(ready,['speaker']);assert.equal(p.get(view).image,images[0]);assert.equal(p.get(view,'witness'),null);
  assert.equal(p.get({...view,id:'station-s2-cassius'}),null);
  images[0].src=profiles[1].path;assert.equal(p.get(view),null);images[0].src=profiles[0].path;
  images[0].naturalWidth=1;assert.equal(p.get(view),null);images[0].naturalWidth=1254;assert.ok(p.get(view));p.dispose();
});

test('decode failures, invalid dimensions, construction errors and absent Image preserve native availability',()=>{
  for(const invalid of[{complete:false},{naturalWidth:512},{naturalHeight:512}]){
    const images=[],view=nativeView(),p=pool(view,{makeImage:()=>{const im={...image(),...invalid};images.push(im);return im;}});
    for(const im of images)im.onload();assert.equal(p.get(view),null);assert.equal(p.get(view,'witness'),null);assert.ok(images.every(im=>im.onload===null&&im.onerror===null));p.dispose();
  }
  assert.equal(pool(nativeView(),{makeImage:()=>{throw Error('unavailable');}}).get(nativeView()),null);
  assert.equal(pool(nativeView(),{makeImage:()=>null}).get(nativeView()),null);
});

test('closing a dialog releases both image handlers and all late decode/error callbacks stay inert',()=>{
  const images=[],ready=[],view=nativeView(),p=pool(view,{makeImage:()=>{const im=image();images.push(im);return im;},onReady:q=>ready.push(q)});
  const callbacks=images.flatMap(im=>[im.onload,im.onerror]);p.dispose();for(const callback of callbacks)callback();
  assert.deepEqual(ready,[]);assert.ok(images.every(im=>im.onload===null&&im.onerror===null));assert.equal(p.get(view),null);assert.equal(p.get(view,'witness'),null);assert.doesNotThrow(()=>p.dispose());
});

test('drawing clips both exact roles, leaves the native status aperture and restores Canvas state on errors',()=>{
  const view=nativeView(),images=[],p=pool(view,{makeImage:()=>{const im=image();images.push(im);return im;}});for(const im of images)im.onload();
  const snapshot=JSON.stringify(view);
  for(const role of['speaker','witness']){const c=context(),size=role==='speaker'?176:64;assert.equal(draw(c,view,p,{x:28,y:52,size,role}).role,role);assert.equal(c.depth,0);
    const arcs=c.calls.filter(x=>x[0]==='arc');assert.equal(arcs.length,role==='speaker'?1:0);
    if(role==='speaker')assert.deepEqual(arcs[0],['arc',28+176*.6,52+176*.74,176*.028,0,Math.PI*2]);
    const bad=context();bad.drawImage=()=>{throw Error('declared raster error');};assert.equal(draw(bad,view,p,{x:28,y:52,size,role}),null);assert.equal(bad.depth,0);
  }
  assert.equal(JSON.stringify(view),snapshot);assert.equal(draw(context(),view,p,{x:NaN,y:0,size:64}),null);p.dispose();
});

test('without accepted new images every native stage call remains identical to the immutable main baseline',async()=>{
  const path='src/confrontation-ui-v188.js';let source=execFileSync('git',['show','982c2ded572e8d64decf3190c9b6442ec5317fb1:'+path],{cwd:root,encoding:'utf8'});
  source=source.replace(/from '\.\/([^']+)'/g,(_,p)=>'from '+JSON.stringify(new URL('src/'+p,root).href));
  const baseline=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  for(const id of['ship-bioforge-care','act5-halloran-quay','station-s2-cassius'])for(const language of['fr','en'])for(const reducedMotion of[false,true])for(const time of[0,1.75]){
    const save=createDefaultSave();startConfrontationV188(save,id);const view=confrontationViewV188(save,id,language),a=context(),b=context(),before=JSON.stringify(view);
    const empty=pool(view,{makeImage:()=>image()}),options={language,time,reveal:1,reducedMotion};currentStage(a,view,{...options,bioforgePortraits:empty});baseline.drawConfrontationStageV188(b,view,options);
    assert.deepEqual(a.calls,b.calls,id+'/'+language+'/'+reducedMotion+'/'+time);assert.equal(a.depth,0);assert.equal(JSON.stringify(view),before);empty.dispose();
  }
});
