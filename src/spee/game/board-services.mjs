// V188 service duties feed the existing ship and patrol effects. A staffed
// terminal may additionally link one mission service per physical deck.
import {SYSTEM_BY_ID} from '../core/motor-pool.mjs';
const f=Object.freeze;
export const DECK_SERVICE=f([
 [['Passerelle et opérations','Bridge and operations'],['Communications','Communications']],
 [['Cryostase','Cryogenics'],['Habitat et infirmerie','Habitat and sickbay']],
 [['Armurerie et atelier','Armory and workshop'],['Hangar et fret','Hangar and cargo']],
 [['Réacteur et secours','Reactor and backup'],['Sas EVA et décontamination','EVA lock and decontamination']]
]);
const duties={
 Command:['Commandement','Command','Coordination de tir','Fire coordination','Visée des équipiers','Squad aim','mateAim',.02,'add'],
 Medical:['Infirmerie','Sickbay','Assistance médicale','Medical assistance','Vitesse de réanimation','Revive speed','revive',.12],
 Armory:['Armurerie','Armory','Étalonnage des viseurs','Sight calibration','Dispersion','Spread','spread',-.04],
 Power:['Énergie','Power','Appui aux outils','Tool supply','Vitesse des travaux','Work speed','work',.06],
 Crew:['Équipage','Crew','Relève des équipes','Crew relief','Effet du stress sur la visée','Stress penalty to aim','mateStress',-.13],
 Hangar:['Hangar','Hangar','Renfort de blindage','Armor reinforcement','Résistance des engins','Vehicle durability','vehicle',.08],
 'Life Support':['Support vital','Life support','Assistance respiratoire','Breathing support','Mobilité sous charge','Mobility under load','carry',.035,'add'],
 Sensor:['Capteurs','Sensors','Relais du M314','M314 relay','Portée du détecteur','Tracker range','tracker',2,'meters'],
 Science:['Laboratoire','Laboratory','Préparation des soins','Dressing preparation','Santé par trousse','Health per kit','heal',3,'health'],
 Quarantine:['Quarantaine','Quarantine','Isolation des semelles','Sole damping','Bruit des pas','Footfall noise','noise',-.06]
};
const effects={
 morale:['Moral','Morale','Les équipiers récupèrent plus vite du stress.','Squad stress falls faster each day.'],
 healing:['Soins','Care','Les blessés reviennent plus tôt. La fatigue baisse plus vite.','Wounded crew return earlier. Fatigue falls faster.'],
 research:['Recherche','Research','Les relevés et livraisons de patrouille rapportent davantage d’expérience.','Patrol surveys and deliveries grant more experience.'],
 security:['Sécurité','Security','Les engins de patrouille absorbent mieux les dégâts.','Patrol vehicles withstand more damage.'],
 repair:['Maintenance','Maintenance','La coque et les engins de patrouille sont réparés chaque jour.','Daily hull and patrol vehicle repair.'],
 detection:['Détection','Detection','Le balayage de patrouille couvre une plus grande distance.','Patrol scans reach farther.']
};
export const circuit=(deck,port)=>'ABCD'[deck]+(port+1);
export function moduleInfo(q,en=false){
 const d=duties[q.family],e=effects[q.effect],i=en?1:0,n=q.level*d[7];
 const delta=(n>0?'+':'')+(d[8]==='meters'?n+' m':d[8]==='health'?n:
  +(n*100).toFixed(1)+(d[8]==='add'?' pts':' %'));
 return {name:d[i],label:d[i]+' '+q.id.slice(-3),task:d[i+2],impact:d[i+4]+' '+delta,
  effect:e[i],description:e[i+2],stat:d[6],delta:n};
}
// Link boosts add their percentages before multiplying the original
// specialty value, even if a family is connected on two different decks.
export function missionSupport(load,base={}){
 const changes={},perks={...base};
 for(const id of load.online){
  const q=SYSTEM_BY_ID[id],d=duties[q.family];
  const k=d[6],value=(changes[k]??0)+q.level*d[7];
  changes[k]=value;
  perks[k]=d[8]?(base[k]??0)+value:(base[k]??1)*(1+value);
 }
 return perks;
}
