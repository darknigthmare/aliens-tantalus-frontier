import {FIELD_KITS,TRADES,MODULES,slotLimit,tune} from '../../src/spee/game/field-doctrine.mjs';
import {REGIONS,hasInjury} from '../../src/spee/game/crew-injuries.mjs';
import {SPECIALTIES} from '../../src/spee/game/service.mjs';
import {regionLabel} from './tactical-panel.mjs';
import './squad-program.css';

const pages={kits:['Kits','Kits'],modules:['Modules','Modules'],people:['Qualifications','Qualifications'],
 care:['Soins','Care'],jobs:['Travaux','Jobs']};
const names={study:['Étude','Study'],qualify:['Formation','Training'],fit:['Montage','Assembly'],care:['Rééducation','Rehabilitation'],
 shield:['Écran','Shield'],research:['Recherche','Research'],workshop:['Atelier','Workshop'],parts:['Pièce','Part'],medical:['Fourniture médicale','Medical supply']};
const reasons={
 busy:['Indisponible pendant le service','Unavailable during a deployment'],pending:['Déjà en file','Already queued'],
 required:['Une mission exige sa présence','Required for an active mission'],tour:['Utilisez le kit lors d’une mission réussie','Use this kit on a successful mission'],
 full:['File pleine','Queue full'],funds:['Réquisitions insuffisantes','Insufficient requisitions'],
 healthy:['Aucune lésion','No injury'],level:['Niveau de kit insuffisant','Kit level too low'],
 incompatible:['Incompatible avec ce kit','Incompatible with this kit'],overlap:['Déplacez le module déjà posé','Move the existing module'],
 edge:['Le module dépasse du support','Module outside the grid'],capacity:['Capacité du support dépassée','Over mount capacity'],
 invalid:['Indisponible','Unavailable'],select:['Équipez un kit','Equip a kit']
};
const mod=id=>MODULES.find(m=>m.id===id);
export function openSquadProgram({c,page,back,h,btn,pair,L,sheet,persist,audio}){
 const program=c.program,main=h('div',{cls:'sp-panel'});
 const label=q=>pair([q.fr,q.en]),l=(fr,en)=>pair([fr,en]);
 const small=(...text)=>h('small',{},...text),title=(...v)=>h('h3',{},...v);
 const stack=(...v)=>h('div',{cls:'sp-stack'},v),columns=(a,b)=>h('div',{cls:'sp-split'},a,b);
 const name=id=>c.mate(id).name,word=k=>pair(names[k]??pages[k]??reasons[k]??reasons.invalid);
 const button=(key,value,on,opts={})=>btn(value,on,{'data-program':key,...opts});
 const time=q=>q.left?q.left+' h':l('Prêt au retour','Ready on return');
 const price=q=>q.stock?'1 × '+word(q.stock):q.req+' '+L('req');
 let selected=program.state.kit??'gunner',crew=c.state.squad.find(id=>id!=='alden3')??'lindholm';
 let item='cycle',where=0,feedback='';
 const pick=(key,fn)=>{fn();feedback='';draw(key);};
 const act=(key,r,msg)=>{
  if(r.ok){feedback=msg;persist();audio.play('ok');}
  else{feedback=word(r.reason);audio.play('refuse');}
  draw(key);
 };
 function queue(type,target,trade=null){
  const key=type+'-'+target+(trade?'-'+trade:''),q=program.quote(type,target,trade);
  const summary=q.ok?time(q)+' · '+price(q):word(q.reason);
  return button(key,[h('b',{},word(type)),small(summary)],()=>{
   const r=program.book(type,target,trade);
   act(key,r,word(type)+' · '+price(q)+' · '+time(q));
  },{disabled:!q.ok,cls:'sp-buy'});
 }
 function kits(s){
  const options=Object.values(FIELD_KITS).map(k=>button('select-'+k.id,[
   h('b',{},label(k)),small(k.id===s.kit?l('Équipé','Equipped'):pair(k.action))
  ],()=>pick('select-'+k.id,()=>{selected=k.id;}),{'aria-pressed':String(k.id===selected)}));
  const a=s.kits[selected],k=tune(selected,a.grid),equipped=k.id===s.kit;
  return columns(h('div',{cls:'sp-list'},options),stack(
   title(label(k),' · ',pair(k.action)),h('p',{},pair(k.detail)),
   h('div',{cls:'sp-tags'},small(k.seconds?k.seconds+' s':l('Immédiat','Immediate')),
    small(l('Délai ','Cooldown '),k.reload,' s'),small(k.cell?(k.cell==='m314'?'M314':l('Lampe','Light'))+' −'+k.cost+' %':l('Une trousse','One kit'))),
   h('div',{cls:'sp-note'},l('Niveau ','Level '),a.rank,' / 2 · ',a.tours,' ',l(a.tours>1?'sorties réussies':'sortie réussie',a.tours===1?'successful mission':'successful missions'),
    small(a.grid.length?a.grid.map(q=>label(mod(q.id))).join(' · '):l('Aucun module','No modules'))),
   button('equip',equipped?l('Retirer le kit','Unequip kit'):l('Équiper','Equip'),()=>act('equip',program.edit(equipped?null:selected),
    equipped?l('Kit retiré','Kit removed'):label(k)+' · '+l('équipé','equipped')),{cls:equipped?'':'main'}),
   selected==='phalanx'&&!s.shield?queue('shield','phalanx'):null,
   a.rank<2?queue(a.rank?'fit':'study',selected):null,
   equipped?button('edit',l('Adapter le support','Configure the mount'),()=>pick('modules',()=>{page='modules';})):null,
   small(l('Agissez depuis les ordres en mission. Votre spécialité et votre tenue sont conservées.',
    'Use the orders panel on a mission. Your specialty and outfit stay unchanged.'))));
 }
 function modules(s){
  if(!s.kit)return button('select-first',word('select'),()=>pick('kits',()=>{page='kits';}));
  const k=FIELD_KITS[s.kit],a=s.kits[s.kit],q=mod(item),existing=a.grid.find(x=>x.id===item),used=new Map();
  for(const g of a.grid)for(const d of mod(g.id).shape)used.set(g.at+d,g.id);
  const trial=program.preview(item,where);
  const preview=trial.ok?trial.cells:q.shape.map(d=>d+where);
  const root=stack(title(label(k),' · ',used.size,' / ',slotLimit(a.rank)),
   h('div',{cls:'sp-grid'},Array.from({length:6},(_,i)=>{
    const occupant=used.get(i),mark=preview.includes(i)?trial.ok?'fits':'blocked':'';
    return button('cell-'+i,[h('b',{},String(i+1)),small(occupant?label(mod(occupant)):'·')],()=>pick('cell-'+i,()=>{where=i;}),
     {'aria-pressed':String(where===i),'data-fit':mark});
   })),
   h('p',{},item==='boost'?pair(k.boost):pair(q.detail)),
   small(trial.ok?l('Après pose ','After fitting ')+trial.used+' / '+slotLimit(a.rank):word(trial.reason)),
   button('place',existing?l('Déplacer','Move'):l('Poser','Fit'),()=>act('place',program.move(item,where),label(q)+' · '+(where+1)),{disabled:!trial.ok||existing?.at===where,cls:'main'}),
   existing?button('remove',l('Déposer','Remove'),()=>act('remove',program.move(item,null),l('Module retiré','Module removed'))):null,
   button('reset',l('Vider le support','Clear the mount'),()=>act('reset',program.move(null),l('Support vide','Mount cleared')),{disabled:!used.size}));
  return columns(stack(title(l('Choisissez un module','Select a module')),
   h('div',{cls:'sp-list'},MODULES.map(m=>button('mod-'+m.id,[h('b',{},label(m)),small(m.cost+' '+(m.cost>1?l('cases','slots'):l('case','slot'))+' · '+l('Niveau ','Level ')+m.rank)],
    ()=>pick('mod-'+m.id,()=>{item=m.id;where=a.grid.find(g=>g.id===item)?.at??0;}),{'aria-pressed':String(item===m.id)}))),
   small(l('Sélectionnez une case de départ et confirmez la pose. Chaque kit conserve ses réglages.',
    'Choose a starting cell, then confirm. Each kit keeps its own setup.'))),root);
 }
 function people(s){
  const roster=c.crewIds().filter(id=>id!=='alden3');
  if(!roster.includes(crew))crew=roster[0];
  const m=c.mate(crew);
  return columns(h('div',{cls:'sp-list'},roster.map(id=>button('person-'+id,
   [h('b',{},name(id)),small(s.skills[id]?label(TRADES[s.skills[id]]):'—')],()=>pick('person-'+id,()=>{crew=id;}),
   {'aria-pressed':String(crew===id)}))),stack(title(m.name,' · ',label(SPECIALTIES[m.cls])),
   small(l('Une qualification à la fois. La spécialité reste acquise.','Only one qualification at a time. The specialty is retained.')),
   Object.values(TRADES).map(t=>h('section',{cls:'sp-card'},
    h('b',{},label(t),' · ',pair(t.action),' · ',t.points,' ',l('PC','CP')),small(pair(t.detail)),
    s.skills[crew]===t.id?h('strong',{},l('En service','On duty')):queue('qualify',crew,t.id)))));
 }
 function patients(s){
  const data=c.state;
  const patients=c.crewIds().filter(id=>data.injured[id]||hasInjury(data.condition[id]?.wounds)||program.inCare(id));
  return stack(h('p',{},l('La rééducation retire le Marine du groupe, réduit les lésions de 32 points et avance son retour d’un jour.',
   'Rehabilitation stands a Marine down, reduces regional injuries by 32 points and brings their return forward by a day.')),
   !patients.length?title(l('Aucun patient','No patients')):patients.map(id=>{
    const m=c.mate(id),v=data.injured[id],held=s.pending.find(q=>q.type==='care'&&q.target===id);
    return h('section',{cls:'sp-card'},title(name(id),v?' · '+Math.ceil(v-data.day)+' '+L('days'):''),
     small(L('stress'),' ',Math.ceil(m.stress),' · ',L('fatigue'),' ',Math.ceil(m.fatigue)),
     h('div',{cls:'sp-laws'},REGIONS.map(k=>h('span',{'data-hurt':String(!!m.wounds?.[k])},regionLabel(L,k),' ',Math.ceil(m.wounds?.[k]??0)))),
     held?small(word('care'), ' · ',time(held)):id!=='alden3'?queue('care',id):small(l('Maintenance synthétique','Synthetic maintenance')));
   }));
 }
 function jobs(s){
  return stack(...['research','workshop','care'].map(lane=>{
   const due=s.pending.filter(q=>q.lane===lane);
   return h('section',{cls:'sp-card'},title(word(lane),' · ',due.length,' / 3'),
    due.map(q=>h('div',{cls:'sp-line'},h('b',{},FIELD_KITS[q.target]?label(FIELD_KITS[q.target]):name(q.target)),
     small(q.trade?label(TRADES[q.trade]):word(q.type)),small(time(q)))));
  }),small(l('Le voyage, le repos et les missions font avancer les travaux. La facturation est faite à la commande.',
   'Travel, rest and missions progress these jobs. Supplies are debited when the order is placed.')));
 }
 function revealSelection(){
  const item=main.querySelector('.sp-list [aria-pressed=true]'),row=item?.parentElement;
  if(row&&row.scrollWidth>row.clientWidth)
   row.scrollLeft=item.offsetLeft-(row.clientWidth-item.offsetWidth)/2;
 }
 function draw(focus){
  const s=program.state,e=c.state;
  main.replaceChildren(
   h('div',{cls:'sp-nav'},Object.keys(pages).map(k=>button(k,pair(pages[k])+(k==='jobs'?' · '+s.pending.length:''),
    ()=>pick(k,()=>{page=k;}),{'aria-pressed':String(k===page)}))),
   h('div',{cls:'sp-line'},h('b',{},L('day'),' ',Math.floor(e.day),' · ',String(s.tick%24).padStart(2,'0'),' h'),
    small(e.wallet.req,' ',L('req')),small(word('parts'),' × ',e.cargo.parts),small(word('medical'),' × ',e.cargo.medical)),
   feedback?h('div',{cls:'sp-answer',role:'status'},feedback):h('div',{cls:'sp-answer'},l('Programme de terrain','Field programme'),' · ',s.kit?label(FIELD_KITS[s.kit]):l('Sans kit','No kit')),
   ({kits,people,care:patients,jobs,modules})[page](s));
  if(focus){
   const b=main.querySelector('[data-program="'+focus+'"]:not(:disabled)')??main.querySelector('[data-program="'+page+'"]');
   b?.focus();
  }
  revealSelection();
 }
 draw();
 sheet(l('Préparation de l’escouade','Squad preparation'),main,[],880,back);
 revealSelection();
}
