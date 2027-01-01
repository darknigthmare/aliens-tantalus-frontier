# V226 — Rencontres et bestiaire jouable

## Jouer à C-02

Depuis l’accueil, ouvrir **Armurerie et essais**, sélectionner une arme, régler son montage puis choisir **C-02 · Épreuves** et **Bestiaire**. Les six épreuves antérieures restent disponibles sous **Pas de tir**. Chaque fiche du bestiaire indique le nombre d’adversaires et une parade avant de lancer l’exercice. La sélection se fait à la souris, au clavier, à la manette ou au toucher.

Les 55 fiches se répartissent en six familles. Dix fiches reprennent les combattants de terrain. Les 45 autres utilisent des silhouettes d’entraînement articulées en primitives, avec leurs propres équipements et gabarits. Les tactiques, noms de jeu, formes, chiffres et durées sont des adaptations SPEE. Les rapprochements avec les registres documentaires indiquent l’origine d’une demande de gameplay.

- Les parois et les portes arrêtent les trajectoires. Une charge ou un bond garde sa direction après le signal de départ. Se décaler est plus utile que reculer en ligne droite.
- Le M314 suit le déplacement. Une silhouette embusquée immobile peut lui échapper. Le kit à rayons X distingue l’activité biologique, les synthétiques et les automates. Un brouilleur posé interrompt les machines à portée.
- Une fois agrippé au visage, répéter **Utiliser**. Une prise du synthétique de service se dégage en maintenant la commande indiquée. Une reddition met fin à la menace sans devoir tirer de nouveau.
- L’exercice se termine quand la menace a cessé et que les derniers projectiles sont retombés, ou quand le Marine succombe. Le bilan permet de rejouer ou de revenir à l’armurerie. Le record par fiche et par arme reste à l’établi pendant la session.
- Chaque adversaire hors de combat rapporte 100 points, chaque crête brisée 40. Une esquive vaut 12 points, une interruption 15 et un choc contre une paroi 20. Le cumul de ces trois manœuvres est plafonné à 65 points par adversaire. Une réussite ajoute les points de vie restants.
- La salle reçoit une copie du prêt avec ses munitions et accessoires. Elle n’offre aucune caisse de ravitaillement. L’exercice ne rapporte ni solde ni progression et ne modifie aucun emplacement de carrière. Il ne se reprend pas en cours de combat. Les armes AVP sont exclues de ce sélecteur.

## En opération

Le moteur conserve la recherche par les sens, les conduits, le stress, les redditions et le couvert de [l’IA de terrain](V226_IA_TERRAIN.md). Il ajoute un temps de préparation, un engagement physique et un délai de récupération. Les attaques balayent de petits segments avec le même solveur de collision que la marche. Une charge peut rencontrer quelqu’un sur son trajet ou se briser contre une cloison. L’interruption par filet ou étourdissement interrompt aussi la pose et ramène un sauteur au sol. Les contacts sur le blindage du M577 conservent leur propre traitement.

| Menace | Comportement observable | Réponse utile |
|---|---|---|
| Drone et guerrier | Le premier feinte sous une lampe braquée. La blessure du second mobilise les alliés proches qui le voient. | Conserver une sortie latérale et surveiller les approches du groupe. |
| Coureur et mutant rapide | Feinte et saut en arc avec des cadences différentes. | Casser l’axe après le départ ou arrêter le bond. |
| Œuf et parasite | Détection des hôtes admissibles, bond puis tentative d’agrippement. | Garder ses distances. ALDEN-3 et les hôtes immunisés ne déclenchent pas une éclosion par proximité. |
| Chargeur et Prétorien | Une crête amortit les impacts balistiques hauts de face. Une charge bloquée laisse une fenêtre de tir. | Tirer au flanc ou bas. L’épuisement de la protection déclenche un signal. |
| Chef de la ruche | Ancrage au cœur de Silene, appels des gardes aux deux seuils de santé, charge et balayage en secteur. | Combattre à distance, quitter le secteur balayé et éviter la gerbe à la chute. |

Au chapitre 8, les salles de la ruche disposent de 5,70 m sous plafond pour une reine de 4,40 m et la résine suspendue. La position de départ tirée dans le cœur du processeur reste la même si le volume central est dégagé. Les passages ordinaires, leurs identifiants et les points d’objectif restent en place. Le chef se libère après une blessure, la défaite de ses gardes ou la détection d’un adversaire proche. Son gabarit l’empêche de sortir par les passages de 2,50 m. Sous 67 % puis 32 % de santé, la reine peut appeler ses gardes, même en se repliant. Il faut une cible visible à moins de 16 m et le temps de finir le cri. Les deux appels accélèrent les alliés présents, sans créer de renforts gratuits.

Les œufs fixes gardent leur socle. Les œufs libres occupent une case jusqu’à leur destruction. Celle-ci ouvre immédiatement le passage à l’escouade. Le point de contrôle conserve la progression d’éclosion, les captifs, les personnes libérées, la couvée et la santé de la reine. La lecture des premiers relevés d’outils V226 reste prise en charge. La reprise ne recrée aucun captif absent d’un ancien relevé.

Au chapitre 12, la défense conserve le chef de la troisième vague prévue au scénario. Le Prétorien baisse sa crête au voisinage des passages bas. Les vagues des défenses de carrière admissibles conservent leur horloge et l’identité des combattants par groupe. Les absents, blessures, protections, appels et état d’ancrage survivent à la reprise. La sauvegarde reste un point de contrôle. Les attaquants reprennent position dans leur secteur et acquièrent une cible de nouveau. Une action en cours, un rayon ou un projectile en vol ne rejoue aucun dégât au chargement.

Les extensions de combat laissent aux Archives historiques, à l’option AVP, aux parcours de tir antérieurs et à la faune des sites planétaires leurs règles propres. Les nouvelles silhouettes ne figurent pas dans les populations de carrière.

## Suivi du point 102

Le rapprochement de FID-MASTER-06, AFE-C01 et DD-C03 repose sur [V110](../../src/afe2-roster-v110.js) et [V117](../../src/enemy-coverage-v117.js). Le tableau ci-dessous distingue les identifiants documentaires des exercices originaux de C-02.

| Référence | Exercice | Mécanique vérifiable |
|---|---|---|
| `afe1/irradiated-spitter` | Salve corrosive | Trois arcs séparés, impacts et flaques arrêtés par le couvert. |
| `afe1/three` | Trois assauts | Enchaînement de trois bonds puis récupération prolongée. |
| `afe1/pathogen-husk` | Mue | À mi-vie, perte de l’enveloppe, courte immobilisation et accélération. |
| `afe1/maintenance-synth` | Réparateur | Déplacement vers une unité blessée et transfert dans la limite de sa réserve. |
| `afe1/overcharged-warden` | Relais en surcharge | Décharge orientée avec effet visuel et perte de précision si elle touche. |
| `afe2/siren` | Guetteur sonore | Appel interruptible qui accélère les alliés de son groupe à portée. |
| `afe2/gasbag` | Poche de brume | Nuage local, visibilité réduite et exposition périodique vérifiée contre le couvert. |
| `afe2/wey-yu-worker` | Manutentionnaire | Bras de manutention, poussée et gêne à la visée. |
| `dark-descent/titan` | Colosse | Charge, protection et choc radial. Profil indépendant des matriarches. |
| `dark-descent/numinous` | Meneur | Restaure le moral des humains proches encore au combat. Une reddition reste acquise. |
| `dark-descent/wy-private-security` | Sécurité privée | Binôme, couvert, tir, moral et possibilité de reddition. |

Pour AFE-C03, les cinq exercices **Marteau**, **Châssis bas**, **Châssis de poursuite**, **Brûleur mobile** et **Tir courbe** mettent en jeu les réactions demandées. Leurs dimensions sont des gabarits SPEE. Les métadonnées historiques de [V112](../../src/enemy-automaton-adaptations-v112.js) et [V113](../../src/enemy-afe2-adaptations-v113.js) restent inchangées.

AFE-C02 reste ouvert. Les sources disponibles laissent `crawler-turret`, `engineer-husk` et `spore-thrower` sans identité vérifiée. Le sélecteur ne crée aucune équivalence avec les profils déjà présents. Le travail de simulation ne certifie ni modèles officiels ni dimensions canoniques.

Le comportement général s’appuie également sur la [Bible SPEE](BIBLE_SPEE_USCM.md), [V119](SPEE_USCM_V119_XENOMORPHES.md), [V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md), [V154](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md), [V162](SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md), [V175](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md) et les modèles fournis de [V197](SPEE_USCM_V197_XENOMORPHES.md).

## Vérifier

À la racine du dépôt, avec les dépendances de prévisualisation installées, lancer les contrôles de simulation et de géométrie.

```sh
node --test scripts/verify-spee-bestiaire-v226.mjs tools/spee-preview/verify-contact-models.mjs
```

Le contrôle des 55 exercices utilise d’abord le M41A du prêt. Il rejoue chaque fiche avec le M56, son harnais stabilisé et sa liaison infrarouge. Le bras se replie puis se déploie à la demande de tir. Aucune balle ne part pendant l’extension. Le contrôle vise le centre de la cible et vérifie le décompte des munitions. Les tests de géométrie vérifient les appuis et les axes de tir des 45 formes, puis échantillonnent les sommets animés des deux chefs fournis. Le parcours du chapitre 8 utilise la graine 2179 en difficulté normale avec ALDEN-3, Marceau et Mensah. Le pilote de test s’arrête pour viser, tire, se soigne et extrait son équipe sans invincibilité. Le résultat de ce trajet déterministe ne mesure pas un taux de réussite général.

Sur une prévisualisation locale déjà lancée, le parcours navigateur ouvre les écrans du jeu, lance les exercices, pilote les commandes de combat dans la simulation puis vérifie le bilan et le retour. Le mode de test ne crée aucun adversaire artificiel et ne force aucun dégât.

```sh
BASE_URL=http://127.0.0.1:5173/ SPEE_RETRY=1 node tools/spee-preview/verify-encounter-browser.mjs ../scratch/outils-contacts
```

`PLAYWRIGHT_MODULE` et `CHROMIUM` permettent de désigner les installations locales. `SPEE_SOFTWARE=1` réduit la résolution de rendu et coupe les ombres sur les machines sans accélération graphique. Les parcours couvrent un affichage en français, une entrée manette simulée et un écran tactile émulé en anglais de 390 × 844. Les essais ne remplacent pas une mesure de fluidité sur téléphone.
