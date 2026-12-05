import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as O from '../modules/aliens-1986/v114/src/operation-v114.mjs';
import {engineeringToolSelectionV125,placedBeaconSelectionV125,installRasterEquipmentV125} from '../modules/aliens-1986/v125/raster-equipment-v125.mjs';
import {equipmentFixturesV125} from '../modules/aliens-1986/v125/qa/equipment-fixtures-v125.mjs';
const fixtures=equipmentFixturesV125(),restore=f=>O.importSession(f.state).session;
const entries=(await Promise.all(Array.from({length:9},(_,i)=>readFile(new URL(`../docs/development/aliens-1986-sprites-v${116+i}/manifest.json`,import.meta.url),'utf8').then(JSON.parse)))).flatMap(m=>m.assets);
const hash=b=>createHash('sha256').update(b).digest('hex');

test('all seven fixtures restore through native validation and expose only admitted engineering gestures or real deployed beacons',()=>{
 for(const f of fixtures){const s=restore(f),world=O.currentWorld(s),actor=O.player(s),before=JSON.stringify(s);
  assert.equal(!!engineeringToolSelectionV125(actor,world,s),f.expected.welder,f.name);
  assert.equal(!!placedBeaconSelectionV125(s.beacons.markers[0],world,s),f.expected.beacon,f.name);
  assert.equal(JSON.stringify(s),before);
  if(f.expected.beacon){assert.equal(s.beacons.charges,3);assert.equal(s.beacons.spent,1);assert.equal(s.beacons.markers[0].expiresAt-s.beacons.markers[0].litAt,36);}
 }
});

test('engineering art refuses actor aliases, dead actors, invalid timing and changed contact without admitting a tool from a label alone',()=>{
 const s=restore(fixtures[0]),w=O.currentWorld(s),p=O.player(s),before=JSON.stringify(s);
 assert.equal(engineeringToolSelectionV125({...p},w,s),null);
 assert.equal(engineeringToolSelectionV125(p,{...w},s),null);
 for(const patch of[{alive:false},{appearanceId:'hicks'},{kind:'ally'}]){Object.assign(p,patch);assert.equal(engineeringToolSelectionV125(p,w,s),null);Object.assign(p,JSON.parse(before).team[0]);delete p.appearanceId;}
 const action=s.action;s.action={...action,elapsed:action.duration};assert.equal(engineeringToolSelectionV125(p,w,s),null);s.action=action;
 p.x+=3;assert.equal(engineeringToolSelectionV125(p,w,s),null);p.x-=3;
 s.action=null;assert.equal(engineeringToolSelectionV125(p,w,s),null);
});

test('beacon art preserves the native marker identity, room, lifetime, charges and expired body state',()=>{
 for(const name of['beacon-live','beacon-expired']){const s=restore(fixtures.find(f=>f.name===name)),w=O.currentWorld(s),b=s.beacons.markers[0],before=JSON.stringify(s);
  assert.equal(placedBeaconSelectionV125({...b},w,s),null);assert.equal(placedBeaconSelectionV125(b,{...w},s),null);
  assert.equal(placedBeaconSelectionV125(b,w,s).alpha,name==='beacon-live'?1:.45);assert.equal(JSON.stringify(s),before);
  b.expiresAt++;assert.equal(placedBeaconSelectionV125(b,w,s),null);
 }
});

test('the existing welder and beacon bytes remain unchanged with independently verified native dimensions',async()=>{
 for(const id of['welder','beacon']){const entry=entries.find(a=>a.id===id),bytes=await readFile(new URL('../'+entry.path,import.meta.url));assert.equal(hash(bytes),entry.sha256);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[entry.width,entry.height]);}
});

function environment(mode='ready'){
 const images=[],prior={Image:globalThis.Image,document:globalThis.document},byPath=new Map(entries.map(e=>['/'+e.path,e]));
 globalThis.document={baseURI:'http://fixture.invalid/dlc/aliens-1986/game.html'};
 globalThis.Image=class{set src(src){this.srcValue=src;const e=byPath.get(new URL(src).pathname);this.naturalWidth=e.width;this.naturalHeight=e.height;images.push(this);if(mode==='ready')this.onload();else if(mode==='error')this.onerror();}get src(){return this.srcValue;}};
 const make=(session,personReady=true)=>{
  class Renderer{constructor(){this.session=session;this.calls=[];this.c={globalAlpha:1,save(){},restore(){},translate:(...args)=>this.calls.push(['translate',...args]),scale:(...args)=>this.calls.push(['scale',...args]),drawImage:(...args)=>this.calls.push(['image',...args])};this.rasterSpritesV116={get:()=>personReady?{asset:entries.find(e=>e.id==='ripley-interact-right')}:null};this.inherited=0;}project(a){return{x:a.x,y:265+a.z*.86};}actor(){this.inherited++;}}
  installRasterEquipmentV125(Renderer,entries);return new Renderer();
 };
 return{images,make,cleanup(){globalThis.Image=prior.Image;globalThis.document=prior.document;}};
}

test('loaded welder attaches to both real gesture directions; its effect origin and beacon feet use the same isotropic source transforms',()=>{
 const env=environment();try{for(const name of['brace','brace-left']){const s=restore(fixtures.find(f=>f.name===name)),w=O.currentWorld(s),p=O.player(s),r=env.make(s),before=JSON.stringify(s);r.actor(p,w);assert.equal(r.inherited,1);assert.equal(r.calls.filter(c=>c[0]==='image').length,1);const nozzle=r.rasterEngineeringOriginV125(p,w,s);assert.ok(Number.isFinite(nozzle.x)&&Number.isFinite(nozzle.y));assert.equal(JSON.stringify(s),before);}
  const s=restore(fixtures.find(f=>f.name==='beacon-live')),w=O.currentWorld(s),b=s.beacons.markers[0],r=env.make(s),p=r.project(b),before=JSON.stringify(s);assert.equal(r.rasterBeaconBodyV125(b,w,s),true);assert.deepEqual(r.calls.find(c=>c[0]==='translate').slice(1),[p.x,p.y]);assert.equal(JSON.stringify(s),before);
 }finally{env.cleanup();}
});

test('pending or failed PNGs preserve inherited rendering and native beam/body fallback; missing character art never receives a floating tool',()=>{
 for(const mode of['pending','error','ready']){const env=environment(mode);try{
  const s=restore(fixtures[0]),w=O.currentWorld(s),p=O.player(s),r=env.make(s,mode!=='ready'),before=JSON.stringify(s);r.actor(p,w);assert.equal(r.inherited,1);assert.equal(r.calls.length,0);assert.equal(r.rasterEngineeringOriginV125(p,w,s),null);assert.equal(JSON.stringify(s),before);
  if(mode!=='ready'){const b=restore(fixtures.find(f=>f.name==='beacon-live')),bw=O.currentWorld(b),br=env.make(b);assert.equal(br.rasterBeaconBodyV125(b.beacons.markers[0],bw,b),false);assert.equal(br.calls.length,0);}
 }finally{env.cleanup();}}
});
