import './flight-console.css';

export const flightNames={
 startPower:['Alimenter le bus et lancer les deux turbines','Switch on bus and start both engines'],
 engineFault:['Panne de turbine','Engine failure'],spooling:['Attendre le plein régime','Wait for both engines'],
 uplink:['Contrôler les instruments, le radar et la radio','Check instruments, radar and radio'],
 groundOnly:['Au sol, avant les contrôles','On the ground before preflight'],
 autoStart:['Activer le démarrage manuel','Select manual start'],relayAuto:['Immobiliser ou activer le pilote automatique','Stop or engage autopilot'],
 noPilot:['Aucun Marine disponible en soute','No relief pilot in the hold'],relayBegin:['Relève en cours','Changing pilot'],
 relayReady:['Poste de pilotage délégué','Relief pilot at the controls'],relayBack:['Retour au pilotage','Resuming control'],
 relayAbort:['Relève interrompue','Handover interrupted'],slowWing:['Ralentir sous 36 m/s','Slow below 36 m/s']
};
const labels={
 flight:['Pilotage','Flight'],helm:['Mode de vol','Flight mode'],height:['Maintien altitude','Altitude hold'],gear:['Train','Gear'],
 lights:['Phares','Lights'],destination:['Escale','Destination'],go:['Rallier','Fly to'],home:['Rentrer','Return'],scan:['Balayage','Scan'],
 check:['Contrôles','Preflight'],launch:['Décollage','Lift off'],power:['Démarrage','Startup'],more:['Auxiliaires','Auxiliary'],
 manualStart:['Manuel','Manual'],bus:['Batterie','Battery'],port:['Bâbord','Port'],starboard:['Tribord','Starboard'],
 instruments:['Instruments','Displays'],radio:['Radio','Radio'],both:['Coupler','Sync'],test:['Mire','Test card'],
 rally:['Rappel','Recall'],hatch:['Trappe','Hatch'],cargo:['Soute','Bay'],secure:['Arrimage','Restraints'],
 wing:['Voilure','Wings'],suspension:['Frein','Brake'],weather:['Vent','Wind'],handling:['Réponse','Response'],
 watch:['Mode nuit','Night mode'],relief:['Relève','Handover'],observer:['Observation','Observer'],range:['Portée','Range'],
 display:['Écran','Display'],night:['Mode nuit','Night mode'],targets:['Cibles','Targets'],reload:['Recharger','Reload'],
 evac:['Évacuer','Evacuate'],cover:['Couvrir','Cover'],hold:['Tenir','Hold'],service:['Entretien','Service'],
 rear:['Tireur','Gunner'],front:['Pilote','Pilot'],bay:['Soute','Bay'],systems:['Vent','Wind'],radar:['Radar','Radar'],
 scope:['Viseur','Scope'],link:['Liaison','Link'],nav:['Navigation','Navigation'],machinery:['Moteurs','Engines'],
 serviceMode:['Service','Service'],school:['École','School'],rough:['Exigeant','Exacting'],hover:['Stationnaire','Hover'],cruise:['Croisière','Cruise'],
 down:['Au sol','Landed'],route:['En route','En route'],descent:['Approche','Approach'],align:['Aligner','Align'],
 drift:['Réduire la dérive','Stop drift'],green:['Poser','Clear to land'],fuel:['Carburant bas','Low fuel'],gearAlert:['Sortir le train','Gear down']
};
const put=(o,text)=>{if(o.textContent!==text)o.textContent=text;};
export function createFlightConsole({sim,root,h,btn,keyName,opt,send,pickFlight,t,touchDevice,orbital=null}){
 const {s,flightDeck:deck}=sim,d=deck.state,lang=(fr,en)=>opt.lang==='en'?en:fr;
 const label=id=>orbital?.label(id)??labels[id]?.[+(opt.lang==='en')]??t(id);
 const div=(cls,...kids)=>h('div',{cls},...kids),view=document.getElementById('view');
 const tab=h('b',{}),cue=h('span',{}),detail=h('small',{}),reading=h('output',{'aria-live':'polite'}),help=h('small',{});
 const bank=div('fc-bank'),top=div('fc-info',tab,cue,detail),glass=div('fc-glass'),switches=div('fc-group');
 const choose=(key,arg,attrs={})=>btn(key,()=>send('flightDeck',arg),attrs);
 const esc=choose(lang('Sortir','Exit')+' · '+keyName('KeyI'),'close',{'data-flight-close':''});
 const mirror=btn(lang('Touches','Keys'),()=>{bank.hidden=!bank.hidden;update();},{'data-flight-bank':''});
 const topBar=div('fc-top',top,glass,esc),foot=div('fc-floor',div('fc-reading',reading,help),switches);
 const panel=h('section',{cls:'fc-deck',hidden:true,'aria-label':lang('Tableau de bord','Instrument panel')},topBar,bank,foot);
 root.append(panel);
 const keys=Array.from({length:12},(_,i)=>choose('',{key:i},{'data-flight-key':i}));
 bank.append(...keys);
 const less=choose('◐ −','less',{title:lang('Réduire la luminosité','Dim instruments')});
 const more=choose('◐ +','moreLight',{title:lang('Augmenter la luminosité','Brighten instruments')});
 const trimDn=choose('−','trimDown',{'data-flight-trim':'down',title:lang('Compensateur −','Trim down')});
 const trimUp=choose('+','trimUp',{'data-flight-trim':'up',title:lang('Compensateur +','Trim up')});
 const trim=h('span',{}),display=choose('CRT','display'),range=choose('RNG','range');
 const onTop=()=>!document.getElementById('ui')?.classList.contains('on');
 let current='',open=false;
 function setup(rear){
  const ph=rear?['scope','link']:['nav','radar','machinery'];
  glass.replaceChildren(...ph.map(face=>choose(label(face),{face},{'data-flight-face':face})));
  switches.replaceChildren(less,more,...(rear?[]:[trimDn,trim,trimUp]),range,display,mirror);
 }
 function status(key,r){
  const line=orbital?.status(key,r);if(line!=null)return line;
  const v=s.main,yn=x=>x?lang('Actif','On'):lang('Coupé','Off');
  if(['radio','instruments','bus','manualStart','night'].includes(key))return yn(d[key]);
  switch(key){
   case 'height':return d.height===null?'—':Math.round(d.height)+' m';
   case 'check':return r.check.filter(c=>c.done).length+'/6';
   case 'helm':return t(r.helm);
   case 'destination':case 'go':return sim.destination()[opt.lang];
   case 'port':case 'starboard':case 'both':return Math.round(100*d.rpmL)+' / '+Math.round(100*d.rpmR)+'%';
   case 'hatch':return Math.round(100*v.door)+'%';
   case 'gear':return Math.round(100*v.gear)+'%';
   case 'lights':return yn(v.lights);
   case 'watch':return yn(d.night);
   case 'handling':return label(d.profile==='service'?'serviceMode':d.profile);
   case 'wing':return label(d.wing);
   case 'relief':return r.pilot??lang('Vous','You');
   case 'range':return '×'+r.frequency;
   case 'display':return label(d.display);
   default:return '';
  }
 }
 function update(f){
  if(open!==deck.active){
   open=deck.active;panel.hidden=!open;root.classList.toggle('using-flight',open);
   if(open){
    if(document.pointerLockElement)document.exitPointerLock();
    bank.hidden=true;current='';
   }
  }
  if(!open)return false;
  put(esc,lang('Sortir','Exit')+' · '+keyName('KeyI'));put(mirror,lang('Touches','Keys'));
  const r=deck.read(f),a=r.cue,modes=r.modes,v=s.main;
  const tag=[d.page,r.observer,opt.lang,modes[4]].join('-');
  if(tag!==current){
   setup(r.observer);current=tag;
   keys.forEach((b,i)=>{put(b,label(modes[i]));b.dataset.flightAction=modes[i];});
  }
  const last=s.radio?.at(-1),fresh=last&&s.time-last.t<3.2&&(!flightNames[last.key]||last.t>=d.since||last.key.startsWith('relay'));
  const which=modes[d.cursor],statusLine=status(which,r);
  put(tab,(r.observer?'02':'01')+' / '+label(d.page));
  put(cue,orbital?orbital.cue(r):fresh&&flightNames[last.key]?t(last.key):label(a.state==='gear'?'gearAlert':a.state));
  cue.classList.toggle('fc-alert',!!r.alert);
  put(detail,orbital?orbital.detail(f):Math.round(v.altitude)+' m   '+v.vy.toFixed(1)+' m/s   '+Math.round(v.fuel)+' L');
  put(reading,String(d.cursor+1).padStart(2,'0')+'   '+label(which)+(statusLine?'  ·  '+statusLine:''));
  put(help,orbital?.help()|| (fresh?t(last.key):touchDevice?lang('Touchez un tube ou une commande','Tap a tube or a control'):lang('Flèches · Entrée   /   V · touches','Arrows · Enter   /   V · keys')));
  put(trim,'TRIM '+(d.trim>0?'+':'')+d.trim);
  put(display,label(d.display));put(range,'×'+r.frequency);
  mirror.setAttribute('aria-expanded',String(!bank.hidden));
  for(const b of glass.children)b.classList.toggle('fc-selected',b.dataset.flightFace===d.face);
  keys.forEach((b,i)=>b.classList.toggle('fc-selected',i===d.cursor));
  panel.classList.toggle('fc-night',d.night);
  return true;
 }
 function click(e){
  if(e.button!==0||!deck.active||!onTop()||document.pointerLockElement)return;
  const b=view.getBoundingClientRect(),at=pickFlight?.((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
  e.preventDefault();e.stopImmediatePropagation();if(at)send('flightDeck',at);
 }
 view?.addEventListener('pointerdown',click,true);
 function input(i,{hit,H,P}){
  if(!deck.available)return false;
  const toggle=hit('KeyI')||!deck.active&&H(12)&&(!orbital||P?.(6));
  if(!deck.active&&!toggle)return false;
  Object.assign(i,{forward:0,side:0,vertical:0,lateral:0,lookX:0,lookY:0,takeOver:false,fire:false,usePressed:false,use:false,brake:false,jump:false,aim:false});
  let arg=null;
  if(toggle||H(1)||hit('Backspace'))arg=deck.active?'close':'open';
  else if(hit('KeyV')||H(3))mirror.click();
  else if(hit('ArrowRight')||H(15))arg={cursor:(d.cursor+1)%12};
  else if(hit('ArrowLeft')||H(14))arg={cursor:(d.cursor+11)%12};
  else if(hit('ArrowUp')||H(12))arg={cursor:(d.cursor+8)%12};
  else if(hit('ArrowDown')||H(13))arg={cursor:(d.cursor+4)%12};
  else if(hit('Enter')||hit('NumpadEnter')||hit('KeyE')||H(0)||H(2))arg='press';
  else if(hit('PageUp'))arg='trimUp';
  else if(hit('PageDown'))arg='trimDown';
  else if(hit('KeyR')||H(4))arg='range';
  else if(hit('KeyC')||H(5))arg='display';
  else if(hit('KeyF')||H(11)){
   const faces=deck.atRear?['front','scope','link']:['front','nav','radar','machinery'];
   arg={face:faces[(faces.indexOf(d.face)+1)%faces.length]};
  }
  if(arg)send('flightDeck',arg);
  return true;
 }
 return {input,update,dispose(){view?.removeEventListener('pointerdown',click,true);panel.remove();}};
}
