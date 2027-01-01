import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ROOMS, exitsFor} from '../modules/aliens-1986/v114/src/operation-scenes-v114.mjs';
import {createSession,currentWorld,importSession,exportSession} from '../modules/aliens-1986/v114/src/operation-v114.mjs';
import {hatchBox} from '../modules/aliens-1986/v114/src/contact-v114.mjs';
import {doorFrameFixturesV129} from '../modules/aliens-1986/v129/qa/door-frame-fixtures-v129.mjs';
import {frameLayoutV132,internalFrameV132,linkFrameV132,installFramesV132} from '../modules/aliens-1986/v132/raster-frames-v132.mjs';
import {FRAME_ASSETS_V132 as assets} from '../modules/aliens-1986/v132/frame-assets-v132.mjs';
import {ALIENS1986_RASTER_ASSET_PINS_V132 as pins,publicAliens1986DlcPathAdmission} from './public-aliens1986-dlc-admissions.mjs';
import {renderAliens1986RasterV116,parseAliens1986RegistryV116} from './derive-aliens1986-raster-v116.mjs';
const file = path=>readFile(new URL('../'+path,import.meta.url));
const digest = bytes=>createHash('sha256').update(bytes).digest('hex');
const project = ({x,z})=>({x:x-41,y:265+z*.86});
const inspect = roomId=>createSession({mode:'inspection',roomId});
const status = (s,e)=>({
  structural:s.engineering.links[e.linkId],
  linkOpen:s.contacts.links[e.linkId].open,opening:false
});

test('V132 reuses exactly the nine reviewed PR92 originals with unchanged source hashes and alpha bounds',async()=>{
  assert.equal(assets.length,9);
  assert.deepEqual(pins,assets.map(({path,sha256})=>({path,sha256})));
  assert.equal(new Set(pins.map(a=>a.path)).size,9);
  assert.ok(Object.isFrozen(pins)&&pins.every(Object.isFrozen));
  for(const a of pins)assert.equal(publicAliens1986DlcPathAdmission(a.path,{built:true}),true);
  assert.equal(publicAliens1986DlcPathAdmission('assets/story/aliens1986-pass16/unreviewed.png'),false);
  assert.equal(new Set(assets.map(a=>a.sha256)).size,9);
  for(const a of assets){
    assert.equal(a.path,'assets/story/aliens1986-pass16/'+a.id+'.png');
    const bytes=await file(a.path);
    assert.equal(digest(bytes),a.sha256);
    assert.equal(bytes.length,a.bytes);
    assert.equal(digest(await file(a.source)),a.sourceSha256);
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20),bytes[25]],[1024,1536,6]);
    const [x,y,r,b]=a.bbox;
    assert.ok(x>=0&&y>=0&&x<r&&y<b&&r<=a.width&&b<=a.height);
  }
});


function geometry(id,box){
  const a=assets.find(x=>x.id===id);
  assert.ok(a,id);
  const {pieces,aperture:[x,y,width,height]}=frameLayoutV132(a,box,project);
  assert.ok(pieces.length);
  assert.deepEqual([x,y,width],[box.x-42,265+box.z*.86-box.h-1,box.w+2]);
  for(const [l,t,sw,sh,dx,dy,dw,dh] of pieces){
    assert.ok([l,t,sw,sh,dx,dy,dw,dh].every(Number.isFinite));
    assert.ok(dw>0&&dh>0&&Math.abs(dw/sw-dh/sh)<1e-8);
    assert.ok(l>=0&&t>=0&&l+sw<=a.width&&t+sh<=a.height+.001);
    if(id.startsWith('rail'))assert.ok(dx+dw<=x+.001||dx>=x+width-.001);
    else assert.ok(dx<x&&dy<y&&dx+dw>x+width&&dy+dh>y+height-1);
  }
}

test('40 link faces in inspection and 25 native doors keep shared geometry on open and closed states',()=>{
  const counts={};
  function count(id){counts[id]=(counts[id]||0)+1;}
  for(const room of ROOMS){
    const s=inspect(room.id),w=currentWorld(s);
    for(const d of w.scene.doors){
      for(const open of [true,false]){
        w.doors[d.id].open=open;
        assert.equal(internalFrameV132(d,w,s),'rail-intact');
        geometry('rail-intact',d);
      }
      count('internal');
      assert.equal(internalFrameV132({...d},w,s),null);
      const x=d.x;d.x+=1;assert.equal(internalFrameV132(d,w,s),null);d.x=x;
    }
    for(const e of exitsFor(room.id)){
      const box=hatchBox(e),state=status(s,e),id=linkFrameV132(box,state,w,s);
      count(id||'earlier');
      if(id)geometry(id,box);
      assert.equal(linkFrameV132({...box,z:box.z+1},state,w,s),null);
      assert.equal(linkFrameV132(box,{...state,structural:{...state.structural}},w,s),null);
      assert.equal(linkFrameV132(box,state,{...w},s),null);
      assert.equal(linkFrameV132(box,{...state,opening:true},w,s),null);
    }
  }
  assert.deepEqual(counts,{internal:25,'rail-intact':30,'frame-reverse':3,earlier:7});
});

test('one native breach is retained by the V114 export and import, earlier surfaces stay distinct',()=>{
  const fixtures=doorFrameFixturesV129().filter(a=>a.name.startsWith('hadley-'));
  const selected=[];
  for(const row of fixtures){
    const {session:s,ok}=importSession(row.state);
    assert.equal(ok,true);
    const e=exitsFor(s.roomId).find(x=>x.id===row.exitId),w=currentWorld(s);
    const state=status(s,e);
    state.opening=s.action?.kind==='link-open' && s.action.id===e.id;
    const before=exportSession(s);
    const id=linkFrameV132(hatchBox(e),state,w,s);
    if(id)selected.push([row.name,id]);
    assert.deepEqual(exportSession(s),before);
  }
  assert.deepEqual(selected,[['hadley-breached','frame-breached']]);
});

test('every side and rear finish needs the corresponding live ledger, invalid combinations are rejected',()=>{
  for(const [roomId,exitId,prefix] of [['v106-hadley','hadley-to-ops','rail'],['v107-operations','ops-to-logistics','reverse']]){
    const s=inspect(roomId),w=currentWorld(s),e=exitsFor(roomId).find(x=>x.id===exitId),box=hatchBox(e);
    s.mode='operation';
    for(const [hp,brace,breached,open,suffix] of [
      [72,0,false,false,'damaged'],[100,72,false,false,'reinforced'],[0,0,true,true,'breached'],
      [0,0,false,true,null],[0,0,true,false,null],[50,1,false,false,null],[100,73,false,false,null],
      [NaN,0,false,true,null],[100,0,true,true,null]]){
      Object.assign(s.engineering.links[e.linkId],{hp,brace,breached});
      s.contacts.links[e.linkId].open=open;
      const id=linkFrameV132(box,status(s,e),w,s);
      assert.equal(id,suffix?prefix+'-'+suffix:null);
      if(id)geometry(id,box);
    }
  }
});

test('native return value, unclipped fallback and Canvas state survive a failed draw',()=>{
  const saved={Image:globalThis.Image,document:globalThis.document};
  try {
    globalThis.document={baseURI:'http://example.invalid/'};
    globalThis.Image=class {set src(url){this.width=1024;this.height=1536;this.onload();}};
    let calls=0,balance=0;
    class R {
      session=inspect('v106-hadley');
      c={beginPath(){},rect(){},clip(rule){assert.equal(rule,'evenodd');},save(){balance++;},restore(){balance--;},
        drawImage(){calls++;throw Error('fixture');}};
      project=project;
      rasterHatchSurfaceV116(){return 78;}
    }
    installFramesV132(R,assets);installFramesV132(R,assets);
    const r=new R(),s=r.session,e=exitsFor(s.roomId).find(x=>x.id==='hadley-to-ops');
    for(let i=0;i<2;i++)assert.equal(r.rasterHatchSurfaceV116(hatchBox(e),status(s,e)),78);
    assert.equal(calls,1);assert.equal(balance,0);
    assert.deepEqual(r.frameStatusV132().failed,['rail-intact']);
  } finally {
    for (const [key,value] of Object.entries(saved)) {
      if(value===undefined)delete globalThis[key];else globalThis[key]=value;
    }
  }
});


test('the real derivative installs V132 after V130 without V131 or gameplay mutations and retains all 174 previous assets',async()=>{
  const root=new URL('..',import.meta.url).pathname;
  const derived=await renderAliens1986RasterV116({root}),registry=parseAliens1986RegistryV116(derived.html).registry;
  assert.equal(derived.presentationExtensionRevision,132);assert.equal(derived.assetRevision,132);assert.equal(derived.assets.length,183);
  const manifests=[...Array.from({length:9},(_,i)=>`docs/development/aliens-1986-sprites-v${116+i}/manifest.json`),
    'docs/development/aliens-1986-costumes-v126/manifest.json','docs/development/aliens-1986-defeats-v127/manifest.json',
    'docs/development/aliens-1986-door-states-v130/manifest.json'];
  const previous=(await Promise.all(manifests.map(path=>file(path).then(JSON.parse)))).flatMap(m=>m.assets);
  assert.equal(previous.length,174);
  assert.deepEqual(derived.assets.slice(0,174),previous.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  assert.deepEqual(derived.assets.slice(174),assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  const renderer=registry['preview/renderer.mjs'];
  assert.ok(renderer.source.indexOf('installFramesV132(Renderer,')>renderer.source.indexOf('installRasterDoorStatesV130(Renderer,'));
  assert.equal(renderer.source.split('this.rasterInternalFrameV132(d,world);').length,2);
  assert.equal(renderer.deps['../v132/raster-frames-v132.mjs'],'v132/raster-frames-v132.mjs');
  assert.equal(Object.hasOwn(registry,'v131/raster-furniture-v131.mjs'),false);
  for(const key of ['src/contact-v114.mjs','src/operation-v114.mjs','src/engineering-v114.mjs','src/spatial-core-v108.mjs'])
    assert.equal(registry[key].source,(await file('modules/aliens-1986/v114/'+key)).toString(),key);
  for(const room of ROOMS){
    const session=inspect(room.id),world=currentWorld(session),before=exportSession(session);
    for(const door of world.scene.doors)internalFrameV132(door,world,session);
    for(const exit of exitsFor(room.id))linkFrameV132(hatchBox(exit),status(session,exit),world,session);
    assert.deepEqual(exportSession(session),before,room.id);
    assert.equal(importSession(before).ok,true,room.id);
  }
});
