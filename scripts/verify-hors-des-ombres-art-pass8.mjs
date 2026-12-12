import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {reviewedHorsDesOmbresV010,horsDesOmbresPathAdmissionV010,HORS_DES_OMBRES_ART_PATHS_PASS8,HORS_DES_OMBRES_ART_PATHS_PASS9} from './hors-des-ombres-admission-v010.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),hash=b=>createHash('sha256').update(b).digest('hex');
const doc=JSON.parse(await readFile(new URL('../docs/development/HORS_DES_OMBRES_ART_PASS8_20261210.json',import.meta.url),'utf8'));
const currentDoc = JSON.parse(await readFile(new URL('../docs/development/HORS_DES_OMBRES_ART_PASS9_20261212.json', import.meta.url), 'utf8'));
const records = [...doc.assets, ...currentDoc.assets];
let sequence=0;
async function fresh(mode='ready'){
 const previous=globalThis.Image,requests=[];
 globalThis.Image = class {
   set src(value) {
     const entry = records.find(a => value.endsWith('/' + a.path));
     this._src = value;
     requests.push(value);
     this.naturalWidth = mode === 'wrong-size' ? 1 : entry.width;
     this.naturalHeight = entry.height;
     if (mode !== 'pending') queueMicrotask(() => mode === 'error' ? this.onerror?.() : this.onload?.());
   }
   get src() { return this._src; }
 };
 const api=await import(pathToFileURL(resolve(root,'src/oth-v1/oth-art-pass8.js')).href+'?qa='+sequence++);
 return{api,requests,cleanup(){api.resetOthArtPass8();globalThis.Image=previous;}};
}
const sizes={bed:[64,22],locker:[26,64],barrel:[19,30],rack:[32,77],crate:[35,29],cabinet:[27,54],chair:[19,32]};
test('PASS8 and PASS9 raw PNGs and the immutable V010 native engine retain their reviewed bytes',async()=>{
 assert.equal(doc.newOriginalPngs,3);assert.equal(doc.recoveredHistoricalV011,false);assert.equal(doc.canonicalOneToOneCertified,false);
 assert.equal(currentDoc.newOriginalPngs,4);
 assert.equal(currentDoc.canonicalOneToOneCertified,false);
 assert.equal(new Set(records.map(a=>a.sha256)).size,7);
 for(const a of records){const b=await readFile(resolve(root,a.path));assert.equal(hash(b),a.sha256);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[a.width,a.height]);assert.equal(a.pixelEditing,'none');}
 for(const name of ['oth-engine.js','oth-data.js'])assert.deepEqual(await readFile(resolve(root,'src/oth-v1',name)),await readFile(resolve(root,'archives/dlc-hors-des-ombres-v010/original/src/oth-v1',name)));
 const current=await readFile(resolve(root,'src/oth-v1/oth-render.js'),'utf8'),recovered=current.replace("import { drawOthPropPngPass8 } from './oth-art-pass8.js';\n",'').replace('\n if(drawOthPropPngPass8(c,type,w,h))return;','');
 assert.equal(hash(Buffer.from(recovered)),doc.presentationHook.baselineSha256);assert.deepEqual(Buffer.from(recovered),await readFile(resolve(root,'archives/dlc-hors-des-ombres-v010/original/src/oth-v1/oth-render.js')));
});
test('only the exact seven native type and size pairs request or draw their isolated body art',async()=>{
 const f=await fresh();try{const draws=[],c={drawImage(...args){draws.push(args);}};
 for(const [kind,[w,h]] of Object.entries(sizes)){assert.equal(f.api.drawOthPropPngPass8(c,kind,w,h),false);await new Promise(r=>setImmediate(r));assert.equal(f.api.drawOthPropPngPass8(c,kind,w,h),true);}
 assert.equal(draws.length,7);assert.equal(f.requests.length,7);
 for(const [kind,[w,h]] of Object.entries(sizes)){assert.equal(f.api.drawOthPropPngPass8(c,kind,w+1,h),false);assert.equal(f.api.drawOthPropPngPass8(c,kind,w,h+1),false);}
 for(const kind of ['constructor','__proto__','barrel/../locker','medpod','barrel-other'])assert.equal(f.api.drawOthPropPngPass8(c,kind,19,30),false);
 assert.equal(draws.length,7);assert.equal(f.requests.length,7);
 }finally{f.cleanup();}
});
test('each body remains whole, isotropic and within its unchanged native visible envelope',async()=>{
 const f=await fresh();try{for(const [kind,[w,h]] of Object.entries(sizes)){
 const calls=[],c={drawImage(...args){calls.push(args);}};f.api.drawOthPropPngPass8(c,kind,w,h);await new Promise(r=>setImmediate(r));assert.equal(f.api.drawOthPropPngPass8(c,kind,w,h),true);
 const [,sx,sy,sw,sh,x,y,dw,dh]=calls[0],entry=f.api.OTH_ART_PASS8[kind];assert.deepEqual([sx,sy,sw,sh],entry.crop);assert.ok(Math.abs(dw/sw-dh/sh)<1e-10);assert.ok(Math.abs(y+dh)<1e-10);
 const left=kind==='barrel'?-w/2-1:-w/2,right=kind==='bed'?w/2+7:kind==='barrel'?w/2+1:w/2,top=kind==='bed'?-h*.75:-h;
 assert.ok(x>=left-1e-10&&x+dw<=right+1e-10&&y>=top-1e-10);
 }}finally{f.cleanup();}
});
test('pending, failed, malformed and Canvas-failed pictures preserve the native fallback without retry loops',async()=>{
 for(const mode of ['pending','error','wrong-size']){const f=await fresh(mode);try{const calls=[],c={drawImage(...args){calls.push(args);}};for(let i=0;i<4;i++){assert.equal(f.api.drawOthPropPngPass8(c,'locker',26,64),false);await new Promise(r=>setImmediate(r));}assert.equal(calls.length,0);assert.equal(f.requests.length,1);}finally{f.cleanup();}}
 const f=await fresh();try{const c={drawImage(){throw Error('declared decoder failure');}};f.api.drawOthPropPngPass8(c,'bed',64,22);await new Promise(r=>setImmediate(r));assert.equal(f.api.drawOthPropPngPass8(c,'bed',64,22),false);assert.equal(f.api.drawOthPropPngPass8(c,'bed',64,22),false);assert.equal(f.requests.length,1);}finally{f.cleanup();}
});
test('the exact expanded inventory still rejects art siblings, traversal, docs in build and extra candidates',()=>{
 const inventory=reviewedHorsDesOmbresV010();assert.equal(inventory.runtimeFiles.size,16);assert.equal(inventory.files.size,333);assert.equal(inventory.manifest.historicalRuntimeFilesV010.length,8);
 for(const path of [...HORS_DES_OMBRES_ART_PATHS_PASS8,...HORS_DES_OMBRES_ART_PATHS_PASS9])assert.equal(horsDesOmbresPathAdmissionV010(path,{built:true}),true);
 for(const path of ['dlc/alien-hors-des-ombres/art-pass9/other.png','docs/development/HORS_DES_OMBRES_ART_PASS9_20261212.json','dlc/alien-hors-des-ombres/art-pass8/other.png','src/oth-v1/oth-art-pass8-copy.js','dlc/alien-hors-des-ombres/art-pass8/../barrel.png','docs/development/HORS_DES_OMBRES_ART_PASS8_20261210.json'])assert.notEqual(horsDesOmbresPathAdmissionV010(path,{built:true}),true);
});

test('the 38 new bodies match the real rooms and original dimensions', async () => {
  const { DATA } = await import('../src/oth-v1/oth-data.js');
  const { OTH_ART_PASS8 } = await import('../src/oth-v1/oth-art-pass8.js');
  const ids = currentDoc.assets.map(a => a.id);
  const placements = DATA.rooms.flatMap(room => room.props.filter(p => ids.includes(p.type))
    .map(p => ({ room: room.id, id: p.id, kind: p.type, x: p.x, y: p.y, physical: p.solid })));
  assert.equal(placements.length, 38);
  assert.deepEqual(placements, currentDoc.placements);
  for (const asset of currentDoc.assets) {
    const {width, height} = DATA.props.find(p => p.id === asset.id);
    assert.deepEqual(sizes[asset.id], [width, height]);
    const [x,y,x2,y2] = asset.alphaBounds128;
    assert.deepEqual(OTH_ART_PASS8[asset.id], {
      path: asset.path, width: asset.width, height: asset.height,
      sha256: asset.sha256, crop: [x,y,x2-x,y2-y]
    });
  }
});
