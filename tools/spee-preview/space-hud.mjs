import {archiveStage} from '../../src/spee/game/record-flight.mjs';
import {recordPrompt} from './record-panel.mjs';
import {cabinWord,cabinCue} from '../../src/spee/game/orbital-cabin-labels.mjs';
import {trafficWord,trafficCue} from '../../src/spee/game/orbital-labels.mjs';
import {hangarLegend} from '../../src/spee/game/carrier-bay.mjs';
import {groundCue} from './ground-bearing.mjs';
import {createFlightLadder} from './flight-ladder.mjs';
import {siteReadout} from './planet-site-panel.mjs';
import {asName,clockUTC,coordinate,word,why,heading,duration,speed,distance,lightYears,cruiseSpeed,defaultAction,rateLabel} from './navigation-labels.mjs';

const set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
export function createSpaceHUD({h,btn,T,sim,ui,opt,duty,keyName,handle,touchDevice,touchKey}){
 const s=sim.s;
 const div=(c,...kids)=>h('div',{cls:'space-'+c},kids);
 const item=c=>h('span',{cls:c});
 const glass=h('canvas',{'aria-hidden':'true'}),ladder=createFlightLadder(T,glass);
 const name=h('strong',{}),sector=h('small',{}),layer=item('layer'),stamp=h('time',{}),factor=item('factor');
 const context=div('heading',sector,name,layer),date=div('date',stamp,factor);
 const target=div('cursor'),objective=div('goal'),signal=div('event');
 signal.setAttribute('role','status');
 const ramp=h('i',{}),bar=div('bar',ramp);
 const matrix=div('telemetry'),readings=[],power=div('power'),gauges=[];
 for(let i=0;i<3;i++){
  const label=h('small',{}),v=h('b',{}),line=div('row',label,v);
  readings.push({label,v,line});matrix.append(line);
  const title=h('small',{}),n=h('b',{}),fill=h('i',{}),row=div('gauge',title,div('fill',fill),n);
  gauges.push({title,n,fill,row});power.append(row);
 }
 const specs=div('spec'),report=div('vehicle'),input=div('actions'),hands=div('touch');
 const root=h('aside',{id:'space-ui','aria-label':'Vesta-6'},glass,context,date,target,objective,signal,bar,matrix,power,specs,report,input,hands);
 ui.before(root);
 let until=0,hidden=false,oldKeys='',last=-1,consoleTime=-1;
 const l=(a,b)=>opt.lang==='en'?b:a;
 function notify(text,t,hot=false){
  if(!text)return;
  set(signal,text);signal.classList.toggle('alert',hot);until=t+(hot?4.3:2.55);signal.hidden=false;
 }
 function buttons(f,fr,caption){
  const [id,label]=defaultAction(sim,fr),role=f.role,cabin=sim.site?.cabin,inside=cabin?.active&&!sim.site.stranded();
  const orbital=f.traffic?.status;
  const scanning=role==='marine'&&id==='use'&&caption?.actionKey==='scan';
  const bearingArms=role==='marine'&&sim.site.field.armed&&!sim.site.field.player.unarmed;
  const room=f.orbitalCabin;
  const config=[role,room?.station,room?.transfer,room?.view,bearingArms,f.station,s.mode,orbital?.phase,sim.site?.cargo?.state.phase,id,label,scanning,opt.lang,opt.layout,s.camera].join('|');
  if(config===oldKeys)return;
  oldKeys=config;
  const tap=(cmd,code,text,cls='')=>btn([code?h('kbd',{},code==='Enter'?'↵':keyName(code)):null,h('span',{},text)],()=>handle(cmd),
   {cls,'data-helm':cmd,tabIndex:-1});
  const go=tap('primary','Enter',label,'priority');
  const menu=tap('panel','Tab',sim.record?l('Archives','Records'):l('Poste','Console'));
  const camera=tap('camera','KeyB',l('Vue','View'));
  const bay=tap(sim.site?.cargo?.state.phase==='deployed'?'load':'deploy','KeyK',l('Soute','Bay'));
  const surface=tap('surface','KeyM',l('Carte','Chart'));
  const walk=f.station==='cabin'?tap('cabLeave','KeyX',l('Sortir','Exit')):tap('cabWalk','KeyX',l('Cabine','Cabin'));
  const utility=scanning?tap('surface',null,l('Carte','Chart')):tap('scan','KeyO',l('Analyse','Scan'));
  const traffic=tap('trafficPanel','KeyU',l('Trafic','Traffic'));
  const cabinKey=tap('ocWalk','KeyK',l('Cabine','Cabin'));
  if(room)input.replaceChildren(tap('ocPilot','KeyK',l('Pilote','Pilot')),...(room.transfer?[]:[go]),menu);
  else if(orbital)input.replaceChildren(orbital.visitor?tap('airlock','KeyX',l('Sas','Airlock')):camera,go,
   sim.record?menu:orbital.durationS?tap('return','KeyR',l('Retour','Return')):traffic);
  else input.replaceChildren(...(inside?f.station==='transfer'?[menu]:[walk,go,menu]:sim.site?
   [role==='marine'?utility:role==='apc'?tap('turret','KeyT',l('Tourelle','Turret')):bay,go,menu]:
    [camera,go,...(touchDevice||s.plan?[]:[surface]),menu]));
  hands.replaceChildren();
  if(!room&&sim.cabin?.available){
   if(touchDevice)hands.append(cabinKey);else input.insertBefore(cabinKey,go);
  }
  if(!touchDevice)return;
  if(room){
   if(!room.transfer)hands.append(tap('ocRear',null,l('Copilote','Copilot')),tap('ocBay',null,l('Soute','Bay')),
    tap('ocWalk',null,l('Galerie','Gallery')),tap('ocBench',null,l('Siège','Seat')));
   return;
  }
  const hold=(code,label)=>{
   const b=h('button',{type:'button',tabIndex:-1,'data-hold':code},label);
   const clear=()=>{touchKey(code,false);b.classList.remove('pressed');};
   b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKey(code,true);b.classList.add('pressed');});
   b.addEventListener('pointerup',clear);b.addEventListener('pointercancel',clear);b.addEventListener('lostpointercapture',clear);
   return b;
  };
  if(orbital){
   if(!orbital.visitor){
    if(!orbital.durationS&&orbital.primary!=='return')hands.append(tap('return',null,l('Retour','Return')));
    hands.append(tap('warp',null,l('Temps','Time')));
   }
  }else if(!sim.site){
   if(!s.plan&&s.mode!=='berth')hands.append(hold('Space','↑'),hold('ControlLeft','↓'),hold('ShiftLeft','⇈'),hold('Mouse2',l('Frein','Brake')));
   if(!f.traveling)hands.append(tap('targetObject',null,l('Viser','Target')));
   if(sim.flightDeck?.available)hands.append(tap('flightDeck',null,'CRT'));
  }else if(inside){
   if(f.station==='driver')hands.append(hold('Mouse2',l('Frein','Brake')),tap('cabPrevious',null,'←'),tap('cabNext',null,'→'));
   else if(f.station==='command')hands.append(tap('cabMember',null,l('Canal','Link')),tap('cabView',null,l('Casque','Helmet')),tap('cabPage',null,l('Écran','Page')),tap('cabOrder',null,l('Ordre','Order')));
   else if(f.station!=='transfer')hands.append(tap(cabin.unit()==='apc'?'cabDriver':'cabPilot',null,l('Piloter','Pilot')));
  }else if(role==='marine'||f.station==='turret'){
   if(role!=='marine'||bearingArms)hands.append(hold('Mouse0',l('Tir','Fire')),hold('Mouse2',l('Viser','Aim')),tap('reload',null,'R'));
   if(role==='marine')hands.append(hold('Space','↑'),hold('ShiftLeft','⇈'));
   if(role==='marine'&&sim.site.field.armed)hands.append(btn('Kit',()=>{touchKey('KeyY',true);touchKey('KeyY',false);},{'data-helm':'kit',tabIndex:-1}));
  }else if(role==='apc')hands.append(hold('Mouse2',l('Frein','Brake')),...(cabin?[tap('cabCamera',null,l('Intérieur','Cab'))]:[]));
  else hands.append(tap('return',null,l('Retour','Return')),tap('flightDeck',null,'CRT'));
 }
 function metric(i,name,value,warn=false){
  const {v,line,label}=readings[i];
  set(label,name);set(v,value);line.classList.toggle('alert',warn);
 }
 function gauge(i,label,q,hot=false){
  const {title,n,fill,row}=gauges[i];
  set(title,label);set(n,Math.round(q*100)+'%');
  row.classList.toggle('alert',hot);fill.style.width=Math.max(0,Math.min(1,q))*100+'%';
 }
 function update(f,t,aimed,force=false){
  if(hidden||!f)return;
  if(!force&&t-last<1/45)return;last=t;
  const fr=opt.lang!=='en',a=f.air,v=s.main,r=sim.site,g=s.plan;
  const walking=f.role==='marine',surface=!!r;
  const orbital=f.traffic?.status;
  const room=f.orbitalCabin;
  glass.hidden=!!room||!!orbital?.visitor;
  if(!glass.hidden)ladder.update(f,s,sim,fr);
  if(!force&&t-consoleTime<.087)return;
  consoleTime=t;signal.hidden=t>until;
  const caption=surface?siteReadout(r,fr):null;
  // Leave the physical gauges, wheel readouts and helmet screens unobstructed.
  const station=r?.cabin?.station;
  matrix.hidden=power.hidden=!!room||!!orbital?.visitor||station==='driver'||station==='command';
  const nameOf=x=>asName(x,fr);
  root.dataset.tube=room?.aim?'1':'0';
  root.dataset.role=f.role;root.dataset.mode=s.mode;root.dataset.touch=touchDevice?'1':'0';
  const weather=a.conditions&&!['clear',undefined].includes(a.conditions.kind)?'  /  '+word(a.conditions.kind,fr):'';
  set(name,nameOf(f.body));set(sector,(f.moored?'VESTA-6':f.role==='apc'?'M577':walking?'USCM':'UD-4L')+'  /  '+s.systemId);
  set(layer,caption?.role??word(s.mode,fr));set(stamp,clockUTC(s.stamp));set(factor,(surface?coordinate(f,fr,3):rateLabel(s.rate,fr))+'  /  '+word(a.layer,fr)+weather);
  const pct=v.fuel/sim.spec.tank,hull=v.hp/sim.spec.hull;
  if(room){
   set(sector,'UD-4L  /  '+s.systemId);
   set(name,room.scan>=0?l('Attache 0','Restraint 0')+(room.scan+1):room.view?cabinWord('ocBay',fr):cabinWord(room.station,fr));
   set(layer,(room.pilot??'AUTO')+'  ·  '+word(s.mode,fr));
   set(specs,(room.alarm?l('Secours','Emergency'):l('Sas scellé','Hatch sealed'))+'  /  '+room.crew.length+' + '+room.guests.length);
   set(report,room.returning?l('Retour pilote','Resuming control'):l('Tab  /  Pupitres','Tab  /  Consoles'));
   report.classList.toggle('alert',room.alarm);
  }else if(orbital){
   set(sector,orbital.code+'  /  '+s.systemId);
   set(name,orbital.known||orbital.id==='port'?nameOf(orbital):trafficWord('unknownContact',fr));
   set(layer,trafficWord(orbital.phase,fr));
   metric(0,l('Distance','Distance'),distance(orbital.meters.rangeM,fr));
   metric(1,l('Écart','Relative'),speed(orbital.meters.speedMps,fr));
   const bay=orbital.meters.collarM;
   metric(2,orbital.unitId||orbital.id==='port'||orbital.id==='wreck'?l('Sas','Airlock'):l('Veille','Hold'),
    distance(orbital.unitId||orbital.id==='port'||orbital.id==='wreck'?bay:orbital.meters.holdM,fr));
   gauge(0,l('Carb.','Fuel'),pct,pct<.25);
   gauge(1,l('Coque','Hull'),hull,hull<.4);
   gauge(2,l('Chaleur','Heat'),s.thermal,s.thermal>.72);
   set(specs,orbital.visitor?'':(orbital.known||orbital.id==='port'?trafficWord(orbital.unitId?'service':orbital.id,fr):'')+'  ·  '+(orbital.to==='home'?'VESTA':orbital.code));
   set(report,orbital.visitor?.fleet?l('U  /  Postes  ·  X  /  Sas','U  /  Stations  ·  X  /  Airlock'):orbital.visitor?l('X  /  Rejoindre le sas','X  /  Go to airlock'):
    orbital.tow!==null?l('Secours · remorque','Rescue · towing'):l('R  /  Retour au Vesta','R  /  Return to Vesta'));
   report.classList.toggle('alert',!!orbital.visitor&&orbital.visitor.air<30);
  }else if(!surface){
   if(f.leg){
    metric(0,l('Trajet','To go'),distance(f.leg.distanceM,fr));
    metric(1,l('Vitesse','Speed'),cruiseSpeed(f.leg.speedMps,fr));
    metric(2,l('Restant','Remaining'),duration(g.durationS-g.elapsed,fr));
   }else{
   metric(0,l('Hauteur','Altitude'),distance(f.heightM,fr),f.heightM<45&&f.verticalMps< -3);
   metric(1,l('Vitesse','Speed'),speed(f.speedMps,fr));
   metric(2,f.moored?l('Orbite','Orbit'):l('Verticale','Vertical'),f.orbit&&f.moored?duration(f.orbit.periodS,fr):speed(f.verticalMps,fr),f.heightM<40&&f.verticalMps< -3);
   }
   gauge(0,l('Carb.','Fuel'),pct,pct<.25);
   gauge(1,l('Coque','Hull'),hull,hull<.4);
   gauge(2,l('Chaleur','Heat'),s.thermal,s.thermal>.72);
   set(specs,f.moored?(s.hasAPC?l('M577  /  arrimé','M577  /  secured'):l('Soute vide','Empty bay')):l('Train  ','Gear  ')+Math.round(v.gear*100)+' % · '+(Math.round(v.burn*100))+' % '+l('poussée','thrust'));
   set(report,f.traveling?'→ '+nameOf(sim.atlas.get(g.to??s.systemId).body(g.targetId)):f.target?('LZ  '+heading(f.target.bearing)+'   '+distance(f.target.distanceM,fr)):'');
   report.classList.toggle('alert',!f.traveling&&!!f.target&&!f.target.ok);
  }else{
   const p=r.field.player,apc=r.state.apc;
   metric(0,a.pressurePa>50?l('Pression','Pressure'):l('Milieu','Exterior'),a.pressurePa>50?(a.pressurePa/1000).toFixed(1)+' kPa':word('vacuum',fr));
   metric(1,l('Vitesse','Speed'),speed(f.speedMps,fr));
   metric(2,l('Cap','Heading'),heading(f.yaw));
   gauge(0,l('Santé','Health'),p.health/100,p.health<35);
   gauge(1,l('Armure','Armour'),p.armor/100,p.armor<20);
   if(f.role==='apc')gauge(2,l('Coque','Hull'),apc.hp/300,apc.hp<80);
   else if(r.suits)gauge(2,'O₂',p.oxygen/100,p.oxygen<20);
   else gauge(2,l('Carb.','Fuel'),pct,pct<.25);
   set(specs,caption.status);set(report,caption.warning||caption.lines[0]||'');report.classList.toggle('alert',!!caption.warning);
  }
  const crossing=room?room.progress:orbital?.durationS?orbital.elapsed/orbital.durationS:orbital?.visitor?.fleet?.progress??r?.cabin?.progress;
  bar.hidden=!g&&!crossing;
  if(g||crossing)ramp.style.width=(100*(g?g.elapsed/g.durationS:crossing))+'%';
  const jump=s.drive?.passage;
  const cue=room?cabinCue(room,fr,touchDevice):orbital?trafficCue(orbital,fr):jump?l('Étape ','Leg ')+(jump.index+1)+'/'+(jump.systems.length-1)+'  ·  '+
    (jump.transit.hypersleep?l('Stase','Stasis'):l('Quart','Watch'))+'  ·  '+duration(jump.transit.remainingDays*86400,fr):
   g?(f.hangar?.moving?hangarLegend(f.hangar.phase,fr):word(g.type,fr))+'  ·  '+duration(g.durationS-g.elapsed,fr):
   s.mode==='distress'?word(s.distress,fr):f.moored?(duty&&sim.canReturn?l('N  /  Pont C','N  /  Deck C'):l('T  /  Viser un astre     C  /  Étoiles proches','T  /  Aim at a body     C  /  Nearby stars')):
   caption?.objective??(s.mode==='station'?l('Poussée pour prendre la main','Apply thrust to take control'):l('P  /  Mode   G  /  Train   R  /  Retour','P  /  Mode   G  /  Gear   R  /  Return'));
  const record=sim.record&&!g&&archiveStage(sim);
  const step=record&&!['wait','guideSurface','sitePower','siteHatch','siteChannel','siteLog','traffic','cabin'].includes(record.id);
  if(step)set(objective,(touchDevice?l('Menu','Menu'):'Tab')+'  /  '+recordPrompt(sim,fr));
  else set(objective,cue??'');
  const pick=room||orbital?null:aimed?.();
  const sight=pick?.star?nameOf(pick.star)+'  ·  '+lightYears(pick.distanceLy,fr):pick?.body&&!pick.here?nameOf(pick.body)+'  ·  '+distance(pick.distanceM,fr):null;
  const bearing=surface&&!r.cabin?.active?groundCue(r.destination,f.viewYaw??f.yaw,fr):'';
  target.classList.toggle('bearing',!!bearing);
  target.hidden=!sight&&!bearing;
  if(bearing||sight)set(target,bearing||'T  /  '+sight);
  buttons(f,fr,caption);
 }
 signal.hidden=true;
 return {root,update,notify,toggle(){hidden=!hidden;root.hidden=hidden;},dispose(){root.remove();}};
}
