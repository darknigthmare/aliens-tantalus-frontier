import {cabText} from '../../src/spee/game/planet-cabin-labels.mjs';
import {PLANET_SWITCHES} from '../../src/spee/game/planet-cabin-stations.mjs';
import {nearStop} from '../../src/spee/game/patrol-motion.mjs';

export function cabinButtons(site,fr,a){
 const c=site.cabin;if(!c)return false;
 const s=site.state,u=c.unit(),k=c.station,v=s[u],apc=u==='apc',id=t=>cabText(t,fr);
 const add=(name,why=null,title=id(name))=>a.push({id:name,label:title,enabled:!why,...(why?{reason:why}:null)});
 if(k==='transfer'){a.length=0;return true;}
 if(!u){
  if(site.motors.access())add('cabWalkIn',site.team?.locked('board')??site.operations?.locked('board'),'Y · '+id('cabWalkIn'));
  return false;
 }
 const stop=!nearStop(v)?'halt':null;
 const seat=(name,i)=>{if(s.seat.index!==i)add(name,stop??(!c.free(u,i)?'crewSeat':null));};
 const walk=()=>add('cabWalk',stop??(!apc&&site.motors.moving()?'bayMoving':null),'X · '+id('cabWalk'));
 if(!k){
  if(apc&&s.seat.index===0)add('cabCamera',null,'I · '+id('cabWheel'));
  walk();if(apc)seat('cabCommand',2);
  return false;
 }
 if(k==='cabin'){
  const b=c.boarding.state;
  if(!b.ladder)add('cabUse',null,c.label(fr));
  if(b.ladder||b.work||b.guide||b.ramp)return true;
 }else if(k==='driver'){
  add('cabCamera',null,'B · '+id('cabCamera'));
  for(const key of PLANET_SWITCHES){
   const reason=key==='hatch'||key==='ignition'?stop:key==='low'&&Math.abs(v.speed)>6.5?'slowGear':null;
   add('cabDrive:'+key,reason,id(key));
  }
 }else if(k==='command'){
  add('cabMember',s.crew.length?null:'crew');
  add('cabView',s.crew.length?null:'crew');add('cabPage');add('cabOrder');
  add('cabSend',s.crew.length?null:'crew',c.label(fr));
 }
 if(k!=='cabin')walk();
 if(apc){seat('cabDriver',0);seat('cabCommand',2);seat('cabTurret',1);}
 else{seat('cabPilot',0);seat('cabRear',1);}
 if(k!=='passenger'&&c.bench(u)>=0)add('cabPassenger',stop);
 if(!apc&&k==='cabin'&&site.cargo&&!s.abandoned){
  const q=site.cargo.state;
  if(q.controlled)add('pause',null,s.cargoAuto?fr?'Arrêter le treuil':'Halt winch':fr?'Reprendre le treuil':'Resume winch');
  else if(q.canDepart)add('deploy',site.land.deck.ready?null:'terrain',fr?'Sortir le M577':'Deploy M577');
  else if(q.phase==='deployed')add('load',null,fr?'Arrimer le M577':'Secure M577');
 }
 add('cabCentre');add('cabLeave',stop??site.team?.locked('leave'));return true;
}
export function cabinReadout(site,fr,why){
 const c=site.cabin,u=c.unit(),k=c.station,s=site.state,v=s[u],apc=u==='apc';
 const l=(a,b)=>fr?a:b,id=t=>cabText(t,fr);
 const name=apc?'M577':'UD-4L',role=id(k),lines=[];
 const status=[name];
 const board=c.boarding,seat=s.seat?.index??-1;
 if(seat>=0)status.push(l('Siège ','Seat ')+(seat+1));
 if(site.suits)status.push('O₂ '+Math.ceil(s.survey.oxygen)+' s');
 const action=c.label(fr);
 let objective=action;
 if(k==='transfer'){
  const i=s.transfer.to?.index,t=i===undefined?l('Sol','Ground'):i===-1?id('cabin'):l('Siège ','Seat ')+(i+1);
  objective=name+' → '+t+' · '+Math.floor(100*c.progress)+' %';
  lines.push(l('Commandes verrouillées pendant le passage','Controls locked during transfer'));
 }else if(k==='driver'){
  const d=c.stations.driver.read();
  status.push(Math.round(d.speed*3.6)+' km/h · '+d.gear+' · '+d.fuel.toFixed(1)+' L');
  objective='← →  '+action+'   /   E  '+l('Actionner','Use');
  lines.push('G  '+(d.ignition?l('Couper le moteur','Stop engine'):l('Démarrer','Start engine'))+'   C  '+l('Commandement','Command'));
  lines.push(d.target[fr?'fr':'en']+' · '+Math.round(d.range)+' m · '+Math.round(d.bearing*-180/Math.PI)+'°');
  lines.push(l('Garde avant / arrière','Front / rear clearance')+'  '+[d.front,d.back].map(m=>d.sensors?m==null?'>12 m':m+' m':'—').join(' / '));
  lines.push([id('park'),id('traction'),id('low'),id('lights'),id('hatch')].map((x,i)=>x+([d.park,d.tractionOn,d.low,d.lights,d.doorOpen][i]?' +':' −')).join(' · '));
 }else if(k==='command'){
  const d=c.stations.read(),who=d.crew.find(m=>m.selected),count=d.crew.filter(m=>m.radio.online).length;
  status.push(id(d.page)+' · '+l('Liaisons ','Links ')+count+'/'+d.crew.length);
  objective=(who?.name??l('Escouade','Squad'))+' · '+id(d.order)+'   /   E  '+id('cabSend');
  lines.push('U  '+l('Canal','Link')+'    V  '+l('Casque','Helmet')+'    ←  '+l('Écran','Page')+'    →  '+l('Ordre','Order'));
  for(const m of d.crew)lines.push((m.selected?'› ':'')+m.name+' · '+
   (m.radio.online?Math.ceil(m.hp)+' % · '+m.rounds+'/'+m.reserve+' · '+Math.round(m.radio.strength*100)+' % '+l('radio','link'):why('link',fr)));
 }else if(k==='cabin'&&!apc){
  const b=board.state;
  status.push(b.ramp?l('Rampe','Ramp')+' · '+(b.inspected.toString(2).split('1').length-1)+'/4':l('Marches ','Steps ')+board.step+'/5');
  objective=action+(board.progress?' · '+Math.round(100*board.progress)+' %':'');
  lines.push(b.ramp?l('Regardez une pince ou l’échelle','Face a restraint or the ladder'):
   l('Gauche · treuil    Centre · échelle    Droite · sortie','Left · winch    Centre · ladder    Right · hatch'));
 }else if(k==='cabin'){
  lines.push(l('À droite · casier, porte, console    En haut · tourelle','Right · locker, hatch, console    Up · turret'));
 }else lines.push('E  '+id('cabWalk')+'    P  '+id(apc?'cabDriver':'cabPilot'));
 if(k!=='transfer'){
  lines.push('X  '+id(k==='cabin'?'cabLeave':'cabWalk')+'    P  '+id(apc?'cabDriver':'cabPilot'));
  if(apc)lines.push(Math.round(v.hp)+' · '+v.rounds+' / '+v.belts+' · '+v.kits+' '+l('trousses','kits'));
 }
 return {action,role,status:status.join(' · '),objective,warning:why(s.warning,fr),lines};
}
