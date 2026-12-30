import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {TRAINING} from '../src/spee/game/catalog.mjs';
import {createFieldOperation} from '../src/spee/game/field-sim.mjs';
import {physicalPoint} from '../src/spee/game/wells.mjs';
import {trackerProjection,drawMotionTracker} from '../src/spee/rendering/tracker-view.mjs';
import {helmetFeed,helmetLink,captureHelmetFeed,createCameraMonitorView,HELMET_VIDEO_FRAGMENT} from '../src/spee/rendering/camera-view.mjs';
import {buildInterior} from '../src/spee/rendering/vehicle-interior.mjs';
import {shared} from '../src/spee/rendering/surface-maps.mjs';
import {createSiteView} from '../src/spee/rendering/site-view.mjs';
import {initFigures} from '../src/spee/rendering/figures.mjs';

// Resolve the preview's existing Three dependency; this test adds no repository dependency.
const requirePreview=createRequire(new URL('../tools/spee-preview/package.json',import.meta.url));
const T=await import(pathToFileURL(requirePreview.resolve('three')).href);
const near=(a,b,tolerance=1e-9)=>assert.ok(Math.abs(a-b)<tolerance,`${a} differs from ${b}`);
const mission={...TRAINING[0],threat:{merc:2},weapons:undefined};
// Declared simulation fixture: flat empty training ground, killed hostiles, distant objective; native input/steps/resources.
function operation(arsenal=null){
 const op=createFieldOperation({mission,seed:7,arsenal});for(const e of op.enemies)e.hp=0;
 op.site.boxes.length=op.site.doors.length=op.devices.length=0;op.site.indoor=false;op.site.ground=()=>0;
 op.site.points[0]={x:20,z:20};Object.assign(op.player,{x:0,y:0,z:0,yaw:0,pitch:0});op.drain();return op;
}
function canvas(width=512,height=384){
 const calls=[],stack=[],q={calls,fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'left',
  save(){stack.push({fillStyle:this.fillStyle,strokeStyle:this.strokeStyle,lineWidth:this.lineWidth,font:this.font,textAlign:this.textAlign});calls.push(['save']);},
  restore(){assert.ok(stack.length,'balanced canvas state');Object.assign(this,stack.pop());calls.push(['restore']);},
  clearRect(...v){calls.push(['clearRect',...v]);},fillRect(...v){calls.push(['fillRect',...v,this.fillStyle]);},fillText(...v){calls.push(['fillText',...v]);},
  beginPath(){calls.push(['beginPath']);},closePath(){calls.push(['closePath']);},moveTo(...v){calls.push(['moveTo',...v]);},lineTo(...v){calls.push(['lineTo',...v]);},arc(...v){assert.ok(v.every(Number.isFinite));calls.push(['arc',...v]);},stroke(){calls.push(['stroke']);},clip(){calls.push(['clip']);}};
 return {width,height,q,getContext:kind=>{assert.equal(kind,'2d');return q;}};
}
function fakeRenderer(action=()=>{}){
 const previous={id:'prior-target'},state={target:previous,face:2,mip:1},calls=[];
 const renderer={toneMapping:3,shadowMap:{autoUpdate:true},xr:{enabled:true},getRenderTarget:()=>state.target,getActiveCubeFace:()=>state.face,getActiveMipmapLevel:()=>state.mip,
  setRenderTarget(target,face=0,mip=0){state.target=target;state.face=face;state.mip=mip;calls.push(['target',target]);},clear(){action('clear',renderer,state);},render(scene,camera){action('render',renderer,state,scene,camera);}};
 return {renderer,state,calls,previous};
}
function withDocument(run){const previous=globalThis.document;globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return canvas();}};try{return run();}finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}}

// Canvas checks below cover calls and bounds only; they do not compile a shader or claim GPU pixel output.
test('M314 projection uses a forward half-disc, physical range and anonymous values at every heading',()=>{
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const forward=(distance,side=0)=>({x:Math.sin(yaw)*distance+Math.cos(yaw)*side,z:Math.cos(yaw)*distance-Math.sin(yaw)*side,d:Math.hypot(distance,side),id:'hidden-name',friend:true,kind:'warrior'});
  const contacts=[forward(10),forward(-10),forward(31),forward(12,9),{x:NaN,z:0,d:1},null,{x:0,z:0,d:-1}],before=structuredClone(contacts),dots=trackerProjection(contacts,yaw,30);
  assert.equal(dots.length,2);near(dots[0].x,0);near(dots[0].y,-1/3);assert.ok(dots[1].x<0);
  for(const dot of dots){assert.deepEqual(Object.keys(dot).sort(),['d','x','y']);assert.ok(dot.y<=.0001);assert.ok(Math.hypot(dot.x,dot.y)<=1);}
  assert.deepEqual(contacts,before,'projection cannot change sensor knowledge');
 }
 for(const [yaw,range] of [[NaN,30],[0,0],[0,-1],[0,Infinity]])assert.deepEqual(trackerProjection([],yaw,range),[]);
});
test('M314 canvas clips anonymous dots, reports only the nearest visible range and handles an empty screen',()=>{
 const c=canvas(320,240),contacts=[{x:0,z:9,d:9,id:'DO-NOT-PRINT',kind:'warrior'},{x:0,z:-2,d:2},{x:7,z:12,d:14}];
 assert.equal(drawMotionTracker(c,contacts,0,2,30),9);assert.equal(c.q.calls.filter(x=>x[0]==='clip').length,1);assert.equal(c.q.calls.filter(x=>x[0]==='save').length,1);assert.equal(c.q.calls.filter(x=>x[0]==='restore').length,1);
 const words=c.q.calls.filter(x=>x[0]==='fillText').map(x=>x[1]);assert.deepEqual(words,['M314','30 m','9.0']);
 const dots=c.q.calls.filter(x=>x[0]==='fillRect'&&x[3]===6&&x[4]===6);assert.equal(dots.length,2);for(const [,x,y] of dots){assert.ok(x>=-3&&x<c.width&&y>=-3&&y<c.height);}
 const blank=canvas();assert.equal(drawMotionTracker(blank,[],0,0),null);assert.ok(blank.q.calls.some(x=>x[0]==='fillText'&&x[1]==='— —'));
});
test('M314 inspection toggles without spending weapon resources and resumes stowed with no remembered returns',()=>{
 const op=operation(),before=op.arsenal.checkpoint();op.step(.01,{tracker:true});assert.equal(op.player.tracker,true);op.step(.01,{});assert.equal(op.player.tracker,true);op.step(.01,{tracker:true});assert.equal(op.player.tracker,false);assert.deepEqual(op.arsenal.checkpoint(),before);
 op.step(.01,{tracker:true});const cp=JSON.parse(JSON.stringify(op.checkpoint()));assert.equal(cp.tracker,undefined);const again=createFieldOperation({mission,resume:cp});assert.equal(again.player.tracker,false);assert.deepEqual(again.tracker(),[]);
});
test('M314 inspection stows before fire, reload, interaction, care, grenade or another equipped weapon',()=>{
 for(const key of ['fire','reload','use','care','heal','grenade']){const op=operation();op.step(.01,{tracker:true});assert.equal(op.player.tracker,true);op.step(.01,{[key]:true,...(key==='use'?{usePressed:true}:{})});assert.equal(op.player.tracker,false,key);}
 const op=operation();op.step(.01,{tracker:true});op.equip(op.arsenal.state.activeWeapon);assert.equal(op.player.tracker,false);
 for(const state of [{loader:true},{carry:true},{latched:{left:5,need:7,id:'unknown'}},{reloading:1},{down:1}]){const op=operation();Object.assign(op.player,state);op.step(.01,{tracker:true});assert.equal(op.player.tracker,false);}
});
test('helmet link measures separate simulation decks in shared physical space without modifying either actor',()=>{
 const site={boxes:[],doors:[],deckAt:x=>x>50?'up':'mid',deckFrames:{mid:{x:0,y:0,z:0},up:{x:100,y:6.8,z:20}}},mate={id:'alpha',name:'ALPHA',x:102,y:0,z:23,yaw:0,hp:80},receiver={x:2,y:1.8,z:3.24},op={site,mates:[mate],mission:{hazard:'clear'}};
 const before=structuredClone({mate,receiver}),feed=helmetFeed(op),a=physicalPoint(site,{x:feed.position[0],y:feed.position[1],z:feed.position[2]}),b=physicalPoint(site,receiver),link=helmetLink(op,0,receiver);
 near(link.distance,Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z));assert.ok(link.distance<8&&Math.abs(mate.x-receiver.x)>90);assert.equal(link.strength,1);assert.deepEqual({mate,receiver},before);
});
test('helmet link applies occlusion, distance and EMP to the same actual transmitter and rejects unavailable sources',()=>{
 const mate={id:'alpha',name:'ALPHA',x:0,y:0,z:8,yaw:0,hp:80},site={boxes:[],doors:[]},op={mates:[mate],site,mission:{hazard:'clear'}},receiver={x:0,y:1.8,z:0},before=structuredClone(mate);
 assert.equal(helmetLink(op,0,receiver).strength,1);site.boxes.push({min:[-2,0,3],max:[2,4,3.2]});near(helmetLink(op,0,receiver).strength,.78);
 op.mission.hazard='emp_storm';near(helmetLink(op,0,receiver).strength,.28);assert.equal(helmetLink(op,0,receiver).degraded,true);site.boxes.length=0;mate.z=500;assert.equal(helmetLink(op,0,receiver).strength,0);
 Object.assign(mate,before);for(const field of ['down','aboard','hidden','offstage']){mate[field]=true;assert.equal(helmetFeed(op),null);assert.deepEqual(helmetLink(op,0,receiver),{strength:0,degraded:false,distance:0});delete mate[field];}
 for(const field of ['x','y','z','yaw']){const saved=mate[field];mate[field]=NaN;assert.equal(helmetFeed(op),null,field);mate[field]=saved;}
 mate.hp=0;assert.equal(helmetFeed(op),null);assert.deepEqual(helmetLink(op,2,receiver),{strength:0,degraded:false,distance:0});
});
test('helmet capture restores hide/show visibility, target face/mip, XR, shadows and shared reflection after success or failure',()=>{
 for(const fail of [null,'clear','render']){
  const hidden={visible:true},alreadyHidden={visible:false},outside={visible:false},both={visible:true},target={id:'feed'},priorPlanar=shared.planarOn.value;shared.planarOn.value=.75;
  const {renderer,state,previous}=fakeRenderer((stage,r,s)=>{assert.equal(hidden.visible,false);assert.equal(alreadyHidden.visible,false);assert.equal(outside.visible,true);assert.equal(both.visible,true);assert.equal(s.target,target);assert.equal(r.toneMapping,T.NoToneMapping);assert.equal(r.xr.enabled,false);assert.equal(r.shadowMap.autoUpdate,false);assert.equal(shared.planarOn.value,0);if(stage===fail)throw Error('capture '+stage);});
  try{const capture=()=>captureHelmetFeed(T,renderer,{}, {},target,[hidden,alreadyHidden,both,null,hidden],[outside,both,null]);if(fail)assert.throws(capture,new RegExp('capture '+fail));else capture();
   assert.deepEqual(state,{target:previous,face:2,mip:1});assert.equal(renderer.toneMapping,3);assert.equal(renderer.xr.enabled,true);assert.equal(renderer.shadowMap.autoUpdate,true);assert.equal(shared.planarOn.value,.75);assert.equal(hidden.visible,true);assert.equal(alreadyHidden.visible,false);assert.equal(outside.visible,false);assert.equal(both.visible,true);
  }finally{shared.planarOn.value=priorPlanar;}
 }
});
test('APC feeds use 4:3 geometry, targets and camera with the shared helmet shader and restore exterior visibility',()=>withDocument(()=>{
 const site={boxes:[],doors:[],ground:()=>0},mate={id:'alpha',name:'ALPHA',x:0,y:0,z:8,yaw:0,hp:80},op={site,mates:[mate],mission:{hazard:'emp_storm'},vehicle:{x:0,z:0,yaw:0,speed:0,hp:300},time:12,target:null};
 const outside={visible:false,userData:{outside:true}},hud={visible:true,userData:{}},transmitter={visible:true};let interior,captured=0;
 const {renderer}=fakeRenderer((stage,r,s,scene,camera)=>{if(stage!=='render')return;captured++;near(camera.aspect,4/3);near(s.target.width/s.target.height,4/3);assert.equal(interior.group.visible,false);assert.equal(outside.visible,true);assert.equal(hud.visible,false);assert.equal(transmitter.visible,false);});
 interior=buildInterior(T,{renderer,scene:{},transmitter:()=>transmitter});
 try{for(let i=0;i<4;i++){const screen=interior.group.getObjectByName('apc-helmet-screen-'+i);near(screen.geometry.parameters.width/screen.geometry.parameters.height,4/3);assert.equal(screen.material.fragmentShader,HELMET_VIDEO_FRAGMENT);near(interior.feeds[i].rt.width/interior.feeds[i].rt.height,4/3);}
  interior.update(.1,op,'command',[outside,hud]);assert.equal(captured,1);assert.equal(interior.feeds[0].live,true);near(interior.feeds[0].m.uniforms.strength.value,helmetLink(op,0,{x:0,y:1.6,z:0}).strength);assert.equal(outside.visible,false);assert.equal(hud.visible,true);assert.equal(transmitter.visible,true);assert.equal(interior.group.visible,true);
 }finally{interior.dispose();}
}));
test('wall receiver and APC share video processing while a failed capture cannot claim a live feed',()=>withDocument(()=>{
 const site={boxes:[],doors:[],ground:()=>0},mate={id:'alpha',name:'ALPHA',x:0,y:0,z:8,yaw:0,hp:80},op={site,mates:[mate],mission:{hazard:'clear'},player:{x:0,z:1},grid:{circuits:{cameras:true}},time:12,status:'active'},renderer=fakeRenderer(stage=>{if(stage==='render')throw Error('declared render failure');}).renderer;
 const monitor=createCameraMonitorView(T,{site,devices:[{circuit:'cameras',x:0,z:0,yaw:0}],op,scene:{},renderer});
 try{assert.equal(monitor.root.getObjectByName('helmet-video-screen').material.fragmentShader,HELMET_VIDEO_FRAGMENT);monitor.update(.1);assert.equal(monitor.state.signal,false);assert.equal(monitor.root.visible,true);assert.equal(renderer.xr.enabled,true);op.grid.circuits.cameras=false;monitor.update(.1);assert.equal(monitor.state.powered,false);assert.equal(monitor.state.strength,0);}finally{monitor.dispose();}
}));
function weldRange(arsenal=null){const op=operation(arsenal);op.site.doors.push({id:'interface-door',x:0,z:1.2,axis:'z',width:2,open:0,mode:'auto',welded:false});return op;}
test('welder contact exists only during accepted fuel use at the physical door face and is cleared on release and resume',()=>{
 const op=weldRange(),before=op.arsenal.checkpoint();op.step(.05,{use:true});const w=op.player.welding;assert.ok(w);assert.equal(w.id,'interface-door');assert.equal(w.cut,false);near(w.at[0],0);near(w.at[1],1.66);near(w.at[2],1.07);assert.ok(op.arsenal.state.welderFuelPct<before.welderFuelPct);assert.deepEqual(op.arsenal.state.loaded,before.loaded);
 const cp=JSON.parse(JSON.stringify(op.checkpoint()));assert.equal(cp.welding,undefined);const again=createFieldOperation({mission,resume:cp});assert.equal(again.player.welding,null);op.step(.01,{});assert.equal(op.player.welding,null);
});
test('empty or refused welder actions cannot create a contact packet or spend ammunition',()=>{
 for(const patch of [{welderFuelPct:0,welderCartridges:0},null]){
  const base=operation().arsenal.checkpoint(),op=weldRange(patch?{...base,...patch}:base),before=op.arsenal.checkpoint();if(!patch)op.player.reloading=1;op.step(.05,{use:true});assert.equal(op.player.welding,null);assert.deepEqual(op.arsenal.state.loaded,before.loaded);assert.equal(op.arsenal.state.welderFuelPct,before.welderFuelPct);
 }
 const op=weldRange(),fuel=op.arsenal.state.welderFuelPct;op.step(.05,{use:true,yaw:Math.PI});assert.equal(op.player.welding,null);assert.equal(op.arsenal.state.welderFuelPct,fuel);
});

test('welder refuses a ray outside the actual leaf instead of welding empty space',()=>{
 for(const aim of [{yaw:.9,pitch:0},{yaw:0,pitch:1.2},{yaw:0,pitch:-1.2}]){const op=weldRange(),fuel=op.arsenal.state.welderFuelPct;op.step(.05,{use:true,...aim});assert.equal(op.player.welding,null);assert.equal(op.arsenal.state.welderFuelPct,fuel);assert.equal(op.player.use,0);}
});
test('helmet transmission rejects non-finite health and receiver coordinates without leaking NaN',()=>{
 const m={id:'a',hp:100,x:0,y:0,z:2,yaw:0},op={mates:[m],site:{boxes:[],doors:[]},mission:{}};m.hp=NaN;assert.equal(helmetFeed(op),null);m.hp=100;
 for(const receiver of [{x:NaN,y:0,z:0},{x:0,y:Infinity,z:0},null])assert.deepEqual(helmetLink(op,0,receiver),{strength:0,degraded:false,distance:0});
});


test('helmet capture runs optional camera lighting inside its restoration scope, including a failed draw',()=>{
 for(const fail of [false,true]){
  const camera={position:new T.Vector3(80,1.8,20)},main={position:[0,2,0],intensity:3},live={...main},order=[];
  const {renderer,state,previous}=fakeRenderer(stage=>{if(stage!=='render')return;order.push('draw');assert.deepEqual(live.position,[80,1.8,20]);assert.equal(live.intensity,9);if(fail)throw Error('scoped draw failure');});
  const withCameraLighting=(eye,draw)=>{assert.equal(eye,camera.position);const before={...live};order.push('light');try{live.position=[eye.x,eye.y,eye.z];live.intensity=9;return draw();}finally{Object.assign(live,before);order.push('restore');}};
  const draw=()=>captureHelmetFeed(T,renderer,{},camera,{},[],[],withCameraLighting);if(fail)assert.throws(draw,/scoped draw failure/);else draw();
  assert.deepEqual(order,['light','draw','restore']);assert.deepEqual(live,main);assert.deepEqual(state,{target:previous,face:2,mip:1});
 }
});
test('APC and wall receivers pass each actual helmet eye to the optional lighting callback',()=>withDocument(()=>{
 const site={boxes:[],doors:[],ground:()=>0},mate={id:'a',name:'A',x:70,y:0,z:30,yaw:.7,hp:80},op={site,mates:[mate],mission:{hazard:'clear'},player:{x:0,z:1},grid:{circuits:{cameras:true}},vehicle:{x:0,z:0,yaw:0,speed:0,hp:300},time:0,status:'active',target:null},eyes=[];
 const {renderer}=fakeRenderer(),withCameraLighting=(eye,draw)=>{eyes.push(eye.toArray());return draw();},interior=buildInterior(T,{renderer,scene:{},withCameraLighting}),monitor=createCameraMonitorView(T,{site,devices:[{circuit:'cameras',x:0,z:0,yaw:0}],op,scene:{},renderer,withCameraLighting});
 try{interior.update(.1,op,'command');monitor.update(.1);assert.equal(eyes.length,2);for(const eye of eyes)assert.deepEqual(eye,helmetFeed(op).position);}finally{interior.dispose();monitor.dispose();}
}));
test('site lamp selection temporarily follows another camera with unchanged time, alarm, blackout and flicker; every exit restores the main pool',()=>{
 const previousDocument=globalThis.document;globalThis.document={createElement:()=>{const c=canvas(),noop=()=>{},data=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),q=new Proxy(c.q,{get:(o,k)=>k in o?o[k]:k==='getImageData'?data:k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):noop});c.getContext=()=>q;return c;}};
 initFigures(T);const site={id:'camera-light-scope',env:'colony',indoor:true,height:3.4,rooms:[{id:'room',x:0,z:0,gx:0,gz:0,kind:'corridor',open:false}],links:[],boxes:[],doors:[],vents:[],props:[],lamps:[0,1,2,120,121,122].map((x,i)=>({x,y:3,z:0,bare:true,flicker:i%2===0,outdoor:i===4})),ground:()=>0,bounds:{minX:-5,maxX:130,minZ:-5,maxZ:5},spawn:{x:0,z:0},points:[],seed:7};let view;
 const snapshot=pool=>pool.map(p=>({position:p.position.toArray(),color:p.color.toArray(),intensity:p.intensity}));
 try{
  view=createSiteView(T,new T.Scene(),site,{quality:0,renderer:null});const pool=view.air.lights,main={x:0,y:1.6,z:0},other={x:120,y:1.8,z:0};assert.equal(pool.length,3);
  for(const flags of [{alarm:0,dark:false,off:false},{alarm:1,dark:false,off:false},{alarm:0,dark:true,off:true}]){
   view.update(4.25,main,flags);const before=snapshot(pool),time=shared.time.value,update=view.update;view.update=()=>{throw Error('camera lighting must not step site animation');};
   try{for(const fail of [false,true]){
    const draw=()=>view.withCameraLighting(other,()=>{assert.equal(shared.time.value,time);assert.deepEqual(pool.map(p=>p.position.x),[120,121,122]);
     pool.forEach((p,i)=>{const l=site.lamps[i+3],d=(l.x-other.x)**2+(l.z-other.z)**2,f=l.flicker?(Math.sin(time*23+i)+Math.sin(time*7.3+l.x)>.35?1:.12):1,fade=Math.max(0,1-Math.sqrt(d)/34),expected=(l.outdoor?26:21)*f*fade*(flags.dark?.05:1)*(flags.off&&!l.outdoor?i<1?.1:0:1);near(p.intensity,expected);assert.equal(p.color.getHex(),flags.off||flags.alarm>0&&i%2?0xff3b22:view.palette.lamp);});
     const during=snapshot(pool);view.withCameraLighting(main,()=>assert.deepEqual(pool.map(p=>p.position.x),[0,1,2]));assert.deepEqual(snapshot(pool),during,'nested camera restores the enclosing camera pool');if(fail)throw Error('light scope failure');return 17;});
    if(fail)assert.throws(draw,/light scope failure/);else assert.equal(draw(),17);assert.deepEqual(snapshot(pool),before);assert.equal(shared.time.value,time);
   }}finally{view.update=update;}
  }
 }finally{view?.dispose();if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;}
});
