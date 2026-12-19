#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {createSpriteStoreV116,validateSpriteEntriesV116} from '../modules/aliens-1986/v116/sprite-loader-v116.mjs';
import {humanAssetIdV116,creatureAssetIdV116,propSelectionV116,installRasterRendererV116} from '../modules/aliens-1986/v116/raster-renderer-v116.mjs';
import {renderAliens1986RasterV116,parseAliens1986RegistryV116,V114_HTML_PATH,V114_HTML_SHA256,SUPPLEMENT_IDS_V117,compileAliens1986RasterSupplementV130,SUPPLEMENT_PATH_V130} from './derive-aliens1986-raster-v116.mjs';
import {runPropsUnitChecksV118} from './verify-aliens1986-raster-props-v118.mjs';
import {runFurnitureUnitChecksV119} from './verify-aliens1986-raster-furniture-v119.mjs';
import {runFurnitureUnitChecksV120} from './verify-aliens1986-raster-furniture-v120.mjs';
import {runFurnitureUnitChecksV121} from './verify-aliens1986-raster-furniture-v121.mjs';
import {runAtlasUnitChecksV122} from './verify-aliens1986-raster-atlas-v122.mjs';
import {runDirectionalUnitChecksV123} from './verify-aliens1986-raster-directions-v123.mjs';

function entry(id,extra={}) {return {id,path:'assets/test/'+id+'.png',width:100,height:200,bbox:[10,20,90,190],pivot:[50,190],runtimeEligible:true,...extra};}
function contextSpy() {
  const calls=[],stack=[];
  return {calls,globalAlpha:.5,save(){stack.push(this.globalAlpha);calls.push(['save']);},restore(){this.globalAlpha=stack.pop();calls.push(['restore']);},
    translate(...a){calls.push(['translate',...a]);},scale(...a){calls.push(['scale',...a]);},
    drawImage(...a){calls.push(['drawImage',...a,this.globalAlpha]);},
    beginPath(){calls.push(['beginPath']);},ellipse(...a){calls.push(['ellipse',...a]);},fill(){},stroke(){},arc(...a){calls.push(['arc',...a]);},
    fillRect(...a){calls.push(['fillRect',...a]);},strokeRect(){},fillText(){},rect(...a){calls.push(['rect',...a]);},clip(){calls.push(['clip']);}
  };
}
function imageQueue() {const images=[];return {images,factory:()=>{const image={naturalWidth:100,naturalHeight:200,complete:false};images.push(image);return image;}};}
export function runPresentationUnitChecksV116() {
  let checks=0;
  for(const invalid of [
    [entry('one'),entry('one')],[entry('one',{path:'assets/../private.png'})],
    [entry('one',{path:'https://outside.invalid/a.png'})],[entry('one',{bbox:[0,0,101,200]})],
    [entry('one',{bbox:[30,20,20,190]})]
  ]) {assert.throws(()=>validateSpriteEntriesV116(invalid));checks++;}
  const q=imageQueue(),store=createSpriteStoreV116([entry('one')],{baseURI:'https://example.invalid/preview/dlc/aliens-1986/game.html',imageFactory:q.factory});
  assert.equal(store.get('missing'),null);assert.equal(q.images.length,0);
  assert.equal(store.get('one'),null);assert.equal(q.images[0].src,'https://example.invalid/preview/assets/test/one.png');
  store.get('one');assert.equal(q.images.length,1);q.images[0].onload();assert.ok(store.get('one'));checks++;
  const c=contextSpy();
  assert.equal(store.draw(c,'one',{x:50,y:300,width:40,height:85,flip:true,alpha:.4}),true);
  const draw=c.calls.find(a=>a[0]==='drawImage');
  assert.deepEqual(draw.slice(2,10),[10,20,80,170,-20,-85,40,85]);
  assert.equal(draw.at(-1),.2);assert.equal(c.globalAlpha,.5);assert.ok(c.calls.some(a=>a[0]==='scale'&&a[1]===-1&&a[2]===1));checks++;
  c.calls.length=0;store.draw(c,'one',{height:85,width:20});
  assert.equal(c.calls.find(a=>a[0]==='drawImage')[9],42.5);checks++;
  const failure=imageQueue(),failed=createSpriteStoreV116([entry('bad')],{baseURI:'https://example.invalid/dlc/aliens-1986/game.html',imageFactory:failure.factory});
  failed.get('bad');failure.images[0].naturalWidth=99;failure.images[0].onload();
  assert.equal(failed.get('bad'),null);assert.equal(failed.get('bad'),null);assert.equal(failure.images.length,1);assert.equal(failed.status().failed,1);checks++;
  const lruQ=imageQueue(),lru=createSpriteStoreV116([entry('one'),entry('two')],{baseURI:'https://example.invalid/dlc/aliens-1986/game.html',imageFactory:lruQ.factory,maximumDecoded:1});
  lru.get('one');lruQ.images[0].onload();lru.get('two');lruQ.images[1].onload();
  assert.equal(lru.status().decoded,1);assert.equal(lru.status().evicted,1);checks++;
  const pixels=new Uint8ClampedArray(100*200*4);
  for(let y=40;y<180;y++)for(let x=20;x<70;x++)pixels[(y*100+x)*4+3]=255;
  const measuredCanvas={width:0,height:0,getContext:()=>({drawImage(){},getImageData:()=>({data:pixels})})},measureQ=imageQueue();
  const measured=createSpriteStoreV116([entry('measure',{bbox:[0,0,100,200],pivot:[50,200],bboxStatus:'full-image-unmeasured'})],{baseURI:'https://example.invalid/dlc/aliens-1986/game.html',imageFactory:measureQ.factory,canvasFactory:()=>measuredCanvas});
  measured.get('measure');measureQ.images[0].onload();
  assert.deepEqual(measured.asset('measure').bbox,[20,40,70,180]);assert.deepEqual(measured.asset('measure').pivot,[45,180]);assert.equal(measured.status().measured,1);assert.equal(measuredCanvas.width,1);checks++;
  const world={scene:{id:'v106-hadley',solids:[]},actors:[],circuits:{},doors:{gate:{open:false}}};
  const lookup={has:id=>['ripley-idle-right','ripley-walk-right','ripley-interact-right','ripley-gateway','warrior-idle-right','warrior-death-right'].includes(id)};
  const ripley={id:'ripley',kind:'player',alive:true,x:160,z:30,route:[],facing:1,ammo:30};
  assert.equal(humanAssetIdV116(lookup,ripley,world,{}),'ripley-idle-right');
  assert.equal(humanAssetIdV116(lookup,{...ripley,route:[{x:10,z:10}]},world,{}),'ripley-walk-right');
  assert.equal(humanAssetIdV116(lookup,ripley,world,{action:{kind:'door'}}),'ripley-interact-right');
  assert.equal(humanAssetIdV116(lookup,{...ripley,alive:false},world,{}),null);
  assert.equal(creatureAssetIdV116(lookup,{role:'warrior',alive:false}),'warrior-death-right');checks++;
  assert.deepEqual(propSelectionV116({type:'supply',stockId:'medical-a'},world,{logistics:{collected:['medical-a']}}).ids,['supply-case-medical-empty']);
  assert.deepEqual(propSelectionV116({type:'armament-case',arsenalId:'a'},world,{arsenal:{collected:['a']}}).ids,['armament-case-open']);
  assert.equal(propSelectionV116({id:'service-crate',type:'crate'},{scene:{id:'v107-service'}},{}),null);
  assert.equal(propSelectionV116({type:'display'},{scene:{id:'v114-gateway-inquiry'}},{}),null);checks++;
  const previousImage=globalThis.Image,previousDocument=globalThis.document;
  try {
    globalThis.document={baseURI:'https://example.invalid/dlc/aliens-1986/game.html'};
    globalThis.Image=class {constructor(){this.naturalWidth=100;this.naturalHeight=200;this.complete=false;}set src(value){this._src=value;this.onload();}get src(){return this._src;}};
    class TestRenderer {
      constructor(){this.c=contextSpy();this.session={arsenal:{selected:{ripley:'pulse',newt:null}},engineering:{attacks:{}}};this.fallbackActors=0;this.fallbackProps=0;this.originalDoors=0;}
      project(p){return {x:p.x,y:100+p.z};}
      actor(){this.fallbackActors++;}
      prop(){this.fallbackProps++;}
      door(){this.originalDoors++;}
    }
    const entries=['ripley-idle-right','ripley-walk-right','ripley-interact-right','ripley-gateway','newt-idle-right','m41a-pulse-rifle','door-leaf','warrior-idle-right',...SUPPLEMENT_IDS_V117].map(id=>entry(id));
    entries.push(entry('warrior-death-right',{bbox:[10,120,90,190]}),entry('hicks-idle-right',{heldWeapon:true}));
    installRasterRendererV116(TestRenderer,entries,{fallbackWeapon:(c,...args)=>c.calls.push(['fallbackWeapon',...args])});
    const renderer=new TestRenderer(),before=JSON.stringify({world,ripley,session:renderer.session});
    renderer.actor(ripley,world);
    assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,2);assert.equal(renderer.fallbackActors,0);
    assert.equal(JSON.stringify({world,ripley,session:renderer.session}),before);checks++;
    const movingActor={...ripley,route:[]};
    renderer.c.calls.length=0;renderer.actor(movingActor,world);
    assert.match(renderer.c.calls.find(a=>a[0]==='drawImage')[1].src,/ripley-idle-right\.png$/);
    movingActor.x+=12;
    const movementSnapshot=JSON.stringify({actor:movingActor,world,session:renderer.session});
    renderer.c.calls.length=0;renderer.actor(movingActor,world);
    assert.match(renderer.c.calls.find(a=>a[0]==='drawImage')[1].src,/ripley-walk-right\.png$/);
    renderer.c.calls.length=0;renderer.actor(movingActor,world);
    assert.match(renderer.c.calls.find(a=>a[0]==='drawImage')[1].src,/ripley-idle-right\.png$/);
    assert.equal(JSON.stringify({actor:movingActor,world,session:renderer.session}),movementSnapshot);checks++;
    renderer.c.calls.length=0;renderer.actor({...ripley,id:'newt',kind:'escort'},world);
    const newtDraws=renderer.c.calls.filter(a=>a[0]==='drawImage');
    assert.equal(newtDraws.length,1);assert.equal(newtDraws[0][9],66);checks++;
    renderer.c.calls.length=0;renderer.actor(ripley,{...world,scene:{id:'v114-gateway-medical',solids:[]}});
    assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,1);
    assert.match(renderer.c.calls.find(a=>a[0]==='drawImage')[1].src,/ripley-gateway\.png$/);checks++;
    renderer.c.calls.length=0;renderer.session.action={kind:'door'};renderer.actor(ripley,world);
    assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,1);assert.match(renderer.c.calls.find(a=>a[0]==='drawImage')[1].src,/ripley-interact-right\.png$/);
    renderer.session.action=null;checks++;
    renderer.c.calls.length=0;renderer.actor({...ripley,id:'hicks',kind:'ally'},world);
    assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,1);assert.equal(renderer.c.calls.filter(a=>a[0]==='fallbackWeapon').length,0);checks++;
    renderer.c.calls.length=0;renderer.session.arsenal.selected.ripley='shotgun';renderer.actor(ripley,world);
    assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,1);assert.equal(renderer.c.calls.filter(a=>a[0]==='fallbackWeapon').length,1);renderer.session.arsenal.selected.ripley='pulse';checks++;
    renderer.c.calls.length=0;renderer.actor({...ripley,alive:false},world);
    assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,0);assert.equal(renderer.fallbackActors,1);checks++;
    renderer.c.calls.length=0;renderer.actor({id:'enemy',kind:'enemy',role:'warrior',alive:false,x:300,z:50},world);
    assert.ok(renderer.c.calls.find(a=>a[0]==='drawImage')[9]<60);checks++;
    renderer.c.calls.length=0;
    const gate={id:'gate',x:200,z:50,w:32,d:120,h:170};
    renderer.door(gate,world,{});
    assert.equal(renderer.originalDoors,1);assert.equal(renderer.c.calls.find(a=>a[0]==='drawImage')[8],28);
    renderer.c.calls.length=0;renderer.door(gate,{...world,doors:{gate:{open:true}}},{});
    assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,0);checks++;
    renderer.c.calls.length=0;
    assert.equal(renderer.rasterHatchSurfaceV116(gate,{linkOpen:true,structural:{breached:false}}),false);
    assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,0);
    renderer.rasterHatchSurfaceV116(gate,{linkOpen:true,structural:{breached:true}});
    assert.equal(renderer.c.calls.filter(a=>a[0]==='clip').length,1);
    assert.equal(renderer.c.calls.filter(a=>a[0]==='rect').length,2);
    assert.ok(renderer.c.calls.filter(a=>a[0]==='rect').every(a=>a[3]===5));checks++;
    // These are existing V114 state fields; the V117 supplement only supplies
    // the PNG keys that the unchanged V116 renderer already selects.
    for(const [id,structural] of [
      ['door-leaf-damaged',{hp:70,brace:0,breached:false}],
      ['door-leaf-reinforced',{hp:70,brace:1,breached:false}],
      ['door-leaf-breached',{hp:0,brace:0,breached:true}]
    ]) {
      renderer.c.calls.length=0;
      const state={linkOpen:false,structural},beforeState=JSON.stringify(state);
      assert.equal(renderer.rasterHatchSurfaceV116(gate,state),true);
      assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,1);
      assert.ok(renderer.c.calls.find(a=>a[0]==='drawImage')[1].src.endsWith('/'+id+'.png'));
      assert.equal(JSON.stringify(state),beforeState);checks++;
    }
    for(const [id,prop,room,collected] of [
      ['meal-tray-food',{type:'meal'},'v114-sulaco-mess',[]],
      ['supply-case-medical-empty',{type:'supply',stockId:'medical-a'},'v106-hadley',['medical-a']],
      ['supply-case-ammo-closed',{type:'supply',stockId:'ammo-a'},'v106-hadley',[]],
      ['supply-case-ammo-empty',{type:'supply',stockId:'ammo-a'},'v106-hadley',['ammo-a']]
    ]) {
      renderer.c.calls.length=0;renderer.session.logistics={collected};
      const sceneWorld={...world,scene:{id:room,solids:[]}},placed={...prop,x:240,z:60};
      const beforeState=JSON.stringify({prop:placed,world:sceneWorld,session:renderer.session});
      renderer.prop(placed,sceneWorld,{});
      assert.equal(renderer.fallbackProps,0);
      assert.equal(renderer.c.calls.filter(a=>a[0]==='drawImage').length,1);
      assert.ok(renderer.c.calls.find(a=>a[0]==='drawImage')[1].src.endsWith('/'+id+'.png'));
      assert.equal(JSON.stringify({prop:placed,world:sceneWorld,session:renderer.session}),beforeState);checks++;
    }
    assert.equal(renderer.rasterStatusV116().failed,0);
  } finally {
    if(previousImage===undefined)delete globalThis.Image;else globalThis.Image=previousImage;
    if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;
  }
  return checks;
}
export async function runPresentationChecksV116({root=process.cwd()}={}) {
  const v116Checks=runPresentationUnitChecksV116(),v118Checks=runPropsUnitChecksV118(),v119Checks=runFurnitureUnitChecksV119(),v120Checks=runFurnitureUnitChecksV120(),v121Checks=runFurnitureUnitChecksV121(),v122Checks=runAtlasUnitChecksV122(),v123Checks=await runDirectionalUnitChecksV123({root});
  const first=await renderAliens1986RasterV116({root}),second=await renderAliens1986RasterV116({root});
  assert.equal(first.html,second.html);assert.equal(first.sha256,second.sha256);
  const base=await readFile(resolve(root,V114_HTML_PATH),'utf8'),hash=x=>createHash('sha256').update(x).digest('hex');
  assert.equal(hash(base),V114_HTML_SHA256);assert.equal(hash(first.html),first.sha256);
  const before=parseAliens1986RegistryV116(base).registry,after=parseAliens1986RegistryV116(first.html).registry;
  const presentationOnly=new Set(['preview/renderer.mjs','preview/app.mjs','src/fidelity-v114.mjs']);
  for(const [key,entry] of Object.entries(before))if(!presentationOnly.has(key))assert.deepEqual(after[key],entry,'Unrelated V114 module changed: '+key);
  assert.match(first.html,/<meta name="aliens-raster-version" content="116">/);
  assert.match(first.html,/<meta name="aliens-raster-extension-version" content="132">/);
  assert.match(first.html,/<meta name="aliens-raster-asset-version" content="132">/);
  assert.equal(first.assetRevision,132);assert.equal(first.presentationExtensionRevision,132);
  assert.equal(first.assets.length,183);
  assert.equal(after['preview/renderer.mjs'].deps['../v118/raster-props-v118.mjs'],'v118/raster-props-v118.mjs');
  assert.deepEqual(after['v118/raster-props-v118.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'});
  const rendererSource=after['preview/renderer.mjs'].source;
  assert.ok(rendererSource.lastIndexOf('installRasterPropsV118(Renderer,')>rendererSource.lastIndexOf('installRasterRendererV116(Renderer,'));
  assert.ok(rendererSource.lastIndexOf('installRasterFurnitureV119(Renderer,')>rendererSource.lastIndexOf('installRasterPropsV118(Renderer,'));
  assert.equal(after['preview/renderer.mjs'].deps['../v119/raster-furniture-v119.mjs'],'v119/raster-furniture-v119.mjs');
  assert.deepEqual(after['v119/raster-furniture-v119.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'});
  assert.ok(rendererSource.lastIndexOf('installRasterFurnitureV120(Renderer,')>rendererSource.lastIndexOf('installRasterFurnitureV119(Renderer,'));
  assert.equal(after['preview/renderer.mjs'].deps['../v120/raster-furniture-v120.mjs'],'v120/raster-furniture-v120.mjs');
  assert.deepEqual(after['v120/raster-furniture-v120.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'});
  assert.ok(rendererSource.lastIndexOf('installRasterFurnitureV121(Renderer,')>rendererSource.lastIndexOf('installRasterFurnitureV120(Renderer,'));
  assert.equal(after['preview/renderer.mjs'].deps['../v121/raster-furniture-v121.mjs'],'v121/raster-furniture-v121.mjs');
  assert.deepEqual(after['v121/raster-furniture-v121.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'});
  for(const sourcePath of ['v116/sprite-loader-v116.mjs','v116/raster-renderer-v116.mjs','v118/raster-props-v118.mjs','v119/raster-furniture-v119.mjs','v120/raster-furniture-v120.mjs','v121/raster-furniture-v121.mjs','v122/raster-atlas-v122.mjs','v124/raster-states-v124.mjs','v125/raster-equipment-v125.mjs','v126/raster-costumes-v126.mjs','v127/raster-defeats-v127.mjs','v128/raster-field-equipment-v128.mjs','v129/raster-door-frames-v129.mjs','v130/raster-door-states-v130.mjs','v131/raster-furniture-v131.mjs']) {
    const original=await readFile(resolve(root,'modules/aliens-1986/'+sourcePath),'utf8');
    let expected=original;
    if(sourcePath==='v116/raster-renderer-v116.mjs') {
      const needle='  const id=humanAssetIdV116(store,actor,world,renderer.session,{moving});';
      assert.equal(original.split(needle).length,2,'The exact historical selector anchor must occur once.');
      assert.equal(hash(original),'77d7315bbc4adb6ddb01c4493fc45daaed8beb73ba68efc3d1f88373a7d28170');
      expected=original.replace(needle,'  const id=renderer.rasterHumanAssetIdV126?.(actor,world,store,{moving})||humanAssetIdV116(store,actor,world,renderer.session,{moving});');
      assert.equal(after[sourcePath].source,expected,'Only the explicit optional V126 selector changes in the derived copy.');
    }
    assert.equal(after[sourcePath].sha256,hash(expected));
  }
  assert.ok(rendererSource.lastIndexOf('installRasterDefeatsV127(Renderer,')>rendererSource.lastIndexOf('installRasterCostumesV126(Renderer)'));
  assert.equal(after['preview/renderer.mjs'].deps['../v127/raster-defeats-v127.mjs'],'v127/raster-defeats-v127.mjs');
  assert.deepEqual(after['v127/raster-defeats-v127.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs','../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs'});
  assert.ok(rendererSource.lastIndexOf('installRasterFieldEquipmentV128(Renderer,')>rendererSource.lastIndexOf('installRasterDefeatsV127(Renderer,'));
  assert.equal(after['preview/renderer.mjs'].deps['../v128/raster-field-equipment-v128.mjs'],'v128/raster-field-equipment-v128.mjs');
  assert.deepEqual(after['v128/raster-field-equipment-v128.mjs'].deps,{
    '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
    '../v114/src/logistics-v114.mjs':'src/logistics-v114.mjs',
    '../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs',
    '../v114/src/spatial-core-v108.mjs':'src/spatial-core-v108.mjs'
  });
  assert.ok(rendererSource.lastIndexOf('installRasterDoorFramesV129(Renderer,')>rendererSource.lastIndexOf('installRasterFieldEquipmentV128(Renderer,'));
  assert.equal(after['preview/renderer.mjs'].deps['../v129/raster-door-frames-v129.mjs'],'v129/raster-door-frames-v129.mjs');
  assert.deepEqual(after['v129/raster-door-frames-v129.mjs'].deps,{
    '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
    '../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs',
    '../v114/src/contact-v114.mjs':'src/contact-v114.mjs'
  });
  assert.ok(rendererSource.lastIndexOf('installRasterDoorStatesV130(Renderer,')>rendererSource.lastIndexOf('installRasterDoorFramesV129(Renderer,'));
  assert.equal(after['preview/renderer.mjs'].deps['../v130/raster-door-states-v130.mjs'],'v130/raster-door-states-v130.mjs');
  assert.deepEqual(after['v130/raster-door-states-v130.mjs'].deps,{
    '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
    '../v129/raster-door-frames-v129.mjs':'v129/raster-door-frames-v129.mjs',
    '../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs',
    '../v114/src/contact-v114.mjs':'src/contact-v114.mjs'
  });
  assert.equal(rendererSource.split('installRasterFurnitureV131(Renderer,').length,2,'Exactly one V131 successor installer.');
  assert.ok(rendererSource.lastIndexOf('installRasterFurnitureV131(Renderer,')>rendererSource.lastIndexOf('installRasterDoorStatesV130(Renderer,'));
  assert.equal(after['preview/renderer.mjs'].deps['../v131/raster-furniture-v131.mjs'],'v131/raster-furniture-v131.mjs');
  assert.deepEqual(after['v131/raster-furniture-v131.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'});
  const itemsLine=before['preview/renderer.mjs'].source.split('\n').find(line=>line.includes('const items=['));
  const itemAnchor='...world.actors.filter(a=>a.kind';
  assert.equal(itemsLine.split(itemAnchor).length,2,'Exact historical native actor-list anchor occurs once.');
  const expectedItems=itemsLine.replace(itemAnchor,'...(this.rasterMedicalItemsV128?.(world,session)||[]),'+itemAnchor);
  assert.equal(rendererSource.split('\n').find(line=>line.includes('const items=[')),expectedItems,'Only one optional medical item enters the native sorted list.');
  assert.equal(rendererSource.split('rasterMedicalItemsV128?.(world,session)').length,2);
  const manifestPaths=[...Array.from({length:9},(_,i)=>'docs/development/aliens-1986-sprites-v'+(116+i)+'/manifest.json'),'docs/development/aliens-1986-costumes-v126/manifest.json','docs/development/aliens-1986-defeats-v127/manifest.json'];
  const manifests=await Promise.all(manifestPaths.map(path=>readFile(resolve(root,path),'utf8').then(JSON.parse)));
  const predecessors=manifests.slice(0,-1).flatMap(m=>m.assets);
  assert.equal(predecessors.length,170);
  assert.deepEqual(first.assets.slice(0,170),predecessors.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  assert.deepEqual(first.assets.slice(0,172),manifests.flatMap(m=>m.assets).map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})),'All172 V127 records remain byte-identical with no V128 raster addition.');
  const v130Text=await readFile(resolve(root,SUPPLEMENT_PATH_V130),'utf8');
  const compiled130=compileAliens1986RasterSupplementV130(...await Promise.all(manifestPaths.map(path=>readFile(resolve(root,path),'utf8'))),v130Text);
  assert.deepEqual(first.assets.slice(0,174),compiled130.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  assert.deepEqual(first.assets.slice(172,174).map(asset=>asset.id),['door-frame-damaged','door-frame-reinforced']);
  const frames=JSON.parse(await readFile(resolve(root,'docs/development/ALIENS1986_FRAMES_PASS16.json'),'utf8'));
  assert.deepEqual(first.assets.slice(174),frames.assets.map(({id,path,sha256,bytes})=>({id,path,sha256,bytes})));
  assert.ok(rendererSource.includes('installFramesV132(Renderer,'));
  const previousEntries=validateSpriteEntriesV116(manifests.flatMap(m=>m.assets));
  const entries=compiled130.entries;
  assert.deepEqual(entries.slice(0,172),previousEntries);
  const rawApp=await readFile(resolve(root,'modules/aliens-1986/v114/preview/app.mjs'),'utf8');
  assert.equal(hash(rawApp),'a89b5cde04481006c94a5fdaedf9ce7e178109c24a93ccb78b4851a1822350f3');
  assert.equal(rawApp,before['preview/app.mjs'].source,'Historical app file must remain byte-identical to preserved V114.');
  let expectedApp=rawApp;
  const replaceApp=(needle,replacement)=>{assert.equal(expectedApp.split(needle).length,2,'Exact historical app anchor must occur once: '+needle);expectedApp=expectedApp.replace(needle,replacement);};
  replaceApp("import {Renderer} from './renderer.mjs';","import {Renderer} from './renderer.mjs';\nimport {installRasterAtlasV122} from '../v122/raster-atlas-v122.mjs';");
  replaceApp("const $=id=>document.getElementById(id),canvas=$('scene'),renderer=new Renderer(canvas),keys=new Set();","const $=id=>document.getElementById(id),canvas=$('scene'),renderer=new Renderer(canvas),keys=new Set();\nconst atlasRasterV122=installRasterAtlasV122(renderer,"+JSON.stringify(entries)+");");
  replaceApp('LOCATIONS.map(l=>({name:l.name,status:','LOCATIONS.map(l=>({atlasLocationId:l.id,name:l.name,status:');
  replaceApp('<section class="atlas-card"><small>','<section class="atlas-card"'+"${e.atlasLocationId?' data-atlas-location=\"'+esc(e.atlasLocationId)+'\"':''}"+'><small>');
  replaceApp("start('inspection',b.dataset.visit);};}","start('inspection',b.dataset.visit);};atlasRasterV122.enhance($('atlas-content'),atlasTab);}");
  replaceApp('Les costumes sont distincts mais restent procéduraux stylisés.','Les images disponibles habillent les personnages et objets ; les poses absentes gardent le rendu de secours. Les clés de pose ne constituent pas des cycles animés complets.');
  const showAnchor='if(!name)canvas.focus();}',showHook='if(!name)canvas.focus();renderer.rasterDefeatPanelV127?.(name,session);}';
  replaceApp(showAnchor,showHook);
  const trackerAnchor="d.fillText('PAS UNE CARTE RADAR',129,58);";
  replaceApp(trackerAnchor,trackerAnchor+'renderer.rasterTrackerV128?.(cv,session);');
  assert.equal(after['preview/app.mjs'].source,expectedApp,'Only the six prior atlas/copy edits, exact V127 app.show hook, exact V128 tracker HUD hook and V130 catalogue suffix are admitted.');
  assert.equal(after['preview/app.mjs'].sha256,hash(expectedApp));
  const currentCatalogue=JSON.stringify(entries),previousCatalogue=JSON.stringify(previousEntries);
  assert.equal(after['preview/app.mjs'].source.split(currentCatalogue).length,2,'Only one exact V130 catalogue JSON occurrence may change.');
  const recoveredV129App=after['preview/app.mjs'].source.replace(currentCatalogue,previousCatalogue);
  assert.equal(hash(recoveredV129App),'01fbdbce8ce77632286a8feed4387b9df0c2beed6b11df30c817224d4d397897','Removing only the exact two-entry V130 catalogue suffix recovers V129 byte for byte.');
  assert.equal(after['preview/app.mjs'].sha256,'994fb0ff8024c66cd9fe7f9e18cfbca3a8289497bfb6b0b2f3b3d67d13f1c425');
  assert.deepEqual(after['preview/app.mjs'].deps,{...before['preview/app.mjs'].deps,'../v122/raster-atlas-v122.mjs':'v122/raster-atlas-v122.mjs'});
  assert.equal(after['preview/app.mjs'].deps['../v122/raster-atlas-v122.mjs'],'v122/raster-atlas-v122.mjs');
  assert.deepEqual(after['v122/raster-atlas-v122.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'});
  assert.match(after['preview/app.mjs'].source,/atlasRasterV122\.enhance/);
  assert.match(after['preview/app.mjs'].source,/aliens_1986_v114_fidelity_checkpoint/);
  assert.match(after['src/arsenal-v114.mjs'].source,/schema:114/);
  assert.ok(!after['v116/sprite-loader-v116.mjs'].source.includes('fetch('),'Runtime must not fetch a manifest.');
  return {ok:true,unitChecks:v116Checks+v118Checks+v119Checks+v120Checks+v121Checks+v122Checks+v123Checks,v116UnitChecks:v116Checks,v118UnitChecks:v118Checks,v119UnitChecks:v119Checks,v120UnitChecks:v120Checks,v121UnitChecks:v121Checks,v122UnitChecks:v122Checks,v123UnitChecks:v123Checks,deterministic:true,immutableBase:true,saveSchema:114,rasterVersion:116,presentationExtensionRevision:first.presentationExtensionRevision,assetRevision:first.assetRevision,assets:first.assets.length,sha256:first.sha256};
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  process.stdout.write(JSON.stringify(await runPresentationChecksV116())+'\n');
}
