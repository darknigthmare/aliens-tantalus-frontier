// Service roster lives under local traffic, alongside the civilian plot.
// All changes of orders still require the appropriate physical station.
import {trafficRadar} from './traffic-radar.mjs';
import {WORLDS} from '../../src/spee/game/catalog.mjs';
import {HOME,MIN_HULL} from '../../src/spee/game/fleet.mjs';
import {dutyHull} from '../../src/spee/game/fleet-watch.mjs';
import {patrolPlan,roomLabel} from '../../src/spee/game/patrol-plans.mjs';
import {fleetText,fleetControl} from '../../src/spee/game/fleet-labels.mjs';
import {trafficWord,trafficAction,trafficCue} from '../../src/spee/game/orbital-labels.mjs';
import {decimal,distance,duration,why} from './navigation-labels.mjs';
import './fleet.css';

export function fleetPanel(m,report,id){
 const {h,key,pairs,ink,badge,row,go,open,fr,l,state,sim}=m;
 const {watch,status}=report,s=sim.s;
 const wrd=k=>fleetText(k,fr),tag=k=>trafficWord(k,fr);
 const unit=watch.roster.find(a=>id==='fleet:'+a.id)??watch.roster[0];
 id='fleet:'+unit.id;
 const q=watch.units.find(q=>q.id===id),spec=dutyHull(unit.id);
 const current=id===status?.id,visitor=current&&status.visitor,aboard=visitor?.fleet;
 const opt=state.orbital,lang=fr?'fr':'en',draft=unit.draft,freight=unit.role==='freight';
 const chosen=(target,deck)=>open('traffic',{orbital:{key:report.key,id:target,deck}});
 const command=(name,title,where,cls='')=>key(title,()=>go('traffic',{action:name,id:where}),
  'fleet-'+name+(where===undefined?'':'-'+where),{cls});
 const title=k=>(WORLDS[k]?.[lang]??k);
 const days=n=>Math.ceil(n)+l(' j',' d');
 const material=freight?l('alliage','alloy'):'O₂';
 const emergency=status?.phase==='hold'&&report.home.why==='fuel'?
  key(l('Appeler les secours','Call for rescue'),()=>go('rescue'),'fleet-rescue',{cls:'bad'}):
  key(tag('return'),()=>go('return'),'fleet-return');
 const roster=h('section',{cls:'nav-section fleet-roster'},
  row(key('← '+tag('traffic'),()=>chosen('port'),'fleet-back'),key(l('Pilotage','Flight'),()=>open('flight'),'flight')),
  badge(tag('service')+'  /  '+l('Jour ','Day ')+Math.floor(watch.day)),
  h('div',{cls:'fleet-cards'},watch.roster.map(a=>{
   const contact=watch.units.find(q=>q.unitId===a.id);
   const spot=a.status==='transit'?a.place.a+' → '+a.place.b:a.at;
   return key([h('b',{},a.name),h('small',{},wrd(a.role+'Role')),
    h('span',{},spot),h('small',{},contact?distance(contact.rangeM,fr):wrd(a.status))],
    ()=>chosen('fleet:'+a.id),'fleet-'+a.id,{cls:a===unit?'picked':'','aria-pressed':String(a===unit)});
  })),
  ink(l('Le calendrier de carrière règle les arrivées et les travaux. Seules les coques au mouillage local sont accessibles.',
    'The career clock governs arrivals and shipyard work. Only locally moored vessels may be boarded.')));
 function actions(){
  if(!q)return ink(l('Contact distant. Aucun transfert hors de ce système.','Remote contact. Transfers stay within this system.'));
  if(status?.durationS)return h('div',{},ink(trafficCue(status,fr),'code'),row(
   key(l('Suivre la manœuvre','Watch manoeuvre'),m.close,'fleet-view',{cls:'main'}),emergency));
  if(!current){
   if(['manual','assist'].includes(s.mode))return h('div',{},ink(l('Alignez-vous à 8 m du point d’attente ou à 3 m du sas, à moins de 1,3 m/s.',
    'Align within 8 m of the holding point or 3 m of the collar, below 1.3 m/s.')),
    row(command('resume',l('Reprendre la formation','Match formation'),id,'main'),emergency));
   if(!['station','berth'].includes(s.mode)&&status?.phase!=='hold')return row(
    status?.id?key(l('Retour au poste actif','Back to active station'),()=>chosen(status.id),'fleet-now'):null,emergency);
   return q.why?ink(why(q.why,fr),'warning'):row(command('go',l('Lancer le rendez-vous','Launch rendezvous'),id,'main'));
  }
  if(aboard)return h('div',{},ink(trafficCue(status,fr),'code'),
   row(!aboard.phase?command('use',trafficAction(status,fr),undefined,'main'):null,command('leave',tag('leave'))),
   row(emergency));
  if(status.phase==='docked')return row(command('enter',tag('enter'),undefined,'main'),command('release',tag('release')),emergency);
  return row(command('primary',trafficAction(status,fr),undefined,'main'),emergency,
   !unit.signed?command('manual',l('Vol manuel','Manual flight')):null);
 }
 const route=unit.status==='transit';
 const cargo=['freight','relief'].includes(unit.role);
 const dest=unit.to??draft?.target;
 const caption=unit.status==='yard'?l('Construction','Construction'):unit.status==='dock'?l('Rénovation','Refit'):l('Ordres de route','Sailing orders');
 const orders=h('div',{cls:'fleet-orders'},badge(caption),
  dest?h('h3',{},title(dest)):null,
  route||unit.status==='yard'?h('progress',{value:String(route?unit.place.t:unit.built),max:'1',
    'aria-label':route?l('Étape','Leg'):caption}):null,
  pairs(dest&&[l('Route','Course'),unit.at+' → '+dest],
   [draft?l('Durée estimée','Estimated time'):l('Reste','Time left'),days(draft?.days??unit.daysLeft)],
   route&&[l('Étape','Leg'),unit.place.a+' → '+unit.place.b+' · '+Math.floor(unit.place.t*100)+' %'],
   draft&&cargo&&[l('Lot prévu','Draft manifest'),draft.load+' / '+draft.available+' '+material],
   unit.order&&cargo&&[l('Lot embarqué','Cargo aboard'),unit.order.units+' '+material],
   (!!draft||route)&&[l('Préparation','Preparation'),unit.prepared?l('Usure −1','Wear −1'):l('Ordinaire','Standard')],
   unit.last&&[l('Dernière escale','Last call'),unit.last.to+' · '+days(unit.last.day)],
   unit.last?.receipt&&[unit.last.units+' '+material,unit.last.pending?unit.last.pending+l(' tours de théâtre',' theatre ticks'):unit.last.waiting?unit.last.waiting+l(' à quai',' on the quay'):l('Livré','Delivered')]),
  draft?.blocked?ink(why(draft.blocked,fr),'warning'):null,
  unit.signed?ink(l('Ordre signé. Le bâtiment partira après votre éloignement. La passerelle peut encore retirer l’ordre.',
   'Orders signed. The ship will depart after you clear the berth. Withdraw orders at the helm.'),'warning'):null,
  unit.status==='yard'?ink(l('Atelier accessible. Un quart de soudure par jour. Le dernier jour est réservé au chantier.',
   'Workshop open. One welding shift per day. The last day belongs to the yard.')):null,
  draft&&!unit.signed?ink({
   freight:l('Au départ, le lot d’alliage est retiré du stock de la colonie.','Alloy comes out of the colony stock on departure.'),
   relief:l('Un chargement d’oxygène coûte 40 RQ au départ.','An oxygen load costs 40 RQ on departure.'),
   escort:l('La garde consomme 20 coups et 1 L. L’escorte protège les colonies en crise.',
    'Stand watch for 20 rounds and 1 L. Escorts protect colonies in crisis.'),
   survey:l('La première reconnaissance d’un système rapporte 60 crédits.','Earn 60 credits for the first survey of a system.')
  }[unit.role]):null);
 const main=h('section',{cls:'nav-section fleet-ship'},badge(spec.serialLabel+' / '+wrd(unit.role+'Role')),
  h('h3',{},unit.name+' · '+wrd(unit.status)),actions(),
  q&&!aboard?pairs([l('Sas','Airlock'),distance(q.collarM,fr)],
   [l('Point d’attente','Holding point'),distance(q.holdM,fr)],
   Number.isFinite(q.durationS)&&[l('Trajet','Flight time'),duration(q.durationS,fr)],
   Number.isFinite(q.cost)&&[l('Carburant requis','Fuel cost'),decimal(q.cost,2,fr)+' L']):null,
  orders);
 const crew=h('div',{cls:'fleet-crew'},badge(l('Équipage','Ship’s company')),
  h('div',{cls:'fleet-members'},unit.crew.map(p=>h('div',{cls:p.on?'active':''},
   h('b',{},p.name),h('span',{},p.on?l('Quart','Duty'):l('Repos','Rest')),
   h('small',{},l('Santé ','Health ')+p.hp+' · '+l('Fatigue ','Fatigue ')+p.fatigue)))),
  pairs([l('Coque','Hull'),unit.status==='yard'?Math.round(unit.built*100)+' %':unit.hull+' %'],
   [l('Capteurs','Sensors'),unit.sensors+' %'],
   [l('Carburant','Fuel'),unit.fuel+' L'],spec.charge&&[l('Munitions','Rounds'),unit.rounds],
   [l('Maintenance','Repair kits'),unit.kits],[l('Soins','Care kits'),unit.medical]));
 function stations(){
  const plan=patrolPlan(spec),deck=plan.decks[opt?.id===id?opt.deck:-1]??plan.decks[aboard.deck];
  const focus=plan.decks[aboard.deck].consoles.find(o=>o.id===visitor.focus);
  const target=focus?.op==='destination'&&draft&&!unit.signed&&!aboard.phase&&!aboard.order&&!visitor.guide;
  const posts=deck.consoles.filter(c=>c.op!=='socket'&&(unit.status!=='yard'||['diagnose','hull','gear','service','lift','ladder','hoist'].includes(c.op)));
  return h('section',{cls:'nav-section fleet-posts'},
   badge(l('Postes de bord','Duty stations')),
   target?h('div',{cls:'fleet-courses'},Object.keys(WORLDS).filter(k=>k!==unit.at&&(unit.hull>=MIN_HULL||k===HOME)).map(k=>
     command('course',k+' · '+title(k),k,k===draft.target?'picked':''))):null,
   row(plan.decks.map(d=>key(d.letter+((d.index===aboard.deck)?' •':''),()=>chosen(id,d.index),'fleet-deck-'+d.letter,
    {'aria-label':l('Pont ','Deck ')+d.letter,cls:d===deck?'picked':''}))),
   ink(l('Choisissez le trajet. Sur place, utilisez le poste avec E.','Choose a route. Use E at the station.')),
   h('div',{cls:'fleet-stations'},posts.map(c=>key([h('b',{},c.roomId),h('span',{},fleetControl(c,unit,fr)),
    h('small',{},roomLabel(c.room,lang))],()=>go('traffic',{action:'guide',id:c.id}),'fleet-guide-'+c.id,
     {cls:c.id===visitor.focus||c.id===visitor.guide?'picked':'','data-station':c.op,disabled:!!(aboard.phase||aboard.order)}))));
 }
 let plot=null;
 if(aboard)roster.append(crew);
 else if(q){
  const panel=h('canvas',{'aria-label':l('Manœuvre locale de la flotte','Local fleet manoeuvre')});
  plot=trafficRadar(panel,{report,selected:q,fr,onSelect:chosen});
  roster.append(panel,ink(l('Triangles bleus · Unités de la section','Blue triangles · Section vessels')));
 }
 return {dispose:plot?.dispose,root:h('div',{cls:'nav-fleet'+(aboard?' aboard':'')},roster,main,aboard?stations():h('section',{cls:'nav-section'},crew))};
}
