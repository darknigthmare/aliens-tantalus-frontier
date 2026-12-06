import { XENO_TRIALS_CHARACTER_ROUTES_V238, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V238,
  getXenoTrialsCharacterRouteViewV238 } from './xeno-trials-character-routes-v238.js';

// Original clandestine WY/MIRE fiction, not franchise history. Reference works
// identify each registered edition only: corrected project interpretations for
// Capcom Chrysalis/Smasher, supplied AFE Burster/Containment/Incinerator and the
// orange/black NECA Kenner Tribute Rhino. They do not certify canonical visual
// fidelity, invent abilities, or connect these trials to film/game events.
export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V244 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V238;
const acts = [
  ['Chapitre 1 · Amorçage', 'Chapter 1 · Calibration'],
  ['Chapitre 2 · Rivalité', 'Chapter 2 · Rivalry'],
  ['Chapitre 3 · Revers', 'Chapter 3 · Setback'],
  ['Chapitre 4 · Finale', 'Chapter 4 · Finale']
];
const rules = [
  { noSpecial: true, timeLimitSeconds: 60 },
  { specialLockSeconds: 20, timeLimitSeconds: 75 },
  { goal: 'survive', timeLimitSeconds: 30 },
  { timeLimitSeconds: 60 }
];
const rewards = [120, 160, 200, 300];
function authorRoute(route, entries) {
  return Object.freeze({ ...route, sourceUrls: Object.freeze(route.sourceUrls),
    canonStatus: 'original-tantalus-simulation',
    chapters: Object.freeze(entries.map((chapter, index) => Object.freeze({ ...chapter,
      id: 'xt244-' + route.id + '-' + (index + 1), routeId: route.id,
      branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V244, forcedPlayerId: route.fighterId,
      act: acts[index][0], actEn: acts[index][1], dossierId: chapter.opponentId,
      supervisor: route.supervisor, supervisorEn: route.supervisorEn,
      canonStatus: 'original-tantalus-simulation', rules: Object.freeze({ ...rules[index] }),
      difficulty: ['easy', 'normal', 'normal', 'hard'][index], reward: rewards[index],
      ...(index === 3 ? { unlockId: route.fighterId } : {})
    }))) });
}

const chrysalis = authorRoute({
  id: 'chrysalis-capcom', fighterId: 'chrysalis',
  label: 'Chrysalis · Le registre de carapace', labelEn: 'Chrysalis · The Shell Register',
  sourceWork: 'Alien vs. Predator — Capcom (1994)',
  sourceUrls: ['https://www.spriters-resource.com/arcade/alienvspredator/asset/55354/',
    'https://store.necaonline.com/blogs/news/shipping-this-week-it-accessory-set-and-alien-vs-predator-arcade-aliens-assortment-1'],
  supervisor: 'MIRE / Inspection des carapaces', supervisorEn: 'MIRE / Shell Inspection',
  prologue: 'Une cellule clandestine Weyland-Yutani a effacé les frais de garde du Chrysalis dans ses comptes. MIRE vous prête le spécimen pour retrouver la ligne manquante. Quatre relevés sous scellés doivent établir qui a détourné son autorisation avant que les mandataires ne reprennent le registre.',
  prologueEn: 'A clandestine Weyland-Yutani cell erased Chrysalis custody fees from its accounts. MIRE loans you the specimen to recover the missing entry. Four sealed readings must establish who diverted its authorization before the trustees reclaim the register.',
  epilogue: 'Les quatre relevés rétablissent la ligne effacée. Les frais détournés restent sous scellés et les mandataires perdent leur droit de rappel. MIRE convertit votre prêt en autorisation permanente du Chrysalis ; le registre de garde porte désormais votre affectation.',
  epilogueEn: 'The four readings restore the erased entry. Diverted fees remain sealed and the trustees lose their recall right. MIRE converts your loan into permanent Chrysalis authorization; the custody register now bears your assignment.'
}, [
  {
    title: 'Une charge sans émission', titleEn: 'A Charge Without Emission',
    briefing: 'Un Synth Trooper surveille le laboratoire de confinement simulé. Le protocole coupe les spéciaux des deux adversaires : relevez les frappes et les appuis du Chrysalis sans charge ni tir adverse. Son sceau de passage doit rouvrir le registre.',
    briefingEn: 'A Synth Trooper watches the simulated containment laboratory. The protocol disables both opponents’ specials: record Chrysalis strikes and footwork without a charge or opposing gunfire. Its passage seal must reopen the register.',
    event: 'Le sceau de passage est acquis. Un ordre concurrent porte la signature de Razor Claws.',
    eventEn: 'The passage seal is secured. A competing order bears the signature of Razor Claws.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'Les griffes en travers', titleEn: 'Claws Across the Line',
    briefing: 'Razor Claws traverse la ligne de garde avec un ordre de saisie concurrent. Les spéciaux des deux adversaires sont verrouillés pendant vingt secondes. Reprenez la ligne lorsque la charge redevient disponible et gardez le registre hors de sa portée.',
    briefingEn: 'Razor Claws crosses the custody line with a competing seizure order. Both opponents’ specials are locked for twenty seconds. Recover the line when the charge becomes available and keep the register out of its reach.',
    event: 'La traversée mobile est enregistrée. Un spécimen plus lourd doit vérifier la tenue du relevé.',
    eventEn: 'The mobile crossing is recorded. A heavier specimen must check the reading’s stability.',
    opponentId: 'razor-claws', factionId: 'pursuit', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'Le poids du contrôle', titleEn: 'The Weight of Control',
    briefing: 'Un Smasher ferme le laboratoire pendant la copie des comptes. Battez-le ou survivez au chrono de chaque manche pour laisser finir la transmission. La cellule exige le registre intact avant de reconnaître votre droit de garde.',
    briefingEn: 'A Smasher seals the laboratory while the accounts are copied. Defeat it or survive each round’s clock to let transmission finish. The cell demands an intact register before recognizing your custody right.',
    event: 'La résistance à l’interruption est conservée. Razor Claws revient pour le contrôle final.',
    eventEn: 'Resistance to interruption is retained. Razor Claws returns for final inspection.',
    opponentId: 'smasher', factionId: 'containment', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'La carapace consignée', titleEn: 'The Registered Shell',
    briefing: 'Razor Claws revient à difficulté renforcée avec le dernier ordre de rappel. Aucun verrou initial ne retarde les spéciaux. Tenez la ligne du Chrysalis et faites contresigner les relevés avant la fermeture du registre.',
    briefingEn: 'Razor Claws returns at increased difficulty with the final recall order. No initial lock delays specials. Hold the Chrysalis line and have the readings countersigned before the register closes.',
    event: 'L’ordre de rappel est annulé. Le Chrysalis reste sous votre autorisation permanente.',
    eventEn: 'The recall order is cancelled. Chrysalis remains under your permanent authorization.',
    opponentId: 'razor-claws', factionId: 'pursuit', stageId: 'xt198-arcade-containment-laboratory'
  }
]);

const burster = authorRoute({
  id: 'burster-afe', fighterId: 'burster',
  label: 'Burster · La marge du réservoir', labelEn: 'Burster · The Reservoir Margin',
  sourceWork: 'Aliens: Fireteam Elite (2021)',
  sourceUrls: ['https://www.necaonline.com.au/products/aliens-fireteam-elite-burster-alien-7-action-figure',
    'https://www.aliensfireteamelite.com/en/releasenotes/'],
  supervisor: 'MIRE / Réservoirs chimiques', supervisorEn: 'MIRE / Chemical Reservoirs',
  prologue: 'Une cellule clandestine Weyland-Yutani facture deux fois les mêmes prélèvements chimiques. MIRE vous prête le Burster pour comparer les bordereaux dans ses relevés simulés de Katanga et de LV-895. Quatre mesures doivent séparer les pertes réelles des réserves détournées avant la prochaine inspection.',
  prologueEn: 'A clandestine Weyland-Yutani cell bills the same chemical samples twice. MIRE loans you Burster to compare manifests in its simulated Katanga and LV-895 readings. Four measurements must separate actual losses from diverted reserves before the next inspection.',
  epilogue: 'Les bordereaux en double sont isolés et les réserves détournées passent sous scellés MIRE. Votre prêt devient une autorisation permanente du Burster. L’inspection recevra des mesures complètes ; la cellule ne pourra plus dissimuler ses prélèvements derrière ce dossier.',
  epilogueEn: 'Duplicate manifests are isolated and diverted reserves pass under MIRE seal. Your loan becomes permanent Burster authorization. The inspection will receive complete measurements; the cell can no longer hide its samples behind this dossier.'
}, [
  {
    title: 'Le contact avant l’acide', titleEn: 'Contact Before Acid',
    briefing: 'Un Synth Trooper garde le premier bordereau dans le relevé simulé de Katanga. Les spéciaux des deux adversaires sont interdits. Atteignez le contact avec les frappes ordinaires du Burster pour obtenir une mesure sans émission acide.',
    briefingEn: 'A Synth Trooper guards the first manifest in the simulated Katanga reading. Both opponents’ specials are disabled. Reach contact with ordinary Burster strikes to obtain a reading without acid emission.',
    event: 'Le contact sans émission est isolé. Le relevé suivant oppose deux approches mobiles.',
    eventEn: 'Contact without emission is isolated. The next reading compares two mobile approaches.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt192-katanga-refinery'
  },
  {
    title: 'La poursuite du réservoir', titleEn: 'Pursuit of the Reservoir',
    briefing: 'Un Prowler protège le bordereau concurrent dans le relevé des ruines. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Gardez une issue de reprise pendant que MIRE compare les pertes déclarées.',
    briefingEn: 'A Prowler protects the competing manifest in the ruin reading. Both opponents’ specials return after a shared twenty-second lock. Keep a recovery exit while MIRE compares declared losses.',
    event: 'Les deux approches sont distinguées. Un contrôle de confinement attend la reprise du réservoir.',
    eventEn: 'The two approaches are distinguished. A containment control awaits the reservoir’s recovery.',
    opponentId: 'prowler', factionId: 'pursuit', stageId: 'xt192-lv895-engineer-ruins'
  },
  {
    title: 'Le prélèvement interrompu', titleEn: 'The Interrupted Sample',
    briefing: 'Un ordre de saisie charge le Synth Containment dans le hangar simulé. Battez-le ou survivez au chrono de chaque manche pour achever la copie des prélèvements. Gardez le Burster hors de son contrôle jusqu’à la fin du transfert.',
    briefingEn: 'A seizure order loads Synth Containment into the simulated hangar. Defeat it or survive each round’s clock to finish copying sample records. Keep Burster out of its control until transfer ends.',
    event: 'L’interruption de confinement est archivée. Le Prowler revient pour éprouver la marge complète.',
    eventEn: 'The containment interruption is archived. The Prowler returns to test the full margin.',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt192-endeavor-hangar'
  },
  {
    title: 'Le réservoir autorisé', titleEn: 'The Authorized Reservoir',
    briefing: 'Le Prowler revient à difficulté renforcée pour fermer le dossier avant l’inspection. Aucun verrou initial ne retarde les spéciaux. Reprenez les distances et protégez la dernière mesure jusqu’à la validation des comptes.',
    briefingEn: 'The Prowler returns at increased difficulty to close the dossier before inspection. No initial lock delays specials. Recover distance and protect the final reading until the accounts are validated.',
    event: 'Les bordereaux sont rapprochés. Le Burster reste sous votre autorisation permanente.',
    eventEn: 'The manifests are reconciled. Burster remains under your permanent authorization.',
    opponentId: 'prowler', factionId: 'pursuit', stageId: 'xt192-lv895-engineer-ruins'
  }
]);

const smasher = authorRoute({
  id: 'smasher-capcom', fighterId: 'smasher',
  label: 'Smasher · La ligne d’engagement', labelEn: 'Smasher · The Commitment Line',
  sourceWork: 'Alien vs. Predator — Capcom (1994)',
  sourceUrls: ['https://scrollboss.illmosis.net/sprites.php?game=avp',
    'https://www.spriters-resource.com/arcade/alienvspredator/'],
  supervisor: 'MIRE / Mesures d’engagement', supervisorEn: 'MIRE / Commitment Measurements',
  prologue: 'Le dispositif MIRE reçoit un ordre clandestin Weyland-Yutani : un entrepôt réclame le Smasher au titre de frais de transport jamais réglés. Votre prêt suspend cette saisie le temps de quatre contrôles. Retrouvez les engagements disparus dans les comptes avant que la garde de l’entrepôt ne ferme le dossier.',
  prologueEn: 'MIRE receives a clandestine Weyland-Yutani order: a warehouse claims Smasher over unpaid transport fees. Your loan suspends seizure for four inspections. Recover the missing commitments in the accounts before warehouse custody closes the dossier.',
  epilogue: 'Les frais de transport étaient portés sur deux comptes incompatibles. Les quatre contrôles les placent sous scellés et annulent la saisie. MIRE conserve votre affectation permanente du Smasher ; le dépôt ne peut plus le rappeler au titre de cette dette.',
  epilogueEn: 'Transport fees had been entered against two incompatible accounts. Four inspections place them under seal and cancel seizure. MIRE retains your permanent Smasher assignment; the depot can no longer recall it against that debt.'
}, [
  {
    title: 'Les appuis sous scellés', titleEn: 'Footwork Under Seal',
    briefing: 'Un Arachnoid garde les bons de transport dans le laboratoire simulé. Les spéciaux des deux adversaires sont interdits. Atteignez le contact avec les déplacements et frappes ordinaires du Smasher pour ouvrir le premier lot de comptes.',
    briefingEn: 'An Arachnoid guards transport vouchers in the simulated laboratory. Both opponents’ specials are disabled. Reach contact with ordinary Smasher movement and strikes to open the first batch of accounts.',
    event: 'Le premier lot est ouvert. Un Royal Guard porte un ordre de saisie signé par le dépôt.',
    eventEn: 'The first batch is opened. A Royal Guard carries a seizure order signed by the depot.',
    opponentId: 'arachnoid', factionId: 'rival-lab', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'La garde en vis-à-vis', titleEn: 'The Opposing Guard',
    briefing: 'Le Royal Guard attend au bout de la ligne avec les comptes concurrents. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Reprenez l’engagement et maintenez la suspension de saisie.',
    briefingEn: 'The Royal Guard waits at the end of the line with the competing accounts. Both opponents’ specials return after a shared twenty-second lock. Renew commitment and maintain the seizure suspension.',
    event: 'L’engagement contre la garde est conservé. Le dispositif déplace le relevé vers son transit sous contrôle.',
    eventEn: 'Commitment against the guard is retained. The device moves the reading into its controlled transfer room.',
    opponentId: 'royal-guard', factionId: 'containment', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'Le transit sous contrôle', titleEn: 'The Controlled Transfer',
    briefing: 'Un Synth Guard bloque la salle de transit ARBITER simulée pendant la transmission des bons. Battez-le ou survivez au chrono de chaque manche pour faire passer les comptes sous le sceau de MIRE.',
    briefingEn: 'A Synth Guard blocks the simulated ARBITER transfer room while vouchers are transmitted. Defeat it or survive each round’s clock to place the accounts under MIRE seal.',
    event: 'La reprise de transit est enregistrée. Le Royal Guard est rappelé pour la clôture du registre.',
    eventEn: 'Transfer recovery is recorded. The Royal Guard is recalled to close the register.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt190-specimen-transfer'
  },
  {
    title: 'La ligne conservée', titleEn: 'The Retained Line',
    briefing: 'Le Royal Guard revient à difficulté renforcée dans le laboratoire simulé. Aucun verrou initial ne retarde les spéciaux. Achevez le dernier contrôle et obtenez l’annulation de la dette avant la fermeture des comptes.',
    briefingEn: 'The Royal Guard returns at increased difficulty in the simulated laboratory. No initial lock delays specials. Complete the final inspection and obtain debt cancellation before the accounts close.',
    event: 'La saisie est annulée. Le Smasher reste sous votre autorisation permanente.',
    eventEn: 'Seizure is cancelled. Smasher remains under your permanent authorization.',
    opponentId: 'royal-guard', factionId: 'containment', stageId: 'xt198-arcade-containment-laboratory'
  }
]);

const rhino = authorRoute({
  id: 'rhino-kenner-tribute', fighterId: 'rhino',
  label: 'Rhino Alien · Le relevé orange', labelEn: 'Rhino Alien · The Orange Reading',
  sourceWork: 'NECA Aliens — Kenner Tribute Rhino Alien, orange/black edition (2019)',
  sourceUrls: ['https://necaonline.com/2019/10/aliens-7-scale-action-figure-rhino-alien-kenner-tribute/',
    'https://www.actionfigureinsider.com/neca_toys-7-scale-action-figure-rhino-alien-kenner-tribute/'],
  supervisor: 'MIRE / Registre des variantes', supervisorEn: 'MIRE / Variant Register',
  prologue: 'La cellule clandestine Weyland-Yutani a trouvé un manifeste orange absent de ses inventaires. Il porte l’autorisation du Rhino Alien, mais aucun destinataire. MIRE vous confie le spécimen en prêt pour retracer quatre passages simulés et découvrir quel dépôt revendique sa garde.',
  prologueEn: 'The clandestine Weyland-Yutani cell found an orange manifest missing from its inventories. It bears Rhino Alien authorization but no recipient. MIRE loans you the specimen to retrace four simulated passages and discover which depot claims custody.',
  epilogue: 'Les quatre passages mènent à un dépôt qui facturait une garde fantôme. Son manifeste est scellé et le Rhino sort de la liste des prêts. MIRE inscrit votre autorisation permanente sur le registre orange ; les autres affectations restent séparées.',
  epilogueEn: 'The four passages lead to a depot billing for phantom custody. Its manifest is sealed and Rhino leaves the loan list. MIRE enters your permanent authorization in the orange register; other assignments remain separate.'
}, [
  {
    title: 'Le banc sans charge', titleEn: 'The Bench Without Charge',
    briefing: 'Un Runner traverse le champ d’évaluation MIRE avec le premier sceau de transit. Les spéciaux des deux adversaires sont interdits. Relevez les appuis et les frappes ordinaires du Rhino pour rattacher ce passage au manifeste orange.',
    briefingEn: 'A Runner crosses the MIRE proving ground with the first transfer seal. Both opponents’ specials are disabled. Record ordinary Rhino footwork and strikes to connect this passage to the orange manifest.',
    event: 'L’appui sans charge est archivé. Le registre prépare une seconde silhouette quadrupède.',
    eventEn: 'Footwork without charge is archived. The register prepares a second quadruped silhouette.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt179-proving-ground'
  },
  {
    title: 'La traversée du Panther', titleEn: 'The Panther Crossing',
    briefing: 'Un Panther protège le second sceau dans l’anneau Bioforge simulé. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Reprenez la ligne de charge pour obtenir la destination manquante.',
    briefingEn: 'A Panther protects the second seal in the simulated Bioforge ring. Both opponents’ specials return after a shared twenty-second lock. Recover the charge line to obtain the missing destination.',
    event: 'Les deux silhouettes gardent leurs relevés séparés. Un contrôle synthétique interrompt la série.',
    eventEn: 'The two silhouettes retain separate readings. A synthetic control interrupts the series.',
    opponentId: 'panther', factionId: 'pursuit', stageId: 'xt179-bioforge'
  },
  {
    title: 'Le couloir du prélèvement', titleEn: 'The Sampling Corridor',
    briefing: 'Le Synth Containment ferme le transit simulé pendant la vérification du destinataire. Battez-le ou survivez au chrono de chaque manche. Le Rhino doit rester sous votre garde jusqu’à la réception du sceau de MIRE.',
    briefingEn: 'Synth Containment closes the simulated transfer room while the recipient is checked. Defeat it or survive each round’s clock. Rhino must remain in your custody until the MIRE seal arrives.',
    event: 'L’interruption de transit est consignée. Le Panther revient sur le banc de clôture.',
    eventEn: 'The transfer interruption is registered. The Panther returns to the closing bench.',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt190-specimen-transfer'
  },
  {
    title: 'La variante sous scellés', titleEn: 'The Sealed Variant',
    briefing: 'Le Panther revient à difficulté renforcée sur le champ d’évaluation. Aucun verrou initial ne retarde les spéciaux. Achevez le dernier passage avant que le dépôt ne renouvelle sa fausse facture de garde.',
    briefingEn: 'The Panther returns at increased difficulty on the proving ground. No initial lock delays specials. Complete the final passage before the depot renews its false custody invoice.',
    event: 'Le manifeste orange est clos. Le Rhino reste sous votre autorisation permanente.',
    eventEn: 'The orange manifest is closed. Rhino remains under your permanent authorization.',
    opponentId: 'panther', factionId: 'pursuit', stageId: 'xt179-proving-ground'
  }
]);

const containment = authorRoute({
  id: 'synth-containment-afe', fighterId: 'synth-containment',
  label: 'Synth Containment · Le protocole de saisie', labelEn: 'Synth Containment · The Seizure Protocol',
  sourceWork: 'Aliens: Fireteam Elite (2021)',
  sourceUrls: ['https://www.avpcentral.com/combat-androids',
    'https://store.steampowered.com/app/1549970/Aliens_Fireteam_Elite/'],
  supervisor: 'MIRE / Contrôle des saisies', supervisorEn: 'MIRE / Seizure Control',
  prologue: 'Une division clandestine Weyland-Yutani ordonne une saisie dont les caisses n’existent plus dans les comptes. MIRE vous prête le Synth Containment pour reconstituer la chaîne de garde dans quatre relevés simulés. Le bouclier doit protéger les preuves pendant que les ordres contradictoires sont rapprochés.',
  prologueEn: 'A clandestine Weyland-Yutani division orders a seizure whose crates no longer exist in the accounts. MIRE loans you Synth Containment to reconstruct custody through four simulated readings. The shield must protect evidence while contradictory orders are reconciled.',
  epilogue: 'La chaîne de garde est rétablie : les caisses avaient changé de propriétaire dans les comptes sans quitter le dépôt. MIRE scelle les ordres contradictoires et transforme votre prêt en autorisation permanente du Synth Containment.',
  epilogueEn: 'Custody is restored: the crates had changed owners in the accounts without leaving the depot. MIRE seals the contradictory orders and converts your loan into permanent Synth Containment authorization.'
}, [
  {
    title: 'La saisie sans équipement actif', titleEn: 'Seizure Without Active Equipment',
    briefing: 'Un Burster coupe l’accès au premier reçu dans le relevé simulé de Katanga. Les spéciaux des deux adversaires sont interdits : approchez avec les déplacements et frappes ordinaires du Synth Containment, sans activation du bouclier ni émission adverse.',
    briefingEn: 'A Burster blocks access to the first receipt in the simulated Katanga reading. Both opponents’ specials are disabled: approach with ordinary Synth Containment movement and strikes, without shield activation or opposing emission.',
    event: 'Le contact sans équipement actif est conservé. Une unité armée entre dans le relevé du hangar.',
    eventEn: 'Contact without active equipment is retained. An armed unit enters the hangar reading.',
    opponentId: 'burster', factionId: 'hive', stageId: 'xt192-katanga-refinery'
  },
  {
    title: 'Le contrôle de la ligne de tir', titleEn: 'Firing Line Control',
    briefing: 'Un Synth Trooper garde un ordre de propriété concurrent dans le hangar simulé. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Tenez la ligne de tir pour laisser MIRE vérifier la signature.',
    briefingEn: 'A Synth Trooper guards a competing ownership order in the simulated hangar. Both opponents’ specials return after a shared twenty-second lock. Hold the firing line while MIRE checks the signature.',
    event: 'La ligne de tir est mesurée. Une interruption mobile doit encore éprouver la reprise de saisie.',
    eventEn: 'The firing line is measured. A mobile interruption must still test seizure recovery.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt192-endeavor-hangar'
  },
  {
    title: 'Le prélèvement en mouvement', titleEn: 'The Moving Sample',
    briefing: 'Un Prowler interrompt la procédure dans le relevé de raffinerie. Battez-le ou survivez au chrono de chaque manche. La signature doit rester sous votre garde jusqu’à la fin de la vérification.',
    briefingEn: 'A Prowler interrupts the procedure in the refinery reading. Defeat it or survive each round’s clock. The signature must remain in your custody until verification ends.',
    event: 'La reprise après interruption est validée. Le Trooper revient pour la clôture du protocole.',
    eventEn: 'Recovery after interruption is validated. The Trooper returns to close the protocol.',
    opponentId: 'prowler', factionId: 'pursuit', stageId: 'xt192-katanga-refinery'
  },
  {
    title: 'La saisie consignée', titleEn: 'The Registered Seizure',
    briefing: 'Le Synth Trooper revient à difficulté renforcée avec le dernier ordre de reprise. Aucun verrou initial ne retarde les spéciaux. Achevez le protocole dans le hangar simulé pour placer toute la chaîne de garde sous le sceau de MIRE.',
    briefingEn: 'The Synth Trooper returns at increased difficulty with the final recovery order. No initial lock delays specials. Complete the protocol in the simulated hangar to place the entire custody chain under MIRE seal.',
    event: 'La chaîne de garde est scellée. Le Synth Containment reste sous votre autorisation permanente.',
    eventEn: 'The custody chain is sealed. Synth Containment remains under your permanent authorization.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt192-endeavor-hangar'
  }
]);

const incinerator = authorRoute({
  id: 'synth-incinerator-afe', fighterId: 'synth-incinerator',
  label: 'Synth Incinerator · La limite thermique', labelEn: 'Synth Incinerator · The Thermal Limit',
  sourceWork: 'Aliens: Fireteam Elite (2021)',
  sourceUrls: ['https://www.avpcentral.com/combat-androids',
    'https://store.steampowered.com/app/1549970/Aliens_Fireteam_Elite/'],
  supervisor: 'MIRE / Mesures thermiques', supervisorEn: 'MIRE / Thermal Measurements',
  prologue: 'La cellule clandestine Weyland-Yutani a reçu un ordre de purge signé avant la clôture des comptes. MIRE suspend cet ordre et vous prête le Synth Incinerator pour contrôler quatre relevés simulés. Il faut retrouver la signature d’origine avant que la purge ne fasse disparaître les justificatifs du dépôt.',
  prologueEn: 'The clandestine Weyland-Yutani cell received a purge order signed before the accounts closed. MIRE suspends the order and loans you Synth Incinerator to inspect four simulated readings. The original signature must be recovered before the purge removes the depot’s supporting records.',
  epilogue: 'L’ordre de purge était antidaté. Les justificatifs restent sous scellés et les mandataires doivent répondre de leur signature. MIRE retire le Synth Incinerator du registre des prêts et vous accorde son autorisation permanente.',
  epilogueEn: 'The purge order was backdated. Supporting records remain sealed and the trustees must answer for their signature. MIRE removes Synth Incinerator from the loan register and grants you permanent authorization.'
}, [
  {
    title: 'L’arme au repos', titleEn: 'The Weapon at Rest',
    briefing: 'Un Runner traverse le relevé simulé de Katanga avec le premier justificatif. Les spéciaux des deux adversaires sont interdits. Amenez l’unité au contact avec ses déplacements et frappes ordinaires pendant que l’arme reste au repos.',
    briefingEn: 'A Runner crosses the simulated Katanga reading with the first supporting record. Both opponents’ specials are disabled. Bring the unit into contact with ordinary movement and strikes while its weapon remains at rest.',
    event: 'Le contact sans flamme est isolé. Le relevé du hangar charge maintenant une unité à bouclier.',
    eventEn: 'Contact without flame is isolated. The hangar reading now loads a shield unit.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt192-katanga-refinery'
  },
  {
    title: 'Le cône et le bouclier', titleEn: 'The Cone and the Shield',
    briefing: 'Un Synth Containment garde l’ordre de purge dans le hangar simulé. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Maintenez votre accès au dossier lorsque le cône et le bouclier entrent en jeu.',
    briefingEn: 'Synth Containment guards the purge order in the simulated hangar. Both opponents’ specials return after a shared twenty-second lock. Maintain access to the dossier when cone and shield enter play.',
    event: 'La date de l’ordre est suspecte. Une intrusion coupe la comparaison des signatures.',
    eventEn: 'The order date is suspect. An intrusion interrupts signature comparison.',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt192-endeavor-hangar'
  },
  {
    title: 'La coupure du relevé', titleEn: 'The Reading Interruption',
    briefing: 'Un Burster interrompt la lecture de raffinerie pendant la copie du justificatif. Battez-le ou survivez au chrono de chaque manche. La cellule doit recevoir les deux signatures avant de lever la suspension de purge.',
    briefingEn: 'A Burster interrupts the refinery reading while the supporting record is copied. Defeat it or survive each round’s clock. The cell must receive both signatures before lifting the purge suspension.',
    event: 'La reprise thermique est archivée. Le Synth Containment revient pour la mesure finale.',
    eventEn: 'Thermal recovery is archived. Synth Containment returns for final measurement.',
    opponentId: 'burster', factionId: 'hive', stageId: 'xt192-katanga-refinery'
  },
  {
    title: 'La limite conservée', titleEn: 'The Retained Limit',
    briefing: 'Le Synth Containment revient à difficulté renforcée dans le hangar simulé. Aucun verrou initial ne retarde les spéciaux. Achevez le dernier contrôle pour annuler l’ordre antidaté et faire sceller les justificatifs.',
    briefingEn: 'Synth Containment returns at increased difficulty in the simulated hangar. No initial lock delays specials. Complete the final inspection to cancel the backdated order and seal the supporting records.',
    event: 'La purge est annulée. Le Synth Incinerator reste sous votre autorisation permanente.',
    eventEn: 'The purge is cancelled. Synth Incinerator remains under your permanent authorization.',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt192-endeavor-hangar'
  }
]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V244 = Object.freeze([
  chrysalis, burster, smasher, rhino, containment, incinerator
]);
export const XENO_TRIALS_CHARACTER_ROUTES_V244 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V238, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V244
]);

export function normalizeXenoTrialsCharacterRouteClearsV244(value) {
  const cleared = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return cleared;
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V244) {
    if (!Object.hasOwn(value, route.id) || !Array.isArray(value[route.id])) continue;
    const ids = new Set(value[route.id].filter(id => typeof id === 'string'));
    const prefix = [];
    for (const chapter of route.chapters) { if (!ids.has(chapter.id)) break; prefix.push(chapter.id); }
    if (prefix.length) cleared[route.id] = prefix;
  }
  return cleared;
}

export function getXenoTrialsCharacterRouteViewV244(id, modes) {
  const route = XENO_TRIALS_NEW_CHARACTER_ROUTES_V244.find(entry => entry.id === id);
  if (!route) return getXenoTrialsCharacterRouteViewV238(id, modes);
  const cleared = normalizeXenoTrialsCharacterRouteClearsV244(modes?.characterRoutesClearedV244)[id] || [];
  return { ...route, clearedCount: cleared.length, completed: cleared.length === route.chapters.length,
    nextChapterId: route.chapters[cleared.length]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= cleared.length, cleared: index < cleared.length })) };
}

export function resolveXenoTrialsCharacterRouteChapterV244(id, modes) {
  const route = XENO_TRIALS_CHARACTER_ROUTES_V244.find(entry => entry.chapters.some(chapter => chapter.id === id));
  return route ? getXenoTrialsCharacterRouteViewV244(route.id, modes).chapters.find(chapter => chapter.id === id && chapter.open) || null : null;
}
