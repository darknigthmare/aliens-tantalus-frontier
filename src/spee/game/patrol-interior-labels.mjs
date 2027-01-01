import {DECK_MARKS,roomLabel} from './patrol-plans.mjs';
const operators={
 helm:['Reprendre la barre','Take the helm'],diagnose:['Diagnostic de bord','Run diagnostics'],
 destination:['Changer de cap','Next waypoint'],return:['Rappel au quai','Return to dock'],exercise:['Cibles d’exercice','Target practice'],
 service:['Service à quai','Dock service'],scan:['Balayage longue portée','Long-range sweep'],
 triage:['Soigner un blessé','Treat wounded'],guard:['Veille défensive','Damage control'],watch:['Relève de veille','Stand watch'],
 relief:['Relève de veille','Stand watch'],decon:['Décontaminer la tenue','Decontaminate suit'],
 passenger:['Transférer un passager','Transfer passenger'],freight:['Manutention','Move cargo'],reload:['Charger la batterie','Reload battery'],
 trim:['Régler le rendement','Tune efficiency'],cool:['Purger la chaleur','Purge heat'],hull:['Coque','Hull'],glass:['Verrière','Canopy'],
 sensors:['Capteurs','Sensors'],gear:['Train','Gear'],port:['Propulsion bâbord','Port drive'],starboard:['Propulsion tribord','Starboard drive'],
 restore:['Révision','Service'],socket:['Disjoncteur','Breaker'],
};
export function controlLabel(c,lang='fr'){
 if(c.target!==undefined)return roomLabel(c.op,lang)+' '+(c.target>c.deck?'↓':'↑')+' '+DECK_MARKS[c.target];
 return operators[c.op]?.[+(lang==='en')]??roomLabel(c.op,lang);
}
export function lineName(c){return DECK_MARKS[c.logical]+(c.port+1);}
export function statusText(c,r,lang='fr'){
 if(c.op!=='socket')return controlLabel(c,lang);
 const en=lang==='en';
 return lineName(c)+' · '+(!r.item?(en?'Empty':'Libre'):(r.isolated?(en?'OFF':'Coupé'):r.shed?(en?'Shed':'Délesté'):'ON')+' · '+r.item.power+' MW');
}
