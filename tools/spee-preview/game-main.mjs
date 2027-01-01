// V192 — USCM : The Perpetual Conquest. One page, one career: title, ship, voyage, descent, mission, debrief, colony.
import {drawMotionTracker} from '../../src/spee/rendering/tracker-view.mjs';
import * as T from 'three';
import {createCareer,saveCareer,loadCareer,listCareers,CAREER_KEY,RANKS,ARMORY_OFFERS,TURRET_COST,FUEL_COST,buildState} from '../../src/spee/game/career.mjs';
import {createFieldOperation,SQUAD_NAMES,SQUAD_ORDERS} from '../../src/spee/game/field-sim.mjs';
import {openSquadProgram} from './squad-program.mjs';
import {createFireteamPanel} from './fireteam-panel.mjs';
import {createCombatReview} from './combat-review.mjs';
import {createAutopilot} from '../../src/spee/game/autopilot.mjs';
import {createEntry} from '../../src/spee/game/entry.mjs';
import {createEntryView} from '../../src/spee/rendering/entry-view.mjs';
import {createEva,HATCH} from '../../src/spee/game/eva.mjs';
import {createEvaView} from '../../src/spee/rendering/eva-view.mjs';
import {createOrbit,createVoyage,VOYAGE} from '../../src/spee/game/orbit.mjs';
import {createOrbitView,createVoyageView} from '../../src/spee/rendering/orbit-view.mjs';
import {createApproach,approachLandingPoint} from '../../src/spee/game/approach.mjs';
import {createDropshipFlightView,disposeApproachGeometry} from '../../src/spee/rendering/dropship-flight-view.mjs';
import {createWalker} from '../../src/spee/game/walker.mjs';
import {createNav,createHubSite,createColonySite,createMissionSite,createPostSite} from '../../src/spee/game/site.mjs';
import {WORLDS,ROUTES,incidentTitle} from '../../src/spee/game/catalog.mjs';
import {weatherBrief,weatherReading,weatherReport} from './weather-panel.mjs';
import {contactPrompt,enemyCall,encounterReport} from './enemy-panel.mjs';
import {armorPanel,plateAlert,loadLine} from './armor-screen.mjs';
import {lockerScreen} from './locker-screen.mjs';
import {SPECIALTIES,DECORATIONS,SHIP_SYSTEMS,repairCost,FACTIONS,standingLabel,GOODS,HOLD_UNITS,WORLD_OWNER} from '../../src/spee/game/service.mjs';
import {weaponSpec} from '../../src/spee/core/arsenal-1to1.mjs';
import {pointName,SOL,worldOf,BLOCS} from '../../src/spee/game/sol.mjs';
import {loadEarth} from '../../src/spee/rendering/globe-view.mjs';
import {rollWatch,watchFixture,WATCHES} from '../../src/spee/game/watch.mjs';
import {createPortSite} from '../../src/spee/game/port.mjs';
import {PORT_LINES,POST_LINES,CREW,crewLine,COLONIST_LINES,RESIDENT_LINES} from '../../src/spee/game/crew.mjs';
import {tracesFor} from '../../src/spee/game/traces.mjs';
import {createPostingSpace} from '../../src/spee/rendering/first-watch-space.mjs';
import {createFirstWatch,WAKE_POINT,GREETING,LINES} from '../../src/spee/game/first-watch.mjs';
import {createFirstWatchMode} from './first-watch-mode.mjs';
import {GRID_NAMES,t,ENEMY_NAMES,WEAPON_NAMES,structureName,ENDINGS} from '../../src/spee/game/text.mjs';
import {CITYBUILDER_STRUCTURES_V167,COLONY_KITS,getStructureProfile} from '../../src/spee/core/citybuilder-catalog.mjs';
import {buildDock,buildCockpit,buildLowland} from '../../src/spee/rendering/approach-view.mjs';
import {createGameView} from '../../src/spee/rendering/game-view.mjs';
import {createVehiclesMode} from './vehicles-mode.mjs';
import {SEATS} from '../../src/spee/rendering/vehicle-interior.mjs';
import {GARRISON_MAX,GARRISON_COST,outpostMission} from '../../src/spee/game/outposts.mjs';
import {DEVICE_HEIGHT} from '../../src/spee/rendering/devices-view.mjs';
import {createColonyMode} from './colony-mode.mjs';
import {createShipboard} from '../../src/spee/game/shipboard.mjs';
import {FLEET} from '../../src/spee/game/fleet.mjs';
import {epilogueLine,epilogueCast} from '../../src/spee/game/epilogue.mjs';
import {createDesk,fixtures,factsOf,workFixture,starAt} from '../../src/spee/game/aboard.mjs';
import {nextControl,createRepeat} from '../../src/spee/game/menu-pad.mjs';
import {createFrameBudget,createGpuClock,imageCapabilities,edgePolicy} from '../../src/spee/rendering/frame-budget.mjs';
import {createMaterialLayers} from '../../src/spee/rendering/material-layers.mjs';
import {releaseContextBindings} from '../../src/spee/rendering/context-bindings.mjs';
import {createImageChain,renderLayers} from '../../src/spee/rendering/post.mjs';
import {installSoftShadows,shared} from '../../src/spee/rendering/surface-maps.mjs';
import * as FIG from '../../src/spee/rendering/figures.mjs';
import {createSurvivalMode} from './survival-mode.mjs';
import {sealed,bedsOf} from '../../src/spee/game/infirmary.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadModels,extras,EARTH,prefetchMenu} from './models.mjs';
import {createWarMode} from './war-mode.mjs';
import {createGameAudio} from '../../src/spee/rendering/game-audio.mjs';
import {createSightOverlay} from './sight-overlay.mjs';
import './sight.css';
import './armory.css';
import './armor.css';
import './board.css';
import {boardScreen} from './board-screen.mjs';
import {boardLabelPlate,boardLabel} from '../../src/spee/game/board-ports.mjs';
import './patrol.css';
import {createMedPodMode} from './medpod-mode.mjs';
import {createAccessMode} from './access-mode.mjs';
import {createPatrolMode} from './patrol-mode.mjs';
import {createSpaceMode} from './space-mode.mjs';
import {makeYardSet,buildMotor} from '../../src/spee/rendering/motor-forms.mjs';
import {armoryScreen,storesState} from './armory-screen.mjs';
import {captureEarthRelief} from '../../src/spee/game/planet-maps.mjs';
import {radioScreen,distressStatus,distressEvent,distressReport} from './dispatch-screen.mjs';
import {courseHud,rangeReport} from './range-panel.mjs';
import {rangeOptions} from '../../src/spee/game/firing-range.mjs';
import {armProfile} from '../../src/spee/core/armory.mjs';
import {createLoaderArms} from '../../src/spee/game/loader-arms.mjs';
import './loader.css';
import {loaderInput,loaderCodes,rebindLoader,LOADER_KEYS} from './loader-controls.mjs';
import {handset} from './handset.mjs';
import {readArms,shotAudio} from './field-readings.mjs';
import {instrumentPanel,updateInstruments} from './field-instruments.mjs';
import {createFieldEquipment} from './field-equipment.mjs';
import {scenarioVariant} from '../../src/spee/game/scenario-variants.mjs';
import {createCargoMode} from './cargo-mode.mjs';

const $=id=>document.getElementById(id),canvas=$('view'),ui=$('ui'),hud=$('hud'),query=new URLSearchParams(location.search);
const store=(()=>{try{localStorage.setItem('uscm.spee.probe','1');localStorage.removeItem('uscm.spee.probe');return localStorage;}catch{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}})();
const OPT_KEY='uscm.spee.options.v1',touchDevice=matchMedia('(pointer:coarse)').matches;
const opt={lang:navigator.language?.startsWith('fr')?'fr':'en',layout:navigator.language?.startsWith('fr')?'azerty':'qwerty',sens:1,volume:.7,voice:1,recorder:'range',quality:touchDevice?0:1,materials:true,extendedLights:false,volumes:true,atmosphere:true,contactAO:true,temporal:true,adaptive:30,antialias:'auto',reflection:true,bloom:true,fov:74,invert:false,shake:!matchMedia('(prefers-reduced-motion:reduce)').matches,text:1,subs:true,screenM314:false,fx:1,amb:1,music:.6,third:false,body:matchMedia('(prefers-reduced-motion:reduce)').matches?1:0,calm:matchMedia('(prefers-reduced-motion:reduce)').matches,gore:true,aim:0,binds:{}};
try{Object.assign(opt,JSON.parse(store.getItem(OPT_KEY)??'{}'));}catch{/* defaults */}
if(![0,1,2].includes(opt.quality))opt.quality=touchDevice?0:1;
if(['fr','en'].includes(query.get('lang')))opt.lang=query.get('lang');
const L=k=>t(k,opt.lang),tr=o=>opt.lang==='en'?o.en:o.fr,pair=p=>p[opt.lang==='en'?1:0],brief=m=>opt.lang==='en'?m.briefEn:m.briefFr;
const h=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(v===undefined||v===null||v===false)continue;if(k==='on')for(const [n,f] of Object.entries(v))e.addEventListener(n,f);else if(k==='cls')e.className=v;else if(k in e&&k!=='style'&&k!=='list')e[k]=v;else e.setAttribute(k,v===true?'':v);}for(const c of kids.flat(9))if(c!==null&&c!==undefined&&c!==false)e.append(c);return e;};
const btn=(label,fn,o={})=>h('button',{type:'button',...o,on:{click:()=>{audio.unlock();audio.play('ui');fn();}}},label);
const bar=(v,max=100)=>h('div',{cls:'bar'+(v/max<.3?' low':'')},h('i',{style:`width:${Math.max(0,Math.min(100,v/max*100))}%`}));
const audio=createGameAudio(),rides=createVehiclesMode({T,L:k=>L(k),audio,say:(...a)=>say(...a),opt});

let renderer;installSoftShadows(T);
try{renderer=new T.WebGLRenderer({canvas,antialias:!touchDevice,powerPreference:'high-performance'});}catch{ui.className='on panel';ui.append(h('p',{},L('noWebgl')));throw Error('WebGL unavailable');}
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(opt.fov,1,.03,900);scene.add(camera);const world=scene,eyes=camera;
const visuals=createMaterialLayers(T,renderer),budget=createFrameBudget(),chrono=createGpuClock(renderer);
let canvasState=null,contextLost=false,pausedSpaceView=null;
let ratio=1,chain=null,chainFor=-1;const QUALITY=[.45,.75,1];
// Low quality draws straight to the screen; the two others pass through the image chain.
function draw(review=null){
 if(contextLost)return;
 const view=review?.view??G.view,stamp=review?.time??G.time;
 const scene=review?.scene??G.studio?.scene??world,camera=review?.camera??G.studio?.camera??eyes,profile=budget.current;
 const detail=opt.materials&&profile.materials?opt.quality:0;
 const foreground=G.studio?null:view?.foreground??null;
 visuals.prepare(scene,{level:detail,token:G.studio??view,time:stamp,foreground,
  extended:!!opt.extendedLights&&opt.quality===2&&profile.pressure===0&&!G.studio});
 if(!canvasState||canvasState.level!==opt.quality)canvasState={...imageCapabilities(renderer,opt.quality),level:opt.quality};
 const edge=edgePolicy(canvasState,opt.antialias,profile.pressure);
 const style=[opt.quality,opt.contactAO,opt.volumes,opt.bloom,opt.temporal,edge.samples,!!edge.coverage].join('/');
 if(chainFor!==style){
  chain?.dispose();chainFor=style;
  chain=canvasState.hdr?createImageChain(T,renderer,{samples:edge.samples,steps:opt.quality>1?18:10,
   ao:opt.contactAO,fog:opt.volumes,bloom:opt.bloom,temporal:opt.temporal,coverage:edge.coverage}):null;
 }
 if(!G.studio)view?.volumeLevel?.(chain&&opt.volumes?opt.quality:0,profile.pressure,opt.calm);
 if(!chain){shared.planarOn.value=0;renderer.setRenderTarget(null);renderLayers(renderer,scene,camera,foreground);return;}
 const w=canvas.width,b=canvas.height,air=G.studio?null:view?.air??null;chain.setSize(w,b);
 const flash=air?.heated?.amount>0||air?.lights?.[0]?.intensity>115;
 if(!G.studio)view?.reflect?.(camera,{pressure:profile.pressure,time:stamp,flash,mirror:profile.mirror&&opt.reflection});
 const actor=review?review.op.player:G.mode==='field'?G.op?.player:G.mode==='space'?G.space?.site?.field?.player:G.mode==='patrol'?G.patrol?.field?.player:null;
 const aim=!!(actor?.aiming||actor?.tracker||view?.opticView?.opacity>0||view?.foot?.opticView?.opacity>0);
 // Reprojection requires a fixed world frame and a single depth interval.
 const trackEdges=!review&&edge.coverage&&!G.studio&&!G.panel&&!flash&&(G.mode==='hub'&&!G.transit||G.mode==='field'&&!actor?.vehicle&&!actor?.loader&&!actor?.firing&&!actor?.reloading);
 chain.render(scene,camera,{aim,trackEdges,exposure:renderer.toneMappingExposure,time:stamp,air,calm:opt.calm,
  quality:profile.post,edgeAA:edge.edge,sharpness:profile.sharpness,token:G.studio??view,foreground,skipAO:G.mode==='space'&&!foreground&&!G.space?.site});
}
function newContext(){
 contextLost=false;chrono.reset();budget.clear();chainFor=-1;canvasState=null;
 visuals.prepare(G.studio?.scene??world,{level:opt.materials?opt.quality:0,token:null,force:true});resize();
}
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();contextLost=true;
 // Detach targets while their owning context is still lost. Disposing an
 // old target after restoration would delete handles in a different context.
 chain?.dispose();chain=null;chainFor=-1;canvasState=null;
 const replay=combatReview.screen?.track;
 releaseContextBindings(renderer,world,G.view?.foreground?.scene,G.studio?.scene,replay?.scene,replay?.view?.foreground?.scene);
});
canvas.addEventListener('webglcontextrestored',newContext);
function imageStats(){return {canvasState,frame:budget.stats(),materials:visuals.stats(),passes:chain?.stats?.()??null,reflections:G.view?.site?.reflectionCount??0};}

function resize(){pausedSpaceView=null;const w=innerWidth,b=innerHeight;ratio=budget.configure(opt.quality,devicePixelRatio||1,opt.adaptive).dpr;renderer.setPixelRatio(ratio);renderer.setSize(w,b,false);camera.aspect=w/b;camera.updateProjectionMatrix();}
addEventListener('resize',resize);
function applyOptions(){document.documentElement.lang=opt.lang;document.documentElement.style.setProperty('--sc',opt.text);audio.setVolume(opt.volume);audio.setMix({fx:opt.fx,amb:opt.amb,music:opt.music});document.documentElement.style.setProperty('--aim',['#f2f4ea','#7dff9a','#ffe35a','#ff6af0'][opt.aim]??'#f2f4ea');renderer.shadowMap.enabled=opt.quality>0;shared.detail=opt.quality;resize();store.setItem(OPT_KEY,JSON.stringify(opt));}

// The menu and the radio use procedural shapes. Decode only the groups of
// the requested scene, and keep the result for all subsequent passages.
const modelStream=loadModels(T,GLTFLoader,MeshoptDecoder,FIG);
const G={mode:'title',career:null,slot:null,view:null,walker:null,op:null,approach:null,panel:null,deck:'B',time:0,ready:true,say:null,talk:null,mark:null,hitAt:-9,stepAt:0,auto:null,fadeBusy:false};
const cancelHint=prefetchMenu(ui,modelStream,()=>G.fadeBusy);
const S=()=>G.career.state;
const known=new Map(),facts=fx=>{if(fx.act?.[0]==='apcCargo')return cargo.facts();if(!known.has(fx.id))known.set(fx.id,factsOf(G.career,fx));return known.get(fx.id);};
const persist=()=>{known.clear();if(G.recording&&G.mode==='field')return horizon.records.saveField();if(G.career&&G.slot)try{saveCareer(store,G.slot,G.career);}catch{return false;}return true;};
const say=(who,text,sec=4)=>{G.say={who,text,until:G.time+sec};};
const release=()=>{if(document.pointerLockElement)document.exitPointerLock();};
const capture=()=>{if(!touchDevice&&canvas.requestPointerLock)try{const r=canvas.requestPointerLock();r?.catch?.(()=>{});}catch{/* drag to look instead */}canvas.focus();};
function clearView(){combatReview.leave();combatReview.finish();audio.weather.reset();audio.weapons.reset();queuedInstrument=null;updateInstruments(hud,null,opt.lang);watchMode.clear();medic.close();tactile.close();G.walker?.systems?.leave();horizon.dispose();flight.dispose();cargo.clear();endApproach();G.survey?.drop();G.yard=null;rides.leave();SV.off();G.view?.dispose();G.view=null;G.orbit=null;G.eva=null;G.entry=null;G.voyage=null;G.earth=null;G.walker=null;G.op=null;G.approach=null;G.auto=null;camera.fov=opt.fov;camera.updateProjectionMatrix();}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Every change of place passes behind a short black: the scene is built while nothing is visible.
async function cut(fn,veil='#000',scope=fn===title?'title':'decks'){
 if(G.fadeBusy)return;
 G.fadeBusy=true;cancelHint();
 const shade=$('fade'),meter=$('stage-load');
 shade.style.background=veil;shade.classList.add('on');
 let painted=false;
 const progress=({done,total})=>{
  if(painted&&total&&done<total){
   meter.hidden=false;
   meter.textContent=(opt.lang==='en'?'Preparing scene':'Préparation de la scène')+'   '+done+' / '+total;
  }
 };
 try{
  let latest;
  const furniture=extras(modelStream,scope,data=>{latest=data;progress(data);});
  await wait(380);painted=true;
  if(latest)progress(latest);
  await furniture;await fn();
 }finally{
  painted=false;meter.hidden=true;
  await wait(60);shade.classList.remove('on');G.fadeBusy=false;
 }
}

// --- Panels -----------------------------------------------------------------------------------------------------------
function show(kind,...kids){if(kind!=='dock')closeStudio();ui.replaceChildren(...kids);ui.className='on '+kind;hud.classList.toggle('on',false);$('touch').classList.remove('on');G.panel=kind;release();queueMicrotask(()=>ui.querySelector('button.main:not(:disabled),button:not(:disabled)')?.focus());}
function hide(){closeStudio();ui.className='';ui.replaceChildren();G.panel=null;const play=['hub','field','colony','earth','approach','orbit','eva','entry','patrol','space'].includes(G.mode);hud.classList.toggle('on',play);$('touch').classList.toggle('on',play&&touchDevice);clearKeys();if(['hub','field','colony','earth'].includes(G.mode))capture();}
const sheet=(title,body,foot=[],w=820,onClose=hide)=>show('panel',h('section',{cls:'sheet',style:`--w:${w}px`,role:'dialog'},h('header',{},h('i',{cls:'leds','aria-hidden':'true'}),h('h2',{},title),onClose?btn(L('close'),onClose):null),h('div',{cls:'body'},body),foot.length?h('footer',{},foot):null));
let backTo=null;

function title(){G.transit=null;G.exercise=null;G.recording=null;G.slot=null;
 clearView();G.mode='title';G.career=null;audio.ambience(null);
 backdrop();
 const slots=listCareers(store),used=slots.filter(s=>!s.empty);
 show('title',h('div',{cls:'title-cast'},h('h1',{cls:'logo'},'USCM',h('small',{},'The Perpetual Conquest')),h('nav',{cls:'menu'},
  used.length?btn(L('resume'),slotScreen,{cls:'main'}):null,btn(L('start'),used.length?slotScreen:()=>createScreen('1'),{'data-preload':'decks',cls:used.length?'':'main'}),btn(L('storesTitle'),practiceBench,{'data-open-exercise':''}),combatReview.button(),btn(opt.lang==='en'?'Free patrol · vehicles and ships':'Patrouille libre · véhicules et vaisseaux',flight.practice,{'data-open-pool':''}),btn(opt.lang==='en'?'Free flight · planets and stars':'Vol libre · planètes et étoiles',horizon.practice,{'data-open-horizon':''}),btn(opt.lang==='en'?'Replay transmission':'Revoir la transmission',()=>transmission(false),{'data-hail':''}),btn(L('options'),()=>optionsScreen(title)),btn(L('credits'),creditsScreen),btn(L('launcherReturn'),returnToLauncher,{'data-game-launcher-return':''}))));
}
function returnToLauncher(){if(G.mode==='field'&&G.op?.status==='active')G.career.recordCheckpoint(G.op.checkpoint());persist();location.assign('/?lang='+opt.lang);}
function backdrop(){G.view=createPostingSpace(T,scene,camera,QUALITY[opt.quality]);}
function transmission(invitation){
 const watch=createFirstWatch();watch.begin('hail');G.mode='watch';G.panel='watch';
 watchMode.start(watch,{invitation});
}
function slotScreen(){
 const list=listCareers(store).map(s=>h('div',{cls:'row',style:'flex-wrap:nowrap'},btn([h('span',{},`${L('slot')} ${s.slot} — ${s.empty?s.damaged?L('damaged'):L('empty'):s.name}`),h('small',{},s.empty?'':`${L('day')} ${s.day} · ${opt.lang==='en'?s.rankEn:s.rankFr} · ${s.ended?L('sv_over'):`${s.completed}/12 ${L('chapterOf')}`}${s.permadeath&&!s.ended?` · ${L('sv_perma').toLowerCase()}`:''}`)],()=>s.empty?createScreen(s.slot):openCareer(s.slot),{cls:'item'+(s.empty?'':' main'),disabled:s.damaged}),s.empty&&!s.damaged?null:(()=>{let sure=false;const b=btn(L('erase'),()=>{if(!sure){sure=true;b.textContent=L('eraseSure');return;}store.removeItem(CAREER_KEY+s.slot);slotScreen();},{cls:'bad'});return b;})()));
 sheet(L('resume'),h('div',{cls:'list'},list),[],620,title);
}
function createScreen(slot){
 const p={name:'Petrel',callsign:'Petrel-1',body:'m',tone:1,hair:1,difficulty:1,specialty:'rifleman',permadeath:false},once=h('p',{style:'min-height:3em;margin:.2em 0 0'},''),why=h('p',{style:'min-height:3em;margin:.2em 0 0'},tr({fr:SPECIALTIES.rifleman.dFr,en:SPECIALTIES.rifleman.dEn}));
 const sw=(cols,key)=>h('div',{cls:'row'},cols.map((c,i)=>{const b=btn('',()=>{p[key]=i;for(const q of b.parentNode.children)q.classList.toggle('sel',q===b);},{cls:'sw'+(p[key]===i?' sel':''),style:`background:${c}`,'aria-label':`${key} ${i+1}`});return b;}));
 sheet(L('newMarine'),[h('label',{cls:'field'},h('span',{},L('lastName')),h('input',{type:'text',value:p.name,maxLength:24,on:{input:e=>p.name=e.target.value.trim()||'Petrel'}})),
  h('label',{cls:'field'},h('span',{},L('callsign')),h('input',{type:'text',value:p.callsign,maxLength:16,on:{input:e=>p.callsign=e.target.value.trim()||'Petrel-1'}})),
  h('label',{cls:'field'},h('span',{},L('body')),h('select',{on:{change:e=>p.body=e.target.value}},[['m','bodyM'],['f','bodyF']].map(([v,k])=>h('option',{value:v},L(k))))),
  h('div',{cls:'field'},h('span',{},L('skin')),sw(['#e8c4a4','#c99773','#9a6b4a','#6a4530','#4a3024'],'tone')),h('div',{cls:'field'},h('span',{},L('hairTone')),sw(['#15110f','#3a2718','#6b4a2a','#a9834e','#7a7570','#7c3a1e'],'hair')),
  h('label',{cls:'field'},h('span',{},L('specialty')),h('select',{on:{change:e=>{p.specialty=Object.keys(SPECIALTIES)[e.target.selectedIndex];const q=SPECIALTIES[p.specialty];why.textContent=opt.lang==='en'?q.dEn:q.dFr;}}},Object.values(SPECIALTIES).map(q=>h('option',{},tr(q))))),why,
  h('label',{cls:'field'},h('span',{},L('difficulty')),h('select',{on:{change:e=>p.difficulty=+e.target.value}},[.7,1,1.4].map((v,i)=>h('option',{value:v,selected:v===1},L('diff'+i))))),h('label',{cls:'field'},h('span',{},L('sv_perma')),h('select',{on:{change:e=>{p.permadeath=e.target.selectedIndex===1;once.textContent=p.permadeath?L('sv_permaD'):'';}}},['sv_permaOff','sv_permaOn'].map(k=>h('option',{},L(k))))),once],
  [btn(L('enlist'),()=>{G.career=createCareer({...p,seed:(Date.now()%90000)+1000});G.slot=slot;G.career.watch.begin();persist();prologue();},{cls:'main'})],560,title);
}
async function openCareer(slot){G.career=loadCareer(store,slot);G.slot=slot;if(G.career.watch.active){await prologue();return;}if(G.career.duty.navigation.active){await horizon.restore();return;}if(G.career.duty.active){await cut(()=>flight.enter(G.career.duty.resume()));return;}if(G.career.care.ended){endedScreen();return;}if(G.career.decks.airlock.s.phase==='exterior'){await cut(()=>startEva(true));return;}if(G.career.sol)await earthMaps();if(G.career.pods.active){await cut(()=>enterHub('B'));return;}const passage=G.career.decks.passage;await cut(()=>passage?enterHub(passage.deck,passage):enterHub(sealed(G.career)?'D':G.career.state.completed?'A':'B'));}
async function cards(list,{seconds=4.6}={}){const c=$('card');release();hud.classList.remove('on');let skip=false;c.classList.add('on');for(const text of list){if(skip)break;await new Promise(res=>{const end=()=>{clearTimeout(id);res();},id=setTimeout(end,seconds*1000);c.replaceChildren(h('p',{on:{click:end}},text),btn(L('skip'),()=>{skip=true;end();}));});}c.classList.remove('on');c.replaceChildren();}
async function prologue(){watchMode.dispatch.prepare();await cut(()=>enterHub('B'));}
function creditsScreen(){sheet(L('credits'),[h('p',{},'USCM : The Perpetual Conquest'),h('p',{},opt.lang==='en'?'A fan-made, non-commercial homage. Alien, Aliens and Predator belong to their rights holders. The March of Ophir, VESTA-6 and its crew are original creations.':'Hommage de fans, non commercial. Alien, Aliens et Predator appartiennent à leurs ayants droit. La Marche d\'Ophir, le VESTA-6 et son équipage sont des créations originales.'),h('p',{},opt.lang==='en'?'Powered by Three.js (MIT licence). Original French voices created with Sound. Other sounds are synthesised while you play.':'Moteur 3D Three.js (licence MIT). Voix françaises originales créées avec Sound. Les autres sons sont synthétisés pendant la partie.'),h('p',{},L('eg_credit'))],[],560,title);}
// A career that ended with its marine: one page, and nothing to replay.
function endedScreen(){const c=G.career,s=S(),e=c.care.ended;clearView();G.mode='title';backdrop();sheet(L('sv_over'),[h('h2',{},`${tr({fr:s.rankFr,en:s.rankEn})} ${c.profile.name}`),h('p',{},`${c.profile.callsign} — ${tr(SPECIALTIES[s.specialty])}`),h('p',{},`${L('day')} ${e.day}. ${L('sv_overAt')} ${tr(e)}. ${L(e.reason==='latched'?'latched':'killed')}`),h('dl',{style:'max-width:320px'},[[L('main'),`${s.completed}/12`],[L('missions'),s.stats.missions],[L('kills'),s.stats.kills],[L('savedC'),s.stats.civiliansSaved],[L('medals'),s.medals.length]].map(([a,b])=>[h('dt',{},a),h('dd',{},String(b))])),s.fallen.length?h('p',{},`${L('memorial')} : ${s.fallen.map(q=>q.name).join(', ')}`):null],[btn(L('sv_overOut'),title,{cls:'main'})],560,title);}
function optionsScreen(back){
 const range=(k,label,min,max,step)=>h('label',{cls:'field'},h('span',{},L(label)),h('input',{type:'range',min,max,step,value:opt[k],on:{input:e=>{opt[k]=+e.target.value;applyOptions();}}}));
 const sel=(k,label,vals,after)=>h('label',{cls:'field'},h('span',{},L(label)),h('select',{on:{change:e=>{opt[k]=vals[e.target.selectedIndex][0];applyOptions();after?.();}}},vals.map(([v,n])=>h('option',{selected:opt[k]===v},n))));
 const yes=[[true,L('on')],[false,L('off')]];
 sheet(L('options'),h('div',{cls:'cols'},h('div',{},sel('lang','optLang',[['fr','Français'],['en','English']],()=>optionsScreen(back)),sel('layout','optLayout',[['azerty','AZERTY'],['qwerty','QWERTY']],()=>optionsScreen(back)),range('sens','optSens',.3,2.5,.1),range('volume','optVolume',0,1,.05),range('voice','optVoice',0,1,.05),range('fx','optFx',0,1,.05),range('amb','optAmb',0,1,.05),range('music','optMusic',0,1,.05),sel('quality','optQuality',[[0,L('low')],[1,L('mid')],[2,L('high')]],()=>optionsScreen(back)),sel('adaptive','optAdaptive',[[0,L('off')],[30,'30 FPS'],[60,'60 FPS']]),
  sel('atmosphere','optAtmosphere',yes),combatReview.setting(),
  opt.quality?h('details',{cls:'graphic-options'},h('summary',{},L('optRendering')),sel('materials','optMaterials',yes),opt.quality===2?sel('extendedLights','optExtendedLights',yes):null,sel('contactAO','optContact',yes),sel('volumes','optVolumes',yes),sel('temporal','optTemporal',yes),sel('reflection','optReflection',yes),sel('bloom','optBloom',yes),sel('antialias','optAA',[['auto',L('optAAauto')],['edge',L('optAAedge')],['coverage',L('optAAcoverage')],['native','MSAA'],['off',L('off')]]),!imageCapabilities(renderer,opt.quality).hdr?h('p',{},L('optNoFloat')):null):null,range('fov','optFov',60,95,1),range('text','optText',.85,1.4,.05),sel('invert','optInvert',yes),sel('shake','optShake',yes),sel('subs','optSubs',yes),sel('screenM314','optM314',yes),sel('third','optThird',yes),sel('calm','optCalm',yes),sel('gore','optGore',yes),sel('body','sv_optBody',[[0,L('sv_full')],[1,L('sv_soft')],[2,L('off')]]),sel('aim','optAim',[[0,L('aimA')],[1,L('aimB')],[2,L('aimC')],[3,L('aimD')]]),
  G.career&&!G.recording?h('label',{cls:'field'},h('span',{},L('optAvp')),h('select',{on:{change:e=>{if(e.target.selectedIndex===1)G.career.avp.enableAvpOptIn({explicitConsent:true});else G.career.avp.disableAvp?.();persist();}}},[L('off'),L('on')].map((n,i)=>h('option',{selected:Boolean(G.career.avp.state.enabled)===Boolean(i)},n)))):null),
  h('div',{},h('h3',{style:'margin-top:0'},L('controls')),h('dl',{},BINDINGS.map(([k,codes])=>[h('dt',{},L(k)),h('dd',{},codes.map(c=>/^Key|^Shift|^Space/.test(c)?btn(keyName(c),()=>{G.rebind={code:c,back:()=>optionsScreen(back)};sheet(L(k),h('p',{},L('pressKey')),[],420,null);},{cls:'key'}):keyName(c)))])),h('p',{},L('rebind')),h('h3',{},'P-5000'),
    h('p',{},pair(['Clics gauche et droit pour frapper, ensemble pour un coup double.','Left and right click strike. Press both for a double strike.'])),
    h('dl',{},LOADER_KEYS.map(([action,key,fr,en])=>[h('dt',{},pair([fr,en])),
     h('dd',{},btn(keyName(loaderCodes(opt).get(action)),()=>{
      G.rebind={action,back:()=>optionsScreen(back)};
      sheet('P-5000 · '+pair([fr,en]),h('p',{},L('pressKey')+' '+pair(['Les commandes de marche, d’accès et de navigation sont réservées.','Movement, access and navigation keys are reserved.'])),[],420,null);
     },{cls:'key','data-bind-loader':action}))])),
    btn(L('resetKeys'),()=>{opt.binds={};opt.loaderKeys={};applyOptions();optionsScreen(back);}))),[],860,back);
}

// --- Controls -----------------------------------------------------------------------------------------------------------
const BINDINGS=[['kMove',['KeyW','KeyA','KeyS','KeyD']],['kSprint',['ShiftLeft']],['kCrouch',['KeyC']],['kJump',['Space']],['kFire',['Mouse0']],['kAim',['Mouse2']],['kOptic',['Mouse1']],['kReload',['KeyR']],['kDropMag',['KeyN']],['kDropWeapon',['Backspace']],['kInspect',['KeyI']],['kAmmoCheck',['KeyU']],['kHolster',['KeyL']],['kSecondary',['KeyG']],['kTorch',['KeyF']],['kTracker',['KeyM']],['kUse',['KeyE']],['kGrasp',['KeyZ']],['kHeal',['KeyH']],['kDrag',['KeyQ']],['kTurret',['KeyT']],['kSmartgun',['KeyJ']],['kBrace',['AltLeft']],['gearTitle',['Tab']],['kSentryOrient',['KeyO']],['kSentryRecover',['KeyK']],['kSentryPower',['KeyY']],['kFlare',['KeyV']],['kWeapon',['Digit1','Digit6']],['kOrder',['KeyX']],['kView',['KeyB']],['photo',['KeyP']],['kPause',['Escape']]];
const AZ={KeyW:'Z',KeyA:'Q',KeyQ:'A',KeyZ:'W'},NAMED={Backspace:['Retour arrière','Backspace'],Tab:['Tab','Tab'],AltLeft:['Alt','Alt'],ShiftLeft:['Maj','Shift'],Space:['Espace','Space'],Escape:['Échap','Esc'],Mouse0:['Clic gauche','Left click'],Mouse1:['Clic molette','Middle click'],Mouse2:['Clic droit','Right click']};
const actual=c=>opt.binds[c]??c,meaning=c=>{const hit=Object.entries(opt.binds).find(([,v])=>v===c);return hit?hit[0]:opt.binds[c]?null:c;};
function keyName(c){c=actual(c);if(NAMED[c])return pair(NAMED[c]);if(opt.layout==='azerty'&&AZ[c])return AZ[c];return c.replace(/^Key|^Digit/,'');}
const keys=new Set(),pressed=new Set(),look={yaw:0,pitch:0},pad={x:0,y:0,lx:0,ly:0},touch={mx:0,my:0,held:new Set()};
let releaseChord=false;
const clearKeys=()=>{releaseChord=false;keys.clear();pressed.clear();touch.held.clear();touch.mx=touch.my=0;};
addEventListener('keydown',e=>{
 if(combatReview.key(e)||watchMode.key(e))return;
 if(G.rebind?.action){
  e.preventDefault();const {action,back}=G.rebind;
  if(e.code!=='Escape'&&!rebindLoader(opt,action,meaning(e.code))){audio.play('refuse');return;}
  G.rebind=null;applyOptions();back();return;
 }
 if(G.rebind){e.preventDefault();const {code,back}=G.rebind;G.rebind=null;if(e.code!=='Escape'&&!/^Digit|^Arrow|^Meta|^Tab/.test(e.code)){const was=meaning(e.code);if(was&&was!==code)opt.binds[was]=actual(code);if(e.code===code)delete opt.binds[code];else opt.binds[code]=e.code;applyOptions();}back();return;}
 if(e.target.matches?.('input,select')&&e.code!=='Escape')return;
 if(medic.key(e)||tactile.key(e)||squadPanel.key(e))return;
 if(e.code==='Escape'&&!e.repeat){if(!G.panel&&['hub','field','colony','approach','orbit','eva','entry','patrol','space'].includes(G.mode))pauseScreen();else if(['panel','dock'].includes(G.panel))ui.querySelector('header button')?.click();return;}
 if(G.panel)return;
 if(e.ctrlKey&&meaning(e.code)==='KeyG'&&['field','patrol','space'].includes(G.mode)){
  e.preventDefault();if(!e.repeat)pressed.add('Backspace');return;
 }
 if(['Space','Tab','ArrowUp','ArrowDown','AltLeft','Backspace'].includes(e.code)||['patrol','space'].includes(G.mode)&&['Enter','NumpadEnter'].includes(e.code))e.preventDefault();const c=meaning(e.code);if(!c)return;if(!e.repeat)pressed.add(c);keys.add(c);});
addEventListener('keyup',e=>{const c=meaning(e.code);if(c)keys.delete(c);});addEventListener('blur',clearKeys);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const turnLook=(dx,dy,k=.0022)=>{
 const at=G.mode==='field'?G.view:G.mode==='patrol'&&G.patrol?.deck.exposed()?G.view?.foot:null;
 k/=at?.opticView?.power??1;
 look.yaw-=dx*k*opt.sens;look.pitch=Math.max(-1.4,Math.min(1.4,look.pitch-dy*k*opt.sens*(opt.invert?-1:1)));};
canvas.addEventListener('mousedown',e=>{audio.unlock();if(G.panel||medic.live||tactile.live)return;if(!document.pointerLockElement&&!touchDevice){capture();if(canvas.requestPointerLock&&!query.has('qa'))return;}pressed.add('Mouse'+e.button);keys.add('Mouse'+e.button);});
addEventListener('mouseup',e=>keys.delete('Mouse'+e.button));
addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!medic.live&&!tactile.live)turnLook(e.movementX,e.movementY);});
document.addEventListener('pointerlockchange',()=>{
 // Pointer acquisition can resolve after a panel has requested release.
 if(document.pointerLockElement===canvas&&G.panel){release();return;}
 if(!document.pointerLockElement&&!medic.live&&!tactile.live&&!G.panel&&!G.fadeBusy&&['hub','field','colony','orbit','eva'].includes(G.mode)&&!touchDevice)pauseScreen();});
{ // Touch: left half walks, right half looks, thumbs keep their own buttons.
 const st=$('stick'),fingers=new Map();
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||G.panel)return;audio.unlock();const left=e.clientX<innerWidth*.42;fingers.set(e.pointerId,{left,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});if(left){st.style.display='block';st.style.left=e.clientX-58+'px';st.style.top=e.clientY-58+'px';}});
 canvas.addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(!f)return;if(f.left){const dx=(e.clientX-f.ox)/50,dy=(e.clientY-f.oy)/50,n=Math.max(1,Math.hypot(dx,dy));touch.mx=dx/n;touch.my=-dy/n;st.firstChild.style.transform=`translate(${touch.mx*36}px,${-touch.my*36}px)`;}else{turnLook(e.clientX-f.x,e.clientY-f.y,.0052);f.x=e.clientX;f.y=e.clientY;}});
 const end=e=>{const f=fingers.get(e.pointerId);if(f?.left){touch.mx=touch.my=0;st.style.display='none';}fingers.delete(e.pointerId);};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 G.handset=handset({root:$('touch'),h,opt,L,touch,pressed,audio});
 G.relabelTouch=G.handset.relabel;
}
const sticky={crouch:false,sprint:false,aim:false};let padPrev=[];
const medic=createMedPodMode({G,canvas,hud,look,opt,release,clearKeys,audio,persist,hide,say,L});
const tactile=createAccessMode({G,canvas,opt,h,release,clearKeys,audio,persist,keyName,touchDevice,L,say});
const flight=createPatrolMode({T,G,scene,camera,renderer,qualities:QUALITY,opt,h,btn,show,sheet,ui,hide,cut:(fn,veil)=>cut(fn,veil,fn===title?'title':G.slot?'decks':'patrol'),title,enterHub,openStudio,optionsScreen,audio,persist,clearView,keyName,touchDevice,look,keys,pressed,touch,enterOrbit:()=>horizon.begin()});
const horizon=createSpaceMode({T,G,startField,scene,camera,renderer,opt,h,btn,show,sheet,ui,hide,cut,title,audio,store,flight,earthMaps:()=>earthMaps(),persist,clearView,keyName,touchDevice,look,pressed,touch,clearKeys,optionsScreen});
const combatReview=createCombatReview({T,G,opt,h,btn,draw,release,clearKeys,applyOptions,
 viewFor:(world,eyes,op,tape)=>createGameView(T,world,eyes,op.site,{lang:()=>opt.lang,renderer,
  sky:missionSky(op.mission),hazard:op.mission.hazard,quality:QUALITY[opt.quality],
  profile:tape.profile,wardrobe:tape.wardrobe,op})});
const watchMode=createFirstWatchMode({opt,h,audio,ui,hud,touch:$('touch'),release,clearKeys,persist,finish(phase){
 const pad=navigator.getGamepads?.().find?.(g=>g?.connected&&g.mapping==='standard');
 padPrev=pad?.buttons.map(b=>b.pressed)??[];
 if(phase.kind==='hail'){
  opt.hailSeen=true;try{store.setItem(OPT_KEY,JSON.stringify(opt));}catch{/* playback stays available */}
  title();
  return;
 }
 G.mode='hub';G.panel=null;
 const p=G.walker.player;
 Object.assign(p,WAKE_POINT,{vx:0,vz:0,moving:0});
 look.yaw=p.yaw;look.pitch=p.pitch;
 if(!G.transit)persist();
 if(phase.kind==='wake')say(null,L('firstOrder'),5.6);
 else if(!G.transit)say(null,L('day')+' '+Math.floor(S().day)+'. '+phase.note,4.5);
 else if(G.say)G.say.until=G.time+7;
 hide();
}});
const cargo=createCargoMode({T,G,FIG,scene,L,persist,audio,say});
const sightOverlay=createSightOverlay({hud,opt,L,keyName,touchDevice});
const equipment=createFieldEquipment({sightOverlay,G,h,btn,sheet,hide,keyName,L,put:(...args)=>put(...args),project:point=>v3.set(point.x,point.y,point.z).project(camera),checkpoint:op=>{G.career.recordCheckpoint(op.checkpoint());persist();}});
function readInput(dt){
 const down=c=>keys.has(c)||touch.held.has(c),hit=c=>pressed.has(c),i={forward:0,side:0};
 i.forward=(down('KeyW')||down('ArrowUp')?1:0)-(down('KeyS')||down('ArrowDown')?1:0)+touch.my;i.side=(down('KeyD')||down('ArrowRight')?1:0)-(down('KeyA')||down('ArrowLeft')?1:0)+touch.mx;
 const gp=navigator.getGamepads?.().find?.(g=>g?.connected&&g.mapping==='standard');let P=()=>false,H=()=>false;
 if(gp){const z=v=>Math.abs(v)<.16?0:v;i.side+=z(gp.axes[0]);i.forward-=z(gp.axes[1]);const rx=z(gp.axes[2]),ry=z(gp.axes[3]);if(!medic.live&&!tactile.live)turnLook(rx*Math.abs(rx)*dt*1300,ry*Math.abs(ry)*dt*900);const now=gp.buttons.map(b=>b.pressed);P=n=>now[n];const prev=padPrev;H=n=>now[n]&&!prev[n];padPrev=now;}
 if(medic.controller(H)||tactile.controller(H)){pressed.clear();return {forward:0,side:0};}
 if(hit('KeyCt'))sticky.crouch=!sticky.crouch;if(hit('ShiftT'))sticky.sprint=!sticky.sprint;if(hit('Mouse2t'))sticky.aim=!sticky.aim;if(H(11)&&!P(10)&&!['patrol','space'].includes(G.mode))sticky.crouch=!sticky.crouch;
 i.forward=Math.max(-1,Math.min(1,i.forward));i.side=Math.max(-1,Math.min(1,i.side));i.yaw=look.yaw;i.pitch=look.pitch;
 i.sprint=down('ShiftLeft')||sticky.sprint||P(10);i.crouch=down('KeyC')||down('ControlLeft')||sticky.crouch;i.jump=down('Space')||P(0);i.fire=down('Mouse0')||hit('Mouse0')||P(7);i.aim=down('Mouse2')||sticky.aim||P(6);
 i.use=down('KeyE')||P(2);i.usePressed=hit('KeyE')||H(2);i.reload=hit('KeyR')||H(3);i.grenade=hit('KeyG')||H(5);i.torch=hit('KeyF')||H(13);i.tracker=hit('KeyM');i.heal=hit('KeyH')||H(1);i.care=down('KeyH')||P(1);i.drag=hit('KeyQ')||H(8);i.turret=hit('KeyT')||H(14);i.flare=hit('KeyV')||H(15);i.order=hit('KeyX')||H(12);i.seat=G.op?.player.vehicle&&G.mode==='field'&&(hit('KeyB')||i.cycle||hit('cycle')||H(4));if(hit('KeyB')&&!i.seat&&!['patrol','space'].includes(G.mode)){opt.third=!opt.third;applyOptions();}if(hit('KeyP')&&!['patrol','space'].includes(G.mode))queueMicrotask(photoMode);i.cycle=hit('cycle')||H(4);
 i.grasp=down('KeyZ')||P(10)&&P(2);if(i.grasp&&!['patrol','space'].includes(G.mode))i.sprint=i.use=i.usePressed=false;
 i.smartgunMode=H(3)&&P(10)&&G.mode==='field'&&armProfile(G.op?.arsenal.active)?.smart;if(i.smartgunMode){i.reload=false;i.sprint=false;}
 if(G.mode==='field'&&!G.op.player.vehicle&&!G.op.player.loader||G.mode==='patrol'&&G.patrol?.deck.exposed()||G.mode==='space'&&G.space?.site?.state.role==='marine'){
  const op=fieldOperator(),foot=G.mode!=='field';
  if(hit('hands')&&op)queueMicrotask(()=>handlingPanel(op));
  if(queuedInstrument){
   if(queuedInstrument.op===op)i.instrument=queuedInstrument.id;
   queuedInstrument=null;
  }
  if(op&&(hit(foot?'KeyY':'Tab')||P(6)&&H(12))){
   i.order=false;queueMicrotask(reconScreen);
   if(foot){pressed.clear();return {forward:0,side:0};}
  }
  releaseChord=P(5)&&(P(10)||releaseChord);
  i.dropWeapon=hit('Backspace')||H(5)&&P(10);
  if(i.dropWeapon||releaseChord)i.sprint=i.grenade=false;
  i.secondary=!i.dropWeapon&&(down('KeyG')||P(5)&&!releaseChord);
  const arms=G.mode==='field'?G.op:G.mode==='space'?G.space?.site?.field:G.patrol?.field;
  if(P(6)&&H(15)){i.tracker=true;i.flare=false;}
  i.toggleOptic=!!arms?.optic?.switchable&&(hit('KeyDigi')||hit('Mouse1')||P(6)&&H(13));
  if(i.toggleOptic)i.torch=false;
  i.smartgunBrace=hit('AltLeft')||P(10)&&H(11);
  if(i.smartgunBrace)i.sprint=false;
  if(G.mode==='patrol'||G.mode==='space'){
   i.smartgunMode=hit('KeyJ')||P(10)&&H(3)&&!!arms?.smartMount;
   if(i.smartgunMode)i.sprint=i.reload=false;
  }
  i.dropMag=hit('KeyN')||P(10)&&H(3)&&!i.smartgunMode;if(i.dropMag)i.reload=true;
  i.inspect=hit('KeyI')||P(6)&&H(4);i.checkAmmo=hit('KeyU')||P(6)&&H(3);
  i.holster=hit('KeyL')||P(10)&&H(4);
  if(i.inspect||i.checkAmmo||i.holster){i.cycle=i.reload=i.sprint=false;}
 }
 for(let n=1;n<=6;n++)if(hit('Digit'+n))i.weapon=n-1;if(hit('pause')||H(9))queueMicrotask(pauseScreen);if(G.mode==='space')horizon.mapInput(i,{hit,down,H,P});else if(G.mode==='patrol')flight.mapInput(i,{hit,down,H,P});else if(G.op?.player.loader&&G.mode==='field')loaderInput(i,opt,{hit,down,H,P});else equipment.input(i,hit);pressed.clear();
 // The kernels measure x to the east while the screen looks north from behind: right on screen is west.
 i.side=-i.side;return i;
}
// Photo: time stops, the interface leaves, the camera stays free until a key.
// Menus with a gamepad: cross or left stick moves, A confirms, B goes back, left and right change a setting, the right stick scrolls.
const padStep=createRepeat();
function menuPad(dt){
 const gp=navigator.getGamepads?.().find?.(g=>g?.connected&&g.mapping==='standard');if(!gp)return;const now=gp.buttons.map(b=>b.pressed),was=padPrev,hitP=n=>now[n]&&!was[n];padPrev=now;
 const ax=v=>Math.abs(v)>.55?Math.sign(v):0,dx=now[14]?-1:now[15]?1:ax(gp.axes[0]),dy=now[12]?-1:now[13]?1:dx?0:ax(gp.axes[1]),el=document.activeElement,scroll=gp.axes[3]??0;
 if(Math.abs(scroll)>.2)ui.querySelector('.body')?.scrollBy(0,scroll*dt*900);
 if(padStep(dy?0:dx,dy,dt)){
  if(!dy&&el?.matches?.('input[type=range]')){dx>0?el.stepUp():el.stepDown();el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return;}
  if(!dy&&el?.matches?.('select')){const n=Math.max(0,Math.min(el.options.length-1,el.selectedIndex+dx));if(n!==el.selectedIndex){el.selectedIndex=n;el.dispatchEvent(new Event('change',{bubbles:true}));}return;}
  const list=[...ui.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)')].filter(e=>e.offsetParent!==null),n=nextControl(list.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}),list.indexOf(el),dy?0:dx,dy);
  if(list[n]){list[n].focus({focusVisible:true});list[n].scrollIntoView({block:'nearest'});audio.play('tick');}return;}
 if(hitP(0)){audio.unlock();if(el&&ui.contains(el)&&el.matches('button,input[type=checkbox]'))el.click();}
 else if((hitP(1)||hitP(9))&&G.panel==='panel')ui.querySelector('header button')?.click();
}
function photoMode(){if(G.panel||!['hub','field','colony','earth'].includes(G.mode))return;G.panel='photo';hud.classList.remove('on');$('touch').classList.remove('on');const end=()=>{removeEventListener('keydown',end,true);canvas.removeEventListener('pointerdown',end);queueMicrotask(hide);};setTimeout(()=>{addEventListener('keydown',end,true);canvas.addEventListener('pointerdown',end);},250);}
function pauseScreen(){
 if(G.panel)return;if(G.mode==='space'){horizon.menu();return;}if(G.mode==='patrol'){persist();flight.menu();return;}backTo=()=>pauseScreen.call(null);const f=G.mode==='field'||G.mode==='approach';
 show('panel',h('section',{cls:'sheet',style:'--w:420px',role:'dialog'},h('header',{},h('h2',{},L('pause')),btn(L('close'),hide)),h('div',{cls:'body list'},btn(L('continue'),hide,{cls:'main'}),btn(L('options'),()=>optionsScreen(()=>{G.panel=null;pauseScreen();})),
  G.mode==='hub'&&G.deck==='C'&&!G.transit?btn(opt.lang==='en'?'P-5000 workshop':'Atelier P-5000',flight.workshop,{'data-aboard-loader':''}):null,
  G.mode==='hub'&&G.deck==='C'&&!G.transit?btn(opt.lang==='en'?'Combat drill':'Exercice de combat',()=>startTraining('training-drill')):null,
  G.mode==='hub'&&G.deck==='C'&&!G.transit?btn(opt.lang==='en'?'Flight deck · free patrol':'Parc de bord · patrouille libre',()=>flight.pool(),{'data-aboard-pool':''}):null,
  G.mode==='hub'&&['C','D'].includes(G.deck)&&!G.transit?btn(L('storesStation'),()=>openBench()):null,
  ['field','hub'].includes(G.mode)?combatReview.button():null,
  G.mode==='field'&&G.op.armed?btn(L('storesHands'),()=>handlingPanel()):null,
  G.mode==='field'&&G.op.dispatch?.phase==='complex_exploration'?btn(L('ds_withdraw'),radioPanel.withdraw,{'data-dispatch-emergency':''}):null,
  hasInstruments()?btn(L('gearTitle'),reconScreen,{'data-gear':''}):null,
  G.exercise?btn(L('storesBack'),leaveRange,{cls:'main'}):null,
  G.recording?btn(opt.lang==='en'?'Return to terminal':'Retour au terminal',horizon.records.returnToShip,{cls:'main','data-record-leave':''}):null,
  G.mode==='eva'?btn(L('v_reel'),()=>{hide();G.eva.reel();},{cls:'bad'}):null,G.mode==='orbit'?btn(L('recall'),()=>{hide();G.orbit.recall();},{cls:'bad'}):null,f&&!G.exercise&&!G.recording?btn(L('quitMission'),()=>{G.career.abandon(G.mode==='field'?G.op?.checkpoint():undefined);persist();cut(()=>enterHub('C'));},{cls:'bad'}):null,btn(L('backTitle'),()=>{if(G.mode==='field'&&G.op.status==='active')G.career.recordCheckpoint(G.op.checkpoint());persist();cut(title);}),btn(L('launcherReturn'),returnToLauncher,{'data-game-launcher-return':''}))));
}

// --- Aboard VESTA-6 -------------------------------------------------------------------------------------------------------
function enterHub(deck,passage=null){
 if(deck!=='P')G.docked=null;
 if(G.career.epilogue()&&G.career.cityView()){enterEpilogue();return;}
 clearView();G.mode='hub';G.deck=deck;const s=S(),site=deck==='P'?createPortSite(G.career.sol?SOL:s.location,{embargo:G.career.market().embargo}):createHubSite(deck),absent=G.transit?Object.keys(CREW):Object.keys(CREW).filter(id=>s.injured[id]&&id!=='marceau');if(s.completed<2)absent.push('morales');cargo.prepare(site);
 const extra=deck==='B'?bedsOf(G.career).map(b=>({id:b.id,x:b.x,z:b.z,yaw:b.yaw,bed:.72})):deck==='P'?site.people:[];
 if(deck==='P')(G.desk=createDesk()).show('contract');
 known.clear();const things=(G.transit?watchFixture(deck,G.transit.watch):fixtures(deck,G.career,deck==='P'?G.desk:G.desk=createDesk(),G.docked)).map((q,i)=>({...q,index:'f'+i,free:true,role:FLEET[q.act[1]]?.role}));things.push(...cargo.fixtures(site));G.token=G.offer=null;
 const systems=deck==='P'?null:G.transit?(G.transit.decks??=createShipboard()):G.career.decks;
 G.walker=createWalker(site,{absent,people:extra,fixtures:things,access:systems?.mount(site,things),lift:systems?.lift,systems,watch:!!G.transit,pods:deck==='B'&&!G.transit?G.career.pods:null});
 systems?.board(G.walker.player,passage);
 G.view=createGameView(T,scene,camera,site,{lang:()=>opt.lang,renderer,aboard:{worldId:s.location,fixtures:things,plate:plateOf,facts,devices:things.filter(q=>['breaker','wheel','keypad','lever'].includes(q.kind)).map(q=>({...q,state:()=>{const k=facts(q);return k.can?'next':k.state==='sound'||k.state==='full'?'done':'idle';}}))},quality:QUALITY[opt.quality],walker:G.walker,profile:G.career.profile,wardrobe:G.career.dress});cargo.enterHub(site,G.walker,G.view);
 look.yaw=G.walker.player.yaw;look.pitch=G.walker.player.pitch;
 const watch=G.transit?.wake??G.career.watch;
 if(deck==='B'&&watch.active){
  Object.assign(G.walker.player,WAKE_POINT);
  audio.setMuffle(false);audio.ambience('ship');G.mode='watch';G.panel='watch';
  watchMode.start(watch);
  return;
 }
 if(!passage||passage.lock||G.panel||G.fadeBusy){audio.setMuffle(false);audio.ambience('ship');hide();}
 persist();if(G.walker.pods?.active){medic.sync();return;}if(!passage)say(null,L(deck==='P'&&G.career.sol?'c_haven':'deck'+deck),3); if(deck==='C')rides.enterHub(G.view,G.career,things,plateOf,site);
}
// The words of each plate, from the facts of the thing.
const WHY={manifest:'ds_manifest',vh_down:'vh_whydown',vh_sound:'vh_soundT',busy:'w_busy',parts:'w_parts',done:'w_done',cargo:'w_cargo',calm:'w_calm',quiet:'noIncident',s_busy:'s_busy',s_sound:'s_sound',c_none:'m_none',c_funds:'m_funds',c_far:'m_far',c_clash:'m_clash',c_rock:'cb_y_rock',c_slope:'cb_y_slope',c_rank:'m_rank',s_flare:'s_flare',theirs:'postTheirs',full:'full',none:'w_none',embargo:'embargoT',rank:'whyRank',funds:'whyFunds',fuel:'noFuel'};
const warMode=createWarMode({G,L,tr,pair,say,audio,persist,facts,brief,rewardText:m=>rewardText(m),lang:()=>opt.lang});
function plateOf(fx){
 if(warMode.owns(fx))return warMode.plate(fx);
 const [what,id]=fx.act,s=S(),en=opt.lang==='en';
 if(what==='apcCargo')return cargo.plate();
 if(what==='circuit')return boardLabelPlate(facts(fx),en);
 if(what.startsWith('ride'))return rides.plate(fx,facts);
 if(what==='heading')return {tone:'ask',top:.12,lines:[[`${L('crewOf')}   ${s.squad.length} / 3`,.62,'b']]};
 if(what==='body'){const m=G.career.medical.state,bad=Object.values(m.zones).some(z=>z.bleeding||z.integrity<55);return {tone:bad?'no':'go',top:.03,lines:[[L('medpod-marceau'),.075,'b'],...Object.entries(m.zones).map(([z,v])=>[`${L(z)}  ${Math.round(v.integrity)} %${v.bleeding?' ●':''}`,.058]),[`${L('decon')} : ${['clean','cleared'].includes(m.quarantineStatus)?L('clean'):'…'}`,.06,'dim']]};}
 if(what==='drawer'){const v=G.desk.view(G.career);return {tone:'ask',top:.1,lines:[[`${L(v.kind)}   ${v.page+1} / ${v.pages}`,.66,'b']]};}
 if(what==='worldHue')return WORLDS[s.location].color;if(what==='worldId')return G.career.sol?SOL:s.location;
 if(what==='berth')return {tone:'go',lines:[[L('q_berth'),.5,'b']]};
 if(what==='traffic'&&!fx.id){const l=G.docked?.contacts??[],n=k=>l.filter(c=>c.kind===k&&!c.stowed).length,un=l.filter(c=>!c.known).length;return {tone:un?'ask':'go',top:.05,lines:[[L('q_board'),.22,'b'],[`${L('c_barge')} ${n('barge')}   ${L('c_raider')} ${l.filter(c=>c.kind==='raider'&&!c.done).length}`,.17],[`${L('c_unknown')} ${un}`,.17]]};}
 if(what==='theatre'){const c=G.desk.colony(G.career),k=c.crisis?G.career.missions().find(e=>e.mission.kind==='crisis'&&e.mission.worldId===c.worldId):null;return {tone:c.crisis?'no':'go',top:.03,lines:[[`${tr(WORLDS[c.worldId])}${c.crisis?`   ${k?tr(k.mission):L('crisis')}`:''}`,.22,'b'],[`${L('security')} ${Math.round(c.security)}   ${L('morale')} ${Math.round(c.morale)}   ${L('oxygen')} ${Math.round(c.oxygenReserve)}   ${L('terraforming')} ${c.terraformingPct} %`,.15],[`${L('industryT')} ${c.industry.ore} / ${c.industry.alloy} / ${c.industry.parts}   ${L('authority')} : ${L(c.jurisdiction)}`,.15,'dim']]};}
 if(what==='citydesk'){const q=G.desk.town(G.career),v=q.view;if(!v)return {tone:'dim',top:.3,lines:[[L('m_none'),.24]]};const n=k=>(k>0?'+':'')+Math.round(k*10)/10,f=v.budget.flows??v.budget,c=Math.round(q.piece.costCredits*COLONY_KITS[q.kit].costMult);return {tone:v.crisis?'no':'go',top:.03,lines:[[`${structureName(q.piece,opt.lang)}   ${c} ${L('credits_')}   ${q.piece.cellsW} × ${q.piece.cellsD}`,.19,'b'],[`${L('settlers')} ${v.settlers} / ${v.budget.housing}   ${L('morale')} ${Math.round(v.morale)}   ${L('credits_')} ${s.wallet.credits} (${n(v.income)})`,.14],[`${L('energy')} ${n(f.energy??0)}   ${L('oxygen')} ${n(f.oxygen??0)}   ${L('water')} ${n(f.water??0)}   ${L('food')} ${v.food}`,.14],[`${v.crisis?L('crisis')+'   ':''}${L('tier')} ${v.grid.tier}   ${L('day')} ${Math.floor(s.day)}`,.12,'dim']]};}
 if(what==='incidentHead'){const i=G.career.incidents.state.active;return i?{tone:'no',top:.06,lines:[[L('incident'),.16,'dim'],[incidentTitle(i,opt.lang),.2,'b']]}:{tone:'dim',top:.2,lines:[[L('incident'),.16,'dim'],[L('noIncident'),.2]]};}
 if(what==='postHead'){const p=G.desk.base(G.career),ours=p.owner==='uscm';return {tone:p.attack!==null?'no':ours?'go':'ask',top:.03,lines:[[tr(p),.18,'b'],[`${tr(WORLDS[p.worldId]).split(',')[0]} · ${p.attack!==null?`${L('underAttack')}, ${Math.max(0,p.attack-Math.floor(s.day))} ${L('days')}`:L(ours?'postOurs':'postTheirs')}`,.145],[ours?`${L('garrison')} ${p.garrison} / ${GARRISON_MAX}   +${p.pay} ${L('req')} ${L('perDay')}`:en?p.bEn:p.bFr,.13,'dim']]};}
 if(what==='holdHead'){const m=G.career.market();return {tone:m.embargo?'no':'ask',top:.06,lines:[[`${L('holdT')} ${s.hold} / ${HOLD_UNITS}   ${s.wallet.credits} ${L('credits_')}   ${tr(WORLDS[s.location]).split(',')[0]}`,.42,'b'],[m.embargo?L('embargoT'):`${L('owner')} ${pair(FACTIONS[m.owner])}`,.3,'dim']]};}
 if(what==='hail'){const e=s.encounter;return e?.options?{tone:'no',top:.06,lines:[[tr(e),.17,'b'],[en?e.bEn:e.bFr,.135]]}:G.reply?{tone:'go',top:.08,lines:[[G.reply.title,.17,'b'],[tr(G.reply),.135]]}:{tone:'dim',top:.3,lines:[[L('h_quiet'),.18]]};}
 if(what==='brief'){if(!s.active&&G.report){const q=G.report;return {tone:q.ok?'go':'no',top:.03,lines:[[L(q.ok?'success':'failure'),.08,'b'],[q.title,.05],...q.rows.map(([a,b])=>[`${a} : ${b}`,.048]),...q.notes.map(n=>[n,.045,'b'])]};}if(!s.active)return {tone:'dim',top:.3,lines:[[L('noMission'),.07,'b']]};const m=G.career.mission(s.active);return {tone:'ask',top:.02,lines:[[tr(m),.075,'b'],[placeName(m),.045,'dim'],[brief(m),.043],...m.objectives.slice(0,6).map((o,i)=>[`${i+1}. ${tr(o)}`,.04]),[`${L('threat')} : ${threatText(m)}`,.04,'dim']]};}
 if(what==='wallHead')return {back:'#a88f57',top:.12,lines:[[L('sv_wall'),.62,'b']]};
 if(what==='name'){const n=s.fallen.slice(-12)[id];return n?{back:'#a88f57',top:.06,lines:[[n.name,.36,'b'],[`${L('day')} ${n.day} — ${tr(n)}`,.23]]}:null;}
 const q=facts(fx),why=q.why?L(WHY[q.why]):null;
 switch(what){
  case'scan':{const m=G.career.medical.state.zones;return {tone:q.found?'ask':'go',top:.04,lines:[[L('sv_scanner'),.24,'b'],[q.state==='known'?`${L('sv_found')} ${q.found}`:L('sv_scan'),.18]]};}
  case'salve':return {tone:q.can?'ask':'dim',top:.12,lines:[[L('sv_'+id),.5,'b']]};
  case'tend':return {tone:q.can?'ask':'go',top:.06,lines:[[mateOf(id),.36,'b'],[`${L('injured')} — ${q.days} ${L('days')}`,.28,'dim']]};
  case'wash':return {tone:q.can?'no':'go',lines:[[L('quarantine-hold'),.18,'b'],[q.can?L('sv_washV'):L('decon'),.16,'dim']]};
  case'assay':return {tone:q.can?'ask':q.state==='exposed'?'no':'go',top:.06,lines:[[q.can?L('sv_assayV'):q.state==='exposed'?L('sv_wash'):L('clean'),.28,'b']]};
  case'flightDeck':return {tone:'go',lines:[[en?'Flight deck':'Parc de bord',.26,'b'],['C-03',.24]]};
  case'program':return {tone:'ask',lines:[[en?'Rehabilitation':'Rééducation',.25,'b'],[L('crewOf'),.21]]};
  case'stores':return {tone:'go',lines:[[L('storesStation'),.26,'b'],['C-02',.24]]};
  case'gun':{const n=WEAPON_NAMES[id];return q.state==='carried'?{tone:'go',lines:[[n,.36,'b'],[`${L('worn_gun')}  ${q.loaded} / ${q.reserve}`,.28]]}:q.state==='racked'?{tone:'ask',lines:[[n,.36,'b'],[`${weaponSpec(id).weightKg} kg`,.28,'dim']]}:q.state==='absent'?{tone:'dim',lines:[[n,.36,'b'],['—',.28]]}:{tone:q.can?'ask':'no',lines:[[n,.36,'b'],[q.why==='rank'?tr({fr:RANKS[q.rank][1],en:RANKS[q.rank][2]}):`${q.cost} ${L('req')}  ${weaponSpec(id).weightKg} kg`,.28]]};}
  case'ammo':return {tone:'ask',lines:[[L('resupply'),.3,'b'],[`${L('kGrenade')} ${q.grenades}  ${L('kFlare')} ${q.flares}`,.24]]};
  case'turret':return {tone:q.state==='owned'?'go':q.can?'ask':'no',lines:[[L('turretKit'),.3,'b'],[q.state==='owned'?L('owned'):`${q.cost} ${L('req')}`,.26]]};
  case'crew':{const m=G.career.mate(id);return {photo:true,back:q.state==='on'?'#d9d3b4':'#a9a797',back2:q.state==='hurt'?'#8c2f1e':q.state==='on'?'#5d6b43':'#5f625c',lines:[[m.recruit?m.name:CREW[id].name,.3,'b'],[q.state==='hurt'?`${L('injured')} — ${q.days} ${L('days')}`:`${tr(SPECIALTIES[m.cls])} · ${L('fatigue')} ${Math.round(m.fatigue)}`,.2,'dim']]};}
  case'repair':return {tone:q.state==='sound'?'go':q.can?'ask':'no',bar:q.value/100,lines:[[pair(SHIP_SYSTEMS[id]),.2,'b'],[`${q.value} %`,.2],[q.state==='sound'?'':why??`${q.cost} ${L('req')}`,.14,'dim']]};
  case'fuel':return {tone:q.state==='full'?'go':q.can?'ask':'no',bar:q.value/100,lines:[[L('fuel'),.2,'b'],[`${q.value} / 100`,.2],[q.state==='full'?'':why??`${FUEL_COST} ${L('req')} / 1`,.14,'dim']]};
  case'sleep':return {tone:q.can?'ask':'dim',lines:[[L('cryo-bay'),.17,'dim'],[q.state==='first'?L('enterCryo'):L(id===5?'sleep5':'sleep'),.22,'b']]};
  case'lie':return {tone:'ask',lines:[[L('quarantine-hold'),.18,'b'],[L('decon'),.16,'dim']]};
  case'course':return {name:tr(worldOf(id)).split(',')[0]};case'landing':return null;case'leave':return {tone:'go',lines:[[L('so_leave'),.24,'b']]};
  case'town':return {tone:q.can?'ask':'dim',top:.04,lines:[[L('m_'+id),.3,'b'],[why??(id==='family'?L(q.family):id==='piece'?structureName(q.piece,opt.lang):id==='kit'?{wy:'Weyland-Yutani',seegson:'Seegson',frontier:opt.lang==='en'?'Independent':'Indépendant'}[q.kit]:id==='tool'?L(q.crane?'m_crane':'m_dozer'):''),.21,'dim']]};
  case'watch':return {tone:q.can?'ask':'go',lines:[[L('nw_mid'),.2,'b']]};
  case'undock':return {tone:'go',lines:[[L('q_undock'),.2,'b']]};case'tank':case'patch':return {tone:q.can?'ask':'go',bar:q.value/100,lines:[[L(what==='tank'?'tankT':'hullT'),.2,'b'],[`${q.value} %`,.2]]};case'traffic':return {tone:q.can?'ask':'dim',top:.06,lines:[[L(q.can?'q_traffic':'q_known'),.24,'b']]};
  case'eva':return {tone:q.can?'go':'dim',lines:[[L('v_title'),.18,'b'],[q.can?L('v_out'):why??L('s_locked'),.14]]};
  case'sortie':return {tone:q.can?'go':'dim',lines:[[L('sortie'),.18,'b'],[q.can?L('o_go2'):why??L('s_locked'),.14]]};
  case'launch':return q.state==='none'?{tone:'dim',lines:[[L('ud4l-hangar'),.17,'b'],[L('noMission'),.14]]}:{tone:q.can?'go':'no',lines:[[tr(q.mission),.18,'b'],[q.state==='manifest'?L('ds_manifest'):q.can?L(q.state==='resume'?'resumeOp':'launch')+(q.mission.dispatch?' · '+q.mission.dispatch.lz:''):L('needTravel'),.16]]};
  case'ship':{const c=FLEET[id],v=q.ship,head=[`${tr(c)}   ${L('f_'+c.role)}`,.27,'b'];return v?{tone:q.state==='idle'?'go':'ask',lines:[head,[q.state==='transit'?`${L('f_transit')} ${tr(WORLDS[v.to]).split(',')[0]}, ${v.daysLeft} ${L('days')}`:q.state==='dock'?`${L('f_dock')}, ${v.daysLeft} ${L('days')}`:`${tr(WORLDS[v.at]).split(',')[0]}   ${L('f_hull')} ${Math.round(v.hull)} %`,.22]]}:{tone:q.state==='building'?'ask':q.can?'ask':'no',lines:[head,[q.state==='building'?`${L('f_building')}, ${q.days} ${L('days')}`:`${q.credits} ${L('credits_')}  ${q.req} ${L('req')}`,.22]]};}
  case'order':{const m=q.mission;
   if(m?.dispatch)return {tone:q.state==='active'?'go':'ask',lines:[
    [m.dispatch.code+' · '+tr(m),.23,'b'],[m.worldId+' · '+m.dispatch.lz+' · '+rewardText(m),.18,'dim'],
    [q.state==='active'?L('accepted'):L('day')+' '+m.dispatch.until+' · '+L('ds_plan'),.16,'dim']]};
   return m?{tone:'ask',lines:[[tr(m),.25,'b'],[`${placeName(m)} · ${L('level')} ${m.level}`,.17,'dim'],[q.state==='active'?L('accepted'):q.state==='done'?L('done'):`${threatText(m)} · ${rewardText(m)}`,.17,'dim']]}:null;}
  case'desk':return {tone:q.can?'ask':'dim',top:.12,lines:[[L(id==='kind'?'o_drawer':'o_page'),.46,'b']]};
  case'colony':return {tone:q.can?'ask':q.why==='funds'||q.why==='fuel'?'no':'dim',top:.06,lines:[[L('w_'+id),.26,'b'],[why??(id==='convoy'?`40 ${L('req')}`:id==='terraform'?`4 ${L('w_partsU')}`:''),.2,'dim']]};
  case'incident':return {tone:q.can?'ask':'dim',top:.2,lines:[[L(id),.28,'b']]};
  case'garrison':return {tone:q.can?'ask':'dim',top:.06,lines:[[L('reinforce'),.26,'b'],[why??`${q.cost} ${L('req')}`,.2,'dim']]};
  case'nextColony':return {tone:'ask',top:.12,lines:[[L('w_colony'),.46,'b']]};case'nextBase':return {tone:'ask',top:.12,lines:[[L('w_base'),.46,'b']]};
  case'load':{const m=G.career.market({quay:fx.quay}).goods[id];return {tone:q.have?'go':'ask',top:.04,lines:[[`${pair(GOODS[id])}  × ${q.have}`,.36,'b'],[`${L('buyT')} ${m.buy}   ${L('sellT')} ${m.sell}`,.3,'dim']]};}
  case'post':return {tone:'go',lines:[[tr(G.career.outposts().find(p=>p.id===id)),.2,'b'],[L('visitPost'),.16]]};
 }return null;
}
// The verb by the key, when the eyes hold the thing.
for(const k of ['blind','none','seen','clean','wash','said','bare'])WHY['sv_'+k]='sv_'+k;
function verbOf(fx){
 if(fx.act?.[0]==='apcCargo')return cargo.verb();
 if(warMode.owns(fx))return warMode.verb(fx);
 if(G.yard)return G.yard.verb(fx);
 if(fx.act[0]==='earthBoard')return L('eg_board');if(fx.act[0]==='ehouse')return L(G.walker.houses.word(fx));
 const q=facts(fx),[what,id]=fx.act;if(q.why)return `${what==='gun'?WEAPON_NAMES[id]+' — ':''}${L(WHY[q.why])}`;
 if(what==='circuit')return boardLabel(q,opt.lang==='en');
 if(what.startsWith('ride'))return rides.verb(fx,q);
 switch(what){
  case'flightDeck':return id==='threshold'?(opt.lang==='en'?'UD-4L · enter hangar bay':'UD-4L · rejoindre la baie de départ'):opt.lang==='en'?'Free patrol':'Patrouille libre';
  case'program':return id==='care'?pair(['Rééducation des Marines','Crew rehabilitation']):pair(['Kits et qualifications','Kits and qualifications']);
  case'stores':return L('storesStation');
  case'gun':return `${L(q.state==='carried'?(q.can?'v_hang':'v_last'):q.state==='absent'?'whyRank':q.state==='offer'?'v_draw':'v_take')} ${WEAPON_NAMES[id]}${q.state==='offer'?` (${q.cost} ${L('req')})`:''}`;
  case'ammo':return L('resupply');case'turret':return q.state==='owned'?L('owned'):`${L('v_take')} ${L('turretKit')} (${q.cost} ${L('req')})`;
  case'scan':return L('sv_scan');case'salve':return `${L('sv_salve')} ${L(q.wounds[0].zone).toLowerCase()} (${L('sv_'+id).toLowerCase()})`;case'tend':return `${L('sv_tend')} ${mateOf(id)}`;case'wash':return L('sv_washV');case'assay':return L('sv_assayV');case'salute':return L('sv_salute');
  case'crew':{const m=G.career.mate(id),n=m.recruit?m.name:CREW[id].name;return q.state==='hurt'?`${n} — ${L('injured')}`:`${L(q.state==='on'?'v_off':'v_on')} ${n}`;}
  case'repair':return q.state==='sound'?`${pair(SHIP_SYSTEMS[id])} — 100 %`:`${L('v_fix')} ${pair(SHIP_SYSTEMS[id])}`;case'fuel':return q.state==='full'?`${L('fuel')} — 100`:L('v_fuel');
  case'sleep':return q.state==='first'?L('enterCryo'):L(id===5?'sleep5':'sleep');case'lie':return G.deck==='B'?L('v_lie')+'  ·  '+(id==='podLuxe'?opt.lang==='en'?'LUXURY':'LUXE':'USCM'):L('v_decon');
  case'ship':{const n=tr(FLEET[id]);return q.state==='idle'?`${L(G.token===id?'f_back':'f_take')} ${n}`:q.state==='planned'?q.can?`${L('f_build')} ${n}`:L('f_yard'):q.state==='building'?`${n} — ${L('f_building')}, ${q.days} ${L('days')}`:`${n} — ${q.state==='dock'?L('f_dock'):L('f_transit')+' '+tr(WORLDS[q.ship.to]).split(',')[0]}, ${q.ship.daysLeft} ${L('days')}`;}
  case'landing':{const p=q.place;if(!p?.land)return L('so_sea');const n=tr(pointName(p));return `${q.here?L('so_here'):L('so_land')} ${n} — ${tr(BLOCS[p.bloc])}`;}case'leave':return L('so_leave');
  case'course':if(id===SOL)return `${tr(worldOf(id)).split(',')[0]} — ${q.days} ${L('days')}${q.can?'':`. ${L('so_busy')}`}`;if(G.token){const n=tr(FLEET[G.token]),k=G.career.fleetQuote(G.token,id),w=tr(WORLDS[id]).split(',')[0];return k.ok?`${L('f_send')} ${n} — ${w}, ${k.days} ${L('days')}`:`${w} — ${k.reason==='hull'?L('f_low'):L('here')}`;}return `${tr(WORLDS[id]).split(',')[0]} — ${q.state==='here'?L('here'):`${q.light.toFixed(1)} ${opt.lang==='en'?'ly':'al'}, ${q.days} ${L('days')}, ${L('fuel').toLowerCase()} ${q.fuel}`}`;
  case'town':return L('m_'+id);case'plot':{const n=q.on?structureName(getStructureProfile(q.on.profileId),opt.lang):q.piece?structureName(q.piece,opt.lang):'';return q.state==='site'?`${L('m_site')} ${n} (${q.cost} ${L('credits_')})`:q.state==='mend'?`${L('m_mend')} ${n} (${q.cost} ${L('credits_')})`:q.state==='raze'?`${L('m_raze')} ${n}`:q.on?`${n} — ${pair(buildState(q.done).slice(1))}`:L('m_bare');}
  case'watch':return q.can?L('nw_fix'):L('nw_done');case'bed':return L('nw_bed');case'undock':return L('q_undock');case'tank':return q.can?L('q_tank'):`${L('tankT')} — 100 %`;case'patch':return q.can?L('q_patch'):`${L('hullT')} — 100 %`;case'traffic':return L(q.can?'q_traffic':'q_known');
  case'eva':return L(q.can?'v_title':'s_locked');
  case'sortie':return L(q.can?'sortie':'s_locked');
  case'launch':return q.state==='none'?L('noMission'):q.state==='manifest'?L('ds_manifest'):q.can?L(q.state==='resume'?'resumeOp':'launch'):L('needTravel');case'post':return L('visitPost');case'colony':return `${L('w_do_'+id)} — ${tr(WORLDS[q.world]).split(',')[0]}`;case'incident':return L(id);case'nextColony':return L('w_colony');case'nextBase':return L('w_base');case'garrison':return `${L('reinforce')} ${tr(q.base)} (${q.cost} ${L('req')})`;case'load':case'unload':return `${L(what==='load'?'buyT':'sellT')} ${q.units} × ${pair(GOODS[id])} (${q.units*q.price} ${L('credits_')})`;case'answer':return tr(fx);case'desk':return L(id==='kind'?'o_drawer':'o_page');case'order':return q.mission?`${L(q.state==='active'?'o_taken':'o_take')} ${tr(q.mission)}`:L('o_empty');
 }return '';
}
const mateOf=id=>{const m=G.career.mate(id);return m.recruit?m.name:CREW[id].name;};
const DID={scanned:'done_probe',treated:'buckle',tended:'done_case',washed:'done_wheel',assayed:'done_keypad',saluted:'plate',pulled:'done_lever',taken:'reload',stowed:'thud',supplied:'reload',plate:'plate',repaired:'done_breaker',fuelled:'done_wheel'};
function handOn(fx){
 if(fx.act?.[0]==='circuit'){
  boardScreen({c:G.career,h,btn,show,lang:opt.lang,audio,persist,close:hide,deck:fx.act[1],port:fx.act[2]});return;
 }
 if(fx.act?.[0]==='flightDeck'){if(fx.act[1]==='threshold')flight.threshold();else flight.pool();return;}
 if(fx.act?.[0]==='program'){squadProgram(fx.act[1]);return;}
 if(fx.act?.[0]==='stores'){openBench();return;}
 if(fx.act?.[0]==='apcCargo'){cargo.press();return;}
 if(fx.act[0]==='ehouse'){const r=G.walker.houses.use(fx);if(r){audio.play(r.sound,r.at);if(r.say)say(null,L(r.say),2.4);}return;}
 if(fx.act[0]==='earthBoard'){if(G.fadeBusy)return;audio.play('done_lever',fx);if(G.walker.op)G.career.parkRide(G.walker.op.rig.outcome());const back=G.earth?.back??(()=>enterHub('C'));say(null,L('eg_leave'),3);cut(back);return;}
 if(G.yard){G.yard.work(fx);return;}
 if(warMode.hand(fx))return;
 if(G.token&&fx.act[0]==='course'&&fx.act[1]!==SOL){const id=G.token,r=G.career.fleetSend(id,fx.act[1]);if(!r.ok){audio.play('refuse',fx);return;}G.token=null;audio.play('done_lever',fx);persist();say(null,`${tr(FLEET[id])} ${L('f_sent')} — ${tr(WORLDS[fx.act[1]]).split(',')[0]}, ${r.days} ${L('days')}`,4);return;}
 const r=workFixture(G.career,fx),[what,id]=fx.act;
 if(!r.ok){audio.play('refuse',fx);if(WHY[r.reason])say(null,L(WHY[r.reason]),2);return;}
 if(!r.journey){audio.play(DID[r.did]??'ok',fx);if(r.landing){const p=r.landing;say(null,`${L('so_set')} ${tr(pointName(p))}. ${tr(BLOCS[p.bloc])}.`,5);}if(r.did==='treated')say(null,`${L(r.zone)} : ${L('sv_treated')}`,2.4);else if(r.did==='scanned')say(null,`${L('sv_found')} ${r.found}`,2.6);else if(r.did==='tended')say(null,`${mateOf(id)} ${L('sv_tended')}`,2.8);else if(['washed','assayed','saluted'].includes(r.did))say(null,L('sv_'+r.did),3.4);if(r.did==='washed'){G.walker.player.still=2.8;G.view.shower(3);audio.play('shower');}if(r.did==='order'){G.report=null;say(null,brief(r.mission)+(r.mission.dispatch?' '+L('ds_manifest'):''),7);}if(r.town){if(r.town==='day')say(null,`${L('day')} ${Math.floor(S().day)}.`,2);else say(null,L(r.town==='site'?'m_placed':r.town==='raze'?'m_razed':'sent'),2.5);}else if(r.watch)say(null,L('nw_done'),4);else if(r.traffic)say(null,`${L('q_heard')} : ${r.traffic}`,3);else if(r.did==='pulled')say(null,what==='colony'&&r.crisisCleared?L('w_cleared'):L('sent'),2.5);if(['gun','ammo'].includes(what)&&G.career.nextTask()==='armory_prep')hubTask('armory_prep');persist();return;}
 const p=G.walker.player,busy=()=>G.fadeBusy||p.still>0;if(busy())return;
 if(what==='bed'){audio.play('pod',fx);p.lying=true;p.x=fx.x-.78;p.z=fx.z;p.still=1.4;look.yaw=Math.PI/2;look.pitch=.95;G.after=()=>cut(endWatch);return;}
 if(what==='ship'){G.token=G.token===id?null:id;audio.play('plate',fx);if(G.token)say(null,L('f_hold'),3);return;}
 if(what==='lie'){medic.begin(fx);return;}
 if(what==='sleep'){audio.play('pod',fx);p.still=1.6;const first=facts(fx).state==='first';G.after=()=>{if(first)hubTask('ftl_hypersleep_jump');else G.career.rest(id);persist();cut(()=>wakeInPod(first?opt.lang==='en'?'VESTA-6 holds its guard orbit.':'Le VESTA-6 tient son orbite de garde.':''));};return;}
 if(what==='leave'){audio.play('done_lever',fx);leaveEarth();return;}
 if(what==='course'){audio.play('done_lever',fx);travelTo(id);return;}
 if(what==='launch'){const s=S(),m=G.career.mission(s.active),resume=s.op?.missionId===m.id;if(!resume&&!cargoFlightReady())return;audio.play('done_lever',fx);cut(()=>resume||m.archiveIsolated?startField():startApproach(),undefined,m.homageSite||m.archiveIsolated?'archive':'field');return;}
 if(what==='town'){audio.play('done_lever',fx);cut(enterColony,undefined,'earth');return;}
 if(what==='undock'){audio.play('done_lever',fx);const o=G.docked;cut(()=>mountOrbit(o));return;}
 if(what==='eva'){if(G.career.decks.airlock.plan()){audio.play('done_lever',fx);persist();say(null,L('lock_route'),5);}return;}
 if(what==='sortie'){audio.play('done_lever',fx);cut(startOrbit);return;}
 if(what==='answer'){audio.play('done_lever',fx);answerCall(id);return;}
 if(what==='post'){audio.play('done_lever',fx);cut(()=>enterPost(id));}
}
function hubGoal(){if(G.transit){const w=G.transit.watch;return w.done?['B',null,L('nw_goBed')]:[WATCHES[w.kind].deck,null,L('nw_goFix')];}if(G.deck==='P')return null;if(G.career.decks.airlock.s.planned)return ['D','eva-airlock',L('lock_route')];if(sealed(G.career)&&!G.career.nextTask())return ['D','quarantine-hold',L('sv_goal')];if(G.career.sol)return G.career.sol.site?['C','ud4l-hangar',L('so_go')]:['A','bridge-map',L('so_pick')];const s=S(),n=G.career.nextTask();if(n)return {briefing_koury:['A','bridge-map',L('firstOrder')],armory_prep:['C','armory-m41a',L('firstArmory')],ftl_hypersleep_jump:['B','cryo-bay',L('firstCryo')]}[n];if(s.encounter?.options&&!s.active)return ['A','hail',L('h_go')];if(s.active){const m=G.career.mission(s.active);
 if(m.dispatch&&m.worldId===s.location&&!s.op&&!G.career.dispatch.review()?.prepared)return ['C','armory-m41a',L('ds_manifest')];
 return m.worldId===s.location||m.homageSite||m.archiveIsolated?['C','ud4l-hangar',L('goHangar')]:['A','bridge-map',L('setCourse')+' : '+tr(WORLDS[m.worldId]),m.worldId];}return ['A','orders',L(s.completed<12?'nextChapter':'o_go')];}
function hubTask(stage){const r=G.career.hubTask(stage);if(r.ok){audio.play('ok');persist();}return r;}
function talkTo(npc){
 watchMode.dispatch.stop();
 const s=S(),id=npc.id;npc.talking=5.5;G.talk={id,until:G.time+5.5};
 if(G.mode==='earth'){const q=G.earth;say(null,L(q.line(q.zone,npc,{hour:q.sun.hour,weather:q.weather,ride:Boolean(G.walker.machine)})),5.5);return;}
 if(G.mode==='colony'&&G.post){const list=POST_LINES[npc.job?'hand':'guard'];say(null,pair(list[(npc.i+(npc.said=(npc.said??-1)+1))%list.length]),5);return;}
 if(G.epi&&CREW[id]){const st=G.career.campaign.state,l=pair(epilogueLine(id,st));npc.talking=Math.max(5.5,l.length/14);G.talk={id,until:G.time+npc.talking};G.epi.add(id);say(CREW[id].name,l,npc.talking);return;}
 {const l=PORT_LINES[npc.job]&&warMode.talk(npc);if(l){say(npc.name,l,Math.max(5,l.length/15));return;}}
 if(PORT_LINES[npc.job]){const l=PORT_LINES[npc.job];say(npc.name,pair(l[(npc.said=(npc.said??-1)+1)%l.length]),5);return;}
 if(npc.job){const p=G.career.colonyLife();say(npc.name,pair(RESIDENT_LINES[npc.job][npc.routine==='work_shift'||npc.routine==='infirmary'||p.hour>6&&p.hour<20&&npc.child?0:1]),5);return;}
 if(npc.look!==undefined){say(null,pair(COLONIST_LINES[npc.look%COLONIST_LINES.length]),5);return;}
 if(npc.bed){say(mateOf(id),L('sv_steady'),4);return;}
 if(G.offer?.id===id&&G.mode==='hub'){takeOrder(G.offer.mission);G.offer=null;say(CREW[id].name,L('o_ok'),4);return;}
 if(id==='koury'&&G.career.nextTask()==='briefing_koury')hubTask('briefing_koury');
 {const l=(npc.said=(npc.said??-1)+1)>0?warMode.talk(npc,id):null;if(l&&CREW[id]){say(CREW[id].name,l,Math.max(5,l.length/15));return;}}
 const loyal=[...G.career.campaign.state.loyalMembers],line=crewLine(id,{completed:s.completed,loyal,alden:G.career.campaign.state.choices.aldenProtocol??s.flags.resolve_alden_protocol},opt.lang);
 const cue=GREETING[id],voice=LINES[cue];
 const dubbed=voice&&line===tr(voice);
 if(dubbed){watchMode.dispatch.speak(cue);npc.talking=voice.length+.15;G.talk.until=G.time+npc.talking;}
 say(CREW[id].name,line,Math.max(dubbed?voice.length+.15:4,line.length/15));const m=G.career.missions().find(q=>q.mission.member===id&&q.available&&!q.done);if(m)G.offer={id,mission:m.mission};
}
const STATIONS={'bridge-map':()=>{if(G.career.nextTask()==='briefing_koury')hubTask('briefing_koury');mapScreen('main');},'briefing-room':()=>mapScreen('training'),'archive-terminal':()=>mapScreen('archive'),'ops-board':opsScreen,'vesta6-core':recordScreen,'quarters-locker':()=>wardrobeScreen(),'mensah-workshop':()=>openBench(),'mess-hall':()=>{G.career.rest(.25);persist();say(null,opt.lang==='en'?'Hot food, bad coffee, familiar faces.':'Repas chaud, mauvais café, visages connus.',4);},
 'power-loader-bay':()=>flight.workshop(),'eva-airlock':()=>startTraining('training-eva'),'leave-colony':()=>G.epi?leaveEpilogue():cut(()=>enterHub('A')),'leave-post':()=>cut(()=>enterHub('C')),'post-desk':()=>{const p=G.career.outposts().find(q=>q.id===G.post);if(p)say(tr(p),`${L('garrison')} ${p.garrison} / ${GARRISON_MAX}. ${opt.lang==='en'?p.bEn:p.bFr}`,6);},
 lift:()=>say(null,L('lift'),2)};
function startTraining(id){const r=G.career.accept(id);if(!r.ok){audio.play('refuse');say(null,L('s_locked'),2.1);return;}cut(()=>startField(),undefined,'field');}

const threatText=m=>Object.entries(m.threat).filter(([,n])=>n).map(([k,n])=>`${n>1?n+' ':''}${pair(ENEMY_NAMES[k]??[k,k])}`).join(', ')||'—';
const rewardText=m=>m.reward?`${m.reward} ${L(m.currency==='uscm_req'?'req':'credits_')}`:'—';
const placeName=m=>m.place?(typeof m.place==='string'?m.place:pair(m.place)):tr(WORLDS[m.worldId]);
function mapScreen(kind='main',sel=null){
 const s=S(),all=G.career.missions(),kinds=['main','encounter','front','contract','outpost','survey','loyalty','faction','expedition','crisis','incident','homage','archive','training','avp','dispatch'].filter(k=>all.some(e=>e.mission.kind===k));if(!kinds.includes(kind))kind='main';
 const list=all.filter(e=>e.mission.kind===kind),pick=list.find(e=>e.mission.id===sel)??list.find(e=>e.available&&!e.done)??list[0],m=pick?.mission,ns='http://www.w3.org/2000/svg',sv=(n,a,...c)=>{const e=document.createElementNS(ns,n);for(const [k,v] of Object.entries(a))e.setAttribute(k,v);e.append(...c);return e;};
 const px=w=>w.x*34+30,py=w=>w.y*30+92,route=m&&!m.homageSite&&!m.archiveIsolated?G.career.routeTo(m.worldId):null,on=new Set(route?.systems??[]);
 const svg=sv('svg',{viewBox:'0 0 590 262',style:'width:100%;background:#090d0b;border:1px solid var(--line)',role:'img','aria-label':L('bridge-map')});
 for(const [a,b] of ROUTES){const A=WORLDS[a],B=WORLDS[b],q=on.has(a)&&on.has(b);svg.append(sv('line',{x1:px(A),y1:py(A),x2:px(B),y2:py(B),stroke:q?'#e2a53c':'#39433d','stroke-width':q?2:1}));}
 for(const [id,w] of Object.entries(WORLDS)){const c='#'+w.color.toString(16).padStart(6,'0'),g=sv('g',{class:'w'},sv('circle',{cx:px(w),cy:py(w),r:7,fill:c,stroke:id===s.location?'#e4e1d3':m?.worldId===id&&route?'#e2a53c':'none','stroke-width':2.5}));const lab=sv('text',{x:px(w),y:py(w)+(w.y>1?20:-13),'text-anchor':w.x>13?'end':w.x<1?'start':'middle','font-size':11.5,fill:id===s.location?'#e4e1d3':'#9aa198'});lab.textContent=tr(w).split(',')[0];g.append(lab);if(all.some(e=>e.mission.kind==='crisis'&&e.mission.worldId===id))g.append(sv('circle',{cx:px(w)+8,cy:py(w)-8,r:3.5,fill:'#d9553d'}));g.addEventListener('click',()=>{const e=all.find(q=>q.mission.worldId===id&&q.available&&!q.done&&!q.mission.homageSite&&!q.mission.archiveIsolated)??all.find(q=>q.mission.worldId===id&&!q.mission.homageSite);if(e)mapScreen(e.mission.kind,e.mission.id);});svg.append(g);}
 const detail=m?h('div',{},h('h2',{style:'font-size:1.25em'},tr(m)),h('p',{},brief(m)),h('dl',{},h('dt',{},L('here')),h('dd',{},tr(WORLDS[s.location])),h('dt',{},L('travel')),h('dd',{},placeName(m)+(m.year?` (${m.year})`:'')),h('dt',{},L('threat')),h('dd',{},threatText(m)),h('dt',{},L('level')),h('dd',{},String(m.level)),h('dt',{},L('reward')),h('dd',{},rewardText(m)),route?.days?[h('dt',{},L('jump')),h('dd',{},`${route.lightYears.toFixed(1)} — ${route.days} ${L('days')}, ${route.fuel} / ${Math.floor(s.fuel)} ${L('fuel').toLowerCase()}`)]:null)):null;
 if(m?.dispatch)detail.append(radioPanel.detail(m));
 const forecast=m&&weatherBrief(m,opt.lang);
 if(forecast&&detail)detail.append(h('p',{style:'color:var(--amber)','data-weather-brief':''},forecast));
 const variant=scenarioVariant(m?.id);
 if(variant&&detail)detail.prepend(h('div',{cls:'tabs','aria-label':L('scenario_variant')},['films','rpg'].map(mode=>btn(L('scenario_'+mode),()=>mapScreen(kind,variant[mode]),{cls:mode===variant.mode?'sel':'','data-scenario-variant':mode,'aria-pressed':String(mode===variant.mode)}))),h('p',{},L(variant.mode==='films'?'scenario_films_note':variant.id==='derelict'?'scenario_rpg_derelict':'scenario_rpg_hadley')));
 const foot=[];if(m){const busy=s.active===m.id;foot.push(h('span',{},busy?L('accepted'):pick.available?L('o_rack'):`${L('after')} ${m.after}`));
  if(route?.days)foot.push(h('span',{},L('goTable')));if(busy&&!route?.days)foot.push(h('span',{},L(m.dispatch&&!G.career.dispatch.review()?.prepared?'ds_manifest':'goHangar')));if(route?.fuel>s.fuel)foot.push(h('span',{},L('noFuel')),btn(L('tow'),()=>{G.career.tow();persist();mapScreen(kind,m.id);}));}
 sheet(L('bridge-map'),[h('div',{cls:'tabs'},kinds.map(k=>btn(L(k),()=>mapScreen(k),{cls:k===kind?'sel':''}))),h('div',{cls:'cols'},h('div',{cls:'list',style:'align-content:start'},list.map(e=>btn([h('span',{},tr(e.mission)),h('small',{},e.done?L('done'):e.available?`${L('level')} ${e.mission.level}`:L('locked'))],()=>mapScreen(kind,e.mission.id),{cls:'item'+(e===pick?' sel':'')+(e.done?' done':'')}))),h('div',{},svg,detail))],foot,1080);
}
// An order taken from a drawer or from somebody's hands.
function takeOrder(m){const r=G.career.accept(m.id);if(r.ok){G.report=null;audio.play('ok');persist();}return r;}
const lanes=new Map(),routeOf=id=>{const k=S().location+id;if(!lanes.has(k))lanes.set(k,G.career.routeTo(id).systems);return lanes.get(k);};
// Earth and back: the same crossing, seen from outside, behind a line convoy.
const earthMaps=()=>{const t=new T.TextureLoader();return loadEarth(T,u=>t.loadAsync(u),EARTH).catch(()=>false);};
async function leaveEarth(){const to=S().location,r=G.career.leaveSol();if(!r.ok)return;hide();persist();await crossing(SOL,to,r);}
async function travelTo(worldId){
 if(worldId===SOL)await earthMaps();const from=S().location,r=G.career.travel(worldId);if(!r.ok){if(worldId===SOL)audio.play('refuse');else mapScreen();return;}if(!r.days)return;hide();persist();
 await crossing(from,worldId,r);
}
async function crossing(from,worldId,r){
 await cut(()=>{clearView();G.mode='voyage';hud.classList.add('on');$('touch').classList.remove('on');G.voyage={sim:createVoyage({days:r.days}),from,to:worldId,days:r.days,start:S().day-r.days,call:Boolean(r.encounter),watch:rollWatch({key:G.career.profile.seed+':'+Math.floor(S().day)+worldId,days:r.days,call:Boolean(r.encounter),ship:S().ship}),phase:''};G.view=createVoyageView(T,scene,camera,{from,to:worldId});G.view.update(.01,G.time,G.voyage.sim.at);audio.ambience('space');say(null,`${tr(worldOf(from)).split(',')[0]} → ${tr(worldOf(worldId)).split(',')[0]}`,4);});
}
// The crossing plays outside the hull; any key brings the end closer. One wakes in the pod, or to the alarm on the bridge.
function stepVoyage(dt,i){
 const v=G.voyage,a=v.sim.at;if(v.watch&&a.id==='dark'&&a.k>.35){if(!G.fadeBusy)cut(()=>startWatch(v));return;}if(!v.watch)if(i.usePressed||i.jump||i.fire)v.sim.skip();v.sim.step(dt);G.view.update(dt,G.time,a);
 if(a.id!==v.phase){v.phase=a.id;if(a.id==='jump')audio.play('jump');if(a.id==='arrive'){audio.play('thud');say(null,`${L('day')} ${Math.floor(S().day)}. ${tr(worldOf(v.to))}`,5);}}
 if(a.id==='burn'||a.id==='arrive')audio.play('engine',a.id==='burn'?.5+a.k:.9-a.k*.6);if(a.id==='dark')say(null,`${L('day')} ${Math.floor(v.start+a.passed)}`,.4);
 if(v.sim.done&&!G.fadeBusy){const call=v.call;cut(()=>{if(call){enterHub('A');audio.play('alarm');say(CREW.deshmukh.name,L('h_go')+'.',5);}else wakeInPod(tr(worldOf(v.to)));});}
}
// Awake between two worlds: the crew sleeps, one lamp calls, and the pod waits for whoever is up.
function startWatch(v){G.transit=v;wakeInPod('');audio.play('alarm');const w=WATCHES[v.watch.kind];say(null,`${L('day')} ${Math.floor(v.start+v.watch.at)}. ${opt.lang==='en'?w.en:w.fr}`,8);}
function endWatch(){const v=G.transit;G.transit=null;G.career.settleWatch(v.watch.kind,v.watch.done);persist();v.watch=null;clearView();G.mode='voyage';G.voyage=v;v.sim=createVoyage({days:v.days});v.sim.step(VOYAGE[0].time+VOYAGE[1].time+VOYAGE[2].time*.6);G.view=createVoyageView(T,scene,camera,{from:v.from,to:v.to});G.view.update(.01,G.time,v.sim.at);audio.ambience('space');hide();}
function wakeInPod(note=''){
 const watch=G.transit?(G.transit.wake=createFirstWatch()):G.career.watch;
 watch.begin('rest',note);
 enterHub('B');
 if(!G.transit)persist();
}

// --- Flight round a world (V211) ----------------------------------------------------------------------------------------------
const contactName=c=>c.skin==='haven'?L('c_haven'):c.kind==='fleet'?tr(FLEET[c.ship]):L(c.known?'c_'+c.kind:'c_unknown');
function startEva(throughLock=false){
 const o=G.career.evaOptions(),eva=throughLock?G.career.leaveAirlock(G.walker?.player):createEva(o);
 if(!eva)return;
 clearView();G.mode='eva';G.eva=eva;G.evaSaved=0;G.view=createEvaView(T,scene,camera,G.eva,{fov:opt.fov,quality:QUALITY[opt.quality],worldId:o.worldId});look.yaw=eva.player.yaw;look.pitch=eva.player.pitch;audio.setMuffle(true);audio.ambience('space');hide();persist();say(null,L('v_start'),6);
}
function stepEva(raw,i){
 const o=G.eva;let left=Math.min(.1,raw),first=true;while(left>.001&&o.status==='outside'){const s=Math.min(.034,left);o.step(s,first?i:{...i,torch:false});left-=s;first=false;}
 const p=o.player;for(const e of o.drain()){G.view.event(e);switch(e.type){
  case'hit':G.hurtAt=G.time;audio.play('hurt');break;case'thud':audio.play('thud');break;case'storm':audio.play('alarm');break;case'calm':case'low':case'taut':audio.play(e.type==='calm'?'ok':'refuse');say(null,L('v_'+e.type),4);break;
  case'step':audio.play(e.kind==='seam'?'done_seam':e.kind==='valve'?'done_wheel':e.kind==='breaker'?'done_breaker':'done_case');break;case'fixed':audio.play('ok');say(null,`${L('v_fixed')} : ${pair(SHIP_SYSTEMS[e.site])}`,4);break;case'all':say(null,L('v_all'),6);break;case'over':endEva(o);return;default:}}
 if(o===G.career.decks.outside&&o.time-G.evaSaved>4){G.evaSaved=o.time;persist();}
 if(p.use>0&&p.target!=='hatch')audio.play(p.target.kind==='seam'?'weld':p.target.kind==='valve'?'work_wheel':'work_case');if(p.burn>.1)audio.play('jet');audio.play('breath',p.oxygen<25||p.suit<40);if(p.suit<35)audio.play('heart');audio.tension(o.storm?.7:.1);G.view.update(Math.min(.05,raw),G.time,{shake:opt.shake});
}
function endEva(o){
 const r=o.result(),service=G.career.decks.outside===o,s=service?G.career.returnThroughLock():G.career.settleEva(r);
 audio.play(r.how==='home'?'door':'thud');audio.setMuffle(false);
 if(service&&r.how!=='lost'){
  enterHub('D',{lock:true,x:-12.61,z:0,yaw:Math.PI/2,pitch:-.08});look.yaw=Math.PI/2;
  say(null,L('lock_return'),4.6);
  const rows=Object.entries(s.mended??{}).map(([k,[a,b]])=>[pair(SHIP_SYSTEMS[k]),a+' → '+b+' %']);
  if(s.xp)rows.push(['XP','+'+s.xp]);
  G.report={ok:true,title:L(s.training?'lock_training':'v_title'),rows,notes:[],until:G.time+10};return;
 }
 persist();
 cut(()=>{enterHub(r.how==='lost'?'B':'C');G.say=null;const rows=Object.entries(s.mended??{}).map(([k,[a,b]])=>[pair(SHIP_SYSTEMS[k]),`${a} → ${b} %`]);if(s.xp)rows.push(['XP',`+${s.xp}`]);G.report={ok:r.how!=='lost',title:L('v_title'),why:r.how==='lost'?L('v_lost'):null,rows,notes:rows.length?[]:[L('r_nothing')],until:G.time+12};});
}
function mountOrbit(o){o.setGround(G.career.sortieGround());clearView();G.docked=null;G.mode='orbit';G.orbit=o;G.view=createOrbitView(T,scene,camera,o,{fov:opt.fov,quality:QUALITY[opt.quality],site:G.career.sol?.site});look.yaw=o.player.yaw;look.pitch=o.player.pitch;audio.setMuffle(false);audio.ambience('space');hide();}
function startOrbit(){
 const o=G.career.sortieOptions();mountOrbit(createOrbit(o));
 say('Zielinski',o.meeting?.id==='raiders'?L('e_raid'):`${tr(worldOf(o.worldId))}.`,4);
}
function stepOrbit(raw,i){
 const o=G.orbit;let left=Math.min(.1,raw),first=true;while(left>.001&&o.status==='flying'){const s=Math.min(.034,left);o.step(s,first?i:{...i,torch:false});left-=s;first=false;}
 const p=o.player,dt=Math.min(.05,raw);for(const e of o.drain()){G.view.event(e);switch(e.type){
  case'shot':audio.play('m56_smartgun');break;case'foeShot':audio.play('enemyShot');break;case'strike':G.hitAt=G.time;break;case'kill':audio.play('blast');break;case'hit':G.hurtAt=G.time;audio.play('hurt');break;case'bump':audio.play('thud');break;
  case'hot':audio.play('empty');say(null,L('e_hot'),2);break;case'known':audio.play('ok');say(null,`${L('e_known')} : ${contactName(o.contacts.find(c=>c.id===e.id))}`,3);break;case'hooked':audio.play('done_lever');say(null,L('e_hooked'),3);break;
  case'docked':audio.play('door');{const o=G.orbit;cut(()=>{G.docked=o;enterHub('P');say(null,L('q_docked'),4);});}break;
  case'ejected':G.view.event(e);audio.play('blast');audio.play('alarm');say(null,L('e_ejected'),6);break;
  case'mended':case'welded':case'surveyed':case'delivered':case'rescued':case'clear':audio.play('ok');say(null,L('e_'+e.type),4);break;case'edge':case'dry':audio.play('refuse');say(null,L('e_'+e.type),4);if(e.type==='dry')setTimeout(()=>{if(G.orbit===o)o.recall();},3500);break;case'over':endOrbit(o);break;default:}}
 if(p.use>0)audio.play(p.target?.known?'work_wheel':'work_probe');if(p.burn>.05)audio.play('engine',.25+p.burn);audio.tension(o.contacts.some(c=>c.kind==='raider'&&!c.done)?.7:.05);if(p.pod){audio.play('breath',p.air<40);}if(p.hull<30)audio.play('heart');G.view.update(dt,G.time,{shake:opt.shake});
}
function endOrbit(o){
 const r=o.result(),how=r.how,s=r.worldId===SOL?G.career.settleSolSortie(r):G.career.settleSortie(r);persist();audio.play(how==='lost'?'blast':'thud');
 if(s.mission){cut(()=>startField(),undefined,'field');return;}
 if(how==='descend'){startEntry();return;}
 const got=[s.req?[L('reward'),`${s.req} ${L('req')}`]:null,s.credits?[L('reward'),`${s.credits} ${L('credits_')}`]:null,...Object.entries(s.goods??{}).map(([k,n])=>[pair(GOODS[k]),`+${n}`]),s.xp?['XP',`+${s.xp}`]:null,[L('hullT'),`${r.hull} %`]].filter(Boolean),notes=[...r.built.map(()=>L('e_welded')),...r.repaired.map(()=>L('e_mended')),...r.surveyed.map(()=>L('e_surveyed')),s.ended==='raiders'?L('e_clear'):null,s.ended==='distress'?L('e_rescued'):null].filter(Boolean);
 cut(()=>{enterHub(how==='lost'?'B':'C');G.say=null;G.report={ok:how==='home',title:L('r_sortie'),why:how==='lost'?L('r_lost'):how==='pod'?L('r_pod'):how==='towed'?L('r_towed'):null,rows:got,notes:notes.length||s.xp?notes:[L('r_nothing')],until:G.time+12};});
}
// Radar: a flat disc seen from above, each contact with a stem for its height.
function drawRadar(){
 const c=$('trk'),x=c.getContext('2d'),o=G.orbit,p=o.player,R=1500;c.style.display='block';x.clearRect(0,0,300,224);const cx=150,cy=128,rx=138,ry=62;x.fillStyle='#060d0acc';x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill();x.strokeStyle='#4c8f6c';x.lineWidth=2;for(const k of [1,.62,.28]){x.beginPath();x.ellipse(cx,cy,rx*k,ry*k,0,0,7);x.stroke();}x.beginPath();x.moveTo(cx,cy);x.lineTo(cx-44,cy-58);x.moveTo(cx,cy);x.lineTo(cx+44,cy-58);x.stroke();
 for(const q of o.contacts){if(q.stowed||q.done&&q.kind!=='home')continue;const d=q.pos.map((v,n)=>v-p.pos[n]),L2=Math.hypot(d[0],d[2]),a=Math.atan2(d[0],d[2])-p.yaw,k=Math.min(1,Math.sqrt(L2/R)),px=cx-Math.sin(a)*k*rx,py=cy-Math.cos(a)*k*ry,h=Math.max(-46,Math.min(46,-d[1]*.09)),col=q.kind==='raider'?'#ff6a4a':q.id===p.target?.id?'#ffb84a':q.known?'#c8ffd8':'#7f978a';x.strokeStyle=x.fillStyle=col;x.beginPath();x.moveTo(px,py);x.lineTo(px,py+h);x.stroke();x.beginPath();if(q.kind==='home')x.rect(px-6,py+h-6,12,12);else x.arc(px,py+h,q.id===p.target?.id?7:5,0,7);x.fill();}
}
// A call in flight is answered on the bridge, by pulling one of two levers under the screen that shows it.
function answerCall(k){const e=S().encounter,r=G.career.answerEncounter(k);if(!r.ok){audio.play('refuse');return;}persist();if(r.mission){cut(()=>k==='repel'?startField():startApproach(),undefined,'field');return;}G.reply={fr:r.fr,en:r.en,title:tr(e)};say(null,tr(r),6);}
// The March seen from the bridge: colonies, convoys, the wing, the market of the port and who still speaks to you.

const standingView=()=>h('div',{cls:'list'},Object.entries(S().standing).map(([k,v])=>h('div',{},h('div',{cls:'row sp'},h('b',{},pair(FACTIONS[k])),h('span',{},`${pair(standingLabel(v))} (${Math.round(v)})`)),bar(v+100,200),h('small',{},Object.entries(WORLD_OWNER).filter(([,o])=>o===k).map(([w])=>tr(WORLDS[w]).split(',')[0]).join(', ')))));
const radioPanel=radioScreen({G,h,btn,sheet,hide,opt,tr,L,persist,say,audio,bench:openBench,map:mapScreen});
function opsScreen(tab='calls'){
 const tabs=h('div',{cls:'tabs'},[['calls','calls'],['standing','standingT'],['dispatch','dispatch']].map(([k,l])=>btn(L(l),()=>opsScreen(k),{cls:k===tab?'sel':''})));
 if(tab==='dispatch')return radioPanel.log(tabs);
 if(tab!=='calls'){sheet(L('ops-board'),[tabs,standingView()],[],760);return;}
 const i=G.career.incidents.state.active,crises=G.career.missions().filter(e=>e.mission.kind==='crisis');
 sheet(L('ops-board'),[tabs,h('h3',{style:'margin-top:0'},L('incident')),i?h('div',{},h('p',{},incidentTitle(i,opt.lang)),h('p',{style:'color:var(--amber)'},L('w_incident'))):h('p',{},L('noIncident')),
  h('h3',{},L('crisis')),crises.length?h('div',{cls:'list'},crises.map(e=>btn([h('span',{},`${tr(WORLDS[e.mission.worldId])} — ${tr(e.mission)}`),h('small',{},rewardText(e.mission))],()=>mapScreen('crisis',e.mission.id),{cls:'item'}))):h('p',{},L('noIncident')),h('h3',{},L('journal')),h('div',{},S().log.slice(0,12).map(l=>h('p',{},`${L('day')} ${l.day} — ${tr(l)}`)))],[],680);
}
function recordScreen(tab='record'){
 const s=S(),c=G.career,tabs=h('div',{cls:'tabs'},[['record','record'],['crewOf','crewOf'],['medals','medals'],['memorial','memorial'],['codex','codex']].map(([k,l])=>btn(L(l),()=>recordScreen(k),{cls:k===tab?'sel':''})));
 if(tab!=='record'){sheet(L('record'),[tabs,tab==='crewOf'?squadPicker():tab==='medals'?h('div',{cls:'list'},DECORATIONS.map(d=>{const q=s.medals.find(x=>x.id===d.id);return h('div',{style:q?'':'opacity:.55'},h('b',{style:q?'color:var(--amber)':''},tr(d)),h('div',{},opt.lang==='en'?d.whyEn:d.whyFr),h('small',{},q?`${L('day')} ${q.day}`:L('notYet')));}))
  :tab==='memorial'?(s.fallen.length?s.fallen.map(q=>h('p',{},h('b',{},q.name),` — ${L('day')} ${q.day}, ${tr(q)}`)):h('p',{},L('memorialNone')))
  :h('div',{cls:'cols'},c.codex().map(e=>h('div',{style:e.open?'':'opacity:.45'},h('h3',{style:'margin:0'},e.open?tr(e):'———'),h('p',{},e.open?(opt.lang==='en'?e.tEn:e.tFr):L('codexLocked')))))],[],tab==='codex'?1000:680);return;}
 sheet(L('record'),[tabs,h('div',{cls:'cols'},h('div',{},h('h2',{},`${tr({fr:s.rankFr,en:s.rankEn})} ${c.profile.name}`),h('p',{},`${c.profile.callsign} — ${tr(SPECIALTIES[s.specialty])}`),SPECIALTIES[s.specialty].fixed||c.nextTask()?null:h('label',{cls:'field'},h('span',{},L('changeSpec')),h('select',{on:{change:e=>{const id=Object.keys(SPECIALTIES)[e.target.selectedIndex];if(c.setSpecialty(id).ok){audio.play('ok');persist();}recordScreen();}}},Object.entries(SPECIALTIES).filter(([,q])=>!q.fixed).map(([id,q])=>h('option',{selected:id===s.specialty},tr(q))))),bar(s.xp-RANKS[s.rank][0],(s.nextRank??s.xp+1)-RANKS[s.rank][0]),h('dl',{style:'margin-top:12px'},[[L('day'),Math.floor(s.day)],[L('main'),`${s.completed}/12`],[L('missions'),s.stats.missions],[L('kills'),s.stats.kills],[L('accuracy'),s.stats.shots?Math.round(s.stats.hits/s.stats.shots*100)+' %':'—'],[L('savedC'),s.stats.civiliansSaved],[L('lostC'),s.stats.civiliansLost],[L('contractsDone'),s.stats.contracts],[L('surveysDone'),s.stats.surveys],[L('conduct'),Math.round(s.conduct)],[L('req'),s.wallet.req],[L('credits_'),s.wallet.credits]].map(([a,b])=>[h('dt',{},a),h('dd',{},String(b))]))),
  h('div',{},h('h3',{style:'margin-top:0'},L('journal')),s.log.slice(0,14).map(l=>h('p',{},`${L('day')} ${l.day} — ${tr(l)}`))))],[],820);
}
function squadProgram(page='kits',back=hide){
 openSquadProgram({c:G.career,page,back,h,btn,pair,L,sheet,persist,audio});
}
function squadPicker(){const box=h('div',{cls:'list'}),draw=()=>{const s=S();box.replaceChildren(
 btn(pair(['Kits, qualifications et soins','Kits, qualifications and care']),()=>squadProgram('kits',()=>recordScreen('crewOf')),{'data-program':'desk'}),
 ...G.career.crewIds().map(id=>{const on=s.squad.includes(id),hurt=Math.max(s.injured[id]??0,G.career.program.careUntil(id)),q=G.career.mate(id);return btn([h('span',{},`${q.recruit?q.name:CREW[id].name} · ${tr(SPECIALTIES[q.cls])}`,h('small',{style:'display:block'},`${q.recruit?L('recruit')+' · ':''}${L('fatigue')} ${Math.round(q.fatigue)} · ${L('stress')} ${Math.round(q.stress)}`)),h('small',{},hurt?`${L('injured')} (${Math.ceil(hurt-s.day)} ${L('days')})`:on?L('on'):'')],()=>{G.career.setSquad(on?s.squad.filter(q=>q!==id):[...s.squad,id].slice(-3));persist();draw();},{cls:'item'+(on?' sel':''),disabled:Boolean(hurt)});}));};draw();return box;}
// Locker room: the figure turns beside the list, dressed as the choice under the pointer.
function practiceBench(){
 G.career=createCareer({name:'C-02'},null,{exercise:true});G.slot=null;
 cut(()=>openBench(storesState(G.career.arsenal.active,true)),undefined,'locker');
}
function openBench(state=storesState(G.career.arsenal.active)){
 const c=G.career;
 armoryScreen({c,state,h,btn,show,studio:openStudio(),tr,lang:opt.lang,close:state.practice?title:hide,persist,audio,
  manifest:!state.practice&&G.mode==='hub'&&G.deck==='C'&&c.dispatch.review()?()=>radioPanel.prepare(()=>openBench(state)):null,
  locker:()=>wardrobeScreen('outfit',()=>openBench(state)),
  trial:(gun,drill='line')=>{
   if(G.fadeBusy)return;
   const exercise={state,deck:G.deck,career:c,slot:G.slot,from:G.walker?{x:G.walker.player.x,z:G.walker.player.z,yaw:look.yaw,pitch:look.pitch}:null};
   const options=exercise.options=rangeOptions(gun,c.wardrobe,drill);
   exercise.replay=()=>cut(()=>{
    const fresh=createCareer({...c.profile,permadeath:false}).save();
    fresh.wardrobe=c.wardrobe;fresh.arsenal=options.arsenal;
    G.exercise=exercise;G.career=createCareer({},fresh);G.slot=null;startField(options);
   },undefined,'range');
   exercise.replay();
  }});
}
function leaveRange(){
 const entry=G.exercise;if(!entry||G.fadeBusy)return;
 cut(()=>{
  G.exercise=null;
  if(entry.state.practice)title();
  G.slot=entry.slot;G.career=entry.career;
  if(!entry.state.practice){
   enterHub(entry.deck);
   if(entry.from){Object.assign(G.walker.player,entry.from);look.yaw=entry.from.yaw;look.pitch=entry.from.pitch;}
  }
  openBench(entry.state);
 },undefined,entry.state.practice?'locker':'decks');
}
let queuedInstrument=null;
function fieldOperator(){
 const op=G.mode==='field'?G.op:G.mode==='space'&&G.space?.site?.state.role==='marine'?G.space.site.field:
  G.mode==='patrol'&&G.patrol?.deck.exposed()?G.patrol.field:null;
 return op?.armed&&op.instrumentRig&&!op.player.vehicle&&!op.player.loader?op:null;
}
function hasInstruments(){return G.mode==='field'&&!!fieldOperator();}
function reconScreen(){
 const op=fieldOperator();if(!op||G.fadeBusy)return;
 const body=instrumentPanel(op,{h,btn,lang:opt.lang,select(id){
  if(op!==fieldOperator())return;
  hide();queuedInstrument={op,id};
 }});
 const data=op.armor;
 if(data)body.append(h('details',{cls:'plate-live','data-live-armor':'',open:op.protection.last?.after<45&&op.protection.last?.after!=null},
  h('summary',{},loadLine(data,opt.lang==='en')),armorPanel({data,lang:opt.lang,h,btn,last:op.protection.last})));
 const foot=G.mode!=='field';
 const hands=btn(L('storesHands'),()=>handlingPanel(op),{'data-personal-hands':''});
 sheet(L('gearTitle'),body,foot?[hands]:[],630,hide);
}
function handlingPanel(op=G.op){
 if(!op||op!==(G.mode==='field'?G.op:fieldOperator()))return;
 const go=key=>{if(op===(G.mode==='field'?G.op:fieldOperator())){hide();pressed.add(key);}};
 const detail=readArms(op,opt.lang,keyName);
 sheet(L('storesHands'),h('div',{cls:'list'},h('p',{},[
   L('kTorch')+' '+Math.ceil(op.light.charge)+' %',
   'M314 '+Math.ceil(op.arsenal.state.m314BatteryPct)+' %',
   op.optic?.zoom>1?'×'+op.optic.zoom:''
  ].filter(Boolean).join(' · ')),
  detail.extra?h('p',{},detail.extra+' · '+detail.hint):null,
  op.optic?.switchable?btn(keyName('Mouse1')+' · '+L('kOptic'),()=>go('KeyDigi')):null,[['KeyI','kInspect'],['KeyU','kAmmoCheck'],['KeyL','kHolster'],['KeyM','kTracker'],['KeyN','kDropMag'],['Backspace','kDropWeapon'],...(op.smartMount?[['AltLeft','kBrace']]:[])].map(([key,l])=>btn(keyName(key)+' · '+L(l),()=>go(key)))),G.mode==='field'?[]:[btn(L('gearTitle'),reconScreen)],430);
}
function closeStudio(){G.studio?.close();G.studio=null;}
function openStudio(){
 if(G.studio)return G.studio;const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,camera.aspect,.05,60),own=[];sc.environment=world.environment;sc.environmentIntensity=2.2;sc.background=new T.Color(0x151a1a);sc.fog=new T.Fog(0x151a1a,6,14);sc.add(new T.HemisphereLight(0xd8e4e8,0x3a342c,1.1));
 const floor=new T.Mesh(new T.CircleGeometry(16,64),new T.MeshStandardMaterial({color:0x1c2121,roughness:.42,metalness:.4}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;sc.add(floor);own.push(floor.geometry,floor.material);
 for(const [c,k,x,y,z,s] of [[0xffe8cc,120,1.6,3,4,1],[0x9fc4e8,60,-3,2.8,-2.6,0],[0xffb070,22,3.2,1.4,-2.4,0]]){const l=new T.SpotLight(c,k,16,.62,.7,1.7);l.position.set(x,y,z);l.target.position.set(0,1,0);if(s){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.002;l.shadow.normalBias=.02;l.shadow.camera.near=.5;}sc.add(l,l.target);}
 let kit=null,fig=null,gun=null,frame=null,benchArms=null,spin=.35,angle=-1.24,tilt=.1,zoom=1,span=1;const drop=()=>{benchArms=null;kit?.drop();kit=null;if(fig){fig.hms?.dispose();fig.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();});sc.remove(fig.root);}if(gun)sc.remove(gun);fig=gun=null;};
 return G.studio={scene:sc,camera:cam,
  wear(look,o={},area=null,focus='full'){
   if(!fig||fig.focus!==focus){angle=focus==='back'?Math.PI:0;tilt=0;zoom=1;}
   drop();frame=area;cam.clearViewOffset();fig=FIG.buildHuman({...o,look,weapon:o.weapon});fig.focus=focus;
   if(fig.weapon)FIG.setArmWear(fig.weapon,o.wear);
   sc.add(fig.root);for(let i=0;i<4;i++)FIG.animateHuman(fig,.4,{aim:.12});
  },
  motor(q,area,fit=null,finish=null){
   drop();frame=area;cam.clearViewOffset();kit=makeYardSet(T);gun=new T.Group();
   const arms=fit?createLoaderArms({base:q.base,fit}):null;
   const made=buildMotor(kit,q,arms,finish);
   if(arms)benchArms={arms,link:made.parts.linkage,age:0};
   const model=made.root,bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
   span=1.49;const k=span/size.length();model.position.sub(center);gun.add(model);gun.scale.setScalar(k);
   gun.position.set(0,1.1,0);sc.add(gun);angle=-.86;tilt=.22;zoom=.93;
  },
  arm(id,finish,parts={},area=null,wear=0){
   if(fig){angle=-1.24;tilt=.1;zoom=1;}
   drop();frame=area;cam.clearViewOffset();gun=new T.Group();
   const model=FIG.buildWeapon(id,finish,parts);FIG.setArmWear(model,wear);
   const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3());
   model.position.sub(bounds.getCenter(new T.Vector3()));gun.add(model);gun.position.set(0,1.1,0);sc.add(gun);
   span=Math.max(.22,size.length());
  },
  turn(x,y){angle+=x;tilt=Math.min(1.3,Math.max(-1.3,tilt+y));},
  zoom(v){zoom=Math.min(2.25,Math.max(.55,zoom+v));},
  step(dt){
   FIG.tickPaint(G.time,opt.calm);
   if(benchArms){
    const b=benchArms,u=b.age+=Math.min(.05,dt),left=Math.sin(u*1.35);
    b.arms.step(Math.min(.05,Math.max(.001,dt)),{liftL:left*.241,liftR:-left*.157,openL:left<0,closeL:left>0,openR:left>0,closeR:left<0});
    b.link.update(u);
   }
   if(frame&&fig){
    const box=frame.getBoundingClientRect(),width=Math.max(1,box.width),height=Math.max(1,box.height);
    const head=fig.focus==='head',chest=fig.focus==='chest'||fig.focus==='back',legs=fig.focus==='legs';
    fig.root.rotation.y=angle;FIG.animateHuman(fig,dt,{aim:.12});
    fig.root.updateMatrixWorld(true);
    const eye=fig.head.getWorldPosition(new T.Vector3()).y,target=head?eye+.093:chest?eye-.235:legs?eye*.25:eye*.55;
    const span=head?.58:chest?1.12:legs?1:eye*1.35;
    cam.aspect=innerWidth/innerHeight;cam.fov=27;
    const dist=span/(2*Math.tan(Math.PI*cam.fov/360))*innerHeight/Math.max(1,Math.min(width*(head?.93:1.55),height))/zoom;
    cam.position.set(0,target+dist*Math.sin(tilt),dist*Math.cos(tilt));cam.lookAt(0,target,0);
    cam.setViewOffset(innerWidth,innerHeight,(innerWidth-width)*.5-box.left,(innerHeight-height)*.5-box.top,innerWidth,innerHeight);return;
   }
   if(frame&&gun){
    const box=frame.getBoundingClientRect(),width=Math.max(1,box.width),height=Math.max(1,box.height);
    gun.rotation.set(tilt,angle,0,'XYZ');cam.aspect=innerWidth/innerHeight;cam.fov=22;
    const distance=span/(2*Math.tan(Math.PI*cam.fov/360))*innerHeight/Math.max(1,Math.min(width*.86,height*1.6))/zoom;
    cam.position.set(0,1.1,Math.max(span*.57,distance));cam.lookAt(0,1.1,0);
    cam.setViewOffset(innerWidth,innerHeight,(innerWidth-width)*.5-box.left,(innerHeight-height)*.5-box.top,innerWidth,innerHeight);return;
   }
   spin+=dt*.45;if(fig){fig.root.rotation.y=Math.sin(spin)*.9+.1;FIG.animateHuman(fig,dt,{aim:.12});}if(gun)gun.rotation.set(.12,spin,0);const wide=innerWidth>760||innerHeight<=440,o=wide?(gun?.24:.62):0;cam.aspect=innerWidth/innerHeight;cam.fov=gun?17:32;cam.updateProjectionMatrix();cam.position.set(-o,gun?1.15:1.15,wide?4.3:6.2);cam.lookAt(-o,wide?(gun?1.1:.95):.2,0);},
  close(){drop();own.forEach(q=>q.dispose());}};
}
function wardrobeScreen(tab='outfit',back=hide,part='role',group=null){
 lockerScreen({c:G.career,tab,part,group,back,h,btn,show,studio:openStudio(),tr,L,lang:opt.lang,persist,audio});
}

// --- Colony -----------------------------------------------------------------------------------------------------------------
const clock=h=>String(h).padStart(2,'0')+':00';
function enterPost(id){
 const p=G.career.outposts().find(q=>q.id===id);if(!p||!G.career.canVisitPost(id))return;clearView();G.mode='colony';G.post=id;const site=createPostSite(outpostMission(id,'take'),S().day|0),lit=site.lamps.filter(l=>l.z>-20),at=i=>lit[i%lit.length];
 // The garrison stands watch; a few hands keep the place running.
 const people=[...Array.from({length:p.garrison*2},(_,i)=>({id:'pst'+(i+3),x:at(i).x+1.4,z:at(i).z-1.2})),...Array.from({length:3},(_,i)=>({id:'hand'+i,look:i*5+2,job:'miner_tech',child:false,name:null,routine:'work_shift',x:at(i+2).x-1.6,z:at(i+2).z+1.3}))];
 G.walker=createWalker(site,{people});G.view=createGameView(T,scene,camera,site,{lang:()=>opt.lang,renderer,sky:WORLDS[p.worldId].sky,quality:QUALITY[opt.quality],walker:G.walker,profile:G.career.profile,wardrobe:G.career.dress});look.yaw=0;look.pitch=0;audio.ambience('wind');hide();say(null,`${tr(p)} — ${tr(WORLDS[p.worldId])}`,4);
}
// --- The real Earth, on foot (V224) ------------------------------------------------------------------------------------------
// The map of the place is fetched only now. Offline, the descent is refused where the player stands and nothing changes.
const earthParts=()=>Promise.all([import('../../src/spee/earth/sources.mjs'),import('../../src/spee/earth/zone.mjs'),import('../../src/spee/earth/walk.mjs'),import('../../src/spee/earth/sun.mjs'),import('../../src/spee/rendering/earth-view.mjs'),import('../../src/spee/earth/stream.mjs'),import('../../src/spee/rendering/earth-sectors.mjs'),import('../../src/spee/earth/talk.mjs'),import('../../src/spee/rendering/earth-audio.mjs')]);
// A place of the Earth is read, built and its shaders made ready in small slices, so that it can go on while the craft comes down.
function prepareEarth({lat,lon,name='',bloc=null,date=new Date(),weather=null}){
 const key=lat+','+lon;if(G.survey?.key===key)return G.survey;G.survey?.drop();
 const q=G.survey={key,hurry:false,dead:false,made:null,share:0,drop(){q.dead=true;q.made?.stage.dispose();q.made=null;if(G.survey===q)G.survey=null;}},slice=()=>q.hurry?40:5;
 const run=async g=>{for(let t=performance.now();;){const r=g.next();if(r.done||q.dead)return r.value;if(performance.now()-t>slice()){await wait(q.hurry?0:8);t=performance.now();}}};
 q.done=(async()=>{const [{loadEarth},{zoneSteps,BLOCS},{createEarthWalk},{sunAt,weatherAt},{createEarthView,earthModelSteps},{createEarthStream},{prepareSurfaces}]=await earthParts(),level=opt.quality,drawn=prepareSurfaces(T,QUALITY[level]),raw=await loadEarth({lat,lon},{radius:1200,onStep:k=>{q.share=k;q.step?.(k);}});
  const zone=await run(zoneSteps(raw));if(q.dead||!zone.ok)return zone;zone.name=name;zone.hold(bloc);await extras(modelStream,'earth');await run(earthModelSteps(T));await drawn;if(q.dead)return zone;
  const sun=sunAt(lat,lon,date),sky=weather??weatherAt(lat,lon,date),w=createEarthWalk(zone,{people:[8,13,18][level],label:()=>L('eg_lever'),dark:sun.elevation<11,jobs:zone.jobs,life:{traffic:[14,26,38][level],people:[26,46,70][level],fleet:{boats:[3,5,6][level],moored:[6,10,14][level],craft:[3,4,5][level]},hour:sun.hour,elevation:sun.elevation,weather:sky},ride:(q=>q.units[q.pick].fit?{id:q.pick,...q.units[q.pick]}:null)(G.career.motorPool())});await wait(0);if(q.dead)return zone;await run(w.life.prepare(w.player));if(q.dead)return zone;zone.stream=createEarthStream(zone);
  const stage=createEarthView(T,scene,camera,zone,{quality:QUALITY[level],renderer,sun,weather:sky,craftYaw:w.yaw,houses:w.houses,life:w.life,machine:w.machine?.rig.spec??null});q.made={w,stage,sun,sky,level,bloc:BLOCS[zone.bloc??'none']};await stage.ready(w.player,slice);if(q.dead)return zone;await stage.compile();return zone;})();
 q.done.catch(()=>{if(G.survey===q)q.drop();});return q;}
async function enterEarthZone({lat,lon,name='',bloc=null,back=null,date=new Date(),weather=null}={}){
 if(G.landing||G.fadeBusy)return {ok:false,reason:'busy'};G.landing=true;const from=G.mode;say(null,L('eg_scan'),60);let q=null;
 try{
  const [{ATTRIBUTION},,,,,,,{lineFor},{createEarthAudio}]=await earthParts();q=prepareEarth({lat,lon,name,bloc,date,weather});q.hurry=true;q.step=k=>say(null,`${L('eg_scan')} ${Math.round(k*100)} %`,60);
  const zone=await q.done;if(G.mode!==from){q.drop();G.say=null;return {ok:false,reason:'moved'};}if(!zone.ok){q.drop();audio.play('refuse');say(null,L(zone.reason==='water'?'eg_water':'eg_packed'),5);return zone;}
  const {w,stage,sun,sky,level,bloc:holder}=q.made;q.made=null;if(G.survey===q)G.survey=null;zone.name=name||zone.name;
  await cut(async()=>{clearView();G.mode='earth';G.post=null;G.walker=w;
   captureEarthRelief(zone.raw,{radius:1200,n:[129,193,257][level]});G.earth={zone,sun,stage,bloc:holder,back,credit:ATTRIBUTION,limit:0,line:lineFor,weather:sky};stage.enter();
   G.view=createGameView(T,scene,camera,w.site,{lang:()=>opt.lang,renderer,quality:QUALITY[level],walker:w,stage,devices:[w.lever],profile:G.career.profile,wardrobe:G.career.dress});
   G.earth.sound=createEarthAudio(audio.bench,zone,w.life,{line:()=>stage.line,hour:sun.hour,weather:sky});look.yaw=w.player.yaw;look.pitch=0;audio.ambience(null);hide();say(null,[zone.name,tr(holder)].filter(Boolean).join(' — '),5);});
  return {ok:true,zone};
 }catch(e){q?.drop();if(e?.name!=='EarthOffline')console.error(e);audio.play('refuse');say(null,L('eg_offline'),6);return {ok:false,reason:'offline'};}finally{G.landing=false;}
}
// V225 — What the street does to the player: a horn first, then a knock that hurts; three knocks in a row put them down, and the guards carry them back to the craft.
function earthLife(w){if(w.op){w.op.time=G.time;for(const e of w.op.events.splice(0)){G.view.event(e);rides.event(e,w.op);if(e.type==='rideShot')w.life.crowd.noise(w.op.rig.ride.x,w.op.rig.ride.z,90,'shot');else if(e.type==='rideCrash'){if(e.speed>4.5)w.life.crowd.noise(e.x,e.z,26,'crash');if(w.life.body.calm<.2){G.hurtAt=G.time;audio.play('hurt');}}else if(e.type==='vehicleLost'){audio.play('blast');say(null,L('vehicleLost'),5);}}rides.step(w.op,1/60);}
 for(const e of w.life.events){if(e.type==='hit'){G.hurtAt=G.time;audio.play('hurt');audio.play('thud',e);say(null,L(w.life.body.health<45?'el_hit2':'el_hit1'),4);}
  else if(e.type==='fall'&&!G.fadeBusy){cut(()=>{if(G.walker!==w)return;w.revive();look.yaw=w.player.yaw;look.pitch=0;say(null,L('el_carried'),6);});}else if((e.type==='dodge'||e.type==='scared')&&Math.hypot(e.who.x-w.player.x,e.who.z-w.player.z)<14&&!(G.say?.until>G.time))say(null,L(e.type==='dodge'?'el_dodge'+(1+e.who.id%2):'el_f'+(1+e.who.id%3)),2.5);}}
const earthStreet=()=>{const p=G.walker.player,q=G.earth;if(!(q.next>G.time)){q.next=G.time+.6;q.street=q.zone.streetAt(p.x,p.z)??'';}return q.street;};
const earthSheet=()=>{const q=G.earth,m=Math.floor(q.sun.hour%1*60);return [h('b',{},q.zone.name||tr(q.bloc)),q.street?h('div',{},q.street):null,h('small',{},`${q.zone.name?tr(q.bloc)+' · ':''}${String(Math.floor(q.sun.hour)).padStart(2,'0')}:${String(m).padStart(2,'0')}`),h('small',{cls:'osm',style:'display:block;margin-top:.8em;opacity:.85;font-size:.66em;max-width:30em;line-height:1.35'},q.credit)];};
function enterColony(){G.post=null;
 const v=G.career.cityView(),life=G.career.colonyLife(),late=life.hour>=21||life.hour<6,sky=late?'solnight':life.hour<8?'soldawn':life.hour<18?'solday':'dusk';clearView();G.mode='colony';const site=createColonySite(v.grid,v.progress,G.career.yard.state),yardMode=createColonyMode({G,L,opt,look,say,audio,persist,cut,reenter:enterColony,keyName,clock,h}),yard=yardMode.open(site),n=Math.min(late?3:16,v.settlers),door=c=>site.lamps.reduce((a,l)=>Math.hypot(l.x-c.x,l.z-c.z)<Math.hypot(a.x-c.x,a.z-c.z)?l:a,site.lamps[0]),
  named=site.lamps.length?life.citizens.filter(c=>!(late&&!c.synthetic&&c.role!=='medic')).map((c,i)=>{const l=door(c);return {id:c.id,look:20+i*7,name:c.name,job:c.role,child:c.isChild,sex:['cit-elena','cit-amara'].includes(c.id)?'female':'male',routine:c.routine,x:l.x+1.2+(i%3)*.9,z:l.z-1.4-(i%2)*.9};}):[],people=!site.lamps.length?[]:Array.from({length:n},(_,i)=>{const l=site.lamps[(i*3)%site.lamps.length];return {id:'s'+i,look:i,x:l.x+(i%3-1)*1.6,z:l.z-1.6-(i%2)};});
 const cast=G.epi?epilogueCast(site,createNav(site)):[];
 G.walker=createWalker(site,{people:[...cast,...people,...named],fixtures:yard.fixtures});G.yard=yardMode;for(const q of G.walker.npcs)if(cast.some(c=>c.id===q.id))q.wait=1e9;G.view=createGameView(T,scene,camera,site,{lang:()=>opt.lang,renderer,sky,quality:QUALITY[opt.quality],walker:G.walker,profile:G.career.profile,wardrobe:G.career.dress,settlement:yardMode.view()});look.yaw=0;look.pitch=0;yardMode.attach(G.walker);audio.ambience('wind');hide();say(null,`${tr(WORLDS['OR-41'])} — ${clock(life.hour)}`,4);
}

// --- Descent and mission ----------------------------------------------------------------------------------------------------
const missionSky=m=>typeof m.sky==='string'?m.sky:WORLDS[m.worldId]?.sky??'night';
// From orbit to the ground in one breath: fire, clouds, then the same descent the hangar gives, never a black screen.
const hazeOf=m=>({rain:0x5b6a72,storm:0x4b5660,ash:0x8c6242,snow:0xb3c2cb,mist:0x9fb4b5,gas:0xd3a566,dusk:0xc48a5c,dust:0xa58b67,solday:0xc7b190,soldawn:0xd29a86}[missionSky(m)]??0x3a444e),hex=c=>'#'+c.toString(16).padStart(6,'0');
function cargoFlightReady(){if(G.career?.apcCargo.state.controlled){audio.play('refuse');say(null,L('cg_busy'),3);return false;}return true;}
function startEntry(){
 if(!cargoFlightReady())return;
 if(G.career.sol){const site=G.career.sol.site;clearView();G.mode='entry';prepareEarth({...site,name:tr(pointName(site))});G.entry={sim:createEntry({seed:Math.round(Math.abs(site.lat*91+site.lon*37)),wind:.35,tough:G.career.sortieOptions().perks.vehicle??1}),haze:0xa9c0d0,said:0,earth:site};G.view=createEntryView(T,scene,camera,G.entry.sim,{worldId:SOL,site,fov:opt.fov,haze:0xa9c0d0});audio.setMuffle(false);audio.ambience('space');hide();say('Zielinski',L('n_hold'),4);return;}
 const o=G.career.fieldOptions(),m=o.mission,haze=hazeOf(m);clearView();G.mode='entry';G.entry={sim:createEntry({seed:o.seed??2179,wind:.25+.5*(m.hazardIntensity??.2),tough:G.career.sortieOptions().perks.vehicle??1}),haze,said:0};G.view=createEntryView(T,scene,camera,G.entry.sim,{worldId:m.worldId,fov:opt.fov,haze});audio.setMuffle(false);audio.ambience('space');hide();say('Zielinski',L('n_hold'),4);
}
function stepEntry(dt,i){
 const e=G.entry,s=e.sim.state;if(s.done){if(e.earth){if(!e.asked&&!G.fadeBusy){e.asked=true;if(s.result.scorched)G.career.roughLanding('rough');enterEarthZone({...e.earth,name:tr(pointName(e.earth))}).then(r=>{if(r.ok)persist();else if(G.entry===e)cut(()=>{const why=G.say;G.entry=null;enterHub('C');G.say=why;},hex(e.haze));});}G.view.update(dt,G.time,{shake:0});return;}if(!G.fadeBusy){const r=s.result;cut(()=>{G.entry=null;if(r.scorched)G.career.roughLanding('rough');startApproach(r.drift);if(r.scorched)say('Zielinski',L('n_burnt'),4);},hex(e.haze));}return;}
 e.sim.step(dt,{side:-(i.side||0),up:i.forward||0});if(s.heat>.1)audio.play('engine',.4+s.heat*1.5);if(s.off>1&&s.heat>.2){G.hurtAt=G.time-.35;audio.play('alarm');}audio.tension(s.heat*.7);if(!e.said&&s.k>.86){e.said=1;audio.ambience('wind');say('Zielinski',L('n_clouds'),3);}G.view.update(dt,G.time,{shake:opt.shake});
}
function startApproach(drift=null){
 if(!cargoFlightReady())return;
 const plan=G.career.dispatch.review();if(plan&&!plan.prepared){say(null,L('ds_manifest'),4);return;}
 const o=G.career.fieldOptions(),m=o.mission,dock=['ship','station'].includes(m.env)||missionSky(m)==='space';clearView();G.mode='approach';
 const a=createApproach({mode:dock?'dock':'descent',seed:o.seed??2179,wind:.25+.5*(m.hazardIntensity??.2),drift});G.approach={sim:a,mission:m,opts:o,group:null,at:null,done:0};
 if(dock){const g=buildDock(T,{color:WORLDS[m.worldId]?.color??0x7c93a3,seed:(o.seed??2179)%97});const lamp=new T.SpotLight(0xffffff,900,130,.34,.6,1.6);lamp.position.set(0,0,0);camera.add(lamp);camera.add(lamp.target);lamp.target.position.set(0,0,-10);G.approach.lamp=lamp;scene.add(g);G.approach.group=g;G.approach.at=g.userData.dockTarget;scene.background=new T.Color(0x010204);scene.environmentIntensity=.35;audio.ambience('space');}
 else{const site=createMissionSite(m,o.seed??2179);G.view=createGameView(T,scene,camera,site,{lang:()=>opt.lang,renderer,sky:missionSky(m),hazard:m.hazard,quality:QUALITY[opt.quality]*.9,walker:createWalker(site),profile:G.career.profile,wardrobe:G.career.dress});G.approach.at=approachLandingPoint(site);if(G.view.site.root.userData.arrivalDropship)G.view.site.root.userData.arrivalDropship.visible=false;if(site.env==='surface'||site.indoor){const g=buildLowland(T,{color:G.view.site.land,...G.approach.at,seed:(o.seed??2179)%9});scene.add(g);G.approach.group=g;}G.approach.fog=scene.fog?{near:scene.fog.near,far:scene.fog.far}:null;audio.ambience('wind');}
 // Cockpit frame, fixed to the eye.
 const ck=buildCockpit(T);camera.add(ck);G.approach.cockpit=ck;G.approach.flight=createDropshipFlightView(T,scene,camera,ck,G.approach.at??undefined);cargo.startFlight(G.approach.flight,o);G.approach.flight.update(0,a.state,{third:opt.third});cargo.sync();if(G.approach.lamp){const f=G.approach.flight.frame,l=G.approach.lamp;G.approach.flight.lightFrame.add(l,l.target);l.position.set(...f.eye);l.target.position.set(f.eye[0],f.eye[1],f.eye[2]+10);}hide();say(CREW.zielinski.name.split(' ')[1],L('brakeHint'),5);
}
function endApproach(){const a=G.approach;if(!a)return;cargo.clear();a.flight?.dispose();camera.remove(a.cockpit);if(a.lamp){a.lamp.removeFromParent();a.lamp.target.removeFromParent();a.lamp.dispose?.();}if(a.group){disposeApproachGeometry(a.group);scene.background=null;}G.approach=null;}
function stepApproach(dt,i){
 const a=G.approach,s=a.sim.state,wasDone=s.done;
 if(!s.done){if(query.has('qa'))a.sim.setAuto();a.sim.step(dt,{side:-(i.side||0),up:i.forward||0,brake:keys.has('Space')||i.jump||i.fire||touch.held.has('Mouse0')?1:0});audio.play('engine',Math.min(1.4,s.speed/50));}
 a.group?.userData.step?.(G.time);const jig=opt.shake?Math.sin(G.time*31)*.05*(s.mode==='descent'?1:.2):0;
 a.flight.update(dt,s,{third:opt.third,jitter:jig});
 if(s.mode!=='dock'){if(scene.fog&&a.fog){scene.fog.near=a.fog.near+s.range*.25;scene.fog.far=a.fog.far+s.range*.95;}G.view.site.update(dt,camera.position);}
 if(s.done&&!wasDone){audio.play('thud');say(null,L('l_'+s.result.quality),3);}
 if(s.done){a.done+=dt;if(a.done>1.5&&!G.fadeBusy)cut(()=>{const p=a.flight.root.position,o=s.mode==='descent'&&a.mission.env==='surface'?{...a.opts,landingPose:{x:p.x,y:p.y,z:p.z}}:a.opts,r=s.result;endApproach();startField(o,r);},s.mode==='descent'?hex(hazeOf(a.mission)):'#000');}
}
function clawHud(op){
 const claws=op.claws;
 if(!claws)return [h('b',{},'P-5000'),h('div',{},L('ld_claws')),h('small',{},L('ld_controls'))];
 const labels=opt.lang==='en'?['L','R']:['G','D'],c=loaderCodes(opt);
 return [h('b',{},'P-5000'),
  h('div',{},['l','r'].map((k,i)=>labels[i]+' '+Math.round(claws.pose(k).gap*100)+' cm').join('   /   ')),
  h('small',{},['L','R'].map(k=>[keyName(c.get('close'+k)),keyName(c.get('open'+k))].join('/')).join(' · ')+'   ↔   '+L('ld_claws'))];
}
function weaponHud(op,w,a,action,profile,heat,detail){
 if(op.player.unarmed)return [h('b',{},L('handFree')),h('small',{},keyName('KeyE')+' · '+L('p_recoverWeapon'))];
 if(op.player.holstered)return [h('b',{},L('handFree')),h('small',{},keyName('KeyL')+' · '+L('kHolster'))];
 const gauge=detail.feed??op.ammoReading,g=op.arsenal;
 const value=action?.action==='check'&&!gauge.exact?'■'.repeat(gauge.quarters)+'·'.repeat(4-gauge.quarters):String(gauge.count);
 const service=action?.action==='inspect'?g.service():null;
 const line=detail.extra;
 return [
  h('b',{},!profile.ranged?'—':op.player.reloading>0&&action?.step!==3?'…':value),
  h('div',{},WEAPON_NAMES[w]+(profile.ranged?'  /  '+(a.reserve[w]??0):'')),
  h('small',{},[line,L('kFlare')+' '+a.flares,op.player.turrets?L('turretKit'):''].filter(Boolean).join(' · ')),
  gauge.absent?h('div',{},L('emptyFeed')+(gauge.chamber?' · '+gauge.chamber+' '+L('inChamber'):'')):null,
  service&&detail.hint?h('small',{},detail.hint):null,
  detail.charge!=null?h('div',{},L('focusArm')+' '+detail.charge+' %',bar(detail.charge)):null,
  detail.locked?h('small',{},L('targetTag')):null,
  profile.thermal?h('div',{},g.hot?L('gunHot'):'ΔT   '+heat+' %',bar(heat)):null,
  op.optic?.switchable?h('small',{},(touchDevice?L('kOptic'):keyName('Mouse1'))+' · ×'+op.optic.zoom):null,
  profile.smart&&op.smartMount?h('small',{},keyName('AltLeft')+' · '+L('sg_'+op.smartMount.state)):null,
  profile.smart&&!op.hms?h('small',{},L(op.sight.equipped?'sg_'+op.sight.state:'noHeadset')):null,
  service?h('div',{},'XP '+service.xp+'  ·  '+(opt.lang==='en'?'Wear ':'Usure ')+Math.round(service.wear)+' %'):null,
  action?.action==='check'?h('small',{},L('kAmmoCheck')+' · '+(gauge.absent?'—':gauge.capacity)):null
 ];
}
function startField(options=null,landing=null){
 const o=options??G.career.fieldOptions(),m=o.mission;clearView();G.mode='field';G.op=createFieldOperation(o);if(landing)G.career.roughLanding(landing.quality);if(landing?.damage){G.op.player.health=Math.max(20,G.op.player.health-landing.damage);}
 if(m.dispatch&&!o.resume){G.career.recordCheckpoint(G.op.checkpoint());persist();}
 G.view=createGameView(T,scene,camera,G.op.site,{lang:()=>opt.lang,renderer,sky:missionSky(m),hazard:m.hazard,quality:QUALITY[opt.quality],profile:G.career.profile,wardrobe:o.wardrobe??G.career.dress,op:G.op});if(query.has('auto'))G.auto=createAutopilot(G.op,{immortal:true});
 cargo.enterField(G.op,G.view,o);combatReview.begin(o);look.yaw=G.op.player.yaw;look.pitch=0;audio.setMuffle(G.op.site.airless||G.op.site.underwater);audio.ambience(G.op.environment.kind!=='clear'?null:m.env==='surface'?(['rain','storm'].includes(missionSky(m))?'rain':'wind'):'dark');hide();say(tr(m),o.ride===false&&!o.m577Cargo&&!o.resume?.m577Cargo?`${brief(m)} ${L('vh_none')}`:brief(m),7);
}
const objText=()=>{if(G.op.dispatch)return distressStatus(G.op,opt.lang);const o=G.op.objective;return o?tr(o)+(o.stage==='hh_medlab'&&G.op.specimens.length?` · ${G.op.specimens.filter(q=>q.recorded).length} / ${G.op.specimens.length}`:''):L('extract');};
const SV=createSurvivalMode({hud,canvas,audio,opt,L,h,bar});
const mateName=id=>G.op?.mates.find(m=>m.id===id)?.name??id;
function fieldEvents(){
 const op=G.op,p=op.player,events=op.drain();
 if(op.dispatch&&op.status==='active'&&events.some(e=>['joined','civilianLost','civilianSafe','supply'].includes(e.type))){G.career.recordCheckpoint(op.checkpoint());persist();}
 shotAudio(audio,op,events,{sealed:G.view.sealed});
 audio.weather.update(op,events,{calm:opt.calm});
 const outsideSound=(event,source)=>{if(!op.site.airless)audio.play(event,source);};
 for(const e of events){
  G.view.event(e);SV.event(e,say,mateName);squadPanel.event(e);if(op.rig&&rides.event(e,op))continue;
  switch(e.type){
   case'keypad':case'grip':tactile.sound(e);break;
   case'hatch':audio.play('door',e);break;
   case'plate':if(e.after<45)say(null,plateAlert(e,opt.lang),2.6);break;
   case'sight':audio.play(op.hms?'ok':'refuse');say(null,L('sg_'+e.state),2);break;
   case'optic':audio.play('panel');say(null,L('kOptic')+' · ×'+e.zoom,1.2);break;
   case'trackerPing':case'fixtureSound':audio.play(e.type,e);break;
   case'rangeFault':audio.play('refuse');say(null,opt.lang==='en'?'Protected target · −125':'Cible protégée · −125',1.8);break;
   case'dock':audio.play(e.done?'ok':'jacked',e);break;
   case'lamp':audio.play('panel');say(null,L('kTorch')+' · '+Math.ceil(op.light.charge)+' %',1.3);break;
   case'blackout':audio.play('refuse');say(null,L('lowCell'),1.8);break;
   case'weaponDrop':say(null,L('armDropped')+' · '+WEAPON_NAMES[e.weapon],1.6);break;
   case'weaponRecovered':say(null,L('armRecovered')+' · '+WEAPON_NAMES[e.weapon],1.6);break;
   case'smartgunMode':audio.play('panel');break;
   case'weaponBlocked':say(null,L(e.reason==='hot'?'gunHot':e.reason==='safe'?'gunSafe':'gunMissing'),1.25);break;
   case'magRecovered':say(null,L('magRecovered')+' · '+e.rounds,1.8);break;
   case'shot':if(e.hit)G.hitAt=G.time;break;
   case'sentryInterrupted':say(null,L('ua_interrupted'),2);break;case'sentryRefused':audio.play('refuse');say(null,L('ua_refused_'+e.reason),2);break;case'turretRefused':audio.play('refuse');say(null,L('sentry_blocked'),2);break;case'empty':say(null,L('emptyMag'),1.2);break;case'hurt':G.hurtAt=G.time;audio.play('hurt');break;case'slide':case'door':outsideSound('door',e.x!==undefined?e:null);break;
   case'vent':case'ventIn':outsideSound('vent',e);if(e.type==='vent')say(null,L('vent'),2.4);break;case'contact':outsideSound('screech',op.enemies.find(q=>q.kind===e.kind&&q.visible)??p);break;case'kill':if(!e.target)outsideSound(e.kind==='joe'?'plate':['merc','pirate'].includes(e.kind)?'kit':'screech',e);break;case'flare':audio.play('flare');break;
   case'distress':audio.play(e.what==='overload'?'refuse':e.what==='alarm'?'alarm':'ok');say(null,distressEvent(e,opt.lang),4);break;
   case'objective':audio.play('ok');say(null,objText(),4);break;case'done':G.career.recordCheckpoint(op.checkpoint());persist();break;case'checkpoint':if(op.dispatch?.phase==='extracted')break;if(['distress','prisoner','squad','keypad','leaf','weaponDrop','optic','light','dock','plate','sight'].includes(e.reason)){G.career.recordCheckpoint(op.checkpoint());persist();}else if(e.reason==='specimen'||e.reason==='instrument'||e.reason==='sentry'||e.reason==='smartgun'||e.reason==='supply'||e.reason==='magazine'){G.career.recordCheckpoint(op.checkpoint());persist();audio.play('ok');}break;case'extract':audio.play('ok');say(op.environment.radioBlocked?null:'Zielinski',L('extract'),5);break;
   case'mateDown':say(null,`${mateName(e.id)} ${L('mateDown')}`,4);break;case'mateUp':say(null,`${mateName(e.id)} ${L('mateUp')}`,3);break;case'joined':say(null,L('joined'),4);break;case'civilianLost':say(null,L('civLost'),4);break;case'civilianSafe':say(null,L('civSafe'),2);break;case'supply':audio.play('reload');say(null,L('supplied'),2);break;case'vehicleLost':say(null,L('vehicleLost'),3);break;case'order':say(null,L(e.order),1.6);break;case'latched':audio.play('hissing',p);break;
   case'egg':outsideSound('egg',e);if(Math.hypot(e.x-p.x,e.z-p.z)<9)say(null,L('eggOpen'),1.8);break;case'eggDead':outsideSound('hurt');break;case'birth':outsideSound('screech',e);say(null,L('birthE'),3);break;case'drop':outsideSound('thud');outsideSound('screech',e);say(null,L('dropE'),1.4);break;case'freedHost':say(null,L(e.infected?'hostSick':'hostFree'),4);break;case'trace':{audio.play('panel',e);const q=tracesFor(op.mission),r=q[e.index],n=op.traces.filter(k=>k.read).length;say(`${L('tr_all')} ${n} / 3`,opt.lang==='en'?r[2]:r[1],5);if(e.solved){const c=q[3];setTimeout(()=>{if(G.mode==='field'&&G.op===op){audio.play('ok');say(null,opt.lang==='en'?c[2]:c[1],6);}},5200);}break;}case'rush':outsideSound('screech',e);say(null,L('tr_rush'),2.6);break;case'loot':audio.play('ok');say(null,L(e.kind==='ammo'?'gotAmmo':e.kind==='med'?'gotMed':'gotIntel'),2.4);break;case'patched':say(null,`${mateName(e.id)} ${L('patched')}`,2.6);break;case'tasked':say(null,`${mateName(e.id)} ${L('taskedE')}`,2.6);break;
   case'grid':audio.play(e.ok?'panel':'refuse',e);say(null,!e.ok?L('gr_low'):e.on?L('gr_'+e.circuit):e.circuit==='lights'?L('gr_dark'):`${pair(GRID_NAMES[e.circuit])} — ${L('gr_off')}`,3.4);break;case'ram':audio.play('thud',e);break;
   case'enemyCall':case'breakFree':case'surrender':case'ceilingRush':{
    const reply=enemyCall(e,opt.lang),urgent=!reply?.speaker||['smoke','flash','hold'].includes(e.line);
    if(reply&&(urgent||!G.say||G.say.until-G.time<.6))say(reply.speaker,reply.text,2.4);
    if(e.radio)audio.play('intercept');else outsideSound(e.type==='ceilingRush'?'vent':e.type==='enemyCall'?'suitCall':'kit',e);
    break;
   }
   case'casteCue':{
    const reply=enemyCall(e,opt.lang);if(reply)say(null,reply.text,1.52);
    outsideSound(e.machine?'kit':e.line==='crest'?'thud':'screech',e);break;
   }
   case'hiveCry':outsideSound('screech',e);break;
   case'synthHit':outsideSound('plate',e);break;
   case'enemyCanister':outsideSound(e.kind==='flash'?'flashCharge':'smokeCharge',e);break;
   case'weather':if(e.phase==='depressurize'||e.phase==='pressurize')audio.setMuffle(op.site.airless||op.site.underwater);break;
   case'gravity':audio.play('thud');say(null,L(e.on?'g_back':'g_gone'),2.4);break;case'bead':audio.play('hurt');break;
   case'panel':audio.play(e.what==='pressed'?'panel':e.what==='turning'?'crank':'jacked',e);break;case'device':audio.play('done_'+e.kind,e);break;
   case'choice':sheet(L('decide'),h('p',{},objText()),e.options.map(([v,fr,en])=>btn(opt.lang==='en'?en:fr,()=>{op.choose(v);hide();})),560,null);break;
   case'complete':case'failed':audio.play(e.type==='complete'?'ok':'thud');setTimeout(()=>{if(G.op===op)debrief(op.result());},e.type==='complete'?500:1800);break;default:}
 }
}
function debrief(r){
 if(G.mode!=='field')return;combatReview.finish();G.mode='debrief';
 if(G.recording)return horizon.records.debrief(r);
 if(G.exercise){
  if(r.course)return rangeReport({h,btn,sheet,lang:opt.lang,result:r,entry:G.exercise,back:leaveRange,review:combatReview.button()});
  sheet(L('storesScore'),[h('h2',{},r.kills+' / 6'),h('p',{},L('accuracy')+' '+(r.shots?Math.round(r.hits/r.shots*100):0)+' % · '+r.seconds+' s')],
   [btn(L('storesBack'),leaveRange,{cls:'main'}),combatReview.button()],460,leaveRange);return;
 }
 const cp=S().op,m=G.op.mission;
 if(G.career.mortal(r)){G.career.finish(r);G.career.end(r);persist();endedScreen();return;}
 if(!r.ok&&cp){show('panel',h('section',{cls:'sheet',style:'--w:480px'},h('header',{},h('h2',{},L('failure'))),h('div',{cls:'body'},h('p',{},L(r.reason==='ds_missed'?'ds_missed':r.reason==='latched'?'latched':'killed'))),h('footer',{},btn(L('retry'),()=>{hide();cut(()=>startField(),undefined,'field');},{cls:'main'}),btn(L('backShip'),()=>closeOp(r)))));return;}closeOp(r);
}
function closeOp(r){
 cargo.finish(G.op);const out=G.career.finish(r);persist();if(out.promoted)audio.play('ok');
 const rows=[[L('time'),`${Math.floor(r.seconds/60)} min ${r.seconds%60} s`],[L('kills'),r.kills],[L('accuracy'),r.shots?Math.round(r.hits/r.shots*100)+' %':'—'],r.civiliansSaved||r.civiliansLost?[L('savedC'),`${r.civiliansSaved} / ${r.civiliansSaved+r.civiliansLost}`]:null,out.salvage?[L('vh_salvage'),`+${out.salvage} ${L('req')}`]:null,out.solved?[L('tr_all'),`+${out.solved} ${L('req')}`]:null,out.reward?[L('reward'),`${out.reward} ${L(out.currency==='uscm_req'?'req':'credits_')}`]:null].filter(Boolean);
 if(out.dispatch)rows.push(...distressReport(out.dispatch,opt.lang));
 rows.push(...weatherReport(r.environment,opt.lang),...encounterReport(r.encounters,opt.lang));
 // The report waits on the briefing glass and passes once before the eyes; nothing has to be closed.
 const notes=[out.find?tr(out.find):null,...(out.medals??[]).map(d=>`${L('awarded')} : ${tr(d)}`),...(out.lost??[]).map(n=>`${n} — ${L('lostRec')}`),out.promoted?`${L('promoted')} : ${tr({fr:S().rankFr,en:S().rankEn})}`:null].filter(Boolean);
 if(out.ending){ending(out.ending);return;}hide();cut(()=>{enterHub(sealed(G.career)?'D':r.squadHurt.length||!r.ok?'B':'C');if(sealed(G.career))setTimeout(()=>{if(G.mode==='hub')say(CREW.marceau.name,L('sv_sealed'),6);},6600);G.say=null;G.report={ok:r.ok,title:tr(out.mission),why:r.ok?null:L(r.reason==='ds_missed'?'ds_missed':r.reason==='latched'?'latched':'killed'),rows,notes,until:G.time+16};setTimeout(()=>{if(G.mode==='hub')say(CREW.lindholm.name,L(r.ok?'reportOk':'reportKo'),5);},1400);});
}
const endingOf=e=>ENDINGS[e?.branch]??ENDINGS.frontier_free;
async function ending(e){ui.className='';G.mode='cards';const x=endingOf(e);await cards([L('endingTitle'),pair(x[0]),...pair(x[1]).split(/(?<=\.) /)],{seconds:5});await cut(()=>G.career.epilogue()?enterEpilogue():enterHub('A'));}
// Six months later, on foot, in the town the player built.
function enterEpilogue(){G.epi=new Set();enterColony();}
async function leaveEpilogue(){const x=endingOf(G.career.epilogue());G.epi=null;G.career.epilogue('walked');persist();await cut(()=>{});G.mode='cards';await cards(opt.lang==='en'?[pair(x[0]),'VESTA-6 has a new list of coordinates.','You are on it.']:[pair(x[0]),'Le VESTA-6 a une nouvelle liste de coordonnées.','Vous êtes dessus.'],{seconds:3.4});await cut(()=>enterHub('A'));}

// --- HUD ----------------------------------------------------------------------------------------------------------------------
const cache={};const put=(id,key,make)=>{if(cache[id]===key)return;cache[id]=key;$(id).replaceChildren(...[make()].flat(9).filter(Boolean));};
function drawTracker(){
 const c=$('trk'),op=G.op,p=op.player;
 const visible=p.tracker&&(opt.third||opt.screenM314)||p.vehicle||p.loader;
 c.style.display=visible?'block':'none';c.style.opacity='1';
 if(!visible&&!p.tracker)return '';
 const b=op.sensor;
 if(visible)drawMotionTracker(c,b.contacts,p.yaw,op.time,b.rangeM,b,opt.calm);
 if(!p.tracker)return '';
 const caption=b.jammed?L('m314loss'):b.bearing?
  L('m314'+b.bearing)+(b.nearestM===null?' · '+L('m314noise'):' · '+b.nearestM.toFixed(1)+' m'):
  L(b.interference?'m314noise':'m314clear');
 return {caption,scale:(b.interference?'RF':b.rangeM+' m')+' · '+Math.ceil(b.charge)+' %'};
}

const v3=new T.Vector3();
function updateHud(){
 if(!hud.classList.contains('on'))return;const f=G.mode==='field',op=G.op;equipment.update();updateInstruments(hud,f?op:null,opt.lang);
 const fly=G.mode==='orbit'?G.orbit:null,walk=G.mode==='eva'?G.eva:null;$('trk').style.visibility=f||fly?'visible':'hidden';$('aim').style.display=f&&op.armed&&!op.player.unarmed&&!op.player.holstered&&(!op.player.tracker||op.presentation.aux&&op.presentation.ready)&&!op.player.welding&&!G.view?.opticView?.active||fly?'block':G.mode==='approach'?'block':'none';$('aim').classList.toggle('hit',G.time-G.hitAt<.12);$('hit').style.opacity=f?Math.max(0,.75-(G.time-(G.hurtAt??-9))*1.6,op.player.health<30?.35+.12*Math.sin(G.time*5):0):fly?Math.max(0,.75-(G.time-(G.hurtAt??-9))*1.6,fly.player.hull<30?.35+.12*Math.sin(G.time*5):0):walk?Math.max(0,.75-(G.time-(G.hurtAt??-9))*1.6,walk.player.suit<30?.35+.12*Math.sin(G.time*5):0):G.mode==='earth'&&G.walker?.life?Math.max(0,.75-(G.time-(G.hurtAt??-9))*1.6,G.walker.life.body.health<35?.3+.1*Math.sin(G.time*5):0):0;
 const s=G.say&&G.say.until>G.time&&(opt.subs||!G.say.who||opt.lang==='en'||!opt.volume||!watchMode.dispatch.current)?G.say:null;put('say',s?s.text+(s.who??''):'',()=>s?h('span',{},s.who?h('b',{},s.who+' : '):null,s.text):null);
 let mark=null,prompt=null,prog=0,spot=null,triggerLabel=null;
 if(f){
  const p=op.player,a=op.arsenal.state,m=op.waypoint,d=m?Math.hypot(m.x-p.x,m.z-p.z):0,detector=drawTracker();
  const hold=op.holdLeft>0&&op.objective?.type==='hold'?`${L('holdFor')} ${Math.ceil(op.holdLeft)} s`:op.objective?.type==='seize'?`${L(p.contested?'contested':p.holding?'taking':'standIn')} ${Math.floor(op.seized)} %`:'';
  const course=op.course,range=course?courseHud(op,course,opt.lang,keyName,objText()):null;
  const progress=range?.progress??(op.dispatch?op.dispatch.phase==='complex_exploration'?'S'+(op.objectiveIndex+1)+' / 6':'4 / 4':Math.min(op.objectiveIndex+1,op.mission.objectives.length)+' / '+op.mission.objectives.length);
  const title=range?.title??objText(),weather=weatherReading(op,opt.lang);
  put('obj',title+hold+progress+opt.lang+weather?.title+weather?.colour,()=>[
   h('b',{},title),hold?h('span',{},hold):null,h('small',{},' '+progress),
   weather?h('small',{'data-weather':op.environment.kind,style:'margin-left:.55em;padding:.1em .33em;background:#091411b8;color:'+weather.colour},weather.title):null]);
  const light=op.light,lowCell=light.charge<15?Math.ceil(light.charge):null;
  const air=Math.ceil(op.airQuality),env=op.site.airless||op.site.underwater||p.oxygen<99.99?['oxy',p.oxygen]:p.suit<99?['suit',p.suit]:null;
  put('vit',[p.health|0,p.armor|0,p.medkits,env?.[0],env?.[1]|0,air,lowCell,light.interference,opt.lang,SV.key(op)].join(),()=>[SV.figure(op),h('div',{cls:'row sp'},h('span',{},L('health')),h('span',{},`${Math.ceil(p.health)}`)),bar(p.health),h('div',{cls:'row sp'},h('span',{},L('armor')),h('span',{},`${Math.ceil(p.armor)}`)),env?[h('div',{cls:'row sp'},h('span',{},L(env[0])),h('span',{},`${Math.ceil(env[1])}`)),bar(env[1])]:null,air<100?[h('div',{cls:'row sp'},h('span',{},L('airQuality')),h('span',{},air+' %')),bar(air),
    air<36?h('small',{style:'color:var(--amber)'},L('dangerAir')):null]:null,
    light.interference||lowCell!==null?h('small',{style:'color:var(--amber)'},light.interference?'EMP · '+L('interruptedLink'):L('kTorch')+' · '+lowCell+' %'):null,h('div',{cls:'row sp'},h('span',{},L('dressings')),h('span',{},`${p.medkits}`))]);
  const w=a.activeWeapon,handling=op.handling,weapon=armProfile(w),heat=op.arsenal.heat|0,detail=readArms(op,opt.lang,keyName);
  put('gun',[w,detail.signature,op.optic?.zoom,handling?.action,handling?.step,heat,p.holstered,p.unarmed,op.smartMount?.state,op.hms,op.sight.state,a.loaded.m240_incinerator,a.loaded[w],a.reserve[w],a.grenades30mm,a.flares,p.reloading>0,p.vehicle&&(op.rig?rides.signature(op):p.seat),p.loader,p.loader&&op.claws&&Math.round(op.claws.s.l.jaw*50),p.loader&&op.claws&&Math.round(op.claws.s.r.jaw*50),p.tracker,detector.caption,detector.scale,Boolean(p.welding),p.welding?Math.ceil(a.welderFuelPct):0,op.armed,p.turrets,opt.lang].join(),()=>p.tracker?[h('b',{cls:'m314-charge'},'M314 · '+detector.scale),h('div',{},detector.caption),h('small',{},op.presentation.aux?WEAPON_NAMES[w]+' · '+a.loaded[w]:`${keyName('KeyM')} — ${L('kTracker')}`)]:p.welding?[h('b',{},L(p.welding.cut?'p_cut':'p_weld')),h('div',{},`${Math.ceil(a.welderFuelPct)} %`)]:p.loader?clawHud(op):!op.armed?null:p.vehicle&&op.rig?[h('b',{},rides.corner(op)[0]),h('div',{},rides.corner(op)[1]),h('small',{},`${keyName('KeyB')} — ${L('seatNext')}`)]:p.vehicle?[h('b',{},'M577'),h('div',{},L('seat_'+p.seat)),h('small',{},`${keyName('KeyB')} — ${L('seatNext')}`)]:weaponHud(op,w,a,handling,weapon,heat,detail));
  squadPanel.hud(op);
  if(p.prompt){prompt=p.prompt.startsWith('ds_')?L(p.prompt):contactPrompt(p.prompt,opt.lang)||(p.device?p.device.gravity?L(op.site.zeroG?'g_on':'g_off'):p.device.circuit?`${op.grid.circuits[p.device.circuit]?L('gr_cut'):L('gr_feed')} ${pair(GRID_NAMES[p.device.circuit])} (${op.grid.powerUsed}/${op.grid.powerBudget})`:p.device.kind==='lever'?(opt.lang==='en'?p.device.en:p.device.fr):L('w_'+p.device.kind):L(/^(vh|ds)_/.test(p.prompt)?p.prompt:'p_'+p.prompt));if(p.prompt==='revive')prompt+=`   ${keyName('KeyQ')} : ${L(op.body.s.drag?'sv_drop':'sv_drag').toLowerCase()}`;spot=p.device?{x:p.device.x,z:p.device.z,y:op.site.ground(p.device.x,p.device.z)+DEVICE_HEIGHT[p.device.kind]}:p.prompt==='wellUp'||p.prompt==='wellDown'?{x:p.well.x,z:p.well.z,y:p.prompt==='wellUp'?2.75:.35}:p.point??p.panel?.panel??null;if(p.use>0&&p.well&&/^well/.test(p.prompt))audio.play('work_wheel');if(p.device&&p.use>0&&p.reach>0)audio.play(p.device.kind==='seam'?'weld':'work_'+p.device.kind);prog=p.prompt==='latched'?1-Math.max(0,p.latched.need)/12:p.useNeed?p.use/p.useNeed:0;}else mark=m;
  if(p.prompt==='cell_ready'){
   const d=op.dock;
   prompt+=' · '+Math.ceil(d.light)+' / '+Math.ceil(d.tracker)+' %';
  }
  if(p.prompt==='recoverWeapon'&&p.groundItem){
   const q=p.groundItem,rounds=op.arsenal.rounds(q.weapon);
   prompt=L('p_recoverWeapon')+' · '+WEAPON_NAMES[q.weapon]+(armProfile(q.weapon).ranged?' · '+rounds:'');
   spot={x:q.x,y:q.y+.14,z:q.z};prog=0;
  }
  if(course?.job&&!prompt){
   const q=course.job.target;
   spot={x:q.x,y:q.r?.08:q.y===undefined?1.32:(q.y??0)+1.15,z:q.z};
   mark={...spot,h:spot.y};
  }
  if(detail.tool&&(!prompt||detail.tool.active||['cut','weldDoor','door','free','cocoon','crankDoor'].includes(p.prompt))){
   const {at,label,progress}=detail.tool;
   prompt=triggerLabel=label;spot={x:at[0],y:at[1],z:at[2]};prog=progress;mark=null;
  }
  if(p.prompt==='keypad')prompt=L('p_keypad');
  if(!triggerLabel&&p.device?.doorId&&p.prompt==='cut')prompt=L('p_cut');
  if(G.view?.cameras?.focus(p)){prompt=G.view.cameras.prompt();spot=G.view.cameras.at;prog=0;mark=null;}
  const loadPrompt=cargo.prompt();if(loadPrompt){prompt=loadPrompt.text;spot=loadPrompt.point;prog=loadPrompt.progress;mark=null;}
  if(p.health<35)audio.play('heart');
 }else if(G.mode==='approach'){const s2=G.approach?.sim.state;if(s2)put('obj',[s2.range|0,s2.speed|0,s2.x|0,opt.lang].join(),()=>[h('b',{},tr(G.approach.mission)),h('dl',{style:'max-width:240px'},[[L(s2.mode==='dock'?'range':'altitude'),`${Math.round(s2.range)} m`],[L(s2.mode==='dock'?'closingSpeed':'verticalSpeed'),`${s2.speed.toFixed(s2.mode==='dock'?1:0)} m/s`],[L('drift'),`${s2.x>0?'◀':'▶'} ${Math.abs(s2.x).toFixed(0)} m${s2.mode==='dock'?`  ${s2.y>0?'▼':'▲'} ${Math.abs(s2.y).toFixed(0)} m`:''}`]].map(([x,y])=>[h('dt',{},x),h('dd',{},y)])),h('small',{},`${keyName('KeyB')} — ${L('kView')}`)]);
  for(const k of ['vit','gun','sqd'])put(k,'',()=>null);prompt=`${keyName('Space')} · ${keyName('KeyA')} / ${keyName('KeyD')}`;}
 else if(G.mode==='voyage'){for(const k of ['obj','vit','gun','sqd'])put(k,'',()=>null);}
 else if(fly){const p=fly.player,t=p.target,q=t?fly.check(t):null,sp=Math.hypot(...p.vel);drawRadar();
  put('obj',[t?.id,t?.known,q?.range|0,opt.lang,p.tow].join(),()=>[h('b',{},t?contactName(t):tr(worldOf(fly.worldId))),t?h('dl',{style:'max-width:240px'},[[L('range'),`${Math.max(0,q?.range??fly.gap(t))|0} m`]].map(([a,b])=>[h('dt',{},a),h('dd',{},b)])):null]);
  put('vit',[p.hull|0,p.fuel|0,p.air|0,opt.lang].join(),()=>[h('div',{cls:'row sp'},h('span',{},L('hullT')),h('span',{},`${Math.ceil(p.hull)}`)),bar(p.hull),h('div',{cls:'row sp'},h('span',{},L('tankT')),h('span',{},`${Math.ceil(p.fuel)}`)),bar(p.fuel),...(p.pod?[h('div',{cls:'row sp'},h('span',{},L('v_oxygen')),h('span',{},`${Math.ceil(p.air)} s`)),bar(p.air/150*100)]:[])]);
  put('gun',[sp|0,p.heat*20|0,p.hot,p.assist,opt.lang].join(),()=>[h('b',{},String(sp|0)),h('div',{style:p.hot?'color:var(--red)':''},p.pod?h('span',{},'m/s'):h('span',{},`m/s · ${L('gunHeat')} ${Math.min(100,Math.round(p.heat*100))} %`)),h('div',{},h('small',{},`${keyName('KeyF')} — ${L(p.assist?'assistOn':'assistOff')}`))]);put('sqd','',()=>null);
  if(q){prompt=q.why?`${L(q.why==='noground'&&G.career.sol?'so_noground':'y_'+q.why)}${q.why==='fast'?` (${q.speed|0} m/s)`:''}`:L('a_'+q.act);prog=p.useNeed?p.use/p.useNeed:0;}}
 else if(G.mode==='entry'){const s=G.entry.sim.state,out=s.off>1&&!s.done;put('obj',[out,opt.lang].join(),()=>[h('b',{},L('c_corridor')),out?h('div',{style:'color:var(--red)'},L('n_out')):null]);put('vit',[s.shield|0,opt.lang].join(),()=>[h('div',{cls:'row sp'},h('span',{},L('n_shield')),h('span',{},String(Math.ceil(s.shield)))),bar(s.shield)]);put('gun','',()=>null);put('sqd','',()=>null);}
 else if(walk){const p=walk.player,t=p.target,st=walk.storm,wait=st?st.at-walk.time:0;
  put('obj',[p.nav?.id,walk.sites.filter(q=>q.done).length,st?Math.ceil(wait):'',p.safe,opt.lang].join(),()=>[h('b',{},st?wait>0?`${L('v_storm')} ${Math.ceil(wait)} s`:L('v_storm').split(' ')[0]:p.nav?pair(SHIP_SYSTEMS[p.nav.id]):L('v_all')),st?h('div',{style:`color:var(--${p.safe?'amber':'red'})`},L(p.safe?'v_hide':'v_open')):h('small',{},`${walk.sites.filter(q=>q.done).length} / ${walk.sites.length}`)]);
  put('vit',[p.oxygen|0,p.suit|0,p.gas|0,opt.lang].join(),()=>[['v_oxygen',p.oxygen],['v_suit',p.suit]].flatMap(([k,v])=>[h('div',{cls:'row sp'},h('span',{},L(k)),h('span',{},String(Math.ceil(v)))),bar(v)]));{const sp=Math.hypot(...p.vel);put('gun',[sp*10|0,p.gas|0,p.lamp,opt.lang].join(),()=>[h('b',{},sp.toFixed(1)),h('div',{style:p.gas<15?'color:var(--red)':''},`m/s · ${L('v_gas')} ${Math.ceil(p.gas)} %`)]);}put('sqd','',()=>null);
  if(t){const late=t.stage>0;prompt=L(t==='hatch'?'k_hatch':'k_'+t.kind+(t.kind==='valve'||t.kind==='breaker'?late?1:0:''));const q=t==='hatch'?(walk.hatch??HATCH).at:t.pos;spot={x:q[0],y:q[1],z:q[2]};prog=p.useNeed?p.use/p.useNeed:0;}}
 else{const goal=G.mode==='hub'?hubGoal():null;G.goal=goal;const epi=G.epi&&G.mode==='colony'?G.walker.npcs.filter(q=>CREW[q.id]):null;put('obj',(epi?'e'+G.epi.size:'')+(goal?.[2]??'')+G.deck+G.mode+(G.post??'')+(G.mode==='earth'?earthStreet():'')+opt.lang,()=>G.mode==='earth'?earthSheet():[h('b',{},epi?G.epi.size<epi.length?`${L('e_walk')} (${G.epi.size}/${epi.length})`:L('e_leave'):goal?.[2]??(G.mode==='colony'?G.post?tr(G.career.outposts().find(q=>q.id===G.post)):tr(WORLDS['OR-41']):L(G.deck==='P'&&G.career.sol?'c_haven':'deck'+G.deck)))]);if(G.yard)G.yard.hud(put);else for(const k of ['vit','gun','sqd'])put(k,'',()=>null);
  const fo=G.focus;if(fo?.type==='fixture')prog=G.walker.player.use;if(fo?.type==='airlock')prog=G.walker.airlock.progress;if(fo?.panel)spot=fo.type==='lift'?{...fo.panel,y:fo.panel.y+(G.view?.liftView?.cabin.position.y??0)*(fo.panel.inside?1:0)}:fo.panel;if(fo)prompt=fo.type==='airlock'?L('lock_'+(fo.id==='suit'&&G.walker.airlock.s.suited?'stow':fo.id)):fo.type==='grip'?L('p_grip'):fo.fx?.pad||fo.door?.pad&&!fo.door.held?L('p_keypad'):fo.type==='fixture'?verbOf(fo.fx):fo.type==='lift'?L(fo.deck?'deck'+fo.deck:'lift_'+fo.id):fo.type==='door'?L(fo.door.held>0?'p_shutDoor':'p_openDoor'):fo.type==='npc'?fo.npc.bed?`${L('talk')} ${mateOf(fo.id)}`:fo.npc.job?`${L('talk')} ${fo.npc.name}`:G.offer?.id===fo.npc.id?`${L('o_crew')} ${tr(G.offer.mission)}`:(fo.npc.look!==undefined?L('talk')+'…':`${L('talk')} ${CREW[fo.id].name.split(' ')[0]}`).replace('à…','un colon').replace('to…','a settler'):L(fo.id);
  if(goal&&goal[0]===G.deck){mark=goal[1]==='hail'?{x:3.1,z:13.4,h:2.75}:goal[1]==='orders'?{x:-2.42,z:13.7,h:2.45}:goal[3]?starAt(goal[3]):G.walker.site.stations.find(q=>q.id===goal[1]);}else if(goal)mark=G.walker.site.stations.find(q=>q.id==='lift');if(epi)mark=epi.find(q=>!G.epi.has(q.id))??G.walker.site.stations.find(q=>q.id==='leave-colony');
  // The way back shows only to whoever looks towards it.
  if(G.mode==='earth'){const q=G.walker.player;if(Math.hypot(q.x,q.z)>90&&-Math.sin(look.yaw)*q.x-Math.cos(look.yaw)*q.z>.86*Math.hypot(q.x,q.z))mark={x:0,z:0,h:9};}if(fo||G.walker.airlock?.s.suited||G.walker.lift?.inside(G.deck,G.walker.player))mark=null;}
 const rp=G.report,show3=G.mode==='hub'&&rp&&rp.until>G.time;put('rep',show3?rp.title+rp.until:'',()=>show3?[h('b',{cls:rp.ok?'':'bad'},L(rp.ok?'success':'failure')),h('strong',{},rp.title),rp.why?h('p',{},rp.why):null,h('dl',{},rp.rows.map(([a,b])=>[h('dt',{},a),h('dd',{},String(b))])),rp.notes.map(n=>h('p',{cls:'note'},n))]:null);
 // The words sit on the thing itself; the ring round the key fills as the hand works.
 const grip=tactile.grip(prompt),toolKey=!grip&&triggerLabel&&prompt===triggerLabel;
 const actKey=toolKey?(touchDevice?'◉':navigator.getGamepads?.().some(g=>g?.connected&&g.mapping==='standard')?'RT':
  actual('Mouse0')==='Mouse0'?'◉':keyName('Mouse0')):keyName(grip?'KeyZ':'KeyE');
 if(touchDevice)G.handset.update(G.mode,f?op:null,sticky,grip);
 if(grip){spot=grip.point;prompt=grip.text;prog=grip.progress;mark=null;}
 G.mark=mark;const pr=$('pr');let on=false;if(spot&&prompt){v3.set(spot.x,spot.y,spot.z).project(camera);if(v3.z<1&&Math.abs(v3.x)<.96&&Math.abs(v3.y)<.96){on=true;pr.style.left=Math.max(14,Math.min(86,v3.x*50+50))+'%';pr.style.top=Math.max(12,Math.min(70,50-v3.y*50))+'%';}}
 pr.classList.toggle('on3d',on);pr.classList.toggle('face-left',on&&v3.x>0);if(!on){pr.style.left='';pr.style.top='';}pr.style.setProperty('--k',prog);
 put('pr',(prompt??'')+actKey+(prog>0)+on+(on?'':Math.round(prog*20))+opt.layout,()=>prompt?[on?[h('i',{cls:'ring'},h('b',{},touchDevice?'':actKey)),h('span',{},prompt)]:h('div',{},G.mode==='approach'||fly&&(!fly.player.target||fly.check(fly.player.target)?.why)?null:h('kbd',{},actKey),prompt),!on&&prog>0?bar(prog,1):null]:null);
 $('dot').style.display=!f&&['hub','colony','earth'].includes(G.mode)?'block':'none';
 const mk=$('mk');if(mark){v3.set(mark.x,(G.walker??op).site.ground(mark.x,mark.z)+(mark.h??1.9),mark.z).project(camera);const behind=v3.z>1,sx=Math.max(.05,Math.min(.95,(behind?-v3.x:v3.x)*.5+.5)),sy=behind?.72:Math.max(.12,Math.min(.72,-v3.y*.5+.5)),q=f?op.player:G.walker.player;mk.style.cssText=`display:block;left:${sx*100}%;top:${sy*100}%`;mk.textContent=`${Math.round(Math.hypot(mark.x-q.x,mark.z-q.z))} m`;}else if(fly){const home=fly.contacts[0],foe=fly.contacts.filter(c=>c.kind==='raider'&&!c.done).sort((a,b)=>fly.gap(a)-fly.gap(b))[0],c=foe??fly.player.target??home,o=fly.aimAt(c).map((v,n)=>v+(foe?(c.vel[n]-fly.player.vel[n])*fly.gap(c)/760:0));v3.set(...o).project(camera);const back=v3.z>1,sx=Math.max(.05,Math.min(.95,(back?-v3.x:v3.x)*.5+.5)),sy=back?.72:Math.max(.12,Math.min(.72,-v3.y*.5+.5));mk.style.cssText=`display:block;left:${sx*100}%;top:${sy*100}%${foe?';color:var(--red)':''}`;mk.textContent=`${foe?'◎ ':''}${Math.max(0,fly.gap(c))|0} m`;}else if(G.mode==='entry'){const s=G.entry.sim.state,x=50+s.x*13,y=44+s.y*13;mk.style.cssText=`display:block;left:${x}%;top:${y}%${s.off>1?';color:var(--red)':''}`;mk.textContent='';}else if(walk&&!walk.player.target){const o=walk.player.nav?.at??(walk.hatch??HATCH).at,w=o.map((v,n)=>v-walk.player.pos[n]);v3.set(...o).project(camera);const back=v3.z>1,sx=Math.max(.05,Math.min(.95,(back?-v3.x:v3.x)*.5+.5)),sy=back?.72:Math.max(.12,Math.min(.72,-v3.y*.5+.5));mk.style.cssText=`display:block;left:${sx*100}%;top:${sy*100}%`;mk.textContent=`${Math.hypot(...w)|0} m`;}else mk.style.display='none';
}

const giveOrder=n=>{const op=G.op,p=op.player;op.command(SQUAD_ORDERS[n],{x:p.x+Math.sin(p.yaw)*9,z:p.z+Math.cos(p.yaw)*9});};
const squadPanel=createFireteamPanel({G,opt,h,btn,sheet,hide,keyName,meaning,L,pair,put,bar,say,audio,orders:SQUAD_ORDERS,giveOrder,touchDevice});
// --- Main loop ------------------------------------------------------------------------------------------------------------------
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);if(contextLost){last=now;return;}const frameStart=performance.now();const raw=(now-last)/1000;last=now;const dt=Math.min(.05,Math.max(.001,raw));if(combatReview.active){combatReview.frame(raw);return;}G.time+=dt;
 const live=!G.panel&&!G.fadeBusy;
 if(watchMode.active){
  if(!G.fadeBusy)watchMode.step(Math.max(0,raw));
  const f=watchMode.frame;
  if(f?.guide){const aide=G.walker.npcs.find(n=>n.id==='alden3');if(aide)Object.assign(aide,f.guide);}
  if(f?.kind==='hail')G.view.update(watchMode.playing?dt:0,{...f,running:!watchMode.waiting},opt.calm);
  else if(f)G.view.update(watchMode.playing?dt:0,{time:f.at,shakeOn:false,calmOn:opt.calm,watch:f,deck:'B',talking:f.voice?.speaker});
  if(G.view)draw();
  return;
 }
 if(!live&&ui.classList.contains('on'))menuPad(dt);
 if(live&&(G.mode==='space'||G.mode==='patrol')){
  const host=$(G.mode==='space'?'space-ui':'patrol-ui');
  if(host)updateInstruments(host,fieldOperator(),opt.lang);
 }
 if(live&&G.mode==='space'){const i=readInput(dt);horizon.step(Math.max(.001,Math.min(.1,raw)),i);}
 else if(live&&G.mode==='patrol'){const i=readInput(dt);flight.step(Math.max(.001,Math.min(.1,raw)),i);}
 else if(live&&['hub','colony','earth','field','approach','orbit','eva','voyage','entry'].includes(G.mode)){
  const i=readInput(dt);
  if(G.mode==='field'){
   const op=G.op,p=op.player;cargo.field(dt,i);
   if(i.order&&op.mates.length&&i.weapon!==undefined&&SQUAD_ORDERS[i.weapon]){giveOrder(i.weapon);i.weapon=undefined;i.order=false;}
   if(i.seat)i.cycle=false;const vy=op.vehicle?.yaw,seat0=p.seat;
   if((i.weapon!==undefined||i.cycle)&&!i.dropWeapon){
    const list=op.availableWeapons;
    const index=i.cycle?(list.indexOf(op.arsenal.active)+1)%list.length:i.weapon;
    if(list[index])op.switchWeapon(list[index]);
   }
   if(i.order&&(op.mates.length||op.fireteam?.skills?.present)){squadPanel.open();return;}
   if(G.view?.cameras?.focus({...p,yaw:i.yaw??p.yaw,pitch:i.pitch??p.pitch})){if(i.usePressed)audio.play(G.view.cameras.use()?'panel':'refuse');i.use=i.usePressed=false;}
   // Slow frames are cut into fixed slices so that aim, doors and creatures keep their pace.
   if(combatReview.stream)combatReview.stream.step(raw,i);
   else{let left=Math.min(.1,raw),first=true;while(left>.001&&op.status==='active'&&!p.choosing){const s=Math.min(.034,left);if(G.auto){G.auto(s);look.yaw=p.yaw;look.pitch=p.pitch;}else op.step(s,first?i:{...i,usePressed:false,reload:false,grenade:false,torch:false,heal:false,drag:false,turret:false,tracker:false,inspect:false,checkAmmo:false,holster:false,smartgunMode:false,smartgunBrace:false,toggleOptic:false,dropWeapon:false,instrument:null,sentryAction:undefined,flare:false,seat:false});left-=s;first=false;if(G.auto)break;}}
   // Inside, the head turns with the hull and cannot turn right round.
   if(op.rig&&p.vehicle&&!G.auto)rides.look(op,look,vy,seat0);
   if(p.vehicle&&!op.rig&&SEATS[p.seat]&&!G.auto){const q=SEATS[p.seat],v=op.vehicle.yaw;if(seat0!==p.seat){look.yaw=v+q.yaw;look.pitch=0;}else{const d=look.yaw+(v-vy)-(v+q.yaw);look.yaw=v+q.yaw+Math.max(-q.range,Math.min(q.range,Math.atan2(Math.sin(d),Math.cos(d))));look.pitch=Math.max(-.8,Math.min(.6,look.pitch));}p.yaw=look.yaw;p.pitch=look.pitch;}
   if(!G.auto)fieldEvents();else if(op.status!=='active'){const r=op.result();G.auto=null;debrief(r);}
   if(G.mode==='field'){SV.step(dt,G.time,op);audio.listener(p.x,p.z,p.yaw);G.stepAt+=p.moving*dt*3.5;if(G.stepAt>1.5&&!p.vehicle&&!op.site.zeroG){G.stepAt=0;audio.play('step',op.site.indoor);}if(op.rig)rides.step(op,dt);else if(p.vehicle)audio.play('engine',.5+Math.abs(op.vehicle.speed)/14);const x=op.enemies.find(e=>e.visible&&e.hp>0&&['drone','warrior','runner','queen','praetorian'].includes(e.kind));if(x&&!op.site.airless)audio.play('hissing',x);
    audio.tension(Math.min(1,op.enemies.reduce((a,e)=>a+(e.hp>0&&e.visible?.35:e.hp>0&&e.awake&&!e.hidden?.08:0),p.health<35?.3:.08)));
    G.view?.update(dt,{aim:i.aim,third:opt.third,goreOn:opt.gore,calmOn:opt.calm,shakeOn:opt.shake,fov:opt.fov,time:G.time,marker:op.objective&&['use','take','scan','weld','choice','hold','seize'].includes(op.objective.type)?op.waypoint:!op.objective?op.site.exit:null});}
  }else if(G.mode==='approach')stepApproach(dt,i);else if(G.mode==='orbit')stepOrbit(raw,i);else if(G.mode==='eva')stepEva(raw,i);else if(G.mode==='voyage')stepVoyage(dt,i);else if(G.mode==='entry')stepEntry(dt,i);
  else if(medic.live){
   const w=G.walker;w.step(dt,{});medic.sync(dt);tactile.aboard();audio.tension(.02);
   audio.listener(w.player.x,w.player.z,w.player.yaw);
   G.view.update(dt,{third:false,shakeOn:false,calmOn:opt.calm,fov:opt.fov,time:G.time});
  }else{
   if(query.has('qa')&&G.qaYaw!==undefined){look.yaw=G.qaYaw;i.yaw=G.qaYaw;}
   let w=G.walker;const lie=w.player.still>0,vy=w.op?.rig.ride.yaw,seat0=w.player.seat;w.player.reach=Math.max(0,(w.player.reach??0)-dt);w.step(dt,lie?{yaw:w.player.yaw,pitch:look.pitch}:i);if(w.heard)audio.play(w.heard.sound,w.heard.at);G.yard?.step(dt,i);if(w.op&&w.player.vehicle&&G.mode==='earth')rides.look(w.op,look,vy,seat0);
   if(w.airlock&&!w.access?.active){
    const worked=w.airlock.operate(w.player,dt,i);
    if(worked?.drill)startTraining('training-eva');
    if(w.airlock.s.phase==='exterior'){
     tactile.aboard();startEva(true);return;
    }
   }
   const arrival=w.lift?.arrival(G.deck);
   if(arrival){tactile.aboard();enterHub(arrival,w.player);w=G.walker;}
   if(lie){w.player.still=Math.max(0,w.player.still-dt);if(!w.player.still){const next=G.after;G.after=null;next?.();}}
   const done=w.work(dt,lie?{}:i);if(w.player.use>0&&i.use&&w.player.device)audio.play(w.player.device.act?.[0]==='salve'?'care_'+w.player.device.act[1]:'work_'+(['breaker','wheel','keypad','lever'].includes(w.player.device.kind)?w.player.device.kind:w.player.device.kind==='star'?'probe':'case'));if(done)handOn(done);G.focus=w.focus();audio.listener(w.player.x,w.player.z,w.player.yaw);G.stepAt+=w.player.moving*dt;if(G.stepAt>1.5){G.stepAt=0;audio.play('step',G.mode==='hub'||Boolean(w.houses?.inside(w.player.x,w.player.z)));}
   if(i.usePressed&&G.focus&&!w.access?.active){if(['fixture','grip','airlock'].includes(G.focus.type));else if(G.focus.type==='npc')talkTo(G.focus.npc);else if(G.focus.type==='door'){if(w.press())audio.play('panel',G.focus.panel);w.player.reach=.3;}else if(G.focus.type==='lift'&&w.lift){
    w.player.reach=.3;
    const r=w.lift.push(G.focus.id,G.deck,w.player,{blocked:G.deck==='D'&&sealed(G.career)&&!G.career.nextTask()});
    if(!r.ok){audio.play('refuse');say(null,L(r.reason==='sealed'?'sv_sealed':r.reason==='off'?'lift_power':'lift_locked'),3);}
   }else STATIONS[G.focus.id]?.();}
   if(G.mode==='hub'){rides.hub(dt,G.time,w,G.career);cargo.hub(dt,i,w);}
   if(G.mode==='earth'&&w.edge>.35&&G.earth.limit<G.time){G.earth.limit=G.time+9;say(null,L(w.zone.stream?.silent?'es_silent':'es_slow'),4);}
   tactile.aboard();
   audio.tension(.02);G.view?.update(dt,{third:opt.third,shakeOn:opt.shake,fov:opt.fov,time:G.time,talking:G.talk&&G.talk.until>G.time?G.talk.id:null,marker:G.mark,deck:G.focus?.type==='lift'?G.focus.deck:null,goalDeck:G.goal?.[0]??null,goalStar:G.goal?.[3]??null,token:G.token,route:G.focus?.fx?.act[0]==='course'?G.token?G.career.fleetQuote(G.token,G.focus.fx.act[1]).systems??null:routeOf(G.focus.fx.act[1]):null});
  }
  cargo.sync();updateHud();
 }else if(G.mode==='voyage'&&G.view){G.view.update(dt,G.time,G.voyage.sim.at);updateHud();
 }else if(G.mode==='title'&&G.view)G.view.update(dt,null,opt.calm||!opt.shake);
 tactile.sync();if(G.studio)G.studio.step(raw);
 // The navigation console pauses flight. Its 2D charts, pointer and pad keep
 // their own updates. Retain the last composited WebGL frame underneath it.
 const pausedSpace=G.mode==='space'&&G.panel&&!G.fadeBusy&&!G.studio;
 if(pausedSpace&&pausedSpaceView===G.view)return;
 pausedSpaceView=pausedSpace?G.view:null;
 const measure=live&&!document.hidden&&G.mode!=='watch'&&opt.adaptive;
 if(measure)chrono.start();
 try{if(G.view||G.approach||G.studio)draw();}finally{if(measure)chrono.end();}
 if(measure){
  const next=budget.observe(raw*1000,performance.now()-frameStart,chrono.poll());
  if(next.dpr!==ratio){ratio=next.dpr;renderer.setPixelRatio(ratio);}
 }
}
addEventListener('pagehide',()=>{if(G.mode==='space')horizon.save();if(G.mode==='patrol'||G.mode==='hub'||G.mode==='eva'||G.mode==='watch'&&!G.transit)persist();if(G.mode==='field'&&G.op?.status==='active'){G.career.recordCheckpoint(G.op.checkpoint());persist();}});
applyOptions();G.relabelTouch();title();
// QA and direct fixture loads have a dedicated replay action. A returning
// career bypasses the opening without touching a save owned by the other game.
if((!query.has('qa')||query.has('opening'))&&!opt.hailSeen&&listCareers(store).every(q=>q.empty))transmission(true);
requestAnimationFrame(frame);
if(query.has('qa')&&!query.has('streaming'))await extras(modelStream);
if(query.has('qa'))window.__SPEE_QA={modelStream,renderer,visuals,imageStats,budget,get chain(){return chain;},combatReview,watchMode,earthMaps,opsScreen,createScreen,hudNow:updateHud,fieldEvents,G,cargo,flight,horizon,T,F:FIG,scene,camera,draw,look,opt,enterHub,startField,startApproach,stepApproach,startOrbit,startEva,startEntry,travelTo,mapScreen,openBench,practiceBench,leaveRange,wardrobeScreen,enterColony,enterEarthZone,createCareer,hide,title,recordScreen,optionsScreen,setCareer:(c,slot='3')=>{G.career=c;G.slot=slot;}};
