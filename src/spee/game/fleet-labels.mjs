import {roomLabel} from './patrol-plans.mjs';
import {controlLabel} from './patrol-interior-labels.mjs';

export const FLEET_ERRORS={
 fleetAway:['Ce vaisseau ne mouille pas ici.','This vessel is not at this anchorage.'],
 crewBusy:['L’équipe est déjà en service.','The crew is already on duty.'],
 watchRest:['Quart indisponible. Relevez l’équipe ou soignez-la.','Watch unfit. Rotate the crew or provide care.'],
 building:['Chantier sous contrôle. Utilisez l’atelier.','Under construction. Use the workshop.'],
 signed:['Retirez l’ordre à la passerelle avant de le modifier.','Withdraw the order on the bridge before editing it.'],
 manifest:['Chargement indisponible pour cette route.','No such load is available on this route.'],
 yardWeld:['Le chantier a déjà reçu ce quart de soudure.','The yard has already received this shift.'],
 fleetTurn:['Rejoignez le sas avant de lancer un nouvel ordre.','Return to the airlock before issuing a new order.'],
 routeHeld:['Passage inaccessible. Rejoignez la coursive centrale.','Path blocked. Return to the centre aisle.'],
 deckStand:['Redressez-vous pour prendre l’ascenseur.','Stand up to use the lift.'],
 deckIntact:['Aucune panne à ce poste.','This station has no fault.'],
 deckHealthy:['L’équipage est en bonne santé.','The crew is healthy.'],
 deckParts:['Aucun kit technique en réserve.','No spare repair kit.'],
 deckEmpty:['Emplacement libre.','Empty slot.'],
 deckLive:['Préparation déjà effectuée.','Already prepared.']
};
const controls={
 helm:['Signer l’ordre','Sign orders'],return:['Préparer le retour','Plan return'],destination:['Destination suivante','Next destination'],
 freight:['Régler le fret','Set freight'],relief:['Relever le quart','Rotate watch'],watch:['Relever le quart','Rotate watch'],
 passenger:['Relever le quart','Rotate watch'],triage:['Soigner l’équipe','Treat crew'],decon:['Soigner l’équipe','Treat crew'],
 guard:['Préparer la garde','Prepare guard'],exercise:['Exercice de garde','Run drill'],scan:['Étalonner le capteur','Calibrate sensor'],
 trim:['Régler la poussée','Tune thrust'],cool:['Purger la boucle','Purge loop'],reload:['Armer la batterie','Prepare battery'],
 service:['Réapprovisionner · 18 RQ','Restock · 18 RQ'],hull:['Réserver le bassin','Book dry dock'],diagnose:['État du bord','Ship status'],
 returned:['Retirer l’ordre','Withdraw order'],weld:['Souder le bâti','Weld frame'],exit:['Sas','Airlock'],
 menu:['Choisir un poste','Choose station'],moving:['Transfert','Transfer'],wait:['En cours','Working'],
 stopped:['Relâcher','Cancel'],eject:['Retour à la navette','Return to shuttle'],walking:['Interrompre','Stop walking'],
 freightRole:['Cargo','Freighter'],escortRole:['Escorteur','Escort'],surveyRole:['Hydrographe','Survey vessel'],reliefRole:['Ravitailleur','Supply ship'],
 yard:['Chantier','Yard'],dock:['En bassin','Refitting'],idle:['Au mouillage','At anchor'],transit:['En transit','Sailing']
};
export const fleetText=(k,fr=true)=>controls[k]?.[+!fr]??k;
export function fleetControl(c,v,fr=true){
 if(!c)return fleetText('menu',fr);
 const k=v?.status==='yard'&&['gear','service','hull'].includes(c.op)?'weld':
  c.op==='helm'&&v?.signed?'returned':c.op;
 if(k==='freight'&&!['freight','relief'].includes(v?.role))return fleetText('watch',fr);
 if(controls[k])return fleetText(k,fr);
 return controlLabel(c,fr?'fr':'en');
}
export function fleetCue(t,fr=true){
 const u=t.visitor,o=u.fleet,unit=o.unit;
 if(o.message?.[+!fr])return o.message[+!fr];
 if(o.phase)return fleetText('moving',fr)+' · '+unit.name;
 const room=roomLabel(o.room,fr?'fr':'en'),target=o.destination;
 return unit.name+'  /  '+o.letter+' · '+room+(target?'  → '+target[+!fr]:'');
}
