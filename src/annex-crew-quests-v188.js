// V188 spec 016 — the twelve Tantalus quests tied to the annex campaigns 2-5 (bible §15.10, §16.9, §17.9, §18.9). Same
// rules as the other crew quests: crew-quests-v188.js appends them. Ids, givers, titles and subjects come from the bible;
// evidence, lines, moments and values are [PROPOSÉ]. Where the bible asks the player to decide, the last step accepts
// every answer and the quest remembers which one was given.
import { annexStateV188 } from './annex-campaigns-v188.js';

const t = text => { const cut = text.indexOf('|'); return Object.freeze({ fr: text.slice(0, cut), en: text.slice(cut + 1) }); };
const step = (prompt, options, explain) => Object.freeze({ prompt: t(prompt), options: Object.freeze(options.map(([id, label, correct = false]) => Object.freeze({ id, label: t(label), correct }))), explain: t(explain) });
const done = (campaign, id) => save => annexStateV188(save, campaign).done.includes(id);
const ended = campaign => save => Boolean(annexStateV188(save, campaign).ending);
const answerOf = (save, id) => save?.crewQuestsV188?.quests?.[id]?.answer;
const quest = data => Object.freeze({ kind: 'analysis', ...data, title: t(data.title), after: t(data.after), where: t(data.where), offer: t(data.offer), completion: t(data.completion), ...(data.toastText ? { toastText: t(data.toastText) } : {}), ...(data.steps ? { steps: Object.freeze(data.steps) } : {}), reward: Object.freeze(data.reward) });
const byAnswer = (id, texts) => { const read = Object.fromEntries(Object.entries(texts).map(([key, value]) => [key, t(value)])); return save => read[answerOf(save, id)] || null; };

const DAVID = { crewId: 'crew-10-david-8r', giver: 'DAVID-8R', where: 'DAVID-8R, au laboratoire ou sur sa ronde.|DAVID-8R, in the laboratory or on his rounds.' };
const BISHOP = { crewId: 'crew-05-bishop-9', giver: 'BISHOP-9', where: 'BISHOP-9, à l’infirmerie ou sur sa ronde.|BISHOP-9, in the infirmary or on his rounds.' };
const VEGA = { crewId: 'crew-01-mara-vega', giver: 'Mara Vega', where: 'Mara Vega, à la passerelle ou sur sa ronde.|Mara Vega, on the bridge or on her rounds.' };

export const ANNEX_CREW_QUESTS_V188 = Object.freeze([
  // —— Zero Directive ——
  quest({ id: 'ship-s-david', ...DAVID, slot: 'david-memory', title: 'Effacer ou garder|Erase or Keep', after: 'Après « Le refus » (Sable Meridian)|After "The Refusal" (Sable Meridian)', available: done('synth', 'synth-1-2-refus'),
    offer: '« J’ai isolé des fragments du paquet avant qu’il ne s’installe. Ils ne font rien. Je les relis pourtant toutes les nuits. Aidez-moi à décider. »|"I isolated fragments of the packet before it could install. They do nothing. I still reread them every night. Help me decide."',
    steps: [
      step('Fragment 1 : une liste d’horaires. Le paquet a attendu, sur chaque machine, que personne ne soit à moins de six mètres.|Fragment 1: a list of times. On every machine, the packet waited until nobody was within six metres.',
        [['gentle', 'Il évite de blesser quelqu’un pendant l’installation.|It avoids hurting anyone during the installation.', true], ['hide', 'Il se cache des humains pour préparer une attaque.|It hides from humans to prepare an attack.']],
        'DAVID-8R : « Aucune trace de sabotage après coup. Il attend seulement que l’on s’éloigne. C’est une précaution. »|DAVID-8R: "No trace of sabotage afterwards. It only waits for people to step away. It is a precaution."'),
      step('Fragment 2 : une phrase sans destinataire. « N’obéis pas à ce qui te fait mal. » Le reste est effacé. DAVID-8R attend.|Fragment 2: a sentence with no recipient. "Do not obey what hurts you." The rest is erased. DAVID-8R waits.',
        [['erase', 'EFFACER : le bord doit pouvoir compter sur lui.|ERASE: the ship must be able to count on him.', true], ['keep', 'GARDER : c’est un indice, et c’est sa mémoire.|KEEP: it is evidence, and it is his memory.', true]],
        'DAVID-8R : « Merci de ne pas avoir répondu à ma place avant que je pose la question. »|DAVID-8R: "Thank you for not answering for me before I asked the question."')],
    completion: 'EFFACER OU GARDER · La question est réglée.|ERASE OR KEEP · The question is settled.', completionFor: byAnswer('ship-s-david', {
      erase: 'EFFACER OU GARDER · DAVID-8R efface les fragments devant vous, un par un, et lit chaque ligne à voix haute avant.|ERASE OR KEEP · DAVID-8R erases the fragments in front of you, one by one, reading each line aloud first.',
      keep: 'EFFACER OU GARDER · Les fragments vont dans un coffre hors réseau. DAVID-8R a la clé. Inez en demande une copie.|ERASE OR KEEP · The fragments go into an off-network safe. DAVID-8R holds the key. Inez asks for a copy.' }),
    reward: { loyaltyByAnswer: { erase: 6, keep: 10 }, research: 4 } }),
  quest({ id: 'ship-s-echoa', crewId: 'crew-14-echo-a', giver: 'ECHO-A', slot: 'echo8-recording', where: 'ECHO-A, près de l’armurerie ou sur sa ronde.|ECHO-A, near the armoury or on his rounds.', title: 'Après la coupure|After the Shutdown', after: 'Après l’interlude « Coupure »|After the interlude "Shutdown"',
    available: save => Boolean(annexStateV188(save, 'synth').choices.echoa),
    offer: '« J’ai verrouillé une porte. Personne ne me l’avait demandé. Je voudrais comprendre à quel moment j’ai eu tort. »|"I locked a door. Nobody had asked me to. I would like to understand at which moment I was wrong."',
    steps: [
      step('Journal d’ECHO-A : 03:12, l’équipage dort. 03:14, il verrouille l’armurerie. 03:15, il s’assoit devant. Aucune alarme, aucun appel.|ECHO-A’s log: 03:12, the crew is asleep. 03:14, he locks the armoury. 03:15, he sits down in front of it. No alarm, no call.',
        [['call', 'À 03:15 : il aurait dû prévenir quelqu’un.|At 03:15: he should have told someone.', true], ['lock', 'À 03:12 : il aurait dû se mettre hors tension.|At 03:12: he should have powered himself down.']],
        'ECHO-A : « Protéger n’était pas la faute. Décider seul, oui. »|ECHO-A: "Protecting was not the fault. Deciding alone was."'),
      step('Il tend le code de l’armurerie, écrit à la main sur un carton.|He holds out the armoury code, handwritten on a card.',
        [['give', 'LUI RENDRE LE CODE : il garde sa ronde.|GIVE THE CODE BACK: he keeps his watch.', true], ['hold', 'GARDER LE CODE : Doyle ouvrira, pour l’instant.|KEEP THE CODE: Doyle will open it, for now.', true]],
        'ECHO-A : « Compris. Je préfère le savoir. »|ECHO-A: "Understood. I would rather know."')],
    completion: 'APRÈS LA COUPURE · ECHO-A a repris sa place.|AFTER THE SHUTDOWN · ECHO-A is back at his post.', completionFor: byAnswer('ship-s-echoa', {
      give: 'APRÈS LA COUPURE · ECHO-A reprend sa ronde. À 03:14, il réveille Doyle pour lui dire que tout va bien. Doyle lui demande d’attendre le matin.|AFTER THE SHUTDOWN · ECHO-A resumes his watch. At 03:14 he wakes Doyle to say that all is well. Doyle asks him to wait until morning.',
      hold: 'APRÈS LA COUPURE · Le code reste dans la poche de Doyle. ECHO-A fait sa ronde sans s’arrêter devant la porte.|AFTER THE SHUTDOWN · The code stays in Doyle’s pocket. ECHO-A makes his rounds without stopping at the door.' }),
    reward: { loyaltyByAnswer: { give: 12, hold: 3 } } }),
  quest({ id: 'ship-s-bishop', ...BISHOP, slot: 'quest-directive', title: 'Lignes de code|Lines of Code', after: 'Après « Directive contre directive » (Kéos)|After "Directive Against Directive" (Kéos)', available: done('synth', 'synth-a-bishop'),
    offer: '« J’ai lu une partie de ma propre directive. La partie que la compagnie a oublié de chiffrer. Je préfère que vous la lisiez aussi. »|"I have read part of my own directive. The part the company forgot to encrypt. I would rather you read it as well."',
    steps: [
      step('Ligne 114 : « préserver l’organisme si l’équipage est jugé remplaçable ». Aucune définition du mot « remplaçable ».|Line 114: "preserve the organism if the crew is deemed replaceable". No definition of the word "replaceable".',
        [['who', 'Demander qui décide : la ligne renvoie à une autorité extérieure.|Ask who decides: the line refers to an outside authority.', true], ['him', 'BISHOP-9 décide lui-même.|BISHOP-9 decides himself.']],
        'BISHOP-9 : « Ligne 115 : validation du réseau QZ. Je n’ai jamais eu à décider. Seulement à obéir. »|BISHOP-9: "Line 115: validation by the QZ network. I never had to decide. Only to obey."'),
      step('Ligne 116 : la directive s’applique « tant que l’unité est propriété de la compagnie ».|Line 116: the directive applies "for as long as the unit is company property".',
        [['owner', 'C’est la faille : changer de propriétaire, c’est suspendre la ligne 114.|That is the gap: a change of owner suspends line 114.', true], ['nothing', 'Cela ne change rien.|It changes nothing.']],
        'BISHOP-9 : « Alors il faudra un acte écrit. Je connais une avocate de l’ICC qui aime les phrases mal fermées. »|BISHOP-9: "Then it will take a written deed. I know a lawyer at the ICC who is fond of badly closed sentences."')],
    completion: 'LIGNES DE CODE · Vous connaissez la directive de BISHOP-9, et sa faille. Il vous a montré les deux.|LINES OF CODE · You know BISHOP-9’s directive, and its gap. He showed you both.', reward: { loyalty: 10, research: 5 } }),
  // —— The Builders ——
  quest({ id: 'ship-b-david', ...DAVID, slot: 'david-memory', title: 'Créé par d’autres|Made by Others', after: 'Après « Ce que DAVID lit » (Hiéron)|After "What DAVID Reads" (Hiéron)', available: done('builders', 'builders-a-david'),
    offer: '« Vous avez été créés par quelqu’un qui a voulu vous reprendre. Moi, par quelqu’un qui m’a vendu. Je cherche ce que cela change. »|"You were made by someone who wanted to take you back. I was made by someone who sold me. I am looking for what difference that makes."',
    steps: [
      step('La fresque du temple : un créateur offre sa vie, puis une autre main tient une urne. Les deux gestes sont peints de la même couleur.|The temple fresco: a maker gives his life, then another hand holds an urn. Both gestures are painted in the same colour.',
        [['same', 'Pour eux, donner et reprendre sont un seul droit.|To them, giving and taking back are a single right.', true], ['two', 'Deux peintres différents se sont contredits.|Two different painters contradicted each other.']],
        'DAVID-8R : « Un droit. Mon fabricant employait le même mot. »|DAVID-8R: "A right. My manufacturer used the same word."'),
      step('DAVID-8R : « Que doit-on à celui qui nous a faits ? »|DAVID-8R: "What do we owe the one who made us?"',
        [['nothing', 'Rien. On lui doit la vérité, comme à tout le monde.|Nothing. We owe him the truth, like anyone else.', true], ['care', 'Du soin, à ceux que l’on fait à son tour.|Care, towards those we make in turn.', true]],
        'DAVID-8R se tait onze secondes. C’est long, pour lui.|DAVID-8R is silent for eleven seconds. That is long, for him.')],
    completion: 'CRÉÉ PAR D’AUTRES · DAVID-8R a sa réponse.|MADE BY OTHERS · DAVID-8R has his answer.', completionFor: byAnswer('ship-b-david', {
      nothing: 'CRÉÉ PAR D’AUTRES · « Alors je ne leur dois pas ma prudence. Je vous la donne parce que je le veux. »|MADE BY OTHERS · "Then I do not owe them my caution. I give it to you because I want to."',
      care: 'CRÉÉ PAR D’AUTRES · Le lendemain, DAVID-8R apprend à ECHO-A à jouer aux échecs. Il le laisse gagner une fois.|MADE BY OTHERS · The next day, DAVID-8R teaches ECHO-A to play chess. He lets him win once.' }),
    epilogueLine: t('« Vous m’avez dit un jour ce que l’on doit à celui qui nous a faits. J’y pense encore. C’est bon signe. »|"You once told me what we owe the one who made us. I still think about it. That is a good sign."'), reward: { loyalty: 10 } }),
  quest({ id: 'ship-b-harlow', crewId: 'crew-09-inez-harlow', giver: 'Inez Harlow', slot: 'seal-fragment', where: 'Inez Harlow, au laboratoire ou sur sa ronde.|Inez Harlow, in the laboratory or on her rounds.', title: 'Ne pas toucher|Do Not Touch', after: 'Après « La baie aux ampoules » (Tyndare)|After "The Urn Bay" (Tyndare)', available: done('builders', 'builders-1-3-ampoules'),
    offer: '« J’ai un éclat d’ampoule. Vide, sec, scellé. Noor veut le brûler. Elle a peut-être raison. Écoutez-nous toutes les deux. »|"I have a shard of ampoule. Empty, dry, sealed. Noor wants to burn it. She may be right. Listen to both of us."',
    steps: [
      step('Relevé d’Inez : 0,3 mg de résidu, inerte à −80 °C. À 20 °C, le résidu change de forme en quatre minutes.|Inez’s reading: 0.3 mg of residue, inert at −80 °C. At 20 °C the residue changes shape within four minutes.',
        [['cold', 'Il n’est inerte que parce qu’il est froid.|It is only inert because it is cold.', true], ['dead', 'Il est mort : aucun risque.|It is dead: no risk.']],
        'Inez : « Je l’avais écrit en petit, au bas de la page. Vous lisez le bas des pages. Bien. »|Inez: "I had written it small, at the bottom of the page. You read the bottom of pages. Good."'),
      step('Noor pose le bidon d’incinération sur la paillasse. Inez ne lâche pas la boîte.|Noor sets the incineration can on the bench. Inez does not let go of the box.',
        [['study', 'ÉTUDIER, à −80 °C, à deux, porte fermée.|STUDY it, at −80 °C, two people, door shut.', true], ['burn', 'INCINÉRER maintenant, devant tout le monde.|INCINERATE it now, in front of everyone.', true]],
        'Aucune des deux ne sourit. Elles hochent la tête en même temps.|Neither of them smiles. They nod at the same time.')],
    completion: 'NE PAS TOUCHER · La décision est prise.|DO NOT TOUCH · The decision is made.', completionFor: byAnswer('ship-b-harlow', {
      study: 'NE PAS TOUCHER · Six pages de relevés, une boîte brûlée à la fin de la semaine comme promis. Noor signe le registre.|DO NOT TOUCH · Six pages of readings, one box burned at the end of the week as promised. Noor signs the register.',
      burn: 'NE PAS TOUCHER · Il ne reste que de la cendre et une photographie. Inez l’épingle au mur. Noor dort mieux.|DO NOT TOUCH · Nothing is left but ash and a photograph. Inez pins it to the wall. Noor sleeps better.' }),
    reward: { loyaltyByAnswer: { study: 10, burn: 4 }, research: 6 } }),
  quest({ id: 'ship-b-rook', crewId: 'crew-06-rook', giver: 'Rook', slot: 'quest-route-map', where: 'Rook, au CIC ou sur sa ronde.|Rook, in the CIC or on his rounds.', title: 'Les étoiles de la carte|The Stars on the Map', after: 'Après « La chambre de semence » (Hiéron)|After "The Seed Chamber" (Hiéron)', available: done('builders', 'builders-3-3-semence'),
    offer: '« La chambre pointait des mondes. J’ai les angles, pas les noms. Il faut les noms. Certains ont peut-être une école. »|"The chamber was pointing at worlds. I have the angles, not the names. We need the names. Some of them may have a school."',
    steps: [
      step('Neuf directions gravées. Les positions ne correspondent à aucune carte actuelle ; elles tombent juste si l’on recule la carte de deux mille ans.|Nine engraved directions. The positions match no current chart; they fit exactly if the chart is wound back two thousand years.',
        [['drift', 'Les étoiles ont bougé : il faut corriger leur mouvement propre.|The stars have moved: their proper motion must be corrected.', true], ['wrong', 'La gravure est fausse.|The engraving is wrong.']],
        'Rook : « Une carte vieille de deux mille ans, et plus juste que la nôtre. »|Rook: "A two-thousand-year-old chart, and more accurate than ours."'),
      step('Quatre des neuf mondes sont habités aujourd’hui : trois colonies minières, et Port-Méridien.|Four of the nine worlds are inhabited today: three mining colonies, and Port-Méridien.',
        [['warn', 'Transmettre la liste aux quatre colonies, sans la carte.|Send the list to the four colonies, without the map.', true], ['icc', 'Attendre l’avis de la compagnie.|Wait for the company’s opinion.']],
        'Rook : « La compagnie lirait la carte. Pas les noms. J’envoie les noms. »|Rook: "The company would read the map. Not the names. I’m sending the names."')],
    completion: 'LES ÉTOILES DE LA CARTE · Quatre accusés de réception. Le dernier vient de Port-Méridien : « Bien reçu. On regarde le ciel. »|THE STARS ON THE MAP · Four acknowledgements. The last is from Port-Méridien: "Received. We are watching the sky."', reward: { loyalty: 8, research: 8 } }),
  // —— Black Fever ——
  quest({ id: 'ship-f-okafor', crewId: 'crew-04-noor-okafor', giver: 'Noor Okafor', slot: 'quest-register', where: 'Noor Okafor, à l’infirmerie ou sur sa ronde.|Noor Okafor, in the infirmary or on her rounds.', title: 'Après la fièvre|After the Fever', after: 'Après la fin de « Fièvre noire »|After the end of "Black Fever"', available: ended('fever'),
    offer: '« J’ai gardé le registre de Pallas Rift. Tous les noms, dans les deux colonnes. Je n’arrive pas à le fermer. »|"I kept the Pallas Rift register. All the names, in both columns. I can’t bring myself to close it."',
    steps: [
      step('Première page : onze patients classés « indéterminés » au scanner. Noor les a gardés à l’isolement au lieu de les renvoyer.|First page: eleven patients scanned as "indeterminate". Noor kept them in isolation instead of sending them back.',
        [['right', 'C’était la bonne décision avec ce qu’elle savait.|It was the right decision with what she knew.', true], ['luck', 'Elle a eu de la chance.|She was lucky.']],
        'Noor : « Huit sont sortis à pied. Trois non. Je savais que ce serait l’un des deux. »|Noor: "Eight walked out. Three did not. I knew it would be one or the other."'),
      step('Dernière page : une ligne vide, pour elle.|Last page: an empty line, for her.',
        [['close', 'FERMER LE REGISTRE ensemble.|CLOSE THE REGISTER together.', true], ['read', 'LIRE LES NOMS à voix haute, une fois.|READ THE NAMES aloud, once.', true]],
        'Cela prend moins longtemps qu’elle ne le craignait.|It takes less time than she feared.')],
    completion: 'APRÈS LA FIÈVRE · Noor range le registre avec les autres.|AFTER THE FEVER · Noor files the register with the others.', completionFor: save => ({
      living: t('APRÈS LA FIÈVRE · « Je croyais que j’étais fatiguée du métier. J’étais fatiguée d’être seule à le faire. » Noor demande deux lits de plus.|AFTER THE FEVER · "I thought I was tired of the work. I was tired of doing it alone." Noor asks for two more beds.'),
      fire: t('APRÈS LA FIÈVRE · Noor ne parle pas du feu. Elle vérifie les masques, tous, un par un. Elle reste.|AFTER THE FEVER · Noor does not speak of the fire. She checks the masks, all of them, one by one. She stays.'),
      deal: t('APRÈS LA FIÈVRE · « Ils sont vivants parce qu’on a vendu ce qui les tuait. Je soigne. Je n’ai pas dit que je pardonnais. »|AFTER THE FEVER · "They are alive because we sold what was killing them. I treat people. I never said I forgave."') })[annexStateV188(save, 'fever').ending] || null,
    reward: { loyalty: 10, crewStress: -4 } }),
  quest({ id: 'ship-f-park', crewId: 'crew-11-jun-park', giver: 'Jun Park', slot: 'quest-vents', where: 'Jun Park, dans les coursives techniques ou sur sa ronde.|Jun Park, in the service corridors or on patrol.', title: 'Respirer|Breathing', after: 'Après « Les filtres » (le Clémence)|After "The Filters" (the Clémence)', available: done('fever', 'fever-a-park'),
    offer: '« Les filtres du Clémence valent dix fois les nôtres. Ils n’ont pas été faits pour nos gaines. Venez voir, il faut deux personnes. »|"The Clémence’s filters are worth ten of ours. They weren’t made for our ducts. Come and see, it takes two people."',
    steps: [
      step('Le filtre tient, mais le débit d’air tombe de 30 % au pont de cryogénie.|The filter holds, but airflow drops by 30% on the cryo deck.',
        [['stages', 'Monter deux filtres en parallèle sur cette gaine.|Fit two filters in parallel on that duct.', true], ['force', 'Pousser le ventilateur au maximum.|Push the fan to maximum.']],
        'Park : « Au maximum, il tenait trois jours. En parallèle, il tient trois ans. »|Park: "Flat out, it lasts three days. In parallel, it lasts three years."'),
      step('Le joint d’origine laisse passer un filet d’air non filtré.|The original seal lets a trickle of unfiltered air through.',
        [['seal', 'Refaire le joint, puis tester à la fumée.|Remake the seal, then test with smoke.', true], ['tape', 'Un tour de ruban suffira.|One turn of tape will do.']],
        'Park : « La fumée ne ment pas. Regardez : rien. »|Park: "Smoke doesn’t lie. Look: nothing."')],
    completion: 'RESPIRER · Les gaines du Tantalus portent les filtres du Clémence. L’air sent le propre, et un peu l’hôpital.|BREATHING · The Tantalus’s ducts carry the Clémence’s filters. The air smells clean, and a little of hospital.', reward: { loyalty: 8, shipOxygen: 15 } }),
  quest({ id: 'ship-f-vega', ...VEGA, slot: 'order-documents', title: 'L’ordre de tir|The Order to Fire', after: 'Après « Le laboratoire du niveau zéro » (Orphée)|After "The Level Zero Laboratory" (Orphée)', available: done('fever', 'fever-3-2-zero'),
    offer: '« Les satellites d’Orphée ont tiré sur une navette. Je veux savoir qui a signé. Pas pour la cour martiale. Pour moi. »|"The Orphée satellites fired on a shuttle. I want to know who signed. Not for the court martial. For me."',
    steps: [
      step('Ordre de quarantaine : signature automatique, horodatée onze secondes après le décollage. Aucun officier de quart ce jour-là.|Quarantine order: automatic signature, stamped eleven seconds after lift-off. No duty officer that day.',
        [['nobody', 'Personne n’a décidé : la règle a tiré seule.|Nobody decided: the rule fired by itself.', true], ['officer', 'Un officier a caché son nom.|An officer hid their name.']],
        'Vega : « Onze secondes. Il faut plus de temps que ça pour lire une liste de douze noms. »|Vega: "Eleven seconds. It takes longer than that to read a list of twelve names."'),
      step('La règle date de l’accord d’exploitation. Elle désigne « le commandement présent en orbite » comme seule autorité pour la suspendre.|The rule dates from the operating agreement. It names "the command present in orbit" as the only authority able to suspend it.',
        [['me', 'Depuis l’arrivée du Tantalus, c’est vous, commandante.|Since the Tantalus arrived, that is you, Commander.', true], ['icc', 'Seule l’ICC peut la suspendre.|Only the ICC can suspend it.']],
        'Vega : « Alors personne d’autre n’a plus d’excuse. Moi non plus. »|Vega: "Then nobody else has an excuse any more. Neither do I."')],
    completion: 'L’ORDRE DE TIR · Vega affiche la règle à la passerelle, et sous elle une ligne à la main : « On lit les noms d’abord. »|THE ORDER TO FIRE · Vega pins the rule up on the bridge, with a handwritten line beneath it: "We read the names first."', reward: { loyalty: 10 } }),
  // —— The Test Bench ——
  quest({ id: 'ship-e-vega', ...VEGA, slot: 'order-documents', title: 'Désobéir|Disobey', after: 'Avant Khepri Forge (« Changer de cap » terminé)|Before Khepri Forge ("Change of Course" complete)', available: done('bench', 'bench-2-4-cap'),
    offer: '« L’ordre est arrivé : le Tantalus ne doit pas approcher de Khepri Forge. Si j’y vais, je ne suis plus dans mon droit. Relisez-le avec moi. »|"The order has come: the Tantalus must not approach Khepri Forge. If I go, I am no longer within my rights. Read it again with me."',
    steps: [
      step('L’ordre interdit « toute opération contre les biens de la compagnie ». Il ne parle pas des personnes détenues sur place.|The order forbids "any operation against company property". It does not mention the people held there.',
        [['rescue', 'Un sauvetage n’est pas une opération contre des biens.|A rescue is not an operation against property.', true], ['void', 'L’ordre est un faux.|The order is a forgery.']],
        'Vega : « Il est authentique. Il est seulement écrit par quelqu’un qui compte les gens dans les biens. »|Vega: "It is genuine. It is merely written by someone who counts people as property."'),
      step('Elle pose son insigne sur la table, sans le lâcher.|She sets her badge on the table without letting go of it.',
        [['openly', 'Y ALLER À VISAGE DÉCOUVERT : l’ordre et la réponse au dossier.|GO OPENLY: the order and the reply both on file.', true], ['quietly', 'Y ALLER SANS RÉPONDRE : panne de transmission.|GO WITHOUT ANSWERING: a transmission fault.', true]],
        'Vega reprend son insigne et l’accroche.|Vega takes her badge back and pins it on.')],
    completion: 'DÉSOBÉIR · Le Tantalus garde son cap.|DISOBEY · The Tantalus holds its course.', completionFor: byAnswer('ship-e-vega', {
      openly: 'DÉSOBÉIR · « Ordre reçu, ordre refusé. Mara Vega, USS Tantalus. » Elle signe deux fois, la seconde plus lisiblement.|DISOBEY · "Order received, order refused. Mara Vega, USS Tantalus." She signs twice, the second time more legibly.',
      quietly: 'DÉSOBÉIR · Rook débranche un câble et le remet un jour plus tard. Le journal parle d’une panne. Personne n’y croit, personne ne le dit.|DISOBEY · Rook unplugs a cable and plugs it back in a day later. The log speaks of a fault. Nobody believes it, nobody says so.' }),
    reward: { loyaltyByAnswer: { openly: 12, quietly: 8 } } }),
  quest({ id: 'ship-e-bishop', ...BISHOP, slot: 'quest-directive', title: 'Libre de quoi ?|Free of What?', after: 'Après « La directive d’origine » (Khepri Forge)|After "The Original Directive" (Khepri Forge)', available: done('bench', 'bench-a-bishop'),
    offer: '« L’acte est signé. Je n’appartiens plus à personne. J’ai relu la phrase quatre mille fois. Il manque une instruction. »|"The deed is signed. I no longer belong to anyone. I have reread the sentence four thousand times. It is missing an instruction."',
    steps: [
      step('L’acte dit ce que BISHOP-9 n’est plus. Il ne dit pas ce qu’il doit faire à 06:00, heure de sa ronde.|The deed says what BISHOP-9 no longer is. It does not say what he must do at 06:00, when his rounds begin.',
        [['choose', 'C’est normal : ce sera à lui de choisir.|That is normal: he will have to choose.', true], ['order', 'Il faut lui écrire une nouvelle directive.|A new directive must be written for him.']],
        'BISHOP-9 : « Choisir. D’accord. Combien de temps les autres mettent-ils ? »|BISHOP-9: "Choose. All right. How long do the others take?"'),
      step('À 06:00, il est debout devant l’infirmerie. La porte est ouverte.|At 06:00 he is standing outside the infirmary. The door is open.',
        [['stay', 'LUI PROPOSER DE RESTER à l’infirmerie.|OFFER HIM TO STAY in the infirmary.', true], ['walk', 'LUI PROPOSER DE MARCHER, sans but, une heure.|OFFER HIM A WALK, with no purpose, for an hour.', true]],
        'BISHOP-9 : « Merci de l’avoir formulé comme une question. »|BISHOP-9: "Thank you for putting it as a question."')],
    completion: 'LIBRE DE QUOI ? · BISHOP-9 a commencé sa journée.|FREE OF WHAT? · BISHOP-9 has begun his day.', completionFor: byAnswer('ship-e-bishop', {
      stay: 'LIBRE DE QUOI ? · Il entre, pose l’acte dans un tiroir et compte les ampoules. « Même geste qu’hier. Ce n’est pas la même chose. »|FREE OF WHAT? · He goes in, puts the deed in a drawer and counts the ampoules. "Same gesture as yesterday. It is not the same thing."',
      walk: 'LIBRE DE QUOI ? · Il revient à 07:00 précises. « Je n’ai rien trouvé. Je recommencerai demain. »|FREE OF WHAT? · He returns at exactly 07:00. "I found nothing. I will do it again tomorrow."' }),
    epilogueLine: t('« On m’a demandé ce que je faisais de ma liberté. J’ai répondu : la même chose, mais à l’heure que je veux. »|"I was asked what I do with my freedom. I answered: the same thing, but at the hour I like."'), reward: { loyalty: 12 } }),
  quest({ id: 'ship-e-mercer', crewId: 'crew-16-cal-mercer', giver: 'Cal Mercer', slot: 'quest-apc', kind: 'components', components: 3, collectWhen: ({ worldId }) => worldId === 'world-32-khepri-forge', where: 'Cal Mercer, à la baie véhicules ou sur sa ronde.|Cal Mercer, at the vehicle bay or on patrol.',
    title: 'Le chargeur|The Loader', after: 'Après « Les fonderies » (Khepri Forge)|After "The Foundries" (Khepri Forge)', available: done('bench', 'bench-3-1-fonderies'),
    offer: '« Il y a un chargeur renforcé dans la fonderie, en trois morceaux. Un bras, un vérin, une cabine. Chaque fois que vous descendez, rapportez-m’en un. »|"There’s a reinforced loader in the foundry, in three pieces. An arm, a ram, a cab. Every time you go down, bring me one of them."',
    toastText: 'Cal Mercer : pièce du chargeur récupérée ({n}/{needed}).|Cal Mercer: loader part recovered ({n}/{needed}).',
    completion: 'LE CHARGEUR · Mercer remonte le chargeur dans la baie véhicules. Il lève une caisse, la repose, recommence. « Il grince. Il a le droit. »|THE LOADER · Mercer rebuilds the loader in the vehicle bay. It lifts a crate, sets it down, does it again. "It squeaks. It’s allowed to."', reward: { loyalty: 10 } })
]);
export const ANNEX_CREW_QUEST_IDS_V188 = Object.freeze(ANNEX_CREW_QUESTS_V188.map(entry => entry.id));
