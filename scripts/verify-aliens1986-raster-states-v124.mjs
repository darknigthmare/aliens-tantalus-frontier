import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {compileAliens1986RasterSupplementV124,renderAliens1986RasterV116,parseAliens1986RegistryV116} from './derive-aliens1986-raster-v116.mjs';
import {creatureAssetIdV116} from '../modules/aliens-1986/v116/raster-renderer-v116.mjs';
import {woundedHicksAssetIdV124,installRasterStatesV124} from '../modules/aliens-1986/v124/raster-states-v124.mjs';
import {publicAliens1986DlcPathAdmission,verifyAliens1986RasterSourcesV116} from './public-aliens1986-dlc-admissions.mjs';
import {auditWeaponPngV120} from './audit-weapon-png-v120.mjs';
import {createSession,currentWorld,player,advance,setOrder} from '../modules/aliens-1986/v114/src/operation-v114.mjs';
const root=resolve(import.meta.dirname,'..');
const texts=await Promise.all(Array.from({length:9},(_,i)=>readFile(resolve(root,`docs/development/aliens-1986-sprites-v${116+i}/manifest.json`),'utf8')));
const manifest=JSON.parse(texts.at(-1)),compiled=compileAliens1986RasterSupplementV124(...texts);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

test('V124 preserves all 166 predecessor records and admits exactly the three missing native single-frame states',async()=>{
 assert.equal(compiled.entries.length,169);assert.equal(compiled.baseAssetCount,166);
 assert.deepEqual(compiled.assets.slice(166).map(a=>a.id),['facehugger-attack-right','facehugger-death-right','hicks-wounded-right']);
 for(const a of manifest.assets){
  const path=resolve(root,a.path),bytes=await readFile(path),png=auditWeaponPngV120(path);
  assert.equal(bytes.length,a.bytes);assert.equal(hash(bytes),a.sha256);
  assert.deepEqual([png.width,png.height],[a.width,a.height]);assert.ok(png.transparentPixels>0);
  let l=a.width,t=a.height,r=0,b=0,min=255,max=0;
  for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){const alpha=png.pixelAlpha(x,y);min=Math.min(min,alpha);max=Math.max(max,alpha);if(alpha>=128){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}}
  assert.deepEqual([l,t,r,b],a.bbox);assert.deepEqual([min,max],a.alphaRange);
  assert.equal(a.frameCount,1);assert.equal(a.animated,false);assert.equal(a.filmFidelityValidated,false);
 }
 assert.equal((await verifyAliens1986RasterSourcesV116(root)).presentationSources>0,true);
});

test('V124 rejects replaced predecessors, extra states, duplicate identities and inflated art claims',()=>{
 for(const patch of [x=>x.counts.total++,x=>x.assets.push(x.assets[0]),x=>x.assets[1].id=x.assets[0].id,
  x=>x.assets[0].path='assets/unreviewed.png',x=>x.assets[0].animated=true,x=>x.filmFidelityValidated=true,x=>x.assets[0].nativeBytesPreserved=false,
  x=>x.baseManifests[7].sha256='0'.repeat(64)]){
  const m=structuredClone(manifest);patch(m);assert.throws(()=>compileAliens1986RasterSupplementV124(...texts.slice(0,8),JSON.stringify(m)));
 }
 for(const a of manifest.assets){assert.equal(publicAliens1986DlcPathAdmission(a.path),true);assert.equal(publicAliens1986DlcPathAdmission(a.path,{built:true}),true);}
 assert.equal(publicAliens1986DlcPathAdmission('assets/dlc/aliens-1986/v124/creatures/extra.png'),false);
 assert.equal(publicAliens1986DlcPathAdmission('docs/development/aliens-1986-sprites-v124/bible.json',{built:true}),false);
 assert.equal(publicAliens1986DlcPathAdmission('modules/aliens-1986/v124/raster-states-v124.mjs',{built:true}),false);
});

test('existing Facehugger state priority reaches new attack and death pixels without mutating actor state',()=>{
 const store={has:id=>compiled.entries.some(a=>a.id===id)},a={id:'fixture',role:'facehugger',alive:true,phase:'windup',route:[{x:1,z:2}]},before=structuredClone(a);
 assert.equal(creatureAssetIdV116(store,a),'facehugger-attack-right');assert.deepEqual(a,before);
 assert.equal(creatureAssetIdV116(store,{...a,alive:false}),'facehugger-death-right');
 assert.equal(creatureAssetIdV116(store,{...a,phase:'idle'}),'facehugger-walk-right');
 assert.equal(creatureAssetIdV116(store,{...a,phase:'idle',route:[]}),'facehugger-idle-right');
});

test('only living low-health stationary Hicks uses the wounded rest pose, with native fallback and no state writes',()=>{
 const a={id:'hicks',kind:'ally',hp:30,alive:true,route:[],x:500,z:200,facing:1};
 assert.equal(woundedHicksAssetIdV124(a),'hicks-wounded-right');
 for(const patch of [{id:'hudson'},{hp:36},{hp:0},{hp:NaN},{alive:false},{kind:'player'},{route:[{x:10,z:20}]},
  {walking:true},{order:'cover'},{aim:{x:650,z:200}},{clock:.48},{hurt:.1},{invulnerable:.1},
  {reload:.1},{reloading:true},{phase:'windup'},{phase:'recover'}])assert.equal(woundedHicksAssetIdV124({...a,...patch}),null);
 for(const action of [{kind:'reload',id:'hicks'},{kind:'heal',targetId:'hicks'}])
  assert.equal(woundedHicksAssetIdV124(a,{action}),null);
 assert.equal(woundedHicksAssetIdV124(a,{tactics:{posts:{hicks:{arrived:false}}}}),null);
 const originalImage=globalThis.Image,originalDocument=globalThis.document,draws=[],pending=[];
 const source=manifest.assets.find(a=>a.id==='hicks-wounded-right');
 class R{constructor(){this.native=0;this.c={beginPath(){},ellipse(){},fill(){},save(){},restore(){},translate(...v){draws.push(['translate',...v]);},scale(){},drawImage(...v){draws.push(['image',...v]);}};}project(a){return{x:a.x,y:a.z};}actor(){this.native++;}}
 try{
  globalThis.document={baseURI:'http://fixture.invalid/'};
  globalThis.Image=class{set src(value){this._src=value;this.naturalWidth=source.width;this.naturalHeight=source.height;pending.push(this);}get src(){return this._src;}};
  installRasterStatesV124(R,compiled.entries);const r=new R(),before=JSON.stringify(a);
  r.actor(a,{});assert.equal(r.native,1);assert.equal(draws.length,0);
  pending[0].onload();r.actor(a,{});assert.equal(r.native,1);assert.equal(draws.filter(d=>d[0]==='image').length,1);assert.equal(JSON.stringify(a),before);
  assert.deepEqual(draws.find(d=>d[0]==='translate').slice(1),[500,200]);
  r.actor({...a,hp:100},{});assert.equal(r.native,2);
  const failed=new R();failed.actor(a,{});pending.at(-1).onerror();failed.actor(a,{});assert.equal(failed.native,2);
 }finally{globalThis.Image=originalImage;globalThis.document=originalDocument;}
});

test('native low-health Hicks keeps his armed renderer while preparing cover and firing, and rests only after the order is released',()=>{
 const session=createSession({mode:'inspection',roomId:'v106-sentry'}),world=currentWorld(session);
 const hicks=session.team.find(a=>a.id==='hicks'),enemy=world.actors.find(a=>a.kind==='enemy');
 // Declared firing-lane fixture: existing actor identities, native weapons,
 // cover command, target admission, shot timing and damage stay unchanged.
 Object.assign(hicks,{hp:30,x:195,z:220,route:[],clock:0});
 Object.assign(player(session),{x:262,z:345});Object.assign(enemy,{x:400,z:220});
 assert.equal(woundedHicksAssetIdV124(hicks,session),'hicks-wounded-right');
 assert.equal(setOrder(session,'hicks','cover').ok,true);
 assert.equal(hicks.clock,0);assert.equal(woundedHicksAssetIdV124(hicks,session),null,'Preparation already requires the armed pose');
 const ammo=hicks.ammo;advance(session,.016);
 assert.equal(hicks.ammo,ammo-1,'The native AI really fired');assert.ok(hicks.clock>0);
 assert.equal(hicks.phase,'idle');assert.deepEqual(hicks.route,[]);
 assert.equal(woundedHicksAssetIdV124(hicks,session),null,'A real shot must retain its visible gun');
 assert.equal(setOrder(session,'hicks','hold').ok,true);
 assert.equal(woundedHicksAssetIdV124(hicks,session),null,'The native firing recovery is still active');
 for(let tick=0;tick<40;tick++)advance(session,1/60,{ai:false});
 assert.equal(hicks.clock,0);assert.equal(woundedHicksAssetIdV124(hicks,session),'hicks-wounded-right');
});

test('the real derivative embeds the strict V124 installer and all new assets while preserving the original simulation',async()=>{
 const result=await renderAliens1986RasterV116({root}),{registry}=parseAliens1986RegistryV116(result.html);
 assert.ok(result.assets.length>=compiled.assets.length);assert.ok(result.assetRevision>=124);
 assert.deepEqual(result.assets.slice(0,compiled.assets.length),compiled.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
 assert.match(registry['preview/renderer.mjs'].source,/installRasterStatesV124\(Renderer/);
 assert.ok(registry['v124/raster-states-v124.mjs']);
 const base=await readFile(resolve(root,'modules/aliens-1986/v114/JOUER_ALIENS_V114.html'),'utf8'),prior=parseAliens1986RegistryV116(base).registry;
 for(const name of Object.keys(prior).filter(n=>n.startsWith('src/')&&!n.includes('fidelity')))assert.deepEqual(registry[name],prior[name],name);
});
