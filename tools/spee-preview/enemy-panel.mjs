// Enemy comms are intercepted fragments. No markers or untranslated state names.
const operations={
 escapeHold:['Maintenir pour dégager le cou','Hold to break the grip'],
 takePrisoner:['Désarmer et retenir','Disarm and detain'],
 standDown:['Sommer de se rendre','Demand surrender'],
 parley:['Proposer un cessez-le-feu','Offer a ceasefire']
};
const speakers={
 joe:['Joe de service','Working Joe'],wy:['Section WY','WY squad'],upp:['Patrouille UPP','UPP patrol'],
 security:['Garde armé','Armed guard']
};
const lines={
 compliance:['Votre accès est suspendu. Suivez-moi.','Your access is suspended. Follow me.'],
 stop:['Reculez. Cette zone est à l’arrêt.','Step back. This area is in lockdown.'],
 hold:['Veuillez rester immobile.','Please remain still.'],
 hostile:['Ça se rapproche. Changez de cible !','It’s closing in. Switch targets!'],
 standDown:['USCM, rangez votre arme et on discute.','USCM, holster your weapon and we can talk.'],
 contact:['Contact dans le secteur. Je couvre.','Contact in sector. Covering.'],
 fallBack:['On décroche !','Fall back!'],
 cover:['Tenez le passage. Je change de position.','Hold the passage. Moving.'],
 smoke:['Fumigène !','Smoke out!'],
 flash:['Aveuglante ! Détournez les yeux.','Flash out! Look away.']
};
const cues={
 charge:['Charge ! Sortez de l’axe.','Charge! Move sideways.'],
 sweep:['Balayage ! Reculez.','Sweep! Back away.'],
 call:['Appel de la garde.','Calling the guard.'],
 release:['Les attaches cèdent ! Écartez-vous.','The anchors are snapping! Stand clear.'],
 leap:['Il bondit !','Incoming leap!'],latch:['Saut vers le casque !','Incoming head strike!'],
 crest:['Protection frontale brisée.','Frontal armour broken.'],
 spit:['Projection ! Écartez-vous.','Incoming spray! Step aside.'],
 bomb:['Projectile en cloche !','Incoming lob!'],mist:['Évitez la brume.','Avoid the mist.'],
 detonate:['Rupture imminente !','Burst imminent!'],stomp:['Onde de choc !','Shock wave!'],
 alarm:['Alerte de groupe !','Group alarm!'],shed:['Mue terminée.','Moult complete.'],
 repair:['Liaison de réparation.','Repair link.'],control:['Bras de contention !','Restraint arms!'],
 link:['Relais de tir actif.','Fire relay active.'],arc:['Arc électrique !','Electrical arc!'],
 beam:['Faisceau de visée !','Targeting beam!'],torch:['Jet thermique !','Thermal jet!'],
 rally:['La section se regroupe.','Squad rallying.'],burst:['Rafale en préparation.','Burst incoming.']
};
const tr=(a,lang)=>a?.[lang==='en'?1:0];
export const contactPrompt=(kind,lang)=>tr(operations[kind],lang);
export function enemyCall(e,lang){
 if(e.type==='casteCue'&&Object.hasOwn(cues,e.line))return {speaker:null,text:tr(cues[e.line],lang)};
 if(e.type==='surrender')return {speaker:null,text:tr(e.reason==='truce'?
  ['Cessez-le-feu accepté.','Ceasefire accepted.']:['Arme au sol.','Weapon down.'],lang)};
 if(e.type==='breakFree')return {speaker:null,text:tr(['Prise brisée','Grip broken'],lang)};
 if(e.type==='ceilingRush')return {speaker:null,text:tr(['Au plafond !','Overhead!'],lang)};
 if(e.type!=='enemyCall'||!lines[e.line])return null;
 const speaker=(e.radio?(lang==='en'?'Intercept · ':'Écoute · '):'')+tr(speakers[e.unit],lang);
 return {speaker,text:tr(lines[e.line],lang)};
}
export function encounterReport(result,lang){
 if(!result)return [];
 const rows=[];
 const put=(n,fr,en)=>{if(n>0)rows.push([lang==='en'?en:fr,n]);};
 put(result.spared,'Désarmés vivants','Disarmed alive');
 put(result.truce,'Cessez-le-feu UPP','UPP stood down');
 put(result.uppLoss,'Pertes UPP imputées','UPP casualties caused');
 put(result.crossfire,'Pertes entre factions','Interfaction casualties');
 return rows;
}
