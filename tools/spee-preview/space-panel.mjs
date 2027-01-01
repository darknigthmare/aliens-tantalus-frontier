import {recordPanel,recordPrompt} from './record-panel.mjs';
import {trafficPanel} from './traffic-panel.mjs';
import {trafficWord,trafficAction} from '../../src/spee/game/orbital-labels.mjs';
import {chartControls} from './chart-controls.mjs';
import {driveReadout} from './drive-panel.mjs';
import {surfacePanel} from './surface-panel.mjs';
import {stellarPanel,systemPanel} from './stellar-panel.mjs';
import {siteReadout,siteActions} from './planet-site-panel.mjs';
import {WARP_STEPS} from '../../src/spee/game/space-flight.mjs';
import {asName,clockUTC,duration,decimal,distance,coordinate,lightYears,word,why,postTitle,geoTitle,speed,cruiseSpeed,rateLabel,heading} from './navigation-labels.mjs';

import {orbitalCabinPanel} from './orbital-cabin-panel.mjs';
function flightPanel(m){
 if(m.sim.cabin?.active)return orbitalCabinPanel(m);
 const {h,fr,l,go,sim,open,key,pairs,ink,badge,row,state,duty,view}=m;
 const s=sim.s,f=sim.observer(),v=s.main,{site,body,spec}=sim,air=f.air;
 const a=site?siteReadout(site,fr):null;
 const voyage=f.traveling,moored=s.mode==='berth',formation=s.mode==='station';
 const canControl=['manual','assist','ascent','approach','station'].includes(s.mode);
 const section=(name,...kids)=>h('section',{cls:'nav-section'},badge(name),...kids);
 const action=(id,label,arg,props={})=>key(label,()=>go(id,arg),id,props);
 const lights=site?.state.role==='apc'?site.state.apc?.lights:v.lights;
 const switchLights=()=>action('lights',lights?l('Couper les feux','Lights off'):l('Allumer les feux','Lights on'));
 const noReserve=v.fuel<spec.tank*.243;
 const transitTitle=f.traveling?sim.atlas.get(s.plan.to??s.systemId).body(s.plan.targetId):null;
 const controls=section(a?a.role:l('Manœuvres','Manoeuvres'),h('h3',{},a?a.objective:word(s.mode,fr)),
  sim.record?row(key(recordPrompt(sim,fr),()=>open('records',{record:sim.record.id}),'record-current',{cls:'main'})):null,
  sim.flightDeck?.available?row(action('flightDeck',l('I · Instruments du pilote','I · Pilot instruments'),'open')):null,
  sim.cabin?.available?row(action('ocWalk',l('K · Cabine','K · Cabin')),
   action('ocAuto',l('Quart automatique','Auto watch'),undefined,{title:l('Conserver l’équipage assis','Keep crew seated')})):null,
  !site&&!s.plan&&s.mode!=='distress'?row(
   key(l('U · Trafic orbital','U · Orbital traffic'),()=>open('traffic',{orbital:null}),'traffic',{cls:s.mode==='traffic'?'main':''}),
   s.mode==='traffic'?action('return',l('Retour au Vesta','Return to Vesta')):null):null,
  s.mode==='traffic'&&!f.traffic.status.durationS?row(action('traffic',trafficAction(f.traffic.status,fr))):null,
  a?.warning?ink(a.warning,'warning'):null,a?ink(a.status):null,
  a&&row(...siteActions(site,fr).map(q=>action(q.id,q.label,undefined,{disabled:!q.enabled,title:why(q.reason,fr)}))),
  a?.lines?.length?h('div',{cls:'nav-cues'},a.lines.map(t=>ink(t))):null,
  voyage?h('div',{},ink(asName(transitTitle,fr)),ink(clockUTC(s.stamp+s.plan.durationS-s.plan.elapsed))):null,
  s.plan?pairs([l('Durée restante','Time remaining'),duration(s.plan.durationS-s.plan.elapsed,fr)],
   [l('Avancement','Progress'),Math.floor(s.plan.elapsed/s.plan.durationS*100)+' %']):null,
  site&&site.state.role!=='marine'?switchLights():null,
  site&&site.state.role==='ship'&&!site.cabin?.active?row(
   v.fuel<spec.tank*.14?action('supply',l('Ravitailleur · 30 min','Fuel tender · 30 min')):null,
   action('launch',l('Décollage manuel','Manual launch'),'manual'),
   action('return',l('Remonter au Vesta','Ascend to Vesta'),undefined,{cls:'main'})
  ):null,
  !site&&!voyage&&s.mode!=='distress'&&s.mode!=='traffic'?row(
   moored?action('undock',l('Libérer la navette','Release shuttle')):null,
   formation||s.mode==='assist'||s.mode==='manual'?action('dock',l('S’amarrer','Dock')):null,
   !s.plan&&sim.body.landable?action('approach',l('Descente guidée','Guided descent'),undefined,
    {cls:'main',disabled:noReserve||!s.target?.ok}):null,
   canControl&&s.mode!=='assist'?action('assist',l('Assistance','Assist')):null,
   canControl&&s.mode!=='manual'?action('manual',l('En manuel','Take control')):null,
   canControl&&s.mode!=='ascent'?action('return',l('Rentrer au Vesta','Return to Vesta')):null,
   ['assist','manual'].includes(s.mode)?action('gear',v.gearDown?l('Rentrer le train','Gear up'):l('Sortir le train','Gear down')):null,
   switchLights()):null,
  !site&&!voyage&&noReserve?ink(why('fuel',fr),'warning'):null,
  !site&&!voyage&&!moored&&!s.plan&&(v.fuel<spec.tank*.15||s.mode==='distress'||v.engine<=14)?
   action('rescue',l('Demander une récupération','Request recovery'),undefined,{cls:'bad'}):null,
  moored||site?.state.role==='ship'&&!site.cabin?.active?action('service',s.localOnly||site?l('Réparer · ','Patch · ')+v.kits:l('Réparer et ravitailler','Repair and refuel')):null,
  moored&&!sim.canReturn?action('returnHome',l('Revenir à l’orbite de départ','Return to home orbit')):null,
  sim.canReturn&&duty?key(l('Réintégrer le pont C','Return to deck C'),m.recover,'returnDeck',{cls:'main nav-fill'}):null);
 const nav=section(l('Navigation','Navigation'),h('h3',{},asName(body,fr)),
  f.leg?ink(asName(transitTitle,fr),'code'):ink(coordinate(f,fr,4),'code'),
  f.leg?pairs([l('Distance au rendez-vous','Distance to intercept'),distance(f.leg.distanceM,fr)],
   [l('Vitesse de transit','Transit speed'),cruiseSpeed(f.leg.speedMps,fr)],
   [l('Repère','Reference'),s.plan.type==='fold'?word(f.leg.frame,fr):asName(sim.system.body(f.leg.frame),fr)],
   [l('Arrivée','Arrival'),clockUTC(f.leg.arrival)]):
  pairs([l('Hauteur sol','Ground clearance'),distance(f.heightM,fr)],
   [l('Vitesse relative','Relative speed'),speed(f.speedMps,fr)],
   [l('Verticale','Vertical speed'),speed(f.verticalMps,fr)],
   [l('Cap','Heading'),heading(f.yaw)],
   f.carrier&&!f.moored&&['VESTA-6',distance(f.carrier.rangeM,fr)+' / '+speed(f.carrier.speedMps,fr)]),
  !voyage&&body.landable?key(l('Carte et site de poser','Chart and landing site'),()=>open('surface'),'surface',{cls:'nav-fill'}):null,
  !voyage&&f.target&&!site?ink(coordinate(f.target,fr)+' · '+distance(f.target.distanceM,fr)+' · '+heading(f.target.bearing)):null,
  !voyage&&f.target&&!site&&!f.target.ok?ink(why(f.target.reason,fr),'warning'):null,
  row(key(l('Système','System'),()=>{state.star=s.systemId;state.body=s.bodyId;open('system');},'system'),
   key(l('Étoiles','Stars'),()=>open('stars'),'stars')),
  moored||s.drive?.passage?driveReadout(m,{summary:true}):null,
  f.orbit?h('div',{cls:'nav-orbit'},badge(l('Orbite osculatrice','Osculating orbit')),
   pairs([l('Périastre','Periapsis'),distance(f.orbit.periapsisM,fr)],[l('Apoastre','Apoapsis'),distance(f.orbit.apoapsisM,fr)],
   [l('Période','Period'),duration(f.orbit.periodS,fr)],[l('Échappement','Escape speed'),speed(f.orbit.escapeMps,fr)])):null);
 const pressure=air.pressurePa;
 const stats=view.stats();
 const other=section(l('Systèmes de bord','On-board systems'),h('h3',{},spec.serialLabel??'UD-4L'),
  pairs([l('Carburant','Fuel'),decimal(v.fuel,1,fr)+' / '+spec.tank+' L',noReserve?'hot':''],
   [l('Coque','Hull'),Math.round(100*v.hp/spec.hull)+' %'],[l('Turbines G / D','Engines L / R'),Math.round(v.systems.port)+' / '+Math.round(v.systems.starboard)+' %'],
   [l('Train','Gear'),Math.round(v.systems.gear)+' %'],[l('Verrière','Canopy'),Math.round(v.systems.glass)+' %'],
   [l('Capteurs','Sensors'),Math.round(v.systems.sensors)+' %'],
   [l('Charge thermique','Heat load'),Math.round(100*s.thermal)+' %']),
  !site?row(action('camera',l('Vue suivante · B','Next camera · B')),
   key(l('Recentrer','Recentre'),()=>go('recenter'),'recenter')):null,
  !site&&s.mode!=='distress'?h('div',{cls:'nav-time'},badge(l('Temps','Time')+' · '+rateLabel(s.rate,fr)),
   row(WARP_STEPS.map(n=>action('warp',rateLabel(n,fr),n,{cls:s.warp===n?'picked':''})))):
   null,
  h('details',{},h('summary',{},word(air.layer,fr)+' · '+l('Mesures','Telemetry')),pairs(
   [l('Pression','Pressure'),pressure>500?decimal(pressure/1000,2,fr)+' kPa':decimal(pressure,3,fr)+' Pa'],
   [l('Vent','Wind'),speed(air.windMps,fr)],['Mach',decimal(air.mach,2,fr)],
   [l('Pression dynamique','Dynamic pressure'),decimal(air.dynamicPressurePa/1000,2,fr)+' kPa'],
   ['LOD',stats.tiles.level+' / '+(stats.tiles.target??'—')],
   [l('Tuiles affichées','Visible tiles'),stats.tiles.visible??0],
   [l('Étoiles chargées','Stars loaded'),stats.stars.stored],
   [l('Systèmes en cache','Cached systems'),stats.atlas.resident+' / 8'])));
 return {root:h('div',{cls:'nav-flight'},controls,nav,other)};
}
function logPanel(m){
 const {h,fr,sim,l,save,state,send,open,ink,row,badge,key,pairs}=m;
 const {s,log,atlas}=sim;
 const entry=h('input',{maxLength:96,type:'text',placeholder:l('Note de terrain','Field note'),'data-log-note':'','aria-label':l('Note de terrain','Field note')});
 const commit=()=>{if(!entry.value.trim())return;send('note',entry.value.trim());save();open('log');};
 entry.addEventListener('keydown',e=>{if(e.key==='Enter'){commit();e.preventDefault();}});
 const locate=q=>{
  if(q.contact&&q.bodyId===s.bodyId&&q.systemId===s.systemId&&!s.plan&&!sim.site){
   open('traffic',{orbital:{key:sim.traffic.area.key,id:q.contact.id}});return;
  }
  if(q.bodyId===s.bodyId&&q.systemId===s.systemId&&sim.site&&!q.contact){
   const name=fr=>q.post?postTitle(q.post,fr):q.geology?geoTitle(q.geology,fr):q.note||word(q.event,fr);
   open('surface',{surfacePin:{lat:q.lat,lon:q.lon,id:'journal-'+q.stamp,fr:name(true),en:name(false)}});return;
  }
  if(q.bodyId===s.bodyId&&q.systemId===s.systemId&&sim.body.landable&&!s.plan&&!sim.site){
   state.marker=null;send('target',q.landing??q,{quiet:true});open('surface');
  }else{state.star=q.systemId;state.body=q.bodyId;open('system');}
 };
 const present=log.book.log.map(q=>{
  const address=atlas.glimpse(q.systemId);
  let title=q.bodyId;
  if(q.systemId===s.systemId&&sim.system.has(q.bodyId))title=asName(sim.system.body(q.bodyId),fr);
  return key([h('b',{},word(q.event,fr)+' · '+title),h('small',{},clockUTC(q.stamp)),
    h('span',{},coordinate(q,fr)+' / '+address.id),q.post?h('em',{},postTitle(q.post,fr)+' · '+duration(q.post.elapsed,fr)):q.geology?h('em',{},geoTitle(q.geology,fr)):q.contact?h('em',{},q.contact.code+' · '+trafficWord(q.contact.action,fr)):q.note&&h('em',{},q.note)],()=>locate(q),'logEntry',{cls:'nav-note'});
 });
 const r=sim.summary();
 return {root:h('div',{cls:'nav-register'},h('section',{cls:'nav-section'},badge(l('Journal de bord','Ship’s log')),
  h('h3',{},clockUTC(s.stamp)),pairs([l('Posers','Landings'),s.landings],[l('Sauts','Jumps'),s.jumps],
   [l('Parcours local','Local travel'),distance(s.odometer,fr)],[l('Interstellaire','Interstellar'),lightYears(s.distanceLy,fr)],
   !s.localOnly&&s.drive&&[l('Dépense FTL','FTL consumption'),s.drive.spent+' U'],
   !s.localOnly&&s.drive&&[l('Hypersommeil','Hypersleep'),duration(s.drive.sleepDays*86400,fr)],
   !s.localOnly&&s.drive&&[l('Veille en transit','Watch in transit'),duration(s.drive.watchDays*86400,fr)],
   [l('Échantillons archivés','Filed samples'),r.specimens],[l('Secours','Rescues'),r.rescues],
   [l('Relevés / extractions','Surveys / extractions'),r.geology.surveys+' / '+r.geology.extractions],
   [l('Constructions','Structures built'),r.geology.structures],
   [l('Interventions réussies','Completed operations'),r.operations.success],
   [l('Échecs / abandons','Failures / withdrawals'),r.operations.failed+' / '+r.operations.withdrawn]),
  ink(l('Retrouvez un lieu en sélectionnant son entrée. Les 64 derniers événements sont conservés.',
   'Select an entry to revisit a location. The most recent 64 events are retained.')),
  entry,key(l('Consigner la position','Log location'),commit,'note',{cls:'nav-fill'}),
  badge(l('Dernières escales','Recent ports')),row(...log.book.recent.map(q=>key(asName(atlas.glimpse(q.systemId),fr).split(',')[0],
   ()=>{state.star=q.systemId;state.body=q.bodyId;open('system');},'recent')))
 ),h('div',{cls:'nav-entries'},present))};
}
function helpPanel(m){
 const {l,h,keyName:b,badge,ink,pairs}=m;
 const section=(t,body,...rows)=>h('section',{cls:'nav-section'},badge(t),ink(body),pairs(...rows));
 return {root:h('div',{cls:'nav-flight'},
  section(l('Pilote','Pilot'),l('Quittez le berceau pour vous placer en formation. La première poussée engage l’assistance. B change de caméra. Pour un amarrage manuel, suivez le repère V6 sous le sas. Freinez, alignez la navette à plat et demandez la capture avec J à moins de 4 m et de 1,3 m/s.',
    'Leave the cradle to enter formation. Thrust engages assist. Switch views with B. To dock manually, follow the V6 marker under the bay. Brake, align with wings level and press J within 4 m at less than 1.3 m/s.'),
   [l('Poussée et dérive','Thrust and strafe'),[...'WASD'].map(k=>b('Key'+k)).join(' ')],
   [l('Monter / descendre','Up / down'),b('Space')+' / '+b('ControlLeft')],
   [l('Roulis','Roll'),b('KeyQ')+' / '+b('KeyZ')],[l('Surpoussée','Boost'),b('ShiftLeft')],
   [l('Freiner','Brake'),l('Clic droit','Right click')],[l('Mode de vol','Flight mode'),b('KeyP')],
   [l('Décoller','Launch'),b('KeyJ')],[l('Descente','Descent'),b('KeyO')],[l('Retour','Return'),b('KeyR')],[l('Train','Gear'),b('KeyG')]),
  section(l('Cap et cartes','Heading and charts'),l('À quai, visez un point du ciel et ouvrez sa fiche. Les transferts partent du Vesta, navette arrimée. Temps automatique conseillé pour les longues manœuvres.',
    'At berth, aim at a sky object and open its file. Departures require a docked shuttle. Auto time is best for long manoeuvres.'),
   [l('Cartes','Charts'),b('Tab')],[l('Astre visé','Target file'),b('KeyT')],[l('Étoiles proches','Nearby stars'),b('KeyC')],
   [l('Caméra','Camera'),b('KeyB')],[l('Recentrer','Recentre'),b('KeyX')],[l('Temps','Time'),b('KeyY')],
   [l('Cockpit · flèches et Entrée','Cockpit · arrows and Enter'),b('KeyI')],
   [l('Changer de tube / zoom','Switch display / zoom'),b('KeyC')+' / '+b('KeyF')],
   [l('Clavier des instruments','Switch bank'),b('KeyV')],
   [l('Manette · cockpit','Gamepad · cockpit'),'LT + ↑'],[l('Masquer l’interface','Hide UI'),'F2'],
   [l('Carte locale','Local chart'),b('KeyM')]),
  section(l('Au sol','Surface'),l('Au sol, déposez les tubes au sas puis rappelez la sonde, les Marines et le blindé avant de décoller. En manuel, tenez le palier, train sorti, sous 3 m/s de chute et 4 m/s de dérive.',
   'Stow samples at a hatch. Recall the probe, squad and APC before launch. Land level, gear down, below 3 m/s vertical and 4 m/s horizontal.'),
   [l('Interagir','Use'),b('KeyE')],[l('Soute M577','APC bay'),b('KeyK')],[l('Tourelle','Turret'),b('KeyT')],
   [l('Analyse à pied','Scan on foot'),b('KeyO')],[l('Balise','Beacon'),b('KeyV')],['PUPS',b('KeyP')],
   [l('Matériel personnel','Personal kit'),b('KeyY')+' / LT + ↑'],['M314',b('KeyM')+' / LT + →'],
   [l('Manette · panneau','Gamepad · menu'),'Select'],[l('Monter / descendre','Up / down'),'A / B'],
   [l('Action','Use'),'X'],[l('Appareil photo','Camera'),'R3'],[l('Poussée','Boost'),'L3']))};
}
const pages={records:recordPanel,flight:flightPanel,traffic:trafficPanel,system:systemPanel,stars:stellarPanel,surface:surfacePanel,log:logPanel,help:helpPanel};
export function createSpacePanel(deps){
 const {sim,opt,h,btn,show,hide,save,send,leave,options}=deps;
 const state={star:null,body:null,marker:null,starGroup:null};
 let page=null,name=null,opened=false;
 function dispose(){page?.dispose?.();page=null;opened=false;}
 function close(){dispose();hide();deps.resume();}
 function reset(){
  state.star=sim.s.systemId;state.body=sim.s.bodyId;state.marker=null;state.surfacePin=null;
 }
 function go(k,arg){
  if(k==='recenter'){deps.recenter();close();return;}
  const r=send(k,arg);
  if(r.ok&&['cabNext','cabPrevious','cabOrder','cabMember','cabPage','routeMenu','routeNext','geologyMenu','geologyNext','geologyBack','crewMenu','crewNext','postDefend','postRecover','postSeal','postEvacuate','postAbort','postBack'].includes(k)){open('flight');return;}
  if(r.ok){close();return;}
  if(deps.ui.querySelector('[data-nav-status]'))deps.ui.querySelector('[data-nav-status]').textContent=why(r.reason,opt.lang!=='en');
 }
 function open(id='flight',focus){
  dispose();
  const fr=opt.lang!=='en',l=(a,b)=>fr?a:b;
  if(focus)Object.assign(state,focus);
  const controls=chartControls({h,l,btn});
  const m={...deps,fr,l,open,go,close,state,...controls};
  const {badge,key}=controls;
  const tabs=[['flight',l('Pilotage','Flight')],['surface',l('Surface','Surface')],['system',l('Système','System')],
    ['stars',l('Étoiles','Stars')],['log',l('Journal','Log')],['help',l('Aide','Help')]];
  if(!deps.duty&&deps.records)tabs.splice(4,0,['records',l('Archives','Records')]);
  else if(id==='records')id='flight';
  const title=asName(sim.body,fr),system=sim.system.id;
  const msg=h('span',{'data-nav-status':'',role:'status'});
  const section=h('section',{cls:'nav-screen',role:'dialog','aria-label':l('Navigation du Vesta','Vesta navigation')},
   h('header',{},h('div',{},badge(sim.record?sim.record.year+'  /  '+l('ARCHIVES','RECORDS'):sim.s.localOnly?l('VESTA-6  /  PATROUILLE','VESTA-6  /  ON DUTY'):l('VESTA-6  /  VOL LIBRE','VESTA-6  /  FREE FLIGHT')),
    h('h2',{},title,h('small',{},'  /  '+system))),h('time',{},clockUTC(sim.s.stamp)),
    key(l('Reprendre','Resume')+'  ×',close,'close')),
   h('nav',{cls:tabs.length>6?'nav-with-records':''},...tabs.map(([k,label])=>btn(label,()=>open(k),{'data-space-tab':k,'aria-pressed':String(id===k),cls:k===id?'picked':''}))),
   h('div',{cls:'body nav-body'}),
   h('footer',{},key(l('Options','Options'),()=>{dispose();options(()=>open(id));},'settings'),
    msg,key(deps.storage?l('Sauver et quitter','Save and quit'):l('Quitter l’exercice','Leave exercise'),leave,'quit')));
  name=id;opened=true;
  show('panel',section);
  page=pages[id](m);
  section.querySelector('.nav-body').append(page.root);
  if(!save()&&deps.storage)msg.textContent=why('saveFull',fr);
 }
 reset();
 return {open,close,dispose,reset,state,get chart(){return page?.chart;},get active(){return opened;},get tab(){return name;}};
}
