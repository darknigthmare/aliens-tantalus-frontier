import {cabinWord,cabinCue} from '../../src/spee/game/orbital-cabin-labels.mjs';
import {why} from './navigation-labels.mjs';
import './orbital-cabin.css';

const seatId=i=>String(i+1).padStart(2,'0');
export function orbitalCabinPanel(m){
 const {h,fr,l,go,sim,key,pairs,ink,badge,row}=m;
 const c=sim.cabin.read(),{s,spec}=sim,v=s.main,d=s.cockpit;
 const word=k=>cabinWord(k,fr);
 const section=(name,...kids)=>h('section',{cls:'nav-section'},badge(name),...kids);
 const action=(id,label,disabled=false,cls='')=>key(label??word(id),()=>go(id),id,{disabled,cls});
 const consoleHere=['starboard','port','copilot'].includes(c.station);
 const links=[['ocRear','C',!c.empty[1]],['ocWalk','G'],['ocStarboard','H'],['ocPort','J']];
 const stage={hull:l('Coque','Hull'),thrust:l('Poussée','Thrust'),gear:l('Train','Gear'),
  fuel:l('Carburant','Fuel'),cargo:l('Chargement','Cargo'),uplink:l('Liaison','Uplink')};
 const check=sim.flightDeck.read().check,failed=check.filter(a=>!a.ok);
 const states=c.crew.concat(c.guests);
 const chairs=h('div',{cls:'oc-chairs','aria-label':l('Sièges des passagers','Passenger berths')});
 // Port is on the left looking forward. Keep the two columns clear through
 // the centreline. The blind spots are physical equipment lockers.
 for(const i of [10,11,8,6,7,9,4,2,3,5]){
  if(i>=c.empty.length)continue;
  const person=states.find(m=>m.mount.unit==='main'&&m.mount.index===i),mine=c.seat===i;
  const t=mine?l('Vous','You'):person?(person.name??l('Civil','Civilian')):l('Libre','Free');
  chairs.append(key([h('b',{},seatId(i)),h('small',{},t)],()=>go('ocSeat',i),'ocSeat',
   {'data-chair':i,title:t,disabled:c.busy||!c.empty[i],cls:mine?'picked':person?'oc-filled':''}));
 }
 const brief=section(l('01 · Quart de vol','01 · Flight watch'),
  h('h3',{},word(c.station)),
  ink(cabinCue(c,fr),c.alarm?'warning':''),
  pairs([l('Pilotage','Helm'),c.pilot??l('Automatique','Automatic')],
   [l('Sas','Hatch'),l('Pressurisé','Pressurised')]),
  row(action('ocPilot','K · '+word('ocPilot'),!!c.returning,'main')),
  ...[0,2].map(n=>row(...links.slice(n,n+2).map(([id,k,held])=>action(id,k+' · '+word(id),c.busy||held)))),
  row(action('ocBay',c.view?l('B · Quitter la vue','B · Close feed'):'B · '+word('ocBay'),c.busy),
   action('ocAlarm',c.alarm?l('F · Normal','F · Normal'):l('F · Secours','F · Emergency'),false,c.alarm?'picked':'')),
  c.job||c.guide?row(action('ocCancel')):null,
  ink(l('K ou LB + croix bas pour reprendre les commandes. X recentre le regard.','K or LB + D-pad down takes control. X centres your view.')),
  s.mode==='berth'?null:row(action('return',l('R · Retour Vesta','R · Return to Vesta')),
   action('rescue',l('Récupération','Recovery'),v.fuel>spec.tank*.15&&v.hp>0&&v.engine>14,'bad')));
 const taskButtons=c.tasks.map(({id,seconds,reason})=>h('div',{cls:'oc-task'},
  key([h('span',{},word(id)),h('small',{},seconds.toFixed(1)+' s')],()=>go(id),id,
   {disabled:!!reason||c.busy,title:why(reason,fr)}),
  reason?h('small',{},why(reason,fr)):null));
 const power=section(l('02 · Pupitre local','02 · Local service panel'),
  h('h3',{},(check.length-failed.length)+' / '+check.length+'  '+l('circuits','circuits')),
  failed.length?ink(failed.map(a=>stage[a.id]).join(' · '),'warning'):null,
  consoleHere?row(action('ocRadio','COM  '+(d.radio?'ON':'OFF'),c.busy,d.radio?'picked':''),
   action('ocPower','CRT  '+(d.instruments?'ON':'OFF'),c.busy,d.instruments?'picked':'')):
   ink(l('Rejoindre un pupitre pour les circuits, le canon et la radio.','Take a station to control circuits, gun and radio.')),
  ...taskButtons,
  consoleHere?ink(l('Touchez les lignes de l’écran ou visez avec la gâchette droite.', 'Tap a line on the display or aim and press RT.')):null,
  pairs([l('Coque','Hull'),Math.round(100*v.hp/spec.hull)+' %'],
   [l('Moteurs G / D','Engines L / R'),Math.round(v.systems.port)+' / '+Math.round(v.systems.starboard)+' %'],
   [l('Kits · réparation / soins','Kits · repair / first aid'),v.kits+' / '+(s.kit.perks.medkits??0)],
   [l('Canon · obus / bandes','Gun · rounds / belts'),v.rounds+' / '+v.belts]),
  ink(l('Une réparation consomme un kit. Le rechargement utilise une bande et remplace les obus restants.',
   'A repair uses one kit. A reload uses one belt and replaces any rounds left.')));
 const seats=section(l('03 · Manifeste','03 · Manifest'),h('h3',{},l('Transport','Transport')),
  chairs,
  pairs(...c.crew.map(a=>[a.name,(a.mount.unit==='main'?seatId(a.mount.index):'M577')+' · '+a.hp+' %',a.down?'hot':'']),
   [l('Passagers','Passengers'),String(c.guests.length)],
   [l('Soute','Bay'),!c.apc?l('Vide','Empty'):c.verified?'M577 · 4/4':l('M577 · verrouillé','M577 · locked')],
   [l('Colis','Freight'),String(c.freight.length)],
   ...c.freight.map(a=>[a.id,a.location==='main'?'UD-4L':'M577'])),
  ink(l('Les attaches restent verrouillées jusqu’au poser. La caméra permet de surveiller la soute.',
   'Restraints stay locked until touchdown. Monitor the hold with its camera.')));
 return {root:h('div',{cls:'nav-flight oc-board'},brief,power,seats)};
}
