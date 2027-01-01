# V226 · Monter à bord de la flotte de service

Cette extension relie la flotte de carrière de la Marche d’Ophir à la navigation locale. Elle reprend [V111](SPEE_USCM_V111_FLOTTES.md), [V204](SPEE_USCM_V204_BATIMENTS_LIEUX_FLOTTE.md), [V211](SPEE_USCM_V211_VOL_ORBITAL.md), les [intérieurs de patrouille](V226_INTERIEURS_PATROUILLE.md) et le [trafic orbital](V226_TRAFIC_ORBITAL.md). Les six coques, leurs routes et le calendrier viennent du jeu. Les quarts, noms des 24 membres d’équipage, coûts de préparation, temps de transfert et postes de mouillage sont des choix d’équilibrage SPEE.

## Du Vesta au navire

1. En carrière, à Kaldor-B ou dans un autre système d’Ophir, prendre le Cheyenne en patrouille. S’installer au poste de pilotage au hangar, toutes les personnes embarquées. Fermer la rampe et assurer le M577 si présent. La commande **N · Vol planétaire** reprend les contrôles d’accès de la patrouille.
2. Appuyer sur **U · Trafic orbital**. Choisir **Flotte de service** ou un triangle bleu du radar. La liste montre les bâtiments de la section, le trajet en cours des unités lointaines et l’échéance d’un chantier payé. Un transfert physique exige que la coque et le Vesta soient dans le même système, sur l’orbite de desserte.
3. Vérifier la distance et le devis de carburant. Lancer le rendez-vous, puis activer **Amarrer** et **Entrer à pied** avec la commande contextuelle, **E** ou **Entrée**. La cabine pressurisée assure le transfert en 3,8 s.
4. Marcher avec les commandes ordinaires de déplacement et viser une console. **Ctrl** permet d’emprunter un passage bas. Les quatre ponts sont accessibles par les ascenseurs, échelles et monte-charges du plan. **U** donne accès aux postes par lettre de pont. Choisir une ligne déclenche la marche assistée, avec passage des portes et utilisation des ascenseurs. Bouger ou tourner interrompt la marche. Arrivé devant le poste, agir avec **E** ou le bouton affiché.
5. Sur le pont A, la console de destination propose le système suivant. Devant cette console, **U** permet aussi de régler un cap précis. Le choix reste soumis aux contrôles de la table des étoiles. En soute, préparer éventuellement un lot. Relever ou soigner l’équipage, régler la propulsion, puis revenir à la passerelle pour signer. Une seconde activation au même pupitre retire la signature.
6. **X · Sas** guide le visiteur jusqu’à la navette. Il peut revenir à bord, désamarrer et poursuivre les rendez-vous ou choisir **R · Retour au Vesta**. Une signature en attente impose de libérer le mouillage par un trajet guidé. Le premier trajet achevé déclenche le départ du bâtiment. Au hangar, la patrouille retrouve sa navette, ses personnes, son matériel et le même M577. Les boutons tactiles et les actions manette de validation et de retour restent disponibles.

Le vol libre, les archives, le simulateur et Sol restent indépendants de ce registre. Les autorisations de carrière et l’interdiction du saut interstellaire avec le Cheyenne demeurent applicables. Les ordres de la maquette V204 restent utilisables au retour de la navigation.

## Conséquences de carrière

| Bâtiment | Action de la section | Résultat et contraintes |
| --- | --- | --- |
| Halde et Tadorne | Préparer un lot d’alliage destiné à une autre colonie | De 1 à 20 unités selon le stock. Débit au départ, réception et paiement selon la tarification du théâtre. Un trajet à vide reste possible. |
| Marguerite | Régler le chargement d’oxygène | De 5 à 40 unités selon la place libre et les livraisons attendues. Coût unique de 40 RQ au départ. En cas de saturation ultérieure, l’oxygène restant attend à quai sur le même reçu. |
| Falaise et Brisant | Escorter une colonie en crise | Les seuils de coque, le recul éventuel et les dégâts sont ceux de V204. Les dommages touchent aussi le second du quart et les capteurs. |
| Courlis | Relever un système | La première reconnaissance d’un système rapporte les 60 crédits du registre existant. |
| Tadorne ou Brisant en chantier | Souder le bâti aux postes d’atelier, de service ou de coque | Commande initiale payée depuis la passerelle du Vesta, un chantier à la fois. Douze jours de base, un quart de soudure par jour partagé avec V211. Le chantier effectue le dernier jour. |

- Le registre comporte une section de deux personnes en quart et une section de relève. En traversée, la fatigue augmente de 14 par journée active et diminue de 18 au repos. Une relève apte prend la suite à partir de 75. Un membre sous 36 de santé ou au-dessus de 85 de fatigue empêche de donner un nouvel ordre sur place.
- Les soins utilisent une des deux trousses du bord. Une intervention restaure 42 points au membre le plus atteint, ou 76 sur le ravitailleur. Les réparations utilisent les kits techniques de la coque. Le réapprovisionnement à Kaldor-B coûte 18 RQ et exige un manque effectif. Un retour anticipé au bassin coûte la moitié des points de coque à reprendre, arrondie au supérieur, pour douze points par jour.
- Une préparation par trajet consomme 1 L et, pour les escorteurs, 20 coups. Les postes de garde, d’exercice, de réglage, de refroidissement, de balayage ou de mise en batterie donnent accès à cette préparation commune. Elle économise un point d’usure. Sous 25 % de coque, seul Kaldor-B peut être choisi. Les baies d’équipements vides restent sans effet. Les modules du vaisseau personnel restent dans son armement de patrouille.
- La traversée stratégique utilise le trajet de V204 à 0,9 année-lumière par jour. Le registre de guerre réserve la matière ou les réquisitions à la séparation. Le reçu unique retient le lot à bord jusqu’à l’arrivée. Ensuite, les deux tours usuels du théâtre assurent le déchargement. L’avancement normal de ces tours dépend toujours de la progression de la campagne. Le tableau distingue le dernier passage, les tours restants et un éventuel reliquat à quai.
- Retirer une signature ou appeler un secours avant séparation laisse la matière disponible. Un départ refusé après réservation libère la matière ou les réquisitions une seule fois. La préparation faite avec les consommables du bâtiment lui reste acquise. Une arrivée ordinaire issue de la table garde son fonctionnement antérieur.

## Simulation et sauvegarde

`duty-navigation.mjs` confie l’accès au registre à la seule navigation de carrière autorisée. `fleet-watch.mjs` conserve les équipes et les reçus. `fleet-calls.mjs` projette les unités présentes dans le repère orbital du port. Une traversée distante reste décrite par ses deux systèmes et la fraction du segment parcourue. Les journées échues en vol font avancer la carrière, même durant une accélération temporelle. Le temps déjà imputé est déduit du règlement de la patrouille.

Les sauvegardes antérieures sans `fleetWatch` gardent leurs coques et ordres. La section apparaît à la première visite ou traversée. Une signature exige le bon bâtiment, un reçu engagé exige un seul trajet cohérent, et le rechargement du chantier préserve la soudure du jour. Le trajet local reprend la cabine, la position du corps, les ouvrants, le travail en cours et sa destination. Une route assistée est recalculée depuis la pose restaurée.

Les postes se trouvent à 2 350 m de l’axe du port. Le rendu `fleet-view.mjs` garde au maximum six unités de service locales, dont une à trois détaillées selon la qualité, en plus du budget civil. Un seul intérieur est actif. Le pont occupé ou la cabine de transfert remplace l’extérieur détaillé à l’écran. `fleet-crew.mjs` utilise les sièges existants et des formes originales, avec les plaques et voyants de quart. Les axes et les volumes viennent des plans de patrouille.

## Vérification

À la racine du dépôt, exécuter les contrôles de simulation et de géométrie avec les dépendances du projet installées.

```sh
node --test scripts/verify-spee-fleet-v226.mjs tools/spee-preview/verify-fleet-view.mjs
```

Le test Chromium cible une instance locale du jeu. La création de la carrière de test et sa remise au pilotage utilisent le banc QA. Les menus, la sauvegarde, les rechargements, la caméra et les commandes de bord passent par le jeu. Le banc accélère le temps entre les observations.

```sh
BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-fleet-browser.mjs /tmp/spee-fleet
```

Les 13 scénarios de simulation couvrent notamment les 294 positions de commande des six plans, la sortie d’un conduit bas, les ordres distants, les paiements, le refus, la perte de propulsion, les reçus altérés, le trop-plein d’oxygène et la soudure du jour. Deux scénarios Three.js vérifient les six enveloppes, les vues depuis la cabine, les membres d’équipage, les budgets de détail, la succession de chantier et la libération des ressources.

## Limites

L’aménagement est provisoire. Les 49 positions abordables par navire comprennent les transferts et les baies vides. Les personnels restent à leurs sièges avec des poses et états de quart. Le joueur commande une traversée de la section depuis la passerelle et regagne sa navette pour la libérer. Le déplacement interstellaire hors écran suit la simulation stratégique existante. Les noms, couleurs et habillages de cette section restent propres au projet.
