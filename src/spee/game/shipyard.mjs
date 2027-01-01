// Fleet cards separate a named hull, a class study and a recovered structure.
// Pilot envelopes and compartment connectors are estimates for this game, not measurements.
import {BOARD_SYSTEMS,SYSTEM_BY_ID} from '../core/motor-pool.mjs';
import {FLEET} from './fleet.mjs';
const f=Object.freeze,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const shapes={
 carrier:[76,43,222,70,88,84],escort:[52,34,168,88,36,64],freight:[98,83,191,47,190,69],
 survey:[74,57,171,74,48,75],relief:[49,41,134,85,40,58],tug:[78,67,142,54,132,68],
 skiff:[17,12,29,100,14,46],lifeboat:[7,6,14,68,4,36],ark:[110,78,284,49,162,94],
 station:[126,260,124,0,226,120],wreck:[136,80,209,0,0,40],arc:[118,69,154,91,78,83]
};
const records=[
 ['vesta-6','USS VESTA-6','carrier','service'],
 ...Object.entries(FLEET).map(([id,q])=>[id,q.fr,q.role,'service']),
 ['sulaco','USS Sulaco','carrier','01','Conestoga'],['otago','USS Otago','escort','01'],['endeavor','USS Endeavor','carrier','01/06'],
 ['benning','Benning','escort','01'],['hasdrubal','Hasdrubal','carrier','01'],
 ['bougainville','Bougainville','carrier','02'],['deucalion','Deucalion','freight','02'],['affiance','Affiance','relief','02'],
 ['nostromo','USCSS Nostromo','tug','03','CM-88B'],['torrens','Torrens','tug','03'],
 ['bison-g','CM-88G Bison','tug','03'],['bison-h','CM-88H Bison','tug','03'],['corvus','CM-90S Corvus','freight','03'],
 ['prometheus','Prometheus','survey','04'],['covenant','Covenant','ark','04'],['maginot','Maginot','ark','04'],['cronus','Cronus','survey','04'],
 ['betty','Betty','relief','05'],['corbelan-iv','Corbelan IV','freight','05'],['narcissus','Narcissus','lifeboat','05'],
 ['eev','EEV','lifeboat','05'],['starcub','Starcub','skiff','05'],
 ['anesidora','Anesidora','tug','06'],['haldin','Haldin','survey','06'],['sheridan','Sheridan','escort','06'],['thanatos','Thanatos','carrier','06'],
 ['marion','Marion','survey','07'],['athenian','Athenian','freight','07'],['incunabulum','Incunabulum','ark','07'],
 ['razzia','Razzia','escort','07'],['nova-maru','Nova Maru','freight','07'],['blackstar','Blackstar','tug','07'],
 ['lv426','LV-426','wreck','08'],['lv223','LV-223','arc','08'],['avp-contact','Contact AVP','arc','08'],
 ['ud4l','UD-4L Cheyenne','skiff','09'],['ud4s','UD-4S Skycrane','skiff','09'],['class-e','Class E Lander','skiff','09'],['lander-one','Lander One','skiff','09'],
 ['nostromo-a','Nostromo A','tug','10'],['nostromo-b','Nostromo B','tug','10'],['snark','Snark','survey','10'],['magellan','Magellan','ark','10'],
 ['sevastopol','Sevastopol','station','11'],['renaissance','Renaissance','station','11'],['auriga','Auriga','survey','11']
];
const CLASS_STUDIES=new Set(['bougainville','deucalion','affiance','bison-g','bison-h','corvus','eev','class-e','ud4l','ud4s']);
export const HULLS=f(records.map(([key,name,shape,chapter,className=null],i)=>{
 const [w,h,l,top,cargo,power]=shapes[shape],mod=chapter==='service'?1:(1+((i*3)%11-5)*.022);
 const kind=['station','wreck'].includes(shape)?shape:chapter==='10'?'concept':CLASS_STUDIES.has(key)?'class':'ship';
 return f({id:'hull-'+key,key,name,shape,kind,className,chapter,serial:i+1,serialLabel:'H'+String(i+1).padStart(3,'0'),
  trial:key!=='vesta-6',source:chapter==='service'?'V204':'SHP69-'+chapter,avp:key==='avp-contact',family:'ship',
  size:f([w*mod,h*mod,l*mod]),top:top/mod,cargo:Math.round(cargo*mod),power:Math.round(power*mod),
  hull:Math.round((250+l*2.7)*mod),armor:['carrier','escort'].includes(shape)?70:30,
  tank:Math.round(75+l*.75),kits:shape==='relief'?7:3,charge:shape==='escort'||shape==='carrier'?120:0,
  scan:shape==='survey'?440:290,envelope:top?'orbit':'mooring',lights:true});
}));
export const HOME_HULL=HULLS[0],HULL_BY_ID=f(Object.fromEntries(HULLS.map(q=>[q.id,q])));
const known=id=>Object.hasOwn(SYSTEM_BY_ID,id);
const measures=f(['morale','security','research','repair','healing','detection']);
export const SYSTEM_EFFECTS=measures;
export const SOCKETS=2;
export function boardLoad(rack,hull=HOME_HULL,reactor=100){
 const budget=Math.floor(hull.power*(.45+.55*clamp(reactor,0,100)/100));
 const sockets=Array.from({length:4},()=>[]),effects=Object.fromEntries(measures.map(k=>[k,0])),offline=[];
 let draw=0,live=0;
 for(const id of rack){
  if(!known(id))throw Error('Unknown fitting');
  const q=SYSTEM_BY_ID[id];sockets[q.deck].push(id);
  if(sockets[q.deck].length>SOCKETS||new Set(sockets[q.deck]).size!==sockets[q.deck].length)throw Error('Invalid fitting slot');
  draw+=q.power;
  if(live+q.power>budget){offline.push(id);continue;}
  live+=q.power;effects[q.effect]+=q.rating;
 }
 // Overloaded racks shed the last installed loads until power is restored.
 for(const k of measures)effects[k]=Math.round(effects[k]*100)/100;
 return {budget,sockets,effects,draw,live,offline};
}
export function createShipyard(snapshot=null,{trial=false,pay=()=>false,reactor=()=>100}={}){
 const owned=new Set(),racks=new Map();
 let selected=HOME_HULL,allow=false;
 if(snapshot!==null){
  if(snapshot?.version!==1||!Array.isArray(snapshot.owned)||!Array.isArray(snapshot.racks))throw Error('Invalid shipyard');
  for(const id of snapshot.owned){if(!known(id))throw Error('Unknown fitting');owned.add(id);}
  for(const [id,rack] of snapshot.racks){
   const h=HULL_BY_ID[id];
   if(!h||h.trial&&!trial||racks.has(id)||!Array.isArray(rack)||!trial&&rack.some(k=>!owned.has(k)))throw Error('Invalid board');
   boardLoad(rack,h);racks.set(id,[...rack]);
  }
  allow=trial&&snapshot.avp===true;
  const h=HULL_BY_ID[snapshot.selected];
  if(h&&(!h.trial||trial)&&(!h.avp||allow))selected=h;
 }
 const current=()=>racks.get(selected.id)??[],has=id=>known(id)&&(trial||owned.has(id));
 const view=()=>boardLoad(current(),selected,reactor());
 function quote(id){
  const q=SYSTEM_BY_ID[id];
  if(!q||!known(id))return {ok:false,reason:'unknown'};
  const rack=current(),drop=rack.includes(id),next=drop?rack.filter(x=>x!==id):[...rack,id];
  if(!drop&&view().sockets[q.deck].length>=SOCKETS)return {ok:false,reason:'sockets'};
  const load=boardLoad(next,selected,reactor());
  if(!drop&&load.draw>load.budget)return {ok:false,reason:'power'};
  return {ok:true,drop,next,cost:has(id)?0:q.cost,load};
 }
 return {
  get hull(){return selected;},get avp(){return allow;},get load(){return view();},get rack(){return [...current()];},has,quote,
  crossover(on){allow=trial&&on===true;if(!allow&&selected.avp)selected=HOME_HULL;return allow;},
  select(id){const h=HULL_BY_ID[id];if(!Object.hasOwn(HULL_BY_ID,id)||h.trial&&!trial||h.avp&&!allow)return false;selected=h;return true;},
  fit(id){
   const q=quote(id);if(!q.ok)return q;
   if(q.cost&&!pay(q.cost))return {ok:false,reason:'funds'};
   if(!trial)owned.add(id);racks.set(selected.id,q.next);
   return q;
  },
  checkpoint(){return {version:1,avp:allow,selected:selected.id,owned:[...owned],racks:[...racks].map(([key,row])=>[key,[...row]])};}
 };
}
export {BOARD_SYSTEMS};
