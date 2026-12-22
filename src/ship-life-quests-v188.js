// V188 spec 018 — life aboard (bible §8.2), the four recruits (§8.3) and Dr Navarre (§14.10), as crew quests appended
// last by crew-quests-v188.js. Titles, places and subjects come from the bible; evidence, lines, moments and values are
// [PROPOSÉ]. New here: a step can wait for its moment (`when` + `waitText`), so one thread runs across the campaign.
import { colonyTierV188 } from './colony-reconstruction-v188.js';
import { mainCampaignCompleteV188, queensConsequencesV188 } from './side-campaign-queens-v188.js';
import { enlistFirstPoolRecruitV188, recruitAboardV188, recruitBerthFreeV188 } from './crew-enlist-v188.js';

const t = text => { const cut = text.indexOf('|'); return Object.freeze({ fr: text.slice(0, cut), en: text.slice(cut + 1) }); };
const has = (save, ...ids) => ids.every(id => (save?.galaxy?.completedCampaignIds || []).includes(id));
const seen = (save, id) => (save?.storyCampaignV188?.cinematicsSeen || []).includes(id);
/** `held`: { when(save), text } — the step shows once `when` holds; until then the crew member says `text`. */
const step = (prompt, options, explain, held = null) => Object.freeze({ prompt: t(prompt), explain: t(explain),
  options: Object.freeze(options.map(([id, label, correct = false]) => Object.freeze({ id, label: t(label), correct }))),
  ...(held ? { when: held.when, waitText: typeof held.text === 'function' ? held.text : t(held.text) } : {}) });
const quest = data => Object.freeze({ kind: 'analysis', ...data, title: t(data.title), after: t(data.after), where: t(data.where),
  offer: t(data.offer), completion: t(data.completion), ...(data.doneNote ? { doneNote: t(data.doneNote) } : {}), steps: Object.freeze(data.steps) });

// —— « Repas de relève »: four people at the same service ——
export const SHIP_MESS_GUESTS_V188 = 4;
/** Crew members spoken to on the current day of the ship. */
export const messGuestsV188 = save => Object.values(save?.hub?.dialogueMemory?.entries || {}).filter(entry => entry?.lastDay > 0 && entry.lastDay === save?.clock?.day).length;
const TABLE = t('Mbaye : « Il me faut quatre couverts au même service. Parle à quatre membres de l’équipage dans la même journée de bord et je mets la table. »|Mbaye: "I need four plates at the same service. Talk to four members of the crew within the same ship’s day and I’ll lay the table."');
const meal = (ready, later) => { const wait = t(later); return { when: save => ready(save) && messGuestsV188(save) >= SHIP_MESS_GUESTS_V188, text: save => (ready(save) ? TABLE : wait) }; };

// —— « Écoute de nuit »: the `break` phase of the routines (13:00-14:00, npc-dialogue-v62.js) ——
export const SHIP_LISTEN_HOUR_V188 = 13;
const onBreak = save => { const hour = Number(save?.clock?.hour); return hour >= SHIP_LISTEN_HOUR_V188 && hour < SHIP_LISTEN_HOUR_V188 + 1; };
const LISTEN = { when: onBreak, text: 'Rook : « Pas maintenant, le pont est trop bruyant. À la relève de 13 heures, tout le monde coupe. Là, on entendra quelque chose. »|Rook: "Not now, the deck is too loud. At the 13:00 relief everyone shuts down. Then we’ll hear something."' };

const answers = list => list.map(([id, label]) => [id, label, true]); // the player decides: every answer is kept
const recruit = (serial, data) => quest({ ...data, enlist: serial,
  completion: data.completion, available: save => data.available(save) && (recruitAboardV188(save, serial) || recruitBerthFreeV188(save)) });

export const SHIP_LIFE_QUESTS_V188 = Object.freeze([
  quest({ id: 'ship-mess', crewId: 'crew-12-asha-mbaye', giver: 'Asha Mbaye', slot: 'life-mess', title: 'Repas de relève|Relief Meal', dailySteps: t('Mbaye : « Un service par jour, ça suffit. Laisse-les digérer. »|Mbaye: "One service a day is enough. Let them digest."'), after: 'Après le prologue|After the prologue',
    where: 'Asha Mbaye, au mess ou près des liaisons colonie.|Asha Mbaye, in the mess or near the colony liaison desk.',
    available: save => has(save, 'colony-c1'),
    offer: '« Depuis Cocyte, chacun mange debout, à son poste. Aide-moi à en asseoir quatre au même service. Une fois par étape, pas plus. »|"Since Cocyte everyone eats standing, at their station. Help me sit four of them down at the same service. Once per leg, no more."',
    steps: [
      step('Premier service. Velez compte les absents d’Echo-8 à voix basse. Kwan pousse son plateau vers elle. Personne ne parle. Que dis-tu ?|First service. Velez counts Echo-8’s missing under her breath. Kwan slides his tray towards her. Nobody speaks. What do you say?',
        answers([['names', '« Dis-nous leurs noms. »|"Tell us their names."'], ['eat', '« Mange. On monte les chercher. »|"Eat. We’re going up to get them."']]),
        'Velez pose sa cuillère. Elle répond, puis elle mange. Les trois autres restent jusqu’au bout du service.|Velez puts her spoon down. She answers, then she eats. The other three stay until the end of the service.', meal(() => true, '|')),
      step('Deuxième service, après QZ-18. Mbaye a posé une assiette de plus, « pour celui de la ferme 12 qu’on n’a pas rappelé ». Rook ne la quitte pas des yeux.|Second service, after QZ-18. Mbaye has laid one extra plate, "for the one at farm 12 nobody called back". Rook cannot look away from it.',
        answers([['leave', 'Laisser l’assiette à sa place.|Leave the plate where it is.'], ['share', 'La partager entre tous.|Share it between everyone.']]),
        'Mbaye hoche la tête. On ne débarrasse cette assiette qu’à la fin, ensemble.|Mbaye nods. That plate is cleared last, together.', meal(save => has(save, 'special-archive-relay'), 'Mbaye : « Le prochain service attendra le retour de QZ-18. On n’aura pas les mêmes choses à se dire. »|Mbaye: "The next service can wait for the return from QZ-18. We won’t have the same things to say."')),
      step('Troisième service, après le complexe C-12. Mercer a de la résine sous les ongles. Okafor a compté les vivants deux fois. Quelqu’un rit, trop fort, et s’arrête.|Third service, after complex C-12. Mercer has resin under his nails. Okafor has counted the living twice. Someone laughs, too loud, and stops.',
        answers([['laugh', 'Rire aussi.|Laugh too.'], ['quiet', 'Laisser le silence.|Let the silence be.']]),
        'Le service dure une heure de plus que prévu. Personne ne regarde sa montre.|The service runs an hour longer than planned. Nobody looks at the clock.', meal(save => has(save, 'special-c12-horde'), 'Mbaye : « Plus tard. Quand vous serez revenus du C-12, si vous avez faim. »|Mbaye: "Later. When you’re back from C-12, if you’re hungry."')),
      step('Dernier service. La table est pleine. Vega, qui ne mange jamais avec l’équipage, demande s’il reste une place.|Last service. The table is full. Vega, who never eats with the crew, asks whether there is a seat left.',
        answers([['seat', 'Se serrer pour lui en faire une.|Squeeze up and make one.'], ['stand', 'Lui laisser la tienne et rester debout.|Give up yours and stand.']]),
        'On se serre. Les plateaux se touchent. Pour une fois, personne ne mange debout, ou presque.|Everyone squeezes up. The trays touch. For once nobody eats standing, or nearly.', meal(mainCampaignCompleteV188, 'Mbaye : « Le dernier service, ce sera quand tout ça sera fini. Je garde la table. »|Mbaye: "The last service will be when all this is over. I’m keeping the table."'))
    ],
    completion: 'REPAS DE RELÈVE · Le service du soir est inscrit au tableau du mess, avec une ligne pour les absents. Mbaye n’a plus besoin de demander.|RELIEF MEAL · The evening service is written on the mess board, with a line for the missing. Mbaye no longer has to ask.',
    reward: Object.freeze({ loyalty: 8, crewStress: -10 }), doneNote: 'Mess : le service du soir se prend à table, avec une ligne pour les absents.|Mess: the evening service is taken at the table, with a line for the missing.' }),

  quest({ id: 'ship-cryo', crewId: 'crew-10-david-8r', giver: 'DAVID-8R', slot: 'echo8-recording', title: 'Le casier vide|The Empty Locker', after: 'Après le code de quarantaine d’Asphodèle|After Asphodèle’s quarantine code',
    where: 'DAVID-8R, près de la baie cryo ; le casier ECHO-8 est au même pont.|DAVID-8R, near the cryo bay; the ECHO-8 locker is on the same deck.',
    available: save => seen(save, 'cin-02') || has(save, 'colony-c1'),
    offer: '« J’ai scellé ce casier. On m’a demandé de le vider, pas de l’oublier. Reprenons la chronologie d’Echo-8 à chaque fait établi. »|"I sealed that locker. I was asked to empty it, not to forget it. Let us go back over Echo-8’s timeline with each established fact."',
    steps: [
      step('Abordage de la station il y a trente et une heures, contact perdu à la sixième. À ton réveil, depuis combien d’heures Echo-8 se taisait-elle ?|The station was boarded thirty-one hours ago, contact lost at the sixth. When you woke, how many hours had Echo-8 been silent?',
        [['25', 'Vingt-cinq heures.|Twenty-five hours.', true], ['31', 'Trente et une heures.|Thirty-one hours.'], ['6', 'Six heures.|Six hours.']],
        'DAVID-8R : « Vingt-cinq. On a réveillé la relève avant de lancer une recherche. »|DAVID-8R: "Twenty-five. The relief was woken before a search was launched."'),
      step('Le registre de QZ-18 nomme le lieu qui a autorisé la priorité cargaison. Qu’est-ce que cela change pour ce casier ?|The QZ-18 register names the place that authorised the cargo priority. What does that change for this locker?',
        [['same', 'L’ordre vient de la station où Echo-8 a disparu.|The order came from the station where Echo-8 vanished.', true], ['none', 'Rien : ce sont deux affaires séparées.|Nothing: these are two separate matters.']],
        'DAVID-8R : « Asphodèle. Alors ils ne sont pas tombés sur la mauvaise station. On les y a envoyés. »|DAVID-8R: "Asphodèle. Then they did not stumble on the wrong station. They were sent there."',
        { when: save => seen(save, 'cin-20-rook') || has(save, 'station-s3'), text: 'DAVID-8R : « Il manque un fait. Je cherche qui a donné la priorité à la cargaison. Le relais QZ-18 le dira. »|DAVID-8R: "A fact is missing. I am looking for who gave priority to the cargo. Relay QZ-18 will tell."' }),
      step('Retour d’Asphodèle. Traits de craie sur les barricades, survivants enfermés du bon côté, plaque de Kessler dehors. Qu’a fait Echo-8 de ses six heures ?|Back from Asphodèle. Chalk strokes on the barricades, survivors shut in on the right side, Kessler’s tag outside. What did Echo-8 do with its six hours?',
        [['shield', 'Barricadé les survivants, puis sorti attirer les créatures.|Barricaded the survivors, then went out to draw the creatures away.', true], ['escape', 'Cherché une sortie pour elle seule.|Looked for a way out for itself.']],
        'DAVID-8R : « C’est ce que j’inscrirai. Pas "disparus". »|DAVID-8R: "That is what I shall write. Not \'missing\'."',
        { when: save => has(save, 'station-s3'), text: 'DAVID-8R : « La suite est à bord d’Asphodèle, au-delà du sas 3. Je garde le casier. »|DAVID-8R: "The rest is aboard Asphodèle, beyond airlock 3. I am keeping the locker."' })
    ],
    completion: 'LE CASIER VIDE · DAVID-8R grave une plaque neuve : « ECHO-8 — six heures tenues ». Le sceau jaune est retiré. Le casier n’est plus vide.|THE EMPTY LOCKER · DAVID-8R engraves a new plate: "ECHO-8 — six hours held". The yellow seal is removed. The locker is no longer empty.',
    reward: Object.freeze({ loyalty: 6, research: 2 }), doneNote: 'Casier ECHO-8 : « six heures tenues ». Le fil est clos.|ECHO-8 locker: "six hours held". The thread is closed.' }),

  quest({ id: 'ship-sensor', crewId: 'crew-06-rook', giver: 'Rook', slot: 'quest-flight-recorder', title: 'Écoute de nuit|Night Listening', after: 'Acte II|Act II',
    where: 'Rook, aux capteurs ou sur sa ronde. L’écoute se fait à la relève de 13 heures.|Rook, at the sensors or on patrol. Listening happens at the 13:00 relief.',
    available: save => has(save, 'special-archive-relay'), watchHour: SHIP_LISTEN_HOUR_V188,
    offer: '« Les relais QZ rejouent ce qu’ils ont retenu, tout bas, quand la bande se libère. Il faut écouter quand le bord se tait. Il me faut une deuxième paire d’oreilles. »|"The QZ relays replay what they held back, very low, when the band clears. You have to listen when the ship goes quiet. I need a second pair of ears."',
    steps: [
      step('Premier fragment, voix d’homme : « …ferme 12, on est quatre, la petite a de la fièvre, ici Mateus Lindqvist, je répète… » Coupé. Que note-t-on ?|First fragment, a man’s voice: "…farm 12, there are four of us, the little one has a fever, this is Mateus Lindqvist, I repeat…" Cut. What do we write down?',
        [['name', 'Mateus Lindqvist, ferme 12, quatre personnes.|Mateus Lindqvist, farm 12, four people.', true], ['noise', 'Un bruit de bande : rien d’exploitable.|Band noise: nothing usable.']],
        'Rook : « Un nom. On continue. »|Rook: "One name. Keep going."', LISTEN),
      step('Deuxième fragment : une femme dicte une liste de médicaments, calmement, puis « signé Ines Aubertin, infirmière du hameau de la balise ». L’en-tête du relais dit : ACCUSÉ DE RÉCEPTION ENVOYÉ.|Second fragment: a woman calmly dictates a list of medicines, then "signed Ines Aubertin, nurse at the beacon hamlet". The relay header says: ACKNOWLEDGEMENT SENT.',
        [['lied', 'Le relais a accusé réception sans transmettre l’appel.|The relay acknowledged the call without passing it on.', true], ['answered', 'Quelqu’un lui a donc répondu.|So someone did answer her.']],
        'Rook : « Elle a cru qu’on arrivait. Marque son nom en entier. »|Rook: "She thought we were on our way. Write her name in full."', LISTEN),
      step('Troisième fragment : pas de voix. Trois coups, une pause, trois coups, contre une coque. Puis un enfant : « C’est Teo. Je fais comme papa a dit. »|Third fragment: no voice. Three knocks, a pause, three knocks, against a hull. Then a child: "It’s Teo. I’m doing what dad said."',
        [['teo', 'Teo, prénom seul, à rapprocher de la ferme 12.|Teo, first name only, to be checked against farm 12.', true], ['guess', 'Teo Lindqvist : c’est forcément son fils.|Teo Lindqvist: he must be the son.']],
        'Rook : « On écrit ce qu’on a entendu, pas ce qu’on espère. » Il laisse la bande ouverte.|Rook: "We write what we heard, not what we hope." He leaves the band open.', LISTEN)
    ],
    completion: 'ÉCOUTE DE NUIT · Trois noms rejoignent la liste d’Asha Mbaye : Mateus Lindqvist, Ines Aubertin, Teo. En face de chacun : « appel retenu », pas « disparu ».|NIGHT LISTENING · Three names join Asha Mbaye’s list: Mateus Lindqvist, Ines Aubertin, Teo. Beside each: "call held", not "missing".',
    reward: Object.freeze({ loyalty: 6, research: 3 }), doneNote: 'Les noms de Port-Méridien : Mateus Lindqvist, Ines Aubertin et Teo ajoutés à la liste.|The names of Port-Méridien: Mateus Lindqvist, Ines Aubertin and Teo added to the list.' }),

  quest({ id: 'ship-armory', crewId: 'crew-14-echo-a', giver: 'ECHO-A', slot: 'life-armory', title: 'Inventaire contradictoire|Contradictory Inventory', after: 'Après le prologue|After the prologue',
    where: 'ECHO-A, près de l’armurerie ou sur sa ronde.|ECHO-A, near the armoury or on his rounds.',
    available: save => has(save, 'colony-c1'),
    offer: '« Le registre et les râteliers ne disent pas la même chose. L’un des deux ment. Je préférerais que ce soit un humain qui conclue. »|"The ledger and the racks do not say the same thing. One of the two is lying. I would rather a human drew the conclusion."',
    steps: [
      step('Registre : quarante chargeurs sortis cette semaine. Râteliers : tous pleins, scellés d’origine, poussière intacte. Où est l’erreur ?|Ledger: forty magazines drawn this week. Racks: all full, factory seals, dust undisturbed. Where is the error?',
        [['ledger', 'Dans le registre : rien n’est sorti des râteliers.|In the ledger: nothing left the racks.', true], ['racks', 'Dans les râteliers : on les a remplis en cachette.|In the racks: someone refilled them in secret.']],
        'ECHO-A : « La poussière ne se remet pas en place. »|ECHO-A: "Dust does not settle back."'),
      step('La sortie est au nom d’ECHO-8, validée par le badge de l’équipe. L’heure : une heure après la perte de contact. Que prouve le badge ?|The withdrawal is in ECHO-8’s name, validated with the team’s badge. The time: one hour after contact was lost. What does the badge prove?',
        [['right', 'Qu’un droit d’accès a servi. Pas qui s’en est servi.|That an access right was used. Not who used it.', true], ['team', 'Qu’Echo-8 est revenue s’armer.|That Echo-8 came back to arm itself.']],
        'ECHO-A : « Un accès n’est pas une personne. Je retiens cette règle. »|ECHO-A: "An access is not a person. I shall keep that rule."'),
      step('L’écriture n’a pas d’opérateur. Son motif : CLÔTURE AUTOMATIQUE DE DOTATION, et une demande de réassort envoyée dans la même seconde. Que s’est-il passé ?|The entry has no operator. Its reason: AUTOMATIC CLOSURE OF ISSUE, and a restocking request sent within the same second. What happened?',
        [['closed', 'La gestion a soldé le compte d’Echo-8 dès son silence, sans attendre de recherches.|The accounting closed Echo-8’s account as soon as it fell silent, before any search.', true], ['thief', 'Un voleur a maquillé son butin.|A thief covered up his loot.']],
        'ECHO-A : « Personne n’a volé. On les a rayés d’une colonne. »|ECHO-A: "Nobody stole anything. They were struck off a column."')
    ],
    completion: 'INVENTAIRE CONTRADICTOIRE · L’écriture est annulée, la dotation d’Echo-8 rouverte. Méthode à garder pour la suite : comparer deux traces, dater, ne nommer que ce qui est prouvé.|CONTRADICTORY INVENTORY · The entry is cancelled, Echo-8’s issue reopened. A method worth keeping: compare two traces, date them, name only what is proven.',
    completionFor: save => (save?.player?.originV188 === 'origin-14' ? t('« Quelqu’un a pris sur le registre, pas dans les râteliers », dis-tu avant ECHO-A. Il attend la suite. « L’habitude. » L’écriture est annulée, la dotation d’Echo-8 rouverte.|"Someone stole from the ledger, not the racks," you say before ECHO-A does. He waits for the rest. "Habit." The entry is cancelled, Echo-8’s issue reopened.') : null),
    reward: Object.freeze({ loyalty: 6, research: 2 }), doneNote: 'Armurerie : la dotation d’Echo-8 avait été soldée une heure après son silence, sans opérateur.|Armoury: Echo-8’s issue had been closed one hour after it fell silent, with no operator.' }),

  quest({ id: 'ship-vehicle', crewId: 'crew-16-cal-mercer', giver: 'Cal Mercer', slot: 'life-plates', title: 'Les plaques du M577|The M577’s Tags', after: 'Après le convoi du M577|After the M577 convoy',
    where: 'Cal Mercer, à la baie véhicules (pont industriel).|Cal Mercer, in the vehicle bay (industrial deck).',
    available: save => has(save, 'special-apc-convoy'),
    offer: '« En démontant le plancher, j’ai trouvé ça, glissé derrière un longeron. Pas tombé : glissé. Une plaque. Pas à nous. »|"I was lifting the floor and found this tucked behind a rail. Not dropped: tucked. A tag. Not one of ours."',
    steps: [
      step('Plaque : A. DELORME, conducteur. Le longeron porte un numéro de série repeint ; dessous, un autre numéro d’unité. D’où vient le blindé ?|Tag: A. DELORME, driver. The rail bears a repainted serial number; beneath it, another unit’s number. Where does the vehicle come from?',
        [['refit', 'D’une autre unité, reversé et repeint pour le Tantalus.|From another unit, handed over and repainted for the Tantalus.', true], ['new', 'D’usine : la plaque appartient à un ouvrier.|From the factory: the tag belongs to a worker.']],
        'Mercer : « On m’a livré un blindé "neuf". Il avait déjà eu un équipage. »|Mercer: "They delivered me a \'new\' vehicle. It had already had a crew."'),
      step('Au dos, gravé à la pointe : « 3 sortis. 1 resté pour tenir la rampe. » Qui a glissé la plaque ?|On the back, scratched with a point: "3 out. 1 stayed to hold the ramp." Who tucked the tag there?',
        [['crew', 'L’un des trois : on ne grave pas ça pour soi.|One of the three: you don’t scratch that about yourself.', true], ['driver', 'Delorme, avant de partir.|Delorme, before leaving.']],
        'Mercer se tait un moment. « Alors c’est Delorme qui tenait la rampe. »|Mercer says nothing for a moment. "So Delorme was holding the ramp."'),
      step('Que fait-on de la plaque ?|What do we do with the tag?',
        answers([['rail', 'La remettre derrière le longeron, là où ils l’ont voulue.|Put it back behind the rail, where they wanted it.'], ['register', 'La confier au registre des pertes de Noor Okafor.|Give it to Noor Okafor’s register of losses.'], ['ramp', 'La fixer au-dessus de la rampe, visible.|Fix it above the ramp, in plain sight.']]),
        'Mercer prend ses outils. « Je m’en occupe moi-même. »|Mercer picks up his tools. "I’ll see to it myself."')
    ],
    completion: 'LES PLAQUES DU M577 · Le blindé retrouve son premier équipage dans son carnet d’entretien : quatre noms demandés au dépôt, dont un d’avance, Delorme.|THE M577’S TAGS · The vehicle’s maintenance log gets its first crew back: four names requested from the depot, one already known, Delorme.',
    reward: Object.freeze({ loyalty: 8, crewStress: -4 }), doneNote: 'M577 : le premier équipage est inscrit au carnet, A. Delorme en tête.|M577: the first crew is entered in the log, A. Delorme first.' }),

  // —— Recruits (§8.3). Each one is brought to the player by the crew member who vouches for them. ——
  recruit(1, { id: 'recruit-rivet', crewId: 'crew-03-idris-kwan', giver: 'Mara Voss « RIVET »', slot: 'quest-register', title: 'Le même nom|The Same Name', after: 'Acte II, puis le premier abordage d’Asphodèle|Act II, then the first boarding of Asphodèle',
    where: 'Idris Kwan la présente (pont ingénierie).|Idris Kwan introduces her (engineering deck).',
    available: save => has(save, 'special-archive-relay', 'station-s1'),
    offer: 'Une soudeuse du chantier orbital attend derrière Kwan. « Voss, oui. Comme le contremaître de QZ-18. C’est ma famille. On dit qu’il a signé à 18:43. Donnez-moi les heures. »|A welder from the orbital yard is waiting behind Kwan. "Voss, yes. Like the foreman at QZ-18. He’s my family. They say he signed at 18:43. Give me the times."',
    steps: [
      step('Voss sort par l’escalier nord à 18:39 avec son équipe. À 18:43, son badge valide la priorité cargaison ; la caméra est masquée. Que peux-tu lui affirmer ?|Voss leaves by the north stairs at 18:39 with his team. At 18:43 his badge validates the cargo priority; the camera is covered. What can you state?',
        [['badge', 'Son badge a servi. Rien ne prouve que c’était lui.|His badge was used. Nothing proves it was him.', true], ['innocent', 'Il est innocent, c’est établi.|He is innocent, that is established.'], ['guilty', 'Il est revenu signer.|He came back to sign.']],
        'Mara Voss : « Merci de ne pas m’avoir dit ce que je voulais entendre. »|Mara Voss: "Thank you for not telling me what I wanted to hear."'),
      step('Elle pose un vieux règlement de chantier : « En évacuation, le contremaître laisse son badge au pupitre : badge posé, équipe comptée. » Que devient le badge de 18:39 ?|She puts down an old yard rulebook: "In an evacuation the foreman leaves his badge on the desk: badge down, team counted." What does the 18:39 badge become?',
        [['count', 'Le signe que toute son équipe était sortie.|The sign that his whole team was out.', true], ['mistake', 'Un oubli.|An oversight.']],
        'Mara Voss : « Il a fait ce qu’on nous apprend. Quelqu’un a ramassé le badge après. »|Mara Voss: "He did what we’re taught. Someone picked the badge up afterwards."')
    ],
    completion: 'LE MÊME NOM · Pièce de contexte jointe au dossier QZ17, hors décompte : le badge laissé par I. Voss disait « équipe comptée ». Mara Voss signe l’affectation à l’encre, nom complet.|THE SAME NAME · A piece of context joined to the QZ17 file, outside the count: the badge I. Voss left meant "team counted". Mara Voss signs on in ink, full name.',
    reward: Object.freeze({ research: 3 }), doneNote: 'Contexte QZ17 : chez Voss, un badge laissé au pupitre signifie « équipe comptée » (hors décompte).|QZ17 context: for Voss, a badge left on the desk means "team counted" (outside the count).' }),

  recruit(2, { id: 'recruit-suture', crewId: 'crew-04-noor-okafor', giver: 'Nadia Bensaïd « SUTURE »', slot: 'quest-tags', title: 'Pas de blessé sans extraction|No Casualty Without Extraction', after: 'Port-Méridien au palier « Rétablie »|Port-Méridien at the "Restored" tier',
    where: 'Noor Okafor la présente (infirmerie).|Noor Okafor introduces her (sickbay).',
    available: save => ['restored', 'autonomous', 'free'].includes(colonyTierV188(save?.colonyV188)),
    offer: '« Bensaïd. J’ai tenu un dispensaire seule pendant deux saisons, trop loin pour qu’on vienne. Votre colonie tient debout. Avant de monter, je veux savoir comment vous évacuez. »|"Bensaïd. I ran an aid post alone for two seasons, too far out for anyone to come. Your colony is on its feet. Before I come aboard, I want to know how you evacuate."',
    steps: [
      step('« Trois blessés, une seule place dans la navette, retour dans vingt minutes. Une fracture qui hurle, un choc qui se tait, un marin debout qui saigne peu. Qui part ? »|"Three casualties, one seat on the shuttle, back in twenty minutes. A fracture screaming, a shock going quiet, a sailor on his feet bleeding a little. Who goes?"',
        [['quiet', 'Celui qui se tait.|The one going quiet.', true], ['loud', 'Celui qui hurle.|The one screaming.'], ['standing', 'Celui qui tient debout.|The one on his feet.']],
        'Bensaïd : « Celui qui crie respire. »|Bensaïd: "The one who screams is breathing."'),
      step('« Et les deux autres ? »|"And the other two?"',
        [['stay', 'Quelqu’un reste avec eux jusqu’au second voyage.|Someone stays with them until the second trip.', true], ['alone', 'On leur laisse une radio.|We leave them a radio.']],
        'Bensaïd : « Voilà. Pas de blessé sans extraction. Et pas d’attente seul. »|Bensaïd: "There. No casualty without extraction. And no one waits alone."')
    ],
    completion: 'PAS DE BLESSÉ SANS EXTRACTION · Bensaïd affiche sa règle à l’infirmerie, sous le registre d’Okafor. Elle dort à bord ce soir.|NO CASUALTY WITHOUT EXTRACTION · Bensaïd pins her rule up in the sickbay, under Okafor’s register. She sleeps aboard tonight.',
    reward: Object.freeze({ crewStress: -6 }), doneNote: 'Infirmerie : la règle de Bensaïd est affichée. Personne n’attend seul.|Sickbay: Bensaïd’s rule is pinned up. No one waits alone.' }),

  recruit(3, { id: 'recruit-bastion', crewId: 'crew-12-asha-mbaye', giver: 'Jonas Reed « BASTION »', slot: 'quest-colonist-list', title: 'Sécurité embarquée|Shipboard Security', after: 'Acte II|Act II',
    where: 'Asha Mbaye le présente (liaison colonie).|Asha Mbaye introduces him (colony liaison).',
    available: save => has(save, 'special-archive-relay'),
    offer: '« Jonas Reed. J’ai gardé des soutes de cargo pendant six ans. J’ai lu le numéro de vos scellés dans le port. Je les ai convoyés. Je ne savais pas. Je veux le dire à quelqu’un qui écrit. »|"Jonas Reed. I guarded freighter holds for six years. I read your seal numbers down at the port. I escorted them. I didn’t know. I want to say it to someone who writes things down."',
    steps: [
      step('« Manifeste : filtres à air. Consigne : soute à quatre degrés, ronde doublée, ne rien toucher. » Qu’est-ce qui ne va pas ?|"Manifest: air filters. Orders: hold at four degrees, double rounds, touch nothing." What is wrong?',
        [['cold', 'On ne réfrigère pas des filtres à air.|Nobody chills air filters.', true], ['rounds', 'Les rondes : deux, c’est trop peu.|The rounds: two is not enough.']],
        'Reed : « J’ai posé la question une fois. On a doublé ma prime. Je n’ai plus demandé. »|Reed: "I asked once. They doubled my bonus. I didn’t ask again."'),
      step('« Scellés QZ17, posés à la station, contrôlés "transit vérifié". À l’arrivée, un seul était rompu. De l’intérieur, a dit le docker. J’ai signé "avarie de transport". » Que gardes-tu au dossier ?|"QZ17 seals, fitted at the station, stamped \'transit verified\'. On arrival, one was broken. From the inside, the docker said. I signed \'transport damage\'." What do you keep on file?',
        [['all', 'Tout, sa signature comprise.|All of it, his signature included.', true], ['protect', 'Tout, sauf sa signature.|All of it except his signature.']],
        'Reed : « C’est pour ça que je suis venu. »|Reed: "That’s why I came."')
    ],
    completion: 'SÉCURITÉ EMBARQUÉE · Témoignage signé, joint au dossier QZ17 hors décompte : des scellés tenus au froid, un scellé rompu de l’intérieur, une prime pour ne pas demander.|SHIPBOARD SECURITY · Signed statement, joined to the QZ17 file outside the count: seals kept cold, one broken from the inside, a bonus for not asking.',
    reward: Object.freeze({ research: 4 }), doneNote: 'Témoignage de Jonas Reed : scellés QZ17 convoyés au froid, un rompu de l’intérieur (hors décompte).|Jonas Reed’s statement: QZ17 seals escorted cold, one broken from the inside (outside the count).' }),

  recruit(4, { id: 'recruit-balise', crewId: 'crew-16-cal-mercer', giver: 'Jun Seo « BALISE »', slot: 'quest-route-map', title: 'Itinéraires terrestres|Ground Routes', after: 'Après le premier contact avec Port-Méridien|After first contact with Port-Méridien',
    where: 'Cal Mercer le présente (baie véhicules).|Cal Mercer introduces them (vehicle bay).',
    available: save => has(save, 'colony-c1'),
    offer: '« Jun Seo. Je balisais les convois avant que tout s’arrête. La route du sud, je la connais de nuit et sans phares. Si vous devez sortir des gens par là, il vaut mieux que je vous montre avant. »|"Jun Seo. I marked the convoy routes before everything stopped. I know the south road at night with no lights. If you have to get people out that way, I’d better show you first."',
    steps: [
      step('Trois tracés : le pont du dépôt, droit et découvert ; le gué, lent, sous les berges ; la crête, rapide, visible de partout. Un blindé chargé de civils prend…|Three routes: the depot bridge, straight and exposed; the ford, slow, below the banks; the ridge, fast, visible from everywhere. A vehicle full of civilians takes…',
        [['ford', 'Le gué : lent, mais couvert des deux côtés.|The ford: slow, but covered on both sides.', true], ['ridge', 'La crête : on ira plus vite.|The ridge: it will be quicker.'], ['bridge', 'Le pont : c’est le plus court.|The bridge: it is the shortest.']],
        'Seo : « Les gens rapides, je les ai retrouvés sur la crête. »|Seo: "The fast ones, I found them on the ridge."'),
      step('« Une balise tous les deux cents mètres, ou une à chaque virage ? »|"One marker every two hundred metres, or one at each bend?"',
        [['bend', 'À chaque virage : le conducteur lit la route, pas la distance.|At each bend: the driver reads the road, not the distance.', true], ['regular', 'Tous les deux cents mètres : c’est plus régulier.|Every two hundred metres: it is more regular.']],
        'Seo sourit pour la première fois. « Vous avez déjà conduit de nuit. »|Seo smiles for the first time. "You’ve driven at night before."')
    ],
    completion: 'ITINÉRAIRES TERRESTRES · Les virages de la route du sud sont balisés à basse lumière. Le véhicule escorté encaisse moins : −10 % de dégâts, dans toutes les missions de convoi.|GROUND ROUTES · The bends of the south road are marked in low light. The escorted vehicle takes less: −10% damage, in every convoy mission.',
    reward: Object.freeze({}), doneNote: 'Routes balisées par Jun Seo : véhicule escorté −10 % de dégâts.|Routes marked by Jun Seo: escorted vehicle −10% damage.' }),

  // —— §14.10: Dr Ilse Navarre asks for a berth ——
  quest({ id: 'recruit-navarre', crewId: 'crew-09-inez-harlow', giver: 'Dr Ilse Navarre', slot: 'seal-fragment', title: 'Une couchette pour Navarre|A Berth for Navarre', after: 'Après « La Saison des Reines », carnets retrouvés|After "The Season of Queens", notebooks recovered',
    where: 'Inez Harlow l’accompagne (laboratoire).|Inez Harlow is with her (laboratory).',
    available: save => queensConsequencesV188(save).navarreRecruitable,
    offer: 'Navarre tient ses carnets contre elle. « J’ai étudié ces lignées pendant que d’autres les vendaient. Je ne veux plus travailler pour qui me loge. Je voudrais travailler ici. »|Navarre holds her notebooks against her. "I studied those lineages while others sold them. I no longer want to work for whoever houses me. I would like to work here."',
    steps: [
      step('Elle pose une condition : tout ce qu’elle trouve est lu par l’équipage avant de quitter le bord. Que répond le Tantalus ?|She sets one condition: whatever she finds is read by the crew before it leaves the ship. What does the Tantalus answer?',
        answers([['aboard', 'Accordé. Une couchette au pont scientifique.|Granted. A berth on the science deck.'], ['ashore', 'La déposer à Port-Méridien, avec ses carnets et un laboratoire.|Set her down at Port-Méridien, with her notebooks and a laboratory.']]),
        'Navarre referme son carnet. « Alors on commence par relire. »|Navarre closes her notebook. "Then we start by reading it again."')
    ],
    completion: 'UNE COUCHETTE POUR NAVARRE · La décision est inscrite au registre du bord.|A BERTH FOR NAVARRE · The decision is entered in the ship’s register.',
    completionByAnswer: Object.freeze({ aboard: t('UNE COUCHETTE POUR NAVARRE · Navarre s’installe au pont scientifique : +1 recherche à chaque opération réussie.|A BERTH FOR NAVARRE · Navarre moves onto the science deck: +1 research with each successful operation.'),
      ashore: t('UNE COUCHETTE POUR NAVARRE · Navarre ouvre un laboratoire à Port-Méridien : deux volontaires la suivent.|A BERTH FOR NAVARRE · Navarre opens a laboratory at Port-Méridien: two volunteers follow her.') }),
    reward: Object.freeze({ loyalty: 4, populationByAnswer: Object.freeze({ ashore: 2 }) }) })
]);
/** The recruit a finished quest brings aboard (null for the others). */
export const enlistQuestRecruitV188 = (save, entry) => (entry?.enlist ? enlistFirstPoolRecruitV188(save, entry.enlist) : null);
