// The same eight circuit positions serve the walkable deck terminals and
// the flight-deck diagnostic. The yard alone owns the order and bill.
import {SYSTEM_BY_ID,BOARD_SYSTEMS} from '../../src/spee/core/motor-pool.mjs';
import {circuit,DECK_SERVICE,moduleInfo} from '../../src/spee/game/board-services.mjs';
import {boardFacts} from '../../src/spee/game/board-ports.mjs';
const fold=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const num=n=>Number(n.toFixed(2));
const colours={empty:'dim',offline:'trip',live:'on',linked:'linked',isolated:'isolated'};
const status={
 empty:['Libre','Empty'],live:['En service','On line'],offline:['Délesté','Shed'],linked:['Liaison','Linked'],isolated:['Isolé','Isolated']
};
const reasons={
 power:['Réserve électrique insuffisante. Isolez un autre circuit.','Not enough power. Isolate a different circuit.'],
 busy:['Montage verrouillé pendant une sortie.','Deployment in progress. The board is locked.'],
 funds:['Réquisitions insuffisantes.','Insufficient requisitions.'],
 isolated:['Rétablissez le circuit avant la liaison.','Reconnect the circuit before linking.'],
 offline:['Module délesté. Rétablissez la puissance ou changez la priorité.','Module shed. Restore power or adjust priority.'],
 placed:['Cette pièce est déjà montée sur le circuit voisin.','Already fitted on the adjacent circuit.']
};
export function boardScreen({c,h,btn,show,lang,audio,persist,close,deck=0,port=0}){
 const en=lang==='en',l=(fr,uk)=>en?uk:fr,word=t=>t[+en],d=c.duty,y=d.yard;
 const info=q=>moduleInfo(q,en),value=n=>num(n).toLocaleString(en?'en':'fr');
 const body=h('div',{cls:'body'}),title=l('Distribution de bord','Ship distribution');
 const root=h('section',{cls:'sheet board-console',role:'dialog','aria-label':title},
  h('header',{},h('i',{cls:'leds'}),h('h2',{},title),h('small',{},y.hull.name),btn(l('Fermer','Close'),close,{'data-close-board':''})),body);
 let selected=null,key='',message='';
 const failure=why=>word(reasons[why]??['Action indisponible','Action unavailable']);
 function run(apply,text){
  const r=apply();
  if(!r.ok){message=failure(r.reason);audio.play('refuse');}
  else{
   selected=null;key='';message=text;audio.play('ok');
   if(!d.trial)persist();
  }
  render();
 }
 function render(){
  const target=document.activeElement,wasHere=body.contains(target);
  const routeFocus=target?.dataset.route,fromPort=target?.dataset.circuit;
  const load=y.load,station=boardFacts(d,deck,port),card=station.card,code=station.code;
  const name=card?info(card).label:l('Emplacement libre','Empty socket');
  const available=d.trial?Infinity:c.state.wallet.req;
  const ratio=(n,total)=>Math.max(0,Math.min(100,n/total*100))+'%';
  const power=h('div',{cls:'system-grid'},
   h('div',{},h('small',{},l('Puissance utilisée','Power in use')),h('strong',{'data-bus-live':''},load.live+' / '+load.budget+' MW'),
    h('div',{cls:'bus-gauge'},h('i',{style:'width:'+ratio(load.live,load.budget)}))),
   h('div',{},h('small',{},l('Réserve','Reserve')),h('strong',{},load.budget-load.live+' MW')),
   h('div',{},h('small',{},l('Liaisons actives','Live links')),h('strong',{'data-bus-links':''},load.online.length+' / 4')),
   h('div',{},h('small',{},l('Réquisitions','Requisitions')),h('strong',{'data-bus-req':''},d.trial?l('Essai','Trial'):Math.floor(available)+' RQ')));
  const slots=h('nav',{cls:'bus-ports','aria-label':l('Circuits','Circuits')});
  for(let n=0;n<4;n++)for(const p of [0,1]){
   const f=boardFacts(d,n,p),on=deck===n&&port===p;
   slots.append(btn([h('b',{},f.code),h('span',{},f.card?info(f.card).label:word(DECK_SERVICE[n][p]),
    h('small',{},word(status[f.state]),f.card?'  ·  '+f.watts+' MW':'',f.id?'  ·  P'+(y.rack.indexOf(f.id)+1):''))],
    ()=>{deck=n;port=p;selected=null;message='';key='';render();},
    {cls:'bus-port '+colours[f.state]+(on?' sel':''),'data-circuit':f.code,'aria-pressed':String(on)}));
  }
  const main=h('div',{cls:'bus-main'});
  const header=h('div',{cls:'bus-title'},h('h3',{},code+' · '+word(DECK_SERVICE[deck][port])),
   h('b',{cls:'bus-signal '+colours[station.state]},word(status[station.state])));
  const controls=h('div',{cls:'bus-switches'});
  const board=h('div',{cls:'bus-status',role:'status'});
  const explanation=load.offline.length?l('Délestage','Load shedding')+' · '+load.offline.map(id=>circuit(SYSTEM_BY_ID[id].deck,load.ports[id])).join(', ')+
   ' · '+(load.draw-load.live)+' MW':l('Une liaison de mission par pont. Les circuits de priorité 1 restent alimentés en premier.',
    'One mission link per deck. Priority 1 circuits receive power first.');
  board.textContent=message||explanation;
  main.append(header);
  if(card){
   const linked=load.connected.includes(card.id),idle=load.isolated.includes(card.id),data=info(card),position=y.rack.indexOf(card.id)+1;
   const other=load.connected.find(id=>SYSTEM_BY_ID[id].deck===deck&&id!==card.id);
   main.append(h('div',{cls:'bus-detail'},
    h('strong',{'data-installed':card.id},name+' · '+l('Niv. ','Lv. ')+card.level),
    h('span',{},data.effect+' +'+value(card.rating)+' · '+card.power+' MW · '+l('Priorité ','Priority ')+position),
    h('p',{},data.description),
    h('b',{},data.task+' · '+data.impact),
    h('small',{},l('Liaison de mission','Mission link')+' +'+card.uplink+' MW'+
     (other?l(' · remplace ',' · replaces ')+circuit(deck,load.ports[other]):''))));
   function route(action,label){
    const q=y.quote(card.id,{action}),disabled=!q.ok||action==='priority'&&position===1;
    const hint=q.ok?label:failure(q.reason);
    const result=action==='priority'?l('Priorité 1','Priority 1'):action==='link'?
     (linked?l('Liaison coupée','Link disconnected'):l('Liaison établie','Mission linked')):
     (idle?l('Circuit rétabli','Circuit restored'):l('Circuit isolé','Circuit isolated'));
    const text=btn(label,()=>run(()=>d.route(card.id,action),code+' · '+result),{disabled,title:hint,
     'data-route':action,cls:action==='link'?(linked?'linked-cut':'main'):'','aria-pressed':action==='link'?String(linked):undefined});
    controls.append(text);
    if(!q.ok&&action!=='priority'&&!message)board.textContent=hint;
   }
   route('link',linked?l('Couper la liaison','End link'):l('Relier à la mission','Link to mission'));
   route('isolate',idle?l('Rétablir','Restore'):l('Isoler','Isolate'));
   route('priority',l('Priorité 1','Priority 1'));
   controls.append(btn(l('Démonter','Remove'),()=>run(()=>d.fit(card.id,{port}),l('Pièce rangée.','Part stowed.')),
    {disabled:!y.quote(card.id).ok,'data-detach':card.id}));
  }else main.append(h('p',{cls:'bus-empty'},l('Sélectionnez un module de ce pont. Les modules achetés restent disponibles après démontage.',
   'Select a module for this deck. Purchased parts stay available after removal.')));
  if(card)main.append(controls);
  main.append(board);
  const rows=BOARD_SYSTEMS.filter(row=>row.deck===deck);
  const find=h('input',{type:'search',placeholder:l('Nom, effet, numéro…','Name, effect, number…'),value:key,
   'aria-label':l('Modules du pont','Deck modules'),'data-search-board':''});
  const list=h('div',{cls:'bus-cards'}),detail=h('div',{cls:'bus-choice'}),count=h('small',{});
  function pick(q){
   selected=q?.id??null;
   for(const el of list.querySelectorAll('[data-board-choose]'))el.setAttribute('aria-pressed',String(el.dataset.boardChoose===selected));
   if(!q){detail.replaceChildren();return;}
   const m=info(q),busy=y.rack.includes(q.id);
   const fit=y.quote(q.id,{port,replace:true});
   const why=busy?l('Déjà installé sur ','Already fitted on ')+circuit(deck,load.ports[q.id]):
    !fit.ok?failure(fit.reason):fit.cost>available?failure('funds'):'';
   const current=card?l('Remplacer','Replace'):l('Installer','Install');
   const cost=y.has(q.id)?0:q.cost;
   detail.replaceChildren(
    h('div',{},h('strong',{},m.label+' · '+m.effect+' +'+value(q.rating)),
     h('p',{},m.task+' · '+m.impact+' (+'+q.uplink+' MW)'),
     h('small',{},why||l('Demande après montage','Demand after fitting')+' · '+fit.load.draw+' / '+load.budget+' MW')),
    busy?null:btn(current+(cost?' · '+cost+' RQ':''),()=>run(()=>d.fit(q.id,{port,replace:true}),m.label+' · '+code),
     {cls:'main',disabled:!!why,'data-install-board':q.id}));
  }
  function refresh(){
   const term=fold(key);
   const shown=rows.filter(q=>fold([q.id,q.name,info(q).label,info(q).effect,info(q).task,q.category,q.effect].join(' ')).includes(term));
   count.textContent=shown.length+' / '+rows.length;
   list.replaceChildren(...shown.map(q=>{
    const m=info(q),slot=y.rack.includes(q.id)?circuit(deck,load.ports[q.id]):null;
    return btn([h('span',{},m.label,h('small',{},m.effect+' +'+value(q.rating)+' · '+l('Niv. ','Lv. ')+q.level)),
     h('b',{},q.power+' MW'),h('small',{},slot??(y.has(q.id)?l('Libre','Free'):q.cost+' RQ'))],
     ()=>pick(q),{'data-board-choose':q.id});
   }));
   if(!shown.length)list.append(h('p',{},l('Aucun module sur ce pont.','No match on this deck.')));
   pick(shown.find(q=>q.id===selected)??shown.find(q=>!y.rack.includes(q.id)));
  }
  find.oninput=()=>{key=find.value;refresh();list.scrollTop=0;};
  refresh();
  main.append(h('div',{cls:'bus-filter'},h('b',{},l('Pont ','Deck ')+'ABCD'[deck]),find,count),list,detail);
  body.replaceChildren(power,h('div',{cls:'bus-layout'},slots,main));
  if(wasHere){
   const focus=fromPort?slots.querySelector('.sel'):main.querySelector('[data-route="'+(routeFocus||'link')+'"]:not(:disabled)');
   (focus??slots.querySelector('.sel'))?.focus({preventScroll:true});
  }
 }
 render();show('panel',root);
}
