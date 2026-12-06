import { XENO_TRIALS_CHARACTER_ROUTES_V244, XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V244,
  getXenoTrialsCharacterRouteViewV244 } from './xeno-trials-character-routes-v244.js';

// Original clandestine corporate MIRE fiction, separate from franchise events.
// Edition/source bindings are documentary: project Capcom 1994 Royal Guard and
// Razor Claws; ACM 2013 Boiler; Extinction 2003 Ravager; AFE 2021 Heavy. Enforcer
// is the existing V111 security-rifleman adaptation associated with AFE, not an
// officially certified AFE2 unit. Routes do not certify visual fidelity or add
// abilities, roster identities or native statistics.
export const XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V245 = XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V244;
const acts = [
  ['Chapitre 1 · Amorçage', 'Chapter 1 · Calibration'],
  ['Chapitre 2 · Rivalité', 'Chapter 2 · Rivalry'],
  ['Chapitre 3 · Revers', 'Chapter 3 · Setback'],
  ['Chapitre 4 · Finale', 'Chapter 4 · Finale']
];
const rules = [{ noSpecial: true, timeLimitSeconds: 60 }, { specialLockSeconds: 20, timeLimitSeconds: 75 },
  { goal: 'survive', timeLimitSeconds: 30 }, { timeLimitSeconds: 60 }];
function authorRoute(route, chapters) {
  return Object.freeze({ ...route, sourceUrls: Object.freeze(route.sourceUrls),
    canonStatus: 'original-tantalus-simulation',
    chapters: Object.freeze(chapters.map((chapter, index) => Object.freeze({ ...chapter,
      id: 'xt245-' + route.id + '-' + (index + 1), routeId: route.id,
      branch: XENO_TRIALS_CHARACTER_ROUTES_BRANCH_V245, forcedPlayerId: route.fighterId,
      act: acts[index][0], actEn: acts[index][1], dossierId: chapter.opponentId,
      supervisor: route.supervisor, supervisorEn: route.supervisorEn,
      canonStatus: 'original-tantalus-simulation', rules: Object.freeze({ ...rules[index] }),
      difficulty: ['easy', 'normal', 'normal', 'hard'][index], reward: [120, 160, 200, 300][index],
      ...(index === 3 ? { unlockId: route.fighterId } : {})
    }))) });
}

const royalGuard = authorRoute({
  id: 'royal-guard-capcom', fighterId: 'royal-guard',
  label: 'Royal Guard · L’arbitrage du secteur', labelEn: 'Royal Guard · Sector Arbitration',
  sourceWork: 'Alien vs. Predator — Capcom (1994)',
  sourceUrls: ['https://www.spriters-resource.com/arcade/alienvspredator/asset/55355/',
    'https://crazykong.com/manuals/AlienvsPreditor.man.pdf'],
  supervisor: 'MIRE / Arbitrage de secteur', supervisorEn: 'MIRE / Sector Arbitration',
  prologue: 'Deux directions Weyland-Yutani veulent le contrôle du même secteur de transit. La Sûreté réclame sa fermeture ; les Opérations exigent un passage exclusif. MIRE vous prête le Royal Guard pour quatre relevés simulés d’un arbitrage clandestin. Chaque direction engage ses gardes pour imposer sa décision avant que le jugement ne soit scellé.',
  prologueEn: 'Two Weyland-Yutani directorates want control of the same transit sector. Security demands closure; Operations demands exclusive passage. MIRE loans you Royal Guard for four simulated readings of a clandestine arbitration. Each directorate commits its guards to impose a decision before judgment is sealed.',
  epilogue: 'Les relevés refusent aux deux directions le droit d’imposer seules leur contrôle. L’arbitrage reste sous le sceau de MIRE et leurs gardes reçoivent le même ordre de retrait. Votre prêt devient une autorisation permanente du Royal Guard, indépendante de leurs revendications.',
  epilogueEn: 'The readings deny both directorates the right to impose sole control. Arbitration remains under MIRE seal and their guards receive the same withdrawal order. Your loan becomes permanent Royal Guard authorization, independent of their claims.'
}, [
  {
    title: 'L’accès contesté', titleEn: 'The Contested Access',
    briefing: 'La Sûreté charge un Synth Trooper dans le laboratoire de confinement simulé pour faire fermer le passage. Les spéciaux des deux adversaires sont interdits. Ouvrez la ligne avec les frappes ordinaires du Royal Guard pour faire entendre la seconde direction.',
    briefingEn: 'Security loads a Synth Trooper into the simulated containment laboratory to close passage. Both opponents’ specials are disabled. Open the line with ordinary Royal Guard strikes so the second directorate can be heard.',
    event: 'La fermeture immédiate est écartée. Les Opérations engagent Razor Claws pour réclamer le contrôle exclusif.',
    eventEn: 'Immediate closure is rejected. Operations commits Razor Claws to claim exclusive control.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'La revendication exclusive', titleEn: 'The Exclusive Claim',
    briefing: 'Razor Claws défend la revendication des Opérations dans le laboratoire simulé. Les spéciaux des deux adversaires sont verrouillés pendant vingt secondes. Tenez la ligne jusqu’à leur retour pour imposer la poursuite de l’arbitrage.',
    briefingEn: 'Razor Claws defends the Operations claim in the simulated laboratory. Both opponents’ specials are locked for twenty seconds. Hold the line until they return to force arbitration to continue.',
    event: 'Le contrôle exclusif est suspendu. Les mandataires tentent de fermer la séance avant le jugement.',
    eventEn: 'Exclusive control is suspended. The trustees attempt to close the hearing before judgment.',
    opponentId: 'razor-claws', factionId: 'pursuit', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'La séance sous pression', titleEn: 'The Hearing Under Pressure',
    briefing: 'Un Smasher ferme la galerie des mandataires simulée pendant la transmission du jugement. Battez-le ou survivez au chrono de chaque manche pour laisser MIRE sceller les relevés hors de portée des deux directions.',
    briefingEn: 'A Smasher closes the simulated trustees’ gallery while judgment is transmitted. Defeat it or survive each round’s clock to let MIRE seal the readings beyond both directorates’ reach.',
    event: 'Le jugement est protégé. Razor Claws revient porter la dernière contestation des Opérations.',
    eventEn: 'Judgment is protected. Razor Claws returns with the final Operations challenge.',
    opponentId: 'smasher', factionId: 'containment', stageId: 'xt190-executive-gallery'
  },
  {
    title: 'Le jugement de MIRE', titleEn: 'The MIRE Judgment',
    briefing: 'Razor Claws revient à difficulté renforcée dans le laboratoire simulé. Aucun verrou initial ne retarde les spéciaux. Faites respecter le jugement face au dernier engagement des Opérations pour clore l’arbitrage du secteur.',
    briefingEn: 'Razor Claws returns at increased difficulty in the simulated laboratory. No initial lock delays specials. Enforce judgment against the final Operations commitment to close sector arbitration.',
    event: 'L’arbitrage est clos et les deux directions doivent se retirer. Le Royal Guard reste sous votre autorisation permanente.',
    eventEn: 'Arbitration closes and both directorates must withdraw. Royal Guard remains under your permanent authorization.',
    opponentId: 'razor-claws', factionId: 'pursuit', stageId: 'xt198-arcade-containment-laboratory'
  }
]);

const razorClaws = authorRoute({
  id: 'razor-claws-capcom', fighterId: 'razor-claws',
  label: 'Razor Claws · La purge détournée', labelEn: 'Razor Claws · The Diverted Purge',
  sourceWork: 'Alien vs. Predator — Capcom (1994)',
  sourceUrls: ['https://www.spriters-resource.com/arcade/alienvspredator/asset/102110/',
    'https://www.toyark.com/2017/07/21/sdcc-2017-neca-official-images-info-alien-vs-predator-arcade-figures-263208'],
  supervisor: 'MIRE / Dépositions protégées', supervisorEn: 'MIRE / Protected Depositions',
  prologue: 'Une direction clandestine Weyland-Yutani veut supprimer les dépositions qui menacent son pouvoir. Elle désigne Razor Claws pour sa purge ; MIRE détourne l’affectation et vous prête le spécimen. Quatre relevés simulés doivent retourner l’ordre contre ses signataires et soustraire les témoins à leur autorité.',
  prologueEn: 'A clandestine Weyland-Yutani directorate wants to suppress depositions threatening its power. It assigns Razor Claws to the purge; MIRE diverts the assignment and loans you the specimen. Four simulated readings must turn the order against its signatories and remove the witnesses from their authority.',
  epilogue: 'Les dépositions sont protégées et l’ordre de purge rejoint les pièces à charge contre ses signataires. La direction perd son accès au dossier. MIRE clôt votre prêt et conserve l’autorisation permanente de Razor Claws hors de leur chaîne de commandement.',
  epilogueEn: 'The depositions are protected and the purge order joins the evidence against its signatories. The directorate loses access to the dossier. MIRE closes your loan and retains permanent Razor Claws authorization outside their chain of command.'
}, [
  {
    title: 'L’ordre de silence', titleEn: 'The Silence Order',
    briefing: 'Un Arachnoid garde l’ordre de purge dans le laboratoire simulé. Les spéciaux des deux adversaires sont interdits. Atteignez le contact avec les déplacements et frappes ordinaires de Razor Claws pour faire ouvrir la directive avant son exécution.',
    briefingEn: 'An Arachnoid guards the purge order in the simulated laboratory. Both opponents’ specials are disabled. Reach contact with ordinary Razor Claws movement and strikes to have the directive opened before execution.',
    event: 'La directive vise les dépositions d’une équipe interne. Un Smasher est chargé de leur suppression.',
    eventEn: 'The directive targets an internal team’s depositions. A Smasher is assigned to their suppression.',
    opponentId: 'arachnoid', factionId: 'rival-lab', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'L’escorte de purge', titleEn: 'The Purge Escort',
    briefing: 'Le Smasher bloque l’accès aux dépositions dans le laboratoire simulé. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Forcez l’escorte à céder le passage pendant que MIRE retire les témoins de sa juridiction.',
    briefingEn: 'The Smasher blocks access to depositions in the simulated laboratory. Both opponents’ specials return after a shared twenty-second lock. Force the escort to yield passage while MIRE removes the witnesses from its jurisdiction.',
    event: 'Les témoins passent sous protection MIRE. La direction tente de couper leur transmission aux archives.',
    eventEn: 'The witnesses pass under MIRE protection. The directorate attempts to cut off their transmission to the archives.',
    opponentId: 'smasher', factionId: 'containment', stageId: 'xt198-arcade-containment-laboratory'
  },
  {
    title: 'Les témoins dans les archives', titleEn: 'Witnesses in the Archives',
    briefing: 'Un Synth Guard bloque les archives simulées pendant la transmission des dépositions. Battez-le ou survivez au chrono de chaque manche. Le dossier doit rejoindre le coffre MIRE avant la fermeture du canal.',
    briefingEn: 'A Synth Guard blocks the simulated archives while depositions are transmitted. Defeat it or survive each round’s clock. The dossier must reach the MIRE vault before the channel closes.',
    event: 'Les dépositions sont protégées. Le Smasher revient réclamer la poursuite de la purge.',
    eventEn: 'The depositions are protected. The Smasher returns to demand that the purge continue.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt190-evidence-stack'
  },
  {
    title: 'Le contre-ordre', titleEn: 'The Countermand',
    briefing: 'Le Smasher revient à difficulté renforcée dans le laboratoire simulé. Aucun verrou initial ne retarde les spéciaux. Faites respecter le contre-ordre de MIRE pour retirer définitivement les témoins de la purge.',
    briefingEn: 'The Smasher returns at increased difficulty in the simulated laboratory. No initial lock delays specials. Enforce the MIRE countermand to remove the witnesses from the purge permanently.',
    event: 'La purge est détournée contre ses signataires. Razor Claws reste sous votre autorisation permanente.',
    eventEn: 'The purge is turned against its signatories. Razor Claws remains under your permanent authorization.',
    opponentId: 'smasher', factionId: 'containment', stageId: 'xt198-arcade-containment-laboratory'
  }
]);

const boiler = authorRoute({
  id: 'boiler-acm', fighterId: 'boiler',
  label: 'Boiler · La cuve sans numéro', labelEn: 'Boiler · The Unnumbered Vat',
  sourceWork: 'Aliens: Colonial Marines (2013)',
  sourceUrls: ['https://toywiz.com/aliens-colonial-marines-xenomorph-boiler-alien-exclusive-action-figure/'],
  supervisor: 'MIRE / Comptes de quarantaine', supervisorEn: 'MIRE / Quarantine Accounts',
  prologue: 'Une cellule clandestine Weyland-Yutani facture des prélèvements sur une cuve absente de ses inventaires. MIRE vous prête le Boiler pour suivre quatre bordereaux dans ses bancs simulés. Les relevés doivent retrouver le numéro effacé avant que le dépôt ne fasse disparaître les justificatifs de quarantaine.',
  prologueEn: 'A clandestine Weyland-Yutani cell bills samples against a vat missing from its inventories. MIRE loans you Boiler to follow four manifests through simulated benches. The readings must recover the erased number before the depot removes the quarantine records.',
  epilogue: 'Le numéro effacé relie la cuve aux bordereaux en double. MIRE place les justificatifs sous scellés et retire au dépôt son droit de rappel. Votre prêt devient une autorisation permanente du Boiler ; la cuve retrouve sa ligne dans les comptes.',
  epilogueEn: 'The erased number links the vat to duplicate manifests. MIRE seals the records and removes the depot’s recall right. Your loan becomes permanent Boiler authorization; the vat regains its entry in the accounts.'
}, [
  {
    title: 'Le relevé à sec', titleEn: 'The Dry Reading',
    briefing: 'Un Runner traverse la quarantaine simulée avec le premier bordereau. Les spéciaux des deux adversaires sont interdits. Obtenez une mesure des frappes ordinaires du Boiler avant de rouvrir le registre des prélèvements.',
    briefingEn: 'A Runner crosses simulated quarantine with the first manifest. Both opponents’ specials are disabled. Obtain a reading of ordinary Boiler strikes before reopening the sample register.',
    event: 'Le bordereau ne porte aucun numéro de cuve. Un second Runner garde la copie du dépôt.',
    eventEn: 'The manifest bears no vat number. A second Runner guards the depot copy.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt179-quarantine'
  },
  {
    title: 'La copie du dépôt', titleEn: 'The Depot Copy',
    briefing: 'Le Runner garde la copie dans la soute simulée. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Reprenez la distance pour laisser MIRE examiner les prélèvements déclarés.',
    briefingEn: 'The Runner guards the copy in the simulated cargo bay. Both opponents’ specials return after a shared twenty-second lock. Recover distance to let MIRE examine declared samples.',
    event: 'La copie porte une marque de laboratoire. Un ordre de quarantaine coupe le transfert.',
    eventEn: 'The copy bears a laboratory mark. A quarantine order cuts off transfer.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'tantalus-cargo'
  },
  {
    title: 'Le laboratoire fermé', titleEn: 'The Closed Laboratory',
    briefing: 'Un Synth Guard ferme le laboratoire simulé pendant la lecture de la marque. Battez-le ou survivez au chrono de chaque manche. Le Boiler doit rester affecté à votre prêt jusqu’à la réception du numéro retrouvé.',
    briefingEn: 'A Synth Guard closes the simulated laboratory while the mark is read. Defeat it or survive each round’s clock. Boiler must remain assigned to your loan until the recovered number arrives.',
    event: 'Le numéro de cuve est retrouvé. Le dernier Runner porte un bordereau de destruction.',
    eventEn: 'The vat number is recovered. The final Runner carries a destruction manifest.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt179-laboratory'
  },
  {
    title: 'La ligne rétablie', titleEn: 'The Restored Entry',
    briefing: 'Le Runner revient à difficulté renforcée dans la quarantaine simulée. Aucun verrou initial ne retarde les spéciaux. Protégez le numéro retrouvé avant que le dépôt ne fasse valider son bordereau de destruction.',
    briefingEn: 'The Runner returns at increased difficulty in simulated quarantine. No initial lock delays specials. Protect the recovered number before the depot has its destruction manifest approved.',
    event: 'Le bordereau de destruction est suspendu. Le Boiler reste sous votre autorisation permanente.',
    eventEn: 'The destruction manifest is suspended. Boiler remains under your permanent authorization.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt179-quarantine'
  }
]);

const ravager = authorRoute({
  id: 'ravager-extinction', fighterId: 'ravager',
  label: 'Ravager · La concession verrouillée', labelEn: 'Ravager · The Locked Concession',
  sourceWork: 'Aliens versus Predator: Extinction (2003)',
  sourceUrls: ['https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf'],
  supervisor: 'MIRE / Concessions de transit', supervisorEn: 'MIRE / Transit Concessions',
  prologue: 'Une direction Weyland-Yutani presse sa cellule clandestine de monopoliser une concession de récupération. Elle veut contrôler chaque passage et chaque transfert avant l’arrivée de ses rivales. MIRE vous prête le Ravager pour quatre relevés simulés destinés à briser ce verrou logistique avant la signature de l’exclusivité.',
  prologueEn: 'A Weyland-Yutani directorate pressures its clandestine cell to monopolize a recovery concession. It wants control of every passage and transfer before its rivals arrive. MIRE loans you Ravager for four simulated readings intended to break this logistics lock before exclusivity is signed.',
  epilogue: 'Les quatre passages défont le verrou logistique. La direction n’obtient aucun droit exclusif sur la concession et ses gardes doivent laisser le dossier sous autorité MIRE. Votre prêt du Ravager devient une autorisation permanente que cette direction ne peut plus rappeler.',
  epilogueEn: 'The four passages undo the logistics lock. The directorate obtains no exclusive right over the concession and its guards must leave the dossier under MIRE authority. Your Ravager loan becomes permanent authorization that the directorate can no longer recall.'
}, [
  {
    title: 'Le premier verrou', titleEn: 'The First Lock',
    briefing: 'Un Arachnoid garde le point de transfert simulé au nom de la direction. Les spéciaux des deux adversaires sont interdits. Franchissez le contrôle avec les frappes ordinaires du Ravager pour ouvrir la première ligne de transit.',
    briefingEn: 'An Arachnoid guards the simulated transfer point on behalf of the directorate. Both opponents’ specials are disabled. Clear inspection with ordinary Ravager strikes to open the first transit line.',
    event: 'La première ligne est ouverte. Un Chrysalis ferme le passage qui relie la concession à ses réserves.',
    eventEn: 'The first line is open. A Chrysalis closes the passage linking the concession to its reserves.',
    opponentId: 'arachnoid', factionId: 'rival-lab', stageId: 'xt190-specimen-transfer'
  },
  {
    title: 'Le passage concédé', titleEn: 'The Concession Passage',
    briefing: 'Le Chrysalis impose le contrôle de la direction dans l’anneau Bioforge simulé. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Reprenez l’engagement pour empêcher la fermeture de la seconde ligne.',
    briefingEn: 'Chrysalis imposes directorate control in the simulated Bioforge ring. Both opponents’ specials return after a shared twenty-second lock. Renew commitment to prevent the second line from closing.',
    event: 'La seconde ligne échappe au monopole. La direction ordonne la saisie du dossier logistique.',
    eventEn: 'The second line escapes monopoly. The directorate orders seizure of the logistics dossier.',
    opponentId: 'chrysalis', factionId: 'containment', stageId: 'xt179-bioforge'
  },
  {
    title: 'Le transfert sous pression', titleEn: 'The Transfer Under Pressure',
    briefing: 'Un Synth Containment ferme le transit simulé pendant la transmission du dossier. Battez-le ou survivez au chrono de chaque manche pour placer les relevés de passage sous le sceau de MIRE avant la saisie.',
    briefingEn: 'Synth Containment closes simulated transit while the dossier is transmitted. Defeat it or survive each round’s clock to place passage readings under MIRE seal before seizure.',
    event: 'Le dossier est protégé. Le Chrysalis revient avec la dernière exigence d’exclusivité.',
    eventEn: 'The dossier is protected. Chrysalis returns with the final exclusivity demand.',
    opponentId: 'synth-containment', factionId: 'containment', stageId: 'xt190-specimen-transfer'
  },
  {
    title: 'La concession libérée', titleEn: 'The Released Concession',
    briefing: 'Le Chrysalis revient à difficulté renforcée dans l’anneau Bioforge simulé. Aucun verrou initial ne retarde les spéciaux. Brisez le dernier engagement de la direction pour faire rejeter son exigence de monopole.',
    briefingEn: 'Chrysalis returns at increased difficulty in the simulated Bioforge ring. No initial lock delays specials. Break the directorate’s final commitment to have its monopoly demand rejected.',
    event: 'L’exclusivité est refusée. Le Ravager reste sous votre autorisation permanente.',
    eventEn: 'Exclusivity is denied. Ravager remains under your permanent authorization.',
    opponentId: 'chrysalis', factionId: 'containment', stageId: 'xt179-bioforge'
  }
]);

const heavy = authorRoute({
  id: 'synth-heavy-afe', fighterId: 'synth-heavy',
  label: 'Synth Heavy · Le poste de dépenses', labelEn: 'Synth Heavy · The Expenditure Account',
  sourceWork: 'Aliens: Fireteam Elite (2021)',
  sourceUrls: ['https://www.avpcentral.com/combat-androids', 'https://www.aliensfireteamelite.com/en/',
    'https://www.gamespot.com/articles/aliens-fireteam-elite-synthetic-enemy-guide-every-type-and-how-to-kill-them/1100-6495625/'],
  supervisor: 'MIRE / Engagements de sécurité', supervisorEn: 'MIRE / Security Commitments',
  prologue: 'Une cellule clandestine Weyland-Yutani impute toutes ses dépenses de sécurité au même Synth Heavy. MIRE vous prête l’unité pour vérifier quatre engagements dans ses relevés simulés. Le dépôt exige un inventaire complet avant d’admettre que des frais étrangers ont été portés à ce poste.',
  prologueEn: 'A clandestine Weyland-Yutani cell charges all its security expenditure to the same Synth Heavy. MIRE loans you the unit to inspect four commitments in simulated readings. The depot demands a complete inventory before admitting unrelated fees were charged to this account.',
  epilogue: 'L’inventaire sépare les engagements du Synth Heavy des frais détournés. MIRE scelle le poste irrégulier et convertit votre prêt en autorisation permanente. Le dépôt ne peut plus rappeler l’unité pour couvrir les dépenses de la cellule.',
  epilogueEn: 'The inventory separates Synth Heavy commitments from diverted fees. MIRE seals the irregular account and converts your loan into permanent authorization. The depot can no longer recall the unit to cover the cell’s expenditure.'
}, [
  {
    title: 'L’engagement sans tir', titleEn: 'The Commitment Without Fire',
    briefing: 'Un Burster coupe l’accès au premier engagement dans le relevé simulé de Katanga. Les spéciaux des deux adversaires sont interdits. Atteignez le contrôle avec les frappes ordinaires du Synth Heavy pour ouvrir le poste de dépenses.',
    briefingEn: 'A Burster blocks access to the first commitment in the simulated Katanga reading. Both opponents’ specials are disabled. Reach inspection with ordinary Synth Heavy strikes to open the expenditure account.',
    event: 'Le premier engagement porte une dépense externe. Un Synth Trooper garde les pièces de la seconde ligne.',
    eventEn: 'The first commitment bears an external expense. A Synth Trooper guards records for the second entry.',
    opponentId: 'burster', factionId: 'hive', stageId: 'xt192-katanga-refinery'
  },
  {
    title: 'La ligne de dépense', titleEn: 'The Expenditure Line',
    briefing: 'Le Synth Trooper occupe le hangar simulé avec les pièces comptables. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Tenez la ligne de tir pendant que MIRE compare les engagements.',
    briefingEn: 'The Synth Trooper occupies the simulated hangar with accounting records. Both opponents’ specials return after a shared twenty-second lock. Hold the firing line while MIRE compares commitments.',
    event: 'Les frais externes partagent une signature. Le dépôt interrompt la copie des pièces.',
    eventEn: 'External fees share a signature. The depot interrupts copying of the records.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt192-endeavor-hangar'
  },
  {
    title: 'L’inventaire sous garde', titleEn: 'The Inventory Under Guard',
    briefing: 'Un Synth Guard ferme la réserve d’armement simulée pendant l’inventaire. Battez-le ou survivez au chrono de chaque manche. La cellule doit recevoir les pièces complètes avant de laisser rappeler le Heavy.',
    briefingEn: 'A Synth Guard closes the simulated armory while inventory is taken. Defeat it or survive each round’s clock. The cell must receive complete records before allowing Heavy to be recalled.',
    event: 'L’inventaire est conservé. Le Trooper revient demander la clôture du poste irrégulier.',
    eventEn: 'The inventory is retained. The Trooper returns to demand closure of the irregular account.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt179-armory'
  },
  {
    title: 'Le poste régularisé', titleEn: 'The Reconciled Account',
    briefing: 'Le Synth Trooper revient à difficulté renforcée dans le hangar simulé. Aucun verrou initial ne retarde les spéciaux. Protégez les pièces comptables jusqu’au retrait des frais étrangers à votre affectation.',
    briefingEn: 'The Synth Trooper returns at increased difficulty in the simulated hangar. No initial lock delays specials. Protect the accounting records until fees unrelated to your assignment are removed.',
    event: 'Le poste est régularisé. Le Synth Heavy reste sous votre autorisation permanente.',
    eventEn: 'The account is reconciled. Synth Heavy remains under your permanent authorization.',
    opponentId: 'synth-trooper', factionId: 'rival-lab', stageId: 'xt192-endeavor-hangar'
  }
]);

const enforcer = authorRoute({
  id: 'synth-enforcer-afe', fighterId: 'synth-enforcer',
  label: 'Synth Enforcer · La signature de sécurité', labelEn: 'Synth Enforcer · The Security Signature',
  sourceWork: 'Aliens: Fireteam Elite — existing project Enforcer security-rifleman adaptation (V111)',
  sourceUrls: ['https://www.avpcentral.com/combat-androids',
    'https://www.gamespot.com/articles/aliens-fireteam-elite-synthetic-enemy-guide-every-type-and-how-to-kill-them/1100-6495625/'],
  sourceStatus: 'existing-project-security-rifleman-adaptation-not-official-afe2-certification',
  supervisor: 'MIRE / Signatures de sécurité', supervisorEn: 'MIRE / Security Signatures',
  prologue: 'Une cellule clandestine Weyland-Yutani utilise la signature de sécurité du Synth Enforcer pour autoriser des caisses qui n’ont jamais quitté le dépôt. MIRE vous prête l’unité pour retrouver quatre témoins comptables dans ses relevés simulés. Leur rapprochement doit mettre fin aux autorisations fantômes.',
  prologueEn: 'A clandestine Weyland-Yutani cell uses the Synth Enforcer security signature to authorize crates that never left the depot. MIRE loans you the unit to recover four accounting witnesses in simulated readings. Their reconciliation must end the phantom authorizations.',
  epilogue: 'Les quatre témoins révèlent une signature recopiée hors du registre. MIRE scelle les autorisations fantômes et retire au dépôt son droit de rappel. Votre prêt du Synth Enforcer devient une autorisation permanente placée sous votre propre affectation.',
  epilogueEn: 'The four witnesses reveal a signature copied outside the register. MIRE seals the phantom authorizations and removes the depot’s recall right. Your Synth Enforcer loan becomes permanent authorization under your own assignment.'
}, [
  {
    title: 'Le témoin sans émission', titleEn: 'The Witness Without Emission',
    briefing: 'Un Runner détient le premier témoin dans le relevé simulé de Katanga. Les spéciaux des deux adversaires sont interdits. Ouvrez le passage avec les frappes ordinaires du Synth Enforcer pour relever la première signature.',
    briefingEn: 'A Runner holds the first witness in the simulated Katanga reading. Both opponents’ specials are disabled. Open passage with ordinary Synth Enforcer strikes to record the first signature.',
    event: 'La première signature est une copie. Un Synth Guard détient le reçu qui porte son original.',
    eventEn: 'The first signature is a copy. A Synth Guard holds the receipt bearing its original.',
    opponentId: 'runner', factionId: 'pursuit', stageId: 'xt192-katanga-refinery'
  },
  {
    title: 'L’original sous garde', titleEn: 'The Original Under Guard',
    briefing: 'Le Synth Guard protège le reçu dans le hangar simulé. Les spéciaux des deux adversaires reviennent après vingt secondes de verrou commun. Maintenez votre accès au dossier pour permettre la comparaison des signatures.',
    briefingEn: 'The Synth Guard protects the receipt in the simulated hangar. Both opponents’ specials return after a shared twenty-second lock. Maintain access to the dossier so the signatures can be compared.',
    event: 'La signature a été recopiée avant l’expédition. Un ordre interne tente d’effacer les témoins restants.',
    eventEn: 'The signature was copied before dispatch. An internal order attempts to erase the remaining witnesses.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt192-endeavor-hangar'
  },
  {
    title: 'Les témoins en annexe', titleEn: 'The Witnesses in the Annex',
    briefing: 'Un Prowler interrompt la copie dans l’annexe logistique simulée. Battez-le ou survivez au chrono de chaque manche. Les témoins doivent rejoindre les archives de MIRE avant la fermeture du dossier.',
    briefingEn: 'A Prowler interrupts copying in the simulated logistics annex. Defeat it or survive each round’s clock. The witnesses must reach the MIRE archives before the dossier closes.',
    event: 'Les témoins sont archivés. Le Synth Guard revient réclamer les autorisations fantômes.',
    eventEn: 'The witnesses are archived. The Synth Guard returns to claim the phantom authorizations.',
    opponentId: 'prowler', factionId: 'pursuit', stageId: 'xt179-logistics'
  },
  {
    title: 'La signature révoquée', titleEn: 'The Revoked Signature',
    briefing: 'Le Synth Guard revient à difficulté renforcée dans le hangar simulé. Aucun verrou initial ne retarde les spéciaux. Protégez les quatre témoins jusqu’à la révocation des autorisations copiées.',
    briefingEn: 'The Synth Guard returns at increased difficulty in the simulated hangar. No initial lock delays specials. Protect the four witnesses until copied authorizations are revoked.',
    event: 'La signature copiée est révoquée. Le Synth Enforcer reste sous votre autorisation permanente.',
    eventEn: 'The copied signature is revoked. Synth Enforcer remains under your permanent authorization.',
    opponentId: 'synth-guard', factionId: 'containment', stageId: 'xt192-endeavor-hangar'
  }
]);

export const XENO_TRIALS_NEW_CHARACTER_ROUTES_V245 = Object.freeze([royalGuard, razorClaws, boiler, ravager, heavy, enforcer]);
export const XENO_TRIALS_CHARACTER_ROUTES_V245 = Object.freeze([
  ...XENO_TRIALS_CHARACTER_ROUTES_V244, ...XENO_TRIALS_NEW_CHARACTER_ROUTES_V245
]);
export function normalizeXenoTrialsCharacterRouteClearsV245(value) {
  const cleared = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return cleared;
  for (const route of XENO_TRIALS_NEW_CHARACTER_ROUTES_V245) {
    if (!Object.hasOwn(value, route.id) || !Array.isArray(value[route.id])) continue;
    const ids = new Set(value[route.id].filter(id => typeof id === 'string')), prefix = [];
    for (const chapter of route.chapters) { if (!ids.has(chapter.id)) break; prefix.push(chapter.id); }
    if (prefix.length) cleared[route.id] = prefix;
  }
  return cleared;
}
export function getXenoTrialsCharacterRouteViewV245(id, modes) {
  const route = XENO_TRIALS_NEW_CHARACTER_ROUTES_V245.find(entry => entry.id === id);
  if (!route) return getXenoTrialsCharacterRouteViewV244(id, modes);
  const cleared = normalizeXenoTrialsCharacterRouteClearsV245(modes?.characterRoutesClearedV245)[id] || [];
  return { ...route, clearedCount: cleared.length, completed: cleared.length === route.chapters.length,
    nextChapterId: route.chapters[cleared.length]?.id ?? null,
    chapters: route.chapters.map((chapter, index) => ({ ...chapter, open: index <= cleared.length, cleared: index < cleared.length })) };
}
export function resolveXenoTrialsCharacterRouteChapterV245(id, modes) {
  const route = XENO_TRIALS_CHARACTER_ROUTES_V245.find(entry => entry.chapters.some(chapter => chapter.id === id));
  return route ? getXenoTrialsCharacterRouteViewV245(route.id, modes).chapters.find(chapter => chapter.id === id && chapter.open) || null : null;
}
