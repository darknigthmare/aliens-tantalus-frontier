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
const empty=()=>({rack:[],ports:{},isolated:[],connected:[]});
const fail=reason=>({ok:false,reason});
// Physical sockets remain stable when their neighbour is removed. Rack
// order is electrical priority and can differ from physical placement.
export function boardLoad(rack,hull=HOME_HULL,reactor=100,wiring={}){
 if(!Number.isFinite(reactor)||!Number.isFinite(hull?.power)||hull.power<=0)throw Error('Invalid power source');
 if(!wiring||typeof wiring!=='object'||Array.isArray(wiring)||wiring.ports!==undefined&&(!wiring.ports||typeof wiring.ports!=='object'||Array.isArray(wiring.ports)))throw Error('Invalid wiring');
 const budget=Math.floor(hull.power*(.45+.55*clamp(reactor,0,100)/100));
 const bays=Array.from({length:4},()=>Array(SOCKETS).fill(null));
 const effects=Object.fromEntries(measures.map(k=>[k,0])),offline=[],online=[],ports={},lines=new Set();
 const {isolated=[],connected=[]}=wiring;
 for(const set of [isolated,connected])if(!Array.isArray(set)||new Set(set).size!==set.length||set.some(id=>!rack.includes(id)))throw Error('Invalid circuit');
 if(!Array.isArray(rack)||new Set(rack).size!==rack.length||Object.keys(wiring.ports??{}).some(k=>!rack.includes(k)))throw Error('Invalid rack');
 let draw=0,live=0;
 for(const id of rack){
  if(typeof id!=='string'||!known(id))throw Error('Unknown fitting');
  const q=SYSTEM_BY_ID[id],slots=bays[q.deck];
  const port=Object.hasOwn(wiring.ports??{},id)?wiring.ports[id]:slots.indexOf(null);
  if(!Number.isInteger(port)||port<0||port>=SOCKETS||slots[port])throw Error('Invalid fitting slot');
  slots[port]=id;ports[id]=port;
  const linked=connected.includes(id);
  if(linked&&lines.has(q.deck))throw Error('Duplicate mission link');
  if(linked)lines.add(q.deck);
  if(isolated.includes(id))continue;
  const need=q.power+(linked?q.uplink:0);
  draw+=need;
  if(live+need>budget){offline.push(id);continue;}
  live+=need;effects[q.effect]+=q.rating;
  if(linked)online.push(id);
 }
 for(const k of measures)effects[k]=Math.round(effects[k]*100)/100;
 return {budget,sockets:bays.map(row=>row.filter(Boolean)),effects,draw,live,offline,bays,ports,
  isolated:[...isolated],connected:[...connected],online};
}
export function createShipyard(snapshot=null,{trial=false,pay=()=>false,reactor=()=>100,blocked=()=>false}={}){
 const owned=new Set(),racks=new Map();
 let selected=HOME_HULL,allow=false;
 if(snapshot!==null){
  if(snapshot?.version!==1||!Array.isArray(snapshot.owned)||!Array.isArray(snapshot.racks))throw Error('Invalid shipyard');
  for(const id of snapshot.owned){if(typeof id!=='string'||!known(id))throw Error('Unknown fitting');owned.add(id);}
  for(const [id,rack,wiring] of snapshot.racks){
   const h=HULL_BY_ID[id];
   if(!Object.hasOwn(HULL_BY_ID,id)||h.trial&&!trial||racks.has(id)||!Array.isArray(rack)||!trial&&rack.some(k=>!owned.has(k)))throw Error('Invalid board');
   // V1 saves originally stored installation order only.
   const {ports,isolated,connected}=boardLoad(rack,h,100,wiring);
   racks.set(id,{rack:[...rack],ports,isolated,connected});
  }
  allow=trial&&snapshot.avp===true;
  const h=HULL_BY_ID[snapshot.selected];
  if(Object.hasOwn(HULL_BY_ID,snapshot.selected)&&(!h.trial||trial)&&(!h.avp||allow))selected=h;
 }
 const current=()=>racks.get(selected.id)??empty(),has=id=>known(id)&&(trial||owned.has(id));
 const view=(state=current())=>boardLoad(state.rack,selected,reactor(),state);
 function plan(id,action,port,replace=false,apply=false){
  if(typeof id!=='string'||!known(id))return fail('unknown');
  if(blocked())return fail('busy');
  const q=SYSTEM_BY_ID[id],state=current(),before=view(state);
  const next=structuredClone(state),drop=action==='fit'&&state.rack.includes(id);
  const remove=k=>{
   next.rack=next.rack.filter(t=>t!==k);delete next.ports[k];
   next.isolated=next.isolated.filter(t=>t!==k);next.connected=next.connected.filter(t=>t!==k);
  };
  let cost=0,removed=null,check=false;
  if(action==='fit'){
   if(port!==undefined&&(!Number.isInteger(port)||port<0||port>=SOCKETS))return fail('sockets');
   if(drop){
    if(port!==undefined&&port!==next.ports[id])return fail('placed');
    remove(id);
   }else{
    const row=before.bays[q.deck],at=port??row.indexOf(null);
    if(at<0)return fail('sockets');
    if(row[at]){
     if(!replace)return fail('occupied');
     removed=row[at];remove(removed);
    }
    next.rack.push(id);next.ports[id]=at;
    cost=has(id)?0:q.cost;check=true;
   }
  }else if(!state.rack.includes(id))return fail('missing');
  else if(action==='isolate'){
   if(next.isolated.includes(id)){next.isolated=next.isolated.filter(t=>t!==id);check=true;}
   else next.isolated.push(id);
  }else if(action==='link'){
   const disconnect=next.connected.includes(id);
   next.connected=next.connected.filter(k=>SYSTEM_BY_ID[k].deck!==q.deck);
   if(!disconnect){
    if(next.isolated.includes(id))return fail('isolated');
    if(before.offline.includes(id))return fail('offline');
    next.connected.push(id);check=true;
   }
  }else if(action==='priority'){
   next.rack=[id,...next.rack.filter(k=>k!==id)];
  }else return fail('unknown');
  const load=view(next),bill={drop,next:[...next.rack],cost,load,removed};
  if(check&&load.draw>load.budget)return {...fail('power'),...bill};
  if(apply){
   if(cost&&!pay(cost))return {...fail('funds'),...bill};
   if(!trial)owned.add(id);racks.set(selected.id,next);
  }
  return {ok:true,...bill};
 }
 return {
  get hull(){return selected;},get avp(){return allow;},get load(){return view();},get rack(){return [...current().rack];},has,
  crossover(on){if(blocked())return allow;allow=trial&&on===true;if(!allow&&selected.avp)selected=HOME_HULL;return allow;},
  select(id){const h=HULL_BY_ID[id];if(!Object.hasOwn(HULL_BY_ID,id)||h.trial&&!trial||h.avp&&!allow||blocked()&&id!==selected.id)return false;selected=h;return true;},
  quote(id,{port,replace,action='fit'}={}){return plan(id,action,port,replace);},
  fit(id,{port,replace}={}){return plan(id,'fit',port,replace,true);},
  route(id,action){return action==='fit'?fail('unknown'):plan(id,action,undefined,false,true);},
  checkpoint(){return {version:1,avp:allow,selected:selected.id,owned:[...owned],racks:[...racks].map(([key,row])=>{
   const {rack,...wires}=structuredClone(row);return [key,rack,wires];
  })};}
 };
}
export {BOARD_SYSTEMS};
