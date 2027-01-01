import {distance} from '../../src/spee/game/patrol-chart.mjs';
import {onBoard} from '../../src/spee/game/patrol-manifest.mjs';
import './patrol-freight.css';

export const freightNames={
 hauling:['Transfert engagé','Handling started'],haulPaused:['Transfert suspendu','Transfer paused'],
 haulReversing:['Retour au point de départ','Returning to origin'],haulReturned:['Transfert annulé','Transfer cancelled'],
 carrying:['Caisse en main','Carrying crate'],setDown:['Déposé au sol','Set down'],latched:['Arrimage verrouillé','Tie-down engaged'],
 unlatched:['Attache ouverte','Latch open'],looseFreight:['Fermer les attaches avant le départ','Fasten all restraints before departure'],
 haulSignal:['Liaison perdue · transfert suspendu','Lost link · transfer paused'],handsBusy:['Libérer les mains et se relever','Free your hands and stand up'],
 outOfReach:['Approcher du colis','Get closer to the crate'],idle:['Aucun transfert en cours','No transfer in progress']
};
const labels={
 open:['Ouverture','Opening'],exit:['Sortie','Stepping out'],approach:['Prise en charge','Moving to cargo'],turn:['Mise en place','Positioning'],
 lift:['Levage','Lifting'],carry:['Portage','Carrying'],rack:['Glissière','Sliding rack'],walk:['Marche','Walking'],board:['Accès cabine','Boarding'],
 secure:['Arrimage','Fastening'],release:['Déverrouillage','Unfastening'],place:['Dépôt','Setting down'],safe:['Mise à l’abri','Taking shelter'],
 close:['Fermeture','Closing'],return:['Retour au poste','Returning to post'],
 pickup:['Prendre la caisse','Pick up crate'],handout:['Sortir à la main','Take in hand'],exchange:['Escorter','Escort'],
 stow:['Ranger à bord','Stow aboard'],drop:['Poser au sol','Set down'],deliver:['Remettre au quai','Hand over'],
 latch:['Attacher','Fasten'],unlatch:['Détacher','Unfasten'],setDown:['Débarquer ici','Unload here'],transfer:['Transférer','Transfer'],
 pause:['Suspendre','Pause'],resume:['Reprendre','Resume'],undo:['Ramener au départ','Return to origin']
};
export function createFreightPanel({h,btn,root,sim,opt,send,pad,t,act,keyName}){
 const {freight:f,s,chart}=sim;
 const l=(fr,en)=>opt.lang==='en'?en:fr;
 const task=()=>f.book.task;
 const lab=k=>labels[k]?.[+(opt.lang==='en')]??t(k);
 const what=p=>p.units?l('Caisse','Crate'):l('Civil','Civilian');
 const name=u=>u==='apc'?'M577':sim.spec('main').serialLabel;
 const item=p=>what(p)+' · '+pad(chart.byId(p.from));
 const owner=p=>onBoard(p.location)?name(p.location)+' / '+(p.units?l('Rack','Rack')+' '+(p.slot+1):l('Siège ','Seat ')+(p.mount.index+1)):
  p.location==='ground'?l('Au sol','On ground'):p.location==='hands'?l('En main','In hand'):pad(chart.byId(p.from));
 const driver=()=>f.actor?.name??(task()?.agent?.id==='player'?l('En main','Hand-carry'):f.byId(task()?.id)?.units?l('Chariot','Trolley'):l('Civil','Civilian'));
 const target=p=>pad(chart.byId(p.to));
 const progress=h('i',{}),status=h('b',{}),step=h('span',{}),resume=btn('',()=>send('handling',{action:task()?.paused?'resume':'pause'}),{'data-freight':'hold'});
 const card=h('section',{cls:'haul-status'},h('div',{},status,step,h('div',{cls:'haul-track'},progress)),resume);
 card.hidden=true;root.append(card);
 function quick(){
  const job=task();
  if(job)return job.paused?{action:'handling',label:lab('resume'),arg:{action:'resume'}}:{action:'speed',label:'×'+s.rate,code:'KeyY'};
  const pick=f.prompt();
  return pick?{action:'handling',label:lab(pick.action),arg:pick,code:'KeyE'}:null;
 }
 function update(){
  const job=task(),p=f.held(),frame=f.frame;
  const show=!!(job||p);
  card.hidden=!show;root.classList.toggle('on-haul',show);
  if(!show)return;
  resume.hidden=!job;
  if(job){
   const rate=Math.round(frame.progress*100);
   const desc=job.paused?t('haulPaused'):job.blocked?t(job.blocked):job.direction<0?t('haulReversing'):lab(frame.phase);
   status.textContent=driver()+'  /  '+desc;
   step.textContent=what(f.byId(job.id))+'  ·  '+target(f.byId(job.id))+'  ·  '+rate+' %';
   progress.style.width=rate+'%';resume.textContent=lab(job.paused?'resume':'pause');
   resume.disabled=!!job.blocked;
  }else{
   const dist=distance(s.player,f.deliverAt(p));
   const u=f.current();
   const approach=dist<35?target(p):l('Porte ','Hatch ')+name(u);
   status.textContent=what(p)+' → '+approach+'  ·  '+Math.round(dist<35?dist:distance(s.player,f.access(u)))+' m';
   step.textContent=keyName('KeyE')+' · '+lab(f.prompt()?.action??'drop');
  }
  card.classList.toggle('holding',!job);
 }
 function menu(){
  const job=task(),own=f.held(),u=f.current(),at=f.berth(u),pick=f.prompt();
  const control=(action,p=null,unit=u,label=lab(action),main=false)=>act(label,'handling',{action,id:p?.id,unit},{cls:main?'main':'','data-freight':action,'data-bill':p?.id??''});
  const board=h('section',{cls:'haul-board'},h('h3',{},l('Manifeste','Manifest')+' · '+name(u)));
  if(job){
   const q=f.byId(job.id),pct=Math.round(f.frame.progress*100);
   board.append(h('p',{},item(q)+' → '+target(q)),h('b',{},driver()+' · '+lab(f.frame.phase)+' · '+pct+' %'),
    h('div',{cls:'flight-actions'},control(job.paused?'resume':'pause'),control('undo'),act('×'+s.rate+' · '+l('Vitesse','Rate'),'speed')));
   return board;
  }
  const bills=f.lots.filter(p=>!['done','away'].includes(p.location)&&(onBoard(p.location)||p.location===at?.id||p.location==='ground'||p===own));
  const porters=f.porters();
  if(!own&&!s.main.airborne&&porters.length&&bills.some(p=>p.units)){
   const active=porters.find(m=>m.id===f.book.preferred)?.id??'';
   const group=h('div',{cls:'flight-actions haul-porters'});
   for(const m of [{id:'',name:l('Auto','Auto')},...porters]){
    const label=m.id?m.name.split(' ').at(-1):m.name;
    const mark=btn(label,()=>{
     const r=send('handling',{action:'assign',marine:m.id||null});
     if(!r?.ok)return;
     for(const button of group.children){
      button.classList.toggle('sel',button===mark);button.setAttribute('aria-pressed',String(button===mark));
     }
    },{'data-porter':m.id||'auto','aria-pressed':String(m.id===active),cls:m.id===active?'sel':''});
    group.append(mark);
   }
   board.append(h('small',{},l('Marine affecté au fret','Assigned Marine')),group);
  }
  for(const p of bills){
   const source=onBoard(p.location),slot=source?p.location:u,actions=[];
   const here=source?f.berth(slot):at,transfer=slot==='main'?'apc':'main';
   if(!own||p===own){
    if(source&&f.enabled(slot)&&(f.reach(slot)||f.parked()&&f.reach('main'))){
     if(p.to===here?.id)actions.push(control('exchange',p,slot,p.units?lab('deliver'):l('Mettre à l’abri','Escort to safety'),true));
     actions.push(control(p.secured?'unlatch':'latch',p,slot));
     if(s.apc&&f.enabled(transfer))actions.push(control('transfer',p,transfer,lab('transfer')+' → '+name(transfer)));
     if(sim.field)actions.push(control('setDown',p,slot));
     if(sim.field&&p.units&&!s.seat&&f.reach(slot))actions.push(control('handout',p,slot));
    }else if(!source){
     if(pick?.id===p.id)actions.push(control(pick.action,p,u,undefined,true));
     if(p===own){
      if(pick?.action!=='drop')actions.push(control('drop',p));
     }else if(f.reach(u)&&pick?.action!=='exchange')actions.push(control('exchange',p,u,p.units?l('Charger','Load'):l('Embarquer','Board')));
    }
   }
   const access=source?(p.secured?l('Attaché','Secured'):l('Détaché','Loose')):Math.round(distance(s.seat?sim.body():s.player,f.locate(p)))+' m';
   board.append(h('div',{cls:'haul-bill'+(p.secured===false?' loose':'')},
    h('b',{},item(p)+' → '+target(p)),h('span',{},owner(p)+' · '+access),
    actions.length?h('div',{cls:'flight-actions'},actions):null));
  }
  if(!bills.length)board.append(h('p',{},t('noFreight')));
  if(sim.field)board.append(h('p',{},l('À pied, approchez de la caisse. E la prend, la pose, la range à une porte ou la livre au repère. Un civil suit le trajet jusqu’au siège réservé.',
   'Walk up to a crate. E picks it up, sets it down, stows it at a hatch or delivers it at the marker. Civilians walk to a reserved seat.')));
  return board;
 }
 return {menu,quick,update};
}
