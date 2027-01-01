// Short bilingual readings for the briefing, field and return screens.
import {fieldWeatherKind} from '../../src/spee/game/hostile-environment.mjs';

const names={
 acid_rain:['Pluie acide','Acid rain'],emp_storm:['Orage EMP','EMP storm'],
 silica:['Silice','Silica'],spores:['Spores','Spores'],cryo_squall:['Blizzard','Blizzard'],
 zero_g_vacuum:['Pression','Pressure'],abyssal_pressure:['Haute pression','High pressure']
};
const kit={
 shutters:['Volets WY','WY shutters'],thermal:['Isolant','Insulation'],
 shield:['Blindage EMP','EMP shield'],filter:['Filtre','Filter']
};
const fieldNotes={
 acid_rain:['La pluie ronge les plaques et la coque. Rejoignez les balises vertes ou un véhicule fermé. Les volets WY ralentissent la corrosion.',
            'Rain corrodes plating and hulls. Reach the green beacons or enter a closed vehicle. WY shutters slow corrosion.'],
 emp_storm:['Les décharges perturbent les liaisons et les sentinelles. Les synthétiques se figent aussi. Le blindage protège vos capteurs.',
            'Surges disrupt radio links and sentries. Synthetics freeze too. Shielding protects your sensors.'],
 silica:['La silice coupe la radio et les PUPS à découvert. Entrez dans la pyramide pour retrouver le signal et respirer.',
         'Silica cuts the radio and PUPS link outside. Enter the pyramid to regain signal and breathe.'],
 spores:['Verrouillage automatique sur casque M10 intact. Les spores invisibles se concentrent dans les herbes hautes. Rejoignez les balises pour vous décontaminer.',
         'An intact M10 seals automatically. Invisible spores concentrate in tall grass. Reach the beacons to decontaminate.'],
 cryo_squall:['Le froid ralentit les gestes. Équipez un isolant et allumez une fusée pour vous réchauffer entre deux abris.',
              'Cold slows your movements. Wear insulation and light a flare for warmth between shelters.'],
 zero_g_vacuum:['Le sas et les postes rechargent les réserves. Colmatez les déchirures avec les soins. En apesanteur, évitez les gouttes d’acide.',
                'The airlock and stations refill your tank. Use first aid to seal tears. In zero gravity, avoid floating acid.'],
 abyssal_pressure:['Surveillez les joints et faites le plein aux postes. Une déchirure augmente la perte d’oxygène.',
                   'Check your seals and refill at stations. A tear increases oxygen loss.']
};
const pick=(pair,lang)=>pair?.[lang==='en'?1:0];
export function weatherBrief(m,lang){
 const kind=fieldWeatherKind(m);
 if(m.env!=='surface'&&['acid_rain','cryo_squall'].includes(kind)&&m.env!=='ruin')return null;
 if(kind==='abyssal_pressure'&&!m.underwater)return pick([
  'La pression dégrade la combinaison. Les balises vertes indiquent les abris et les zones de récupération.',
  'Pressure damages the suit. Green beacons mark shelters and recovery zones.'],lang);
 if(m.id==='homage-renaissance')return pick([
  'La coupure du module lance un cycle de gravité. À chaque panne, le sang acide flotte. Les postes rechargent votre réserve.',
  'Cutting module power starts a gravity cycle. Acid blood floats on each outage. Refill at stations.'],lang);
 return pick(fieldNotes[kind],lang)??null;
}
// A compass bearing, not a path through props. Distances end at the
// illuminated perimeter. Only open surfaces share one horizontal frame.
export function shelterBearing(stations,player){
 let nearest=null,d=Infinity;
 for(const p of stations){
  const gap=Math.hypot(p.x-player.x,p.z-player.z)-p.radius;
  if(gap<d){nearest=p;d=gap;}
 }
 if(!nearest||d<=0)return null;
 const bearing=Math.atan2(nearest.x-player.x,nearest.z-player.z)-player.yaw;
 const arrow='↑↖←↙↓↘→↗'[Math.round(bearing*4/Math.PI)&7];
 return arrow+' '+Math.ceil(d)+' m';
}
export function weatherReading(op,lang){
 const e=op.environment;
 if(!e||!names[e.kind])return null;
 const en=lang==='en',t=(fr,english)=>en?english:fr;
 const covered=t('À l’abri','Sheltered'),radio=t('Radio coupée','Radio lost');
 const name=pick(names[e.kind],lang);
 const guide=!e.sheltered&&shelterBearing(e.stations,op.player);
 let info='',alert=e.warning;
 if(e.tank){
  info=e.sheltered?t('Recharge O₂','Refilling O₂'):e.leak?t('Fuite · Soins','Leak · First aid'):
   e.kind==='silica'?radio:e.synthetic?t('Synthétique','Synthetic'):t('Joints étanches','Sealed');
  if(e.gravityIn!==null)info+=' · '+(op.site.zeroG?'1 g':'0 g')+' / '+Math.max(1,Math.ceil(e.gravityIn))+' s';
 }else if(e.pressurized)info=t('Atmosphère stable','Air stable');
 else if(e.kind==='emp_storm'){
  info=e.turretsDisrupted?t('Sentinelles hors ligne','Sentries offline'):t('Accalmie','All clear');
  if(e.radioBlocked)info+=' · '+radio;
  if(e.awaitingLink)info=t('En attente de la navette','Awaiting dropship link');
  if(e.surge)alert='emp';
 }else if(e.kind==='spores'){
  info=e.sealed?t('Casque étanche','Helmet sealed'):e.sheltered?t('Décontamination','Decontamination'):
   e.grass?t('Herbes hautes','Tall grass'):t('Joint ouvert','Seal open');
  if(!e.sealed||e.spores)info+=' · '+Math.ceil(e.spores)+' %';
  if(e.radioBlocked)info+=' · '+radio;
  if(!e.sealed&&!e.sheltered)alert='open';
 }else if(e.cover==='vehicle')info=e.corrodingVehicle?t('Coque exposée','Hull exposed'):covered;
 else if(e.sheltered)info=covered;
 else if(e.warm)info=t('Chaleur de la fusée','Flare warmth');
 else if(e.kind==='cryo_squall')info=t('Froid · Fusée','Cold · Use flare');
 else info=t('Abri','Cover');
 if(e.warning==='lowAir')info=t('O₂ bas · Rejoindre un poste','Low O₂ · Reach a station');
 if(e.warning==='lowSuit')info=t('Combinaison critique · Abri','Suit critical · Find cover');
 if(e.warning==='leak')info=t('Fuite · Colmater avec les soins','Leak · Patch with first aid');
 if(e.warning==='contamination')info=(e.sheltered?t('Décontamination','Decontamination'):t('Dose','Dose'))+' · '+Math.ceil(e.spores)+' %';
 if(guide&&(e.kind==='acid_rain'||e.kind==='abyssal_pressure'||e.kind==='cryo_squall'&&!e.warm||e.kind==='spores'&&!e.sealed)){
  if((e.kind==='cryo_squall'||e.kind==='spores')&&!e.warning||e.warning==='contamination')info+=' · '+t('Abri','Cover');
  info+=' '+guide;
 }
 const relevant={acid_rain:'shutters',cryo_squall:'thermal',spores:'filter',emp_storm:'shield'};
 const item=e.kit===relevant[e.kind]&&pick(kit[e.kit],lang);
 const title=[name,info,!alert||alert==='emp'?item:null].filter(Boolean).join(' · ');
 const danger=!!alert||!e.sheltered&&e.kind!=='spores'&&!e.sealed||e.radioBlocked||e.corrodingVehicle&&e.cover==='vehicle';
 return {title,colour:e.warning?'#ff9b72':danger?'var(--amber)':'var(--ok)'};
}
export function weatherReport(summary,lang){
 if(!summary)return [];
 const t=(fr,en)=>lang==='en'?en:fr;
 const {kind,seconds,surges,plateDamage,hullDamage,peakSpores,oxygen}=summary;
 if(!names[kind])return [];
 const rows=[[pick(names[kind],lang),seconds+' s']];
 if(kind==='emp_storm')rows.push([t('Décharges','Surges'),surges]);
 else if(kind==='acid_rain'&&(plateDamage||hullDamage))
  rows.push([t('Usure plaques / coque','Plate / hull wear'),plateDamage+' / '+hullDamage]);
 else if(kind==='spores')rows.push([t('Dose maximale','Peak dose'),peakSpores+' %']);
 else if(oxygen!==null)rows.push([t('Réserve O₂','O₂ reserve'),oxygen+' %']);
 return rows;
}
