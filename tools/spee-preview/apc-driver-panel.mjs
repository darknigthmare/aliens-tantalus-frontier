import {DRIVER_SWITCHES} from '../../src/spee/game/apc-driver.mjs';
import {driverWord,switchOn} from '../../src/spee/rendering/apc-dashboard.mjs';
import {callsign} from '../../src/spee/rendering/apc-command-display.mjs';
import './apc-driver.css';

const put=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
const relayControls=['relief','nav','go','park'];
export function createDriverPanel({root,sim,h,btn,keyName,opt,send,menu,pickDrive,primary,perform,t,touchDevice=false}){
 const {s,drive}=sim;
 const l=(fr,en)=>opt.lang==='en'?en:fr;
 const label=id=>driverWord(id,opt.lang);
 const div=(cls,...kids)=>h('div',{cls},...kids);
 const visible=()=>s.camera==='cockpit'&&drive.aboard&&(drive.active||drive.pilot&&sim.role()==='passenger');
 const panel=h('section',{cls:'apc-driver',hidden:true});root.append(panel);
 const role=h('b'),destination=h('span'),reading=h('span'),alarm=h('output',{'aria-live':'polite'});
 const select=(id,select=false)=>send('drive',{id,select});
 let bankOpen=false;
 const bank=div('ad-bank');
 function expand(){
  if(document.pointerLockElement)document.exitPointerLock();
  bankOpen=!bankOpen;update();
 }
 const toggle=btn('',expand,{'data-helm':'switches'});
 const cam=btn('',()=>send('camera'),{'data-helm':'view'});
 const tab=btn('Tab',menu,{'data-helm':'menu'});
 const main=btn('',()=>drive.active?perform(primary()):select('relief'),{'data-helm':'primary'});
 const bar=div('ad-row',div('ad-heading',role,destination),div('ad-row',toggle,cam,tab));
 const footer=div('ad-row ad-foot',div('ad-status',reading,alarm),main);
 const switches=DRIVER_SWITCHES.map(id=>{
  const b=btn('',()=>select(id),{'data-helm-switch':id});
  bank.append(b);return b;
 });
 const held=new Map(),pedals=div('ad-pedals'),telemetry=div('ad-summary');
 const release=()=>{held.clear();};
 if(touchDevice){
  const key=(id,glyph,word)=>{
   const up=e=>held.delete(e.pointerId);
   return h('button',{type:'button','aria-label':word,'data-helm-pedal':id,on:{
    pointerdown:e=>{
     if(e.button!==0)return;
     e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);held.set(e.pointerId,id);
    },pointerup:up,pointercancel:up,lostpointercapture:up}},glyph);
  };
  pedals.append(div('ad-row',key('left','←',l('Gauche','Left')),key('right','→',l('Droite','Right'))),
   div('ad-row',key('reverse','↓',l('Marche arrière','Reverse')),key('brake',l('Frein','Brake'),l('Freiner','Brake')),
    key('throttle','↑',l('Accélérer','Accelerate'))));
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  panel.append(pedals);
 }
 panel.append(bar,telemetry,bank,footer);
 function switchText(id,r){
  if(id==='relief'&&r.pilot)return l('Au volant','Take wheel');
  if(id==='go'&&r.automatic)return l('Arrêt','Stop');
  return label(id);
 }
 const onCanvas=document.getElementById('view');
 function tap(e){
  if(e.button!==0||!visible()||!drive.active||document.pointerLockElement||!pickDrive)return;
  const b=onCanvas.getBoundingClientRect(),at=pickDrive((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
  if(!at)return;
  e.preventDefault();e.stopImmediatePropagation();
  switches[DRIVER_SWITCHES.indexOf(at)]?.click();
 }
 onCanvas?.addEventListener('pointerdown',tap,true);
 function update(){
  const show=!!visible();
  if(panel.hidden===show){
   panel.hidden=!show;root.classList.toggle('using-driver',show);
   if(show&&document.pointerLockElement)document.exitPointerLock();
   if(!show){bankOpen=false;release();}
  }
  if(!show)return false;
  const r=drive.read(),passenger=!drive.active;
  panel.classList.toggle('ad-passenger',passenger);
  put(role,(sim.model().base===1?'M577':sim.model().serialLabel)+'  /  '+(passenger?l('Pilote ','Pilot ')+callsign(drive.pilot):l('Conduite','Driver')));
  put(destination,(r.target[opt.lang]??r.target.fr)+' · '+Math.round(r.range)+' m');
  put(cam,l('Vue','View'));
  put(toggle,bankOpen?l('Fermer','Close'):l('Pupitre','Panel'));toggle.hidden=passenger;
  put(main,passenger?switchText('relief',r):primary().label);
  main.disabled=drive.busy;
  const hot=passenger?relayControls:DRIVER_SWITCHES;
  bank.hidden=!passenger&&!bankOpen;
  pedals.hidden=!bank.hidden;
  if(pedals.hidden)release();
  telemetry.hidden=passenger;
  if(!passenger){
   const fuel=label('fuel')+' '+r.fuel.toFixed(1)+' L';
   const mark=r.rear?label('back')+' '+(r.back??'—')+' m':r.heading+'°';
   const min=Math.round(Math.min(...r.wheels.map(w=>w.condition)));
   put(telemetry,mark+'  ·  '+fuel+'  ·  '+label('hull')+' '+Math.round(r.hp/r.max*100)+' %  ·  '+label('tyres')+' '+min+' %');
  }
  for(const [i,el] of switches.entries()){
   const id=DRIVER_SWITCHES[i];
   el.hidden=!hot.includes(id);if(el.hidden)continue;
   put(el,switchText(id,r));
   el.setAttribute('aria-pressed',String(switchOn(id,r)));
   el.classList.toggle('ad-marked',r.selected===id);
   el.disabled=drive.busy;
  }
  const last=s.radio.at(-1),fresh=last&&s.time-last.t<3.6&&last.key!=='mountShot'&&last.key!=='crewShot';
  const warning=sim.body().lost?t('lost'):r.doorOpen?t('door'):r.park?l('Frein de parc','Park brake'):
   r.back&&r.rear&&r.back<3?label('back')+' '+r.back+' m':r.front&&r.front<4?label('ahead')+' '+r.front+' m':
   !r.sensors?t('sensors'):r.fuel<r.tank*.1?l('Réserve basse','Low fuel'):'';
  const current=switchText(r.selected,r);
  put(reading,Math.round(Math.abs(r.speed)*3.6)+' km/h  ·  '+(r.automatic?'AUTO':r.gear)+'  ·  '+label(r.kind)+'   /   '+current);
  put(alarm,drive.busy?t('relay'):fresh?t(last.key):warning||l('Croix · choisir   A · agir','D-pad · select   A · use')+'     '+keyName('KeyI')+' · '+l('pupitre','panel'));
  alarm.classList.toggle('ad-warning',!!warning||fresh&&['stop','power','slowGear','reliefCrew','lost','busy'].includes(last.key));
  return true;
 }
 function input(i,{hit,H,P,down}){
  if(!visible())return false;
  const hot=drive.active?DRIVER_SWITCHES:relayControls;
  if(drive.active){
   const pressed=held.size?new Set(held.values()):null;
   i.brake=down('Space')||down('Mouse2')||P(6)||!!pressed?.has('brake');
   if(pressed?.has('left')||pressed?.has('right'))i.side=+pressed.has('right')-+pressed.has('left');
   if(pressed?.has('throttle')||pressed?.has('reverse'))i.forward=+pressed.has('throttle')-+pressed.has('reverse');
   else if(P(7)&&!i.forward)i.forward=1;
   i.vertical=i.lateral=0;i.takeOver=Math.abs(i.forward)+Math.abs(i.side)>.15;
  }
  const index=Math.max(0,hot.indexOf(drive.state.selected));
  const move=H(14)||hit('PageUp')?-1:H(15)||hit('PageDown')?1:H(12)?-4:H(13)?4:0;
  if(move){
   if(drive.active)bankOpen=true;
   select(hot[(index+move+hot.length)%hot.length],true);return true;
  }
  if(H(0)||hit('KeyC')){select(hot[index]);return true;}
  if(H(1)||hit('KeyI')){if(drive.active)expand();return true;}
  if(!drive.active)return false;
  for(const [code,id] of [['KeyG','low'],['KeyJ','ignition'],['KeyN','rear'],['KeyU','wash']]){
   if(hit(code)){select(id);return true;}
  }
  return false;
 }
 function prompt(){
  const focus=drive.cabinFocus();
  if(!focus)return null;
  switch(focus){
   case 'turret':return l('Tourelle','Turret');
   case 'post':return l('Poste de commandement','Command seat');
   case 'openHatch':return l('Ouvrir la porte','Open door');
   case 'disembark':return l('Descendre','Disembark');
   case 'locker':return l('Ouvrir le casier','Open locker');
   case 'closeLocker':return l('Fermer le casier','Close locker');
   case 'patch':return l('Réparer · ','Repair · ')+sim.body().kits+l(' kit(s)',' kit(s)');
  }
 }
 return {update,input,prompt,dispose(){
  onCanvas?.removeEventListener('pointerdown',tap,true);
  window.removeEventListener('blur',release);
  document.removeEventListener('visibilitychange',release);release();
 }};
}
