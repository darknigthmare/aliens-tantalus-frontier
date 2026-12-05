# CODEX LEVEL DESIGN V110 - RECONSTRUCTION FILM-AUTHORED

## 0. Statut

V109 est retire comme reference de level design. Ses systemes gameplay restent dans la pile pour compatibilite, mais ses placements proceduraux ne servent plus de canon spatial ou decoratif. V110 reconstruit les 20 chapitres / 60 salles a partir de plans explicitement authores et audites cinq fois.

## 1. Hierarchie des sources

### Rang 1 - Film Alien Resurrection
Architecture visible, proportions, fonctions, matières, circulation montrée et setpieces.

### Rang 2 - Scénario + production design + photographie de plateau
Fonctions explicitement décrites, lumière intégrée, grilles, nervures, volumes hors champ immédiat.

### Rang 3 - Jeu officiel Alien Resurrection / documents de production
Seulement pour connecter ou détailler des zones non filmées, sans contredire le film.

### Rang 4 - Jeux 2D/2.5D du genre
Lisibilité, staging combat, boucles, retours, raccourcis — jamais pour réinventer l’architecture canon.

### Rang 5 - Invention Tantalus
Dernier recours, signalée comme adaptation, fonctionnelle et cohérente avec les quatre rangs supérieurs.

Sources de travail :

- **Alien Resurrection (1997)** - Primary visual/canonical sequence reference. - film://alien-resurrection
- **American Cinematographer - Malevolent Mutations: Alien Resurrection** - Production design, built-in lighting, gratings, ribs, cavernous sets. - https://theasc.com/articles/alien-resurrection
- **Alien Resurrection screenplay** - Room functions, host chamber, conference hall, FATHER/45V, route beats. - https://assets.scriptslug.com/live/pdf/scripts/alien-resurrection-1997.pdf
- **GameSpot - Alien Resurrection Update** - Secondary source for production drawings/unfilmed ship areas only. - https://www.gamespot.com/articles/alien-resurrection-update/1100-2452148/
- **GameSpot - Aliens: Infestation Review** - 2D ship exploration/readability benchmark. - https://www.gamespot.com/reviews/aliens-infestation-review/1900-6346310/
- **MobyGames - Alien vs. Predator (Arcade, 1994)** - 2.5D brawler staging reference only. - https://www.mobygames.com/game/63136/alien-vs-predator/

## 2. Grammaire filmique non negociable

- Auriga : grands volumes nervures, surfaces metalliques/grillees, lumiere integree aux structures, repetition fonctionnelle des panneaux et passages techniques.
- Betty : plus ancien, serre, chaud, bricolage visible, plaques rapportees, cables et worklights.
- Ruche : metal Auriga encore lisible au seuil, puis contamination/resine de plus en plus dominante ; pas de papier peint organique uniforme.
- Setpieces : la fonction et le point focal priment sur la densite. Les cuisines, le shaft, le Betty et le final restent volontairement plus lisibles.

## 3. Grammaire jeu - ce qui est emprunte, et ce qui ne l est pas

- **Aliens: Infestation** sert de benchmark de lisibilite d exploration 2D, de pieces ayant une fonction distincte et de corridors tendus. Il ne fournit pas l architecture Auriga.
- **Alien vs. Predator Arcade** sert seulement au staging des grandes melees 2.5D : profondeur, contournement et entree des vagues. Il ne fournit pas les props ou la forme des salles.
- **Alien Resurrection (jeu officiel)** n est qu une source secondaire pour les connexions ou parties de vaisseau non filmees, car ses concepteurs disposaient des dessins de production. Tout set montre a l ecran reste prioritaire.

## 4. Methode des cinq audits

1. **A1 FILM_REFERENCE** - verifier sequence, fonction et source avant de dessiner.
2. **A2 SPATIAL_FUNCTION** - verifier circulation, entrées/sorties, continuites et reutilisations de lieux.
3. **A3 GAMEPLAY_GENRE** - verifier que 2D, 2.5D, verticalite, cover et encounters decoulent du lieu.
4. **A4 DRESSING_CAUSALITY** - verifier chaque cluster de props, son ancrage, sa fonction et les familles interdites.
5. **A5 VISUAL_QA** - verifier le rendu : aucune porte/ladder flottante, aucun prop sans cause, aucune interaction masquee, aucun placeholder plat.

## 5. Regles V110 FA01-FA80

### FA01 - Le film prime sur toute recette procédurale ou générique.
**Pourquoi :** Évite qu’un thème de jeu écrase le décor réel.
**Controle :** Chaque salle cite au moins une base de rang 1–3.

### FA02 - Aucun prop décoratif n’est placé par tirage aléatoire dans V110.
**Pourquoi :** Le placement doit raconter une fonction précise.
**Controle :** Le fichier V110 ne contient ni random, ni seeded, ni hash de placement.

### FA03 - Chaque salle reçoit exactement une fonction primaire formulable en deux à cinq mots.
**Pourquoi :** Une pièce sans fonction devient du remplissage.
**Controle :** Champ function non vide.

### FA04 - Tout cluster de props possède un purpose et un ancrage floor/wall/ceiling.
**Pourquoi :** Évite les objets flottants et les familles incohérentes.
**Controle :** Chaque prop matérialisé conserve purpose + anchor.

### FA05 - Les trois segments d’un chapitre forment une chaîne spatiale causale.
**Pourquoi :** Le joueur doit comprendre où il va et pourquoi.
**Controle :** Les seams x1/x0 sont continus.

### FA06 - Les portes correspondent à un sas, une cloison, un seuil ou un cadre architectural visible.
**Pourquoi :** Interdit les portes flottantes.
**Controle :** Chaque porte tombe sur une couture de salles ou un point de fonction.

### FA07 - La verticalité n’existe que si la fonction de la salle la justifie.
**Pourquoi :** Évite plateformes/échelles posées pour faire jeu vidéo.
**Controle :** Chaque chapitre avec ladder a une rationale authorée.

### FA08 - Le sol principal reste continu dans les laboratoires, coursives, conférence et Betty sauf événement scénaristique.
**Pourquoi :** Préserve la vraisemblance du vaisseau.
**Controle :** Aucune chaîne de plateformes arbitraires.

### FA09 - Le dock privilégie l’échelle, les bras d’arrimage et passerelles de maintenance, pas un parcours de plateformes.
**Pourquoi :** Le dock est un bassin de sous-marin, pas un niveau Mario.
**Controle :** Chemin au sol complet + passerelles secondaires.

### FA10 - La chambre des hôtes garde ses cryotubes lisibles et ordonnés.
**Pourquoi :** Le set doit raconter immédiatement l’élevage d’hôtes.
**Controle :** Cryotubes + observation + mécanisme d’œufs présents.

### FA11 - Le mécanisme d’œufs est au plafond de la chambre des hôtes.
**Pourquoi :** Correspond à la mise en scène décrite.
**Controle :** Cluster egg-carousel ancré ceiling.

### FA12 - La zone de confinement répète cellules, verre, drains et contrôle de conditionnement.
**Pourquoi :** La répétition est fonctionnelle, pas décorative.
**Controle :** Cell bank + conditioning console + observation.

### FA13 - La brèche acide crée elle-même le passage vertical.
**Pourquoi :** L’événement scénaristique doit générer la route.
**Controle :** Descente concentrée autour du trou fondu.

### FA14 - La baie des capsules est le seul grand puits vertical de l’évacuation.
**Pourquoi :** La verticalité suit la fonction de lancement.
**Controle :** Ladders limitées à la baie des capsules.

### FA15 - La salle de conférence conserve panier, lignes improvisées, tables/chaises ; pas de machines de gym.
**Pourquoi :** Corrige une erreur de V109.
**Controle :** Familles gym-machine/armory-heavy interdites.

### FA16 - Le Clone Lab est numéroté et répétitif de manière contrôlée.
**Pourquoi :** La répétition doit avoir une signification narrative.
**Controle :** Clones 1–6 en série, Clone 7 isolé.

### FA17 - Les cuisines noyées conservent des repères culinaires et techniques avant immersion.
**Pourquoi :** La navigation sous l’eau nécessite mémoire spatiale.
**Controle :** Hottes/rangements/portes/repères fixes.

### FA18 - Le monte-charge repose sur le puits de fret, pas sur un empilement de plateformes génériques.
**Pourquoi :** Le chapitre est vertical par fonction.
**Controle :** Lift/shaft/landings dominants.

### FA19 - La chapelle FATHER reste une chapelle technique avec port manuel, pas une cathédrale de serveurs.
**Pourquoi :** Corrige une extrapolation V109.
**Controle :** manual FATHER port + chapel fixtures ; server-wall interdit.

### FA20 - Level 1 utilise le terminal 45V et un corridor de service identifiable.
**Pourquoi :** Ancre spatialement Wren et Purvis.
**Controle :** console 45V + accès Betty.

### FA21 - La ruche conserve d’abord du métal Auriga sous la résine, puis devient organique.
**Pourquoi :** La contamination a une progression lisible.
**Controle :** Threshold mixte, cœur dominé par résine.

### FA22 - Les chapitres 16 et 17 réutilisent le même espace royal avant/après naissance.
**Pourquoi :** Crée mémoire spatiale et cohérence.
**Controle :** continuity royal-waste-tank.

### FA23 - Le chapitre 18 réutilise Level 1 et le dock appris plus tôt, mais endommagés.
**Pourquoi :** La fuite doit revisiter un lieu, pas inventer un nouveau tunnel.
**Controle :** continuity dock-escape + props damaged.

### FA24 - Le Betty est plus étroit, chaud et bricolé que l’Auriga.
**Pourquoi :** Contraste de production design.
**Controle :** patch plates, exposed cables, warm worklights.

### FA25 - Le final garde un grand espace négatif autour du hublot et de la poignée.
**Pourquoi :** La mécanique doit être lisible instantanément.
**Controle :** Pas de crates/covers/résine dense dans la baie.

### FA26 - Les obstacles de combat proviennent du mobilier réel de la salle.
**Pourquoi :** Évite les caisses génériques partout.
**Controle :** Conference→tables, security→desk/barrier, dock→clamps/pallets.

### FA27 - Un cover n’est ajouté que si son objet existe dans le dressing de la salle.
**Pourquoi :** Collision et rendu doivent correspondre.
**Controle :** Cover id renvoie à une famille fonctionnelle.

### FA28 - Une preuve MIRE apparaît dans un lieu où elle pourrait réellement être produite ou abandonnée.
**Pourquoi :** La collecte doit renforcer le monde.
**Controle :** Placement par centre de salle fonctionnel.

### FA29 - Les props médicaux restent dans les zones médicales/clonage/hôtes.
**Pourquoi :** Évite les mélanges de familles.
**Controle :** Blacklist par salle.

### FA30 - Les équipements dock/cargo restent dans dock/cargo et ne migrent pas dans FATHER ou la ruche royale.
**Pourquoi :** Préserve la spécialisation visuelle.
**Controle :** Blacklist par salle.

### FA31 - Les lumières sont intégrées aux murs/plafonds/grilles de l’Auriga plutôt que posées comme lampes de décor.
**Pourquoi :** Respecte la logique du set.
**Controle :** Fixtures rattachées aux structures.

### FA32 - Le Betty peut utiliser des worklights ajoutés et câblages apparents.
**Pourquoi :** Le Betty est bricolé et ancien.
**Controle :** Warm worklight + cables autorisés.

### FA33 - Les grilles et nervures structurent l’Auriga sans devenir des obstacles de gameplay arbitraires.
**Pourquoi :** Le décor sert la silhouette, pas la friction.
**Controle :** Structure visuelle ≠ collision sauf fonction.

### FA34 - La signalétique indique des fonctions réelles : dock, pods, Level 1, FATHER, cargo, airlock.
**Pourquoi :** Évite le faux texte de SF.
**Controle :** Libellés rattachés aux destinations.

### FA35 - Les panneaux narratifs/techniques restent courts et diégétiques.
**Pourquoi :** Évite l’effet texte-dev.
**Controle :** Pas de phrases de conception dans le décor.

### FA36 - Chaque salle possède une zone de respiration à l’entrée, à l’objectif et à la sortie.
**Pourquoi :** La densité ne doit pas nuire au jeu.
**Controle :** Aucun cluster majeur dans ces zones.

### FA37 - Les setpieces critiques utilisent moins de props que les zones de transition.
**Pourquoi :** La lisibilité prime sur la densité.
**Controle :** Final/underwater/shaft = densité réduite.

### FA38 - Les cuisines noyées restent profile-2d.
**Pourquoi :** La nage verticale libre ne doit pas se mélanger aux lanes 2.5D.
**Controle :** viewMode profile-2d.

### FA39 - Le shaft reste profile-2d vertical.
**Pourquoi :** La lecture haut/bas y est structurelle.
**Controle :** viewMode profile-2d.

### FA40 - Le Betty des chapitres 19–20 reste profile-2d étroit.
**Pourquoi :** La claustrophobie fait partie du combat Newborn.
**Controle :** viewMode profile-2d.

### FA41 - La 2.5D n’est utilisée que dans les grands volumes ou les mêlées ouvertes.
**Pourquoi :** Le genre sert la scène, pas l’inverse.
**Controle :** Dock/conference/hive ouverts seulement.

### FA42 - Dans une zone 2.5D, la ligne centrale est dégagée et les obstacles sont décalés vers les bords/lanes.
**Pourquoi :** Préserve une route directe lisible.
**Controle :** Chemin central continu.

### FA43 - Une arène 2.5D ne reçoit pas de plateforme verticale supplémentaire sans passerelle réellement visible.
**Pourquoi :** Évite les collisions incohérentes.
**Controle :** Platforms secondaires = gantry/resin path explicitement nommé.

### FA44 - Les rencontres ennemies sont placées dans des espaces où leur comportement peut s’exprimer.
**Pourquoi :** Évite facehuggers/boss coincés dans un sas.
**Controle :** Spawns hors des coutures et espaces négatifs.

### FA45 - Facehuggers et œufs sont réservés aux lieux qui les justifient : host prep, shaft trap, hive.
**Pourquoi :** Cohérence biologique.
**Controle :** Pas d’œufs dans dock/chapelle/Betty.

### FA46 - Les Xénomorphes adultes émergent des cellules, maintenance, contamination ou ruche, pas d’un fond vide.
**Pourquoi :** Les apparitions doivent avoir une origine spatiale.
**Controle :** Spawn proche d’une origine crédible.

### FA47 - Un retour dans un lieu réutilise les mêmes repères structuraux.
**Pourquoi :** La mémoire du joueur est un outil de cohérence.
**Controle :** Dock ch2/ch18 conserve silhouette/gantries.

### FA48 - Les dommages d’un lieu revisité modifient les mêmes objets au lieu d’en générer de nouveaux sans lien.
**Pourquoi :** La destruction raconte le temps.
**Controle :** Versions damaged des mêmes familles.

### FA49 - La résine épouse angles, supports, cocons et conduits ; elle ne tapisse pas uniformément tout le set.
**Pourquoi :** La ruche doit sembler construite.
**Controle :** Clusters organiques localisés.

### FA50 - La chambre royale réduit les détails militaires au profit d’un volume organique dominant.
**Pourquoi :** Marque le cœur de la ruche.
**Controle :** Auriga remnants secondaires seulement.

### FA51 - L’architecture prime toujours sur le loot.
**Pourquoi :** Évite que l’inventaire dicte les salles.
**Controle :** Aucune caisse ammo ajoutée juste pour occuper un vide.

### FA52 - Les ressources de gameplay sont placées après le plan architectural, jamais avant.
**Pourquoi :** Sépare conception du monde et équilibrage.
**Controle :** Audit ordre de production.

### FA53 - Une porte verrouillée possède un motif de verrouillage visible et une raison de sécurité.
**Pourquoi :** Évite l’arbitraire.
**Controle :** Containment/host/fire/security doors seulement.

### FA54 - Un mur invisible n’est jamais utilisé pour corriger un mauvais plan.
**Pourquoi :** Le plan doit porter ses propres limites.
**Controle :** Walls visibles et justifiées.

### FA55 - Les changements de perspective se produisent aux seuils architecturaux.
**Pourquoi :** Préserve la compréhension spatiale.
**Controle :** Door/sas/corner/lift seam.

### FA56 - Les transitions de chapitres ne téléportent pas vers un décor sans relation ; elles suivent une fonction de circulation.
**Pourquoi :** Évite l’effet anthology de salles.
**Controle :** Sortie du chapitre nomme la destination suivante.

### FA57 - Les salles hors champ ajoutées par le jeu officiel sont utilisées comme connecteurs, jamais pour remplacer un set filmé.
**Pourquoi :** Respecte la hiérarchie des sources.
**Controle :** Rang 3 seulement après rang 1–2.

### FA58 - Les références de jeux de genre servent la lisibilité et le rythme, pas la décoration canon.
**Pourquoi :** AVP arcade n’est pas une source d’architecture Auriga.
**Controle :** Genre tag gameplay-only.

### FA59 - Les combats de profondeur empruntent le staging beat’em up uniquement dans les grands volumes.
**Pourquoi :** Adapte le genre sans déformer le film.
**Controle :** 2.5D = wide volume.

### FA60 - Les corridors de tension privilégient lecture latérale et silhouettes longues.
**Pourquoi :** Conserve l’horreur/action du Metroidvania.
**Controle :** Profile 2d corridors.

### FA61 - Le joueur doit pouvoir identifier fonction, route et danger en moins de deux secondes.
**Pourquoi :** Critère central de lisibilité.
**Controle :** Audit visuel obligatoire.

### FA62 - Une capture QA montrant un prop sans raison suffit à rejeter la salle.
**Pourquoi :** Empêche le retour du remplissage aléatoire.
**Controle :** Audit 5 visual QA.

### FA63 - Une capture QA montrant une porte flottante suffit à rejeter la salle.
**Pourquoi :** Les portes doivent être architecturales.
**Controle :** Audit 5 visual QA.

### FA64 - Une capture QA montrant une échelle sans destination suffit à rejeter la salle.
**Pourquoi :** La verticalité doit connecter deux fonctions.
**Controle :** Audit 5 visual QA.

### FA65 - Une capture QA montrant un objet en collision avec une interaction suffit à rejeter la salle.
**Pourquoi :** Protège la jouabilité.
**Controle :** Audit 5 visual QA.

### FA66 - Une capture QA montrant un fond vide ou un rectangle-placeholder suffit à rejeter la salle.
**Pourquoi :** Le fallback doit rester thématique.
**Controle :** Audit 5 visual QA.

### FA67 - Une capture QA montrant des familles de props contradictoires suffit à rejeter la salle.
**Pourquoi :** Préserve la fonction primaire.
**Controle :** Audit 5 visual QA.

### FA68 - Le premier audit vérifie les sources et la chronologie avant toute géométrie.
**Pourquoi :** Empêche de polir un mauvais lieu.
**Controle :** A1 FILM_REFERENCE.

### FA69 - Le deuxième audit vérifie fonction, circulation, entrées/sorties et continuité.
**Pourquoi :** Le niveau doit fonctionner comme un lieu.
**Controle :** A2 SPATIAL_FUNCTION.

### FA70 - Le troisième audit vérifie que les mécaniques du genre restent compatibles avec l’architecture.
**Pourquoi :** Évite les plateformes arbitraires.
**Controle :** A3 GAMEPLAY_GENRE.

### FA71 - Le quatrième audit vérifie chaque cluster de props et sa causalité.
**Pourquoi :** Aucun remplissage gratuit.
**Controle :** A4 DRESSING_CAUSALITY.

### FA72 - Le cinquième audit est une lecture visuelle du build, après rendu.
**Pourquoi :** Les données correctes peuvent encore produire une mauvaise image.
**Controle :** A5 VISUAL_QA.

### FA73 - Un chapitre n’est livrable que si les cinq audits passent.
**Pourquoi :** Évite les validations partielles.
**Controle :** approved=true.

### FA74 - Les 20 chapitres sont audités séparément.
**Pourquoi :** Un bon chapitre ne masque pas un mauvais.
**Controle :** 20 audit records.

### FA75 - Les 60 salles possèdent une fiche de fonction/props/interdits/notes.
**Pourquoi :** Le Codex doit être exploitable salle par salle.
**Controle :** 60 room sheets.

### FA76 - Toute invention Tantalus est marquée comme adaptation et ne peut contredire une fonction filmée.
**Pourquoi :** Garde la continuité honnête.
**Controle :** source rank 5 tagged.

### FA77 - Le final conserve hublot, poignée et trajectoire du Newborn comme trois points focaux maximum.
**Pourquoi :** La décompression doit rester claire.
**Controle :** Negative space autour de ces trois éléments.

### FA78 - L’épilogue/Betty ne réutilise pas la grammaire Auriga.
**Pourquoi :** Le changement de vaisseau doit être évident.
**Controle :** Palette/props Betty dédiés.

### FA79 - Les salles d’Auriga non infestées ne reçoivent jamais de décor organique gratuit.
**Pourquoi :** Préserve la progression de contamination.
**Controle :** Hive families interdites avant contamination.

### FA80 - La V110 rejette explicitement l’ancien placement procédural V109 pour la géométrie et le dressing canon.
**Pourquoi :** C’est la correction centrale demandée.
**Controle :** V110 source/rendu utilise uniquement les layouts film-authored.

## 6. Fiches chapitre par chapitre - 20 chapitres / 60 salles

# CHAPITRE 01 - Clone n°8

**Sequence de reference :** Réveil postopératoire -> extraction de la Reine -> tests/observation de Ripley 8
**Continuite spatiale :** `auriga-genetics`
**Bases :** auriga
**Spawn :** 180 - **Station/Sortie :** 4820

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Réveil postopératoire -> extraction de la Reine -> tests/observation de Ripley 8
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 01.1 - Théâtre de récupération

- **Fonction primaire :** `recovery`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1500
- **Signature visuelle :** lit médical central, bras chirurgicaux, verre givré, personnel derrière baie
- **Note de production :** Aucune plateforme de jeu : le set repose sur la lecture clinique.
- **Familles interdites :** cargo-crate, hive-resin
- **Clusters authores :**
  - `rec-bed` - surgical-gurney - ancrage **floor** - offset 620 - x1 - but `set-dressing`
  - `rec-arms` - surgical-arm - ancrage **ceiling** - offset 510 - x3 tous les 190 - but `set-dressing`
  - `rec-screen` - diagnostic-screen - ancrage **wall** - offset 1040 - x2 tous les 170 - but `set-dressing`
  - `rec-glass` - observation-window - ancrage **wall** - offset 250 - x2 tous les 290 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 01.2 - Bloc d’extraction

- **Fonction primaire :** `surgery`
- **Vue :** `profile-2d`
- **Plage :** X 1500 -> 3300
- **Signature visuelle :** table d’extraction, colonne anesthésie, consoles bio, lumière chirurgicale
- **Note de production :** Échelle absente : aucune justification fonctionnelle.
- **Familles interdites :** forklift, ammo-crate
- **Clusters authores :**
  - `ext-table` - surgical-table - ancrage **floor** - offset 2200 - x1 - but `set-dressing`
  - `ext-console` - bio-console - ancrage **wall** - offset 2660 - x2 tous les 150 - but `set-dressing`
  - `ext-light` - surgical-light - ancrage **ceiling** - offset 2150 - x2 tous les 200 - but `set-dressing`
  - `ext-drain` - drain-channel - ancrage **floor** - offset 1840 - x3 tous les 230 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 01.3 - Observation génétique

- **Fonction primaire :** `analysis`
- **Vue :** `profile-2d`
- **Plage :** X 3300 -> 5120
- **Signature visuelle :** baie vitrée, rangées diagnostics, sortie sas laboratoire
- **Familles interdites :** gym-bench, resin-node
- **Clusters authores :**
  - `obs-glass` - observation-window - ancrage **wall** - offset 3560 - x3 tous les 260 - but `set-dressing`
  - `obs-rack` - genetics-rack - ancrage **wall** - offset 4200 - x3 tous les 190 - but `set-dressing`
  - `obs-sample` - sample-cart - ancrage **floor** - offset 3900 - x2 tous les 300 - but `set-dressing`
  - `obs-door` - sealed-lab-door - ancrage **wall** - offset 4840 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 02 - Le Betty

**Sequence de reference :** Approche du Betty -> baie d’amarrage Auriga -> contrôle militaire
**Continuite spatiale :** `auriga-dock`
**Bases :** auriga, dock, betty
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Approche du Betty -> baie d’amarrage Auriga -> contrôle militaire
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Maintenance gantries and dock service ladders are part of the submarine-pen scale; they frame the Betty without becoming mandatory platforming.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 02.1 - Sas du Betty

- **Fonction primaire :** `dock-entry`
- **Vue :** `depth-25d`
- **Plage :** X 80 -> 1500
- **Signature visuelle :** petit sas Betty débouchant sur une baie immense ; contraste d’échelle
- **Note de production :** Le Betty reste clairement plus vieux et plus chaud que l’Auriga.
- **Familles interdites :** medical-gurney, hive-egg
- **Clusters authores :**
  - `betty-ramp` - betty-ramp - ancrage **floor** - offset 400 - x1 - but `set-dressing`
  - `dock-clamp` - mag-clamp - ancrage **floor** - offset 820 - x2 tous les 280 - but `set-dressing`
  - `dock-hose` - fuel-hose - ancrage **wall** - offset 1120 - x2 tous les 160 - but `set-dressing`
  - `dock-guide` - amber-guide-light - ancrage **floor** - offset 220 - x5 tous les 190 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 02.2 - Baie d’amarrage

- **Fonction primaire :** `submarine-pen-dock`
- **Vue :** `depth-25d`
- **Plage :** X 1500 -> 3650
- **Signature visuelle :** volume de bassin sous-marin : silhouette Betty, bras d’arrimage, passerelles hautes, vapeur
- **Note de production :** Zone 2.5D large ; ligne centrale dégagée pour arrivée/départ.
- **Familles interdites :** clone-tank, surgical-arm
- **Clusters authores :**
  - `dock-gantry` - overhead-gantry - ancrage **ceiling** - offset 1780 - x3 tous les 550 - but `set-dressing`
  - `dock-crane` - dock-crane - ancrage **ceiling** - offset 2260 - x2 tous les 760 - but `set-dressing`
  - `dock-pallet` - cargo-pallet - ancrage **floor** - offset 1900 - x4 tous les 330 - but `set-dressing`
  - `dock-control` - mooring-control - ancrage **wall** - offset 3150 - x2 tous les 180 - but `set-dressing`
  - `dock-betty-silhouette` - betty-silhouette - ancrage **wall** - offset 2500 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 02.3 - Poste de contrôle dock

- **Fonction primaire :** `customs-security`
- **Vue :** `profile-2d`
- **Plage :** X 3650 -> 5120
- **Signature visuelle :** sas militaire, scanner, pupitre de manifeste, vue sur baie
- **Familles interdites :** basket-rack, resin
- **Clusters authores :**
  - `custom-desk` - security-desk - ancrage **floor** - offset 4010 - x1 - but `set-dressing`
  - `custom-screen` - manifest-screen - ancrage **wall** - offset 4210 - x2 tous les 190 - but `set-dressing`
  - `custom-scanner` - cargo-scanner - ancrage **wall** - offset 4630 - x1 - but `set-dressing`
  - `custom-door` - armored-door - ancrage **wall** - offset 4950 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 03 - Cargaison vivante

**Sequence de reference :** Couloir restreint -> chambre des cryotubes -> observation et système d’œufs au plafond
**Continuite spatiale :** `host-processing`
**Bases :** auriga, host
**Spawn :** 180 - **Station/Sortie :** 4850

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Couloir restreint -> chambre des cryotubes -> observation et système d’œufs au plafond
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 03.1 - Couloir restreint

- **Fonction primaire :** `host-transfer`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1600
- **Signature visuelle :** corridor nervuré, rails de transport au sol, escorte militaire
- **Familles interdites :** forklift-random, gym-prop
- **Clusters authores :**
  - `host-rail` - cryo-rail - ancrage **floor** - offset 260 - x5 tous les 240 - but `set-dressing`
  - `host-sign` - restricted-medical - ancrage **wall** - offset 700 - x2 tous les 360 - but `set-dressing`
  - `host-camera` - security-camera - ancrage **ceiling** - offset 1040 - x2 tous les 300 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 03.2 - Chambre des hôtes

- **Fonction primaire :** `host-chamber`
- **Vue :** `depth-25d`
- **Plage :** X 1600 -> 3550
- **Signature visuelle :** dix emplacements de cryotubes rangés, espace central libre, plafond mécanique abaissable
- **Note de production :** Disposition orthogonale ; aucun obstacle devant les cryotubes.
- **Familles interdites :** cargo-crate-wall, basket-ball
- **Clusters authores :**
  - `host-tubes-l` - cryo-tube - ancrage **floor** - offset 1840 - x5 tous les 250 - but `set-dressing`
  - `host-tubes-r` - cryo-tube - ancrage **floor** - offset 2960 - x3 tous les 210 - but `set-dressing`
  - `egg-rig` - egg-carousel - ancrage **ceiling** - offset 2440 - x1 - but `set-dressing`
  - `life-screen` - lifesign-screen - ancrage **wall** - offset 3320 - x2 tous les 140 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 03.3 - Salle d’observation

- **Fonction primaire :** `observation`
- **Vue :** `profile-2d`
- **Plage :** X 3550 -> 5120
- **Signature visuelle :** longue vitre vers hôtes, consoles de contrôle, porte verrouillable
- **Familles interdites :** hive-resin, dock-crane
- **Clusters authores :**
  - `host-window` - long-observation-window - ancrage **wall** - offset 3720 - x3 tous les 300 - but `set-dressing`
  - `host-console` - host-control-console - ancrage **floor** - offset 4100 - x3 tous les 210 - but `set-dressing`
  - `host-log` - manifest-screen - ancrage **wall** - offset 4740 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 04 - Confinement

**Sequence de reference :** Galerie cellule -> commande de conditionnement -> observation scientifique
**Continuite spatiale :** `xeno-containment`
**Bases :** auriga
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Galerie cellule -> commande de conditionnement -> observation scientifique
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - A single maintenance catwalk above the repeated containment cells gives technicians access to gas/camera services; the player never needs an arbitrary platform chain.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 04.1 - Galerie des cellules

- **Fonction primaire :** `containment-gallery`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1750
- **Signature visuelle :** cellules blindées répétées, verre épais, brume froide, drains acide
- **Familles interdites :** cargo-pallet, gym-equipment
- **Clusters authores :**
  - `cell-bank` - xeno-cell-window - ancrage **wall** - offset 280 - x4 tous les 310 - but `set-dressing`
  - `cell-drain` - acid-drain - ancrage **floor** - offset 420 - x4 tous les 300 - but `set-dressing`
  - `cell-status` - cell-status - ancrage **wall** - offset 520 - x3 tous les 330 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 04.2 - Commande de conditionnement

- **Fonction primaire :** `control`
- **Vue :** `profile-2d`
- **Plage :** X 1750 -> 3400
- **Signature visuelle :** poste de choc/conditionnement, caméras, portes de cellules
- **Familles interdites :** betty-toolbox, medical-bed
- **Clusters authores :**
  - `shock-console` - conditioning-console - ancrage **floor** - offset 2150 - x2 tous les 260 - but `set-dressing`
  - `camera-bank` - camera-bank - ancrage **wall** - offset 2550 - x2 tous les 280 - but `set-dressing`
  - `shock-indicator` - cell-status - ancrage **wall** - offset 3050 - x2 tous les 200 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 04.3 - Observation xénobiologique

- **Fonction primaire :** `observation`
- **Vue :** `profile-2d`
- **Plage :** X 3400 -> 5120
- **Signature visuelle :** baie d’observation, scientifiques à distance, retour vers sécurité
- **Familles interdites :** resin-mature, cargo-forklift
- **Clusters authores :**
  - `xeno-window` - armored-observation-window - ancrage **wall** - offset 3600 - x3 tous les 300 - but `set-dressing`
  - `xeno-desk` - science-console - ancrage **floor** - offset 4000 - x3 tous les 220 - but `set-dressing`
  - `xeno-gas` - gas-nozzle - ancrage **ceiling** - offset 3780 - x3 tous les 330 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 05 - Sang acide

**Sequence de reference :** Cellule des adultes -> sacrifice et corrosion du plancher -> sous-plancher de maintenance
**Continuite spatiale :** `containment-breach`
**Bases :** auriga
**Spawn :** 180 - **Station/Sortie :** 4820

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Cellule des adultes -> sacrifice et corrosion du plancher -> sous-plancher de maintenance
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - The only vertical transition is the floor breach created by Xenomorph acid, followed by the lower maintenance space.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 05.1 - Cellule de confinement

- **Fonction primaire :** `cell-interior`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1700
- **Signature visuelle :** cellule austère, trois adultes, drains et grille de plancher renforcée
- **Familles interdites :** cargo-crate, ladder-random
- **Clusters authores :**
  - `breach-ribs` - cell-rib - ancrage **wall** - offset 260 - x4 tous les 330 - but `set-dressing`
  - `breach-drain` - acid-drain - ancrage **floor** - offset 480 - x3 tous les 310 - but `set-dressing`
  - `breach-glass` - armored-glass - ancrage **wall** - offset 1220 - x2 tous les 210 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 05.2 - Plancher corrosif

- **Fonction primaire :** `acid-event`
- **Vue :** `profile-2d`
- **Plage :** X 1700 -> 3150
- **Signature visuelle :** même cellule après sacrifice : trou central, métal fondu, vapeur acide
- **Note de production :** La verticalité vient du trou d’acide, pas d’une plateforme arbitraire.
- **Familles interdites :** gym-bench, wall-screen-random
- **Clusters authores :**
  - `melt-ring` - melted-floor-ring - ancrage **floor** - offset 2260 - x1 - but `set-dressing`
  - `acid-run` - acid-gutter - ancrage **floor** - offset 1960 - x3 tous les 260 - but `set-dressing`
  - `cell-carcass` - xeno-carcass - ancrage **floor** - offset 2740 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 05.3 - Sous-plancher maintenance

- **Fonction primaire :** `escape-duct`
- **Vue :** `profile-2d`
- **Plage :** X 3150 -> 5120
- **Signature visuelle :** volume bas, tuyaux, entretoises, chemin de fuite vers coursives
- **Familles interdites :** observation-window, basket-rack
- **Clusters authores :**
  - `under-pipe` - service-pipe - ancrage **ceiling** - offset 3300 - x5 tous les 330 - but `set-dressing`
  - `under-valve` - service-valve - ancrage **wall** - offset 3520 - x3 tous les 420 - but `set-dressing`
  - `under-grate` - maintenance-grate - ancrage **floor** - offset 3450 - x4 tous les 380 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 06 - Effondrement de la sécurité

**Sequence de reference :** Coursives d’évacuation -> poste sécurité -> baie des capsules
**Continuite spatiale :** `auriga-evacuation`
**Bases :** auriga
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Coursives d’évacuation -> poste sécurité -> baie des capsules
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Verticality is confined to the escape-pod bay, where launch arms, cylindrical pod wells and service gantries justify two maintenance ladders.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 06.1 - Coursive d’évacuation

- **Fonction primaire :** `evacuation`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1700
- **Signature visuelle :** couloir nervuré encombré de matériel d’évacuation dans un seul sens
- **Familles interdites :** lab-gurney, hive-resin
- **Clusters authores :**
  - `evac-light` - evac-strip - ancrage **wall** - offset 220 - x5 tous les 260 - but `set-dressing`
  - `evac-case` - evac-case - ancrage **floor** - offset 520 - x3 tous les 330 - but `set-dressing`
  - `evac-sign` - escape-pod-arrow - ancrage **wall** - offset 760 - x2 tous les 380 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 06.2 - Poste sécurité

- **Fonction primaire :** `security-node`
- **Vue :** `profile-2d`
- **Plage :** X 1700 -> 3250
- **Signature visuelle :** barricade militaire, consoles, caméras et ordres d’évacuation
- **Familles interdites :** basket-rack, cryo-tube
- **Clusters authores :**
  - `sec-desk` - security-desk - ancrage **floor** - offset 1920 - x2 tous les 320 - but `set-dressing`
  - `sec-screen` - security-screen - ancrage **wall** - offset 2260 - x3 tous les 250 - but `set-dressing`
  - `sec-weapon` - weapon-locker - ancrage **wall** - offset 2860 - x2 tous les 220 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 06.3 - Baie des capsules

- **Fonction primaire :** `escape-pod-bay`
- **Vue :** `depth-25d`
- **Plage :** X 3250 -> 5120
- **Signature visuelle :** volume cylindrique, bras mécaniques, passerelles, vapeur et puits de capsules
- **Note de production :** Seule grande verticalité de ce chapitre ; inspirée de la baie de capsules du film.
- **Familles interdites :** gym-bench, medical-cart
- **Clusters authores :**
  - `pod-ring` - escape-pod-ring - ancrage **wall** - offset 3460 - x3 tous les 410 - but `set-dressing`
  - `pod-arm` - launch-arm - ancrage **ceiling** - offset 3660 - x3 tous les 500 - but `set-dressing`
  - `pod-rail` - pod-gantry - ancrage **floor** - offset 3880 - x3 tous les 360 - but `set-dressing`
  - `pod-steam` - steam-manifold - ancrage **wall** - offset 4580 - x2 tous les 210 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 07 - Alliance forcée

**Sequence de reference :** Grande salle de conférence/basket -> arrestation/fusillade -> sortie service
**Continuite spatiale :** `conference-hall`
**Bases :** conference, auriga
**Spawn :** 180 - **Station/Sortie :** 4850

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Grande salle de conférence/basket -> arrestation/fusillade -> sortie service
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 07.1 - Salle de conférence / basket

- **Fonction primaire :** `conference-hall`
- **Vue :** `depth-25d`
- **Plage :** X 80 -> 2200
- **Signature visuelle :** grand volume plat, panier chaîne, marquages adhésifs, tables pliantes au fond
- **Note de production :** Le film décrit une salle d’assemblée improvisée en terrain, pas un gymnase sportif complet.
- **Familles interdites :** bleachers, gym-machine, armory-heavy
- **Clusters authores :**
  - `basket-hoop` - chain-basket-hoop - ancrage **wall** - offset 420 - x1 - but `set-dressing`
  - `basket-lines` - court-tape - ancrage **floor** - offset 300 - x5 tous les 330 - but `set-dressing`
  - `folding-table` - folding-table - ancrage **floor** - offset 1420 - x3 tous les 260 - but `set-dressing`
  - `chair-stack` - folding-chair-stack - ancrage **floor** - offset 1740 - x2 tous les 260 - but `set-dressing`
  - `ball-rack` - basketball-rack - ancrage **floor** - offset 760 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 07.2 - Mess sous arrestation

- **Fonction primaire :** `standoff`
- **Vue :** `depth-25d`
- **Plage :** X 2200 -> 3700
- **Signature visuelle :** même complexe : tables déplacées, soldats, couverts temporaires, sans armurerie dédiée
- **Note de production :** La couverture vient du mobilier de salle, pas de caisses posées au hasard.
- **Familles interdites :** weapon-shop, cargo-forklift
- **Clusters authores :**
  - `mess-table` - mess-table - ancrage **floor** - offset 2360 - x4 tous les 270 - but `set-dressing`
  - `mess-tray` - mess-tray-cart - ancrage **floor** - offset 2780 - x2 tous les 360 - but `set-dressing`
  - `soldier-barrier` - portable-barrier - ancrage **floor** - offset 3300 - x2 tous les 210 - but `set-dressing`
  - `conference-wall` - assembly-panel - ancrage **wall** - offset 2440 - x3 tous les 350 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 07.3 - Sortie de service

- **Fonction primaire :** `regroup-exit`
- **Vue :** `profile-2d`
- **Plage :** X 3700 -> 5120
- **Signature visuelle :** couloir vers niveaux techniques après la fusillade
- **Familles interdites :** basket-hoop, conference-table
- **Clusters authores :**
  - `service-panel` - service-panel - ancrage **wall** - offset 3900 - x3 tous les 260 - but `set-dressing`
  - `service-pipe` - service-pipe - ancrage **ceiling** - offset 3820 - x4 tous les 300 - but `set-dressing`
  - `route-sign` - dock-route-arrow - ancrage **wall** - offset 4600 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 08 - Les sept précédentes

**Sequence de reference :** Archives clonage -> clones ratés numérotés -> Clone 7 et incinération
**Continuite spatiale :** `failed-clones`
**Bases :** auriga
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Archives clonage -> clones ratés numérotés -> Clone 7 et incinération
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 08.1 - Archives du programme

- **Fonction primaire :** `records`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1500
- **Signature visuelle :** rangées de dossiers, consoles froides, numérotation 1-8
- **Familles interdites :** cargo-pallet, basket-rack
- **Clusters authores :**
  - `clone-file` - clone-record-bank - ancrage **wall** - offset 260 - x4 tous les 260 - but `set-dressing`
  - `clone-console` - archive-console - ancrage **floor** - offset 620 - x2 tous les 360 - but `set-dressing`
  - `clone-id` - clone-number - ancrage **wall** - offset 360 - x4 tous les 260 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 08.2 - Chambre clones 1-6

- **Fonction primaire :** `failed-clones`
- **Vue :** `profile-2d`
- **Plage :** X 1500 -> 3450
- **Signature visuelle :** cuves alignées, silhouettes différentes, drains, observation médicale
- **Note de production :** La répétition est intentionnelle et numérotée ; pas d’objets sans rapport.
- **Familles interdites :** security-barricade, dock-crane
- **Clusters authores :**
  - `failed-vat` - failed-clone-vat - ancrage **floor** - offset 1740 - x6 tous les 270 - but `set-dressing`
  - `vat-light` - vat-light - ancrage **ceiling** - offset 1720 - x6 tous les 270 - but `set-dressing`
  - `vat-drain` - bio-drain - ancrage **floor** - offset 1820 - x4 tous les 390 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 08.3 - Isolement Clone 7

- **Fonction primaire :** `mercy`
- **Vue :** `profile-2d`
- **Plage :** X 3450 -> 5120
- **Signature visuelle :** cadre de soins intensifs, flamethrower accessible, porte coupe-feu
- **Familles interdites :** cargo-crate, gym-prop
- **Clusters authores :**
  - `clone7-frame` - intensive-care-frame - ancrage **floor** - offset 3920 - x1 - but `set-dressing`
  - `clone7-monitor` - life-support-monitor - ancrage **wall** - offset 4150 - x2 tous les 150 - but `set-dressing`
  - `flame-locker` - incinerator-locker - ancrage **wall** - offset 4580 - x1 - but `set-dressing`
  - `fire-door` - fire-door - ancrage **wall** - offset 4920 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 09 - Les hôtes

**Sequence de reference :** Zone d’incubation -> victimes/cryotubes ouverts -> Purvis vivant rejoint le groupe
**Continuite spatiale :** `host-ward`
**Bases :** host, auriga
**Spawn :** 180 - **Station/Sortie :** 4850

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Zone d’incubation -> victimes/cryotubes ouverts -> Purvis vivant rejoint le groupe
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 09.1 - Incubation / cryotubes

- **Fonction primaire :** `host-ward`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1750
- **Signature visuelle :** rangées de cryotubes ouverts, moniteurs vitaux éteints, absence de décor cargo
- **Familles interdites :** cargo-pallet, gym-equipment
- **Clusters authores :**
  - `open-cryo` - open-cryo-tube - ancrage **floor** - offset 300 - x4 tous les 300 - but `set-dressing`
  - `host-monitor` - lifesign-screen - ancrage **wall** - offset 420 - x3 tous les 360 - but `set-dressing`
  - `ward-light` - ward-strip - ancrage **ceiling** - offset 320 - x4 tous les 320 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 09.2 - Salle des hôtes

- **Fonction primaire :** `host-recovery`
- **Vue :** `depth-25d`
- **Plage :** X 1750 -> 3500
- **Signature visuelle :** grand espace clinique devenu chaotique, civières et matériel déplacé par la fuite
- **Familles interdites :** dock-crane, basket-hoop
- **Clusters authores :**
  - `host-gurney` - host-gurney - ancrage **floor** - offset 1900 - x4 tous les 300 - but `set-dressing`
  - `host-oxygen` - oxygen-panel - ancrage **wall** - offset 2160 - x3 tous les 320 - but `set-dressing`
  - `host-curtain` - medical-curtain-rail - ancrage **ceiling** - offset 1880 - x3 tous les 400 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 09.3 - Zone Purvis

- **Fonction primaire :** `purvis-rescue`
- **Vue :** `profile-2d`
- **Plage :** X 3500 -> 5120
- **Signature visuelle :** poste de survie isolé avec Purvis, outils médicaux et sortie vers niveau bas
- **Familles interdites :** hive-resin, cargo-forklift
- **Clusters authores :**
  - `purvis-bed` - medical-bed - ancrage **floor** - offset 3970 - x1 - but `set-dressing`
  - `purvis-monitor` - patient-screen - ancrage **wall** - offset 4200 - x2 tous les 160 - but `set-dressing`
  - `med-case` - med-case - ancrage **floor** - offset 4520 - x2 tous les 220 - but `set-dressing`
  - `route-low` - lower-deck-arrow - ancrage **wall** - offset 4820 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 10 - Cuisines inondées

**Sequence de reference :** Cooling tower approach -> flooded galley ~90 ft -> freight elevator exit
**Continuite spatiale :** `flooded-galley`
**Bases :** flooded, auriga
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Cooling tower approach -> flooded galley ~90 ft -> freight elevator exit
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Vertical movement is the authored water entry/exit between cooling tanks, flooded galley and the freight-elevator well.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 10.1 - Approche cooling tanks

- **Fonction primaire :** `cooling-approach`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1300
- **Signature visuelle :** vannes ouvertes, conduites de refroidissement, eau qui monte
- **Familles interdites :** cargo-crate, hive-resin
- **Clusters authores :**
  - `cooling-pipe` - cooling-pipe - ancrage **ceiling** - offset 220 - x4 tous les 250 - but `set-dressing`
  - `valve-bank` - cooling-valve - ancrage **wall** - offset 420 - x3 tous les 260 - but `set-dressing`
  - `water-line` - waterline-mark - ancrage **wall** - offset 620 - x2 tous les 340 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 10.2 - Galley submergée

- **Fonction primaire :** `underwater-galley`
- **Vue :** `profile-2d`
- **Plage :** X 1300 -> 4100
- **Signature visuelle :** hottes, plans de travail, lignes de carrelage et rangements fixes visibles sous l’eau
- **Note de production :** Séquence 2D protégée ; aucun décor ne masque la trajectoire de nage.
- **Familles interdites :** floating-crate-random, gym-bench
- **Clusters authores :**
  - `galley-hood` - extract-hood - ancrage **ceiling** - offset 1500 - x4 tous les 560 - but `set-dressing`
  - `galley-counter` - kitchen-counter - ancrage **floor** - offset 1600 - x4 tous les 540 - but `set-dressing`
  - `galley-rack` - dish-rack - ancrage **wall** - offset 1800 - x4 tous les 520 - but `set-dressing`
  - `galley-door` - watertight-door - ancrage **wall** - offset 3880 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 10.3 - Puits du freight elevator

- **Fonction primaire :** `freight-exit`
- **Vue :** `profile-2d`
- **Plage :** X 4100 -> 5120
- **Signature visuelle :** échelle, cage d’ascenseur, palier sec, œufs visibles plus haut mais pas encore attaquants
- **Familles interdites :** conference-table, clone-vat
- **Clusters authores :**
  - `lift-guide` - freight-guide - ancrage **wall** - offset 4260 - x3 tous les 220 - but `set-dressing`
  - `ladder-frame` - shaft-ladder-frame - ancrage **wall** - offset 4480 - x1 - but `set-dressing`
  - `lift-panel` - freight-control - ancrage **wall** - offset 4820 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 11 - Le monte-charge

**Sequence de reference :** Freight elevator base -> egg/facehugger trap -> vertical escape to upper landing
**Continuite spatiale :** `freight-shaft`
**Bases :** flooded, auriga
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Freight elevator base -> egg/facehugger trap -> vertical escape to upper landing
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - The chapter is explicitly the freight-elevator shaft; ladders and lift travel are the spatial premise rather than optional decoration.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 11.1 - Base du freight elevator

- **Fonction primaire :** `shaft-base`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1600
- **Signature visuelle :** cage d’ascenseur, câbles, palier, commandes
- **Familles interdites :** medical-bed, dock-pallet
- **Clusters authores :**
  - `shaft-guide` - elevator-guide - ancrage **wall** - offset 300 - x3 tous les 310 - but `set-dressing`
  - `shaft-cable` - lift-cable - ancrage **ceiling** - offset 420 - x4 tous les 260 - but `set-dressing`
  - `shaft-panel` - lift-control - ancrage **wall** - offset 1260 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 11.2 - Piège d’œufs

- **Fonction primaire :** `egg-trap`
- **Vue :** `profile-2d`
- **Plage :** X 1600 -> 3400
- **Signature visuelle :** œufs placés près du chemin vertical, membrane/mucus localisés, grenades/attaque Christie
- **Note de production :** Résine localisée : le shaft reste majoritairement Auriga.
- **Familles interdites :** royal-throne, cargo-forklift
- **Clusters authores :**
  - `egg-clutch` - egg-cluster - ancrage **floor** - offset 1900 - x4 tous les 300 - but `set-dressing`
  - `resin-local` - resin-patch - ancrage **wall** - offset 1980 - x3 tous les 420 - but `set-dressing`
  - `shaft-rib` - shaft-rib - ancrage **wall** - offset 1720 - x3 tous les 520 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 11.3 - Échelle / palier haut

- **Fonction primaire :** `vertical-exit`
- **Vue :** `profile-2d`
- **Plage :** X 3400 -> 5120
- **Signature visuelle :** montée lisible, numéros de pont, palier de sortie vers service
- **Familles interdites :** basket-hoop, host-gurney
- **Clusters authores :**
  - `upper-ladder` - shaft-ladder - ancrage **wall** - offset 3620 - x2 tous les 620 - but `set-dressing`
  - `deck-number` - deck-number - ancrage **wall** - offset 3800 - x3 tous les 430 - but `set-dressing`
  - `upper-guide` - elevator-guide - ancrage **wall** - offset 4320 - x2 tous les 300 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 12 - Trahison

**Sequence de reference :** Coursive service -> Wren récupère arme/contrôle -> fusillade et regroupement
**Continuite spatiale :** `service-standoff`
**Bases :** auriga
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Coursive service -> Wren récupère arme/contrôle -> fusillade et regroupement
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 12.1 - Coursive de service

- **Fonction primaire :** `service-corridor`
- **Vue :** `depth-25d`
- **Plage :** X 80 -> 1700
- **Signature visuelle :** large corridor technique, colonnes, maintenance, couverture ancrée à la structure
- **Familles interdites :** conference-table, clone-vat
- **Clusters authores :**
  - `svc-column` - service-column - ancrage **wall** - offset 260 - x3 tous les 400 - but `set-dressing`
  - `svc-pipe` - service-pipe - ancrage **ceiling** - offset 300 - x4 tous les 340 - but `set-dressing`
  - `svc-cart` - maintenance-cart - ancrage **floor** - offset 1000 - x2 tous les 350 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 12.2 - Point de rupture Wren

- **Fonction primaire :** `betrayal-standoff`
- **Vue :** `depth-25d`
- **Plage :** X 1700 -> 3400
- **Signature visuelle :** portes transversales, niches techniques, couverture crédible ; pas de caisses isolées
- **Familles interdites :** dock-crane, basket-hoop
- **Clusters authores :**
  - `wren-door` - armored-door - ancrage **wall** - offset 1850 - x2 tous les 1180 - but `set-dressing`
  - `wren-niche` - service-niche - ancrage **wall** - offset 2140 - x3 tous les 360 - but `set-dressing`
  - `wren-console` - service-console - ancrage **floor** - offset 2960 - x2 tous les 220 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 12.3 - Regroupement blessés

- **Fonction primaire :** `regroup`
- **Vue :** `profile-2d`
- **Plage :** X 3400 -> 5120
- **Signature visuelle :** couloir plus étroit, panneaux ouverts, accès à la chapelle
- **Familles interdites :** cargo-pallet, royal-resin
- **Clusters authores :**
  - `regroup-panel` - open-panel - ancrage **wall** - offset 3580 - x3 tous les 300 - but `set-dressing`
  - `regroup-med` - field-med-case - ancrage **floor** - offset 4100 - x2 tous les 260 - but `set-dressing`
  - `chapel-arrow` - chapel-route-arrow - ancrage **wall** - offset 4660 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 13 - Call

**Sequence de reference :** Accès chapelle -> connexion manuelle de Call à FATHER -> redirection/navigation
**Continuite spatiale :** `chapel-father`
**Bases :** chapel, auriga
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Accès chapelle -> connexion manuelle de Call à FATHER -> redirection/navigation
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 13.1 - Chapelle

- **Fonction primaire :** `chapel`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1750
- **Signature visuelle :** espace calme, bancs simples, symboles minimalistes, ports techniques intégrés aux murs
- **Familles interdites :** server-rack-wallpaper, cargo-crate
- **Clusters authores :**
  - `chapel-bench` - chapel-bench - ancrage **floor** - offset 320 - x4 tous les 260 - but `set-dressing`
  - `chapel-light` - chapel-strip - ancrage **ceiling** - offset 300 - x4 tous les 300 - but `set-dressing`
  - `chapel-port` - manual-port - ancrage **wall** - offset 1320 - x2 tous les 180 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 13.2 - Interface FATHER

- **Fonction primaire :** `manual-mainframe`
- **Vue :** `profile-2d`
- **Plage :** X 1750 -> 3550
- **Signature visuelle :** alcôve technique verticale mais accessible manuellement ; fibres, ports, relayage vocal
- **Note de production :** FATHER est intégré à la chapelle, pas une cathédrale data arbitraire.
- **Familles interdites :** generic-server-wall, basket-rack
- **Clusters authores :**
  - `father-port` - father-manual-port - ancrage **wall** - offset 2050 - x1 - but `set-dressing`
  - `father-fiber` - fiber-column - ancrage **wall** - offset 2300 - x3 tous les 250 - but `set-dressing`
  - `father-status` - father-status - ancrage **wall** - offset 2860 - x3 tous les 180 - but `set-dressing`
  - `father-coolant` - coolant-line - ancrage **ceiling** - offset 2050 - x3 tous les 350 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 13.3 - Relais navigation

- **Fonction primaire :** `navigation`
- **Vue :** `profile-2d`
- **Plage :** X 3550 -> 5120
- **Signature visuelle :** cartographie de trajectoire, écrans de secteurs, sortie vers Level 1
- **Familles interdites :** medical-gurney, hive-resin
- **Clusters authores :**
  - `nav-map` - navigation-map - ancrage **wall** - offset 3780 - x2 tous les 330 - but `set-dressing`
  - `nav-console` - navigation-console - ancrage **floor** - offset 4140 - x3 tous les 220 - but `set-dressing`
  - `level1-arrow` - level1-route-arrow - ancrage **wall** - offset 4740 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 14 - Compte à rebours biologique

**Sequence de reference :** Level 1 vers Betty -> emergency override 45V -> confrontation Wren/Purvis
**Continuite spatiale :** `level1-to-betty`
**Bases :** auriga, betty
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Level 1 vers Betty -> emergency override 45V -> confrontation Wren/Purvis
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 14.1 - Accès Level 1

- **Fonction primaire :** `level1-route`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1750
- **Signature visuelle :** couloir militaire balisé vers dock, panneaux endommagés, trajectoire directe
- **Familles interdites :** gym-prop, medical-gurney
- **Clusters authores :**
  - `l1-sign` - level1-sign - ancrage **wall** - offset 320 - x3 tous les 390 - but `set-dressing`
  - `l1-panel` - emergency-panel - ancrage **wall** - offset 820 - x2 tous les 420 - but `set-dressing`
  - `l1-cable` - damaged-cable - ancrage **ceiling** - offset 600 - x3 tous les 330 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 14.2 - Console 45V

- **Fonction primaire :** `override-corridor`
- **Vue :** `profile-2d`
- **Plage :** X 1750 -> 3350
- **Signature visuelle :** porte basse, lecteur paume, console override, lumière coupée lors de l’intervention de Call
- **Familles interdites :** cargo-pallet, basket-hoop
- **Clusters authores :**
  - `45v-reader` - handprint-reader - ancrage **wall** - offset 2160 - x1 - but `set-dressing`
  - `45v-console` - console-45v - ancrage **wall** - offset 2450 - x1 - but `set-dressing`
  - `45v-door` - low-clearance-door - ancrage **wall** - offset 3020 - x1 - but `set-dressing`
  - `45v-emergency` - emergency-strip - ancrage **ceiling** - offset 1850 - x4 tous les 320 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 14.3 - Confrontation près du Betty

- **Fonction primaire :** `purvis-wren`
- **Vue :** `depth-25d`
- **Plage :** X 3350 -> 5120
- **Signature visuelle :** espace dock/service permettant Purvis/Wren/chestburster sans obstacle décoratif devant la scène
- **Note de production :** Zone d’action volontairement ouverte autour de Wren et Purvis.
- **Familles interdites :** dense-crate-field, royal-resin
- **Clusters authores :**
  - `betty-access` - dock-access-frame - ancrage **wall** - offset 3740 - x1 - but `set-dressing`
  - `service-cart` - service-cart - ancrage **floor** - offset 4080 - x2 tous les 340 - but `set-dressing`
  - `dock-sign` - betty-route-arrow - ancrage **wall** - offset 4700 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 15 - La ruche de l’Auriga

**Sequence de reference :** Coursive contaminée -> capture de Ripley -> descente vers hive/waste tank
**Continuite spatiale :** `hive-transition`
**Bases :** hive, auriga
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Coursive contaminée -> capture de Ripley -> descente vers hive/waste tank
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - A single damaged Auriga service descent is retained under resin to connect the contamination threshold to the lower waste-tank hive.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 15.1 - Coursive contaminée

- **Fonction primaire :** `contamination-edge`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1700
- **Signature visuelle :** structure Auriga encore dominante, résine seulement dans angles et autour des ouvertures
- **Familles interdites :** full-resin-wallpaper, royal-throne
- **Clusters authores :**
  - `hive-rib-start` - resin-edge - ancrage **wall** - offset 300 - x4 tous les 320 - but `set-dressing`
  - `auriga-rib` - auriga-rib - ancrage **wall** - offset 420 - x3 tous les 420 - but `set-dressing`
  - `hive-drip` - resin-drip - ancrage **ceiling** - offset 880 - x3 tous les 260 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 15.2 - Gorge de capture

- **Fonction primaire :** `capture-throat`
- **Vue :** `profile-2d`
- **Plage :** X 1700 -> 3300
- **Signature visuelle :** passage étroit où la résine domine progressivement, peu de props métalliques
- **Familles interdites :** cargo-crate, science-console
- **Clusters authores :**
  - `capture-resin` - resin-throat - ancrage **wall** - offset 1820 - x4 tous les 330 - but `set-dressing`
  - `capture-membrane` - membrane-fold - ancrage **ceiling** - offset 1940 - x3 tous les 380 - but `set-dressing`
  - `capture-floor` - resin-ridge - ancrage **floor** - offset 2100 - x3 tous les 360 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 15.3 - Hive / waste tank

- **Fonction primaire :** `main-hive`
- **Vue :** `depth-25d`
- **Plage :** X 3300 -> 5120
- **Signature visuelle :** grand volume bas, cocons, structures Auriga visibles sous résine, chemins organiques lisibles
- **Familles interdites :** random-medical, dock-crane
- **Clusters authores :**
  - `hive-cocoon` - host-cocoon - ancrage **wall** - offset 3500 - x3 tous les 380 - but `set-dressing`
  - `hive-rib` - rib-canopy - ancrage **ceiling** - offset 3420 - x4 tous les 410 - but `set-dressing`
  - `hive-mound` - resin-mound - ancrage **floor** - offset 3700 - x4 tous les 340 - but `set-dressing`
  - `hive-auriga-remnant` - auriga-rib-remnant - ancrage **wall** - offset 4600 - x2 tous les 220 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 16 - Mutation de la Reine

**Sequence de reference :** Hive bas -> Reine avec nouvel utérus -> Gediman cocooné
**Continuite spatiale :** `royal-waste-tank`
**Bases :** hive
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Hive bas -> Reine avec nouvel utérus -> Gediman cocooné
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 16.1 - Seuil royal

- **Fonction primaire :** `royal-threshold`
- **Vue :** `depth-25d`
- **Plage :** X 80 -> 1650
- **Signature visuelle :** passage large, résine plus épaisse, silhouette du volume royal au fond
- **Familles interdites :** military-crate, conference-table
- **Clusters authores :**
  - `royal-rib` - royal-rib - ancrage **ceiling** - offset 260 - x3 tous les 380 - but `set-dressing`
  - `royal-pool` - mucus-pool - ancrage **floor** - offset 520 - x2 tous les 520 - but `set-dressing`
  - `royal-buttress` - resin-buttress - ancrage **floor** - offset 1050 - x2 tous les 360 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 16.2 - Nid de la Reine

- **Fonction primaire :** `queen-womb`
- **Vue :** `depth-25d`
- **Plage :** X 1650 -> 3850
- **Signature visuelle :** espace ouvert, Reine/utérus comme seul point focal, pas de plateformes décoratives devant elle
- **Note de production :** Grande zone respirante autour de la Reine.
- **Familles interdites :** cargo-pallet, science-console
- **Clusters authores :**
  - `queen-dais` - queen-nest - ancrage **floor** - offset 2350 - x1 - but `set-dressing`
  - `womb-membrane` - womb-membrane - ancrage **wall** - offset 2600 - x2 tous les 260 - but `set-dressing`
  - `royal-canopy` - royal-canopy - ancrage **ceiling** - offset 2020 - x3 tous les 620 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 16.3 - Cocon Gediman

- **Fonction primaire :** `gediman-cocoon`
- **Vue :** `profile-2d`
- **Plage :** X 3850 -> 5120
- **Signature visuelle :** paroi organique, cocon unique, sortie étroite vers la chambre du Newborn
- **Familles interdites :** medical-bed, betty-toolbox
- **Clusters authores :**
  - `gediman-cocoon` - host-cocoon - ancrage **wall** - offset 4250 - x1 - but `set-dressing`
  - `cocoon-strand` - cocoon-strand - ancrage **ceiling** - offset 4020 - x3 tous les 300 - but `set-dressing`
  - `exit-throat` - organic-throat - ancrage **wall** - offset 4850 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 17 - Le Newborn

**Sequence de reference :** Naissance dans la même chambre royale -> meurtre de la Reine/Gediman -> fuite de Ripley
**Continuite spatiale :** `royal-waste-tank`
**Bases :** hive
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Naissance dans la même chambre royale -> meurtre de la Reine/Gediman -> fuite de Ripley
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 17.1 - Chambre de naissance

- **Fonction primaire :** `newborn-birth`
- **Vue :** `depth-25d`
- **Plage :** X 80 -> 2050
- **Signature visuelle :** même architecture que le chapitre 16 mais état après naissance : membrane rompue, liquide, Reine blessée
- **Familles interdites :** military-crate, lab-console
- **Clusters authores :**
  - `birth-nest` - queen-nest-broken - ancrage **floor** - offset 680 - x1 - but `set-dressing`
  - `birth-fluid` - birth-fluid - ancrage **floor** - offset 920 - x2 tous les 300 - but `set-dressing`
  - `birth-membrane` - torn-womb - ancrage **wall** - offset 1240 - x2 tous les 260 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 17.2 - Zone Reine / Gediman

- **Fonction primaire :** `newborn-violence`
- **Vue :** `depth-25d`
- **Plage :** X 2050 -> 3700
- **Signature visuelle :** corps de la Reine, cocon Gediman, circulation autour du Newborn
- **Familles interdites :** random-cover, cargo-forklift
- **Clusters authores :**
  - `queen-remains` - queen-remains - ancrage **floor** - offset 2450 - x1 - but `set-dressing`
  - `gediman-cocoon` - host-cocoon - ancrage **wall** - offset 3020 - x1 - but `set-dressing`
  - `royal-rib` - royal-rib - ancrage **ceiling** - offset 2240 - x3 tous les 420 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 17.3 - Throat de sortie

- **Fonction primaire :** `escape-throat`
- **Vue :** `profile-2d`
- **Plage :** X 3700 -> 5120
- **Signature visuelle :** sortie organique étroite revenant vers structure Auriga
- **Familles interdites :** basket-hoop, medical-gurney
- **Clusters authores :**
  - `exit-resin` - resin-throat - ancrage **wall** - offset 3880 - x3 tous les 330 - but `set-dressing`
  - `exit-metal` - auriga-rib-remnant - ancrage **wall** - offset 4480 - x2 tous les 250 - but `set-dressing`
  - `escape-sign` - dock-route-damaged - ancrage **wall** - offset 4780 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 18 - Course vers le Betty

**Sequence de reference :** Level 1 endommagé -> baie d’amarrage -> rampe du Betty avant impact
**Continuite spatiale :** `dock-escape`
**Bases :** auriga, dock, betty
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Level 1 endommagé -> baie d’amarrage -> rampe du Betty avant impact
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - The player reuses damaged dock gantries already learned in chapter 2 during the escape; no new arbitrary vertical route is introduced.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 18.1 - Level 1 en rupture

- **Fonction primaire :** `escape-corridor`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1750
- **Signature visuelle :** même grammaire Level 1 du chapitre 14 mais dégâts cohérents : câbles, fumée, panneaux tombés
- **Familles interdites :** clone-vat, basket-hoop
- **Clusters authores :**
  - `escape-cable` - hanging-cable - ancrage **ceiling** - offset 260 - x4 tous les 300 - but `set-dressing`
  - `escape-panel` - broken-panel - ancrage **wall** - offset 420 - x3 tous les 350 - but `set-dressing`
  - `escape-debris` - directional-debris - ancrage **floor** - offset 760 - x3 tous les 320 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 18.2 - Baie principale

- **Fonction primaire :** `damaged-dock`
- **Vue :** `depth-25d`
- **Plage :** X 1750 -> 3900
- **Signature visuelle :** même baie du chapitre 2, maintenant éclairage rouge, bras arrêtés, fumée, chemin central toujours lisible
- **Note de production :** Réutilisation spatiale volontaire : le joueur reconnaît la baie du début.
- **Familles interdites :** medical-bed, royal-throne
- **Clusters authores :**
  - `dock-gantry-dmg` - overhead-gantry-damaged - ancrage **ceiling** - offset 1880 - x3 tous les 590 - but `set-dressing`
  - `dock-clamp-dmg` - mag-clamp-damaged - ancrage **floor** - offset 2220 - x3 tous les 420 - but `set-dressing`
  - `dock-smoke` - steam-manifold-damaged - ancrage **wall** - offset 3100 - x2 tous les 260 - but `set-dressing`
  - `betty-silhouette` - betty-silhouette - ancrage **wall** - offset 3350 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 18.3 - Rampe du Betty

- **Fonction primaire :** `betty-ramp`
- **Vue :** `depth-25d`
- **Plage :** X 3900 -> 5120
- **Signature visuelle :** rampe étroite, plaques Betty, dernier passage Auriga -> Betty
- **Familles interdites :** cargo-stack-random, lab-console
- **Clusters authores :**
  - `betty-ramp` - betty-ramp - ancrage **floor** - offset 4140 - x1 - but `set-dressing`
  - `betty-cable` - betty-cable - ancrage **wall** - offset 4360 - x3 tous les 220 - but `set-dressing`
  - `betty-worklight` - betty-worklight - ancrage **wall** - offset 4580 - x2 tous les 210 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 19 - Passager clandestin

**Sequence de reference :** Betty cargo hold -> auxiliary/service route -> Newborn corners Call and kills Distephano
**Continuite spatiale :** `betty-interior`
**Bases :** betty
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Betty cargo hold -> auxiliary/service route -> Newborn corners Call and kills Distephano
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 19.1 - Soute du Betty

- **Fonction primaire :** `cargo-hold`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1900
- **Signature visuelle :** vieux plancher grille, sacs/casiers crew, porte cargo, lumière chaude faible
- **Familles interdites :** auriga-clinical, royal-resin
- **Clusters authores :**
  - `betty-bag` - crew-cargo-bag - ancrage **floor** - offset 300 - x3 tous les 300 - but `set-dressing`
  - `betty-tool` - tool-box - ancrage **floor** - offset 780 - x2 tous les 360 - but `set-dressing`
  - `betty-patch` - patch-plate - ancrage **wall** - offset 420 - x4 tous les 310 - but `set-dressing`
  - `betty-light` - warm-worklight - ancrage **ceiling** - offset 500 - x3 tous les 420 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 19.2 - Service auxiliaire

- **Fonction primaire :** `aux-pump`
- **Vue :** `profile-2d`
- **Plage :** X 1900 -> 3400
- **Signature visuelle :** tuyauterie ancienne, pompe auxiliaire, câbles apparents ; largeur réduite adaptée à Vriess
- **Familles interdites :** dock-crane, clone-vat
- **Clusters authores :**
  - `aux-pump` - auxiliary-pump - ancrage **floor** - offset 2280 - x1 - but `set-dressing`
  - `betty-pipe` - betty-pipe - ancrage **wall** - offset 1980 - x4 tous les 290 - but `set-dressing`
  - `betty-cable` - betty-cable - ancrage **ceiling** - offset 2050 - x3 tous les 370 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 19.3 - Cargo confrontation

- **Fonction primaire :** `newborn-confrontation`
- **Vue :** `profile-2d`
- **Plage :** X 3400 -> 5120
- **Signature visuelle :** large baie cargo avec Call, Distephano et fenêtre visible ; décor réduit autour de l’action
- **Note de production :** Zone dégagée pour le Newborn ; pas de 2.5D forcée dans le Betty.
- **Familles interdites :** dense-crates, auriga-server
- **Clusters authores :**
  - `cargo-window` - betty-view-window - ancrage **wall** - offset 4100 - x1 - but `set-dressing`
  - `cargo-door` - cargo-bay-door - ancrage **wall** - offset 4820 - x1 - but `set-dressing`
  - `cargo-tiedown` - tie-down - ancrage **floor** - offset 3600 - x3 tous les 360 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# CHAPITRE 20 - Décompression

**Sequence de reference :** Cargo/airlock du Betty -> hublot -> sang acide et décompression
**Continuite spatiale :** `betty-final`
**Bases :** betty
**Spawn :** 180 - **Station/Sortie :** 4840

### Audit du chapitre

- A1 **FILM_REFERENCE** - 100/100 - PASS - Séquence: Cargo/airlock du Betty -> hublot -> sang acide et décompression
- A2 **SPATIAL_FUNCTION** - 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 **GAMEPLAY_GENRE** - 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 **DRESSING_CAUSALITY** - 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 **VISUAL_QA** - 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

**Verdict :** APPROUVE 5/5 - moyenne 100/100

## 20.1 - Approche airlock

- **Fonction primaire :** `final-approach`
- **Vue :** `profile-2d`
- **Plage :** X 80 -> 1850
- **Signature visuelle :** coursive Betty nue, main courante, éclairage chaud/urgence, aucune distraction
- **Familles interdites :** dense-cargo, lab-prop
- **Clusters authores :**
  - `airlock-rail` - hand-rail - ancrage **wall** - offset 300 - x3 tous les 380 - but `set-dressing`
  - `airlock-light` - warm-worklight - ancrage **ceiling** - offset 360 - x3 tous les 430 - but `set-dressing`
  - `airlock-sign` - airlock-sign - ancrage **wall** - offset 1450 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 20.2 - Baie / hublot

- **Fonction primaire :** `decompression-arena`
- **Vue :** `profile-2d`
- **Plage :** X 1850 -> 4200
- **Signature visuelle :** hublot comme point focal, panneau structural, poignée/brace, grand espace négatif
- **Note de production :** Le hublot, la poignée et le Newborn restent lisibles en moins d’une seconde.
- **Familles interdites :** cargo-stack, random-cover, hive-resin
- **Clusters authores :**
  - `view-window` - betty-view-window - ancrage **wall** - offset 3050 - x1 - but `set-dressing`
  - `window-frame` - pressure-frame - ancrage **wall** - offset 2940 - x2 tous les 300 - but `set-dressing`
  - `brace` - maintenance-brace - ancrage **wall** - offset 3550 - x1 - but `set-dressing`
  - `airlock-panel` - airlock-panel - ancrage **wall** - offset 2150 - x1 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

## 20.3 - Liaison cockpit

- **Fonction primaire :** `escape-confirm`
- **Vue :** `profile-2d`
- **Plage :** X 4200 -> 5120
- **Signature visuelle :** couloir court vers cockpit, voyants de trajectoire/atmosphère
- **Familles interdites :** lab-gurney, dock-pallet
- **Clusters authores :**
  - `cockpit-link` - cockpit-link-panel - ancrage **wall** - offset 4400 - x2 tous les 230 - but `set-dressing`
  - `flight-status` - flight-status - ancrage **wall** - offset 4740 - x1 - but `set-dressing`
  - `cockpit-cable` - betty-cable-run - ancrage **ceiling** - offset 4280 - x2 tous les 360 - but `set-dressing`

**Checklist de validation de la salle :**
- La fonction est identifiable sans texte dev.
- Les clusters sont rattaches a une fonction ou a un beat du film.
- Entree, objectif et sortie restent visuellement lisibles.
- Les portes ont un cadre/sas ; les ladders ont une destination ; les plateformes ont une fonction structurelle.
- Les encounters n apparaissent pas au milieu d une zone sans origine spatiale.

# 7. Reutilisations et memoire spatiale

- **Dock** : chapitre 2 (arrivee) puis chapitre 18 (fuite) - memes repères, versions endommagees.
- **Royal Waste Tank** : chapitre 16 (Reine) puis chapitre 17 (Newborn) - meme volume, etat narratif transforme.
- **Betty** : chapitres 19-20 - meme vocabulaire materiel, couloirs plus serres, aucun passage 2.5D gratuit.

# 8. Criteres de rejet immediat

- Porte qui flotte sans mur/cadre/sas.
- Echelle sans destination fonctionnelle.
- Plateforme ajoutee uniquement pour fabriquer un saut.
- Prop d une autre famille de salle sans justification.
- Obstacle qui masque une interaction ou ferme l unique route.
- Fond rectangle/placeholder sans fonction.
- Signalétique qui pointe vers une route inexistante.
- Ruche organique utilisee trop tot dans une zone non contaminee.
- Betty habille comme Auriga ou inversement.
- 2.5D forcee dans cuisines, shaft, Betty final ou decompression.
