# Xeno Trials V237 · Diagnostics, reprise pédagogique et archives marchables

Base publiée examinée : `4558843915631b55a9524df93dc9e7dfba639c15`. Cette continuation porte sur cinq systèmes : géométries du laboratoire, prise de contrôle d’un replay de duel, relations de paires, confrontation aérienne facultative et parcours marchable des archives. Le [catalogue V237](backlog-v237.json) et le [suivi de couverture](combat-guide-coverage-v237.json) conservent les sources et les prescriptions de la Bible ; aucun mécanisme générique ne clôt toutes les lignes d’un personnage.

Le registre conserve **202 modèles, 131 arènes, 18 routes/72 chapitres et huit enquêtes/seize indices**. **184 modèles n’ont pas de route dédiée.** V237 n’ajoute ni personnage, arène de combat, route, indice, PNG ou phase peinte. Le parcours des archives est une simulation originale MIRE, distincte des scènes de franchise et des arènes de combat.

## Diagnostic du banc libre

Le [module de diagnostic](../../../src/xeno-trials-lab-diagnostics-v237.js) doit lire les volumes physiques existants : corps, réception, bande verticale et portée de la frappe, âge natif et phase de démarrage/contact/récupération. Les valeurs proviennent des fonctions de géométrie et du profil de l’attaque réellement active. Le calque demeure optionnel au banc libre ; il ne déplace ni combattant, hitbox ou horloge et ne crée aucun impact.

Les cas sans géométrie démontrée restent explicitement non pris en charge. Une prise, une flamme continue, une explosion ou un projectile spécialisé ne reçoit pas un rectangle générique présenté comme vérité du moteur. Les dessins diagnostiques sont des repères de mesure et ne sont pas de nouveaux sprites ou des volumes canoniques certifiés pour les 202 modèles.

Le ralenti et le pas natif V236 restent disponibles dans la pause du laboratoire. Le raccordement doit conserver l’avance d’une image et les réactions physiques ; ce sous-lot ne certifie pas à lui seul tout le curriculum par identité.

## Prise de contrôle depuis un replay

Le [fork pédagogique](../../../src/xeno-trials-replay-takeover-v237.js) est limité aux **duels libres 1v1 compatibles**, avec deux identités déjà possédées. Le replay complet doit être vérifié par resimulation avant de reconstruire l’opération sélectionnée. Un aperçu détaché ou un objet de sauvegarde arbitraire ne constitue pas une preuve d’état natif.

Le point reconstruit doit préserver les ressources, positions, acteurs, mémoire CPU et RNG natifs avant le réarmement normal des commandes. Le nouveau banc est pédagogique : il ne règle aucun ticket, ne conserve pas une victoire de campagne et n’accorde ni CR ni XP. Les duels à confrontation optionnelle, équipes en relais, hordes, sessions coopératives et campagnes sont exclus de ce premier périmètre. Le lecteur de replay et son archive d’origine restent distincts de la session vivante.

Les archives d’une identité de moteur incompatible restent conservées et bloquées ; V237 n’invente pas de migration silencieuse. Les refus de possession, d’opération, de phase terminale, de corruption ou de divergence nécessitent leurs tests propres. Une nouvelle capture refuse désormais d’écraser une mémoire de relectures incompatible ou illisible. Le panneau explique ce blocage et propose seulement un effacement explicite de toutes les relectures locales ; l’état est relu juste avant l’action et l’effacement est refusé si la mémoire est alors compatible. Ce contrôle local ne constitue pas un verrou distribué entre onglets. Le profil de campagne et les checkpoints coopératifs gardent leurs propres clés. Cette correction traite un défaut préexistant de l’ajout à l’archive, sans rendre jouables les anciens moteurs.

## Relations de paires

Le [catalogue des relations](../../../src/xeno-trials-relations-v237.js) et son [rendu](../../../src/xeno-trials-relations-ui-v237.js) portent sur des paires dirigées, dans leurs éditions exactes. Le catalogue importé contient **18 relations dirigées rédigées entre éditions exactes, avec 72 ensembles de phase bilingues**, soit 144 chaînes de texte. Elles comprennent 16 paires dirigées entre modèles distincts et deux miroirs Arachnoid propres aux variantes Grey→Purple et Purple→Grey. Les deux palettes Arachnoid partagent les textes prévus contre Razor Claws ; le développement des variantes représente donc 20 configurations admissibles, pas 20 relations rédigées. Le catalogue possède les phases introduction, victoire, défaite et égalité sans modifier statistiques, résultat ou progression. Dans l’interface V237, les introductions admises sont affichées ; les nouvelles légendes de verdict sont limitées aux exhibitions libres hors tournoi et hors état non sauvegardé. Les résultats payants et de tournoi conservent leur reçu prioritaire sans nouvelle légende de relation sous celui-ci.

Les textes sont des observations de supervision MIRE. Ils ne font pas parler un animal, ne donnent pas à un personnage la connaissance d’une autre époque et ne créent pas une rencontre canonique. Une paire inversée ou une édition voisine ne doit pas hériter automatiquement d’un texte prévu pour une autre identité. Les paires absentes restent absentes ; leur absence ne devient pas une prétendue couverture complète par faction.

Ce travail rédactionnel ne produit ni voix, mouvement inédit, dessin d’introduction ou scène peinte. Les animations et relations de l’ensemble du roster restent des chantiers distincts.

## Confrontation aérienne facultative

Le [groupe aérien](../../../src/xeno-trials-clash-v237.js) complète le groupe de lourds au sol V233. L’option est `exhibitionV232.clashV233.airHeavyV237: true`, aux côtés du mode `timing` ou `auto`. Sans cette propriété, la configuration, l’état et les traces historiques doivent rester identiques.

Le groupe `native-airborne-heavy` requiert deux lourds de mêlée natifs réciproques et deux corps réellement en l’air. Une légère descendante, un anti-air, un contact sol/air, un projectile ou un tiers ne deviennent pas compatibles par ce réglage. L’admission vient du lot d’impacts physiques non encore appliqués ; aucun contact fictif ou bonus de PV n’est introduit.

La réponse conserve le résolveur V233 et sa borne de 180 ticks. Les hauteurs et vitesses natives sont suspendues pendant la confrontation puis restituées ; elles ne sont pas remplacées par une pose au sol. Le chrono, la gravité et la réserve doivent rester cohérents avec cette suspension. La garde, les interruptions et les dégâts restent ceux de l’action native engagée. Les autres groupes de confrontation, la campagne et le réseau restent ouverts.

## Archives marchables

Le [modèle de marche](../../../src/xeno-trials-archive-walk-v237.js) et son [runtime Canvas](../../../src/xeno-trials-archive-walk-ui-v237.js) relient les **12 canaux et 14 liaisons** de la carte V234 à des salles et portes réciproques. Le couloir original MIRE comporte un opérateur articulé procédural et des plans de fond légers ; il ne constitue pas une nouvelle arène franchise.

Le passage demande un déplacement physique et une interaction à portée. Une porte verrouillée doit arrêter le trajet ; l’arrivée doit dégager l’opérateur de la porte, et le retour doit rester possible. Les commandes clavier et tactiles, le focus, la perte de visibilité et l’arrêt du runtime doivent libérer les entrées.

Aucune position V237 supplémentaire n’est persistée. La carte V234 conserve son propriétaire, le canal sélectionné et ses collectes. Une réouverture ou un rechargement replace l’opérateur au centre du canal sauvegardé ; la coordonnée exacte du dernier pas, la direction et le tick restent transitoires. Les interactions délèguent les preuves et collectes V234 existantes. Marcher n’accorde ni monnaie, XP, personnage, stage ou nouveau droit.

## Preuves et limites

Les résultats V236 sont historiques : 3 171 cas gameplay, 240 contrôles d’historique distincts et 324 contrôles navigateur/hors connexion, avec leur reçu de livraison et leurs fixtures. Le premier passage historique avait une divergence d’empreinte pendant le dernier nettoyage de fin de fichier ; le fichier V156 relancé sur les octets gelés passe sept cas, sans addition de leurs recouvrements. Ces nombres ne sont pas transférés à V237.

Les sept nouvelles suites passent **120 cas uniques** après l’épinglage final du moteur : diagnostics 15, reprise pédagogique 25, relations 18, Clash 21, marche 17, runtime 11 et interface 13. Les sous-comptes sont inclus dans ce total. L’identité native est **f8bf12d3…07663a, 131 modules**. Ces tests correspondent aux fonctions réelles du moteur : contacts et jauges gagnés, projectile/attaque/HP/RNG conservés au point reconstruit, KO aérien et relecture exacte, progression de Distance/Garde et passages physiques. Les 56 passages aller/retour des 14 liaisons utilisent leurs preuves historiques déclarées. DOM/RAF/Canvas/images, propriétaires, stockage refusé et données corrompues restent des fixtures explicites, distinctes des réussites natives.

Les trois recettes Chromium source passent **321 contrôles** : 142 pour les relations/Clash, 93 pour la marche et 86 pour la reprise/diagnostics. Les derniers parcours pédagogiques prouvent les vrais pixels des volumes visibles, aux trois formats, après correction du panneau opaque et de sa position. La marche a corrigé la perte d’un tap d’interaction entre deux images. Les refus de stockage, fragments et rechargements sont éprouvés sans gain économique ; le test de récupération des replays injecte uniquement un JSON illisible dans leur clé dédiée et dans un contexte séparé. Les observations conservent leurs octets exacts et précèdent le dernier épinglage de l’identité du replay ; les résultats de relations précèdent aussi les derniers réglages du panneau de laboratoire. Ils ne certifient pas les futurs artefacts.

Le catalogue peut résoudre quatre phases, mais l’interface V237 affiche les introductions admises et réserve ses nouvelles relations de victoire, défaite et égalité aux exhibitions libres hors tournoi et hors résultat ou sauvegarde en attente. Les parties payantes, tableaux de tournoi et erreurs gardent leur reçu prioritaire sans nouvelle légende de relation sous celui-ci. Le titre natif et la relation restent lisibles en exhibition libre : leur toast redondant est masqué et le retour est dégagé en paysage. Les reçus CR/XP, confirmations de règlement et erreurs de sauvegarde restent visibles dans leurs autres contextes. La fermeture du combat retire le marqueur visuel pour ne pas transmettre ce masquage à la partie suivante.

Les 120 cas ciblés V237 et les 13 cas historiques du runtime V232 passent après la première correction visuelle ; la fixture V232 déclare le callback de propriétaire stable fourni par le vrai constructeur. La recette source renforcée d’exhibition libre passe ensuite 77 contrôles, 15 captures et aucune erreur, avant le dernier bornage des légendes payantes et de tournoi. Ces observations ne sont pas transférées aux derniers octets de ce bornage ; les régressions gelées et la recette des nouveaux builds restent séparées. Les réexécutions ne gonflent pas le nombre de nouveaux cas et aucune règle physique, récompense ou compatibilité de replay n’est assouplie.

L’audit documentaire vérifie les sources, chemins et ancres conservés. Les succès ciblés et observations source ne clôturent pas les appareils physiques, le coût synchrone de resimulation, la matrice complète de paires/géométries ni toutes les lignes de la Bible. La régression générale, les deux distributions, leurs octets, les parcours sur le commit nommé et les vrais redémarrages hors connexion restent séparés ; les reçus finaux sont conservés hors des distributions.

Les commandes déclarées de reproduction sont :

```sh
npm run test:trials:v237
npm run check
npm run build:trials
npm run check:built
npm run check:trials:built
```

Le gel doit suivre la stabilisation des modules, du runtime, de l’interface et de l’identité du moteur. Aucun test d’historique ne doit courir pendant une réécriture de ses reçus. La matrice partagée, les deux builds, leurs octets, les parcours sur leur commit nommé, les redémarrages hors connexion et la publication restent des étapes séparées. Ces documents et leurs outils demeurent exclus des distributions.

La Bible reste partielle : scènes et phases peintes par identité, matrice anatomique, chorégraphies et finitions d’équipe, relations complètes, parcours des 184 modèles restants, transitions entre arènes, autres confrontations, vaste exploration, réseau/rollback/classement et droits temporaires. Les refus artistiques historiques restent conservés et aucun dessin absent n’est compté. P3 demeure un ordonnancement local demandé, pas une priorité attribuée à la Bible. Aucun taux global de fidélité 1:1 ou de complétude n’est annoncé.
