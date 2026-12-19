import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{createHash}from'node:crypto';
import{createSession,currentWorld,exportSession,importSession}from'../modules/aliens-1986/v114/src/operation-v114.mjs';
import{Renderer as NativeRenderer}from'../modules/aliens-1986/v114/preview/renderer.mjs';
import{furnitureSelectionV131 as select,installRasterFurnitureV131 as install}from'../modules/aliens-1986/v131/raster-furniture-v131.mjs';
const base=JSON.parse(await readFile(new URL('../docs/development/aliens-1986-sprites-v116/manifest.json',import.meta.url))),entries=base.assets.filter(a=>['cryopod-sulaco','apc-monitors'].includes(a.id));
const rooms=['v114-sulaco-cryo','v114-apc'];
test('four exact current bodies have same-identity existing props and source images, other bodies stay inherited',()=>{let n=0;for(const roomId of rooms){const s=createSession({mode:'inspection',roomId}),w=currentWorld(s),before=JSON.stringify(s);for(const b of w.scene.solids){const r=select(b,w);if(r){n++;assert.equal(r.id,roomId==='v114-apc'?'apc-monitors':'cryopod-sulaco');assert.ok(w.scene.props.includes(r.prop));assert.equal(select({...b},w),null);const old=b.w;b.w++;assert.equal(select(b,w),null);b.w=old;}}assert.equal(JSON.stringify(s),before);const copy=importSession(exportSession(s));assert.equal(copy.ok,true);}assert.equal(n,4);});
test('reuse provenance hashes two unchanged measured PNGs without adding art',async()=>{assert.equal(entries.length,2);for(const e of entries){const b=await readFile(new URL('../'+e.path,import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),e.sha256);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[e.width,e.height]);}});
function host(mode='ready',reverse=false){const prior={Image:globalThis.Image,document:globalThis.document};globalThis.document={baseURI:'http://fixture.invalid/'};globalThis.Image=class{set src(s){const e=entries.find(x=>s.endsWith(x.path));this.srcValue=s;this.naturalWidth=mode==='wrong'?1:e.width;this.naturalHeight=e.height;if(mode==='error')this.onerror();else if(mode!=='pending')this.onload();}};class Renderer{constructor(){this.calls=[];this.depth=0;this.c={globalAlpha:.7,save:()=>this.depth++,restore:()=>this.depth--,translate:()=>{},scale:()=>{},drawImage:(image,...args)=>this.calls.push({kind:'image',path:image.srcValue,args})};}project(p){return{x:p.x,y:265+p.z*.86};}box(b){this.calls.push({kind:'box',id:b.id});return'b';}prop(p){this.calls.push({kind:'prop',id:p.id});return'p';}render(w){const draw=()=>{for(const b of w.scene.solids)this.box(b);},props=()=>{for(const p of w.scene.props)this.prop(p,w);};if(reverse){props();draw();}else{draw();props();}return'native-result';}}install(Renderer,entries);install(Renderer,entries);return{Renderer,cleanup(){Object.assign(globalThis,prior);}};}
test('complete body/prop composition paints once in either native ordering and falls back as a whole when images cannot load',()=>{for(const mode of['ready','pending','error','wrong'])for(const reverse of[false,true]){const env=host(mode,reverse);try{for(const roomId of rooms){const s=createSession({mode:'inspection',roomId}),w=currentWorld(s),before=JSON.stringify(s),r=new env.Renderer(),admitted=w.scene.solids.filter(b=>select(b,w));assert.equal(r.render(w),'native-result');assert.equal(r.depth,0);assert.equal(JSON.stringify(s),before);for(const b of admitted){const p=select(b,w).prop;assert.equal(r.calls.filter(x=>x.kind==='box'&&x.id===b.id).length,mode==='ready'?0:1);assert.equal(r.calls.filter(x=>x.kind==='prop'&&x.id===p.id).length,mode==='ready'?0:1);}assert.equal(r.calls.filter(x=>x.kind==='image').length,mode==='ready'?admitted.length:0);}}finally{env.cleanup();}}});
test('duplicate prop IDs, anchor changes, foreign rooms and unsupported furniture cannot opt in',()=>{for(const roomId of rooms){const s=createSession({mode:'inspection',roomId}),w=currentWorld(s),body=w.scene.solids.find(b=>select(b,w));assert.ok(body);const p=select(body,w).prop;w.scene.props.push({...p});assert.equal(select(body,w),null);w.scene.props.pop();const type=p.type;p.type='ammo-case';assert.equal(select(body,w),null);p.type=type;assert.equal(select(body,{scene:{...w.scene,id:'v114-sulaco-mess'}}),null);}});

test('closed source-only admission verifies the exact reviewed manifest and never admits source records to builds',async()=>{const {publicAliensFurniturePathAdmissionV131:admit,verifyAliensFurnitureV131:verify,ALIENS_FURNITURE_SOURCE_ONLY_V131:paths}=await import('./public-aliens-furniture-v131.mjs');assert.equal((await verify(new URL('..',import.meta.url).pathname)).presentationPlacements,4);for(const path of paths){assert.equal(admit(path),true);assert.equal(admit(path,{built:true}),false);assert.equal(admit(path,{directory:true}),false);}for(const path of ['modules/aliens-1986/v131','docs/development/aliens-1986-raster-v131']){assert.equal(admit(path,{directory:true}),true);assert.equal(admit(path,{directory:true,built:true}),false);assert.equal(admit(path),false);}assert.equal(admit('modules/aliens-1986/v131/candidate.mjs'),null);});


// The local presentation-source chain has its own closed predecessor. It does
// not inherit the unrelated shared AVP/source-metadata continuation.
import * as sourceAdmissionsV131 from './public-aliens1986-dlc-admissions.mjs';
import {mkdtemp,mkdir,copyFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
const builderPathV131='scripts/derive-aliens1986-raster-v116.mjs';
const checkoutV131=new URL('..',import.meta.url).pathname;
test('local V131 advances exactly the reviewed V130 builder endpoint and keeps older links immutable',async()=>{
 const {ALIENS1986_RASTER_SOURCE_SUCCESSORS_V130:v130,ALIENS1986_RASTER_SOURCE_SUCCESSORS_V131:v131,reviewedAliens1986RasterDigestV131:advance}=sourceAdmissionsV131;
 assert.deepEqual(Object.keys(v131),[builderPathV131]);assert.ok(Object.isFrozen(v131)&&Object.isFrozen(v131[builderPathV131]));
 assert.equal(v130[builderPathV131].previousSha256,'176a1aa57ffd7c42eb785afa9ba5f71439704fa2242a806b0c589bdf0bf7cd4d');
 assert.equal(v130[builderPathV131].currentSha256,'8db56d08dbb861be42de750499998df4908773aea2c6bc5027e31060bdfce1b1');
 assert.equal(v131[builderPathV131].previousSha256,v130[builderPathV131].currentSha256);
 assert.equal(v131[builderPathV131].currentSha256,'59a292fe83c8d3f5ae027a38227977847c6ecb0a452cd4a37db2023ddb678f33');
 const actual=createHash('sha256').update(await readFile(join(checkoutV131,builderPathV131))).digest('hex');
 const endpoint = advance(builderPathV131,v130[builderPathV131].currentSha256);
 assert.equal(endpoint,v131[builderPathV131].currentSha256);
 assert.equal(sourceAdmissionsV131.reviewedAliens1986RasterDigestV132(builderPathV131,endpoint),actual);
 for(const endpoint of [v130[builderPathV131].previousSha256,v131[builderPathV131].currentSha256,'0'.repeat(64),undefined])assert.throws(()=>advance(builderPathV131,endpoint),/Broken Aliens 1986 V131 presentation predecessor/);
 for(const path of ['constructor','__proto__','toString',builderPathV131+'/extra','scripts/derive-aliens1986-raster-v117.mjs','modules/aliens-1986/v131/raster-furniture-v131.mjs'])assert.equal(advance(path,'unchanged-foreign-endpoint'),'unchanged-foreign-endpoint');
});
test('actual local source verifier accepts all30 pinned sources and rejects altered builder or historical source bytes',async()=>{
 const verify=sourceAdmissionsV131.verifyAliens1986RasterSourcesV116;
 assert.deepEqual(await verify(checkoutV131),{presentationSources:30});
 const paths=new Set();for(let version=116;version<=130;version++)for(const path of Object.keys(sourceAdmissionsV131['ALIENS1986_RASTER_SOURCE_SHA256_V'+version]||{}))paths.add(path);
 assert.equal(paths.size,30);const fixture=await mkdtemp(join(tmpdir(),'aliens-local-v131-'));
 try{
  for(const path of paths){await mkdir(dirname(join(fixture,path)),{recursive:true});await copyFile(join(checkoutV131,path),join(fixture,path));}
  assert.deepEqual(await verify(fixture),{presentationSources:30});
  for(const path of [builderPathV131,'modules/aliens-1986/v116/sprite-loader-v116.mjs']){
   const bytes=await readFile(join(fixture,path));await writeFile(join(fixture,path),Buffer.concat([bytes,Buffer.from('\n// unreviewed byte change\n')]));
   await assert.rejects(verify(fixture),error=>error.code==='ERR_ASSERTION'&&error.message.startsWith('Changed Aliens 1986 presentation source: '+path));
   await writeFile(join(fixture,path),bytes);
  }
  assert.deepEqual(await verify(fixture),{presentationSources:30});
 }finally{await rm(fixture,{recursive:true,force:true});}
});
