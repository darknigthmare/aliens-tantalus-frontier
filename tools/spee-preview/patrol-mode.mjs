import {shotAudio} from './field-readings.mjs';
import {createPatrolSound} from '../../src/spee/rendering/patrol-sound.mjs';
import {createPatrolView} from '../../src/spee/rendering/patrol-view.mjs';
import {motorScreen,motorScreenState} from './motor-screen.mjs';
import {boardScreen} from './board-screen.mjs';
import {boardingInput} from './patrol-boarding-panel.mjs';
import {loaderInput} from './loader-controls.mjs';
import {patrolPanel} from './patrol-panel.mjs';
import {createCareer} from '../../src/spee/game/career.mjs';
import {UD4L,P5000} from '../../src/spee/core/motor-pool.mjs';
import {toC,fromC,clamp} from '../../src/spee/game/patrol-chart.mjs';
export function createPatrolMode({T,scene,camera,renderer,qualities,opt,G,h,btn,show,sheet,ui,hide,cut,title,enterHub,openStudio,optionsScreen,
 audio,persist,clearView,keyName,touchDevice,look,keys,pressed,touch,enterOrbit}){
 let sound=null,panel=null,state=null,mark=null,autosave=0,cameraYaw=0,cameraPitch=0,mode='';
 const l=(fr,en)=>opt.lang==='en'?en:fr;
 const flight=()=>G.patrol;
 function practice(){
  if(G.fadeBusy)return;
  G.career=createCareer({name:'Pont C'},null,{exercise:true});G.slot=null;
  cut(()=>pool(motorScreenState()));
 }
 function threshold(){
  if(G.fadeBusy||G.mode!=='hub'||G.deck!=='C')return;
  const r=G.career.duty.launch(UD4L.id);
  if(!r.ok){audio.play('refuse');pool();return;}
  const p=G.walker.player,v=r.patrol.s.player;
  mark={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch};
  const source=fromC({...mark,y:0});
  if(source.x< -2.72&&Math.hypot(source.x-v.x,source.z-v.z)<3)Object.assign(v,source);
  else v.yaw=source.yaw;
  v.pitch=mark.pitch;
  r.patrol.s.camera=opt.third?'chase':'cockpit';
  persist();cut(()=>enter(r.patrol));
 }
 function pool(next=motorScreenState()){
  const c=G.career;state=next;
  motorScreen({h,btn,show,studio:openStudio(),c,lang:opt.lang,close:c.duty.trial?title:hide,persist,audio,state,
   diagnose:(deck,port)=>boardScreen({c,h,btn,show,lang:opt.lang,audio,persist,close:()=>pool(state),deck,port}),
   launch:(id,options)=>{
    if(G.fadeBusy)return {ok:false,reason:'busy'};
    const r=c.duty.launch(id,options);
    if(r.ok){
     mark=G.mode==='hub'&&G.walker?{x:G.walker.player.x,z:G.walker.player.z,yaw:look.yaw,pitch:look.pitch}:null;
     persist();cut(()=>enter(r.patrol));
    }
    return r;
   }
  });
 }
 function send(action,arg){
  if(!flight())return;
  const r=flight().command(action,arg);
  if(r.ok&&(action==='seat'||action==='use')&&flight().post&&flight().s.transfer?.to?.unit===flight().post.unit&&[1,2].includes(flight().s.transfer.to.index))flight().s.camera='cockpit';
  if(!r.ok)audio.play('refuse');
  else if(['flightDeck','cargo','cargoStep','order','post','drive','turret','use','cabin','cancel','seat','board','walkIn','leave','launch','gear','helm','go','freight','passenger','handling','detach','service'].includes(action))persist();
  if(r.ok&&action==='flightDeck'&&arg?.cursor==null)audio.play('panel');
  panel?.update(true);return r;
 }
 function enter(sim){
  clearView();G.mode='patrol';G.patrol=sim;G.op=null;G.deck='C';G.say=null;G.focus=null;
  mark??=null;autosave=cameraYaw=cameraPitch=0;mode='';look.yaw=look.pitch=0;
  document.body.classList.add('in-patrol');
  G.view=createPatrolView(T,scene,camera,sim,{renderer,quality:qualities[opt.quality],lang:()=>opt.lang,profile:G.career.profile,wardrobe:G.career.dress});
  audio.ambience(null);sound=createPatrolSound(audio,sim);
  panel=patrolPanel({sim,h,btn,sheet,enterOrbit,hide,keyName,ui,opt,send,finish,pickPost:(x,y)=>G.view?.pickPost?.(x,y),pickDrive:(x,y)=>G.view?.pickDrive?.(x,y),pickFlight:(x,y)=>G.view?.pickFlight?.(x,y),title:()=>{persist();cut(title);},options:()=>optionsScreen(()=>panel.menu()),
   storage:!!G.slot,touchDevice,touchKey:(code,on)=>{if(on){pressed.add(code);touch.held.add(code);}else touch.held.delete(code);}});
  hide();G.view.update(.01,viewOpts());sound.update(camera);
 }
 function finish(emergency){
  if(!flight()||G.fadeBusy)return;
  const c=G.career,p=flight(),q=c.duty.finish(emergency);
  if(!q.ok){audio.play('refuse');return;}
  const returned=!emergency&&p.chart.nested&&p.atHome()&&!p.s.seat?toC(p.s.player):null;
  persist();
  cut(()=>{
   clearView();
   if(c.duty.trial){
    G.mode='pool';pool(state??motorScreenState(q.report.id));
   }else{
    enterHub('C');
    if(mark||returned){
     const u=returned??mark,actor=G.walker?.player;
     if(actor&&G.walker.site.boxes.every(b=>u.x<b.min[0]-.32||u.x>b.max[0]+.32||u.z<b.min[2]-.32||u.z>b.max[2]+.32||b.min[1]>1.8)){
      Object.assign(actor,{x:u.x,z:u.z,yaw:u.yaw,pitch:0});look.yaw=u.yaw;look.pitch=0;
     }
    }
    sheet(emergency?l('Retour assisté','Recovery'):l('Journal de patrouille','Patrol log'),
     [h('p',{},q.report.visited.length+' '+l('escales','ports')+' · '+q.report.surveyed.length+' '+l('relais','relays')),
      h('p',{},q.report.delivered.length+' '+l('caisses livrées','crates delivered')+' · '+q.report.rescued.length+' '+l('secours','rescues')),
      h('h3',{},'+'+q.req+' RQ · +'+q.xp+' XP')],[btn(l('Retour au pont C','Return to deck C'),hide,{cls:'main'})],460);
   }
   mark=null;
  });
 }
 const viewOpts=(i={})=>({fov:opt.fov,shakeOn:opt.shake,calmOn:opt.calm,goreOn:opt.gore,aim:i.aim,viewYaw:cameraYaw,viewPitch:cameraPitch});
 function mapInput(i,{hit,down,H,P}){
  const sim=flight();if(!sim)return;
  const s=sim.s,aboard=s.seat,foot=sim.deck.exposed(),role=sim.role();
  const dx=look.yaw,dy=look.pitch;look.yaw=look.pitch=0;
  i.lookX=dx;i.lookY=dy;
  if(aboard&&role!=='cabin'&&!sim.flightDeck?.active){
   cameraYaw=clamp(cameraYaw+dx,-3.14,3.14);cameraPitch=clamp(cameraPitch+dy,-.95,.96);
  }
  i.vertical=(i.jump?1:0)-(down('ControlLeft')||P(1)?1:0);
  i.lateral=(down('KeyQ')?1:0)-(down('KeyD')&&down('AltLeft')?1:0);
  i.boost=i.sprint;i.brake=i.aim&&role!=='gunner';
  i.takeOver=Math.abs(i.forward)+Math.abs(i.side)+Math.abs(i.vertical)>.15;
  if(hit('Tab')||H(8)){panel.menu();return;}
  if(boardingInput(sim,i,{hit,H,P},send))return;
  if(panel.flightInput?.(i,{hit,H})||panel.commandInput?.(i,{hit,H})||panel.driveInput?.(i,{hit,H,P,down})||panel.turretInput?.(i,{hit,H}))return;
  if(hit('KeyN')&&sim.chart.nested&&aboard&&sim.pilot()&&sim.atHome()){enterOrbit?.();return;}
  if(sim.ship&&aboard&&!s.transfer&&(hit('KeyI')||H(12))){
   if(sim.ship.aboard())panel.deckPlan();else send('cabin');
   return;
  }
  if(sim.ship?.aboard()&&hit('KeyT')){send('seat',0);return;}
  if(hit('Enter')||hit('NumpadEnter')||H(12)&&!aboard){panel.perform(panel.primary(),i);return;}
  if(hit('KeyB')||H(11)&&!i.smartgunBrace)send('camera');
  if(sim.loader&&aboard){
   loaderInput(i,opt,{hit,down,H,P});
   if(i.usePressed)send('leave');
   if(hit('KeyF')||H(10))send('lights');
   if(hit('KeyH'))send('patch');
   if(hit('KeyO'))send('go');
   if(hit('KeyP'))send('helm');
   if(hit('KeyV'))send('destination');
   if(hit('KeyY'))send('speed');
   return;
  }
  if(hit('KeyY')||H(5)&&aboard)send('speed');
  if(i.usePressed&&sim.ship?.aboard()&&sim.ship.busy){
   if(!sim.ship.read().transit)send('cancel');
   i.use=i.usePressed=false;return;
  }
  if(i.usePressed){
   const interaction=sim.freight.prompt();
   if(interaction&&(sim.freight.held()||!['recoverWeapon','recoverBolt','recoverMagazine'].includes(sim.field?.player.prompt))){
    send('handling',interaction);i.use=i.usePressed=false;return;
   }
   if(aboard){send(role==='cabin'?'use':'leave');i.use=i.usePressed=false;}
   else if(!foot||!['recoverWeapon','recoverBolt','recoverMagazine'].includes(sim.field?.player.prompt)&&sim.available.boarding&&Math.hypot(s.player.x-sim.available.boarding.at.x,s.player.z-sim.available.boarding.at.z)<3.05){send('board');i.use=i.usePressed=false;}
  }
  if(hit('KeyK'))send('cargo');
  if(hit('KeyO')||H(13)&&aboard)send('go');
  if(hit('KeyJ')&&aboard)send('launch');
  if(i.tracker&&aboard)send('scan');
  if(aboard){
   if(hit('KeyV')||H(15))send('destination');
   if(hit('KeyT')||H(4))send('seat');
   if(hit('KeyF'))send('lights');
   if(hit('KeyG'))send('gear');
   if(hit('KeyH'))send('patch');
   if(i.order)send('order',s.crew.some(m=>!m.aboard)?'rally':'sweep');
   if(i.reload)send(role==='gunner'?'reload':'return');
   if(hit('KeyL'))send('door');
   if(hit('KeyP'))send('helm');
   if(i.weapon!==undefined)send('seat',i.weapon);
  }else if(foot){
   const f=sim.field,owned=f.arsenal.state.carriedWeapons,selected=i.cycle&&owned.length?(owned.indexOf(f.arsenal.active)+1)%owned.length:i.weapon;
   if(owned[selected])send('switch',owned[selected]);
  }
 }
 function step(dt,i){
  const sim=flight();if(!sim||G.panel)return;
  sim.step(dt,i);
  const v=sim.body(),id=sim.active()+sim.role()+sim.s.camera;
  if(id!==mode){cameraYaw=cameraPitch=0;mode=id;}
  if(!sim.s.seat)cameraYaw=cameraPitch=0;
  const listener=sim.s.seat?v:sim.s.player;
  audio.listener(listener.x,listener.z,listener.yaw);
  const events=sim.field?.drain()??[];
  for(const event of sim.drain()){
   G.view.event(event);sound?.event(event);
   switch(event.key){
    case 'contact':case 'impact':case 'lost':audio.play('thud');break;
    case 'loader':{
     if(['clamped','released','shutter'].includes(event.action))audio.play('ride_door',v);
     else if(['impact','drop','punch','blocked'].includes(event.action))audio.play('thud');
     else if(['down','complete','delivered'].includes(event.action))audio.play('ok');
     else if(['fault','overheat','overload'].includes(event.action))audio.play('refuse');
     if(['clamped','delivered','complete','released','fault','shutter'].includes(event.action))autosave=4;
     break;
    }
    case 'mountShot':
     if(sim.field&&event.from&&event.end)events.push({...event,type:'mountShot'});
     else audio.play('ride_gun');
     break;
    case 'crewShot':events.push({...event,type:'allyShot'});break;
    case 'rampFoot':case 'galleryFoot':
    case 'deckMoving':case 'deckArrive':audio.play('ride_door',v);autosave=4;break;
    case 'deckFault':case 'deckBackup':audio.play('refuse');autosave=4;break;
    case 'deckTrim':case 'deckGuard':case 'deckWatch':case 'deckOn':case 'deckOff':
    case 'jawReady':case 'jawsReady':
    case 'deckFixed':case 'deckCare':case 'deckReload':case 'deckCool':audio.play('ok');autosave=4;break;
    case 'aboard':case 'outside':case 'lowering':case 'lifting':audio.play('ride_door',v);break;
    case 'secured':case 'checked':case 'found':case 'returned':audio.play('ok');break;
    case 'delivered':case 'rescued':case 'passengerAboard':case 'freight':audio.play('ok');autosave=4;break;
    case 'latched':case 'unlatched':case 'carrying':case 'haulReturned':audio.play('ride_door',v);autosave=4;break;
    case 'setDown':audio.play('thud');autosave=4;break;
    case 'haulSignal':audio.play('refuse');break;
    case 'order':case 'mustered':case 'ignition':audio.play('panel');break;
   }
  }
  shotAudio(audio,sim.field,events,{listener,cabin:!!sim.s.seat,sealed:G.view.foot?.sealed});
  for(const event of events){
   if(event.key==='crewShot'||event.key==='mountShot')continue;
   G.view.event(event);
   if(event.type==='trackerPing'||event.type==='fixtureSound')audio.play(event.type,event);
   if(event.type==='weaponDrop'||event.type==='weaponRecovered')autosave=4;
  }
  audio.tension(v.hit?.46:.02);
  G.view.update(dt,viewOpts(i));sound?.update(camera);panel.update();
  autosave+=dt;if(autosave>=4){autosave=0;persist();}
 }
 function dispose(){
  audio.weapons?.reset();
  sound?.dispose();sound=null;
  panel?.dispose();panel=null;G.patrol=null;document.body.classList.remove('in-patrol');
 }
 const workshop=()=>pool({...motorScreenState(P5000.id),tab:'loader'});
 return {practice,pool,workshop,threshold,enter,step,mapInput,send,finish,dispose,menu:()=>panel?.menu(),get panel(){return panel;},get sound(){return sound;}};
}
