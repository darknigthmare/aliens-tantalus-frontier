// V192 — Playable catalogue: every campaign chapter, loyalty, faction arc, expedition, homage site and archive
// becomes one mission definition for the shared field simulation. Ids and stages come from the existing kernels.
import {OPHIR_CHAPTERS_01_12,CREW_LOYALTY_ARCS_ALL_7,FACTION_ARCS_5} from '../core/campaign-ophir.mjs';
import {USCM_EXPEDITIONS_21,EXPEDITION_3D_PROFILES_21} from '../core/expeditions.mjs';

export const OBJECTIVE_TYPES=Object.freeze(['use','take','scan','clear','escort','hold','weld','choice','seize']);
export const ENVIRONMENTS=Object.freeze(['colony','station','ship','surface','hive','ruin','forge']);

// Marche d'Ophir. Positions are map coordinates in light-years; names marked in V192 as proposals stay out of the screens' way.
export const WORLDS=Object.freeze({
 'OR-11':{fr:'Kaldor-B, orbite de garde',en:'Kaldor-B, guard orbit',x:0,y:0,color:0x7c93a3,sky:'night'},
 'OR-12':{fr:'Silent Colony',en:'Silent Colony',x:2.1,y:1.2,color:0x6f7f8c,sky:'rain'},
 'OR-14':{fr:'Ceinture de Beryl',en:'Beryl Belt',x:4.4,y:-1.1,color:0x8a7f6a,sky:'space'},
 'OR-17':{fr:'Cendres',en:'Cendres',x:5.3,y:2.6,color:0x9a6a48,sky:'ash'},
 'OR-22':{fr:'Narvik-4, relais Borealis',en:'Narvik-4, Borealis relay',x:7.8,y:.6,color:0x7fa1b8,sky:'snow'},
 'OR-27':{fr:'Station Styx',en:'Styx Station',x:9.4,y:-2.2,color:0x7a8f70,sky:'space'},
 'OR-29':{fr:'Pelagis',en:'Pelagis',x:8.6,y:4.4,color:0x3f7f96,sky:'mist'},
 'OR-31':{fr:'Couloir du blocus',en:'Blockade corridor',x:11.9,y:1.5,color:0x8d6f86,sky:'space'},
 'OR-36':{fr:'Silene',en:'Silene',x:12.6,y:-1.4,color:0x5f5a55,sky:'night'},
 'OR-38':{fr:'Géante Halcyon',en:'Halcyon gas giant',x:14.2,y:3.6,color:0xc49a6a,sky:'gas'},
 'OR-41':{fr:'Solstice',en:'Solstice',x:15.4,y:.3,color:0xa89a63,sky:'dusk'}
});
export const ROUTES=Object.freeze([['OR-11','OR-12'],['OR-12','OR-14'],['OR-12','OR-17'],['OR-14','OR-22'],['OR-17','OR-22'],['OR-17','OR-29'],['OR-22','OR-27'],['OR-22','OR-31'],['OR-29','OR-38'],['OR-27','OR-36'],['OR-31','OR-36'],['OR-31','OR-38'],['OR-31','OR-41'],['OR-36','OR-41'],['OR-38','OR-41'],['OR-22','OR-41'],['OR-11','OR-22']].map(Object.freeze));

// stage id -> [objective type, French, English, extra]
const S={
 briefing_koury:['use','Prendre les ordres du major Koury en passerelle','Take your orders from Major Koury on the bridge'],
 armory_prep:['use','Percevoir son équipement à l\'armurerie','Draw your kit at the armory'],
 ftl_hypersleep_jump:['use','Rejoindre un caisson d\'hypersommeil','Get into a hypersleep capsule'],
 read_s2_log:['use','Lire le dernier journal de l\'administration','Read the last administration log'],
 s5_recon_contact:['clear','Reconnaître le laboratoire et repousser le contact','Recon the lab and drive back the contact',{enemy:'drone',count:2}],
 tactical_choice:['choice','Décider : les survivants ou les données','Decide: the survivors or the data',{options:[['rescue_survivors','Ouvrir l\'abri et sortir les survivants','Open the shelter and bring the survivors out'],['secure_wy_data','Extraire d\'abord les données de la Compagnie','Pull the Company\'s data out first']]}],
 extract_or12:['escort','Ramener tout le monde à la navette','Bring everyone back to the dropship'],
 board_alcor_zerog:['use','Ouvrir le sas de l\'Alcor','Open the Alcor\'s airlock'],
 airlock_power_puzzle:['use','Rétablir le bus électrique du sas intérieur','Restore the inner airlock power bus'],
 recover_alcor_blackbox:['take','Récupérer la boîte noire','Recover the flight recorder'],
 return_vesta6:['use','Transmettre la position de l\'épave','Transmit the wreck\'s position'],
 audit_seegson_sabotage:['scan','Relever les traces du sabotage','Record the traces of sabotage'],
 extract_miners:['escort','Conduire les mineurs à la navette','Lead the miners to the dropship'],
 counter_emp_jamming:['clear','Neutraliser l\'équipe de brouillage','Neutralise the jamming team',{enemy:'merc',count:4}],
 restore_ftl_beacon:['hold','Tenir pendant le redémarrage de la balise','Hold while the beacon restarts',{seconds:45,enemy:'merc',wave:2}],
 seal_bio_wing:['weld','Souder l\'aile biologique','Weld the biology wing shut'],
 purge_or_sample:['choice','Statuer sur les échantillons','Rule on the samples',{options:[['purge','Tout incinérer','Burn everything'],['sample','Conserver un prélèvement sous scellés','Keep one sealed sample']]}],
 board_blockade_frigate:['clear','Prendre la coursive d\'abordage','Take the boarding corridor',{enemy:'merc',count:5}],
 seize_special_order:['take','Saisir l\'ordre spécial','Seize the special order'],
 breach_processor_core:['clear','Percer jusqu\'au cœur du processeur','Break through to the processor core',{enemy:'warrior',count:5}],
 final_solstice_dilemma:['choice','Décider du sort de Silene','Decide Silene\'s fate',{options:[['civilian_evac_then_purge','Évacuer les civils, puis stériliser','Evacuate the civilians, then sterilise'],['orbital_purge','Stériliser depuis l\'orbite maintenant','Sterilise from orbit now']]}],
 survey_solstice_pad:['scan','Sonder le terrain du futur pad','Survey the ground for the future pad'],
 establish_p1_life_support:['use','Mettre en route le premier support vital','Start the first life support unit'],
 secure_settler_drop:['escort','Accueillir les premiers colons','Bring in the first settlers'],
 audit_worker_charter:['scan','Relever les conditions de travail','Record the working conditions'],
 arbitrate_wy_quotas:['choice','Arbitrer les quotas de la Compagnie','Rule on the Company\'s quotas',{options:[['colonist_rights','Donner raison aux ouvriers','Side with the workers'],['wy_quotas','Appliquer les quotas','Enforce the quotas']]}],
 escort_o2_convoy:['escort','Escorter les convoyeurs d\'oxygène','Escort the oxygen carriers'],
 reignite_ophir_relay:['hold','Tenir le relais pendant sa relance','Hold the relay while it restarts',{seconds:50,enemy:'merc',wave:3}],
 coordinate_fleet_defense:['hold','Tenir le poste de coordination','Hold the coordination post',{seconds:60,enemy:'warrior',wave:3}],
 resolve_ophir_charter:['choice','Trancher la charte d\'Ophir','Settle the Ophir charter',{options:[['independent_charter','Charte indépendante','Independent charter'],['uscm_protectorate','Protectorat USCM','USCM protectorate'],['wy_concession','Concession Weyland-Yutani','Weyland-Yutani concession']]}],
 recover_dogtags:['take','Retrouver les plaques de la section perdue','Find the lost section\'s dog tags'],
 debrief_lindholm:['use','Lancer l\'enregistreur avec Lindholm','Play the recorder with Lindholm'],
 track_vent_nest:['scan','Suivre la piste jusqu\'aux conduits','Follow the trail to the vents'],
 calibrate_m314:['hold','Étalonner le détecteur sous pression','Calibrate the tracker under pressure',{seconds:35,enemy:'drone',wave:1}],
 audit_directive_stack:['use','Lire la pile de directives d\'ALDEN-3','Read ALDEN-3\'s directive stack'],
 resolve_alden_protocol:['choice','Répondre à la question d\'ALDEN-3','Answer ALDEN-3\'s question',{options:[['protect_crew','L\'équipage d\'abord','The crew comes first'],['obey_wy','La ligne 4 s\'applique','Line 4 applies']]}],
 secure_medpod_serum:['take','Récupérer les lots médicaux authentiques','Recover the genuine medical batches'],
 sign_ethics_report:['use','Transmettre le rapport de Marceau','Send Marceau\'s report'],
 review_ua_order:['use','Vérifier l\'ordre reçu','Check the order you were given'],
 escort_civilian_shuttle:['escort','Conduire les civils à la navette','Lead the civilians to the shuttle'],
 eva_relay_patch:['use','Rétablir la liaison du relais','Restore the relay link'],
 stabilize_hull_bus:['weld','Souder la coque ouverte','Weld the open hull'],
 audit_colony_debt:['scan','Photographier les registres de dette','Photograph the debt ledgers'],
 file_icc_charter:['use','Déposer la charte devant l\'ICC','File the charter with the ICC'],
 inspect_supply_manifest:['scan','Vérifier le manifeste','Check the manifest'],
 clear_pirate_beacon:['clear','Déloger les pilleurs de la balise','Drive the looters off the beacon',{enemy:'pirate',count:4}],
 ratify_garrison_pact:['stance','Conclure avec l\'état-major','Close the deal with command'],
 decrypt_wy_clause:['use','Lire la clause cachée','Read the hidden clause'],
 inspect_specimen_vault:['scan','Inspecter la chambre des spécimens','Inspect the specimen vault'],
 negotiate_concession:['stance','Négocier la concession','Negotiate the concession'],
 audit_apollo_node:['use','Interroger le nœud de gestion','Query the management node'],
 deliver_seegson_parts:['take','Prendre les pièces livrées','Collect the delivered parts'],
 certify_joe_safety:['stance','Statuer sur les Working Joe','Rule on the Working Joes'],
 establish_hotline:['use','Ouvrir la ligne directe','Open the hotline'],
 escort_border_envoys:['escort','Escorter les envoyés','Escort the envoys'],
 sign_detente_accord:['stance','Signer l\'accord de détente','Sign the detente accord'],
 protect_water_convoy:['hold','Protéger le convoi d\'eau','Protect the water convoy',{seconds:40,enemy:'pirate',wave:2}],
 resolve_marshal_warrant:['clear','Exécuter le mandat du marshal','Serve the marshal\'s warrant',{enemy:'pirate',count:4}],
 ratify_family_rights:['stance','Faire voter les droits des familles','Get the families\' rights voted'],
 inspect_hub:['scan','Inspecter le module d\'instruction','Inspect the training module'],
 calibrate_circuits:['use','Étalonner les circuits','Calibrate the circuits'],
 qualify_ud4l:['use','Valider la check-list de la navette','Complete the dropship checklist'],
 triangulate_beacon:['scan','Trianguler le signal','Triangulate the signal'],
 scan_pups:['scan','Cartographier la galerie','Map the gallery'],
 decrypt_orrery:['use','Déchiffrer le planétaire','Decipher the orrery'],
 m577_descent:['use','Mettre le M577 en route','Get the M577 moving'],
 three_mineral_surveys:['scan','Relever le gisement','Survey the deposit',{repeat:3}],
 storm_shelter_return:['use','Fermer l\'abri avant la tempête','Seal the shelter before the storm'],
 approach_native_fauna:['scan','Approcher la faune sans la troubler','Approach the wildlife without disturbing it'],
 rescue_trapped_team:['escort','Dégager l\'équipe coincée','Free the trapped team'],
 nonlethal_observe:['scan','Filmer le troupeau à distance','Film the herd from a distance'],
 collect_samples:['take','Prélever les échantillons','Collect the samples'],
 airlock_containment:['weld','Étancher le sas','Seal the airlock'],
 lab_analysis:['use','Lancer l\'analyse','Run the analysis'],
 track_transponder:['scan','Localiser le transpondeur','Locate the transponder'],
 board_derelict:['use','Ouvrir l\'épave','Open the derelict'],
 recover_manifest:['take','Récupérer le manifeste','Recover the manifest'],
 rotate_three_shifts:['use','Tenir trois quarts de service','Stand three watches',{repeat:3}],
 manage_stress:['use','Faire tourner le mess','Keep the mess running'],
 deck_debrief:['use','Rendre compte au pont','Report to the deck'],
 board_silent_conestoga:['use','Entrer dans la frégate muette','Enter the silent frigate'],
 restore_bus_power:['use','Rétablir le bus principal','Restore the main bus'],
 evacuate_cryobay:['escort','Évacuer la baie cryogénique','Evacuate the cryo bay'],
 claim_grid_parcel:['scan','Borner la parcelle','Mark out the plot'],
 build_p1_outpost:['use','Assembler le premier module','Assemble the first module'],
 welcome_settlers:['escort','Accueillir les colons','Welcome the settlers'],
 inspect_seegson_bay:['scan','Inspecter la baie Seegson','Inspect the Seegson bay'],
 audit_ai_core:['use','Auditer le cœur de gestion','Audit the management core'],
 decide_synth_fate:['choice','Décider du sort des synthétiques','Decide what happens to the synthetics',{options:[['restore','Les remettre en service','Put them back in service'],['retire','Les mettre hors tension','Power them down']]}],
 three_ftl_jumps:['use','Valider les trois sauts','Confirm the three jumps',{repeat:3}],
 orbital_scan:['scan','Balayer la surface','Scan the surface'],
 surface_atlas_report:['use','Transmettre l\'atlas','Transmit the atlas'],
 escort_envoys:['escort','Escorter les négociateurs','Escort the negotiators'],
 disarm_sabotage:['use','Désamorcer la charge','Disarm the charge'],
 sign_border_treaty:['use','Faire signer le traité','Get the treaty signed'],
 unarmed_stealth_entry:['scan','Entrer sans se faire entendre','Enter without being heard'],
 weld_bulkheads:['weld','Souder la cloison','Weld the bulkhead'],
 evade_stalker_airlock:['use','Atteindre le sas de secours','Reach the emergency airlock'],
 lockdown_compartments:['weld','Isoler le compartiment','Isolate the compartment'],
 triage_civilians:['escort','Trier et sortir les civils','Triage the civilians and get them out'],
 decontaminate_wing:['clear','Assainir l\'aile','Clear the wing',{enemy:'facehugger',count:4}],
 abyssal_suit_dive:['use','Équilibrer la combinaison','Balance the suit'],
 survey_flooded_ruin:['scan','Relever la ruine noyée','Survey the flooded ruin'],
 pressure_ascent:['use','Suivre les paliers de remontée','Follow the ascent stages'],
 patch_eva_suit:['use','Réparer la combinaison','Patch the suit'],
 cross_ice_squall:['scan','Traverser le grain de glace','Cross the ice squall'],
 activate_distress_beacon:['use','Allumer la balise de détresse','Light the distress beacon'],
 enter_sealed_vault:['use','Ouvrir la chambre scellée','Open the sealed vault'],
 recover_four_tapes:['take','Réunir les quatre bandes','Gather the four tapes',{repeat:4}],
 decrypt_historical_key:['use','Déchiffrer la clé','Decipher the key'],
 stabilize_sky_anchors:['use','Stabiliser les ancres','Stabilise the anchors',{repeat:2}],
 recover_flight_recorder:['take','Récupérer l\'enregistreur','Recover the recorder'],
 evacuate_platform:['escort','Évacuer la plateforme','Evacuate the platform'],
 excavate_cavern:['use','Dégager la cavité','Clear the cavern'],
 map_strata:['scan','Cartographier les strates','Map the strata'],
 archive_relic:['take','Mettre la relique à l\'abri','Secure the relic'],
 deliver_refined_alloys:['take','Prendre la charge d\'alliage','Take the alloy load'],
 assemble_drydock_truss:['weld','Souder la charpente','Weld the truss'],
 eva_inspection:['scan','Inspecter le joint de coque','Inspect the hull seam'],
 eva_tether_link:['use','Fixer la longe','Fix the tether'],
 stabilize_life_support:['use','Stabiliser l\'air de la capsule','Stabilise the capsule\'s air'],
 dock_salvaged_crew:['escort','Ramener les naufragés','Bring the castaways home'],
 // Homage sites: the player visits an empty or closed place after its film or game, or a sealed era record.
 hh_sentry_setup:['use','Déployer une UA-571-C devant la ligne de défense','Deploy a UA-571-C at the defence line',{requireSentries:true}],
 hh_sentry_hold:['hold','Tenir les tunnels de service','Hold the service tunnels',{seconds:40,enemy:'warrior',wave:2}],
 hh_sentry_relay:['scan','Relever le relais et regagner la navette','Record the relay and return to the dropship'],
 de_signal:['scan','Trianguler le signal au pied de l’épave','Triangulate the signal beside the wreck'],
 de_entrance:['scan','Relever le passage dans la coque','Record the passage through the hull'],
 de_pilot:['scan','Examiner le pilote fossilisé sans le toucher','Examine the fossilised pilot without touching it'],
 de_eggs:['scan','Cartographier la soute aux œufs à distance','Map the egg hold from a distance'],
 de_return:['use','Rappeler la navette depuis la balise extérieure','Recall the dropship from the exterior beacon'],
 hh_ops:['use','Rallumer la console du centre d\'opérations','Bring the operations console back up'],
 hh_barricade:['weld','Souder la porte sud','Weld the south door'],
 hh_medlab:['scan','Relever les cuves du laboratoire médical','Record the medlab stasis tubes'],
 hh_processor:['hold','Tenir la liaison du processeur','Hold the processor link',{seconds:40,enemy:'warrior',wave:2}],
 sv_lobby:['scan','Traverser l\'accueil de San Cristobal','Cross the San Cristobal lobby'],
 sv_rewire:['use','Dériver le courant vers les portes','Reroute the power to the doors'],
 sv_medical:['take','Récupérer la trousse de traumatologie','Recover the trauma kit'],
 sv_exit:['use','Rappeler la rame de transit','Call the transit car'],
 fi_walkway:['scan','Longer la passerelle de la fonderie','Follow the foundry walkway'],
 fi_bulkhead:['use','Fermer la porte du moule','Close the mould door'],
 fi_lead:['use','Verser le plomb','Pour the lead'],
 fi_sprinkler:['use','Ouvrir les gicleurs','Open the sprinklers'],
 lv_entrance:['scan','Relever l\'entrée de la pyramide','Record the pyramid entrance'],
 lv_ampoule:['scan','Observer la salle des ampoules sans rien toucher','Observe the ampoule room, touch nothing'],
 lv_orrery:['use','Consulter le planétaire des Ingénieurs','Consult the Engineers\' orrery'],
 p4_clearing:['scan','Examiner la clairière','Examine the clearing'],
 p4_relay:['use','Rétablir la liaison sous la tempête','Restore the link under the storm'],
 p4_plaza:['scan','Regarder la place depuis le belvédère','Look over the plaza from the overlook'],
 rn_fuel:['take','Prélever le carburant cryogénique','Siphon the cryo fuel'],
 rn_gravity:['use','Couper la gravité du module Romulus','Cut gravity in the Romulus module'],
 rn_dock:['use','Libérer les attaches d\'amarrage','Release the docking clamps'],
 au_lab:['scan','Parcourir le laboratoire 8','Walk through laboratory 8'],
 au_flood:['use','Vider la cuisine inondée','Drain the flooded kitchen'],
 au_dock:['use','Ouvrir le quai de la Betty','Open the Betty\'s dock'],
 le_crash:['scan','Relever le site du crash de l\'Otago','Survey the Otago crash site'],
 le_hive:['clear','Dégager les abords de la navette','Clear the dropship approach',{enemy:'drone',count:4}],
 le_cerberus:['use','Lever le protocole Cerberus','Lift the Cerberus protocol'],
 no_mother:['use','Interroger MU/TH/UR sur l\'ordre 937','Query MU/TH/UR about order 937'],
 no_coolant:['take','Prendre les bouteilles de liquide de refroidissement','Take the coolant bottles'],
 no_scuttle:['use','Enclencher l\'autodestruction','Arm the self-destruct'],
 no_narcissus:['use','Embarquer dans le Narcissus','Board the Narcissus'],
 su_loader:['use','Monter dans le Power Loader','Get into the Power Loader'],
 su_queen:['clear','Repousser la reine vers le sas','Drive the queen back to the airlock',{enemy:'queen',count:1}],
 su_airlock:['use','Ouvrir le sas du hangar','Open the hangar airlock'],
 ot_shelter:['weld','Souder l\'abri pour souffler','Weld the shelter and rest'],
 ot_deadhills:['escort','Sortir les survivants de Dead Hills','Get the Dead Hills survivors out'],
 ot_cerberus:['use','Couper le satellite Cerberus','Shut down the Cerberus satellite'],
 // Generated work
 crisis_clear:['clear','Reprendre les galeries','Take back the galleries',{enemy:'drone',count:4}],
 crisis_hold:['hold','Tenir le générateur','Hold the generator',{seconds:40,enemy:'drone',wave:2}],
 crisis_repair:['use','Rétablir le courant','Restore the power',{repeat:2}],
 incident_reach:['use','Intervenir sur place','Deal with it on site'],
 drill_console:['use','Activer la console : maintenir la touche d\'action','Activate the console: hold the action key'],
 drill_target:['clear','Neutraliser les deux tireurs de l\'exercice','Neutralise the two exercise shooters',{enemy:'pirate',count:2}],
 drill_weld:['weld','Souder le panneau d\'exercice','Weld the practice panel'],
 drill_eva:['use','Rejoindre la première balise','Reach the first beacon'],
 drill_eva2:['take','Récupérer la charge à la dérive','Recover the drifting load'],
 avp_hunt:['clear','Survivre à la chasse','Survive the hunt',{enemy:'yautja',count:1}]
};
const STANCE=[['cooperate','Coopérer','Cooperate'],['audit','Exiger un contrôle','Demand oversight']];

export function objectivesFor(stageIds){
 const out=[];
 for(const id of stageIds){
  const row=S[id];if(!row)throw Error('Stage without a playable objective: '+id);
  const [t,fr,en,extra={}]=row,type=t==='stance'?'choice':t;
  const {repeat=1,options,...rest}=extra;
  for(let i=0;i<repeat;i++)out.push({id:repeat>1?id+'#'+(i+1):id,stage:id,last:i===repeat-1,type,
   fr:repeat>1?`${fr} (${i+1}/${repeat})`:fr,en:repeat>1?`${en} (${i+1}/${repeat})`:en,
   ...(type==='choice'?{options:options??STANCE}:{}),...rest});
 }
 return out;
}

const none={};
// mission id -> [fr title, en title, fr brief, en brief, environment, threat, options]
const M={
 'ch01-vesta6-briefing':['Première affectation','First posting','Vous sortez d\'hypersommeil à bord du VESTA-6. Une colonie de la Marche d\'Ophir ne répond plus. Le major Koury vous attend en passerelle.','You come out of hypersleep aboard VESTA-6. A colony in the Ophir March has gone quiet. Major Koury is waiting on the bridge.','station',none,{hub:true}],
 'ch02-silent-colony':['Silent Colony','Silent Colony','Six secteurs, quarante-trois personnes, aucun signal depuis neuf jours. Entrez, trouvez ce qui s\'est passé, sortez ceux qui peuvent l\'être.','Six sectors, forty-three people, no signal for nine days. Get in, find out what happened, bring out whoever you can.','colony',{drone:3},{civilians:3}],
 'ch03-uscss-alcor':['L\'épave de l\'Alcor','The wreck of the Alcor','Le cargo minier Alcor dérive sans gravité. Sa boîte noire dira ce qu\'il a transporté depuis Silent Colony.','The mining freighter Alcor is drifting without gravity. Its recorder will tell what it carried away from Silent Colony.','ship',{drone:2},{zeroG:true,decks:3}],
 'ch04-cendres-mining':['Cendres','Cendres','La mine de Cendres accuse Seegson de sabotage. Les mineurs du poste 3 sont coupés du pad.','The Cendres mine blames Seegson for sabotage. The miners at post 3 are cut off from the pad.','colony',{joe:3,drone:1},{civilians:4}],
 'ch05-borealis-relay':['Le relais Borealis','The Borealis relay','Un brouilleur coupe la moitié de la Marche. Des hommes sans insigne tiennent la station.','A jammer is cutting off half of the March. Men without insignia hold the station.','station',{merc:4},none],
 'ch06-styx-quarantine':['Quarantaine sur Styx','Quarantine on Styx','Styx a fermé son aile biologique de l\'intérieur. Personne n\'est censé savoir ce qu\'elle conservait.','Styx sealed its biology wing from the inside. Nobody is supposed to know what it was keeping.','station',{drone:2,facehugger:3},none],
 'ch07-wy-upp-blockade':['Le blocus','The blockade','Une frégate corporative ferme le couloir. L\'ordre qui l\'a envoyée est à son bord.','A corporate frigate is closing the corridor. The order that sent it is on board.','ship',{merc:6},none],
 'ch08-solstice-hive':['La ruche de Silene','The Silene hive','Tous les convois disparus menaient ici. Le processeur de Silene n\'est plus une machine.','Every missing convoy led here. The Silene processor is no longer a machine.','hive',{drone:4,warrior:4,facehugger:3},{boss:'queen'}],
 'ch09-solstice-outpost':['Solstice, premier jour','Solstice, day one','Un plateau nu, de l\'eau sous la roche, et des familles en transit. Donnez-leur un endroit où se poser.','A bare plateau, water under the rock, and families in transit. Give them somewhere to land.','surface',none,{civilians:4,vehicle:true}],
 'ch10-living-colony':['Les griefs','The grievances','La colonie produit. Ceux qui la font tourner veulent être entendus avant la prochaine relève.','The colony is producing. The people who keep it running want to be heard before the next shift.','colony',none,{social:true}],
 'ch11-fragile-network':['Un réseau fragile','A fragile network','Sans oxygène ni relais, Solstice tient trois jours. Quelqu\'un le sait.','Without oxygen or a relay, Solstice lasts three days. Somebody knows it.','surface',{merc:4},{civilians:3,vehicle:true}],
 'ch12-long-frontier':['La longue frontière','The long frontier','Ce qui dormait sous Silene a suivi les convois. Tenez Solstice, puis décidez de ce qu\'elle deviendra.','What slept under Silene followed the convoys. Hold Solstice, then decide what it will become.','colony',{drone:3,warrior:4},{boss:'praetorian'}],
 'loyalty-lindholm':['Ceux qu\'on laisse derrière','Those left behind','La section de Lindholm a été abandonnée sur Cendres. Son enregistreur émet encore.','Lindholm\'s section was abandoned on Cendres. Its recorder is still transmitting.','surface',{drone:2},{squad:'lindholm'}],
 'loyalty-zielinski':['Fenêtre zéro','Window zero','Zielinski a entendu quelque chose dans les conduits de Borealis, la nuit où son équipage a disparu.','Zielinski heard something in the Borealis vents the night their crew went missing.','station',{drone:2},{squad:'zielinski'}],
 'loyalty-alden3':['Qui a écrit la ligne 4 ?','Who wrote line 4?','ALDEN-3 a trouvé dans ses directives une ligne qu\'aucun de ses techniciens n\'a écrite.','ALDEN-3 found a line in its directives that none of its technicians wrote.','station',{joe:2},{squad:'alden3'}],
 'loyalty-marceau':['Protocole blanc','White protocol','Des lots médicaux falsifiés ont tué deux patients. Marceau veut les originaux.','Falsified medical batches killed two patients. Marceau wants the originals.','station',{merc:2},{squad:'marceau'}],
 'loyalty-deshmukh':['Chaîne rompue','Broken chain','Un ordre officiel contredit un traité de secours. Deshmukh vous demande de choisir en connaissance de cause.','An official order contradicts a rescue treaty. Deshmukh asks you to choose knowingly.','station',{pirate:3},{squad:'deshmukh',civilians:3}],
 'loyalty-mensah':['Sous la coque','Under the hull','Un vieux relais, une coque ouverte, et une équipe que la Compagnie veut démanteler.','An old relay, an open hull, and a crew the Company wants gone.','ship',none,{zeroG:true,squad:'mensah'}],
 'loyalty-morales':['Charte d\'Ophir','The Ophir charter','La dette de Silent Colony repose sur trois signatures. Morales pense qu\'elles sont fausses.','Silent Colony\'s debt rests on three signatures. Morales believes they are forged.','colony',none,{social:true}],
 'faction-uscm-ua':['Logistique frontalière','Frontier logistics','Une balise de ravitaillement a été prise par des pilleurs.','Looters have taken a supply beacon.','station',{pirate:2},none],
 'faction-weyland-yutani':['Clauses et concessions','Clauses and concessions','La Compagnie propose de payer. Lisez avant de signer.','The Company offers to pay. Read before you sign.','colony',{joe:2},none],
 'faction-seegson':['Colonies économiques','Budget colonies','Seegson livre des pièces et des Working Joe. Les deux sont défectueux.','Seegson delivers parts and Working Joes. Both are faulty.','station',{joe:4},none],
 'faction-upp-3we':['Détente','Detente','Une ligne directe et trois envoyés. Peu de monde souhaite qu\'ils arrivent.','A hotline and three envoys. Few people want them to arrive.','ship',{pirate:4},{civilians:3}],
 'faction-colonists-cmb':['Le mandat du marshal','The marshal\'s warrant','Le Colonial Marshal Bureau manque de bras. Le convoi d\'eau part ce soir.','The Colonial Marshal Bureau is short-handed. The water convoy leaves tonight.','surface',{pirate:3},{vehicle:true}],
 E01:[,'First assignment','Instruction, circuits, navette : le brevet d\'escouade.','Training, circuits, dropship: the squad certificate.','station',none],
 E02:[,'Signal of the Ancients','Un signal régulier sous le basalte de Silene. Rien n\'y vit plus.','A steady signal under Silene\'s basalt. Nothing lives there any more.','ruin',none],
 E03:[,'USCM cartographers','Trois relevés en M577 avant que la tempête d\'acide ne ferme le plateau.','Three surveys by M577 before the acid storm closes the plateau.','surface',none,{vehicle:true}],
 E04:[,'Giants of Pelagis','Une équipe est coincée derrière un troupeau. On ne tire pas.','A team is trapped behind a herd. Nobody shoots.','surface',none,{civilians:3,fauna:5}],
 E05:[,'Exobiology','Prélever, étancher, analyser.','Sample, seal, analyse.','station',{facehugger:2}],
 E06:[,'Missing freighter','Un transpondeur bat encore dans la ceinture.','A transponder is still beating in the belt.','ship',{pirate:3},{zeroG:true,decks:3}],
 E07:[,'VESTA-6 duty cycle','Trois quarts, un mess à tenir, un compte rendu.','Three watches, a mess to run, a report.','station',none,{social:true}],
 E08:[,'Lost cruiser','Une frégate de classe Conestoga dérive tous feux éteints.','A Conestoga-class frigate is drifting with its lights out.','ship',{drone:4},{civilians:4}],
 E09:[,'New colony','Borner, assembler, accueillir.','Mark out, assemble, welcome.','surface',none,{civilians:4,vehicle:true}],
 E10:[,'Forgotten synthetics','Une baie Seegson oubliée continue de travailler.','A forgotten Seegson bay is still working.','station',{joe:5}],
 E11:[,'Unknown worlds','Trois sauts, une géante, un atlas à compléter.','Three jumps, a gas giant, an atlas to complete.','ship',none],
 E12:[,'Interstellar accord','Trois signataires, une charge cachée.','Three signatories, one hidden charge.','station',{merc:3},{civilians:3}],
 E13:[,'Silent sector','Sans arme. Une seule chose chasse ici.','Unarmed. One thing hunts here.','station',{stalker:1},{unarmed:true}],
 E14:[,'Quarantine','Isoler, trier, assainir.','Isolate, triage, clear.','station',{facehugger:3},{civilians:4}],
 E15:[,'The deep','Une ruine sous deux cents mètres d\'eau.','A ruin under two hundred metres of water.','ruin',none,{underwater:true}],
 E16:[,'Failing kit','La combinaison fuit et la glace arrive.','The suit is leaking and the ice is coming.','surface',none],
 E17:[,'Lost archives','Quatre bandes dans une chambre scellée depuis soixante ans.','Four tapes in a vault sealed sixty years ago.','ship',{joe:3}],
 E18:[,'Gas giants','Une plateforme perd ses ancres au-dessus du vide.','A platform is losing its anchors above the void.','station',none,{civilians:4}],
 E19:[,'Fossils','Des strates que personne n\'a encore lues.','Strata nobody has read yet.','ruin',none],
 E20:[,'Orbital yard','Une charpente à souder en apesanteur.','A truss to weld in zero gravity.','ship',none,{zeroG:true}],
 E21:[,'Castaways of the void','Une capsule tourne sur elle-même. Il reste de l\'air pour une heure.','A capsule is tumbling. There is one hour of air left.','ship',none,{zeroG:true,civilians:3}]
};
const HOMAGE=[
 ['homage-hadley','lv-426','Hadley\'s Hope','Hadley\'s Hope','LV-426, Zeta² Reticuli. La colonie est vide et la pluie n\'a pas cessé.','LV-426, Zeta² Reticuli. The colony is empty and the rain has not stopped.','colony',['hh_ops','hh_barricade','hh_medlab','hh_processor'],{drone:2,warrior:2},{sky:'rain',year:2179,place:'LV-426'}],
 ['homage-hadley-sentries','lv-426','Hadley’s Hope, tunnels de service','Hadley’s Hope, service tunnels','Archive d’exercice, 2179. Déployer les sentinelles, tenir le couloir puis rejoindre le relais.','Training record, 2179. Deploy the sentries, hold the passage, then reach the relay.','colony',['hh_sentry_setup','hh_sentry_hold','hh_sentry_relay'],{drone:2,warrior:2},{sky:'rain',year:2179,place:'LV-426',sentryKit:2}],
 ['homage-derelict','lv-426','LV-426, le Derelict','LV-426, the Derelict','Relevé isolé de l’épave : coque, pilote fossilisé et soute biologique. Aucun prélèvement.','An isolated wreck survey: hull, fossilised pilot and biological hold. No samples.','ruin',['de_signal','de_entrance','de_pilot','de_eggs','de_return'],{facehugger:2},{sky:'acheron',year:2179,place:'LV-426'}],
 ['homage-hadley-rpg','lv-426','Hadley’s Hope · RPG','Hadley’s Hope · RPG','Parcours du plan RPG : blocs A–E, deux niveaux et sous-sol. Opérations, laboratoire et relais énergétique.','RPG plan survey: blocks A–E, two levels and basement. Operations, laboratory and power relay.','colony',['hh_ops','hh_barricade','hh_medlab','hh_sentry_relay'],{drone:2,warrior:2},{sky:'rain',year:2179,place:'LV-426',referenceVariant:'rpg'}],
 ['homage-hadley-sentries-rpg','lv-426','Hadley’s Hope, défense · RPG','Hadley’s Hope, defence · RPG','Déployer les UA-571-C dans les passages de la variante RPG, tenir puis rejoindre le relais du sous-sol.','Deploy UA-571-C sentries in the RPG variant passages, hold, then reach the basement relay.','colony',['hh_sentry_setup','hh_sentry_hold','hh_sentry_relay'],{drone:2,warrior:2},{sky:'rain',year:2179,place:'LV-426',sentryKit:2,referenceVariant:'rpg'}],
 ['homage-derelict-rpg','lv-426','LV-426, le Derelict · RPG','LV-426, the Derelict · RPG','Variante RPG inspirée des films : chambre du pilote, descente vers la soute d’œufs et retour. Les espaces de liaison sont extrapolés.','Film-inspired RPG variant: pilot chamber, descent into the egg hold and return. Connecting spaces are extrapolated.','ruin',['de_signal','de_entrance','de_pilot','de_eggs','de_return'],{facehugger:2},{sky:'acheron',year:2179,place:'LV-426',referenceVariant:'rpg'}],
 ['homage-sevastopol','sevastopol-station','Sevastopol, San Cristobal','Sevastopol, San Cristobal','L\'aile médicale de la station Seegson. Quelque chose vit dans les conduits, et cela ne se tue pas.','The Seegson station\'s medical wing. Something lives in the vents, and it cannot be killed.','station',['sv_lobby','sv_rewire','sv_medical','sv_exit'],{stalker:1,joe:3},{year:2137,place:'KG-348',weapons:['m4a3_service_pistol','m240_incinerator']}],
 ['homage-fiorina','fiorina-161','Fiorina 161, la fonderie','Fiorina 161, the foundry','Pas d\'armes sur la planète. Du plomb, des portes et de l\'eau.','No weapons on the planet. Lead, doors and water.','forge',['fi_walkway','fi_bulkhead','fi_lead','fi_sprinkler'],{stalkerRunner:1},{unarmed:true,year:2179,place:'Fiorina 161'}],
 ['homage-lv223','lv-223','LV-223, la pyramide','LV-223, the pyramid','Un complexe d\'Ingénieurs, scellé depuis deux mille ans. On regarde, on ne touche pas.','An Engineer complex sealed for two thousand years. Look, do not touch.','ruin',['lv_entrance','lv_ampoule','lv_orrery'],none,{sky:'dust',year:2093,place:'LV-223'}],
 ['homage-planet4','planet-4','Planète 4, la clairière','Planet 4, the clearing','Des blés, des montagnes, aucun oiseau.','Wheat, mountains, no birds.','surface',['p4_clearing','p4_relay','p4_plaza'],{neomorph:2},{sky:'storm',year:2104,place:'Planet 4'}],
 ['homage-renaissance','renaissance-station','Renaissance, modules Remus et Romulus','Renaissance, Remus and Romulus','La station va heurter les anneaux de Jackson\'s Star.','The station is about to strike the rings of Jackson\'s Star.','station',['rn_fuel','rn_gravity','rn_dock'],{drone:2,facehugger:4},{year:2142,place:'LV-410'}],
 ['homage-auriga','usm-auriga','USM Auriga, laboratoires','USM Auriga, laboratories','Deux cents ans plus tard, un vaisseau militaire vidé en une heure.','Two hundred years later, a military ship emptied in an hour.','ship',['au_lab','au_flood','au_dock'],{drone:4},{year:2381,place:'USM Auriga'}],
 ['homage-lethe','lethe','Lethe, l\'épave de l\'Otago','Lethe, the wreck of the Otago','La quarantaine Cerberus enferme tout le monde avec le foyer.','The Cerberus quarantine locks everyone in with the outbreak.','surface',['le_crash','le_hive','le_cerberus'],{drone:4,warrior:1,crusher:1},{sky:'dust',year:2198,place:'Lethe',vehicle:true}]
];
const ARCHIVES=[
 ['archive-nostromo','USCSS Nostromo, 2122','USCSS Nostromo, 2122','Archive scellée. Ni Marines, ni fusils : un remorqueur, un équipage, un seul passager de trop.','Sealed record. No Marines, no rifles: a tug, a crew, one passenger too many.','ship',['no_mother','no_coolant','no_scuttle','no_narcissus'],{stalker:1},{year:2122,place:'USCSS Nostromo',weapons:['m240_incinerator'],solo:true}],
 ['archive-sulaco','USS Sulaco, 2179','USS Sulaco, 2179','Archive scellée. Le hangar, après LV-426.','Sealed record. The hangar, after LV-426.','ship',['su_loader','su_queen','su_airlock'],none,{year:2179,place:'USS Sulaco',loader:true,solo:true,big:true}],
 ['archive-otago','USS Otago, 2198','USS Otago, 2198','Archive scellée. Dead Hills, première nuit.','Sealed record. Dead Hills, first night.','colony',['ot_shelter','ot_deadhills','ot_cerberus'],{drone:5,warrior:1},{sky:'dust',year:2198,place:'Lethe',civilians:4}]
];

const ENEMY_LEVEL={'OR-11':1,'OR-12':1,'OR-14':1,'OR-17':2,'OR-22':2,'OR-27':3,'OR-29':2,'OR-31':3,'OR-36':4,'OR-38':3,'OR-41':4};
const build=(id,kind,worldId,stages,row,extra={})=>{
 const [fr,en,briefFr,briefEn,env,threat={},opt={}]=row;
 return Object.freeze({id,kind,worldId,fr,en,briefFr,briefEn,env,threat:Object.freeze({...threat}),level:ENEMY_LEVEL[worldId]??3,
  stages:Object.freeze([...stages]),objectives:Object.freeze(objectivesFor(stages)),...opt,...extra});
};
// Generated work (contracts, encounters) shares the same shape as authored missions.
export const composeMission=(id,kind,worldId,objectives,[fr,en,briefFr,briefEn,env,threat={},opt={}],extra={})=>Object.freeze({id,kind,worldId,fr,en,briefFr,briefEn,env,threat:Object.freeze({...threat}),level:ENEMY_LEVEL[worldId]??3,
 stages:Object.freeze(objectives.map(o=>o.stage)),objectives:Object.freeze(objectives.map(o=>Object.freeze(o))),...opt,...extra});
const LOYALTY_AFTER={'loyalty-lindholm':2,'loyalty-mensah':3,'loyalty-zielinski':5,'loyalty-deshmukh':5,'loyalty-alden3':6,'loyalty-marceau':6,'loyalty-morales':10};
const FACTION_AFTER={'faction-uscm-ua':2,'faction-weyland-yutani':4,'faction-seegson':5,'faction-upp-3we':7,'faction-colonists-cmb':9};
const WORLD_AFTER={'OR-11':1,'OR-12':2,'OR-14':3,'OR-17':4,'OR-22':5,'OR-29':4,'OR-27':6,'OR-31':7,'OR-36':8,'OR-38':7,'OR-41':9};

const row=id=>{const r=M[id];if(!r)throw Error('Mission without a playable entry: '+id);return r;};
export const MISSIONS=Object.freeze([
 ...OPHIR_CHAPTERS_01_12.map(c=>build(c.id,'main',c.worldId,c.stages,row(c.id),{chapter:c.chapter,after:c.chapter-1,reward:c.rewardAmount,currency:c.rewardCurrency})),
 ...CREW_LOYALTY_ARCS_ALL_7.map(c=>build(c.id,'loyalty',c.worldId,c.stages,row(c.id),{member:c.memberId,after:LOYALTY_AFTER[c.id],reward:c.rewardAmount,currency:c.rewardCurrency})),
 ...FACTION_ARCS_5.map(c=>build(c.id,'faction',c.worldId,c.stages,row(c.id),{faction:c.faction,after:FACTION_AFTER[c.id],reward:c.rewardAmount,currency:c.rewardCurrency})),
 ...USCM_EXPEDITIONS_21.map(e=>{const r=[...row(e.id)];r[0]=e.title;const p=EXPEDITION_3D_PROFILES_21[e.id];
  return build(e.id,'expedition',e.worldId,e.stages,r,{after:WORLD_AFTER[e.worldId],reward:e.rewardAmount,currency:e.rewardCurrency,hazard:p.hazard,hazardIntensity:p.hazardIntensity});}),
 ...HOMAGE.map(([id,siteId,fr,en,bf,be,env,stages,threat,opt])=>build(id,'homage',siteId,stages,[fr,en,bf,be,env,threat,opt],{after:1,homageSite:true,reward:0,currency:'uscm_req'})),
 ...ARCHIVES.map(([id,fr,en,bf,be,env,stages,threat,opt])=>build(id,'archive',id,stages,[fr,en,bf,be,env,threat,opt],{after:0,archiveIsolated:true,reward:0,currency:'uscm_req'}))
]);
const BY_ID=new Map(MISSIONS.map(m=>[m.id,m]));
export const missionById=id=>BY_ID.get(id)??null;

const CRISIS={
 hive_incursion:['Infestation','Infestation','Quelque chose remonte par les galeries techniques.','Something is coming up through the service tunnels.',{drone:4,facehugger:2},['crisis_clear','crisis_hold']],
 wy_blockade:['Blocus corporatif','Corporate blockade','Des agents de la Compagnie tiennent les pompes.','Company agents are holding the pumps.',{merc:5},['crisis_hold','crisis_repair']],
 upp_raider:['Raid','Raid','Des pilleurs vident les réserves.','Looters are emptying the stores.',{pirate:5},['crisis_hold','crisis_repair']],
 emp_outage:['Panne générale','Blackout','La colonie est dans le noir et les synthétiques ne répondent plus.','The colony is dark and the synthetics no longer answer.',{joe:3},['crisis_repair']]
};
// A colony crisis from the frontier simulation, played on foot.
const NEST_WORDS=[['',''],[' Le nid a eu le temps de grandir.',' The nest has had time to grow.'],[' Le nid tient tout le niveau technique. Ne venez pas seul.',' The nest holds the whole service level. Do not come alone.']];
export function crisisMission(worldId,crisis,nest=null){
 const c=CRISIS[crisis?.kind];if(!c||!WORLDS[worldId])throw Error('Unknown crisis');
 const m=build(`crisis:${worldId}:${crisis.kind}`,'crisis',worldId,c[5],[c[0],c[1],c[2]+(nest?NEST_WORDS[nest.stage][0]:''),c[3]+(nest?NEST_WORDS[nest.stage][1]:''),'colony',nest?.threat??c[4]],{after:0,reward:80+crisis.severity*30+(nest?.stage??0)*40,currency:'uscm_req'});
 return m;
}
const ZONE_ENV={orbit:'ship',surface:'surface',station:'station',hub:'station',colony:'colony'};
const INCIDENT_EN={eev_distress_capsule:'Faint signal from an EEV capsule',comm_relay_outage:'Sudden failure of a local FTL relay',m577_silica_squall:'Silica storm on the M577\'s route',mining_convoy_ambush:'Mining convoy blocked by looters',working_joe_loop:'Working Joe stuck in a containment loop',corridor_depressurization:'Pressure drop in a gallery',prospector_barter:'Independent prospector offering a trade',corporate_escort_freighter:'Company freighter refusing any scan',m314_false_positive:'Motion tracker false alarm',abandoned_camp_memorial:'Abandoned camp and colonial voice log',deck_d_avionics_fault:'Avionics fault on deck D in transit',colony_worker_petition:'Workers\' petition in the mess'};
const INCIDENT_THREAT={eev_distress_capsule:{facehugger:2},mining_convoy_ambush:{pirate:4},working_joe_loop:{joe:2}};
export const incidentTitle=(incident,lang)=>lang==='en'?INCIDENT_EN[incident.kind]??incident.title:incident.title;
export function incidentMission(incident,worldId){
 return build('incident:'+incident.kind,'incident',worldId,['incident_reach'],[incident.title,incidentTitle(incident,'en'),'Vous avez choisi d\'intervenir.','You chose to step in.',ZONE_ENV[incident.triggerZone]??'station',INCIDENT_THREAT[incident.kind]??{}],{after:0,reward:60,currency:'uscm_req'});
}
export const AVP_MISSION=build('avp-skirmish','avp','OR-29',['avp_hunt'],['La chasse','The hunt','Mode séparé. Un chasseur vous a choisi, et l\'un des siens a mal fini.','Separate mode. A hunter has chosen you, and one of its kind came to a bad end.','surface',{predalien:1},{solo:true}],{after:0,reward:0,currency:'uscm_req',avp:true});

export const TRAINING=Object.freeze([build('training-drill','training','OR-11',['drill_console','drill_target','drill_weld'],['Parcours d\'instruction','Training course','Exercice à blanc sur le pont d\'instruction.','Blank-fire exercise on the training deck.','station',{},{}],{after:0,reward:0,currency:'uscm_req'}),
 build('training-eva','training','OR-11',['drill_eva','drill_eva2'],['Sortie en apesanteur','Zero-gravity walk','Une longe, une réserve d\'air, et rien sous les pieds.','A tether, an air supply, and nothing under your feet.','ship',{},{zeroG:true}],{after:0,reward:0,currency:'uscm_req'})]);

export function validateGameCatalog(){
 const ids=new Set(),types=new Set(),envs=new Set();
 for(const m of MISSIONS){
  if(ids.has(m.id))throw Error('Duplicate mission '+m.id);ids.add(m.id);
  if(!m.fr||!m.en||!m.briefFr||!m.briefEn||!ENVIRONMENTS.includes(m.env))throw Error('Incomplete mission '+m.id);
  if(!m.homageSite&&!m.archiveIsolated&&!WORLDS[m.worldId])throw Error('Unknown world '+m.worldId);
  if(m.homageSite&&m.kind==='main')throw Error('Homage site used by the campaign');
  envs.add(m.env);for(const o of m.objectives){if(!OBJECTIVE_TYPES.includes(o.type)||!o.fr||!o.en)throw Error('Invalid objective '+o.id);types.add(o.type);}
 }
 return {ok:true,count:ids.size,types:[...types].sort(),environments:[...envs].sort()};
}
