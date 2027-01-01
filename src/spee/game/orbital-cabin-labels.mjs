// Short captions for the handset and its diegetic repeaters.
export const CABIN_FAILURES={
 ocUnstable:['Stabiliser la navette ou terminer l’amarrage','Stabilise the shuttle or finish docking'],
 ocStation:['Reprendre le siège pilote · K','Take the pilot seat · K'],
 ocEmpty:['Aucun blindé à bord','No APC aboard'],
 ocNoLink:['Radio coupée ou antenne en panne','Radio off or antenna failed'],
 ocNoParts:['Kits de réparation épuisés','No repair kits left'],
 ocHealthy:['Aucun dégât à réparer','No damage to repair'],
 ocAmmo:['Arme chargée ou réserve épuisée','Mount full or no belts left'],
 ocMed:['Aucun nécessaire de soins','No medical kits'],
 ocNoPatient:['Aucun blessé dans la cabine','No casualties in the cabin'],
 ocCold:['Température normale','Temperature nominal'],
 ocLock:['Arrimage incomplet','Restraints not locked'],
 ocWorkshop:['Rejoindre l’atelier tribord','Go to the starboard workshop'],
 ocMedic:['Rejoindre la galerie ou une banquette','Go to the gallery or a bench'],
 ocConsole:['Rejoindre un pupitre de bord','Go to an onboard console']
};
const labels={
 pilot:['Pilote','Pilot'],copilot:['Copilote','Copilot'],starboard:['Atelier tribord','Starboard workshop'],
 port:['Arrimage bâbord','Port restraints'],gallery:['Galerie','Gallery'],bench:['Banquette','Bench'],
 away:['Céder le siège pilote','Clear the pilot seat'],relieve:['Prise de quart','Relief takes over'],
 standby:['Libérer le passage','Clear the passage'],recall:['Fin de quart','Returning to seat'],walk:['Déplacement','Walking'],
 ocPilot:['Reprendre les commandes','Take controls'],ocWalk:['Galerie','Gallery'],ocRear:['Copilote','Copilot'],
 ocStarboard:['Atelier','Workshop'],ocPort:['Arrimage','Restraints'],ocBench:['Banquette','Bench'],
 ocBay:['Caméra soute','Hold camera'],ocTest:['Diagnostic','Diagnostics'],ocComms:['Transmettre le manifeste','Send manifest'],
 ocAid:['Soigner un Marine','Treat a Marine'],ocRepair:['Réparer la coque','Patch hull'],ocReload:['Charger le canon','Load gun'],
 ocSecure:['Tester les attaches','Test restraints'],ocCool:['Purger la chaleur','Vent heat'],ocGuide:['Suivre le passage','Follow passage'],
 ocCancel:['Interrompre','Stop'],ocGreen:['Six circuits opérationnels','Six circuits online'],
 ocRed:['Anomalie détectée · voir diagnostic','Fault detected · see diagnostics'],
 ocLocked:['Quatre attaches verrouillées','Four restraints locked'],ocLogged:['Manifeste consigné au journal','Manifest logged'],
 ocFixed:['Réparation terminée · 1 kit utilisé','Patch complete · 1 kit used'],ocLoaded:['Canon chargé · 1 bande utilisée','Gun loaded · 1 belt used'],
 ocTreated:['Soins terminés · 1 nécessaire utilisé','Treatment complete · 1 kit used'],
 ocCooled:['Purge effectuée','Heat vented'],ocAbort:['Intervention interrompue','Work cancelled']
};
export const cabinWord=(k,fr=true)=>k?(labels[k]??CABIN_FAILURES[k])?.[fr?0:1]??k:'';
export const cabinAction=(c,fr=true)=>['ocUse',c.transfer?(fr?'En cours':'In transit'):
 c.view&&!c.job?(fr?'Vue normale':'Normal view'):cabinWord(c.focus,fr)];
export function cabinCue(c,fr=true,touch=false){
 const l=(a,b)=>fr?a:b;
 if(c.transfer||c.job){
  const k=c.transfer==='pilot'?'ocPilot':c.transfer??c.job;
  return cabinWord(k,fr)+'  ·  '+Math.floor(100*c.progress)+' %';
 }
 if(c.notice)return cabinWord(c.notice,fr);
 if(c.aim&&!touch)return 'RT  /  '+cabinWord(c.aim,fr)+'   ·   Tab  /  '+l('Pupitres','Consoles');
 if(c.view)return c.cargo?.locked?l('Plateau verrouillé  ·  M577','Deck locked  ·  M577'):l('Soute vide','Empty hold');
 if(c.guide)return l('Guidage actif  ·  Entrée pour arrêter','Guide active  ·  Enter to stop');
 if(c.step)return l('Marche ','Step ')+c.step+' / 5';
 if(c.station==='gallery')return l('C  ·  Copilote     L  ·  Banquette     B  ·  Soute','C  ·  Copilot     L  ·  Bench     B  ·  Hold');
 return l('Cliquer sur un tube   ·   Tab  /  Postes','Tap a tube   ·   Tab  /  Stations');
}
