import {cabinAction,CABIN_FAILURES} from '../../src/spee/game/orbital-cabin-labels.mjs';
import {trafficWord,trafficAction,TRAFFIC_FAILURES} from '../../src/spee/game/orbital-labels.mjs';
import {siteReason,siteReadout} from './planet-site-panel.mjs';
import {LIGHT_YEAR} from '../../src/spee/core/spatial.mjs';
import {AU_M} from '../../src/spee/game/solar-system.mjs';

const words={
 records:['Archives','Archives'],homage:['Site historique · paramètres fictifs','Historical site · simulated parameters'],
 traffic:['Trafic orbital','Orbital traffic'],orbital:['Escale','Port call'],
 driveFull:['Réserve FTL reconstituée','FTL tanks replenished'],
 geology:['Géologie','Geology'],survey:['Relevé','Survey'],extract:['Extraction','Extraction'],
 build:['Construction','Construction'],restore:['Remise en état','Restoration'],
 testPass:['Contrôle de bord réussi','Check complete'],testFail:['Avarie ou verrou de sécurité · voir le diagnostic','Fault or interlock · check diagnostics'],
 relay:['Relais longue portée','Long-range relay'],ftl:['Moteur FTL','FTL drive'],
 postMission:['Intervention','Operation'],recover:['Récupération','Recovery'],evacuate:['Évacuation','Evacuation'],
 seal:['Étanchéité','Sealing'],defend:['Défense','Defence'],started:['Engagée','Started'],
 success:['Réussie','Successful'],failed:['Échec','Failed'],withdrawn:['Abandon','Withdrawn'],
 berth:['Amarré','Berthed'],dock:['Amarrage','Docking'],undock:['Sortie du porteur','Leaving carrier'],
 station:['En formation','Formation'],approach:['Descente guidée','Guided descent'],ascent:['Remontée guidée','Guided ascent'],
 assist:['Pilotage assisté','Assisted flight'],manual:['Pilotage manuel','Manual flight'],distress:['Détresse','Distress'],
 transfer:['Transfert orbital','Orbital transfer'],fold:['Transit supraluminique','FTL transit'],landed:['Au sol','Landed'],
 vacuum:['Espace','Space'],troposphere:['Troposphère','Troposphere'],stratosphere:['Stratosphère','Stratosphere'],
 mesosphere:['Mésosphère','Mesosphere'],thermosphere:['Thermosphère','Thermosphere'],exosphere:['Exosphère','Exosphere'],
 orbit:['Mise en orbite','Orbit insertion'],landing:['Atterrissage','Touchdown'],liftoff:['Décollage','Lift-off'],
 landmark:['Poste visité','Site visited'],note:['Note','Note'],attached:['Verrous engagés','Locks engaged'],
 hardLanding:['Impact du train','Hard landing'],collision:['Collision','Collision'],crash:['Appareil hors service','Craft lost'],
 limit:['Limite de pression','Pressure limit'],supplied:['Réserve livrée','Fuel delivered'],retrieved:['Navette récupérée','Shuttle retrieved'],
 clear:['Dégagé','Clear'],fog:['Brume','Fog'],rain:['Pluie','Rain'],snow:['Neige','Snow'],dust:['Poussière','Dust'],
 storm:['Orage','Storm'],acid:['Pluie acide','Acid rain'],methane:['Pluie de méthane','Methane rain'],cloud:['Nuageux','Cloudy'],
 astronomy:['Catalogue stellaire','Stellar catalogue'],solar:['Système solaire','Solar System'],
 exoplanet:['Exoplanète observée','Observed exoplanet'],procedural:['Simulation procédurale','Procedural simulation'],
 ophir:['Marche d’Ophir','Ophir March'],rock:['Tellurique','Rocky'],ice:['Glacé','Icy'],gas:['Géante gazeuse','Gas giant'],
 moon:['Satellite','Moon'],star:['Étoile','Star'],ocean:['Océanique','Ocean'],dwarf:['Planète naine','Dwarf planet'],
 asteroid:['Astéroïde','Asteroid'],minor:['Petit corps','Minor body'],planet:['Planète','Planet'],
};
const errors={
 ...CABIN_FAILURES,
 driveFuel:['Réserve FTL insuffisante. Demandez un ravitaillement.','Insufficient FTL fuel. Call for a refill.'],
 fullDrive:['Réserve FTL pleine.','FTL tanks full.'],
 noLane:['Les liaisons choisies ne permettent aucun itinéraire. Rétablissez un passage.','No route with these exclusions. Reopen a crossing.'],
 tooManyLanes:['Limite de 24 liaisons évitées.','Up to 24 crossings can be avoided.'],
 door:['Refermez l’écoutille et attendez son verrouillage.','Close the hatch and wait for its lock.'],
 startPower:['Alimentez le bus et activez les deux turbines.','Power the bus and both turbines.'],
 engineFault:['Turbine hors service','Turbine offline'],spooling:['Attendez la montée en régime.','Allow the engines to spool up.'],
 uplink:['Vérifiez les écrans, la radio et les capteurs.','Check displays, radio and sensors.'],
 assistOnly:['Passez au pilotage assisté.','Select assisted flight.'],
 holdLimit:['Stabilisez entre 1 et 5 000 m, sous 16 m/s de vitesse verticale et 120 m/s de dérive.','Stabilise between 1 and 5,000 m, below 16 m/s vertical and 120 m/s horizontal.'],
 eraLock:['Dans ce parcours, choisir le monde indiqué dans Archives.','Use the world specified under Archives for this run.'],
 address:['Adresse stellaire inconnue','Unknown star address'],here:['Déjà en orbite','Already in orbit'],
 local:['En carrière, les sauts se préparent à la passerelle du Vesta.','Plan career jumps at the Vesta bridge.'],
 berth:['Rejoignez le Vesta et amarrez-vous avant le transit.','Return to the Vesta and dock before transit.'],
 align:['Approchez à moins de 4 m du sas, à moins de 1,3 m/s et dans son axe.','Align within 4 m of the port, below 1.3 m/s.'],
 home:['Rentrez au point de départ.','Return to the home orbit.'],
 damage:['Propulsion ou train endommagé','Propulsion or gear damaged'],
 pilot:['Installez-vous au siège du pilote.','Take the pilot’s seat.'],
 fuel:['Réserve de carburant insuffisante','Not enough fuel in reserve'],
 manualOnly:['Passez aux commandes manuelles ou assistées.','Select manual or assisted flight.'],
 dropship:['Rejoignez un UD-4L.','Board a UD-4L.'],crew:['Rappelez l’escouade et libérez les places du M577.','Recall the squad and clear civilian riders from the M577.'],
 pickup:['Récupérez le matériel laissé en patrouille.','Collect gear left on patrol.'],
 secureFirst:['Arrimez le M577 avec K ou autorisez un vol à vide.','Press K to secure the M577 or authorise an empty flight.'],
 target:['Choisissez un terrain dégagé sur la carte.','Select a clear landing area on the chart.'],
 unstable:['Stabilisez la navette.','Stabilise the shuttle.'],noSite:['Aucun site praticable trouvé','No safe site found'],
 service:['Aucun nécessaire disponible ou réparation inutile','No kit available or no repairs needed'],
 serviceable:['Appareil en état de vol','Craft serviceable'],surfaceOnly:['Atterrissez d’abord.','Land first.'],
 polar:['Le relief détaillé s’arrête à 84° de latitude.','Fine terrain ends at 84° latitude.'],
 missing:['Tuile manquante. Relief inchangé.','Tile missing. Terrain unchanged.'],
 offline:['Réseau et cache indisponibles. Relief inchangé.','Network and cache unavailable. Terrain unchanged.'],
 atlas:['Atlas indisponible. Relief inchangé.','Atlas unavailable. Terrain unchanged.'],
 saved:['Données de vol enregistrées','Flight saved'],saveFull:['Stockage plein. Le vol continue sans nouvelle sauvegarde.','Storage full. Further progress is unsaved.'],
};
export const asName=(q,fr)=>q?.[fr?'fr':'en']??q?.name??q?.id??'—';
export const word=(key,fr)=>words[key]?.[fr?0:1]??key;
export const geoTitle=(q,fr)=>word(q.action,fr)+' · '+asName(q,fr);
export const postTitle=(q,fr)=>word(q.task,fr)+' · '+word(q.action,fr)+' · '+asName(q,fr);
export const why=(code,fr)=>code?errors[code]?.[fr?0:1]??TRAFFIC_FAILURES[code]?.[fr?0:1]??siteReason(code,fr):'';
export const DEG=180/Math.PI;
export const heading=angle=>String((Math.round(-DEG*angle)%360+360)%360).padStart(3,'0')+'°';
export function clockUTC(stamp,short=false){
 const d=new Date(Date.UTC(2000,0,1,12)+stamp*1000);
 return Number.isFinite(d.getTime())?d.toISOString().slice(short?11:0,19).replace('T',' ')+' Z':'—';
}
export const decimal=(value,n=1,fr=true)=>Number.isFinite(value)?value.toFixed(n).replace(/^-0(?=\.0+$|$)/,'0').replace('.',fr?',':'.'):'—';
const step=(x,fr)=>decimal(x,Math.abs(x)<10?2:Math.abs(x)<100?1:0,fr);
export function distance(m,fr=true){
 if(!Number.isFinite(m))return '∞';
 const x=Math.abs(m);
 if(x<1000)return step(m,fr)+' m';
 if(x<1e8)return step(m/1000,fr)+' km';
 if(x<.06*AU_M)return step(m/1e6,fr)+' Mm';
 if(x>=.05*LIGHT_YEAR)return lightYears(m/LIGHT_YEAR,fr);
 return step(m/AU_M,fr)+(fr?' ua':' au');
}
export function lightYears(d,fr=true){
 const a=Math.abs(d);
 const [factor,prefix]=a<1000?[1,'']:a<1e6?[1e3,'k']:a<1e9?[1e6,'M']:[1e9,'G'];
 return decimal(d/factor,2,fr)+' '+prefix+(fr?'al':'ly');
}
export const speed=(v,fr)=>!Number.isFinite(v)?'—':Math.abs(v)>=1000?decimal(v/1000,2,fr)+' km/s':decimal(v,Math.abs(v)<100?1:0,fr)+' m/s';
export function cruiseSpeed(v,fr){
 if(!Number.isFinite(v))return '—';
 if(v<1e6)return speed(v,fr);
 if(v<299792458)return step(v/1e6,fr)+' Mm/s';
 if(v<.05*LIGHT_YEAR/86400)return step(v/299792458,fr)+' c';
 return lightYears(v*86400/LIGHT_YEAR,fr)+(fr?'/j':'/d');
}
export function duration(sec,fr=true){
 if(!Number.isFinite(sec))return '∞';
 if(sec>=86400)return decimal(sec/86400,2,fr)+(fr?' j':' d');
 if(sec>=3600)return Math.floor(sec/3600)+' h '+Math.floor(sec%3600/60)+' min';
 if(sec>=60)return Math.floor(sec/60)+' min '+Math.floor(sec%60)+' s';
 return decimal(Math.max(0,sec),1,fr)+' s';
}
export function coordinate(p,fr=true,n=3){
 if(!p||![p.lat,p.lon].every(Number.isFinite))return '—';
 return decimal(Math.abs(p.lat)*DEG,n,fr)+'°'+(p.lat<0?'S':'N')+'  '+decimal(Math.abs(p.lon)*DEG,n,fr)+'°'+(p.lon<0?(fr?'O':'W'):'E');
}
export function rateLabel(n,fr){
 return n===0?'AUTO':'×'+(n>99999?step(n/1000,fr)+'k':decimal(n,n<2&&n!==1?1:0,fr));
}
export function defaultAction(sim,fr=true){
 if(sim.cabin?.active)return cabinAction(sim.cabin.read(),fr);
 const {s,site}=sim,l=(a,b)=>fr?a:b;
 if(site){
  if(site.stranded())return ['rescue',l('Secours','Rescue')];
  if(site.cabin?.active)return ['use',site.cabin.label(fr)];
  if(site.state.role==='ship'&&s.main.fuel<sim.spec.tank*.14)return ['supply',l('Appeler le ravitailleur','Call fuel tender')];
  if(site.state.role==='ship'&&!site.canDepart().ok&&site.cargo?.state.phase==='deployed'){
   if(site.lostVehicle())return ['abandon',l('Signaler la perte','Report loss')];
   return ['load',l('Arrimer le M577','Secure M577')];
  }
  return ['use',siteReadout(site,fr).action||l('Interagir','Interact')];
 }
 if(s.mode==='distress'||!s.plan&&s.mode!=='berth'&&(s.main.fuel<sim.spec.tank*.12||s.main.engine<12))return ['rescue',l('Secours','Rescue')];
 if(s.mode==='traffic'){
  const t=sim.traffic.status();
  return t.durationS?['trafficPanel',trafficWord('traffic',fr)]:['traffic',trafficAction(t,fr)];
 }
 if(s.plan)return ['panel',l('Tableau de vol','Flight panel')];
 if(s.mode==='berth'&&!s.localOnly&&s.main.fuel<sim.spec.tank*.243)return ['service',l('Ravitaillement','Resupply')];
 if(s.mode==='manual'||s.mode==='assist')return ['return',l('Rejoindre le Vesta','Return to Vesta')];
 if(s.target?.ok)return ['approach',l('Descente guidée','Guided descent')];
 if(sim.body.landable)return ['surface',l('Choisir un site','Choose a site')];
 return ['system',l('Choisir un astre','Choose a body')];
}
