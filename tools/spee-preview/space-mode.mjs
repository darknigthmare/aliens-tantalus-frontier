import {createSpaceFlight} from '../../src/spee/game/space-flight.mjs';
import {flightPermit} from '../../src/spee/game/duty-navigation.mjs';
import {createFlightRelief} from '../../src/spee/earth/flight-relief.mjs';
import {skyTarget} from '../../src/spee/game/sky-target.mjs';
import {createSpaceView} from '../../src/spee/rendering/space-view.mjs';
import {createFlightSound} from '../../src/spee/rendering/flight-sound.mjs';
import {prepareEarthMaps} from '../../src/spee/rendering/solar-maps.mjs';
import {shotAudio} from './field-readings.mjs';
import {createSpaceHUD} from './space-hud.mjs';
import {createFlightRecords} from './flight-records.mjs';
import {createSpacePanel} from './space-panel.mjs';
import {createOrbitalPanel} from './orbital-console.mjs';
import {createSpaceControls} from './space-controls.mjs';
import {asName,clockUTC,why,word,postTitle,geoTitle} from './navigation-labels.mjs';
import './space.css';
import './navigation.css';

export const FLIGHT_KEY='uscm.spee.free-flight.v1';
export function createSpaceMode(deps){
 const {T,scene,camera,renderer,opt,G,h,btn,ui,sheet,hide,title,cut,clearView,earthMaps,flight,store,show,
  optionsScreen,keyName,touchDevice,look,audio,persist,pressed,touch,clearKeys}=deps;
 const canvas=renderer.domElement,dir=new T.Vector3(),l=(a,b)=>opt.lang==='en'?b:a;
 let sim=null,hud=null,panel=null,cockpit=null,view=null,controls=null,relief=null,sound=null,duty=null;
 let autosave=0,saved=true,pending=false,guard=false;
 const records=createFlightRecords({G,opt,h,btn,sheet,cut,title,store,l,launch:deps.startField,start,save,sim:()=>sim,panel:()=>panel});
 const fr=()=>opt.lang!=='en';
 const alert=(text,bad=true)=>hud?.notify(text,G.time,bad);
 const held=(code,on)=>{if(on){pressed.add(code);touch.held.add(code);}else touch.held.delete(code);};
 const aimed=()=>{
  if(!view?.frame||sim.site||sim.s.plan)return null;
  return skyTarget(view.frame,camera.getWorldDirection(dir),view.stars);
 };
 function save(){
  if(!sim||guard)return false;
  try{
   if(duty){
    duty.relief=relief.checkpoint();
    if(G.slot&&persist()===false)throw Error('Storage unavailable');
   }else{
    const data={version:1,flight:sim.checkpoint(),relief:relief.checkpoint(),body:asName(sim.body,fr())};
    if(sim.record)records.storeFlight(data);
    else store.setItem(FLIGHT_KEY,JSON.stringify(data));
   }
   saved=true;autosave=0;return true;
  }catch{
   if(saved)alert(why('saveFull',fr()));
   saved=false;autosave=0;return false;
  }
 }
 function submit(id,arg,{quiet=false}={}){
  if(!sim)return {ok:false,reason:'inactive'};
  const r=sim.command(id,arg);
  if(!r.ok){
   if(!quiet){audio.play('refuse');alert(why(r.reason,fr()));}
  }else if(!quiet){
   if(['service','gear','lights','warp','camera','note','supply','flightDeck'].includes(id))audio.play('panel');
   if(id==='flightDeck'&&typeof arg==='string'&&['open','close','toggle'].includes(arg))reset();
   if(id==='service')alert(l('Intervention terminée','Service complete'),false);
  }
  if(id==='target'||r.ok){
   autosave=5;
   if(G.panel)save();
  }
  return r;
 }
 function menu(id=sim?.record?'records':'flight',focus){
  if(!panel||G.fadeBusy)return;
  sim.flightDeck.close();clearKeys();sound?.dispose();audio.weapons.reset();
  panel.open(id,focus);
 }
 const reset=()=>controls?.reset();
 const switchView=()=>{reset();submit('camera');};
 function display(dt=.001,force=false){
  if(!sim||guard)return;
  controls.sync();
  const f=view.update(dt,{...controls.camera(),quality:opt.quality,calm:opt.calm||!opt.shake,atmosphere:opt.atmosphere!==false,
   fov:opt.fov,time:G.time,texturePages:opt.materials!==false});
  if(!cockpit.update(f))hud.update(f,G.time,aimed,force);
  if(!G.panel)sound.update(f,sim);
 }
 function resume(){reset();display(.001,true);}
 function quit(){
  if(G.fadeBusy||guard)return;
  const close=()=>cut(title);
  if(!save()&&(!duty||G.slot)){
   panel.dispose();
   sheet(l('Sauvegarde indisponible','Save unavailable'),h('p',{},why('saveFull',fr())),
    [btn(l('Rester en vol','Stay in flight'),()=>menu(),{cls:'main'}),
     btn(l('Quitter sans sauvegarder','Quit without saving'),close,{cls:'bad'})],510,()=>menu());
  }else close();
 }
 function recover(){
  if(!sim||!duty||G.fadeBusy||guard)return;
  const result=duty.recover();
  if(!result.ok){alert(why(result.reason,fr()));menu();return;}
  guard=true;persist();
  cut(()=>flight.enter(result.patrol),undefined,'patrol');
 }
 function step(dt,i){
  if(!sim||G.panel||guard||G.fadeBusy)return;
  const had=!!sim.site,prior=sim.s.mode;
  sim.step(dt,i);
  if(had&&!sim.site)audio.weapons.reset();
  const listener=sim.site?.field.player;
  if(listener)audio.listener(listener.x,listener.z,listener.yaw);
  const events=sim.drain();
  for(const e of events){
   sound.event(e);
   if(e.key==='orbit')panel.reset();
   if(['collision','hardLanding','crash','retrieved','supplied'].includes(e.key))alert(word(e.key,fr()),!['retrieved','supplied'].includes(e.key));
   if(e.key==='landmark'&&e.action==='recorded')alert(asName(e,fr())+'  ✓',false);
   if(e.key==='testPass'||e.key==='testFail')alert(word(e.key,fr()),e.key==='testFail');
   if(e.key==='terrainLimit')alert(why('perimeter',fr()));
   if(e.key==='geology'){alert(geoTitle(e,fr()),false);autosave=5;}
   if(e.key==='postMission'){
    alert(postTitle(e,fr()),e.action==='failed'||e.action==='withdrawn');
    autosave=5;
   }
   if(e.key==='landmark'||e.type==='weaponDrop'||e.type==='weaponRecovered'||e.type==='checkpoint')autosave=5;
   if(e.type==='trackerPing'||e.type==='fixtureSound')audio.play(e.type,e);
  }
  if(sim.site){
   const cabin=sim.site.state.role!=='marine';
   shotAudio(audio,sim.site.field,events.filter(e=>!!e.type),{listener,cabin,sealed:cabin||sim.site.suits});
  }
  display(dt,prior!==sim.s.mode);
  autosave+=dt;if(autosave>=4||prior!==sim.s.mode||pending){pending=false;save();}
 }
 function dispose(){
  panel?.dispose();panel=null;cockpit?.dispose();cockpit=null;
  if(controls)canvas.removeEventListener('wheel',controls.wheel);
  if(sim){audio.weapons.reset();audio.ambience(null);}
  sound?.dispose();sound=null;hud?.dispose();hud=null;
  sim?.dispose();sim=null;relief?.dispose();relief=null;controls=null;view=null;duty=null;guard=false;
  G.space=null;document.body.classList.remove('in-space');
 }
 function mount(owned,route){
  clearView();
  G.mode='space';G.deck='C';G.say=null;G.focus=null;G.op=null;
  guard=true;autosave=0;saved=true;pending=false;
  const job=route?.resume;
  duty=owned;
  const crew=owned?null:['lindholm','mensah','marceau','deshmukh'].map(id=>({id,name:({lindholm:'Lindholm',mensah:'Mensah',marceau:'Marceau',deshmukh:'Deshmukh'})[id],hp:100}));
  const dep=owned?{profile:G.career.profile,wardrobe:G.career.dress,avp:G.career.duty.yard.avp}:null;
  relief=route.relief;
  if(owned){
   if(job)sim=owned.restore(dep);
   else{
    const r=owned.depart(dep);if(!r.ok)throw Error(r.reason);sim=r.flight;
   }
  }else sim=createSpaceFlight({systemId:'sol',bodyId:'earth',crew,recordId:route.record?.id},route?.flight??null);
  if(!owned){G.career=null;G.slot=null;}
  records.mount(route.record);
  G.space=sim;
  const paint=owned?G.career.duty.resume().paint('main'):null;
  view=G.view=createSpaceView(T,scene,camera,sim,{renderer,lang:()=>opt.lang,paint,gore:opt.gore});
  document.body.classList.add('in-space');
  controls=createSpaceControls({G,sim,look,opt,menu,send:submit,recenter:reset,changeCamera:switchView,aimed,toggleHud:()=>hud.toggle()});
  canvas.addEventListener('wheel',controls.wheel,{passive:false});
  cockpit=createOrbitalPanel({view,sim,h,btn,ui,opt,send:submit,keyName,touchDevice});
  hud=createSpaceHUD({h,btn,T,sim,ui,opt,duty,keyName,handle:controls.handle,touchDevice,touchKey:held});
  panel=createSpacePanel({h,btn,sim,ui,opt,records,keyName,view,duty,storage:!duty||!!G.slot,show,hide,save,relief,
   send:submit,leave:quit,recover,options:optionsScreen,recenter:reset,resume,refresh:()=>display(.001,true)});
  audio.ambience(null);sound=createFlightSound(audio);
  hide();guard=false;
  resume();sim.drain();save();
 }
 async function start(owned=null,data=null,resume=false){
  if(G.fadeBusy)return;
  await cut(async()=>{
   let detail;
   try{
    if(!owned||G.career.sol||G.career.duty.trial||owned.relief){
     await earthMaps();await prepareEarthMaps({quality:opt.quality});
    }
    detail=createFlightRelief({quality:opt.quality});
    if(!detail.restore(owned?owned.relief:data?.relief))throw Error('Relief');
    mount(owned,{flight:data?.flight,resume,relief:detail,record:!owned&&data?.id?data:null});
   }catch(error){
    detail?.dispose();
    guard=true;
    console.error('Flight setup',error);
    const leave=()=>cut(title);
    sheet(l('Vol indisponible','Flight unavailable'),
     h('p',{},l('Impossible de reprendre cette configuration. La sauvegarde précédente est conservée.',
      'This flight configuration cannot be resumed. The previous save was preserved.')),
     [btn(l('Menu principal','Main menu'),leave,{cls:'main'})],500,leave);
   }
  },undefined,'flight');
 }
 function begin(){
  if(G.fadeBusy||!G.patrol)return;
  const permit=flightPermit(G.patrol);
  if(!permit.ok){flight.menu();audio.play('refuse');return;}
  return start(G.career.duty.navigation);
 }
 function practice(){
  if(G.fadeBusy)return;
  let data,raw;
  try{raw=store.getItem(FLIGHT_KEY);if(raw)data=JSON.parse(raw);}catch{/* offer a fresh flight */}
  const recording=records.peek();
  if(!raw&&!recording)return start();
  const valid=data?.version===1&&data.flight?.version===1&&Number.isFinite(data.flight?.state?.stamp);
  const fresh=()=>sheet(l('Nouveau vol','New flight'),h('p',{},l('Remplacer le vol libre enregistré ? Les carrières restent intactes.',
   'Replace the saved free flight? Careers are unaffected.')),[btn(l('Remplacer','Replace'),()=>start(),{'data-new-flight':'',cls:'bad'}),btn(l('Annuler','Cancel'),practice)],500,practice);
  sheet(l('Vol libre','Free flight'),[
   h('p',{},l('Le journal du vol libre est indépendant des carrières.','Free flight has its own log, separate from careers.')),
   valid?h('h3',{},String(data.body)+' · '+clockUTC(data.flight.state.stamp)):
    raw?h('p',{},l('Sauvegarde illisible','Unreadable save')):null,
   recording?btn(l('Archives · reprendre','Resume archive')+'   /   '+String(recording.body)+' · '+clockUTC(recording.flight.state.stamp),
    ()=>records.startFrom(recording),{'data-continue-record':''}):null],
   [valid?btn(l('Reprendre','Continue'),()=>start(null,data),{'data-continue-flight':'',cls:'main'}):null,
    btn(l('Nouveau vol','New flight'),raw?fresh:()=>start(),{'data-fresh-flight':''})].filter(Boolean),550,title);
 }
 function mapInput(i,c){
  if((c.hit('Tab')||c.H(8))&&sim?.flightDeck.active){menu();return;}
  if(cockpit?.input(i,c)){
   delete i.yaw;delete i.pitch;look.yaw=look.pitch=0;return;
  }
  if(c.hit('KeyN')&&duty&&sim?.canReturn){recover();return;}
  controls?.mapInput(i,c);
 }
 return {practice,start,begin,records,restore:()=>start(G.career.duty.navigation,null,true),save,menu,mapInput,submit,step,display,
  dispose,aimed,get panel(){return panel;},get relief(){return relief;},get hud(){return hud;},get cockpit(){return cockpit;},get controls(){return controls;}};
}
