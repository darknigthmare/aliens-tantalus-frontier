import {roomLabel,DECK_MARKS} from '../../src/spee/game/patrol-plans.mjs';
import {controlLabel,lineName,statusText} from '../../src/spee/game/patrol-interior-labels.mjs';
import './patrol-deck-panel.css';

export const deckNames={
 deckIntact:['Aucune avarie sur ce circuit','No damage on this circuit'],deckParts:['Aucun kit technique en réserve','No repair kits left'],
 deckEmpty:['Prise libre • montage au chantier','Vacant socket • fit in the yard'],deckHealthy:['Aucun soin requis','No treatment needed'],
 deckLive:['Poste déjà actif','Station already active'],deckBackup:['Bus hors ligne • échelles à l’arrière','Bus offline • use aft ladders'],
 deckFixed:['Réparation terminée','Repair complete'],deckFind:['Avarie localisée • voir le plan','Fault located • see plans'],
 deckConfirm:['Confirmer au pupitre pour simuler une avarie','Use desk again to inject a training fault'],
 deckFault:['Exercice lancé • réparer au local indiqué','Drill started • repair at marked station'],
 deckOn:['Module remis en ligne','Module reconnected'],deckOff:['Module isolé','Module isolated'],
 deckCare:['Soins terminés','Treatment complete'],deckReload:['Chargement en cours','Reloading'],
 deckCool:['Radiateurs purgés','Heat purged'],deckWatch:['Veille renforcée • portée +23 %','Extra watch • scan range +23%'],
 deckTrim:['Rendement stabilisé • débit −30 %','Trim stabilised • fuel burn −30%'],
 deckGuard:['Protection d’équipage renforcée','Damage control active'],deckAim:['S’approcher et viser la commande','Move closer and face control'],
 deckStand:['Se relever avant le départ','Stand up before departure'],deckMoving:['En mouvement','In transit'],
 deckAbort:['Intervention interrompue','Task interrupted'],deckArrive:['Palier atteint','Deck reached'],
 deckBridge:['Rejoindre l’allée centrale de la passerelle A','Return to the centre aisle of bridge A'],
};
const keys=['hull','port','starboard','gear','sensors','glass'];
const drawMap=(canvas,ship,r,index,large)=>{
 const {plan,state}=ship,d=plan.decks[index],ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 const sx=(W-24)/(2*plan.x),sz=(H-30)/plan.span;
 const X=x=>W*.5-x*sx,Z=z=>15+(plan.fore-z)*sz,here=index===r.deck.index;
 const point=(x,y,n,color)=>{ctx.beginPath();ctx.fillStyle=color;ctx.arc(x,y,n,0,Math.PI*2);ctx.fill();};
 const rect=(x,z,w,l,color)=>{ctx.fillStyle=color;ctx.fillRect(X(x+w*.5),Z(z+l*.5),Math.max(2,w*sx),Math.max(2,l*sz));};
 ctx.fillStyle='#0c191bdc';ctx.fillRect(0,0,W,H);
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const a of d.rooms){
  const key=a.key,focus=a.id===r.zone?.id,fault=r.failure?.station.roomId===a.id;
  const x=(a.x1+a.x0)*.5,z=(a.z1+a.z0)*.5;
  rect(x,z,a.x1-a.x0,a.z1-a.z0,fault?'#713d30':focus?'#336259':key==='lift'||key==='hoist'?'#6a532d':'#263836');
  if(key!=='spine'&&(!plan.compact||large)){
   ctx.font='700 '+(large?24:20)+'px monospace';ctx.fillStyle=focus?'#f0fff2':'#bfd8cc';
   ctx.fillText(a.id,X(x),Z(z));
  }
 }
 for(const wall of d.walls)rect(wall.x,wall.z,Math.max(wall.w,.16),Math.max(wall.l,.16),wall.base?'#f9c35a':'#738778');
 for(const gate of d.doors)if(state.doors[gate.id]<.7)rect(gate.x,gate.z,gate.side?.17:gate.space,gate.side?gate.space:.17,'#697769');
 for(const c of d.consoles){
  const value=ship.status(c),t=r.target===c,damage=value?.pct<99.99;
  const hue=damage?'#ff7855':c.target!==undefined?'#ffcc79':t?'#fff':c.op==='socket'?'#75bdd7':'#98dba9';
  if(t||damage)point(X(c.x),Z(c.z),large?13:9,damage?'#b7492d':'#ffffff41');
  point(X(c.x),Z(c.z),large?6:4,hue);
 }
 const loc=r.local;
 if(here&&loc){
  ctx.save();ctx.translate(X(loc.x),Z(loc.z));ctx.rotate(-loc.yaw);
  ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,9);ctx.lineTo(0,4);ctx.lineTo(-10,9);ctx.closePath();
  ctx.fillStyle='#feea98';ctx.fill();ctx.strokeStyle='#0b1314';ctx.lineWidth=2;ctx.stroke();ctx.restore();
 }
};
export function createDeckPanel({root,sim,h,btn,opt,keyName,hide,sheet,send}){
 const {ship,s}=sim,{plan,state}=ship;
 const l=(fr,en)=>opt.lang==='en'?en:fr;
 const map=h('canvas',{width:306,height:332}),place=h('b'),failure=h('span'),bus=h('div');
 const tiny=h('aside',{cls:'pd-local',hidden:true},place,map,bus,failure);
 const title=h('b'),detail=h('small'),fill=h('i');
 const station=h('aside',{cls:'pd-job',hidden:true},title,detail,h('div',{},fill));
 root.append(tiny,station);
 const word=c=>controlLabel(c,opt.lang),room=k=>roomLabel(k,opt.lang);
 const cargo=q=>q.to===sim.zone()?.id&&q.location==='main'||q.location===sim.zone()?.id;
 function describe(c,full=false){
  const v=ship.status(c),k=c.op,q=s.main,lang=opt.lang;
  if(k==='socket')return v.item?(full?statusText(c,v,lang)+' · ':'')+v.item.name+' · '+
   (v.isolated?l('Rétablir','Restore'):v.shed?l('Délesté','Shed'):l('Isoler','Isolate')):statusText(c,v,lang);
  if(v?.pct!==undefined)return Math.floor(v.pct)+' % · '+(v.pct<99.999?
   (k==='restore'&&v.key?word({op:v.key})+' · ':'')+l('1 kit technique','1 repair kit'):k==='sensors'?word({op:'scan'}):l('En état','Operational'));
  if(c.target!==undefined)return plan.decks[c.target].letter+'  /  '+room(plan.decks[c.target].rooms[0].key);
  if(k==='diagnose'&&ship.trial)return state.confirm?l('Confirmer la panne simulée','Confirm training fault'):l('Localiser ou simuler une avarie','Locate or simulate failure');
  if(k==='reload')return q.rounds+' / '+sim.model().charge+'  ·  '+q.belts+' '+l('bandes','belts');
  if(k==='guard')return l('1 L · protection renforcée','1 L · stronger protection');
  if(k==='watch'||k==='relief')return l('1 L · portée +23 %','1 L · scan range +23%');
  if(k==='trim')return l('1 L · débit −30 %','1 L · burn −30%');
  if(k==='passenger'||k==='freight'){
   const list=k==='passenger'?s.evacuees:s.shipments,lot=list.find(cargo);
   return lot?lot.id+' → '+sim.chart.byId(lot.to)[lang]:l('Aucun transfert sur ce quai','No transfer here');
  }
  if(k==='triage'||k==='decon')return s.kits+' '+l('trousses disponibles','aid packs left');
  if(k==='destination'||k==='return')return (k==='destination'?sim.destination():sim.chart.pads[0])[lang];
  if(k==='exercise')return s.drill?l('Désactiver les cibles','Disable targets'):l('Activer les cibles','Enable targets');
  return c.roomId+' · '+room(c.room);
 }
 function floorTitle(d){return d.letter+'  /  '+room(d.rooms[0].key);}
 function open(index=state.deck){
  const r=ship.read(),d=plan.decks[index],map=h('canvas',{width:510,height:642}),f=r.failure;
  drawMap(map,ship,r,index,true);
  const tabs=plan.decks.map(t=>btn(floorTitle(t),()=>open(t.index),{cls:index===t.index?'sel':'','data-deck-tab':t.letter}));
  const dispatch=f?f.station.roomId+' · '+word({op:f.key})+' '+Math.floor(f.pct)+' %':l('Coque et systèmes en état','Hull and systems operational');
  const rooms=d.rooms.map(a=>h('section',{cls:f?.station.roomId===a.id?'pd-failed':''},
   h('b',{},a.id+'  /  '+room(a.key)),
   d.consoles.filter(c=>c.roomId===a.id).map(c=>h('p',{},h('strong',{},c.op==='socket'?l('Ligne ','Bus ')+lineName(c):word(c)),
    h('span',{},describe(c,true))))));
  const help=l('Visez un pupitre à moins de 2 m. E lance l’action. Restez face au pupitre jusqu’au signal. La barre se reprend depuis l’allée centrale de la passerelle A.','Face a console within 2 m. Press E and keep looking at it until the signal. Retake the helm from the centre aisle of bridge A.');
  const verticals=l('Les portes s’ouvrent à proximité. Les échelles arrière restent utilisables en cas de panne. Maintenez Ctrl pour ramper dans les conduits.','Doors open on approach. Aft ladders remain usable without power. Hold Ctrl to crawl through ducts.');
  const cabinHelp=l('Visez le disjoncteur supérieur pour le circuit du pont correspondant.','Aim at the upper breaker to switch its deck circuit.');
  const bank=r.power;
  const content=h('div',{cls:'pd-chart'},h('nav',{},tabs),h('div',{cls:'pd-view'},h('div',{},map,
    h('p',{cls:f?'pd-failed':''},dispatch),h('p',{},help+' '+(plan.compact?cabinHelp:verticals))),
    h('div',{},h('h3',{},floorTitle(d)),h('p',{},l('Kits','Kits')+' '+s.main.kits+' · '+l('Soins','Care')+' '+s.kits+
     (bank?' · '+bank.live+' / '+bank.budget+' MW':'')),rooms)));
  const controls=[btn(l('Fermer','Close'),hide)];
  if(s.seat&&!r.active&&!s.transfer)controls.unshift(btn(l('Circuler à bord','Walk decks'),()=>{hide();send('cabin');},{cls:'main','data-plan-cabin':''}));
  if(r.bridge&&!r.work)controls.unshift(btn(word({op:'helm'}),()=>{hide();send('seat',0);},{cls:'main','data-plan-helm':''}));
  sheet(sim.card.name+'  /  '+l('Plan des ponts','Deck plans'),content,controls,990,hide);
 }
 function primary(){
  const r=ship.read();
  if(!r.active)return null;
  if(r.work&&!r.transit)return {label:l('Interrompre','Cancel'),action:'cancel',code:'KeyE'};
  if(!r.target&&!r.bridge||r.transit)return {label:l('Plan des ponts','Deck plans'),action:'deckPlan',code:'KeyI'};
  const c=r.target,t=c?ship.status(c):null;
  const label=!c?word({op:'helm'}):t?.pct<99.999?l('Réparer','Repair'):
   c.op==='socket'&&t.item?t.isolated?l('Rétablir','Restore'):l('Isoler','Isolate'):
   c.op==='sensors'?word({op:'scan'}):c.op==='diagnose'&&state.confirm?l('Confirmer','Confirm'):word(c);
  return {label,action:'use',code:'KeyE'};
 }
 function update(){
  const r=ship.read(),is=r.active&&s.camera==='cockpit';
  root.classList.toggle('on-patrol-deck',is);
  tiny.hidden=!is;station.hidden=!is||!r.target;
  if(!is)return;
  drawMap(map,ship,r,r.deck.index,false);
  const f=r.failure,bank=r.power;
  place.textContent=(r.zone?.id??r.deck.letter)+'  /  '+room(r.zone?.key??'spine');
  failure.textContent=f?f.station.roomId+'  /  '+word({op:f.key})+' '+Math.floor(f.pct)+' %':'';
  failure.hidden=!f;
  bus.textContent=bank?bank.live+' / '+bank.budget+' MW   ·   '+s.main.kits+' '+l('kits','kits'):'';
  bus.hidden=!bank;
  if(!r.target)return;
  title.textContent=word(r.target)+(r.work?'   '+Math.floor(r.progress*100)+' %':'');
  detail.textContent=describe(r.target);fill.style.width=r.progress*100+'%';
 }
 return {open,primary,update};
}
