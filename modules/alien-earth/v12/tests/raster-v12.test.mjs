import test, {afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {EARTH_DATA} from '../src/alien-earth-data.js';
import {EarthEngine,blocked,newState} from '../src/alien-earth-core.js';
import {EarthRenderer} from '../src/alien-earth-renderer.js';
import {drawReferenceHumanV10,drawReferenceWeaponV10} from '../src/alien-earth-reference-art-v10.js';
import {drawReferenceHumanV11,drawReferenceWeaponV11,drawReferenceBackdropV11} from '../src/alien-earth-reference-art-v11.js';
import {
  EARTH_RASTER_ASSETS_V12 as ASSETS,EARTH_RASTER_PROP_OVERRIDES_V12 as OVERRIDES,
  getEarthRoomPanoramaPlanV12,drawEarthRoomPanoramaV12,
  resolveEarthRasterURLV12,preloadEarthRasterV12,getEarthRasterDiagnosticsV12,resetEarthRasterV12,
  getEarthRasterPlacementV12,getEarthRasterPropPlanV12,getEarthRasterBackdropPlanV12,
  selectEarthRasterHumanV12,selectEarthRasterCreatureV12,selectEarthRasterPropV12,
  isEarthRasterActionActiveV12,getEarthRasterPreviewPoseV12,
  drawEarthRasterHumanV12,drawEarthRasterCreatureV12,drawEarthRasterPropV12,drawEarthRasterBackdropV12
} from '../src/alien-earth-raster-v12.js';

const BASE='https://example.invalid/dlc/alien-earth/v12/index.html';
const PANORAMA_ROOMS=Array.from({length:70},(_,i)=>'R'+String(i+1).padStart(2,'0'));
const room=EARTH_DATA.rooms.find(r=>r.id==='R18');
const diagnostic=id=>getEarthRasterDiagnosticsV12().assets.find(a=>a.id===id);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
afterEach(()=>resetEarthRasterV12());

// Real loader with an explicit Image double: completion, decode failure and
// dimensions are controlled independently. No network or DOM is simulated as
// a browser acceptance test; Chromium separately verifies actual PNG decoding.
function imageEnvironment(mode='loading'){
  const images=[],events=[];
  class ImageDouble{
    constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;images.push(this);}
    set src(value){
      this.url=value;this.id=value.split('/').at(-1).replace(/\.png$/,'');
      if(mode==='ready')this.finish();
      if(mode==='error')this.fail();
      if(mode==='wrong-size')this.finish(1,1);
    }
    finish(width=ASSETS[this.id].width,height=ASSETS[this.id].height){this.naturalWidth=width;this.naturalHeight=height;this.complete=true;this.onload?.();}
    fail(){this.complete=true;this.naturalWidth=0;this.naturalHeight=0;this.onerror?.();}
  }
  resetEarthRasterV12({ImageCtor:ImageDouble,baseURI:BASE,inline:{},notify:event=>events.push(event)});
  return {images,events};
}

// Canvas trace implements state and affine transforms, rather than treating
// save/restore/scale as no-ops. The production renderer runs on this context.
function canvasTrace({rejectImage=false}={}){
  const calls=[],stack=[];
  let state={globalAlpha:1,fillStyle:'#000',strokeStyle:'#000',lineWidth:1,globalCompositeOperation:'source-over',matrix:[1,0,0,1,0,0]};
  const record=(name,args)=>calls.push({name,args,alpha:state.globalAlpha,fill:state.fillStyle,stroke:state.strokeStyle,matrix:[...state.matrix]});
  const multiply=([aa,bb,cc,dd,ee,ff])=>{
    const [a,b,c,d,e,f]=state.matrix;
    state.matrix=[a*aa+c*bb,b*aa+d*bb,a*cc+c*dd,b*cc+d*dd,a*ee+c*ff+e,b*ee+d*ff+f];
  };
  const methods={
    save(){stack.push({...state,matrix:[...state.matrix]});record('save',[]);},
    restore(){assert.ok(stack.length,'unbalanced canvas restore');state=stack.pop();record('restore',[]);},
    translate(x,y){record('translate',[x,y]);multiply([1,0,0,1,x,y]);},
    scale(x,y){record('scale',[x,y]);multiply([x,0,0,y,0,0]);},
    rotate(a){record('rotate',[a]);multiply([Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0]);},
    transform(...m){record('transform',m);multiply(m);},
    setTransform(...m){state.matrix=m;record('setTransform',m);},
    resetTransform(){state.matrix=[1,0,0,1,0,0];},
    drawImage(...args){if(rejectImage){record('drawImageRejected',args);throw new Error('decode/draw rejected');}record('drawImage',args);},
    createLinearGradient(){return {addColorStop(){}};},
    createRadialGradient(){return {addColorStop(){}};},
    measureText(text){return {width:String(text).length*6};},
    getLineDash(){return [];}
  };
  const c=new Proxy(methods,{
    get(target,key){if(key in target)return target[key];if(key in state)return state[key];return (...args)=>record(key,args);},
    set(target,key,value){state[key]=value;return true;}
  });
  return {c,calls,images:()=>calls.filter(call=>call.name==='drawImage'),depth:()=>stack.length};
}
const rendererFor=trace=>new EarthRenderer({getContext:()=>trace.c});
const freeze=value=>{if(value&&typeof value==='object'){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;};

test('raster module imports with DOM and Image access forbidden',()=>{
  const url=new URL('../src/alien-earth-raster-v12.js',import.meta.url).href;
  const code=`for(const key of ['document','Image'])Object.defineProperty(globalThis,key,{get(){throw new Error('top-level '+key);}});await import(${JSON.stringify(url)});console.log('dom-free');`;
  const run=spawnSync(process.execPath,['--input-type=module','-e',code],{encoding:'utf8'});
  assert.equal(run.status,0,run.stderr);assert.match(run.stdout,/dom-free/);
});

test('every admitted PNG matches the independent manifest IDs, bytes and dimensions',()=>{
  const manifest=JSON.parse(readFileSync(new URL('../../../../docs/development/alien-earth-v12/manifest.json',import.meta.url)));
  assert.deepEqual(Object.keys(ASSETS).sort(),manifest.assets.map(asset=>asset.id).sort());
  for(const asset of Object.values(ASSETS)){
    const original=manifest.assets.find(a=>a.id===asset.id);assert.ok(original,asset.id);
    const bytes=readFileSync(new URL('../'+asset.path,import.meta.url));
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16),asset.width);assert.equal(bytes.readUInt32BE(20),asset.height);
    assert.equal(bytes[24],8);
    const panorama=PANORAMA_ROOMS.some(room=>'room-'+room.toLowerCase()===asset.id);
    const texture=['earth-day','earth-night'].includes(asset.id);
    assert.equal(bytes[25],panorama||texture?2:6);
    if(panorama){
      assert.equal(original.baseline,asset.pivot[1]);
      assert.equal(original.roomWidth,asset.roomWidth);
      assert.equal(original.roomChapter,asset.chapter);
      assert.equal(original.kit,asset.kit);
    }
    assert.equal(original.pngColorType,bytes[25]);
    assert.equal(bytes.length,original.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),original.sha256);
    assert.equal(asset.exact,false);assert.ok(Object.isFrozen(asset)&&Object.isFrozen(asset.source)&&Object.isFrozen(asset.pivot));
    const [x,y,w,h]=asset.source,[bx,by,bw,bh]=asset.bounds;
    assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=asset.width&&y+h<=asset.height,asset.id);
    assert.ok(x<=bx&&y<=by&&x+w>=bx+bw&&y+h>=by+bh,asset.id+' clipped visible content');
  }
});

test('relative URLs follow the document location and standalone inline data takes precedence',()=>{
  assert.equal(resolveEarthRasterURLV12('mcsx',{baseURI:BASE}),'https://example.invalid/dlc/alien-earth/v12/assets/raster-v12/mcsx.png');
  const inline='data:image/png;base64,aGVsbG8=';
  assert.equal(resolveEarthRasterURLV12('mcsx',{baseURI:'file:///offline/game.html',inline:{[ASSETS.mcsx.path]:inline}}),inline);
  assert.equal(resolveEarthRasterURLV12('mcsx',{baseURI:'invalid'}),null);
  for(const id of ['absent','constructor','__proto__'])assert.equal(resolveEarthRasterURLV12(id,{baseURI:BASE}),null);
});

test('missing browser image facilities preserve the real V10 weapon drawing',()=>{
  resetEarthRasterV12({ImageCtor:null,baseURI:BASE,inline:{}});
  const trace=canvasTrace();drawReferenceWeaponV10(trace.c,20,30,'mcsx');
  assert.equal(trace.images().length,0);assert.ok(trace.calls.some(c=>c.name==='roundRect'));
  assert.equal(diagnostic('mcsx').status,'unavailable');assert.equal(trace.depth(),0);
});

test('loading images fall back until their completion event, without duplicate requests',()=>{
  const env=imageEnvironment(),loading=canvasTrace();
  drawReferenceWeaponV10(loading.c,20,30,'mcsx');drawReferenceWeaponV10(loading.c,20,30,'mcsx');
  assert.equal(env.images.length,1);assert.equal(loading.images().length,0);assert.ok(loading.calls.some(c=>c.name==='roundRect'));
  assert.equal(diagnostic('mcsx').status,'loading');
  env.images[0].finish();const ready=canvasTrace();drawReferenceWeaponV10(ready.c,20,30,'mcsx');
  assert.equal(ready.images().length,1);assert.equal(ready.calls.some(c=>c.name==='roundRect'),false);
  assert.deepEqual(env.events,[{id:'mcsx',status:'ready',error:null}]);assert.equal(ready.depth(),0);
});

for(const mode of ['error','wrong-size'])test(mode+' PNG keeps the real V11 weapon fallback and caches the failure',()=>{
  const env=imageEnvironment(mode),trace=canvasTrace();
  drawReferenceWeaponV11(trace.c,0,0,'mcsx');drawReferenceWeaponV11(trace.c,0,0,'mcsx');
  assert.equal(trace.images().length,0);assert.ok(trace.calls.some(c=>c.name==='roundRect'));
  assert.equal(env.images.length,1);assert.equal(diagnostic('mcsx').status,'error');
  assert.equal(diagnostic('mcsx').error,mode==='error'?'image-load-failed':'unexpected-image-dimensions');assert.equal(trace.depth(),0);
});

test('drawImage rejection restores Canvas state and resumes the historical drawing',()=>{
  imageEnvironment('ready');const trace=canvasTrace({rejectImage:true});trace.c.globalAlpha=.34;
  drawReferenceWeaponV11(trace.c,71,84,'mcsx');
  assert.ok(trace.calls.some(c=>c.name==='drawImageRejected'));assert.ok(trace.calls.some(c=>c.name==='roundRect'));
  assert.equal(trace.c.globalAlpha,.34);assert.equal(trace.depth(),0);
  assert.equal(diagnostic('mcsx').error,'image-draw-failed');assert.equal(diagnostic('mcsx').draws,0);
});

test('preload reports all assets once and stale callbacks cannot corrupt a new loader',()=>{
  const count=Object.keys(ASSETS).length,old=imageEnvironment();preloadEarthRasterV12();preloadEarthRasterV12();assert.equal(old.images.length,count);
  const current=imageEnvironment('ready');preloadEarthRasterV12();old.images[0].fail();
  assert.equal(old.events.length,0);assert.equal(current.images.length,count);assert.equal(current.events.length,count);
  assert.ok(getEarthRasterDiagnosticsV12().assets.every(a=>a.status==='ready'));
  const copy=getEarthRasterDiagnosticsV12();copy.assets[0].status='forged';assert.equal(diagnostic(copy.assets[0].id).status,'ready');
});

test('cropped placement preserves uniform scale and maps the measured pivot to the same point when mirrored',()=>{
  imageEnvironment('ready');
  for(const facing of [-1,1]){
    const trace=canvasTrace();assert.equal(drawEarthRasterHumanV12(trace.c,153,507,'joe',{weapon:'mcsx',scale:.9,facing}),true);
    const draw=trace.images()[0],asset=ASSETS['joe-mcsx-idle'],p=diagnostic(asset.id).lastDraw;
    assert.equal(draw.args.length,9);assert.deepEqual(draw.args.slice(1,5),asset.source);
    close(p.width/p.sourceWidth,p.height/p.sourceHeight);close(p.visibleHeight,122*.9);
    const px=p.offsetX+(p.pivotX-p.sourceX)*p.factor,py=p.offsetY+(p.pivotY-p.sourceY)*p.factor;
    close(draw.matrix[0]*px+draw.matrix[2]*py+draw.matrix[4],153);
    close(draw.matrix[1]*px+draw.matrix[3]*py+draw.matrix[5],507);
    close(p.offsetY+(asset.bounds[1]+asset.bounds[3]-p.sourceY)*p.factor,0);
    assert.equal(trace.depth(),0);
  }
  for(const options of [{maxWidth:0},{maxWidth:NaN,maxHeight:10},{maxHeight:10,scale:-1},{maxHeight:10,facing:0},{maxHeight:10,x:Infinity}])assert.equal(getEarthRasterPlacementV12('mcsx',options),null);
  assert.equal(getEarthRasterPlacementV12('constructor',{maxHeight:10}),null);
});

test('idle Joe is one complete sprite with no second weapon, including V11 delegation',()=>{
  imageEnvironment('ready');const trace=canvasTrace();drawReferenceHumanV11(trace.c,150,500,'joe',{weapon:'mcsx',chapter:1});
  assert.deepEqual(trace.images().map(c=>c.args[0].id),['joe-mcsx-idle']);
  assert.equal(diagnostic('mcsx').draws,0);assert.equal(trace.depth(),0);
});

test('V10 hands and moving Joe keep their body animation while using the MCS-X weapon hook',()=>{
  imageEnvironment('ready');
  for(const draw of [drawReferenceHumanV10,drawReferenceHumanV11]){
    const trace=canvasTrace();draw(trace.c,150,500,'joe',{weapon:'mcsx',chapter:1,moving:true,time:.13});
    assert.deepEqual(trace.images().map(c=>c.args[0].id),['mcsx']);assert.ok(trace.calls.some(c=>c.name==='lineTo'));
    assert.equal(trace.depth(),0);
  }
});

test('Joe pose, costume and secondary-weapon exclusions use the actual vector fallback',()=>{
  imageEnvironment('ready');
  const cases=[
    [{crouching:true},['mcsx']],[{lowPassage:true},[]],[{carrying:true},[]],
    [{chapter:6},['mcsx']],[{weapon:'maxim9'},[]],[{weapon:'none'},[]],[{raster:false},['mcsx']],[{acting:true},['mcsx']]
  ];
  for(const [change,images] of cases){
    const pose={weapon:'mcsx',chapter:1,...change},trace=canvasTrace();
    assert.equal(selectEarthRasterHumanV12('joe',pose),null);drawReferenceHumanV11(trace.c,0,0,'joe',pose);
    assert.deepEqual(trace.images().map(c=>c.args[0].id),images);assert.ok(trace.calls.some(c=>c.name==='roundRect'));
    assert.equal(trace.depth(),0);
  }
});

test('Arthur has a healthy idle sprite and preserves the existing moving and armed poses',()=>{
  imageEnvironment('ready');const idle=canvasTrace();drawReferenceHumanV11(idle.c,0,0,'arthur',{weapon:'none'});
  assert.deepEqual(idle.images().map(c=>c.args[0].id),['arthur-idle']);
  for(const pose of [{moving:true},{crouching:true},{lowPassage:true},{carrying:true},{raster:false},{weapon:'mcsx'}]){
    assert.equal(selectEarthRasterHumanV12('arthur',pose),null);
  }
});

test('Wendy rescue costume is admitted only in its chapter, empty-handed and at rest',()=>{
  imageEnvironment('ready');
  const pose={chapter:2,weapon:'none',initial:false};
  const trace=canvasTrace();drawReferenceHumanV11(trace.c,150,500,'wendy',pose);
  assert.deepEqual(trace.images().map(c=>c.args[0].id),['wendy-idle']);
  for(const change of [{chapter:0},{chapter:1},{chapter:3},{initial:true},{weapon:'cutter'},{weapon:'cutter',cutterIntact:false},{moving:true},{acting:true},{crouching:true},{carrying:true},{lowPassage:true}]){
    const next={...pose,...change},fallback=canvasTrace();assert.equal(selectEarthRasterHumanV12('wendy',next),null);
    drawReferenceHumanV11(fallback.c,0,0,'wendy',next);assert.equal(fallback.images().length,0);assert.ok(fallback.calls.some(c=>c.name==='roundRect'));
  }
});

test('catalogue rescue preview selects a compatible pose without overriding gameplay defaults',()=>{
  for(const role of ['wendy','curly','nibs']){
    const pose=getEarthRasterPreviewPoseV12(role);assert.equal(pose.chapter,2);assert.equal(pose.weapon,'none');
    assert.equal(selectEarthRasterHumanV12(role,pose),role+'-idle');assert.equal(selectEarthRasterHumanV12(role,{chapter:0,weapon:'none'}),null);
    pose.chapter=0;assert.equal(getEarthRasterPreviewPoseV12(role).chapter,2);
  }
  for(const role of ['joe','arthur','kirsh','unknown'])assert.equal(getEarthRasterPreviewPoseV12(role),null);
});

test('Kirsh, Curly and Nibs use distinct ready sprites only for compatible idle costumes',()=>{
  imageEnvironment('ready');
  for(const role of ['kirsh','curly','nibs']){
    const pose={chapter:2,weapon:'none'},trace=canvasTrace();drawReferenceHumanV11(trace.c,150,500,role,pose);
    assert.deepEqual(trace.images().map(c=>c.args[0].id),[role+'-idle']);assert.equal(trace.depth(),0);
    for(const change of [{moving:true},{acting:true},{crouching:true},{lowPassage:true},{carrying:true},{weapon:'mcsx'},{raster:false}])assert.equal(selectEarthRasterHumanV12(role,{...pose,...change}),null);
  }
  for(const chapter of [0,1,3,4,5,6,7])for(const role of ['curly','nibs'])assert.equal(selectEarthRasterHumanV12(role,{chapter,weapon:'none'}),null);
  assert.equal(selectEarthRasterHumanV12('kirsh',{chapter:0,weapon:'none'}),'kirsh-idle');
});

test('Nibs keeps the rescue palette in loading and moving fallbacks without recoloring other chapters',()=>{
  resetEarthRasterV12({ImageCtor:null,baseURI:BASE,inline:{}});
  for(const moving of [false,true]){
    const trace=canvasTrace();drawReferenceHumanV11(trace.c,0,0,'nibs',{chapter:2,weapon:'none',moving});
    assert.ok(trace.calls.some(c=>c.name==='roundRect'&&c.args[0]===-18&&c.args[1]===-87&&c.fill==='#7b8280'));
  }
  const original=canvasTrace();drawReferenceHumanV11(original.c,0,0,'nibs',{chapter:0,weapon:'none',moving:true});
  assert.ok(original.calls.some(c=>c.name==='roundRect'&&c.args[0]===-18&&c.args[1]===-87&&c.fill==='#795947'));
});

test('actual rescue player reaches Wendy idle and falls back during actions or a selected cutter',()=>{
  imageEnvironment('ready');const state=newState();state.chapter=2;state.room='R09';state.visited=['R09'];
  state.completed=EARTH_DATA.chapters.slice(0,2).flatMap(c=>c.goals);
  const engine=new EarthEngine(state),draw=()=>{const trace=canvasTrace();rendererFor(trace).draw(engine,0);return trace;};
  assert.equal(engine.character.id,'wendy');assert.equal(engine.weaponId,'none');
  assert.equal(draw().images().filter(c=>c.args[0].id==='wendy-idle').length,1);
  engine.fireCooldown=.2;assert.equal(draw().images().filter(c=>c.args[0].id==='wendy-idle').length,0);
  engine.fireCooldown=0;engine.gear.observedCutter=true;engine.state.completed.push('AE-58');engine.gear.selected='cutter';
  assert.equal(engine.weaponId,'cutter');const cutter=draw();assert.equal(cutter.images().filter(c=>c.args[0].id==='wendy-idle').length,0);
  assert.ok(cutter.calls.some(c=>c.name==='lineTo'&&c.args[0]===43&&c.args[1]===-99),'visible cutter was masked');
  assert.equal(isEarthRasterActionActiveV12({}),false);
  for(const active of [{hold:{}},{serviceAction:{}},{actionV3:{}},{reloadTime:.1},{fireCooldown:.1},{effects:[{kind:'resonance'}]}])assert.equal(isEarthRasterActionActiveV12(active),true);
});

test('prop admission is exactly the eight existing Zoo IDs, never a generic type replacement',()=>{
  const selected=EARTH_DATA.rooms.flatMap(r=>r.props.filter(p=>selectEarthRasterPropV12(p,r)).map(p=>p.id));
  assert.deepEqual(selected.sort(),['R18-0','R18-4','R18-island','R18-wall0','R18-wall1','R18-wall2','R18-wall3','R18-wall4'].sort());
  const prop=room.props.find(p=>p.id==='R18-0');
  assert.equal(selectEarthRasterPropV12(prop,{...room,id:'R17'}),null);
  assert.equal(selectEarthRasterPropV12(prop,{...room,props:[]}),null);
  assert.equal(selectEarthRasterPropV12({...prop,type:'cargo'},room),null);
  assert.equal(selectEarthRasterPropV12({type:'console',x:490,w:40},room),null);
  assert.equal(selectEarthRasterPropV12({id:'constructor',type:'cryo'},room),null);
});

test('real prop renderer retains depth, occlusion, full supports and all collision answers',()=>{
  imageEnvironment('ready');const frozenRoom=freeze(structuredClone(room)),before=JSON.stringify(frozenRoom);
  const points=[];for(let x=60;x<room.width;x+=43)for(let z=25;z<=225;z+=25)points.push([x,z]);
  const collisions=points.map(([x,z])=>blocked(frozenRoom,x,z));
  for(const id of Object.keys(OVERRIDES)){
    const prop=frozenRoom.props.find(p=>p.id===id),trace=canvasTrace(),renderer=rendererFor(trace);
    renderer.camera=prop.x-300;const engine=freeze({room:frozenRoom,player:{x:prop.x+prop.w/2,z:-1},powered:true});
    renderer.prop(prop,engine);
    assert.equal(trace.images().length,prop.type==='cryo'?3:id==='R18-island'?2:1,id);
    assert.ok(trace.images().every(c=>c.alpha===.34),id+' lost occlusion');
    assert.equal(trace.c.globalAlpha,1);assert.equal(trace.depth(),0);
    const plan=getEarthRasterPropPlanV12(prop,frozenRoom,{x:300,y:renderer.foot(prop.z)});
    assert.ok(trace.calls.some(c=>c.name==='fillRect'&&c.args.every((value,i)=>value===[plan.support.x,plan.support.y,plan.support.w,plan.support.h][i])),id+' support missing');
    if(prop.type==='wall-panel')assert.equal(trace.images()[0].matrix[5],267);
    else if(prop.type==='wall-light')assert.equal(trace.images()[0].matrix[5],245);
    else{close(plan.support.y,renderer.foot(prop.z)-prop.h);close(plan.support.h,prop.h+prop.d*.9);assert.equal(plan.support.w,prop.w);}
  }
  assert.equal(JSON.stringify(frozenRoom),before);
  assert.deepEqual(points.map(([x,z])=>blocked(frozenRoom,x,z)),collisions);
});

test('a corrupt or pending prop PNG leaves the historical prop silhouette and no raster support',()=>{
  const prop=room.props.find(p=>p.id==='R18-0');
  const render=()=>{const trace=canvasTrace();rendererFor(trace).prop(prop,{room,player:{x:0,z:125},powered:true});return trace;};
  resetEarthRasterV12({ImageCtor:null,baseURI:BASE,inline:{}});const baseline=render().calls;
  for(const mode of ['loading','error','wrong-size']){
    imageEnvironment(mode);const trace=render();assert.equal(trace.images().length,0);assert.deepEqual(trace.calls,baseline,mode);assert.equal(trace.depth(),0);
  }
});

test('Zoo cabinet occupies a clear wall band and its backdrop hook cannot add a collider',()=>{
  imageEnvironment('ready');const frozenRoom=freeze(structuredClone(room)),before=JSON.stringify(frozenRoom);
  const plan=getEarthRasterBackdropPlanV12(frozenRoom,40),trace=canvasTrace();
  assert.ok(plan.support.y>214&&plan.support.y+plan.support.h<304);assert.ok(plan.support.x+40>=400&&plan.support.x+plan.support.w+40<=500);
  drawReferenceBackdropV11({c:trace.c,camera:40},{room:frozenRoom});
  assert.deepEqual(trace.images().map(c=>c.args[0].id),['zoo-cabinet']);assert.equal(trace.images()[0].matrix[4],410);
  assert.equal(drawEarthRasterBackdropV12(trace.c,{...frozenRoom,id:'R17'},40),false);
  assert.equal(getEarthRasterBackdropPlanV12({...frozenRoom,setDressing:'cryo'},40),null);
  assert.equal(JSON.stringify(frozenRoom),before);assert.equal(trace.depth(),0);
});

test('Zoo lamp swaps real lit/unlit PNGs at the same wall anchor and removes the glow without power',()=>{
  imageEnvironment('ready');const prop=room.props.find(p=>p.id==='R18-wall0');
  const lit=canvasTrace(),renderer=rendererFor(lit);renderer.prop(prop,{room,player:{x:0,z:125},powered:true});
  assert.deepEqual(lit.images().map(c=>c.args[0].id),['zoo-wall-light']);
  const placement=diagnostic('zoo-wall-light').lastDraw;close(placement.visibleWidth,52);
  const visibleCenter=placement.y+placement.offsetY+(ASSETS['zoo-wall-light'].bounds[1]-placement.sourceY+ASSETS['zoo-wall-light'].bounds[3]/2)*placement.factor;
  assert.ok(Math.abs(visibleCenter-233)<2,'lamp moved away from its original wall center');
  const dark=canvasTrace();rendererFor(dark).prop(prop,{room,player:{x:0,z:125},powered:false});
  assert.deepEqual(dark.images().map(c=>c.args[0].id),['zoo-wall-light-off']);assert.equal(dark.depth(),0);
  const off=diagnostic('zoo-wall-light-off').lastDraw;close(off.x,placement.x);close(off.y,placement.y);close(off.visibleWidth,placement.visibleWidth);
  assert.ok(Math.abs(off.visibleHeight-placement.visibleHeight)<.1);
  assert.equal(dark.calls.some(c=>c.name==='fillRect'&&c.args[1]===175&&c.args[3]===160),false,'unlit lamp retained the halo');
});

test('an unavailable unlit lamp falls back to the unlit Canvas, never to the ready lit PNG',()=>{
  const env=imageEnvironment();preloadEarthRasterV12();env.images.find(i=>i.id==='zoo-wall-light').finish();
  const prop=room.props.find(p=>p.id==='R18-wall0'),render=()=>{const trace=canvasTrace();rendererFor(trace).prop(prop,{room,player:{x:0,z:125},powered:false});return trace;};
  const loading=render();assert.equal(loading.images().length,0);assert.ok(loading.calls.some(c=>c.name==='roundRect'&&c.fill==='#304846'));
  env.images.find(i=>i.id==='zoo-wall-light-off').fail();const failed=render();assert.equal(failed.images().length,0);
  assert.equal(diagnostic('zoo-wall-light').draws,0);assert.equal(failed.depth(),0);
});

test('native R18 actually draws the unlit variant while keeping its real power and world state unchanged',()=>{
  imageEnvironment('ready');const state=newState();state.chapter=4;state.room='R18';state.visited=['R18'];state.completed=EARTH_DATA.chapters.slice(0,4).flatMap(c=>c.goals);
  const engine=new EarthEngine(state),before=JSON.stringify(engine.state),trace=canvasTrace();assert.equal(engine.powered,false);
  rendererFor(trace).draw(engine,0);
  assert.ok(trace.images().some(c=>c.args[0].id==='zoo-wall-light-off'));
  assert.equal(trace.images().some(c=>c.args[0].id==='zoo-wall-light'),false);
  assert.equal(engine.powered,false);assert.equal(JSON.stringify(engine.state),before);assert.equal(trace.depth(),0);
});

test('pipette stand rests on the actual table surface, inherits occlusion and cannot outlive a failed table',()=>{
  const prop=room.props.find(p=>p.id==='R18-island'),y=411+prop.z*1.08;
  imageEnvironment('ready');const trace=canvasTrace();rendererFor(trace).prop(prop,{room,player:{x:700,z:50},powered:true});
  assert.deepEqual(trace.images().map(c=>c.args[0].id),['zoo-lab-table','zoo-pipette']);
  assert.ok(trace.images().every(c=>c.alpha===.34));
  const table=diagnostic('zoo-lab-table').lastDraw,detail=diagnostic('zoo-pipette').lastDraw;
  const pixelX=table.pivotX+(detail.x-table.x)/table.factor,pixelY=table.pivotY+(detail.y-table.y)/table.factor;
  assert.ok(pixelX>200&&pixelX<1570&&pixelY>146&&pixelY<300,'stand is outside the stainless tabletop');
  close(detail.offsetY+(ASSETS['zoo-pipette'].bounds[1]+ASSETS['zoo-pipette'].bounds[3]-detail.sourceY)*detail.factor,0);
  const shifted=getEarthRasterPropPlanV12(prop,room,{x:prop.x-300,y}).details[0];close(shifted.x,detail.x-300);close(shifted.y,detail.y);
  const pending=imageEnvironment();preloadEarthRasterV12();pending.images.find(i=>i.id==='zoo-pipette').finish();
  const noTable=canvasTrace();rendererFor(noTable).prop(prop,{room,player:{x:0,z:125},powered:true});assert.equal(noTable.images().length,0);
  pending.images.find(i=>i.id==='zoo-lab-table').fail();const failed=canvasTrace();rendererFor(failed).prop(prop,{room,player:{x:0,z:125},powered:true});assert.equal(failed.images().length,0);
  const missingDetail=imageEnvironment();preloadEarthRasterV12();missingDetail.images.find(i=>i.id==='zoo-lab-table').finish();missingDetail.images.find(i=>i.id==='zoo-pipette').fail();
  const tableOnly=canvasTrace();rendererFor(tableOnly).prop(prop,{room,player:{x:0,z:125},powered:true});assert.deepEqual(tableOnly.images().map(c=>c.args[0].id),['zoo-lab-table']);
});

test('Zoo room sign stays readable above both the rack and cabinet without moving any world object',()=>{
  imageEnvironment('ready');const state=newState();state.chapter=4;state.room='R18';state.visited=['R18'];state.completed=EARTH_DATA.chapters.slice(0,4).flatMap(c=>c.goals);
  const engine=new EarthEngine(state),before=JSON.stringify(engine.room),trace=canvasTrace();rendererFor(trace).backdrop(engine);
  const label=trace.calls.find(c=>c.name==='fillText'&&c.args[0]===room.title.toUpperCase());assert.ok(label);assert.equal(label.args[2],193);
  assert.ok(trace.calls.some(c=>c.name==='roundRect'&&c.args[0]===230&&c.args[1]===146&&c.args[2]===230&&c.args[3]===68));
  assert.equal(JSON.stringify(engine.room),before);
});

test('the real full renderer keeps infected Arthur vectorial and tick telegraph, foam and stun overlays',()=>{
  imageEnvironment('ready');const engine=new EarthEngine();
  engine.enemies=[
    {id:'qa-tick',kind:'tick',x:500,z:125,hp:80,mode:'windup',facing:-1,stun:1,target:{x:120,z:125}},
    {id:'qa-eye',kind:'eye_host',x:650,z:125,hp:80,mode:'observing',facing:1,stun:0}
  ];
  engine.gear.foamUntil['qa-tick']=engine.state.playSeconds+10;
  const before=JSON.stringify(engine.state),trace=canvasTrace();rendererFor(trace).draw(engine,0);
  assert.deepEqual(trace.images().map(c=>c.args[0].id),['room-r01','room-r01','sylvia-idle','species19-adult']);
  assert.ok(trace.calls.some(c=>c.name==='fillText'&&c.args[0]==='!'));
  assert.ok(trace.calls.some(c=>c.name==='fillText'&&c.args[0]==='MOUSSE'));
  assert.ok(trace.calls.some(c=>c.name==='arc'&&c.args[2]===9&&c.stroke==='#92ccc5'));
  assert.ok(trace.calls.some(c=>c.name==='ellipse'&&c.args[0]===-7&&c.args[1]===-101),'infected eye overlay missing');
  assert.equal(diagnostic('arthur-idle').draws,0);assert.equal(JSON.stringify(engine.state),before);assert.equal(trace.depth(),0);
});

test('creature admission does not introduce raster xenomorphs or replace other species',()=>{
  imageEnvironment('ready');
  for(const kind of ['xeno_maginot','xeno_neverland','facehugger','fly','orchid','eye_caged','eye_host']){
    const trace=canvasTrace();assert.equal(selectEarthRasterCreatureV12({kind}),null);
    assert.equal(drawEarthRasterCreatureV12(trace.c,0,0,{kind},0,1),false);assert.equal(trace.calls.length,0);
  }
});

test('priority humans preserve their documented chapter, empty hands and animated action fallbacks',()=>{
  imageEnvironment('ready');
  for(const [role,chapter] of [['morrow',4],['sylvia',0],['boy',7]]){
    const pose={chapter,weapon:'none'},trace=canvasTrace();
    drawReferenceHumanV11(trace.c,150,500,role,pose);
    assert.deepEqual(trace.images().map(c=>c.args[0].id),[role+'-idle']);
    assert.equal(trace.depth(),0);
    for(const change of [{moving:true},{acting:true},{crouching:true},{lowPassage:true},{carrying:true},{weapon:'wy-pistol'},{weapon:'cutter'},{raster:false},{chapter:(chapter+1)%8}]){
      assert.equal(selectEarthRasterHumanV12(role,{...pose,...change}),null,role+' '+JSON.stringify(change));
    }
    const preview=getEarthRasterPreviewPoseV12(role);assert.equal(preview.chapter,chapter);
    assert.equal(preview.weapon,'none');assert.ok(preview.referenceLabel);
    preview.chapter=99;assert.equal(getEarthRasterPreviewPoseV12(role).chapter,chapter);
  }
  assert.equal(selectEarthRasterHumanV12('morrow',{chapter:4}),null,'Morrow defaults to his real equipped pistol');
});

test('native R01 and R31 talk tasks reach Sylvia and Boy without replacing player or objectives',()=>{
  imageEnvironment('ready');
  for(const [roomId,chapter,role] of [['R01',0,'sylvia'],['R31',7,'boy']]){
    const state=newState();state.chapter=chapter;state.room=roomId;state.visited=[roomId];
    state.completed=EARTH_DATA.chapters.slice(0,chapter).flatMap(c=>c.goals);
    const engine=new EarthEngine(state),before=JSON.stringify(engine.state),trace=canvasTrace();
    rendererFor(trace).draw(engine,0);
    assert.equal(trace.images().filter(c=>c.args[0].id===role+'-idle').length,1,roomId);
    assert.equal(JSON.stringify(engine.state),before);assert.equal(trace.depth(),0);
  }
});

test('Lost Boys reference images require the catalogue pose and cannot introduce campaign actors',()=>{
  imageEnvironment('ready');
  for(const role of ['smee','slightly','tootles']){
    const preview=getEarthRasterPreviewPoseV12(role),trace=canvasTrace();
    assert.equal(preview.cataloguePreview,true);assert.equal(preview.chapter,2);
    assert.equal(ASSETS[role+'-idle'].catalogueOnly,true);
    drawReferenceHumanV11(trace.c,120,240,role,preview);
    assert.deepEqual(trace.images().map(c=>c.args[0].id),[role+'-idle']);assert.equal(trace.depth(),0);
    for(let chapter=0;chapter<8;chapter++)assert.equal(selectEarthRasterHumanV12(role,{chapter,weapon:'none'}),null);
    for(const change of [{moving:true},{acting:true},{crouching:true},{carrying:true},{lowPassage:true},{weapon:'mcsx'},{chapter:0},{initial:true},{raster:false},{cataloguePreview:false}])assert.equal(selectEarthRasterHumanV12(role,{...preview,...change}),null,role+' '+JSON.stringify(change));
    assert.deepEqual(EARTH_DATA.rooms.filter(room=>EARTH_DATA.speakerRoles[room.task?.speaker]===role),[]);
    preview.chapter=0;assert.equal(getEarthRasterPreviewPoseV12(role).chapter,2);
  }
});

test('each Lost Boys reference retains the live vector fallback when its own PNG is unavailable',()=>{
  for(const mode of ['error','wrong-size']){
    imageEnvironment(mode);
    for(const role of ['smee','slightly','tootles']){
      const trace=canvasTrace();drawReferenceHumanV11(trace.c,120,240,role,getEarthRasterPreviewPoseV12(role));
      assert.equal(trace.images().length,0);assert.ok(trace.calls.some(call=>call.name==='roundRect'));
      assert.equal(diagnostic(role+'-idle').status,'error');assert.equal(trace.depth(),0);
    }
  }
});

test('three FX portrait costumes require their exact catalogue pose and preserve action/error fallbacks',()=>{
  imageEnvironment('ready');
  for(const role of ['siberian','rashidi','atom']){
    const preview=getEarthRasterPreviewPoseV12(role),trace=canvasTrace();
    assert.equal(preview.cataloguePreview,true);assert.equal(preview.referenceCostume,'fx-'+role);
    assert.match(preview.referenceNote,/Bas de tenue adapté\./);
    assert.equal(ASSETS[role+'-idle'].catalogueOnly,true);assert.equal(ASSETS[role+'-idle'].costumeSource,'fx-portrait');
    drawReferenceHumanV11(trace.c,120,240,role,preview);
    assert.deepEqual(trace.images().map(call=>call.args[0].id),[role+'-idle']);assert.equal(trace.depth(),0);
    for(let chapter=0;chapter<8;chapter++)assert.equal(selectEarthRasterHumanV12(role,{chapter,weapon:'none'}),null);
    for(const change of [{moving:true},{acting:true},{crouching:true},{carrying:true},{lowPassage:true},{weapon:'mcsx'},{initial:true},{raster:false},{cataloguePreview:false},{referenceCostume:'unknown'}])assert.equal(selectEarthRasterHumanV12(role,{...preview,...change}),null,role+' '+JSON.stringify(change));
    preview.referenceCostume='forged';assert.equal(getEarthRasterPreviewPoseV12(role).referenceCostume,'fx-'+role);
  }
  for(const mode of ['error','wrong-size']){
    imageEnvironment(mode);
    for(const role of ['siberian','rashidi','atom']){
      const trace=canvasTrace();drawReferenceHumanV11(trace.c,120,240,role,getEarthRasterPreviewPoseV12(role));
      assert.equal(trace.images().length,0);assert.ok(trace.calls.some(call=>call.name==='roundRect'));assert.equal(trace.depth(),0);
    }
  }
});

test('Siberian naming an R06 scan never turns that native console into an invented human actor',()=>{
  imageEnvironment('ready');
  const state=newState();state.chapter=1;state.room='R06';state.visited=['R06'];
  state.completed=EARTH_DATA.chapters[0].goals.slice();state.player.x=1400;state.player.z=125;
  const engine=new EarthEngine(state),trace=canvasTrace(),renderer=rendererFor(trace),props=[];
  const original=renderer.prop.bind(renderer);renderer.prop=(prop,host)=>{props.push(prop);return original(prop,host);};
  const before=JSON.stringify(engine.state);renderer.draw(engine,0);
  assert.equal(engine.room.task.kind,'scan');assert.equal(engine.room.task.speaker,'Siberian');
  assert.ok(props.some(prop=>prop.type==='console'&&prop.x===engine.room.task.x-48&&prop.w===96&&prop.h===98));
  assert.equal(trace.images().filter(call=>['siberian-idle','rashidi-idle','atom-idle'].includes(call.args[0].id)).length,0);
  assert.equal(JSON.stringify(engine.state),before);assert.equal(trace.depth(),0);
});

test('Yutani, Zaveri and Rahim require their own FX catalogue costume, including safe action and image fallbacks',()=>{
  imageEnvironment('ready');
  for(const role of ['yutani','zaveri','rahim']){
    const preview=getEarthRasterPreviewPoseV12(role),trace=canvasTrace();
    assert.equal(preview.cataloguePreview,true);assert.equal(preview.referenceCostume,'fx-'+role);
    assert.match(preview.referenceNote,/Bas de tenue adapt|bas de tenue adapt/);
    assert.equal(ASSETS[role+'-idle'].catalogueOnly,true);assert.equal(ASSETS[role+'-idle'].exact,false);
    assert.equal(ASSETS[role+'-idle'].costumeSource,role==='yutani'?'fx-portrait':'fx-episode5');
    drawReferenceHumanV11(trace.c,120,240,role,preview);
    assert.deepEqual(trace.images().map(call=>call.args[0].id),[role+'-idle']);assert.equal(trace.depth(),0);
    for(let chapter=0;chapter<8;chapter++)assert.equal(selectEarthRasterHumanV12(role,{chapter,weapon:'none'}),null);
    for(const change of [{moving:true},{acting:true},{crouching:true},{carrying:true},{lowPassage:true},{weapon:'mcsx'},{initial:true},{raster:false},{cataloguePreview:false},{referenceCostume:'fx-siberian'}])
      assert.equal(selectEarthRasterHumanV12(role,{...preview,...change}),null,role+' '+JSON.stringify(change));
    preview.referenceCostume='forged';assert.equal(getEarthRasterPreviewPoseV12(role).referenceCostume,'fx-'+role);
  }
  for(const mode of ['error','wrong-size']){
    imageEnvironment(mode);
    for(const role of ['yutani','zaveri','rahim']){
      const trace=canvasTrace();drawReferenceHumanV11(trace.c,120,240,role,getEarthRasterPreviewPoseV12(role));
      assert.equal(trace.images().length,0);assert.ok(trace.calls.some(call=>call.name==='roundRect'));assert.equal(trace.depth(),0);
    }
  }
});

test('Zaveri remains the R63 field console speaker and the three catalogue references create no talk actor',()=>{
  imageEnvironment('ready');
  const state=newState();state.chapter=4;state.room='R63';state.visited=['R63'];
  state.completed=EARTH_DATA.chapters.slice(0,4).flatMap(chapter=>chapter.goals);state.player.x=1400;state.player.z=125;
  const engine=new EarthEngine(state),trace=canvasTrace(),renderer=rendererFor(trace),props=[];
  const original=renderer.prop.bind(renderer);renderer.prop=(prop,host)=>{props.push(prop);return original(prop,host);};
  const before=JSON.stringify(engine.state);renderer.reduced=true;renderer.draw(engine,0);
  assert.equal(engine.room.task.kind,'field');assert.equal(engine.room.task.speaker,'Zaveri');
  assert.ok(props.some(prop=>prop.type==='console'&&prop.x===engine.room.task.x-48&&prop.w===96&&prop.h===85));
  // The uncollected archive is nearby. Its monitor may use one portrait,
  // independently of the existing task console and its speaker.
  const portraits=()=>trace.images().map(call=>call.args[0].id).filter(id=>['yutani-idle','zaveri-idle','rahim-idle'].includes(id));
  assert.deepEqual(portraits(),['zaveri-idle']);
  assert.equal(diagnostic('zaveri-idle').lastDraw.usage,'terminal:zaveri-idle');
  const signals=()=>trace.images().map(call=>call.args[0].id).filter(id=>id.endsWith('-signal'));
  assert.deepEqual(signals(),[]);
  renderer.reduced=false;renderer.draw(engine,0);
  assert.deepEqual(signals(),['zaveri-signal']);
  assert.equal(diagnostic('zaveri-signal').lastDraw.usage,'terminal-signal:zaveri');
  assert.equal(JSON.stringify(engine.state),before);
  assert.equal(engine.interact().id,'AR-63');
  renderer.draw(engine,0);
  assert.deepEqual(portraits(),['zaveri-idle']);
  assert.deepEqual(signals(),['zaveri-signal']);
  for(const role of ['yutani','zaveri','rahim'])
    assert.equal(EARTH_DATA.rooms.filter(room=>room.task?.kind==='talk'&&EARTH_DATA.speakerRoles[room.task.speaker]===role).length,0);
  assert.equal(trace.depth(),0);
});

test('Clem and Teng require their own catalogue costume and preserve world, action and image fallbacks',()=>{
  imageEnvironment('ready');
  for(const role of ['clem','teng']){
    const preview=getEarthRasterPreviewPoseV12(role);
    assert.equal(preview.cataloguePreview,true);assert.equal(preview.referenceCostume,'fx-'+role);
    assert.match(preview.referenceNote,/bas de tenue/);assert.match(preview.referenceNote,/adapt/);
    assert.equal(ASSETS[role+'-idle'].catalogueOnly,true);assert.equal(ASSETS[role+'-idle'].exact,false);
    assert.equal(ASSETS[role+'-idle'].costumeSource,'fx-episode5');
    for(const facing of [-1,1]){
      const trace=canvasTrace();drawReferenceHumanV11(trace.c,120,240,role,{...preview,facing});
      assert.deepEqual(trace.images().map(call=>call.args[0].id),[role+'-idle']);assert.equal(trace.depth(),0);
    }
    for(let chapter=0;chapter<8;chapter++)assert.equal(selectEarthRasterHumanV12(role,{chapter,weapon:'none'}),null);
    for(const change of [{moving:true},{acting:true},{crouching:true},{carrying:true},{lowPassage:true},{weapon:'wy-pistol'},
      {initial:true},{raster:false},{cataloguePreview:false},{referenceCostume:'fx-'+(role==='clem'?'teng':'clem')}])
      assert.equal(selectEarthRasterHumanV12(role,{...preview,...change}),null,role+' '+JSON.stringify(change));
    preview.referenceCostume='forged';assert.equal(getEarthRasterPreviewPoseV12(role).referenceCostume,'fx-'+role);
  }
  for(const mode of ['error','wrong-size']){
    imageEnvironment(mode);
    for(const role of ['clem','teng']){
      const trace=canvasTrace();drawReferenceHumanV11(trace.c,120,240,role,getEarthRasterPreviewPoseV12(role));
      assert.equal(trace.images().length,0);assert.ok(trace.calls.some(call=>call.name==='roundRect'));assert.equal(trace.depth(),0);
    }
  }
});

test('the real Maginot room does not acquire a Clem or Teng actor or change its save through catalogue admission',()=>{
  imageEnvironment('ready');
  const state=newState();state.chapter=4;state.room='R17';state.visited=['R17'];
  state.completed=EARTH_DATA.chapters.slice(0,4).flatMap(chapter=>chapter.goals);
  const engine=new EarthEngine(state),trace=canvasTrace(),before=JSON.stringify(engine.state);
  rendererFor(trace).draw(engine,0);
  for(const role of ['clem','teng']){
    assert.deepEqual(EARTH_DATA.rooms.filter(room=>EARTH_DATA.speakerRoles[room.task?.speaker]===role),[]);
    assert.equal(trace.images().filter(call=>call.args[0].id===role+'-idle').length,0);
  }
  assert.equal(engine.room.id,'R17');assert.equal(JSON.stringify(engine.state),before);assert.equal(trace.depth(),0);
});


test('Maginot group keeps three own-costume catalogue images, both facings and all native action exclusions',()=>{
  imageEnvironment('ready');
  const roles=['chibuzo','malachite','shmuel'];
  for(const role of roles){
    const preview=getEarthRasterPreviewPoseV12(role);
    assert.equal(preview.cataloguePreview,true);assert.equal(preview.referenceCostume,'fx-'+role);
    assert.match(preview.referenceNote,/Bas de tenue/);assert.match(preview.referenceNote,/adapt/);
    assert.equal(ASSETS[role+'-idle'].catalogueOnly,true);assert.equal(ASSETS[role+'-idle'].exact,false);
    assert.equal(ASSETS[role+'-idle'].costumeSource,'fx-episode5');
    for(const facing of [-1,1]){
      const trace=canvasTrace();drawReferenceHumanV11(trace.c,120,240,role,{...preview,facing});
      assert.deepEqual(trace.images().map(call=>call.args[0].id),[role+'-idle']);assert.equal(trace.depth(),0);
      assert.equal(diagnostic(role+'-idle').lastDraw.facing,facing);
    }
    for(let chapter=0;chapter<8;chapter++)assert.equal(selectEarthRasterHumanV12(role,{chapter,weapon:'none'}),null);
    for(const change of [{moving:true},{acting:true},{crouching:true},{carrying:true},{lowPassage:true},{weapon:'wy-pistol'},
      {initial:true},{raster:false},{cataloguePreview:false},...roles.filter(other=>other!==role).map(other=>({referenceCostume:'fx-'+other}))]){
      const pose={...preview,...change},trace=canvasTrace();assert.equal(selectEarthRasterHumanV12(role,pose),null);
      drawReferenceHumanV11(trace.c,120,240,role,pose);
      assert.equal(trace.images().filter(call=>roles.some(r=>call.args[0].id===r+'-idle')).length,0);
      assert.ok(trace.calls.some(call=>call.name==='roundRect'));assert.equal(trace.depth(),0);
    }
    preview.referenceCostume='forged';assert.equal(getEarthRasterPreviewPoseV12(role).referenceCostume,'fx-'+role);
  }
});

test('each Maginot group PNG independently preserves loading, decode, dimensions and Canvas failure fallback',()=>{
  for(const mode of ['loading','error','wrong-size','ready']){
    const env=imageEnvironment(mode);
    for(const role of ['chibuzo','malachite','shmuel']){
      const trace=canvasTrace({rejectImage:mode==='ready'});
      drawReferenceHumanV11(trace.c,120,240,role,getEarthRasterPreviewPoseV12(role));
      assert.equal(trace.images().length,0);assert.ok(trace.calls.some(call=>call.name==='roundRect'));
      assert.equal(trace.depth(),0);assert.equal(diagnostic(role+'-idle').draws,0);
      assert.equal(diagnostic(role+'-idle').status,mode==='loading'?'loading':'error');
      if(mode==='ready')assert.equal(diagnostic(role+'-idle').error,'image-draw-failed');
    }
    assert.equal(env.images.length,3,'Only each requested role owns its loader/failure.');
  }
});

test('Maginot group catalogue admission leaves native room actors, Shmuel field voice, console and saves unchanged',()=>{
  imageEnvironment('ready');const roles=['chibuzo','malachite','shmuel'];
  const beforeData=JSON.stringify(EARTH_DATA.rooms);
  for(const roomId of ['R17','R64']){
    const state=newState();state.chapter=4;state.room=roomId;state.visited=[roomId];
    state.completed=EARTH_DATA.chapters.slice(0,4).flatMap(chapter=>chapter.goals);
    if(roomId==='R64')state.player.x=EARTH_DATA.rooms.find(room=>room.id===roomId).task.x-130;
    const engine=new EarthEngine(state),trace=canvasTrace(),before=JSON.stringify(engine.state);
    const renderer=rendererFor(trace),props=[],prop=renderer.prop;
    renderer.prop=function(body,context){props.push({...body});return prop.call(this,body,context);};
    renderer.draw(engine,0);
    assert.equal(trace.images().filter(call=>roles.some(role=>call.args[0].id===role+'-idle')).length,0);
    assert.equal(JSON.stringify(engine.state),before);assert.equal(trace.depth(),0);
    if(roomId==='R64'){
      assert.equal(engine.room.task.kind,'field');assert.equal(engine.room.task.speaker,'Shmuel');
      assert.ok(props.some(prop=>prop.type==='console'&&prop.x===engine.room.task.x-48&&prop.w===96&&prop.h===85));
    }
  }
  for(const role of roles)assert.equal(EARTH_DATA.rooms.filter(room=>room.task?.kind==='talk'&&EARTH_DATA.speakerRoles[room.task.speaker]===role).length,0);
  assert.equal(JSON.stringify(EARTH_DATA.rooms),beforeData);
});

test('Petrovich has only his own unarmed reference costume in the catalogue, with both facings and native action exclusions',()=>{
  imageEnvironment('ready');const role='petrovich',preview=getEarthRasterPreviewPoseV12(role);
  assert.equal(preview.cataloguePreview,true);assert.equal(preview.referenceCostume,'fx-petrovich');
  assert.match(preview.referenceNote,/PETROVITCH/);assert.match(preview.referenceNote,/Bas de tenue/);assert.match(preview.referenceNote,/adapt/);
  assert.equal(ASSETS['petrovich-idle'].catalogueOnly,true);assert.equal(ASSETS['petrovich-idle'].exact,false);
  assert.equal(ASSETS['petrovich-idle'].costumeSource,'fx-opening-scene');
  for(const facing of [-1,1]){
    const trace=canvasTrace();drawReferenceHumanV11(trace.c,120,240,role,{...preview,facing});
    assert.deepEqual(trace.images().map(call=>call.args[0].id),['petrovich-idle']);assert.equal(trace.depth(),0);
    assert.equal(diagnostic('petrovich-idle').lastDraw.facing,facing);
  }
  for(let chapter=0;chapter<8;chapter++)assert.equal(selectEarthRasterHumanV12(role,{chapter,weapon:'none'}),null);
  for(const change of [{moving:true},{acting:true},{crouching:true},{carrying:true},{lowPassage:true},{weapon:'wy-pistol'},
    {initial:true},{raster:false},{cataloguePreview:false},...['chibuzo','malachite','shmuel','clem','teng','morrow'].map(other=>({referenceCostume:'fx-'+other}))]){
    const pose={...preview,...change},trace=canvasTrace();assert.equal(selectEarthRasterHumanV12(role,pose),null);
    drawReferenceHumanV11(trace.c,120,240,role,pose);assert.equal(trace.images().length,0);
    assert.ok(trace.calls.some(call=>call.name==='roundRect'));assert.equal(trace.depth(),0);
  }
  preview.referenceCostume='forged';assert.equal(getEarthRasterPreviewPoseV12(role).referenceCostume,'fx-petrovich');
});

test('Petrovich independently keeps loading, decode, dimensions and Canvas failure fallbacks',()=>{
  for(const mode of ['loading','error','wrong-size','ready']){
    const env=imageEnvironment(mode),trace=canvasTrace({rejectImage:mode==='ready'});
    drawReferenceHumanV11(trace.c,120,240,'petrovich',getEarthRasterPreviewPoseV12('petrovich'));
    assert.equal(trace.images().length,0);assert.ok(trace.calls.some(call=>call.name==='roundRect'));
    assert.equal(trace.depth(),0);assert.equal(diagnostic('petrovich-idle').draws,0);
    assert.equal(diagnostic('petrovich-idle').status,mode==='loading'?'loading':'error');
    if(mode==='ready')assert.equal(diagnostic('petrovich-idle').error,'image-draw-failed');
    assert.equal(env.images.length,1);
  }
});

test('Petrovich catalogue artwork leaves real Maginot room content, player and save untouched',()=>{
  imageEnvironment('ready');const beforeData=JSON.stringify(EARTH_DATA.rooms);
  for(const roomId of ['R17','R65']){
    const state=newState();state.chapter=4;state.room=roomId;state.visited=[roomId];
    state.completed=EARTH_DATA.chapters.slice(0,4).flatMap(chapter=>chapter.goals);
    const engine=new EarthEngine(state),trace=canvasTrace(),before=JSON.stringify(engine.state);
    rendererFor(trace).draw(engine,0);
    assert.equal(trace.images().filter(call=>call.args[0].id==='petrovich-idle').length,0);
    assert.equal(JSON.stringify(engine.state),before);assert.equal(trace.depth(),0);
  }
  assert.equal(EARTH_DATA.rooms.filter(room=>EARTH_DATA.speakerRoles[room.task?.speaker]==='petrovich').length,0);
  assert.equal(JSON.stringify(EARTH_DATA.rooms),beforeData);
});

test('Curly Neverland is admitted only by the actual R21/AE-21 C06 idle context, keeping rescue preview separate',()=>{
  imageEnvironment('ready');const pose={chapter:5,nativeRoomId:'R21',nativeTaskId:'AE-21',weapon:'none'};
  assert.equal(selectEarthRasterHumanV12('curly',pose),'curly-neverland-idle');
  assert.equal(selectEarthRasterHumanV12('curly',getEarthRasterPreviewPoseV12('curly')),'curly-idle');
  for(const facing of [-1,1]){
    const trace=canvasTrace();drawReferenceHumanV11(trace.c,150,500,'curly',{...pose,facing});
    assert.deepEqual(trace.images().map(c=>c.args[0].id),['curly-neverland-idle']);assert.equal(trace.depth(),0);
    assert.equal(diagnostic('curly-neverland-idle').lastDraw.facing,facing);
  }
  for(const change of [{chapter:2},{nativeRoomId:'R22'},{nativeTaskId:'AE-22'},{nativeRoomId:undefined},{nativeTaskId:undefined},
    {moving:true},{acting:true},{crouching:true},{lowPassage:true},{carrying:true},{weapon:'mcsx'},{initial:true},{raster:false}]){
    assert.notEqual(selectEarthRasterHumanV12('curly',{...pose,...change}),'curly-neverland-idle');
  }
  assert.notEqual(selectEarthRasterHumanV12('nibs',pose),'curly-neverland-idle');
});

test('Curly Neverland keeps the native human fallback when its own image is loading, rejected, malformed or undrawable',()=>{
  const pose={chapter:5,nativeRoomId:'R21',nativeTaskId:'AE-21',weapon:'none'};
  for(const mode of ['loading','error','wrong-size','ready']){
    const env=imageEnvironment(mode),trace=canvasTrace({rejectImage:mode==='ready'});
    drawReferenceHumanV11(trace.c,150,500,'curly',pose);
    assert.equal(trace.images().length,0);assert.ok(trace.calls.some(call=>call.name==='roundRect'));
    assert.equal(trace.depth(),0);assert.equal(diagnostic('curly-neverland-idle').draws,0);
    assert.equal(diagnostic('curly-neverland-idle').status,mode==='loading'?'loading':'error');assert.equal(env.images.length,1);
  }
});

test('the real R21 renderer dresses its existing Curly actor without changing the task, world or save',()=>{
  imageEnvironment('ready');const beforeData=JSON.stringify(EARTH_DATA.rooms),state=newState();
  state.chapter=5;state.room='R21';state.visited=['R21'];state.player.x=1300;
  state.completed=EARTH_DATA.chapters.slice(0,5).flatMap(chapter=>chapter.goals);
  const engine=new EarthEngine(state),trace=canvasTrace(),before=JSON.stringify(engine.state);
  rendererFor(trace).draw(engine,0);
  assert.equal(engine.room.task.id,'AE-21');assert.equal(engine.room.task.kind,'talk');assert.equal(engine.room.task.speaker,'Curly');
  assert.equal(trace.images().filter(call=>call.args[0].id==='curly-neverland-idle').length,1);
  assert.equal(trace.images().filter(call=>call.args[0].id==='curly-idle').length,0);
  assert.equal(JSON.stringify(engine.state),before);assert.equal(JSON.stringify(EARTH_DATA.rooms),beforeData);assert.equal(trace.depth(),0);
});

test('PASS8 creature poses require exact authored identities and native modes, leaving all other species and duct bodies unchanged',()=>{
  const definitions=EARTH_DATA.rooms.flatMap(room=>room.enemies);
  const sample=(id,mode)=>({...definitions.find(enemy=>enemy.id===id),mode});
  for(const [id,mode,expected] of [['EN-24','cooldown','facehugger-rest'],['EN-12','patrol','fly-hover'],['EN-26','patrol','orchid-closed'],['EN-26','windup','orchid-open'],['EN-45','cooldown','orchid-open']]){
    const enemy=freeze(sample(id,mode)),before=JSON.stringify(enemy);
    assert.equal(selectEarthRasterCreatureV12(enemy),expected);assert.equal(JSON.stringify(enemy),before);
    for(const delta of [{id:'foreign'},{kind:'eye_host'},{hp:0},{hp:NaN},{x:NaN},{z:NaN},{stun:1},{mode:'arriving'},{mode:'strike'}]){
      assert.equal(selectEarthRasterCreatureV12({...enemy,...delta}),null,JSON.stringify(delta));
    }
  }
  for(const kind of ['xeno_maginot','xeno_neverland','eye_caged','eye_host'])assert.equal(selectEarthRasterCreatureV12({...sample('EN-12','patrol'),kind}),null);
  for(const id of ['R52-facehugger-v7','R53-facehugger-v7','R56-facehugger-v7'])assert.equal(selectEarthRasterCreatureV12(sample(id,'cooldown')),null);
  assert.equal(selectEarthRasterCreatureV12({...sample('EN-24','cooldown'),facing:-1}),'facehugger-left','independent left-side facehugger');
  assert.equal(selectEarthRasterCreatureV12({...sample('EN-12','patrol'),facing:-1}),'fly-left','distinct left-side fly');
  for(const mode of ['patrol','investigate','hunt','windup','strike'])assert.equal(selectEarthRasterCreatureV12(sample('EN-24',mode)),null);
});

test('PASS8 live creature modes preserve native hover and ceiling offsets without mutating frozen encounter inputs',()=>{
  imageEnvironment('ready');
  const defs=EARTH_DATA.rooms.flatMap(room=>room.enemies),fly=freeze({...defs.find(e=>e.id==='EN-12'),mode:'patrol',facing:1});
  for(const time of [0,.5,1.3]){
    const trace=canvasTrace();assert.equal(drawEarthRasterCreatureV12(trace.c,120,520,fly,time,1.2),true);
    assert.deepEqual(trace.images().map(call=>call.args[0].id),['fly-hover']);assert.equal(diagnostic('fly-hover').lastDraw.facing,1);
    close(diagnostic('fly-hover').lastDraw.y,520+(-54+Math.sin(time*5)*7)*1.2);assert.equal(trace.depth(),0);
  }
  const orchid=defs.find(e=>e.id==='EN-26');
  for(const [mode,asset,shift] of [['patrol','orchid-closed',0],['windup','orchid-open',0],['cooldown','orchid-open',68]]){
    const enemy=freeze({...orchid,mode}),before=JSON.stringify(enemy),trace=canvasTrace();
    assert.equal(drawEarthRasterCreatureV12(trace.c,120,520,enemy,1,1.2),true);
    assert.deepEqual(trace.images().map(call=>call.args[0].id),[asset]);close(diagnostic(asset).lastDraw.y,520+(-53+shift)*1.2);
    assert.ok(trace.calls.some(call=>call.name==='bezierCurveTo'&&JSON.stringify(call.args)==='[20,-230,-20,-195,0,-135]'));
    assert.equal(JSON.stringify(enemy),before);assert.equal(trace.depth(),0);
  }
});

test('PASS8 PNG loading, errors, bad dimensions and rejected drawing preserve a false return and balanced native fallback boundary',()=>{
  const defs=EARTH_DATA.rooms.flatMap(room=>room.enemies);
  for(const [id,mode,asset] of [['EN-24','cooldown','facehugger-rest'],['EN-12','patrol','fly-hover'],['EN-26','patrol','orchid-closed'],['EN-45','windup','orchid-open']]){
    const enemy=freeze({...defs.find(e=>e.id===id),mode});
    for(const loading of ['loading','error','wrong-size','ready']){
      imageEnvironment(loading);const trace=canvasTrace({rejectImage:loading==='ready'});trace.c.globalAlpha=.42;
      assert.equal(drawEarthRasterCreatureV12(trace.c,150,520,enemy,.3,1),false);
      assert.equal(trace.images().length,0);assert.equal(trace.depth(),0);assert.equal(trace.c.globalAlpha,.42);
      assert.equal(diagnostic(asset).draws,0);
    }
  }
});

test('PASS8 real room renderers draw only the declared existing encounter poses and leave live engine state untouched',()=>{
  const beforeData=JSON.stringify(EARTH_DATA.rooms);
  for(const [roomId,id,mode,asset] of [['R24','EN-24','cooldown','facehugger-rest'],['R12','EN-12','patrol','fly-hover'],['R26','EN-26','patrol','orchid-closed'],['R26','EN-26','windup','orchid-open'],['R45','EN-45','cooldown','orchid-open']]){
    imageEnvironment('ready');const room=EARTH_DATA.rooms.find(r=>r.id===roomId),state=newState();
    state.chapter=EARTH_DATA.chapters.findIndex(c=>c.id===room.chapter);state.room=roomId;state.visited=[roomId];
    state.completed=EARTH_DATA.chapters.slice(0,state.chapter).flatMap(c=>c.goals);
    const def=room.enemies.find(e=>e.id===id);state.player.x=def.x-280;state.player.z=def.z;
    const engine=new EarthEngine(state),enemy=engine.enemies.find(e=>e.id===id);
    // Declared initial render fixture only; the engine's active simulation is not advanced or forced by the renderer.
    enemy.mode=mode;const before=JSON.stringify({state:engine.state,enemies:engine.enemies,effects:engine.effects,projectiles:engine.projectiles});
    for(const reduced of [true,false]){
      const trace=canvasTrace(),renderer=rendererFor(trace);renderer.reduced=reduced;
      renderer.draw(engine,0);
      const expected=!reduced&&asset==='fly-hover'?'cycle-flight-right':asset;
      const creatures=trace.images().map(call=>call.args[0].id).filter(id=>['cycle','creature'].includes(ASSETS[id]?.kind));
      assert.deepEqual(creatures,[expected],roomId+' / '+mode+' / reduced '+reduced);
      assert.equal(JSON.stringify({state:engine.state,enemies:engine.enemies,effects:engine.effects,projectiles:engine.projectiles}),before);
      assert.equal(trace.depth(),0);
    }
  }
  assert.equal(JSON.stringify(EARTH_DATA.rooms),beforeData);
});

test('PASS10/11 panoramas are scoped to 70 authored layouts and scroll the complete original elevation',()=>{
  const keys=PANORAMA_ROOMS;
  const covered=EARTH_DATA.rooms.filter(r=>getEarthRoomPanoramaPlanV12(r,0));
  assert.deepEqual(covered.map(r=>r.id),keys);
  for(const room of covered){
    const id='room-'+room.id.toLowerCase(),spec=ASSETS[id];
    const left=getEarthRoomPanoramaPlanV12(room,0),right=getEarthRoomPanoramaPlanV12(room,room.width-1280);
    const center=getEarthRoomPanoramaPlanV12(room,(room.width-1280)/2);
    assert.equal(left.id,id);assert.equal(left.x,0);assert.equal(left.floorY,room.duct?305:419);
    assert.equal(left.lowerY,room.duct?628:419);
    assert.equal(spec.kind,'room-background');assert.equal(spec.room,room.id);
    close(left.width/1280,left.baseline/left.floorY);
    assert.equal(spec.ductId,room.duct?.id??null);
    if(room.duct){
      for(const duct of [null,{...room.duct,id:'DT-00'},{...room.duct,task:'AE-00'}])
        assert.equal(getEarthRoomPanoramaPlanV12({...room,duct},0),null);
    }
    close(center.x,right.x/2);close(right.x+right.width,spec.width);
    assert.ok(right.x>0&&right.width>0&&right.height>right.baseline);
    assert.deepEqual(getEarthRoomPanoramaPlanV12(room,-2),left);
    assert.deepEqual(getEarthRoomPanoramaPlanV12(room,room.width),right);
    assert.equal(getEarthRoomPanoramaPlanV12(room,NaN),null);
    for(const delta of [{id:room.id.toLowerCase()},{id:'R00'},{kit:'other'},{width:room.width+1},{duct:true},{task:null},{task:{id:'AE-00'}},{chapter:'C00'}])
      assert.equal(getEarthRoomPanoramaPlanV12({...room,...delta},0),null);
  }
  for(const room of [null,{},'constructor',{id:4},{id:'__proto__'}])
    assert.equal(getEarthRoomPanoramaPlanV12(room,0),null);
});

function panoramaState(room){
  const state=newState();state.room=room.id;state.visited=[room.id];
  state.chapter=EARTH_DATA.chapters.findIndex(ch=>ch.id===room.chapter);
  state.completed=EARTH_DATA.chapters.slice(0,state.chapter).flatMap(ch=>ch.goals);
  if(room.duct){
    const hatch=room.portals.find(p=>p.hatchKey);
    state.completed.push(...hatch.requires);
    state.ducts.opened.push(hatch.hatchKey);
  }
  return state;
}

test('PASS10/11 the actual renderer loads just the current panorama before native interactions and keeps its save',()=>{
  const beforeData=JSON.stringify(EARTH_DATA.rooms),env=imageEnvironment('ready');
  for(const room of EARTH_DATA.rooms.filter(r=>PANORAMA_ROOMS.includes(r.id))){
    const state=panoramaState(room);
    const engine=new EarthEngine(state),trace=canvasTrace(),view=rendererFor(trace);
    const id='room-'+room.id.toLowerCase(),before=JSON.stringify(engine.snapshot());
    const previous=env.images.length;
    view.draw(engine,0);view.draw(engine,0);
    assert.deepEqual(env.images.slice(previous).filter(i=>i.id.startsWith('room-')).map(i=>i.id),[id]);
    const drawn=trace.images().filter(c=>c.args[0].id===id);
    assert.equal(drawn.length,4);assert.deepEqual(drawn[0].args.slice(-4),[0,0,1280,room.duct?305:419]);
    assert.deepEqual(drawn[1].args.slice(-4),room.duct?[0,628,1280,92]:[0,419,1280,301]);
    const [image,sx,,sw,sh]=drawn[0].args;
    assert.deepEqual(drawn[1].args.slice(0,5),[image,sx,sh,sw,724-sh]);
    const title=(room.duct?room.duct.id+' / ':'')+room.title.toUpperCase();
    const sign=trace.calls.findIndex(c=>c.name==='fillText'&&c.args[0]===title);
    assert.ok(sign>=0);
    if(room.duct)assert.ok(sign<trace.calls.indexOf(drawn[0]));
    else assert.ok(sign>trace.calls.indexOf(drawn[1]));
    assert.equal(diagnostic(id).draws,2);assert.equal(trace.depth(),0);
    assert.equal(JSON.stringify(engine.snapshot()),before);
  }
  assert.equal(JSON.stringify(EARTH_DATA.rooms),beforeData);
});

test('PASS10 failed loads and rejected floor strips repaint complete native scenery with no stale room',()=>{
  const engine=new EarthEngine(newState()),id='room-r01';
  for(const mode of ['loading','error','wrong-size','ready']){
    const env=imageEnvironment(mode),trace=canvasTrace(),view=rendererFor(trace);
    let strips=0;
    view.c=new Proxy(trace.c,{get(target,key){
      if(key!=='drawImage')return target[key];
      return (image,...args)=>{
        if(image.id===id&&++strips===2)throw new Error('Rejected floor strip');
        target.drawImage(image,...args);
      };
    }});
    view.backdrop(engine);
    assert.equal(env.images.length,1);assert.equal(trace.depth(),0);
    const fallback=trace.calls.findIndex(call=>call.name==='fillRect'&&call.args.join(',')==='0,0,1280,720');
    assert.ok(fallback>=0);assert.equal(diagnostic(id).draws,0);
    if(mode==='ready'){
      assert.equal(strips,2);assert.equal(diagnostic(id).error,'image-draw-failed');
      assert.ok(fallback>trace.calls.indexOf(trace.images()[0]));
    }
    if(mode==='loading'){
      env.images[0].finish();view.c=trace.c;view.backdrop(engine);
      assert.equal(diagnostic(id).draws,1);
    }
    assert.equal(drawEarthRoomPanoramaV12(trace.c,{...engine.room,width:0},0),false);
  }
});

test('PASS11 a failed duct panel redraws the V7 service bay, including the original sign',()=>{
  const state=panoramaState(EARTH_DATA.rooms.find(r=>r.id==='R49'));
  const engine=new EarthEngine(state),trace=canvasTrace(),view=rendererFor(trace);
  imageEnvironment('ready');
  let strips=0;
  view.c=new Proxy(trace.c,{get(target,key){
    if(key!=='drawImage')return target[key];
    return (...args)=>{if(++strips===2)throw new Error('Rejected lower panel');target.drawImage(...args);};
  }});
  view.backdrop(engine);
  const title=engine.room.duct.id+' / '+engine.room.title.toUpperCase();
  assert.equal(strips,2);assert.equal(trace.depth(),0);
  assert.equal(diagnostic('room-r49').error,'image-draw-failed');
  assert.equal(trace.calls.filter(c=>c.name==='fillText'&&c.args[0]===title).length,2);
  assert.ok(trace.calls.findLastIndex(c=>c.name==='fillRect'&&c.args.join(',')==='0,0,1280,720')>trace.calls.indexOf(trace.images()[0]));
});
