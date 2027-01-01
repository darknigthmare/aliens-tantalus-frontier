import {DRIVE_CAPACITY,supplyTime} from '../../src/spee/game/stellar-drive.mjs';
import {asName,clockUTC,duration,lightYears,why} from './navigation-labels.mjs';

export function driveReadout(m,{quote=null,to=null,refresh=null,summary=false}={}){
 const {sim,h,fr,l,send,key,badge,ink,pairs,row}=m;
 const s=sim.s,d=s.drive;
 if(!d||s.localOnly)return null;
 const p=d.passage,wait=supplyTime(d),here=s.systemId;
 const label=id=>asName(sim.atlas.glimpse(id),fr).split(',')[0];
 const change=(action,value)=>()=>{
  const result=send('drive',{action,value},{quiet:true});
  if(!result.ok){note.textContent=why(result.reason,fr);return;}
  if(refresh)refresh();else m.open('flight');
 };
 const note=h('span',{role:'status',cls:'warning'});
 const rest=d.hypersleep?l('Hypersommeil','Hypersleep'):l('Quart éveillé','Awake watch');
 const fuel=d.fuel+' / '+DRIVE_CAPACITY;
 const live=p?.transit,ids=p?.systems??quote?.systems;
 const editable=s.mode==='berth'&&!p;
 const destination=p?.systems.at(-1)??to;
 const eta=live?p.stamp+p.days*86400:quote?.durationS?s.stamp+quote.durationS:null;
 const chain=ids?.map((id,i)=>i===p?.index?'▸ '+label(id):label(id)).join('  →  ');
 const reserve=quote?.remaining;
 const line=summary&&!live?null:chain?ink(chain,'nav-itinerary'):null;
 const details=pairs(
  [l('Réserve FTL','FTL reserve'),fuel],
  (quote?.fuel||p)&&[p?l('Débité','Debited'):l('Coût','Cost'),(p?.cost??quote.fuel)+' U'],
  Number.isFinite(reserve)&&[reserve<0?l('Manque','Shortfall'):l('Après saut','After jump'),Math.abs(reserve)+' U',reserve<0?'hot':''],
  quote?.legs?.length>1&&[l('Parcours','Course'),lightYears(quote.lightYears,fr)],
  p&&[l('Étape','Leg'),(p.index+1)+' / '+(ids.length-1)],
  live&&[l('Reste','Remaining'),duration(live.remainingDays*86400,fr)],
  eta&&[l('Arrivée finale','Final arrival'),clockUTC(eta)],
  live&&[l('Équipage','Crew'),rest]);
 const berth=editable?row(
  key(rest,change('sleep'),'driveSleep',{'aria-pressed':String(d.hypersleep),
    title:l('Le quart éveillé consomme 12 % de plus.','Keeping watch costs 12% more.')}),
  wait?key(l('Ravitailler · ','Refuel · ')+duration(wait,fr),change('refuel'),'driveRefuel'):null
 ):null;
 const avoid=editable&&to&&to!==here&&quote?.direct?
  key(quote.closed?l('Rouvrir la liaison directe','Reopen direct crossing'):l('Éviter la liaison directe','Avoid direct crossing'),
   change('avoid',[here,to]),'avoidLane'):null;
 const alternative=editable&&quote?.systems?.length>2?
  key(l('Éviter la première étape','Avoid first leg'),change('avoid',ids.slice(0,2)),'detour'):null;
 const clear=editable&&d.closed.length?
  key(l('Rétablir les liaisons','Reset crossings')+' · '+d.closed.length,change('reset'),'openLanes'):null;
 const reason=quote&&!quote.ok?why(quote.reason,fr):'';
 return h('div',{cls:'nav-dem nav-drive','data-ftl':destination??''},
  badge(l('Propulsion du Vesta','Vesta drive')),line,details,
  live?ink(label(destination),'code'):null,
  reason?ink(reason,'warning'):null,berth,
  editable&&!summary?ink(l('Quart éveillé · consommation +12 %','Awake watch · 12% extra consumption')):null,
  avoid||clear||alternative?row(avoid,alternative,clear):null,note);
}
