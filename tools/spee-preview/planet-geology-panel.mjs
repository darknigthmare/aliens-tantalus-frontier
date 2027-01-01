// Compact survey directions, shared between desktop, pad and touch.
import {REGIONS} from '../../src/spee/game/planet-biomes.mjs';
import {MINERALS} from '../../src/spee/game/planet-survey.mjs';
export const geologyNames={
 geologyMenu:['Géologie','Geology'],geologyNext:['Cible suivante','Next target'],geologyBack:['Fin du suivi','Stop tracking'],
 geologyFollow:['Guider sur le terrain','Guide on foot'],geologyRead:['Consigner le relevé','Record survey'],
 geologyPower:['Alimenter la cloison','Power partition'],geologyExtract:['Excaver','Excavate'],
 geologyBuild:['Construire la sonde','Build sensor'],geologyRemove:['Démonter la sonde','Dismantle sensor'],
 geologyRestore:['Remblayer','Backfill'],geologySupply:['Activer la sonde','Activate sensor']
};
export const geologyReasons={
 geoRange:['Approchez avec une vue dégagée','Approach with clear line of sight'],
 geoProtected:['Étude de surface uniquement','Surface survey only'],
 geoStep:['Reculez à environ deux mètres','Step back to about two metres'],
 geoBusy:['Libérez le chantier et ses abords','Clear the work site and its edges'],
 geoReserved:['Zone protégée ou sans appui','Protected or unsupported area'],
 geoQuiet:['Attendez à distance, lampe éteinte','Wait at a distance, light off'],
 geoPower:['Ouverture de la cloison','Opening partition'],
 geoSpent:['Réserve de la sonde épuisée','Sensor reserve depleted'],
 geoLimit:['Remblayez une fouille ouverte','Backfill one of the open digs']
};
const labels={
 entrance:['Entrée au sud','South entrance'],hall:['Descente','Descent'],seam:['Filon','Vein'],arch:['Cloison','Partition'],
 breaker:['Disjoncteur','Breaker'],recorder:['Enregistreur','Recorder'],
 fauna:['Observer sans effrayer','Observe without startling'],
 exit:['Remonter par la rampe','Go back up the ramp'],
 sample:['Prélever une carotte à pied','Collect a core on foot'],fresh:['Excaver à environ 2 m','Excavate from about 2 m away'],
 open:['Bâtir une sonde ou remblayer','Build a sensor or backfill'],built:['Sonde opérationnelle','Sensor online'],
 stripped:['Remblayer la fouille','Backfill the excavation'],empty:['Rechercher un filon','Look for a seam'],
 surveyOnly:['Étude de surface','Surface survey'],legacy:['Relevé antérieur conservé','Earlier survey preserved'],
 complete:['Relevé consigné','Survey recorded'],survey:['Relevé consigné','Survey recorded'],
 extract:['Coupe du terrain ouverte','Excavation open'],build:['Sonde installée','Sensor installed'],restore:['Chantier mis à jour','Work site updated'],
 earth:['Atlas terrestre · sous-sol simulé','Earth atlas · estimated geology'],
 estimate:['Géologie estimée','Estimated geology'],ophir:['Frontière d’Ophir','Ophir frontier'],procedural:['Monde généré','Generated world']
};
export function geologyButtons(g,add){
 if(!g?.open)return false;
 if(g.choices>1)add('geologyNext');
 if(g.active)add('geologyFollow');
 for(const a of g.actions)add(a.id,a.reason);
 add('geologyBack');
 return true;
}
export function geologyReport(g,lines,fr,direction,reason){
 if(!g?.target)return '';
 const i=fr?0:1,l=k=>labels[k]?.[i]??geologyNames[k]?.[i]??k;
 const title=fr?g.fr:g.en,b=g.region,dest=g.step;
 const here=REGIONS[b.biome][i]+' · '+Math.round(b.temperatureK-273.15)+' °C · '+MINERALS[b.dominant][i];
 if(dest)lines.push((dest.part?l(dest.part):title)+' · '+direction(dest)+(g.done?' ✓':''));
 if(g.depth>.15)lines.push((fr?'Sous la surface ':'Below surface ')+g.depth.toFixed(1)+' m');
 lines.push(here);
 if(g.open){
  const suffix=Math.abs(b.impactM)>1?' · Impact '+Math.round(b.impactM)+' m':'';
  lines.push(l(b.provenance==='atlas'?'earth':b.provenance)+suffix);
  if(g.active){
   lines.push((fr?'Relevés ':'Surveys ')+g.records+' · '+(fr?'Fouilles ':'Digs ')+g.changes);
   if(g.target==='drill'){
    if(g.known)lines.push(MINERALS[g.known][i]+' · '+l(g.stage));
    if(g.stage==='built')lines.push(fr?'Une analyse à 34 m et jusqu’à 90 s d’air en une activation.':'One activation scans 34 m and restores up to 90 s of air.');
    else lines.push((fr?'Châssis ':'Frames ')+g.inventory.frame+' · '+(fr?'Remblai ':'Backfill ')+g.inventory.backfill);
   }
  }else lines.push(fr?'Le terrain et les sites historiques sont préservés.':'Terrain and historical sites are preserved.');
 }
 const warning=g.actions[0]?.reason;
 if(warning&&warning!=='geoRange'&&warning!=='foot')lines.push(reason(warning,fr));
 if(g.working)return l(g.working.action)+' · '+g.working.left.toFixed(1)+' s';
 if(g.notice&&!g.open)return l(g.notice.action)+' · '+(fr?g.notice.fr:g.notice.en);
 if(!g.active)return l(g.legacy?'legacy':'surveyOnly');
 if(g.done)return l(g.inside?'exit':'complete');
 if(g.kind==='ruin'&&g.powered&&g.gate<1)return reason('geoPower',fr);
 if(g.kind==='fauna')return l('fauna')+' · '+g.count;
 return g.stage?l(g.stage):title??l('empty');
}
