import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HUB_DECKS } from '../src/hub-game.js';
import { HUB_ANNEX_BY_ID_V137 } from '../src/hub-annex-registry-v137.js';
import { HUB_DECOR_ASSETS_V194 } from '../src/tantalus-decor-runtime-v194.js';
import { HUB_DECOR_ENVELOPE_ASSETS_V195, getHubDecorEnvelopePlanV195, paintHubDecorEnvelopeV195, paintHubDecorMetalV195, paintHubDecorElevatorCabinV195 } from '../src/hub-decor-envelopes-v195.js';
import { drawHubElevatorDoorV142 } from '../src/hub-elevator-interior-v142.js';
import { drawHubBulkheadDepthV134, hubBulkheadDepthGeometryV134 } from '../src/hub-bulkhead-depth-v134.js';
const images=new Map([...HUB_DECOR_ASSETS_V194,...HUB_DECOR_ENVELOPE_ASSETS_V195].map(a=>[a.path,{complete:true,naturalWidth:a.width,naturalHeight:a.height}]));
const context=()=>{const calls=[];return{calls,ctx:new Proxy({}, {get:(_,key)=>(...args)=>{calls.push({key,args});if(key==='measureText')return{width:80};}})};};
const overlap=(a,b)=>a.x<b.x+b.w-1e-7&&a.x+a.w>b.x+1e-7&&a.y<b.y+b.h-1e-7&&a.y+a.h>b.y+1e-7;
const room=id=>HUB_DECKS.flatMap(d=>d.rooms).find(r=>r.id===id)||{...HUB_ANNEX_BY_ID_V137[id],xStart:0};
test('ten real living and special envelopes preserve every glass hole in emitted paint, at a constant human module scale',()=>{
  for(const id of ['crew-quarters','personal-refuge','frontier-civil-counter','bridge','flight-control-cockpit','mess','galley-service','animal-care','dropship-hangar','proving-ground']){
    const r=room(id),before=structuredClone(r),{ctx}=context(),p=paintHubDecorEnvelopeV195(ctx,images,r,r.xStart||0);
    assert.ok(p?.nativeReady,id);assert.deepEqual(r,before);assert.equal(p.materialVersion,195);
    for(const tile of p.nativeTiles){assert.equal(tile.scaleX,tile.scaleY);assert.ok(tile.target.h<=190+1e-6);for(const h of p.apertures)assert.equal(overlap(tile.target,h),false,id);}
    for(const target of p.paintRegions)for(const h of p.apertures)assert.equal(overlap(target,h),false,id);
  }
  assert.ok(getHubDecorEnvelopePlanV195(room('personal-refuge')).apertures.length>0);
  assert.ok(getHubDecorEnvelopePlanV195(room('bridge')).apertures.length>0);
});
test('translated habitat modules move once and pending or wrong-size images leave the existing painter in charge',()=>{
  const r=room('mess'),p=paintHubDecorEnvelopeV195(context().ctx,images,r,r.xStart),offset=733;
  const q=paintHubDecorEnvelopeV195(context().ctx,images,{...r,xStart:r.xStart+offset},r.xStart+offset);
  p.nativeTiles.forEach((t,i)=>{assert.ok(Math.abs(q.nativeTiles[i].target.x-t.target.x-offset)<1e-6);assert.ok(Math.abs(q.nativeTiles[i].source.x-t.source.x)<1e-6);});
  for(const bad of [new Map(),new Map([[HUB_DECOR_ENVELOPE_ASSETS_V195[0].path,{complete:true,naturalWidth:1,naturalHeight:1}]])]){
    const {ctx,calls}=context();assert.equal(paintHubDecorEnvelopeV195(ctx,bad,r),null);assert.equal(calls.length,0);
  }
});
test('cabin lining is clipped to the native aperture before native rails, controls and moving leaves',()=>{
  const {ctx,calls}=context(),lift={complete:true,naturalWidth:187,naturalHeight:191},bounds={x:300,y:468,w:187*156/191,h:156};
  let first=-1,last=-1;const p=drawHubElevatorDoorV142(ctx,lift,bounds,.7,{materialPainter:(c,m)=>{first=calls.length;const receipt=paintHubDecorElevatorCabinV195(c,images,m);last=calls.length;return receipt;}});
  assert.ok(p.materialV195);assert.ok(first>0&&last>first);assert.deepEqual(p.materialV195.bounds,p.opening);
  assert.equal(calls.at(-2).key,'restore');assert.ok(calls.slice(last).filter(c=>c.key==='drawImage').length===2);
});
test('transverse skins consume the exact thin or oblique native face before live state and destination text',()=>{
  const door={id:'reviewed-bulkhead',x:1280,progress:.2,destinationLabel:'TEST',locked:false};
  for(const presentationMode of ['2d','2.5d']){const {ctx,calls}=context(),requests=[];const before=structuredClone(door);
    assert.ok(drawHubBulkheadDepthV134(ctx,door,{phase:'front',presentationMode,playerCenterX:1280,materialPainter:(c,r)=>{requests.push(r);return paintHubDecorMetalV195(c,images,r);}}));
    const geometry=hubBulkheadDepthGeometryV134(door,{presentationMode}),leaf=requests.find(r=>r.role==='transverse-leaf');assert.ok(leaf);
    if(presentationMode==='2d')assert.deepEqual(leaf.bounds,{x:1272,y:426,w:16,h:geometry.leafHeight});else assert.deepEqual(leaf.polygon,geometry.leafPolygon);
    assert.deepEqual(door,before);const text=calls.findLastIndex(c=>c.key==='fillText');assert.ok(text>calls.findLastIndex(c=>c.key==='drawImage'));
  }
});
