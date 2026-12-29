import test from 'node:test';import assert from 'node:assert/strict';
import {MISSIONS} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {createMissionSite,createNav} from '../src/spee/game/site.mjs';
import {placeDevices,GRID_CIRCUITS,FORCE_SECONDS} from '../src/spee/game/devices.mjs';
const own=MISSIONS.filter(m=>!m.archiveIsolated&&!['homage','archive'].includes(m.kind)),wired=own.filter(m=>placeDevices(createMissionSite(m,7),m).some(d=>d.circuit));
const face=(op,d)=>{const p=op.player;p.x=d.x+Math.sin(d.yaw)*1.1;p.z=d.z+Math.cos(d.yaw)*1.1;p.vx=p.vz=0;return {yaw:d.yaw+Math.PI,pitch:0};};
const flip=(op,c)=>{const d=op.devices.find(q=>q.circuit===c),i=face(op,d);op.step(.05,i);face(op,d);op.step(.05,{...i,usePressed:true});op.step(.05,i);return op.drain().filter(e=>e.type==='grid').at(-1);};
const calm=op=>{for(const e of op.enemies)e.hp=0;return op;};
test('V207 the board hangs on a reachable wall, four switches side by side, in built places only',()=>{
 assert.ok(wired.length>=12,String(wired.length));for(const m of wired){assert.ok(!m.zeroG&&!m.underwater);const s=createMissionSite(m,7),l=placeDevices(s,m).filter(d=>d.circuit),n=createNav(s),f=n.field(s.spawn.x,s.spawn.z);assert.deepEqual(l.map(d=>d.circuit),[...GRID_CIRCUITS]);for(const d of l)assert.ok(f[n.cell(d.x+Math.sin(d.yaw)*1.2,d.z+Math.cos(d.yaw)*1.2)]>=0,m.id);}
});
test('V207 current for two: a third switch refuses until one is cut, and the state is kept',()=>{
 const m=wired[0],op=calm(createFieldOperation({mission:m,seed:7}));assert.deepEqual(op.grid.circuits,{lights:true,cameras:false,door_locks:false,air_purification:false});assert.ok(flip(op,'cameras').ok);assert.equal(flip(op,'door_locks').ok,false);
 const cut=flip(op,'lights');assert.ok(cut.ok&&!cut.on);assert.equal(op.site.dark,true);assert.ok(flip(op,'door_locks').ok);
 const again=createFieldOperation({mission:m,seed:7,resume:JSON.parse(JSON.stringify(op.checkpoint()))});assert.deepEqual(again.grid.circuits,op.grid.circuits);assert.equal(again.site.dark,true);
});
test('V207 camera power stays separate from motion returns; locks hold a door for a while',()=>{
 const m=wired.find(q=>Object.keys(q.threat??{}).length)??wired[0],op=createFieldOperation({mission:m,seed:7}),e=op.enemies.find(q=>!q.hidden);assert.ok(e);for(const q of op.enemies)if(q!==e)q.hp=0;
 const d0=op.devices.find(q=>q.circuit==='cameras');face(op,d0);Object.assign(e,{moving:1,surrendered:true,spot:999,x:op.player.x+3,z:op.player.z});op.step(.05,{});assert.deepEqual(op.tracker(),[]);flip(op,'cameras');assert.equal(op.grid.circuits.cameras,true);assert.deepEqual(op.tracker(60),[]);
 flip(op,'cameras');flip(op,'door_locks');assert.ok(op.grid.circuits.door_locks);e.surrendered=false;
 for(const q of op.mates)q.down=true;const far=op.site.doors.filter(q=>q.mode!=='crank').sort((a,b)=>Math.hypot(b.x-op.player.x,b.z-op.player.z)-Math.hypot(a.x-op.player.x,a.z-op.player.z))[0];far.open=0;far.held=0;far.jacked=false;
 let opened=0;for(let t=0;t<FORCE_SECONDS+1.5;t+=.05){e.awake=true;e.x=far.x+(far.axis==='x'?.9:0);e.z=far.z+(far.axis==='x'?0:.9);op.step(.05,{});if(far.open>0&&!opened)opened=t;}assert.ok(opened>=FORCE_SECONDS-.2&&opened<FORCE_SECONDS+1,String(opened));
});

test('Helmet video uses the existing M577 eye pose and loses an unavailable transmitter',async()=>{
 const {helmetFeed}=await import('../src/spee/rendering/camera-view.mjs'),m={id:'a',name:'A',x:3,y:12,z:7,yaw:Math.PI/2,hp:80},op={mates:[m]};
 const was=structuredClone(op),f=helmetFeed(op);assert.equal(f.id,'a');assert.ok(Math.abs(f.position[0]-3.24)<1e-10);assert.ok(Math.abs(f.position[2]-7.1)<1e-10);assert.equal(f.position[1],13.8);assert.ok(Math.abs(f.target[0]-12)<1e-10);assert.equal(f.target[1],13.25);assert.deepEqual(op,was,'view must not change simulation knowledge');
 for(const field of ['down','aboard','hidden','offstage']){m[field]=true;assert.equal(helmetFeed(op),null,field);delete m[field];}m.hp=0;assert.equal(helmetFeed(op),null);m.hp=80;m.x=NaN;assert.equal(helmetFeed(op),null);assert.equal(helmetFeed({mates:[]}),null);
});
test('Video receiver is above the existing board, reachable only from its unobstructed front',async()=>{
 const {monitorPlacement,monitorFocus}=await import('../src/spee/rendering/camera-view.mjs'),op=calm(createFieldOperation({mission:wired[0],seed:7})),at=monitorPlacement(op.site,op.devices),d=op.devices.find(q=>q.circuit==='cameras');assert.ok(at);assert.equal(monitorPlacement(op.site,[]),null);
 const p={x:at.x+Math.sin(d.yaw)*1.2,y:op.site.ground(at.x,at.z),z:at.z+Math.cos(d.yaw)*1.2,yaw:d.yaw+Math.PI,pitch:Math.atan2(at.y-1.6,1.2)};
 assert.equal(monitorFocus(op.site,p,at),true);assert.equal(monitorFocus(op.site,{...p,pitch:0},at),false,'looking at a switch must retain switch interaction');assert.equal(monitorFocus(op.site,{...p,yaw:d.yaw},at),false);assert.equal(monitorFocus(op.site,{...p,vehicle:true},at),false);
 const centre={x:(p.x+at.x)/2,z:(p.z+at.z)/2},blocked={...op.site,boxes:[...op.site.boxes,{min:[centre.x-.1,0,centre.z-.1],max:[centre.x+.1,4,centre.z+.1]}]};assert.equal(monitorFocus(blocked,p,at),false,'a wall must block console interaction');
});
test('Helmet capture uses full physical target pixels at every canvas ratio and restores renderer state on failure',async()=>{
 const {captureHelmetFeed}=await import('../src/spee/rendering/camera-view.mjs'),{shared}=await import('../src/spee/rendering/surface-maps.mjs');
 // Match Three's separate logical canvas state and physical render-target state; no WebGL claim here.
 for(const ratio of [.5,1,2])for(const previousTarget of [false,true])for(const fail of [false,true]){
  const region=(x,y,z,w)=>({x,y,z,w}),canvas={viewport:region(4,5,640,360),scissor:region(7,8,220,110),test:true},canvasBefore=structuredClone(canvas),scaled=(v,round=Math.floor)=>Object.fromEntries(Object.entries(v).map(([k,n])=>[k,round(n*ratio)]));
  const original=previousTarget?{viewport:region(2,3,300,180),scissor:region(5,6,150,90),scissorTest:true}:null,frame=t=>({viewport:t?{...t.viewport}:scaled(canvas.viewport),scissor:t?{...t.scissor}:scaled(canvas.scissor),test:t?t.scissorTest:canvas.test});
  const initial={target:original,face:previousTarget?2:0,mip:previousTarget?1:0,...frame(original)},state={...initial},target={width:384,height:240,viewport:region(0,0,384,240),scissor:region(0,0,384,240),scissorTest:false};
  const a={visible:true},b={visible:false},prior=shared.planarOn.value;shared.planarOn.value=.75;
  const renderer={toneMapping:3,shadowMap:{autoUpdate:true},xr:{enabled:true},getRenderTarget:()=>state.target,getActiveCubeFace:()=>state.face,getActiveMipmapLevel:()=>state.mip,getViewport:v=>Object.assign(v,canvas.viewport),getScissor:v=>Object.assign(v,canvas.scissor),getScissorTest:()=>canvas.test,
   setRenderTarget(t,f=0,m=0){state.target=t;state.face=f;state.mip=m;Object.assign(state,frame(t));},setViewport(v,...r){canvas.viewport=typeof v==='object'?{...v}:region(v,...r);state.viewport=scaled(canvas.viewport,Math.round);},setScissor(v){canvas.scissor={...v};state.scissor=scaled(v,Math.round);},setScissorTest(v){canvas.test=state.test=v;},clear(){},render(){assert.deepEqual(state.viewport,target.viewport,'physical target viewport must not inherit canvas ratio');assert.deepEqual(state.scissor,target.scissor);assert.equal(state.test,false);assert.equal(a.visible,false);assert.equal(b.visible,false);assert.equal(shared.planarOn.value,0);assert.equal(renderer.xr.enabled,false);assert.equal(renderer.shadowMap.autoUpdate,false);if(fail)throw Error('capture failed');}};
  const capture=()=>captureHelmetFeed({Vector4:class{},NoToneMapping:0},renderer,{}, {},target,[a,b,a]);
  if(fail)assert.throws(capture,/capture failed/);else capture();assert.deepEqual(state,initial);assert.deepEqual(canvas,canvasBefore,'logical canvas settings must stay unchanged');assert.equal(renderer.toneMapping,3);assert.equal(renderer.xr.enabled,true);assert.equal(renderer.shadowMap.autoUpdate,true);assert.equal(a.visible,true);assert.equal(b.visible,false);assert.equal(shared.planarOn.value,.75);shared.planarOn.value=prior;
 }
});
