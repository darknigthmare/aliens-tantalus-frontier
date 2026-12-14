import { routeReading as bout } from './xeno-trials-character-route-series.js';

const roster = 'src/xeno-trials-data-v96.js', poses = 'src/xeno-trials-user-admissions-v105.js';
const duel = { timeLimitSeconds: 60 };
const sprint = { timeLimitSeconds: 30 };
const long = { timeLimitSeconds: 99 };
const close = { ...duel, noSpecial: true };
const quick = { ...sprint, noSpecial: true };
const lock = { timeLimitSeconds: 75, specialLockSeconds: 20 };
const rush = { ...sprint, specialLockSeconds: 20 };
const hold = { ...sprint, goal: 'survive' };
const silent = { ...hold, noSpecial: true };
const late = { ...hold, specialLockSeconds: 20 };
const lockedHold = { ...duel, goal: 'survive', specialLockSeconds: 20 };
const fragile = { ...quick, initialHp: 1 };
const sudden = { ...close, initialHp: 1 };

export function relayC(record) {
  return [
    record({
      id: 'armored-reef-stalker', fighterId: 'armored-reef-stalker', source: roster, sourceWork: 'Reef Stalker — variante blindée',
      label: ['Récif · Marée basse', 'Reef · Low Tide'], channel: ['Eaux de cale', 'Bilge water'],
      prologue: ['La navette vient de repartir d’Orsay. Une pompe recrache un scellé au nom de la première passagère. Sa collègue de quart jure avoir lavé la cale après le départ.',
        'The shuttle has left Orsay on its second trip. A pump spits out a seal bearing the first passenger’s name. Her shift mate swears she washed the hold after departure.'],
      epilogue: ['Les sœurs datent la chute du scellé à la dernière vidange. La passagère était déjà en vol depuis onze minutes.',
        'The sisters date the lost seal to the final flush. The passenger had already been airborne for eleven minutes.']
    }, [
      bout('runner', 'pursuit', 'xt193-abyssal-pumps', sprint,
        ['La crépine', 'Intake Screen'],
        ['Coupez la course du Runner par un bond en moins de trente secondes.', 'Leap into the Runner’s path within thirty seconds.'],
        ['Du cuivre brille au fond du filtre.', 'Copper glints inside the filter.']),
      bout('defender', 'containment', 'xt179-colony-utility', close,
        ['Le bain clair', 'Clear Rinse'],
        ['Sans bond spécial, attendez que le Defender baisse sa garde.', 'Without your special leap, wait for the Defender to drop its guard.'],
        ['Le dernier rinçage contenait du sel bleu.', 'The last rinse used blue salt.']),
      bout('spitter', 'rival-lab', 'xt179-life-support', late,
        ['Le grain bleu', 'Blue Grain'],
        ['Tenez trente secondes face aux jets ou gagnez. Bond après vingt secondes.', 'Dodge the spray for thirty seconds or win. Leap after twenty.'],
        ['Un cristal est coincé sous le plomb.', 'A crystal is caught under the crimp.']),
      bout('warrior', 'hive', 'xt179-ship-extraction', duel,
        ['Onze minutes', 'Eleven Minutes'],
        ['Faites manquer sa première frappe au Warrior avant de bondir.', 'Bait the Warrior into missing its first strike, then leap.'],
        ['La pompe a démarré après la relève du pilote.', 'The pump started after the pilot changed shifts.'])
    ]),

    record({
      id: 'armored-pale-hunter', fighterId: 'armored-pale-hunter', source: roster, sourceWork: 'Pale Crucible Hunter — variante blindée',
      label: ['Chasseur · Relief', 'Hunter · Relief'], channel: ['Atelier du relief', 'Impression shop'],
      prologue: ['« Regardez le bord, pas le nom. » Au refuge simulé, un ancien graveur confie aux sœurs la matrice qui servait à marquer les bagages.',
        '“Look at the edge, forget the name.” In the simulated refuge, a retired engraver gives the sisters the die once used to mark luggage.'],
      epilogue: ['La matrice des voyageurs est intacte. La dent manquante appartient au jeu de poinçons réservé au fret du quai.',
        'The passenger die is intact. The missing tooth belongs to the punches reserved for dock freight.']
    }, [
      bout('chrysalis', 'containment', 'xt192-ataegina-mountain-hold', long,
        ['Le coffre du graveur', 'Engraver’s Chest'],
        ['Prenez le temps de tester la garde de Chrysalis avec des coups légers.', 'Use the long round to probe Chrysalis with light strikes.'],
        ['La matrice dort dans une peau huilée.', 'The die lies in an oiled hide.']),
      bout('prowler', 'pursuit', 'xt179-workshop', silent,
        ['La cire souple', 'Soft Wax'],
        ['Écartez le Prowler sans spéciaux ou protégez la cire trente secondes.', 'Beat the Prowler without specials or hold the wax for thirty seconds.'],
        ['Le cercle de cire se referme parfaitement.', 'The wax makes a perfect circle.']),
      bout('grid', 'hive', 'xt179-proving-ground', fragile,
        ['Le cran absent', 'Missing Notch'],
        ['Un PV, trente secondes et aucun spécial. Parez Grid à bout portant.', 'One HP, thirty seconds, no specials. Parry Grid up close.'],
        ['Sur le scellé, une dent manque à midi.', 'The seal lacks a tooth at twelve o’clock.']),
      bout('xenoborg', 'rival-lab', 'xt190-evidence-stack', lock,
        ['Le double de quai', 'Dock Duplicate'],
        ['Approchez par étapes durant les vingt secondes sans entaille spéciale.', 'Close in by stages during the twenty seconds without a special slash.'],
        ['Le poinçon du quai laisse exactement ce vide.', 'The dock punch leaves that exact gap.'])
    ]),

    record({
      id: 'armored-dust-runner', fighterId: 'armored-dust-runner', source: roster, sourceWork: 'Dust Runner — variante blindée',
      label: ['Poussière · La piste', 'Dust · The Trail'], channel: ['Convoyeur de nuit', 'Night conveyor'],
      prologue: ['Du sable rouge tombe du deuxième scellé. MIRE remet en marche une chaîne de tri de Charybdis pour suivre le trajet des grains.',
        'Red sand falls from the second seal. MIRE restarts a Charybdis sorting line to trace the grains.'],
      epilogue: ['Les grains viennent des roues du chariot de retour. Son conducteur a pris les scellés au tri de nuit, loin du pont des passagers.',
        'The grains came from the return cart wheels. Its driver collected the seals at the night sorter, well away from the passenger deck.']
    }, [
      bout('arachnoid', 'rival-lab', 'xt192-charybdis-industrial', hold,
        ['Le tamis rouge', 'Red Sieve'],
        ['Gardez le centre du tri trente secondes ou battez Arachnoid.', 'Hold the sorting floor for thirty seconds or defeat Arachnoid.'],
        ['Le sable colle aux pattes du chariot.', 'Sand clings to the cart supports.']),
      bout('razor-claws', 'pursuit', 'xt179-vehicle-bay', quick,
        ['La roue voilée', 'Bent Wheel'],
        ['Trente secondes sans spéciaux pour devancer les griffes adverses.', 'Outpace the enemy claws in thirty seconds without specials.'],
        ['Une roue dépose deux traces parallèles.', 'One wheel leaves parallel tracks.']),
      bout('royal-guard', 'containment', 'xt179-colony-landing', rush,
        ['Le virage serré', 'Tight Bend'],
        ['Pressez la garde royale pendant vingt secondes puis bondissez dans les dix dernières.', 'Press the Royal Guard for twenty seconds and leap in the final ten.'],
        ['Les traces tournent avant la rampe civile.', 'The tracks turn before the civilian ramp.']),
      bout('ravager', 'hive', 'xt179-logistics', close,
        ['La sortie du tri', 'Sorter Exit'],
        ['Sans bond spécial, frappez le Ravager dès la fin de son assaut.', 'Without your special pounce, punish the Ravager’s recovery.'],
        ['Le conducteur a signé au guichet de nuit.', 'The driver signed at the night window.'])
    ]),

    record({
      id: 'armored-salvage-brute', fighterId: 'armored-salvage-brute', source: roster, sourceWork: 'Salvage Hive Brute — variante blindée',
      label: ['Brute · Au rebut', 'Brute · Scrap Run'], channel: ['Ferrailles du bord', 'Ship scrap'],
      prologue: ['Une caisse mise au rebut porte le troisième nom du manifeste. Les sœurs envoient la Brute dans une reconstitution du chantier avant la découpe.',
        'A discarded crate bears the third name on the manifest. The sisters send the Brute into a reconstruction of the yard before dismantling.'],
      epilogue: ['Sous la plaque récente, le numéro de parc se lit encore. La caisse appartient au service de récupération depuis cinq ans.',
        'The fleet number still shows under the new plate. Salvage has owned the crate for five years.']
    }, [
      bout('gorilla', 'hive', 'xt193-salvage-cradle', duel,
        ['La benne arrêtée', 'Stalled Skip'],
        ['Laissez Gorilla avancer puis chargez à mi-distance.', 'Let Gorilla advance, then ram from midrange.'],
        ['Une plaque neuve dépasse de la benne.', 'A new plate sticks out of the skip.']),
      bout('synth-trooper', 'rival-lab', 'xt179-ship-engineering', lock,
        ['Les deux rivets', 'Two Rivets'],
        ['Traversez les vingt premières secondes à couvert de votre garde avant de charger.', 'Use your guard through the first twenty seconds before ramming.'],
        ['Deux rivets cachent une ancienne inscription.', 'Two rivets hide an older inscription.']),
      bout('crusher-acm', 'containment', 'xt179-hangar', lockedHold,
        ['Le pochoir du parc', 'Fleet Stencil'],
        ['Tenez une minute ou terrassez le Crusher. Charge bloquée vingt secondes.', 'Hold for a minute or defeat the Crusher. Ram locked for twenty seconds.'],
        ['Le pochoir commence par RÉCUP.', 'The stencil begins with SALVAGE.']),
      bout('panther', 'pursuit', 'xt179-archives', sprint,
        ['Cinq ans de bord', 'Five Years Aboard'],
        ['Attrapez Panther à la réception pour boucler le duel en trente secondes.', 'Catch Panther on landing to end the duel within thirty seconds.'],
        ['Le parc a payé la caisse cinq ans plus tôt.', 'The fleet paid for the crate five years ago.'])
    ]),

    record({
      id: 'armored-caravan-stalker', fighterId: 'armored-caravan-stalker', source: roster, sourceWork: 'Caravan Stalker — variante blindée',
      label: ['Caravane · La tresse', 'Caravan · The Braid'], channel: ['Cordages humides', 'Wet rigging'],
      prologue: ['Le quatrième passager réparait les sangles de la caravane. Sa fille reconnaît sous le scellé une façon bien à lui de terminer une tresse.',
        'The fourth passenger repaired caravan straps. His daughter recognises his way of finishing a braid beneath the seal.'],
      epilogue: ['Le père a noué cette sangle pour livrer des caisses à la compagnie. Sa fille retrouve la quittance qui mettait fin au prêt.',
        'Her father tied the strap to deliver crates to the company. His daughter finds the receipt that ended the loan.']
    }, [
      bout('mantis', 'pursuit', 'xt192-euryale-rainforest', quick,
        ['La fibre gonflée', 'Swollen Fibre'],
        ['Arrêtez les bonds de Mantis en trente secondes, sans entaille spéciale.', 'Stop Mantis leaping in thirty seconds without a special slash.'],
        ['La pluie ouvre une fibre jaune.', 'Rain splits a yellow fibre.']),
      bout('boiler', 'hive', 'xt179-planet-approach', long,
        ['Le nœud du père', 'Father’s Knot'],
        ['Économisez votre garde face au Boiler et frappez entre deux assauts.', 'Conserve guard against the Boiler and strike between rushes.'],
        ['« Papa rentrait toujours le brin jaune. »', '“Dad always tucked in the yellow strand.”']),
      bout('synth-sniper', 'rival-lab', 'xt179-colony-approach', hold,
        ['Le prêt de sangles', 'Borrowed Straps'],
        ['Avancez sous garde pour gagner ou résistez trente secondes au synthétique.', 'Advance under guard for the win or outlast the synth for thirty seconds.'],
        ['La compagnie avait emprunté tout le lot.', 'The company borrowed the whole batch.']),
      bout('rhino', 'containment', 'xt179-colony-civic', sudden,
        ['La quittance froissée', 'Crumpled Receipt'],
        ['Un PV sans spéciaux. Esquivez la charge de Rhino avant de répliquer.', 'One HP without specials. Evade Rhino’s charge before hitting back.'],
        ['Rendu intégral, signé de la main du magasinier.', 'Returned in full, signed by the storekeeper.'])
    ]),

    record({
      id: 'acid-queen', fighterId: 'acid-queen', source: roster, sourceWork: 'Reine mobile — variante acide',
      label: ['Reine · Le peson', 'Queen · Load Cell'], channel: ['Pesée en vol', 'Flight scales'],
      prologue: ['Le cargo accuse une surcharge au départ. MIRE place la Reine sur un peson simulé pour éprouver les chiffres du cinquième colis.',
        'The freighter reported excess weight on departure. MIRE puts the Queen on a simulated load cell to test the fifth parcel’s figures.'],
      epilogue: ['La balance indique le poids juste. Le commis a compté deux fois la tare en ajoutant le colis au compte du passager.',
        'The scale reads true. The clerk counted the tare twice when adding the parcel to the passenger’s account.']
    }, [
      bout('synth-guard', 'containment', 'xt193-freight-flight-deck', close,
        ['Le voyant de charge', 'Load Warning'],
        ['Tenez le garde à portée de frappe sans spéciaux.', 'Keep the guard within striking distance without specials.'],
        ['Le voyant passe au rouge à vide.', 'The lamp turns red under no load.']),
      bout('stalker-arcade', 'pursuit', 'xt179-sensors', late,
        ['Le zéro du cadran', 'Dial Zero'],
        ['Battez le Stalker ou tenez trente secondes, dont vingt sans spéciaux.', 'Defeat the Stalker or last thirty seconds, the first twenty without specials.'],
        ['La sonde revient bien à zéro.', 'The sensor returns cleanly to zero.']),
      bout('burster', 'hive', 'xt179-cic', sprint,
        ['Le poids du cadre', 'Frame Weight'],
        ['Balayez le Burster avant la fin du compte de trente secondes.', 'Sweep the Burster before the thirty-second count ends.'],
        ['Le cadre vide pèse douze kilos.', 'The empty frame weighs twelve kilos.']),
      bout('synth-heavy', 'rival-lab', 'xt190-executive-gallery', long,
        ['La tare en double', 'Double Tare'],
        ['Faites durer les échanges contre le lourd pour épuiser sa garde.', 'Draw the heavy synth into long exchanges to drain its guard.'],
        ['Le bordereau ajoute deux fois douze kilos.', 'The slip adds twelve kilos twice.'])
    ]),

    record({
      id: 'acid-crusher', fighterId: 'acid-crusher', source: roster, sourceWork: 'Crusher — variante acide',
      label: ['Crusher · Le moule', 'Crusher · The Mould'], channel: ['Laiton de retour', 'Return brass'],
      prologue: ['La fondeuse a gardé une grappe de huit disques. Elle invite les sœurs à comparer le sixième au scellé de sa propre cabine.',
        'The caster kept a sprue of eight discs. She invites the sisters to compare the sixth to her own cabin seal.'],
      epilogue: ['Le sixième disque vient de la coulée du soir. À cette heure, le guichet des voyageurs avait rendu ses clés.',
        'The sixth disc came from the evening pour. By then the passenger desk had turned in its keys.']
    }, [
      bout('ultramorph', 'hive', 'xt193-casting-floor', duel,
        ['La grappe chaude', 'Hot Sprue'],
        ['Chargez quand Ultramorph recule vers la coulée.', 'Ram as Ultramorph backs toward the pour.'],
        ['Huit disques entourent un canal central.', 'Eight discs surround a central runner.']),
      bout('armored-joe', 'containment', 'xt179-reactor', silent,
        ['Les copeaux', 'Turnings'],
        ['Gagnez sans charge ou contenez le Joe blindé trente secondes.', 'Win without ramming or hold off the Armoured Joe for thirty seconds.'],
        ['Une limaille noire borde le sixième disque.', 'Black filings rim the sixth disc.']),
      bout('albino-runner', 'pursuit', 'reactor-ring', rush,
        ['La coulée du soir', 'Evening Pour'],
        ['Bloquez vingt secondes puis chargez le Runner dans les dix restantes.', 'Block for twenty seconds and ram the Runner in the remaining ten.'],
        ['La limaille vient du creuset du soir.', 'The filings came from the evening crucible.']),
      bout('combat-synth', 'rival-lab', 'xt179-arrival', quick,
        ['Les clés rendues', 'Returned Keys'],
        ['Comblez vite la distance sans spéciaux. Trente secondes au guichet.', 'Close the gap fast without specials. Thirty seconds at the desk.'],
        ['Le coffre des clés était déjà fermé.', 'The key safe was already locked.'])
    ]),

    record({
      id: 'acid-burster', fighterId: 'acid-burster', source: roster, sourceWork: 'Burster — variante acide',
      label: ['Burster · Le dégel', 'Burster · Thaw'], channel: ['Chaîne du froid', 'Cold chain'],
      prologue: ['La septième passagère aurait expédié un colis glacé. Depuis la navette elle réclame une photo du givre autour du numéro.',
        'The seventh passenger supposedly shipped a frozen parcel. From the shuttle she asks for a photograph of the frost around its number.'],
      epilogue: ['Le givre passe sous le scellé. On a étiqueté une caisse froide au retour de la navette, alors que la passagère dormait déjà.',
        'Frost runs beneath the seal. Someone labelled a cold crate on the return trip while the passenger slept.']
    }, [
      bout('mecha', 'rival-lab', 'xt193-polar-operations', lock,
        ['La buée cadrée', 'Mist in Frame'],
        ['Contournez la pression de Mecha vingt secondes avant le premier jet acide.', 'Evade Mecha’s pressure for twenty seconds before your first acid spray.'],
        ['La photo montre une frange blanche.', 'The image shows a white fringe.']),
      bout('albino-ripper', 'pursuit', 'xt179-cryo', duel,
        ['Le verre dépoli', 'Frosted Glass'],
        ['Visez la retombée du Ripper avec votre acide.', 'Catch the Ripper with acid as it lands.'],
        ['La frange traverse le numéro sept.', 'The fringe crosses the number seven.']),
      bout('albino-joe', 'containment', 'xt193-hibernation-ring', hold,
        ['Le sommeil enregistré', 'Recorded Sleep'],
        ['Gardez Joe au loin trente secondes ou abattez sa garde pour gagner.', 'Keep Joe away for thirty seconds or break his guard to win.'],
        ['La cabine a enregistré le début du sommeil.', 'The cabin logged the onset of sleep.']),
      bout('albino-ravager', 'hive', 'xt179-quarters', close,
        ['Sous le cachet', 'Beneath the Stamp'],
        ['Sans acide, approchez après chaque élan du Ravager.', 'Without acid, step in after each Ravager lunge.'],
        ['Les cristaux sont pris sous la colle.', 'Ice crystals sit beneath the glue.'])
    ]),

    record({
      id: 'acid-k-series', fighterId: 'acid-k-series', source: roster, sourceWork: 'K-Series jaune — variante acide',
      label: ['Série K · File jaune', 'K Series · Yellow Lane'], channel: ['Tourniquet huit', 'Turnstile eight'],
      prologue: ['Une flèche jaune oriente les bagages vers la file huit. La dernière voyageuse dit avoir suivi cette flèche les mains libres.',
        'A yellow arrow directs baggage to lane eight. The last traveller says she followed it empty-handed.'],
      epilogue: ['La voyageuse est passée seule. Le huitième scellé a franchi le portillon deux heures plus tard dans le panier du préposé.',
        'The traveller went through alone. The eighth seal crossed the gate two hours later in the attendant’s basket.']
    }, [
      bout('armored-runner', 'pursuit', 'xt193-orbital-concourse', sprint,
        ['Le couloir jaune', 'Yellow Corridor'],
        ['Rattrapez le Runner blindé dans les trente secondes du passage.', 'Catch the Armoured Runner within the thirty-second crossing.'],
        ['Une flèche rejoint la file huit.', 'An arrow points to lane eight.']),
      bout('mecha-2', 'rival-lab', 'xt179-colony-security', lockedHold,
        ['Le compteur de pas', 'Footfall Counter'],
        ['Résistez une minute ou battez Mecha II. Spéciaux après vingt secondes.', 'Last a minute or beat Mecha II. Specials after twenty seconds.'],
        ['Une seule paire de pas traverse le seuil.', 'A single pair of footsteps crosses the threshold.']),
      bout('albino-burster', 'hive', 'xt179-ship-docking', fragile,
        ['La main libre', 'Free Hand'],
        ['Un PV et trente secondes sans spéciaux pour toucher le Burster en premier.', 'One HP and thirty seconds without specials to hit the Burster first.'],
        ['Les deux mains tiennent la rampe.', 'Both hands are on the rail.']),
      bout('albino-crusher', 'containment', 'xt179-ship-habitation', duel,
        ['Le panier tardif', 'Late Basket'],
        ['Évitez le premier choc et répondez de la queue.', 'Sidestep the first impact and answer with your tail.'],
        ['Le panier repasse deux heures plus tard.', 'The basket comes through two hours later.'])
    ]),

    record({
      id: 'acid-ripper', fighterId: 'acid-ripper', source: roster, sourceWork: 'ATARAX Ripper — variante acide',
      label: ['Ripper · Le filigrane', 'Ripper · Watermark'], channel: ['Papier pelure', 'Onionskin paper'],
      prologue: ['Les huit reçus portent un filigrane de travers. Une analyste tente de reconstituer la feuille dont on les a détachés.',
        'All eight receipts bear a crooked watermark. An analyst tries to piece together the sheet they were torn from.'],
      epilogue: ['Les huit morceaux forment une seule feuille commandée par le bureau des retours. La déchirure rejoint le talon conservé au laboratoire.',
        'The eight pieces form one sheet ordered by Returns. The tear matches the stub kept at the lab.']
    }, [
      bout('armored-k-series', 'containment', 'xt192-jericho-three-laboratory', silent,
        ['La feuille mince', 'Thin Sheet'],
        ['Trente secondes sans entaille spéciale. Survivez ou battez la série K.', 'Thirty seconds without a special slash. Survive or beat the K Series.'],
        ['Le papier laisse passer la lumière.', 'Light shines through the paper.']),
      bout('armored-red', 'hive', 'xt179-laboratory', quick,
        ['Le motif oblique', 'Slanting Pattern'],
        ['Alternez coups bas et légers sans spéciaux avant trente secondes.', 'Mix low and light strikes without specials before thirty seconds pass.'],
        ['Deux traits du motif se rejoignent.', 'Two strokes of the pattern meet.']),
      bout('mechanoid', 'rival-lab', 'xt179-briefing', long,
        ['Les bords dentelés', 'Serrated Edges'],
        ['Laissez le Mechanoid s’avancer pour préserver votre endurance.', 'Let the Mechanoid come forward to conserve stamina.'],
        ['Les huit bords s’emboîtent sur la table.', 'All eight edges fit together on the table.']),
      bout('armored-ripper', 'pursuit', 'xt179-synthetic-bay', lock,
        ['Le talon témoin', 'Matching Stub'],
        ['Après vingt secondes sans spéciaux, tranchez à la sortie de sa garde.', 'After twenty seconds without specials, slash as its guard drops.'],
        ['Le talon porte la commande des retours.', 'The stub carries the Returns order.'])
    ]),

    record({
      id: 'acid-ripper-queen', fighterId: 'acid-ripper-queen', source: roster, sourceWork: 'Reine Ripper — variante acide',
      label: ['Reine Ripper · Basalte', 'Ripper Queen · Basalt'], channel: ['Carottes de pierre', 'Stone cores'],
      prologue: ['Le fret annoncé devait contenir huit carottes de basalte. Le géologue invite les sœurs à recompter les échantillons restés sur place.',
        'The declared cargo was eight basalt cores. The geologist asks the sisters to count the samples still on site.'],
      epilogue: ['Le géologue montre les huit pierres dans leur râtelier. Le quai a emprunté les dimensions de leurs boîtes pour établir sa facture.',
        'The geologist shows all eight stones in the rack. The dock borrowed their box dimensions to draw up its invoice.']
    }, [
      bout('acid-lurker', 'hive', 'xt193-basalt-survey-vault', close,
        ['Le râtelier lourd', 'Heavy Rack'],
        ['Cassez le rythme du Lurker à coups légers sans spéciaux.', 'Break the Lurker’s rhythm with light hits and no specials.'],
        ['Le râtelier penche encore sous la charge.', 'The rack still sags under the load.']),
      bout('acid-runner', 'pursuit', 'xt179-planet-ridge', rush,
        ['Le front de taille', 'Quarry Face'],
        ['Repoussez le Runner vingt secondes puis balayez les dix dernières.', 'Repel the Runner for twenty seconds and sweep in the final ten.'],
        ['Chaque pierre porte un trait rouge.', 'Each stone bears a red streak.']),
      bout('armored-ravager', 'containment', 'xt179-planet-caves', hold,
        ['Les huit stries', 'Eight Streaks'],
        ['Occupez la grotte trente secondes ou battez le Ravager blindé.', 'Hold the cave for thirty seconds or beat the Armoured Ravager.'],
        ['Huit stries répondent à la lampe.', 'Eight streaks catch the lamplight.']),
      bout('albino-combat-synth', 'rival-lab', 'xt179-planet-ruins', duel,
        ['La boîte étalon', 'Reference Box'],
        ['Avancez entre deux attaques du synthétique et frappez de loin.', 'Advance between the synth’s attacks and strike from reach.'],
        ['La facture reprend la taille des boîtes.', 'The invoice copies the box dimensions.'])
    ]),

    record({
      id: 'acid-foundry-crusher', fighterId: 'acid-foundry-crusher', source: roster, sourceWork: 'Foundry Crusher — variante acide',
      label: ['Fonderie · La civière', 'Foundry · Stretcher'], channel: ['Annexe de secours', 'Rescue tender'],
      prologue: ['Un pilote se souvient du bruit de huit caisses contre sa civière. La navette de secours servait de remorque entre les deux rotations.',
        'A pilot remembers eight crates knocking against his stretcher. The rescue tender doubled as a tug between the two trips.'],
      epilogue: ['Les sons creux ont suivi la navette du hangar au parc. Le pilote a convoyé des emballages vides pour le compte du bord.',
        'The hollow knocks followed the tender from hangar to depot. The pilot carried empty containers for the ship.']
    }, [
      bout('albino-six', 'rival-lab', 'xt193-tender-service-rack', long,
        ['Une bosse sur le rail', 'Dent in the Rail'],
        ['Gardez votre charge pour les longues récupérations de Six.', 'Save your ram for Six’s longer recoveries.'],
        ['La civière a heurté le rail gauche.', 'The stretcher struck the left rail.']),
      bout('acid-joe', 'containment', 'xt179-medical', sprint,
        ['Le drap froissé', 'Rumpled Sheet'],
        ['Poussez Joe hors du centre et gagnez sous trente secondes.', 'Drive Joe off centre and win within thirty seconds.'],
        ['Le drap a gardé huit plis carrés.', 'The sheet retains eight square creases.']),
      bout('acid-ravager', 'hive', 'xt179-escape-pods', late,
        ['Le son du vide', 'Hollow Sound'],
        ['Gagnez ou tenez trente secondes dans les capsules. Charge après vingt.', 'Win or last thirty seconds in the pods. Ram after twenty.'],
        ['Le micro a enregistré huit chocs creux.', 'The microphone recorded eight hollow knocks.']),
      bout('user-antilope', 'pursuit', 'xt179-planet-evac', sudden,
        ['Carnet de remorquage', 'Ship’s Tow Log'],
        ['Un PV, sans charge. Parez le bond de l’Antilope.', 'One HP, no ram. Parry the Antelope’s leap.'],
        ['Le carnet du pilote mentionne un retour à vide.', 'The pilot’s log lists an empty return.'])
    ]),

    record({
      id: 'user-open-crest', fighterId: 'user-open-crest', source: poses, sourceWork: 'Bipède à crête ajourée — référence 15',
      label: ['Crête · Le souffle', 'Crest · Breathing'], channel: ['Veille respiratoire', 'Breath watch'],
      prologue: ['Un reçu prétend que les huit voyageurs ont confirmé le fret à voix haute. MIRE rejoue les bruits de fond pendant la mise en sommeil.',
        'A receipt claims all eight travellers confirmed the freight aloud. MIRE plays back the background sounds from sleep induction.'],
      epilogue: ['Les huit voix partagent une seule inspiration. La bande reproduit le message de bienvenue du personnel médical.',
        'All eight voices share one intake of breath. The tape repeats the medical staff’s welcome message.']
    }, [
      bout('user-phantera-black', 'pursuit', 'xt194-nostromo-hypersleep', duel,
        ['L’air des couchettes', 'Bunk Air'],
        ['Interceptez la panthère avant son deuxième élan.', 'Intercept the panther before its second rush.'],
        ['Une inspiration précède chaque réponse.', 'An intake of breath precedes every answer.']),
      bout('smasher', 'containment', 'xt196-nostromo-infirmary', hold,
        ['La toux brève', 'Short Cough'],
        ['Esquivez Smasher trente secondes ou gagnez à la riposte.', 'Evade Smasher for thirty seconds or win on the counter.'],
        ['La même toux revient huit fois.', 'The same cough returns eight times.']),
      bout('acid-combat-synth', 'rival-lab', 'xt193-triage-pavilion', quick,
        ['Un seul timbre', 'One Voice'],
        ['Battez le synthétique acide en trente secondes sans attaque spéciale.', 'Beat the acid synth in thirty seconds without a special attack.'],
        ['Une infirmière reconnaît sa propre voix.', 'A nurse recognises her own voice.']),
      bout('user-carrier', 'hive', 'xt179-quarantine', long,
        ['Bienvenue à bord', 'Welcome Aboard'],
        ['Gardez vos distances et frappez de la queue entre les assauts du Carrier.', 'Keep your distance and use the tail between the Carrier’s strikes.'],
        ['La phrase entière salue les nouveaux venus.', 'The full sentence greets new arrivals.'])
    ]),

    record({
      id: 'user-green-dome', fighterId: 'user-green-dome', source: poses, sourceWork: 'Bipède à dôme verdoyant — référence 18',
      label: ['Dôme vert · Reflet', 'Green Dome · Glint'], channel: ['Hublot de service', 'Service window'],
      prologue: ['Sur la photo de remise, huit pastilles vertes brillent près du hublot. Une sœur demande à MIRE de tourner le cliché.',
        'Eight green dots glow near the port in a handover photograph. One sister asks MIRE to rotate the image.'],
      epilogue: ['Les pastilles se reflètent dans le verre du distributeur de repas. On a photographié les scellés au mess pendant la pause des porteurs.',
        'The dots reflect in the meal dispenser glass. The seals were photographed in the mess during the porters’ break.']
    }, [
      bout('user-warrior-red', 'hive', 'xt194-narcissus-cabin', sprint,
        ['Le hublot vert', 'Green Porthole'],
        ['Débordez le guerrier rouge avant trente secondes.', 'Overrun the red warrior within thirty seconds.'],
        ['Un chiffre flotte à l’envers.', 'A number floats backwards.']),
      bout('acid-boiler', 'rival-lab', 'xt193-cloud-harvester', lock,
        ['La lumière diffuse', 'Diffuse Light'],
        ['Patientez vingt secondes sans spéciaux puis opérez à longue portée.', 'Wait twenty seconds without specials, then work from long range.'],
        ['Le chiffre suit le reflet des néons.', 'The digit moves with the neon reflection.']),
      bout('user-chameleon-2', 'pursuit', 'xt179-colony-habitat', silent,
        ['Le prix du café', 'Price of Coffee'],
        ['Sans spéciaux, battez le caméléon ou défendez le seuil trente secondes.', 'Without specials, beat the chameleon or hold the threshold for thirty seconds.'],
        ['« Trois crédits, comme au mess. »', '“Three credits, just like the mess.”']),
      bout('user-brute', 'containment', 'xt179-mess', duel,
        ['Le distributeur', 'Meal Dispenser'],
        ['Attirez la Brute au centre pour passer derrière sa garde.', 'Draw the Brute to centre stage and slip past its guard.'],
        ['Les huit pastilles bordent un plateau-repas.', 'Eight dots line a meal tray.'])
    ]),

    record({
      id: 'user-violet-lobes', fighterId: 'user-violet-lobes', source: poses, sourceWork: 'Quadrupède à lobes violets — référence 21',
      label: ['Lobes violets · Nid', 'Violet Lobes · Nest'], channel: ['Calage en mousse', 'Foam padding'],
      prologue: ['Les alvéoles des caisses sont intactes. MIRE choisit une chambre de ponte simulée pour comparer les creux laissés par des charges successives.',
        'The crate recesses are pristine. MIRE selects a simulated egg chamber to compare the hollows left by successive loads.'],
      epilogue: ['La mousse garde les marques du tout premier transport. Aucune charge récente ne correspond aux scellés attribués aux voyageurs.',
        'The foam retains marks from the very first shipment. No recent load matches the seals assigned to the travellers.']
    }, [
      bout('user-spiker', 'rival-lab', 'xt194-lv426-egg-hold', late,
        ['Les loges vides', 'Vacant Nests'],
        ['Tenez trente secondes ou terrassez Spiker. Le bond revient après vingt.', 'Last thirty seconds or beat Spiker. Your leap returns after twenty.'],
        ['La mousse reprend sa forme autour du vide.', 'Foam springs back around an empty space.']),
      bout('user-tiger-biped', 'pursuit', 'hive-vault', close,
        ['Le creux ancien', 'Old Hollow'],
        ['Répondez au tigre par des frappes rapides sans bond spécial.', 'Answer the tiger with rapid strikes and no special leap.'],
        ['Une seule alvéole reste tassée.', 'Only one recess stays compressed.']),
      bout('user-rhino', 'containment', 'xt179-bioforge', sprint,
        ['La résine sèche', 'Dry Resin'],
        ['Gagnez en trente secondes en passant au-dessus de la charge.', 'Leap over the charge and finish within thirty seconds.'],
        ['Une pellicule ancienne tapisse le creux.', 'An old film lines the hollow.']),
      bout('user-trex-king', 'hive', 'xt190-specimen-transfer', long,
        ['Le premier voyage', 'Maiden Trip'],
        ['Épuisez le roi avec de courts assauts espacés.', 'Wear the king down with short, spaced attacks.'],
        ['Le premier inventaire décrit déjà cette marque.', 'The first inventory already describes this mark.'])
    ]),

    record({
      id: 'user-green-vesicles', fighterId: 'user-green-vesicles', source: poses, sourceWork: 'Quadrupède à vésicules vertes — référence 22',
      label: ['Vésicules · Franchise', 'Vesicles · Exemption'], channel: ['Retours sanitaires', 'Medical returns'],
      prologue: ['La caisse des soins voyage gratuitement. Pourquoi les huit reçus de retour portent-ils un supplément sanitaire ? Les sœurs consultent une ancienne intendante.',
        'Medical crates travel free. Why do all eight return receipts carry a health surcharge? The sisters consult a former steward.'],
      epilogue: ['Le supplément est réservé aux caisses souillées. Les tests de propreté couvrent les huit numéros et annulent ce motif de facturation.',
        'The surcharge applies to soiled crates. Cleanliness tests cover all eight numbers and void that reason for billing.']
    }, [
      bout('user-bulbous-quadruped', 'containment', 'xt194-hadleys-hope-medlab', quick,
        ['Le tampon vert', 'Green Stamp'],
        ['Prenez le quadrupède de vitesse en trente secondes sans spéciaux.', 'Outrun the quadruped in thirty seconds without specials.'],
        ['Le tampon autorise le retour gratuit.', 'The stamp authorises free return.']),
      bout('user-trex-queen', 'hive', 'xt194-prometheus-medpod', duel,
        ['Le test de surface', 'Surface Test'],
        ['Attendez l’allonge maximale de la reine avant de contrer.', 'Wait until the queen reaches full extension before countering.'],
        ['Le premier prélèvement est propre.', 'The first swab comes back clean.']),
      bout('user-chameleon', 'rival-lab', 'xt196-renaissance-laboratory', lockedHold,
        ['Sept cultures', 'Seven Cultures'],
        ['Gagnez ou tenez une minute au laboratoire, dont vingt secondes sans spéciaux.', 'Win or hold the lab for a minute, including twenty seconds without specials.'],
        ['Les sept autres cultures sont limpides.', 'The other seven cultures are clear.']),
      bout('user-black-bone-raptor', 'pursuit', 'containment-deck', fragile,
        ['La case souillée', 'Soiled Box'],
        ['Interceptez le raptor au sol. Un PV, aucun spécial et trente secondes.', 'Intercept the raptor on the ground. One HP, no specials, thirty seconds.'],
        ['Le préposé a coché « désinfection requise ».', 'The clerk ticked “disinfection required”.'])
    ]),

    record({
      id: 'user-black-dome', fighterId: 'user-black-dome', source: poses, sourceWork: 'Quadrupède à dôme noir — référence 23',
      label: ['Dôme noir · Minuit', 'Black Dome · Midnight'], channel: ['Heure du bord', 'Ship time'],
      prologue: ['Le compte des retours est remis à zéro à minuit. Une ligne sombre sépare les frais de jour des frais de nuit sur la facture des passagers.',
        'The returns account resets at midnight. A dark line separates daytime and night fees on the passengers’ bill.'],
      epilogue: ['Le bureau a facturé le même quart des deux côtés de minuit. Le journal de relève ne mentionne qu’un seul équipage.',
        'The office billed the same shift on both sides of midnight. The relief log lists just one crew.']
    }, [
      bout('user-pale-spined', 'hive', 'xt194-auriga-nursery', lock,
        ['La lampe de veille', 'Night Light'],
        ['Restez mobile durant les vingt secondes précédant votre bond.', 'Keep moving for the twenty seconds before your leap.'],
        ['La veille commence à vingt-trois heures.', 'The watch starts at eleven at night.']),
      bout('cryo-crusher', 'containment', 'xt198-hadleys-hope-service-corridor', hold,
        ['Le passage de minuit', 'Midnight Crossing'],
        ['Franchissez la garde du Crusher ou résistez dans le couloir trente secondes.', 'Break through the Crusher’s guard or last thirty seconds in the corridor.'],
        ['Un seul chariot passe à minuit.', 'One cart passes at midnight.']),
      bout('user-skeletal-quadruped', 'pursuit', 'xt196-hadleys-hope-operations', quick,
        ['Le registre coupé', 'Divided Log'],
        ['Battez votre rival de course en trente secondes sans bond spécial.', 'Beat your racing rival in thirty seconds without a special leap.'],
        ['Une ligne coupe le quart en deux.', 'A line divides the watch in two.']),
      bout('cryo-boiler', 'rival-lab', 'xt179-bridge', sprint,
        ['Le veilleur unique', 'Lone Watchkeeper'],
        ['Bondissez entre les attaques du Boiler pour finir en trente secondes.', 'Leap between the Boiler’s attacks to finish in thirty seconds.'],
        ['Le même veilleur signe avant et après.', 'The same watchkeeper signs both entries.'])
    ]),

    record({
      id: 'user-orange-biped', fighterId: 'user-orange-biped', source: poses, sourceWork: 'Bipède brun-orange — référence 26',
      label: ['Ocre · La liasse', 'Ochre · Loose Slips'], channel: ['Poche à formulaires', 'Forms pouch'],
      prologue: ['Une liasse orange s’est dispersée dans le transfert. Les sœurs demandent à MIRE de suivre chaque feuillet jusqu’au bureau qui l’a reçu.',
        'An orange bundle scattered during transfer. The sisters ask MIRE to trace each slip to the desk that received it.'],
      epilogue: ['La feuille destinée au quai a rejoint le service des passagers. Les sœurs retrouvent dans le pli orange l’ordre de débiter leurs comptes.',
        'The dock copy reached Passenger Services. Inside the orange fold the sisters find instructions to debit the travellers’ accounts.']
    }, [
      bout('cryo-runner', 'pursuit', 'xt194-renaissance-zero-g', long,
        ['L’agrafe ouverte', 'Loose Staple'],
        ['Laissez le Runner multiplier les bonds puis attaquez au sol.', 'Let the Runner leap repeatedly, then attack on the ground.'],
        ['Une agrafe ouverte flotte entre deux feuilles.', 'An open staple drifts between two sheets.']),
      bout('cryo-burster', 'rival-lab', 'xt193-robotics-theater', rush,
        ['Le bras de tri', 'Sorting Arm'],
        ['Esquivez vingt secondes sans spéciaux et pressez le Burster dans les dix dernières.', 'Evade for twenty seconds without specials, then rush the Burster in the last ten.'],
        ['Le bras saisit la copie orange.', 'The arm picks up the orange copy.']),
      bout('user-raised-crest', 'hive', 'xt254-orsay', silent,
        ['Le pli du courrier', 'Mail Fold'],
        ['Sans spéciaux, gardez le courrier trente secondes ou battez le spécimen à crête.', 'Without specials, guard the mail for thirty seconds or defeat the crested specimen.'],
        ['Le pli descend au bureau des passagers.', 'The envelope reaches Passenger Services.']),
      bout('import-joe-classic', 'containment', 'tantalus-cargo', close,
        ['L’ordre de débit', 'Debit Order'],
        ['Sans balayage spécial, cassez la garde de Joe à coups lourds.', 'Without a special sweep, break Joe’s guard with heavy hits.'],
        ['Huit comptes privés remplacent celui du quai.', 'Eight private accounts replace the dock account.'])
    ]),

    record({
      id: 'user-unclassified-multiarm', fighterId: 'user-unclassified-multiarm', source: poses, sourceWork: 'Xeno à caste indéterminée — référence 53',
      label: ['Bras multiples · Sursis', 'Many Arms · Stay'], channel: ['Greffe des scellés', 'Seal registry'],
      prologue: ['« Gardez les originaux en vue. » Le greffe exige de lire les huit scellés ensemble. MIRE prête aux sœurs les bras d’un spécimen sans caste attribuée.',
        '“Keep the originals in sight.” The clerk must read all eight seals together. MIRE lends the sisters the arms of a specimen with no assigned caste.'],
      epilogue: ['Chaque voyageur reçoit un numéro de recours. Les sœurs conservent la boîte des scellés sur le Tantalus en attendant la décision du quai.',
        'Each traveller receives a claim number. The sisters keep the seal box aboard the Tantalus while they await the dock’s ruling.']
    }, [
      bout('import-joe-tactical', 'rival-lab', 'xt196-nostromo-bridge', close,
        ['Les mains ouvertes', 'Open Hands'],
        ['Sans griffes spéciales, laissez le Joe tactique rater sa première attaque.', 'Without special claws, let the Tactical Joe miss his first attack.'],
        ['Le greffier demande les pièces originales.', 'The clerk requests the original pieces.']),
      bout('cryo-monica', 'pursuit', 'xt198-nostromo-maintenance', late,
        ['La boîte à huit cases', 'Eight Compartments'],
        ['Défendez la boîte trente secondes ou battez Monica. Spéciaux après vingt.', 'Defend the box for thirty seconds or beat Monica. Specials after twenty.'],
        ['Chaque case contient un scellé numéroté.', 'Each compartment holds one numbered seal.']),
      bout('import-joe-battle', 'containment', 'tantalus-bridge', duel,
        ['La lecture commune', 'Joint Reading'],
        ['Répliquez à la garde du Joe de combat par une attaque basse.', 'Answer the Battle Joe’s guard with a low attack.'],
        ['Les huit numéros renvoient au même quai.', 'All eight numbers point to the same dock.']),
      bout('queen', 'hive', 'xt190-adjudication-vault', lock,
        ['Le sursis des huit', 'Stay for Eight'],
        ['Tenez la reine à distance vingt secondes puis entrez griffes sorties.', 'Keep the queen away for twenty seconds, then close with claws drawn.'],
        ['« Joignez ma demande de sursis aux huit recours. »', '“Attach my request for a stay to all eight claims.”'])
    ])
  ];
}
