// Compact, unformatted text for the flight panel, voice prompts and touch controls.
import {MINERALS,SURVEY_RULES as rules} from '../../src/spee/game/planet-survey.mjs';
import {crewNames,crewReasons,crewButtons,crewReport} from './planet-team-panel.mjs';
import {postNames,postReasons,postButtons,postReport} from './planet-operation-panel.mjs';
import {routeLabels,routeButtons,routeReport} from './planet-route-panel.mjs';
import {geologyNames,geologyReasons,geologyButtons,geologyReport} from './planet-geology-panel.mjs';
import {CABIN_TEXT} from '../../src/spee/game/planet-cabin-labels.mjs';
import {cabinButtons,cabinReadout} from './planet-cabin-panel.mjs';
const names={
 ...crewNames,...postNames,...geologyNames,...routeLabels,
 siteNext:['Lieu suivant','Next site'],sitePower:['Rétablir le courant','Restore power'],siteHatch:['Ouvrir le sas','Open hatch'],
 siteShut:['Fermer le sas','Close hatch'],siteChannel:['Orienter +45°','Turn +45°'],siteBack:['Orienter −45°','Turn −45°'],
 siteLog:['Consigner','Record'],siteReview:['Relire','Review'],ship:['Pilote','Pilot'],apc:['Conduite M577','M577 driver'],marine:['À pied','On foot'],gunner:['Tireur M577','M577 gunner'],
 leave:['Débarquer','Disembark'],board:['Embarquer','Board'],deploy:['Sortir le M577','Deploy M577'],load:['Arrimer le M577','Secure M577'],
 pause:['Arrêter le treuil','Halt winch'],resume:['Reprendre le treuil','Resume winch'],
 turret:['Tourelles','Turrets'],drive:['Conduite','Drive'],safe:['Sécurité','Safety'],mount:['Changer de tourelle','Swap turret'],zoom:['Zoom','Zoom'],
 engine:['Moteur','Engine'],repair:['Réparer','Repair'],fire:['Tirer','Fire'],reload:['Recharger','Reload'],cycle:['Changer d’arme','Switch weapon'],
 smartgunBrace:['Rapprocher','Draw in'],extend:['Tendre','Extend'],smartgunMode:['Assistance','Assist'],
 toggleOptic:['Optique','Sight'],torch:['Lampe','Light'],
 dropWeapon:['Poser l’arme','Drop weapon'],pickup:['Ramasser','Pick up'],grenade:['Grenade','Grenade'],
 probe:['Lancer PUPS','Launch PUPS'],recall:['Rappeler PUPS','Recall PUPS'],beacon:['Poser une balise','Place beacon'],
 recover:['Reprendre la balise','Collect beacon'],scan:['Analyse','Scan'],sample:['Prélever','Sample'],store:['Déposer les tubes','Stow samples'],
 cancel:['Interrompre','Cancel'],rescue:['Secours','Rescue'],abandon:['Signaler la perte','Report loss'],
 secured:['Arrimé','Secured'],deployed:['Au sol','Deployed'],loading:['Embarquement','Loading'],lifting:['Levage','Lifting'],
 lowering:['Descente','Lowering'],unloading:['Sortie','Unloading'],roof:['Toit','Roof'],nose:['Avant','Nose'],
 ...MINERALS
};
const messages={
 ...CABIN_TEXT,
 ...crewReasons,...postReasons,...geologyReasons,
 routeInvalid:['Destination indisponible','Destination unavailable'],
 threshold:['Dégagez le passage du sas','Clear the doorway'],
 facility:['Structure au sol · utilisez la zone de poser','Structure below · use landing area'],
 power:['Réenclenchez le disjoncteur','Reset the breaker'],siteRange:['Approchez du panneau','Approach the panel'],
 tune:['Alignez l’antenne','Align the antenna'],inactive:['Site fermé','Site closed'],pilot:['Reprenez les commandes du vaisseau','Return to the flight deck'],
 terrain:['Pente excessive pour la rampe','Ground too steep for ramp'],alignment:['Centrez le M577 face à la rampe','Align M577 on ramp axis'],
 halt:['Immobilisez le M577','Stop the M577'],seat:['Changez de poste','Change station'],idle:['Treuil à l’arrêt','Winch idle'],
 deployed:['M577 déjà sorti','M577 already deployed'],noApc:['Aucun blindé embarqué','No APC aboard'],
 lost:['Véhicule indisponible','Vehicle unavailable'],busy:['Opération en cours','Operation in progress'],
 water:['Aucune surface praticable','No solid ground'],
 turnAir:['O₂ · regagnez un sas maintenant','O₂ · return to a hatch now'],
 farAir:['O₂ · destination trop lointaine à pied','O₂ · destination beyond walking range'],
 emptyAir:['O₂ épuisé · secours requis','O₂ depleted · rescue required'],lowAir:['O₂ faible · retour au sas','Low O₂ · return to airlock'],
 hatch:['Approchez du sas','Approach the hatch'],foot:['Débarquez d’abord','Disembark first'],
 blocked:['Zone encombrée','Area obstructed'],ramp:['Axe de la rampe occupé','Clear the ramp'],
 repair:['Aucune réparation possible','Repair unavailable'],ground:['Posez les pieds au sol','Stand on the ground'],
 returnApc:['Ramenez le M577 à bord','Return M577 to bay'],returnProbe:['Récupérez la sonde PUPS','Recover PUPS'],
 returnDevice:['Reprenez les appareils au sol avec Kit. Utilisez la carte pour les localiser.','Use Kit to recover your devices. Locate them on the chart.'],
 limit:['Toutes les balises sont posées','All beacons deployed'],empty:['Réserve épuisée','No stock remaining'],
 emptyCase:['Mallette vide','Case empty'],full:['Mallette pleine','Case full'],far:['Approchez du gisement','Approach a deposit'],
 out:['Hors de portée','Out of range'],link:['Signal perdu','Signal lost'],restricted:['Matériel non attribué','Equipment not issued'],
 stalled:['Sonde bloquée · rejoignez-la','Probe stuck · recover on foot'],returning:['Rappel en cours','Returning'],
 noSurface:['Aucune surface solide','No solid surface'],coordinates:['Coordonnées invalides','Invalid coordinates'],
 slope:['Terrain trop accidenté','Terrain too uneven'],rescue:['Appelez les secours','Request rescue'],
 confirmRescue:['Confirmez les secours · tubes portés perdus','Confirm rescue · carried samples lost'],
 confirmAbandon:['Confirmez la perte définitive du M577','Confirm permanent loss of M577'],
 deposit:['Débarquez et déposez les tubes au sas','Disembark and stow samples at hatch'],
 actor:['Dégagez la zone du treuil','Clear the winch area'],obstacle:['Dégagez la rampe','Clear the ramp'],
 support:['Roues sans appui','Wheels unsupported'],align:['Réalignez le M577','Realign the M577'],
 clearBay:['Libérez la soute','Clear the bay'],invalid:['Action indisponible','Action unavailable']
};
const text=(table,id,fr)=>table[id]?.[fr?0:1];
export const siteReason=(code,fr=true)=>code?text(messages,code,fr)??text(messages,'invalid',fr):'';
const degrees=yaw=>((360-Math.round(yaw*180/Math.PI))%360+360)%360;
const direction=o=>Math.round(o.distance)+' m · '+String(degrees(o.yaw)).padStart(3,'0')+'°';
const air=t=>Math.floor(t/60)+'′'+String(Math.floor(t%60)).padStart(2,'0')+'″';
function label(site,id,fr){
 const probe=site.survey.pups(),s=site.state;
 if(s.confirm?.id===id)return fr?'Confirmer':'Confirm';
 if(id==='siteHatch'&&site.facilities.contact()?.q.control.opened)id='siteShut';
 if(id==='siteLog'&&site.facilities.contact()?.q.control.recorded)id='siteReview';
 if(id==='probe'&&probe.point)id='recall';
 if(id==='beacon'&&site.survey.closeBeacon())id='recover';
 if(id==='smartgunBrace'&&site.field.smartMount?.tight)id='extend';
 if(id==='pause'&&!s.cargoAuto)id='resume';
 if(id==='turret'&&site.turret?.active)id='drive';
 return text(names,id,fr)??id;
}
export function siteActions(site,fr=true){
 const s=site.state,walking=s.role==='marine',seated=s.role==='apc',gun=!!site.turret?.active;
 const n=site.nearby(),cargo=site.motors.liftState,a=[];
 const add=(id,why)=>{
  const reason=why??site.team?.locked(id)??site.operations?.locked(id);
  a.push({id,label:label(site,id,fr),enabled:!reason,...(reason?{reason}:null)});
 };
 if(s.rescue)return a;
 if(site.stranded()){add('rescue');return a;}
 if(s.survey.work||site.facilities.busy||site.team?.busy||site.operations?.busy||site.geology?.busy){add('cancel');return a;}
 if(routeButtons(n.route,add))return a;
 if(!n.team?.open&&!n.team?.carry&&!n.post?.preview&&!n.post?.abort&&geologyButtons(n.geology,add))return a;
 if(postButtons(n.post,add))return a;
 if(crewButtons(site,n,fr,a))return a;
 if(site.isolated?.())add('rescue');
 if(cabinButtons(site,fr,a)){
  if(site.cabin.station==='driver')add('routeMenu');
  return a;
 }
 if(!gun)add('routeMenu');
 if(!gun&&n.geology)add('geologyMenu');
 if(walking){
  if(n.action==='pickup')add('pickup');
  const place=n.facility;
  if(place?.action)add(place.action,place.reason);
  if(place?.action==='siteChannel')add('siteBack');
  if(n.access)add('board');
  if(n.access&&site.survey.pack().length)add('store');
  if(n.access==='apc'&&s.apc.kits&&s.apc.hp<300)add('repair');
  if(n.deposits[0]?.distance<=2.3)add('sample',site.survey.pack().length>=rules.caseSlots?'full':null);
  add('scan');add('probe');add('beacon',!s.survey.stock.length&&!site.survey.closeBeacon()?'limit':null);
  add('torch');
  if(site.field.smartMount){add('smartgunBrace');add('smartgunMode');}
  if(site.field.optic?.switchable)add('toggleOptic');
  if(site.field.availableWeapons.length>1)add('cycle');
  if(site.field.armed&&!s.player.unarmed){add('fire');add('reload');add('grenade');add('dropWeapon');}
 }else{
  add('leave',seated&&Math.abs(s.apc.speed)>.3?'halt':null);
  if(seated){
   add('turret',!gun&&Math.abs(s.apc.speed)>.3?'halt':null);
   if(gun){add('mount');add('safe');add('zoom');add('fire');add('reload');}
   else add('engine');
  }
 }
 if(site.facilities.sites.length>1&&!gun)add('siteNext');
 if(cargo&&!s.abandoned&&(!walking||n.access)){
  if(cargo.controlled)add('pause');
  else if(cargo.canDepart)add('deploy',!site.land.deck.ready?'terrain':null);
  else if(cargo.phase==='deployed'){
   if(site.lostVehicle()&&s.role==='ship')add('abandon');
   else if(!gun)add('load',s.apc.lost?'lost':Math.abs(s.apc.speed)>.1?'halt':null);
  }
 }
 return a;
}
export function siteReadout(site,fr=true){
 if(site.cabin?.active&&!site.stranded()&&!site.state.rescue&&!site.state.team?.open){
  const report=cabinReadout(site,fr,siteReason),route=site.nearby().route;
  const target=routeReport(route,report.lines,fr);
  if(route?.open)report.objective=target;
  return report;
 }
 const s=site.state,n=site.nearby(),r=s.survey,gun=!!site.turret?.active,apc=s.role==='apc',walking=s.role==='marine';
 const l=id=>text(names,id,fr),cargo=site.motors.liftState,v=s.apc,probe=site.survey.pups();
 const role=l(gun?'gunner':s.role),status=[],lines=[],quiet=[];
 const routeLines=[],routeTask=routeReport(n.route,routeLines,fr);
 if(n.route.open)lines.push(...routeLines);
 const geoTask=geologyReport(n.geology,lines,fr,direction,siteReason);
 const postTask=postReport(n.post,lines,fr,direction);
 const crewTask=crewReport(n.team,lines,fr,direction,quiet);
 const place=n.facility;
 if(place&&!gun){
  const origin=place.shore?(fr?'Liaison côtière · ':'Shore link · '):'';
  lines.push(origin+(fr?place.fr:place.en)+' · '+direction(place)+(place.recorded?' ✓':''));
  if(place.signal&&place.powered)lines.push((fr?'Antenne ':'Antenna ')+place.channel*45+'° → '+place.expected*45+'°');
 }
 if(site.suits)status.push('O₂ '+air(r.oxygen));
 if(!apc){
  const count=place=>r.samples.filter(q=>q.place===place).length;
  status.push((fr?'Tubes ':'Samples ')+count('pack')+'/'+rules.caseSlots+' · '+(fr?'Soute ':'Bay ')+count('ship'));
  if(count('apc'))status.push('M577 '+count('apc'));
 }else{
  status.push(Math.round(v.speed*3.6)+' km/h · '+Math.ceil(v.hp)+'/300 · '+Math.round(v.fuel)+' L');
  if(site.suits)lines.push((fr?'Réserve ':'Reserve ')+air(r.reserve));
 }
 if(gun){
  const g=site.turret.read();
  status.push(l(g.station)+' ×'+g.zoom+' · '+g.rounds+'/'+g.belts);
  lines.push(g.safety?l('safe'):Math.round(g.range)+' m');
 }else if(walking){
  const d=n.deposits[0],am=site.field.ammoReading;
  if(d&&!(n.geology?.target==='drill'&&n.geology.active))lines.push((d.mineral?l(d.mineral):fr?'Gisement':'Deposit')+' · '+direction(d));
  if(site.field.armed&&!s.player.unarmed&&am)status.push((fr?'Tir ':'Ammo ')+(am.exact?am.count+'/'+am.capacity:Math.round(am.fraction*100)+' %'));
  lines.push('PUPS '+(probe.offline?siteReason('link',fr):Math.ceil(probe.charge)+' %')+' · '+(fr?'Balises ':'Beacons ')+r.stock.length+'/'+rules.beacons);
  if(n.probeContact)lines.push('PUPS · '+direction(n.probeContact));
  if(n.vehicle)lines.push('M577 · '+direction(n.vehicle));
  for(const a of n.beacons)lines.push('B'+a.id+' · '+direction(a));
 }
 if((apc||walking)&&!gun)lines.push((fr?'Sas ':'Hatch ')+direction(n.home));
 if(cargo&&!s.abandoned&&(!walking||cargo.controlled)){
  const a=site.motors.alignment(),offset=Math.round(a.x*100);
  if(cargo.controlled)lines.push('M577 · '+l(cargo.phase)+' '+Math.floor(100*cargo.progress)+' %'+(!s.cargoAuto?' · STOP':''));
  else if(apc&&!gun&&!site.land.away&&Math.abs(a.z)<35)lines.push((fr?'Rampe ':'Ramp ')+(offset>0?'+':'')+offset+' cm · '+a.z.toFixed(1)+' m · '+Math.round(a.yaw*180/Math.PI)+'°');
  else if(!gun&&!apc)lines.push('M577 · '+l(cargo.phase));
 }
 lines.push(...quiet);
 if(!n.route.open)lines.push(...routeLines);
 // Reserve 30 s at the hatch. Use a conservative 3 m per second of
 // oxygen on foot, allowing for the mass of issued armour and detours.
 const closest=Math.min(n.home.distance,n.vehicle&&!s.abandoned&&!v?.lost&&r.reserve>0?n.vehicle.distance:Infinity);
 const range=site.suits&&walking?Math.max(0,r.oxygen-30)*3:Infinity;
 const airAdvice=closest>range?'turnAir':n.route.target?.distance>range?'farAir':null;
 const reason=s.confirm?s.confirm.id==='rescue'?'confirmRescue':'confirmAbandon':s.rescue?null:
  site.stranded()?'rescue':s.warning??airAdvice??(s.role==='ship'&&site.canDepart().reason);
 const objective=s.rescue?l('rescue')+' '+Math.ceil(s.rescue.left)+' s':(r.work?l(r.work.kind)+' '+r.work.time.toFixed(1)+' s':
  place?.work?l(place.work)+' '+place.left.toFixed(1)+' s':n.team?.work||n.team?.carry?crewTask:
  n.route?.open?routeTask:n.geology?.open&&!n.team?.open&&!n.post?.preview&&!n.post?.abort?geoTask:postTask?postTask:crewTask?crewTask:geoTask?geoTask:
  place?.note?(fr?place.note.fr:place.note.en):n.route.target?.objective&&!place?.recorded?
   l(n.route.target.objective)+' · '+direction(n.route.target):routeTask&&!n.route.target.arrived?
   (fr?'Trajet au sol · ':'Ground distance · ')+Math.round(n.route.metres)+' m':
  place&&walking&&!place.recorded&&!site.survey.pack().length?l(place.objective)+' · '+direction(place):
  walking?(site.survey.pack().length?fr?'Déposez les tubes au sas':'Stow samples at a hatch':fr?'Analysez le terrain':'Survey the ground'):
  apc?(fr?'Retour rampe · 8,5 à 14 m':'Return to ramp · 8.5 to 14 m'):fr?'Reconnaissance de surface':'Surface survey');
 return {role,actionKey:n.action,action:label(site,n.action,fr),status:status.join(' · '),objective,warning:siteReason(reason,fr),lines};
}
