import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import * as FIG from '../../src/spee/rendering/figures.mjs';
import {createDropshipCargo} from '../../src/spee/game/dropship-cargo.mjs';
import {createCargoMode} from './cargo-mode.mjs';
FIG.initFigures(T);const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
await FIG.loadMachines(T,{urls:{m577:'m577',ud4l:'ud4l',ud4l_hold:'ud4l_hold'},parse:id=>{const b=readFileSync(new URL(`../spee-assets/models/${id}.glb`,import.meta.url));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}});
function fixture(cargo=createDropshipCargo()){
 const scene=new T.Group(),ship=FIG.buildDropship(),apc=FIG.buildApc(),stage=new T.Group();ship.position.set(0,0,28);ship.rotation.y=Math.PI/2;stage.add(ship,apc);scene.add(stage);stage.userData.hangarVehicles={dropship:ship,apc};
 const site={id:'vesta6-C',deck:'C',indoor:true,rooms:[],boxes:[{id:'hangar:m577:hull',min:[-1,0,-1],max:[1,2,1]}],doors:[],bounds:{minX:-100,maxX:100,minZ:-100,maxZ:100},ground:()=>0,cargoPanel:{x:18.3,y:1.2,z:23.2,yaw:0}},walker={player:{x:18.3,z:25.3,y:0,yaw:Math.PI,pitch:Math.atan2(-.46,2.1)},npcs:[]};let saved=0;
 const G={time:0,career:{apcCargo:cargo}},mode=createCargoMode({T,G,FIG,scene,L:k=>'text:'+k,persist:()=>saved++});mode.prepare(site);walker.fixtures=mode.fixtures(site);const view={site:{root:stage}};mode.enterHub(site,walker,view);
 return{scene,ship,apc,stage,site,walker,G,mode,get cargo(){return G.career.apcCargo;},get saved(){return saved;}};
}
function secured(){const k=createDropshipCargo(),c=k.checkpoint();Object.assign(c,{phase:'secured',progress:1,lift:1,locked:true,lockProgress:1});return createDropshipCargo(c);}

test('hub bridge advances each explicitly held stage, persists locks and uses the native APC exactly once',()=>{
 const r=fixture();assert.equal(r.site.boxes.some(b=>b.id==='hangar:m577:hull'),false);assert.equal(r.walker.fixtures[0].kind,'lever');assert.equal(r.mode.prompt().text,'text:cg_load');assert.ok(Array.isArray(r.mode.plate().lines));assert.equal(r.mode.press().ok,true);
 for(let i=0;i<450&&r.cargo.state.phase==='loading';i++)r.mode.hub(.05,{use:true},r.walker);
 assert.equal(r.cargo.state.phase,'lifting',JSON.stringify(r.cargo.state));assert.equal(r.cargo.state.paused,true);const before=r.cargo.state.progress;r.mode.hub(.05,{use:true},r.walker);assert.equal(r.cargo.state.progress,before,'a held key does not skip the next stage');
 r.mode.hub(.05,{use:false},r.walker);r.G.career.apcCargo=createDropshipCargo(JSON.parse(JSON.stringify(r.cargo.checkpoint())));assert.equal(r.cargo.state.paused,true);assert.equal(r.mode.press().ok,true);for(let i=0;i<120&&r.cargo.state.lift<1;i++)r.mode.hub(.05,{use:true},r.walker);
 assert.equal(r.cargo.state.lift,1,JSON.stringify(r.cargo.state));assert.equal(r.cargo.state.locked,false);r.mode.hub(.05,{use:false},r.walker);assert.equal(r.mode.press().ok,true);
 for(let i=0;i<35&&!r.cargo.state.locked;i++)r.mode.hub(.05,{use:true},r.walker);r.mode.sync();assert.equal(r.cargo.state.locked,true);assert.equal(r.apc.parent,r.ship);assert.ok(r.saved>4);assert.equal(r.scene.getObjectByName('ud4l-cargo-restraints').children.length,4);
 assert.equal(r.mode.press().ok,true);for(let i=0;i<120&&r.cargo.state.phase==='lowering';i++)r.mode.hub(.05,{use:true},r.walker);assert.equal(r.cargo.state.phase,'unloading');assert.equal(r.cargo.state.paused,true);r.mode.hub(.05,{use:false},r.walker);assert.equal(r.mode.press().ok,true);for(let i=0;i<450&&r.cargo.state.phase==='unloading';i++)r.mode.hub(.05,{use:true},r.walker);assert.equal(r.cargo.state.phase,'parked',JSON.stringify(r.cargo.state));r.mode.clear();
});

test('real bridge rejects static obstacles, living actors and missing wheel support before any movement',()=>{
 const r=fixture(),p=r.cargo.state.world;r.site.boxes.push({id:'crate',min:[p.x-.3,.1,p.z-.3],max:[p.x+.3,2,p.z+.3]});r.mode.press();r.mode.hub(.05,{use:true},r.walker);assert.equal(r.cargo.state.blocked,'obstacle');assert.equal(r.cargo.state.progress,0);
 r.site.boxes=r.site.boxes.filter(b=>b.id!=='crate');r.walker.npcs.push({x:p.x,y:0,z:p.z,hp:100});r.mode.hub(.05,{use:true},r.walker);assert.equal(r.cargo.state.blocked,'actor');assert.equal(r.cargo.state.progress,0);
 r.walker.npcs=[];r.site.ground=()=>undefined;r.mode.hub(.05,{use:true},r.walker);assert.equal(r.cargo.state.blocked,'wheel_support');assert.equal(r.cargo.state.progress,0);
 r.site.ground=()=>0;r.mode.hub(.05,{use:true},r.walker);assert.ok(r.cargo.state.progress>0);assert.equal(r.cargo.state.blocked,null);r.mode.clear();
});

test('secured departure carries one full-scale APC on the real flight root and clears without disposing it',()=>{
 const r=fixture(secured());r.mode.clear();const flight={root:FIG.buildDropship()};r.scene.add(flight.root);let released=0;flight.root.traverse(o=>o.geometry?.addEventListener('dispose',()=>released++));r.mode.startFlight(flight,{m577Cargo:r.cargo.fieldVehicle()});assert.equal(r.cargo.state.phase,'transit');const carried=flight.root.getObjectByName('m577');assert.ok(carried);assert.deepEqual(carried.scale.toArray(),[1,1,1]);flight.root.position.set(20,80,-9);r.mode.sync();r.scene.updateMatrixWorld(true);assert.ok(carried.getWorldPosition(new T.Vector3()).y>80);r.mode.clear();assert.equal(flight.root.getObjectByName('m577'),undefined);assert.equal(released,0);
});

test('field arrival lands on the accepted airframe, reuses view.apc and consumes panel input only when focused',()=>{
 const r=fixture(secured());r.mode.clear();r.cargo.command('depart');const root=new T.Group(),ship=FIG.buildDropship(),apc=FIG.buildApc();ship.position.set(40,0,-20);root.add(ship,apc);root.userData.arrivalDropship=ship;r.scene.add(root);
 let synced=0,checkpoints=0;r.G.career.recordCheckpoint=()=>checkpoints++;
 const site={...r.site,id:'surface-test',deck:null,indoor:false,boxes:[],rooms:[],ground:()=>0},op={site,player:{x:43.8,y:0,z:-9.4,yaw:Math.PI,pitch:Math.atan2(-.46,2.1),health:100},vehicle:{...r.cargo.fieldVehicle()},mates:[],civilians:[],enemies:[],syncM577Cargo:()=>synced++,checkpoint:()=>({m577Cargo:{...op.vehicle}})};
 r.mode.enterField(op,{site:{root},apc},{m577Cargo:r.cargo.fieldVehicle()});assert.equal(r.cargo.state.siteId,'surface-test');assert.equal(r.cargo.state.anchor.x,40);assert.equal(op.vehicle.transportLocked,true);assert.equal(apc.parent,ship);assert.ok(synced&&checkpoints);assert.ok(r.mode.prompt());
 const i={use:true,usePressed:true,fire:true};r.mode.field(.05,i);assert.equal(i.use,false);assert.equal(i.usePressed,false);assert.equal(i.fire,false);assert.equal(r.mode.press().ok,true);for(let j=0;j<130&&r.cargo.state.phase==='lowering';j++)r.mode.field(.05,{use:true});assert.equal(r.cargo.state.phase,'unloading');assert.equal(r.mode.press().ok,true);for(let j=0;j<250&&r.cargo.state.phase==='unloading';j++)r.mode.field(.05,{use:true});assert.equal(r.cargo.state.phase,'deployed');assert.equal(op.vehicle.transportLocked,false);assert.equal(op.vehicle.cargoSecured,false);assert.equal(op.vehicle.phase,'deployed');assert.deepEqual([op.vehicle.x,op.vehicle.y,op.vehicle.z],[r.cargo.state.world.x,r.cargo.state.world.y,r.cargo.state.world.z]);op.player.x=60;const away={use:true,usePressed:true,fire:true};r.mode.field(.05,away);assert.equal(away.use,true);assert.equal(away.fire,true);r.mode.clear();
});

test('off-stage actors and evacuated civilians cannot create invisible cargo blockers',()=>{
 const r=fixture(),p=r.cargo.state.world;r.walker.npcs=[{x:p.x,y:0,z:p.z,hp:100,hidden:true},{x:p.x,y:0,z:p.z,hp:100,safe:true}];
 assert.equal(r.mode.press().ok,true);r.mode.hub(.05,{use:true},r.walker);assert.ok(r.cargo.state.progress>0);assert.equal(r.cargo.state.blocked,null);r.mode.clear();
});

test('a refused restraint check can retry securing after the obstruction leaves',()=>{
 const cp=createDropshipCargo().checkpoint();Object.assign(cp,{phase:'lifting',progress:1,lift:1,locked:false,paused:true});const r=fixture(createDropshipCargo(cp)),p=r.cargo.state.world;
 r.walker.npcs=[{x:p.x,y:p.y+.2,z:p.z,hp:100}];assert.equal(r.mode.press().reason,'actor');assert.equal(r.cargo.state.securing,false);assert.equal(r.mode.verb(),'text:cg_secure');
 r.walker.npcs=[];assert.equal(r.mode.press().ok,true);assert.equal(r.cargo.state.securing,true);for(let i=0;i<35&&!r.cargo.state.locked;i++)r.mode.hub(.05,{use:true},r.walker);assert.equal(r.cargo.state.locked,true);r.mode.clear();
});
