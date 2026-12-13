import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ROOMS, exitsFor} from '../modules/aliens-1986/v114/src/operation-scenes-v114.mjs';
import {createSession,currentWorld,importSession,exportSession} from '../modules/aliens-1986/v114/src/operation-v114.mjs';
import {hatchBox} from '../modules/aliens-1986/v114/src/contact-v114.mjs';
import {doorFrameFixturesV129} from '../modules/aliens-1986/v129/qa/door-frame-fixtures-v129.mjs';
import {frameLayoutV132,internalFrameV132,linkFrameV132,installFramesV132} from '../modules/aliens-1986/v132/raster-frames-v132.mjs';
import {publicAliens1986DlcPathAdmission as admit,reviewedAliens1986RasterDigestV132 as advance,
  ALIENS1986_RASTER_SOURCE_SUCCESSORS_V131 as prior} from './public-aliens1986-dlc-admissions.mjs';

const file = path=>readFile(new URL('../'+path,import.meta.url));
const digest = bytes=>createHash('sha256').update(bytes).digest('hex');
const manifest = 'docs/development/ALIENS1986_FRAMES_PASS16.json';
const {assets}=JSON.parse(await file(manifest));
const project = ({x,z})=>({x:x-41,y:265+z*.86});
const inspect = roomId=>createSession({mode:'inspection',roomId});
const status = (s,e)=>({
  structural:s.engineering.links[e.linkId],
  linkOpen:s.contacts.links[e.linkId].open,opening:false
});

test('V132 adds nine independent originals, all sources and alpha bounds are traceable',async()=>{
  assert.equal(assets.length,9);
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

test('only the reviewed V131 builder digest leads to V132 and sources stay private',async()=>{
  const path='scripts/derive-aliens1986-raster-v116.mjs';
  assert.equal(advance(path,prior[path].currentSha256),digest(await file(path)));
  for(const other of [undefined,prior[path].previousSha256,'a'.repeat(64)])
    assert.throws(()=>advance(path,other),/predecessor/);
  for(const path of [manifest,'modules/aliens-1986/v132/raster-frames-v132.mjs']){
    assert.equal(admit(path),true);
    assert.equal(admit(path,{built:true}),false);
    assert.equal(admit(path,{directory:true}),false);
  }
  assert.equal(admit('modules/aliens-1986/v132/other.mjs'),false);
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
