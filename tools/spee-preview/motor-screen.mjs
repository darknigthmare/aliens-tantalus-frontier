import {MOTORS,UD4L,M577,BOARD_SYSTEMS,SYSTEM_BY_ID} from '../../src/spee/core/motor-pool.mjs';
import {HULLS,HOME_HULL} from '../../src/spee/game/shipyard.mjs';
import {patrolCard} from '../../src/spee/game/patrol.mjs';
const types={air:['Aéronefs','Aircraft'],rail:['Rail et ascenseurs','Rail and lifts'],exosuit:['Exosquelettes','Exosuits'],ground:['Terrestres','Ground'],space:['Espace','Space'],
 maritime:['Navires','Marine'],submersible:['Submersibles','Submersibles'],ship:['Vaisseaux','Ships'],station:['Stations','Stations'],class:['Classes','Classes'],concept:['Concepts','Concepts'],wreck:['Épaves','Wrecks']};
const names={morale:['Moral','Morale'],security:['Protection','Protection'],research:['Recherche','Research'],healing:['Soins','Care'],repair:['Réparation','Repair'],detection:['Détection','Detection']};
const deck=i=>'ABCD'[i];
const key=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
export const motorScreenState=(id=UD4L.id)=>({tab:patrolCard(id)?.family==='ship'?'ships':'motors',id,find:'',kind:'',page:0,feedback:''});
export function motorScreen({h,btn,show,studio,c,lang,close,persist,launch,state:s,audio}){
 const en=lang==='en',l=(fr,uk)=>en?uk:fr,word=t=>t[+en],d=c.duty,y=d.yard,trial=d.trial;
 const title=h('h2',{},l('Parc de bord','Flight deck'));
 const header=h('header',{},h('i',{cls:'leds'}),title,btn(l('Fermer','Close'),close,{'data-close':''}));
 const body=h('div',{cls:'body'}),footer=h('footer',{}),side=h('div',{cls:'bench-side'});
 const screen=h('section',{cls:'sheet stores motor-pool',role:'dialog','aria-label':title.textContent},header,body,footer);
 const badge=h('small',{}),name=h('h2',{}),stage=h('div',{cls:'bench-view',tabIndex:0,'aria-label':l('Faire pivoter','Rotate')}),
  specs=h('div',{cls:'bench-data'}),actions=h('div',{cls:'bench-keys'});
 side.append(h('div',{cls:'bench-id'},badge,name),stage,specs,actions);
 const say=r=>{
  if(r.ok){if(!trial)persist();s.feedback='';audio.play('ok');return;}
  s.feedback=({power:l('Puissance insuffisante','Not enough power'),sockets:l('Deux emplacements occupés sur ce pont','Both deck sockets in use'),
   license:l('Brevet requis','Qualification required'),funds:l('Réquisitions insuffisantes','Insufficient requisitions'),service:l('Entretien requis','Service required'),
   busy:l('Sortie en cours','Deployment in progress'),away:l('Le blindé est resté au sol','The APC stayed on the ground')})[r.reason]??l('Indisponible','Unavailable');
  audio.play('refuse');
 };
 const quote=()=>trial?l('Simulateur · aucun impact sur la carrière','Simulator · no effect on career'):c.state.wallet.req+' RQ';
 const refreshMessage=()=>{
  footer.replaceChildren(h('div',{cls:'bench-note',role:'status'},s.feedback||quote()));
  if(trial&&s.tab==='ships')footer.append(btn('AVP '+(y.avp?'✓':'+'),()=>{
   y.crossover(!y.avp);if(!y.avp&&patrolCard(s.id).avp)s.id=HOME_HULL.id;s.page=0;fill();
  },{'data-fleet-avp':''}));
  if(!trial&&d.parked.phase==='deployed'&&d.parked.siteId.startsWith('patrol-'))footer.append(btn(l('Rapatrier · 2 j','Recover · 2 d'),()=>{say(d.tow());fill();}));
 };
 const pair=(label,value)=>h('div',{},h('small',{},label),h('b',{},value));
 let shown='';
 function select(id,render=true){
  s.id=id;s.feedback='';
  if(patrolCard(id).family==='ship')y.select(id);
  if(render)fill();
 }
 function display(){
  const q=patrolCard(s.id),ship=q.family==='ship',m=s.tab==='systems',offer=d.offer(q.id),control=offer.reason==='nested'?UD4L:q;
  const type=word(types[ship?q.kind:q.family]);
  badge.textContent=[q.serialLabel,type,ship?(q.className??q.shape):q.fit].join(' / ').toUpperCase();
  name.textContent=q.name;
  if(shown!==q.id){studio.motor(q,stage);shown=q.id;}
  const cards=h('div',{cls:'bench-specs'},
   pair(l('Coque','Hull'),q.hull),pair(l('Vitesse','Speed'),q.top?Math.round(q.top*3.6)+' km/h':l('Fixe','Fixed')),
   pair(l('Fret','Cargo'),q.cargo),pair(ship?l('Puissance','Power'):l('Places','Seats'),ship?q.power:q.remote?l('Drone','Drone'):q.seats.length));
  const readout=report(),hints=q.base===9||control===UD4L?l('Pont C · Cheyenne · M577 · sortie à pied','Deck C · Cheyenne · M577 · on foot'):
   q.envelope==='mooring'?l('Inspecter la structure avec le drone de service.','Inspect this structure with a service drone.'):
   ship?l('Aller-retour orbital · fret et secours','Orbital round trip · cargo and rescue'):
   q.trial?l('Étude de conduite','Driving study'):l('Reconnaissance, fret et secours','Reconnaissance, freight and rescue');
  specs.replaceChildren(h('div',{cls:'bench-rule'},h('b',{},ship?l('Configuration de bord','Board configuration'):l('Autonomie','Endurance')),
   h('span',{},ship?readout.power:Math.round(offer.unit?.fuel??q.tank)+' / '+q.tank+' L')),cards,h('div',{cls:'bench-hint'},hints));
  actions.replaceChildren();
  if(offer.cost)actions.append(btn(l('Obtenir le brevet','Qualify')+' · '+offer.cost+' RQ',()=>{say(d.permit(q.id));fill();},{cls:'main','data-permit':''}));
  else if(!offer.ok&&offer.reason!=='nested')actions.append(h('b',{},offer.reason==='away'?l('M577 en attente de récupération','M577 awaiting recovery'):l('Engin indisponible','Unavailable')));
  else actions.append(btn(offer.reason==='nested'?l('Partir en Cheyenne','Deploy by Cheyenne'):l('Prendre les commandes','Take control'),()=>{
   const r=launch(control.id);if(!r?.ok){say(r??{ok:false});refreshMessage();}
  },{cls:'main','data-launch-patrol':control.id}));
  if(!trial&&!offer.cost&&(offer.service>0||offer.reason==='nested'))actions.append(btn(l('Réviser','Service')+' · '+(offer.reason==='nested'?36:offer.service)+' RQ',()=>{say(d.service(q.id));fill();}));
  if(!m)actions.append(btn(l('Modules de bord','Ship modules'),()=>switchTab('systems')));
  else actions.append(btn(l('Parc','Motor pool'),()=>switchTab('motors')));
  if(!m&&q.id!==UD4L.id)actions.append(btn('UD-4L',()=>{switchTab('motors');select(UD4L.id);}));
  refreshMessage();
 }
 function report(){
  const {live,draw,budget,offline,sockets,effects}=y.load;
  return {power:live+' / '+budget+(draw!==live?' · '+(draw-live)+' '+l('hors ligne','offline'):''),
   info:h('div',{cls:'motor-bus'},h('div',{cls:'bench-rule'},h('b',{},l('Bus de bord','Power bus')),h('b',{},live+' / '+budget)),
   h('div',{cls:'bus-effects'},Object.entries(effects).map(([k,n])=>h('span',{},word(names[k]),h('b',{},' +'+n.toFixed(1))))),
   h('div',{cls:'bus-rack'},sockets.flatMap((list,n)=>list.map(id=>btn(deck(n)+' · '+id.slice(-3)+' ×',()=>{say(d.fit(id));fill();},
   {cls:offline.includes(id)?'bad':'sel','data-unfit':id,title:word(names[SYSTEM_BY_ID[id].effect])})))) )};
 }
 const token=q=>s.tab==='motors'?q.family:s.tab==='ships'?q.kind:q.effect;
 const tabs=h('div',{cls:'tabs'}),wrap=h('div',{cls:'pool-list'}),bar=h('div',{cls:'bench-find'}),list=h('div',{cls:'list'}),pages=h('div',{cls:'bench-pages'});
 const find=h('input',{type:'search',placeholder:l('Nom ou numéro','Name or number'),'aria-label':l('Recherche','Search'),on:{input:e=>{s.page=0;s.find=e.target.value;fill();}}});
 const type=h('select',{'aria-label':l('Famille','Family'),on:{change:e=>{s.kind=e.target.value;s.page=0;fill();}}});
 bar.append(find,type);wrap.append(bar,pages,list);
 const source=()=>s.tab==='systems'?BOARD_SYSTEMS:(s.tab==='motors'?MOTORS:HULLS).filter(m=>(trial||!m.trial)&&(!m.avp||y.avp));
 function fill(){
  const modules=s.tab==='systems';
  const filter=key(s.find),items=source().filter(m=>(!s.kind||token(m)===s.kind)&&(!filter||key([m.id,m.name,m.serialLabel,token(m),m.className,m.fit,modules?word(names[m.effect]):''].join(' ')).includes(filter)));
  const total=Math.max(1,Math.ceil(items.length/20));
  s.page=Math.min(s.page,total-1);const jump=n=>{s.page=(s.page+n+total)%total;body.scrollTop=0;fill();};
  pages.replaceChildren(btn('‹',()=>jump(-1),{disabled:total===1,'aria-label':l('Précédent','Previous')}),
   h('span',{},items.length+' · '+(s.page+1)+' / '+total),btn('›',()=>jump(1),{disabled:total===1,'aria-label':l('Suivant','Next')}));
  list.replaceChildren(...items.slice(s.page*20,s.page*20+20).map(q=>{
   if(modules){
    const mounted=y.rack.includes(q.id);
    return btn([h('small',{},deck(q.deck)+' '+q.id.slice(-3)),h('span',{},word(names[q.effect])+' +'+q.rating.toFixed(1),h('small',{},q.power+' MW · '+l('niveau ','grade ')+q.level)),
     h('small',{},mounted?l('Retirer','Remove'):y.has(q.id)?l('Installer','Fit'):q.cost+' RQ')],
    ()=>{say(d.fit(q.id));fill();},{cls:'item'+(mounted?' sel':''),'data-fit':q.id});
   }
   return btn([h('small',{},q.serialLabel),h('span',{},q.name,h('small',{},word(types[token(q)])+(q.fit?' · '+q.fit:''))),h('small',{},q.id===s.id?'◆':'›')],()=>select(q.id),
    {cls:'item'+(q.id===s.id?' sel':''),'data-motor':q.id});
  }));
  if(!items.length)list.append(h('p',{},l('Aucune fiche correspondante.','No matching entry.')));
  if(modules){body.querySelector('.motor-bus')?.remove();body.insertBefore(report().info,wrap);}
  display();
 }
 function switchTab(tab,reset=true){
  if(reset){s.page=0;s.kind='';s.find='';s.feedback='';}
  s.tab=tab;
  if(tab==='motors'&&patrolCard(s.id)?.family==='ship')s.id=UD4L.id;
  if(tab!=='motors')s.id=y.hull.id;
  tabs.replaceChildren(...[['motors',l('Véhicules','Vehicles')],['ships',l('Vaisseaux','Ships')],['systems',l('Modules','Modules')]].map(([k,label])=>btn(label,()=>switchTab(k),{cls:tab===k?'sel':'','data-pool-tab':k})));
  find.value=s.find;
  type.replaceChildren(h('option',{value:''},l('Tout','All')),...[...new Set(source().map(token))].map(k=>h('option',{value:k,selected:s.kind===k},word((tab==='systems'?names:types)[k]))));
  body.replaceChildren(tabs,wrap);body.scrollTop=0;fill();
 }
 let drag=null;
 stage.onpointerdown=e=>{if(e.target.closest('button'))return;stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];};
 stage.onpointerup=stage.onpointercancel=()=>{drag=null;};
 stage.onpointermove=e=>{if(drag){studio.turn((e.clientX-drag[0])*.012,(e.clientY-drag[1])*.012);drag=[e.clientX,e.clientY];}};
 stage.onwheel=e=>{e.preventDefault();studio.zoom(-Math.sign(e.deltaY)*.08);};
 stage.append(h('div',{cls:'bench-tools'},btn('↶',()=>studio.turn(-.6,0),{'aria-label':l('Tourner','Rotate')}),btn('−',()=>studio.zoom(-.12),{'aria-label':l('Éloigner','Zoom out')}),btn('+',()=>studio.zoom(.12),{'aria-label':l('Agrandir','Zoom in')})));
 show('dock',screen,side);switchTab(s.tab,false);
}
