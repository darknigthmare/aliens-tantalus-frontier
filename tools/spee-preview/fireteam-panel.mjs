import {abilityBar,callDetail,abilityHud} from './tactical-panel.mjs';
import './fireteam.css';

const titles={
 cover_rear:['Couvrir l’arrière','Cover the rear'],weld_airlock:['Souder le sas','Weld airlock'],
 deploy_turret:['Poser la UA 571-C','Set up UA 571-C'],escort_civilian:['Escorter un civil','Escort a civilian'],
 hold_lz:['Tenir la zone d’extraction','Hold the landing zone']
};
const labels={
 invalid:['Ordre inconnu','Unknown order'],busy:['Action en cours','Hands busy'],alone:['Aucun équipier','No squad'],
 down:['Équipier indisponible','Marine unavailable'],radio:['Hors liaison. Rapprochez-vous.','No link. Move closer.'],
 panicked:['Panique. Ordonnez le regroupement.','Panic. Call for a regroup.'],
 phase:['Pendant une extraction sous pression','During a pressured extraction'],
 door:['Aucun sas en vue à moins de 18 m','No hatch in sight within 18 m'],locked:['Sas verrouillé ou réservé','Locked or reserved hatch'],
 civilian:['Aucun civil à escorter','No civilian to escort'],empty:['Bande vide','Empty belt'],kits:['Aucune tourelle en caisse','No sentry kit'],
 blocked:['Passage ou emplacement obstrué','Route or position blocked'],ground:['Sol stable requis','Solid ground required'],
 battery:['Batteries vides','Batteries empty'],fuel:['Chalumeau vide','Welder empty'],reach:['Approchez à 2,8 m','Move within 2.8 m'],
 full:['Réserve complète','Reserve full'],ammo:['Plus de munitions M41A','No M41A reserve'],lost:['Civil perdu','Civilian lost'],
 leader:['Chef','Leader'],pilot:['Pilote','Pilot'],medic:['Médecin','Medic'],technician:['Technicien','Technician'],
 rifleman:['Fusilier','Rifleman'],synthetic:['Synthétique','Synthetic'],smartgunner:['Soutien','Gunner'],
 move:['En route','Moving'],rear:['Arrière','Rear'],escort:['Escorte','Escort'],cover:['Couverture','Cover'],
 close:['Fermeture','Closing'],weld:['Soudure','Welding'],deploy:['Montage','Setup'],sector:['Secteur','Sector'],
 board:['Embarquement','Boarding'],rescue:['Sauvetage','Rescue'],manual:['Relais','Override'],
 steady:['Calme','Steady'],shaken:['Secoué','Shaken'],panickedState:['Panique','Panic'],
 safe:['Évacué','Evacuated'],injured:['À terre','Down'],aboard:['À bord','Aboard'],link:['À portée de voix','Voice range'],
 jammed:['Brouillage','Jammed'],reload:['Recharge','Reloading'],done:['Terminé','Complete'],
 follow:['Avec moi','On me'],cancel:['Ordre annulé','Order cancelled'],regroup:['Regroupement','Regroup'],
 hold:['Périmètre','Perimeter'],land:['Navette au sol','Dropship down']
};
const shortcuts=['7','8','9','0','L'];
const norm=n=>Math.ceil(n);
const fmt=m=>m.toFixed(1)+' m';
export function createFireteamPanel({G,opt,h,btn,sheet,hide,keyName,meaning,L,pair,put,bar,say,audio,orders,giveOrder,touchDevice}){
 const word=id=>pair(labels[id]??titles[id]??labels.invalid);
 const name=m=>m.name.split(' ').pop();
 const condition=m=>m.extracted||m.aboard?'aboard':m.safe?'safe':m.down?'injured':m.stressState==='panicked'?'panickedState':m.stressState;
 const link=(m,t)=>t.online(m)?'':t.connected(m)?word('link'):word('jammed');
 let state=null,report=null;
 function note(text,sec=3.4){report={op:G.op,text,until:G.time+sec};}
 function status(op,q){
  const t=op.fireteam;
  if(!q)return report?.op===op&&report.until>G.time?report.text:L(op.order);
  const m=op.mates.find(m=>m.id===q.assigneeId);
  if(q.type==='hold_lz'){
   const a=t.deployment;
   return a.landed?word('board')+' '+a.boarded+'/'+a.total:word(q.phase)+(q.phase==='hold'?' · Petrel-1 '+a.seconds+' s':'');
  }
  if(m?.rear){
   const b=m.rear;
   return word('rear')+' · '+(!b.share||b.blocked?word('jammed'):!b.radar?word('battery'):b.count?b.count+' / '+fmt(b.range):'M314');
  }
  return (q.phase==='move'?word('move')+' · '+name(m):word(q.phase))+(q.progress?' '+norm(q.progress*100)+' %':'');
 }
 function event(e){
  if(e.type==='squadCallout'){
   say(e.memberName,opt.lang==='en'?e.en:e.text,4.6);return;
  }
  if(e.type==='squadSkill'){audio.play('ok');return;}
  if(e.type==='rearPing'){audio.play('trackerPing',e);return;}
  if(e.type==='squadBoard'){note(name(G.op.mates.find(m=>m.id===e.id))+' · '+word('aboard'));return;}
  if(e.type==='tactical'){
   if(e.phase==='accepted')note(word(e.order));
   if(e.phase==='cancel'&&e.reason!=='recall'){note(word(e.reason??'cancel'));audio.play('refuse');}
   if(e.phase==='done')note(word(e.order)+' · '+word('done'));
   if(e.phase==='land'){audio.play('door');say('Petrel-1',word('land'),2);}
  }
 }
 function close(){state=null;hide();}
 function basic(index){giveOrder(index);close();}
 function refresh(selection){
  const {op,body}=state,t=op.fireteam,team=op.mates,p=op.player;
  const before=body.closest('.body'),scrolled=before?.scrollTop??0;
  let m=team.find(q=>q.id===state.marine);
  const doors=t.doors,civilians=t.civilians,stock=t.stock;
  const choose=(key,value,id)=>{state[key]=value;refresh(id);};
  const cards=team.map(q=>{
   const cond=condition(q),comm=link(q,t),title=word(labels[q.cls]?q.cls:'rifleman');
   const ammo=q.reloading?word('reload'):q.rounds+' / '+q.reserve;
   return btn([
    h('span',{cls:'ft-id'},h('b',{},name(q)),h('small',{},title)),
    h('span',{cls:'ft-pulse'},h('strong',{},word(cond)),h('span',{},norm(q.nerve)+' / 100')),
    bar(q.hp,q.max),
    h('span',{cls:'ft-stock'},h('span',{},'M41A '+ammo),h('span',{},'M314 '+norm(q.trackerBattery)+' %')),
    h('span',{cls:'ft-stock'},h('span',{},pair(['Soudure ','Welder '])+norm(q.welderFuel)+' %'),
     h('span',{},q.medic?pair(['Soins ','Aid '])+q.dressings:pair(['Lampe ','Light '])+norm(q.torchBattery)+' %')),
    callDetail(q,{h,L,pair}),comm?h('small',{cls:'ft-link'},comm):null
   ],()=>choose('marine',q.id,'who-'+q.id),{cls:'ft-marine','data-ft':'who-'+q.id,'data-state':cond,
    'aria-pressed':String(m===q),disabled:!!(q.down||q.extracted||q.aboard)});
  });
  const targets=(key,list,format)=>{
   if(!list.length)return null;
   return h('select',{'aria-label':key==='door'?pair(['Choisir le sas','Select hatch']):key==='civilian'?pair(['Choisir le civil','Select civilian']):pair(['Distance de pose','Deployment range']),
    'data-ft':key,on:{change:e=>choose(key,e.target.value,key)}},
    list.map(q=>h('option',{value:q.id,selected:(state[key]??list[0].id)===q.id},format(q))));
  };
  const range=Number(state.range??3.8),x=p.x+Math.sin(p.yaw)*range,z=p.z+Math.cos(p.yaw)*range;
  const params=type=>({type,assigneeId:type==='hold_lz'?null:m?.id??null,
   targetId:type==='weld_airlock'?state.door??null:type==='escort_civilian'?state.civilian??null:null,
   position:type==='deploy_turret'?[x,op.site.ground?.(x,z)??0,z]:null});
  const tactical=t.possible.map((type,i)=>{
   const args=params(type),plan=t.plan(args),who=team.find(q=>q.id===plan.assigneeId);
   const detail={
    cover_rear:'180° · M314 + '+pair(['lampe','light']),
    weld_airlock:team.length>1?pair(['Soudure sous couverture','Weld under cover']):pair(['Soudure sans appui','Weld without support']),
    deploy_turret:stock.count+' × UA · '+stock.rounds+' '+pair(['coups','rounds']),
    escort_civilian:pair(['Écran mobile jusqu’au point de sortie','Screen the group to the exit']),
    hold_lz:pair(['Toute l’escouade · 360°','Entire squad · 360°'])
   };
   const submit=()=>{
    const r=t.issue(args);if(r.ok)close();else{state.info=word(r.reason);refresh('cmd-'+type);}
   };
   const select=type==='weld_airlock'?targets('door',doors,q=>q.id.toUpperCase()+' · '+fmt(q.distance)):
    type==='escort_civilian'?targets('civilian',civilians,q=>'C'+q.index+' · '+fmt(q.distance)):
    type==='deploy_turret'?targets('range',[3.8,2.4,6,9,12].map(id=>({id:String(id)})),q=>q.id+' m'):null;
   return h('div',{cls:'ft-order'},btn([
    h('kbd',{},shortcuts[i]),h('span',{},h('b',{},word(type)),h('small',{},plan.ok?detail[type]:word(plan.reason))),
    who?h('em',{},name(who)):null],submit,{'data-ft':'cmd-'+type,disabled:!plan.ok,'aria-pressed':String(t.task?.type===type)}),select);
  });
  const transfer=m?t.rearm(m.id,false):null;
  const pass=()=>{const r=t.rearm(m.id);if(r.ok){note('M41A · +'+r.rounds+' · '+name(m));close();}else{state.info=word(r.reason);refresh('share');}};
  const current=t.task;
  const abilities=abilityBar({op,h,btn,pair,bar,act:id=>{
   const used=t.skills.use(id);
   if(used.ok)close();else{audio.play('refuse');refresh();}
  }});
  if(!team.length){body.replaceChildren(abilities);return;}
  body.replaceChildren(
   h('div',{cls:'ft-summary'},
    btn(pair(['Affectation auto','Auto assign']),()=>choose('marine',null,'auto'),{'data-ft':'auto','aria-pressed':String(!m)}),
    h('b',{},current?word(current.type)+' · '+status(op,current):L(op.order)),
    current?btn(pair(['Rappeler','Recall']),()=>{t.cancel();close();},{'data-ft':'cancel'}):null),
   h('div',{cls:'ft-cards',style:'--n:'+cards.length},cards),
   h('div',{cls:'ft-share'},
    h('small',{},state.info??(m?(transfer.ok?pair(['Ma réserve','My reserve'])+' · M41A '+stock.reserve:word(transfer.reason)):
     pair(['Choisissez un équipier pour lui donner des munitions.','Select a Marine to share ammunition.']))),
    m?btn(pair(['Donner ','Give '])+(transfer.ok?transfer.rounds+' ':'')+'M41A',pass,{'data-ft':'share',disabled:!transfer.ok}):null),
   ...(abilities?[abilities]:[]),h('div',{cls:'ft-groups'},
    h('section',{},h('h3',{},pair(['Ordres tactiques','Tactical orders'])),tactical),
    h('section',{},h('h3',{},pair(['Déplacement et appui','Movement and support'])),orders.map((order,i)=>
     btn([h('kbd',{},i+1),h('span',{},L(order))],()=>basic(i),{'data-ft':'basic-'+order,'aria-pressed':String(!current&&op.order===order)})))));
  if(before)before.scrollTop=scrolled;
  if(selection)body.querySelector('[data-ft="'+selection+'"]')?.focus({preventScroll:true});
 }
 function open(){
  const op=G.op;if(!op?.fireteam||!op.mates.length&&!op.fireteam.skills?.present||G.panel||op.status!=='active')return;
  const body=h('div',{cls:'fireteam-panel'});
  state={op,body};refresh();
  sheet(L('kOrder'),body,[],896,close);
  queueMicrotask(()=>body.querySelector('.ft-ability:not(:disabled),.ft-order button:not(:disabled),[data-ft="basic-follow"]')?.focus({preventScroll:true}));
 }
 function key(e){
  if(!state||!state.body.isConnected||!G.panel)return false;
  const code=meaning(e.code),digit=/^(Digit|Numpad)[0-9]$/.test(e.code)?e.code.slice(-1):code==='KeyL'?'L':null;
  if(code!=='KeyX'&&digit===null)return false;
  e.preventDefault();if(e.repeat)return true;
  if(!state.op.mates.length){if(code==='KeyX')close();return true;}
  if(code==='KeyX')basic((orders.indexOf(state.op.order)+1)%orders.length);
  else if(+digit>=1&&+digit<=6)basic(+digit-1);
  else{
   const kind=state.op.fireteam.possible[shortcuts.indexOf(digit)],button=state.body.querySelector('[data-ft="cmd-'+kind+'"]');
   if(button?.disabled)audio.play('refuse');else button?.click();
  }
  return true;
 }
 function hud(op){
  const t=op.fireteam,q=t.task,order=status(op,q),rows=op.mates.map(m=>[m,condition(m),t.connected(m)]);
  const skills=abilityHud(t,rows,pair);
  const key=skills.join('|')+rows.map(([m,c,ok])=>[m.id,m.hp|0,c,m.roleNow,ok,m.rounds,!!m.reloading].join()).join('|')+order+opt.lang+keyName('KeyX');
  put('sqd',key,()=>rows.length||t.skills?.present?h('div',{cls:'ft-hud'},
   rows.map(([m,c,ok])=>h('div',{cls:'ft-person','data-state':c},
    h('span',{},h('b',{},name(m)),h('i',{},!ok&&!m.extracted&&!m.down&&!m.aboard?'×':c==='steady'?m.reloading?'…':m.rounds:word(c))),
    bar(m.hp,m.max))),
   skills.map(line=>h('small',{},line)),
   h('small',{},h('b',{},touchDevice?pair(['Ordre','Order']):keyName('KeyX')),rows.length?order:pair(['Kit tactique','Tactical kit']))
  ):null);
 }
 return {open,key,hud,event};
}
