# AUDIT COMPLET — HUB-NIVEAU USS TANTALUS
## Build public v66 audité · Directive visuelle et technique v67

**Date :** 2026-09-03  
**Projet :** ALIENS: TANTALUS FRONTIER  
**Portée :** cohérence spatiale, perspective 2D/2,5D, échelle, pipeline de couches, identité des salles, états systémiques, comparaison avec les principaux vaisseaux et hubs de la franchise, inventaire OpenAI Image et correctifs Codex.

> Limite honnête : l’environnement de navigation n’a pas permis d’obtenir une capture pixellisée fiable de la build finale. L’audit visuel repose donc sur le code de rendu public, les dimensions et contrats d’assets, les chemins réellement chargés et le constat précis fourni sur la table d’opérations. Toute décision de couleur fine doit être confirmée par des captures 1280×720 après intégration.

---

# 1. Verdict

Le Tantalus possède déjà une **excellente fondation de hub systémique** : quatre ponts, seize salles, déplacement physique, portes, ascenseurs, personnages, véhicules, conduits, crises, sauvegarde et plusieurs installations originales. Le problème principal n’est plus le manque de fonctions. C’est le manque de **contrat artistique commun** entre :

1. les quatre plaques de décor de chaque salle ;
2. le sol réellement utilisé par le moteur ;
3. le prop interactif central ;
4. les personnages ;
5. les portes ;
6. les effets d’alerte et d’éclairage.

Le résultat peut donc sembler riche sur le papier mais encore « assemblé » en jeu. La passe V67 doit d’abord rendre tous les éléments compatibles avec **une seule caméra, une seule ligne de sol, une seule échelle humaine et un seul pipeline lumineux**.

## Note d’audit indicative

| Axe | État |
|---|---:|
| Architecture jouable et navigation | 4/5 |
| Fondation des couches de décor | 4/5 |
| Cohérence de perspective | 2/5 |
| Intégration de l’éclairage | 1,5/5 |
| Identité fonctionnelle des 16 salles | 3/5 |
| Visualisation des crises et de la progression | 2/5 |
| Grammaire Alien/USCM | 3,5/5 |
| Identité propre du Tantalus | 4,5/5 |
| Lisibilité mobile/intermédiaire | 3/5 |

**Conclusion :** ne pas générer immédiatement cinquante nouveaux beaux décors. Corriger d’abord la projection, le sol, les props P0 et l’ordre des couches. Sinon les futurs assets reproduiront la même incohérence.

---

# 2. État réellement audité

- Canvas logique : **1280×720**.
- Largeur du monde : **5120 px**, soit quatre salles de 1280 px par pont.
- Ligne physique de contact : **Y=624**.
- Personnage affiché : environ **128 px** de haut.
- Chaque salle utilise actuellement des couches `far`, `mid`, `overhead` et `foreground`.
- Le décor source suit un contrat **1774×887**, rendu en **1280×640**.
- Chaque salle possède principalement **un prop d’interaction central**.
- Les props sont ancrés au sol par leur bas d’image, sans métadonnée de pivot optique ou de boîte opaque.
- Le prop actif grossit d’environ **4 %**, ce qui décolle visuellement ses pieds et déforme sa perspective.
- Le sol final est encore une bande générique de Y=624 à Y=720.
- L’éclairage de salle est appliqué avant les props et les personnages : ceux-ci ne reçoivent donc pas la même ambiance que le décor.
- Les portes sont dessinées après le joueur, puis le foreground est dessiné après les portes : il manque une séparation claire « arrière du sas / acteur / avant du sas ».

## Inventaire des 16 salles

| Pont | Salle | Prop actuel | Hauteur rendue | Diagnostic principal |
|---|---|---|---:|---|
| 1 — Commandement | **Passerelle** | `bridge-terminal` | 142 px | Bonne salle d’ancrage, mais le terminal central ne suffit pas à faire lire une passerelle complète. Les sièges, postes secondaires, voies de circulation et responsabilités d’équipage doivent exister visuellement. |
| 1 — Commandement | **Salle de briefing** | `operations-table-v61` | 260 px | P0. Le canvas 1024×512 est rendu à 520×260 px, soit 2,03 fois la hauteur visuelle de 128 px du marine. La perspective observée est trop 3/4 par rapport à la coupe latérale et l’objet est éclairé après coup, comme une vignette collée. |
| 1 — Commandement | **Centre d’information tactique** | `sensor-console` | 136 px | Le prop central est trop générique pour distinguer le CIC de la passerelle ou de la salle des capteurs. Il faut une identité de réseau de combat, plusieurs postes et une présence visible de l’IA du bord. |
| 1 — Commandement | **Baie cryogénique** | `cryopod` | 112 px | Un seul cryopod isolé ne transmet pas la capacité d’un vaisseau d’expédition. Il manque une banque de capsules, des circuits de service, un poste biométrique et des états réellement liés à l’effectif. |
| 2 — Habitat | **Quartiers d’équipage** | `bunk-module` | 138 px | La chambre doit raconter qui vit à bord. Sans casiers individualisés, objets personnels et conséquences visuelles des pertes, elle reste un décor générique. |
| 2 — Habitat | **Réfectoire** | `mess-table` | 118 px | La pièce a besoin d’un galley fonctionnel et de traces d’usage. Une table seule ne différencie pas un réfectoire d’une salle vide. |
| 2 — Habitat | **Médical** | `medical-bed` | 112 px | La salle doit distinguer diagnostic, chirurgie et récupération. Le lit seul ne donne ni lecture de soins persistants ni gestion d’épidémie. |
| 2 — Habitat | **Laboratoire scientifique** | `lab-console` | 132 px | L’identité MIRE et les risques du laboratoire ne sont pas assez visibles. Il faut séparer le poste d’analyse, les échantillons, l’interface psionique et la zone propre. |
| 3 — Industriel | **Quarantaine** | `quarantine-unit` | 140 px | Il faut une vraie chaîne propre/sale, des portes doubles et des barrières. Le secteur ne doit jamais donner l’impression qu’un spécimen peut sortir directement dans le couloir principal. |
| 3 — Industriel | **Armurerie** | `armory-counter-v61` | 290 px | P0. Le canvas 1024×512 est rendu à 580×290 px, alors que son collider est 520×136. Le volume visuel et le volume physique divergent fortement, avec le même risque de perspective 3/4 et d’éclairage collé que la table d’opérations. |
| 3 — Industriel | **Atelier** | `workbench` | 128 px | La pièce peut devenir l’un des meilleurs marqueurs identitaires du Tantalus, mais le banc unique n’expose pas la fabrication ni les prototypes spécifiques au projet. |
| 3 — Industriel | **Baie des véhicules** | `vehicle-lift` | 110 px | Le M577 est une bonne ancre, mais il manque tout ce qui explique son entretien: lift crédible, outillage, énergie, carburant, accès équipage et porte de sortie. |
| 4 — Ingénierie | **Hangar dropship** | `hangar-control-booth-v61` | 170 px | C’est l’espace qui doit porter l’échelle du vaisseau. Le dropship existe, mais le sol, le portique, la porte de lancement, les équipes et les états de préparation doivent raconter le cycle de mission. |
| 4 — Ingénierie | **Réacteur** | `reactor-column` | 148 px | Le réacteur doit être lisible comme un système distribué, pas une seule colonne lumineuse. Il manque pompes, relais, conduites, accès technique et états de charge. |
| 4 — Ingénierie | **Support-vie** | `life-support-scrubber` | 136 px | Le scrubber central est une bonne base, mais il faut montrer que l’air, l’eau et la pression parcourent le vaisseau. Les crises doivent être visibles dans les tuyaux et les filtres. |
| 4 — Ingénierie | **Salle des capteurs** | `sensor-console` | 134 px | La salle utilise le même archétype de console que le CIC; elle doit avoir une silhouette propre, tournée vers l’écoute et l’analyse plutôt que le commandement tactique. |

---

# 3. Défauts prioritaires

## P0-A — Table d’opérations

Le fichier `operations-table-v61` est un canvas 1024×512. Avec une hauteur demandée de 260 px, le moteur calcule une largeur de **520 px**. L’objet occupe donc un rectangle de 520×260 px, alors que le marine affiché mesure 128 px de haut.

Même si l’image contient de la transparence, le runtime ne mesure pas ses limites opaques. Une marge transparente trop grande ou une table peinte en forte perspective suffit à produire une échelle incohérente.

**Correction :**

- base physique finale : environ **480–510 px de large** et **125–145 px de haut** ;
- pieds exactement sur Y=624 ;
- top plane visible seulement à **10–12° visuels** ;
- bord avant et bord arrière presque horizontaux ;
- aucune fuite 3/4 ou isométrique ;
- hologramme séparé du meuble ;
- ombre de contact séparée ;
- collider autour du socle/legs, pas autour du hologramme ;
- interactionBounds plus large que le collider ;
- aucune animation par mise à l’échelle du meuble.

## P0-B — Comptoir d’armurerie

Le comptoir 1024×512 est rendu à **580×290 px**, tandis que son collider mesure 520×136. L’écart entre volume visuel et volume physique est trop grand pour une interaction crédible.

**Correction :** même chirurgie que la table : opaqueBounds, pivot, base/émissif/ombre/dégâts séparés, hauteur finale réduite et collider recalculé sur les parties solides.

## P0-C — Props et personnages hors éclairage

L’ordre actuel est, de façon simplifiée :

1. far/overhead/mid ;
2. éclairage de salle ;
3. véhicule éventuel ;
4. sol ;
5. props interactifs ;
6. PNJ ;
7. joueur ;
8. portes ;
9. foreground.

Les props et personnages sont donc posés après le masque lumineux. Ils peuvent paraître plus clairs, plus saturés ou orientés différemment que leur salle.

**Nouvel ordre obligatoire :**

1. far ;
2. overhead arrière ;
3. mid ;
4. sol local ;
5. ombres de contact ;
6. véhicules et props ;
7. PNJ et joueur ;
8. éclairage ambiant commun ;
9. émissifs et VFX ;
10. portes avant ;
11. foreground ;
12. UI.

## P0-D — Sol générique

Une bande sombre universelle recouvre les 96 px inférieurs. Cela peut couper un sol peint, créer une seconde ligne de fuite ou faire flotter les meubles.

**Correction :** quatre sols dédiés par pont, avec états normal, endommagé et blackout. Tous les props utilisent exactement la même ligne de contact.

## P0-E — Portes sans masque spatial propre

Un sas doit avoir :

- cadre et mécanisme arrière ;
- ouverture ;
- acteur ;
- rebord/panneau avant.

Le sprite monolithique actuel ne peut pas toujours savoir quelle partie doit passer devant ou derrière le joueur.

## P1-A — Faux sentiment de modularité

Les quatre couches par salle sont une bonne base, mais une salle reste surtout identifiée par un prop central. Il manque des clusters secondaires, des points de travail, des chemins et des silhouettes de fonction.

## P1-B — Décor peint non compatible avec les collisions

Un meuble peint dans `mid` peut sembler bloquant sans collision; un espace peint libre peut être bloqué par un collider invisible. Chaque obstacle important doit être soit un vrai prop avec collider, soit clairement placé hors du plan jouable.

## P1-C — Crises surtout systémiques, pas assez spatiales

Le projet gère panne, contamination, fuite acide, comms, stress et dégâts, mais le contrat d’assets principal ne décline pas systématiquement chaque salle en état normal/alerte/blackout/dégât.

## P1-D — Progression des modules invisible

Les modules ont quatre niveaux, mais le hub ne doit pas seulement afficher une valeur dans un menu. Chaque niveau doit ajouter un overlay physique cumulatif : nouvelles baies, bras, protections, écrans, racks, éclairages ou capacité.

## P1-E — Fonctions historiques fusionnées ou disparues

La structure actuelle à seize salles ne donne plus une pièce dédiée à plusieurs fonctions utiles : archives/simulateur, baie synthétique, sécurité/CCTV, soute, stand d’entraînement, morgue, capsules d’évacuation et noyau IA. Elles doivent revenir comme **annexes courtes**, pas comme un deuxième couloir principal interminable.

## P2 — Lisibilité et performances

- Les petits textes Canvas deviennent fragiles lorsque la scène est réduite.
- Le breakpoint doit dépendre des pixels rendus et du DPR, pas uniquement de la largeur CSS.
- Les props doivent rester identifiables à 25 %.
- Précharger seulement le pont courant, le pont adjacent et les assets globaux; évincer les plaques non utilisées sur mobile.
- Les pulsations d’alerte doivent conserver leurs télégraphes en mode mouvement réduit.

---

# 4. Bible caméra V67

```json
{
  "projection": "Vue latérale 2D/2,5D orthographique stricte",
  "logicalCanvas": "1280×720",
  "roomRenderArea": "1280×640",
  "roomSourceContract": "1774×887, ratio 2:1",
  "floorContactY": 624,
  "playerVisualHeightPx": 128,
  "topPlaneVisibility": "10–12° visuels maximum",
  "verticalRule": "Toutes les verticales restent verticales",
  "horizontalRule": "Pas de fuite latérale ni de perspective isométrique",
  "propRule": "Base, émissif, ombre de contact et VFX séparés",
  "alphaRule": "Fond RGBA transparent, marges transparentes réduites et opaqueBounds enregistrés",
  "lightingRule": "Éclairage ambiant commun après props/personnages; émissifs ensuite",
  "textRule": "Aucun texte, logo ou étiquette lisible dans les images générées"
}
```

## Règles visuelles non négociables

1. **La vue latérale est la vérité du gameplay.**
2. Les dessus de tables, lits et consoles ne sont visibles que par une faible inclinaison cohérente.
3. Les verticales sont verticales; pas de vue du dessus, pas d’isométrie.
4. Tous les pieds, roues, socles et ombres touchent Y=624.
5. Le marine de 128 px est fourni comme référence à chaque génération.
6. Une image de prop n’embarque jamais son sol, sa pièce, son texte, son personnage ou son bloom.
7. Les marges transparentes sont mesurées; Codex enregistre `opaqueBounds`.
8. L’objet de base ne change jamais d’échelle lorsqu’il est actif.
9. L’activité est indiquée par émissif, contour, VFX et UI locale.
10. Tout atlas est assemblé à partir de frames générées séparément.

---

# 5. Contrat exact pour la table d’opérations

## Fichiers à produire

1. `command-briefing-hero-base.webp`
2. `command-briefing-hero-emissive.webp`
3. `command-briefing-hologram-idle-atlas.webp`
4. `command-briefing-hologram-alert-atlas.webp`
5. `command-briefing-hero-off-damaged-atlas.webp`
6. `command-briefing-hero-shadow.webp`
7. `command-briefing-secondary-a.webp`
8. `command-briefing-secondary-b.webp`

## Prompt maître OpenAI Image — base

```text
Create one production-ready transparent game prop for ALIENS: TANTALUS FRONTIER.

Asset: USS Tantalus operations briefing table — physical base only.
Camera: strict orthographic 2D side elevation for a side-scrolling game.
Perspective: show only a very shallow 10–12 degree visual glimpse of the tabletop.
Keep all vertical supports vertical. Keep the front and rear long tabletop edges almost horizontal.
Do not use a three-quarter, isometric, top-down or cinematic perspective.

In-game scale reference: an adult marine is 128 pixels tall.
The final table must read at approximately 480–510 pixels wide and 125–145 pixels physically tall.
All feet must share one exact ground contact line.
Design: original retro-industrial military expedition ship furniture; rugged aluminum,
dark composite panels, bolted service hatches, tactile buttons and restrained CRT-era logic.
No copied franchise logos or exact proprietary set reproduction.

Transparent RGBA background.
No room, wall, floor, character, chair, hologram, screen glow, readable text, logo or baked shadow.
Keep the opaque object tightly framed with limited transparent margins.
Lighting reference: soft cool overhead key from upper-left; neutral material response.
```

## Négatifs à répéter

```text
no 3/4 view, no isometric perspective, no top-down camera, no wide-angle lens,
no cinematic depth of field, no characters, no floor, no background, no readable labels,
no logo, no hologram baked into the base, no bloom, no detached feet, no giant transparent margins
```

---

# 6. Audit salle par salle

### 1. Passerelle — `bridge`

  **Fonction à faire lire immédiatement :** Navigation, commandement, état stratégique, arrivée des alertes.

  **Systèmes Tantalus à spatialiser :** CCTV stratégique, Ghost Mode en lecture globale, liens vers le dossier d’opération.

  **Constat :** Bonne salle d’ancrage, mais le terminal central ne suffit pas à faire lire une passerelle complète. Les sièges, postes secondaires, voies de circulation et responsabilités d’équipage doivent exister visuellement.

  **États de crise à montrer :** perte de navigation, sabotage, alerte générale, panne de communications.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Console de passerelle latérale avec pupitre bas, châssis militaire rétro-industriel, top plane très légèrement visible.
- `hero-emissive` — Écrans, boutons physiques, voyants et tracés de navigation, sans texte lisible.
- `hero-off` — Même console hors tension, écrans noirs et voyants éteints.
- `hero-damaged` — Même console endommagée, capot ouvert, câbles et un écran fendu; pas d’étincelles intégrées.
- `hero-shadow` — Ombre de contact elliptique et segmentée correspondant exactement aux pieds de la console.
- `secondary-a` — Groupe de sièges de commandement, harnais et rails de sol, vue latérale cohérente.
- `secondary-b` — Cluster d’avionique murale, combinés, panneaux mécaniques et rangements de cartes.
- `state-overlay-atlas` — Quatre overlays séparés à assembler: navigation nominale, perte de signal, sabotage et alerte rouge.
### 2. Salle de briefing — `briefing`

  **Fonction à faire lire immédiatement :** Sélection des opérations, planification, replays historiques et préparation de l’escouade.

  **Systèmes Tantalus à spatialiser :** Table d’opérations, accès Palimpsest/replay, prévisualisation des routes et récompenses.

  **Constat :** P0. Le canvas 1024×512 est rendu à 520×260 px, soit 2,03 fois la hauteur visuelle de 128 px du marine. La perspective observée est trop 3/4 par rapport à la coupe latérale et l’objet est éclairé après coup, comme une vignette collée.

  **États de crise à montrer :** briefing interrompu, carte indisponible, mission critique, perte de données.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Nouvelle table d’opérations strictement latérale; largeur finale visée 480–510 px, hauteur physique 125–145 px, pieds sur Y=624.
- `hero-emissive` — Surface lumineuse et commandes de table seules, transparence totale ailleurs.
- `hologram-idle-atlas` — Hologramme tactique discret en huit frames séparées: carte stellaire abstraite, routes et volumes simples, sans texte.
- `hologram-alert-atlas` — Hologramme d’alerte en huit frames séparées: secteurs bloqués et menace, sans logos ni texte.
- `hero-off-damaged-atlas` — Deux états séparés: table hors tension; table endommagée avec dalle fendue et capot ouvert.
- `hero-shadow` — Ombre de contact correspondant aux pieds et au socle, sans halo lumineux.
- `secondary-a` — Chaises/tabourets de briefing modulaires, silhouettes basses et lisibles à l’échelle du marine.
- `secondary-b` — Mur tactique, projecteur et casiers de dossiers; éléments sans texte lisible.
### 3. Centre d’information tactique — `combat-information`

  **Fonction à faire lire immédiatement :** CIC, coordination tactique, énergie de combat et réseau synthétique.

  **Systèmes Tantalus à spatialiser :** Synthetic Command, relais Durandal Ω, conduite des crises et ordres à distance.

  **Constat :** Le prop central est trop générique pour distinguer le CIC de la passerelle ou de la salle des capteurs. Il faut une identité de réseau de combat, plusieurs postes et une présence visible de l’IA du bord.

  **États de crise à montrer :** boucle de directive synthétique, intrusion réseau, perte de commandement.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Console CIC basse et large, terminaux opposés, architecture de combat navale rétro-industrielle.
- `hero-emissive` — Radar, pistes tactiques et voyants de statut seuls, sans texte.
- `hero-off` — Console CIC hors tension.
- `hero-damaged` — Console CIC sabotée, modules retirés et câbles exposés.
- `hero-shadow` — Ombre de contact précise du pupitre.
- `secondary-a` — Baie de calcul Durandal Ω sécurisée, noyau original du projet et non reproduction d’un ordinateur de film.
- `secondary-b` — Poste Synthetic Command avec connecteurs de diagnostic et double siège.
- `state-overlay-atlas` — Quatre états: nominal, intrusion, directive synthétique en boucle, délestage.
### 4. Baie cryogénique — `cryo-bay`

  **Fonction à faire lire immédiatement :** Réveil, réserves d’équipage, pertes et retours de mission.

  **Systèmes Tantalus à spatialiser :** État persistant des recrues, réveil d’urgence et conséquences des pertes.

  **Constat :** Un seul cryopod isolé ne transmet pas la capacité d’un vaisseau d’expédition. Il manque une banque de capsules, des circuits de service, un poste biométrique et des états réellement liés à l’effectif.

  **États de crise à montrer :** réveil d’urgence, panne thermique, capsule occupée/perdue.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Cryopod latéral fermé, gabarit humain exact, socle et raccords visibles.
- `hero-emissive` — Panneau biométrique, témoins vitaux et éclairage intérieur seuls.
- `lid-thaw-atlas` — Six frames séparées de déverrouillage, ouverture et vapeur de dégivrage.
- `hero-off` — Cryopod inactif et givré, sans lumière.
- `hero-damaged` — Cryopod fissuré, fluide au sol séparé et circuits ouverts.
- `hero-shadow` — Ombre de contact du socle.
- `secondary-a` — Banque de trois capsules en arrière-plan, toutes vides de personnage.
- `state-overlay-atlas` — États: réveil normal, réveil d’urgence, gel critique et quarantaine automatique.
### 5. Quartiers d’équipage — `crew-quarters`

  **Fonction à faire lire immédiatement :** Repos, moral, fatigue, personnalisation et mémoire de l’équipage.

  **Systèmes Tantalus à spatialiser :** Routines d’équipage, objets personnels, casiers et traces des marines perdus.

  **Constat :** La chambre doit raconter qui vit à bord. Sans casiers individualisés, objets personnels et conséquences visuelles des pertes, elle reste un décor générique.

  **États de crise à montrer :** crise de moral, quarantaine individuelle, évacuation.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Module de couchettes superposées latéral avec rideaux, niches et rangements.
- `hero-emissive` — Liseuses et petits voyants de casiers seuls.
- `hero-off` — Module sans alimentation, rideaux fermés.
- `hero-damaged` — Couchettes secouées, casier ouvert et panneau descellé.
- `hero-shadow` — Ombre de contact du module.
- `secondary-a` — Cluster de casiers, bottes, sacs et plaques amovibles sans noms lisibles.
- `secondary-b` — Objets personnels modulaires: photo abstraite, mug, cartes, patchs non licenciés, petit trophée.
- `state-overlay-atlas` — États: routine normale, faible moral, confinement et mémorial improvisé.
### 6. Réfectoire — `mess`

  **Fonction à faire lire immédiatement :** Vie sociale, récupération morale et conversations.

  **Systèmes Tantalus à spatialiser :** Routines, disputes, briefing informel et pénuries.

  **Constat :** La pièce a besoin d’un galley fonctionnel et de traces d’usage. Une table seule ne différencie pas un réfectoire d’une salle vide.

  **États de crise à montrer :** pénurie, émeute/moral, contamination alimentaire, barricade.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Table de mess rabattable et bancs solidaires, strictement latéraux.
- `hero-emissive` — Petites lampes de table et voyants de distributeur.
- `hero-off` — Table repliée ou zone de mess fermée.
- `hero-damaged` — Table renversée partiellement, fixations rompues.
- `hero-shadow` — Ombre de contact de la table et des bancs.
- `secondary-a` — Galley mural avec distributeurs, rangements, évier et chauffe-plats.
- `secondary-b` — Plateaux, tasses, conteneurs et poubelles modulaires, sans nourriture grotesque.
- `state-overlay-atlas` — États: service normal, pénurie, contamination et barricade d’urgence.
### 7. Médical — `medical`

  **Fonction à faire lire immédiatement :** Soins, blessures persistantes, contamination et diagnostic.

  **Systèmes Tantalus à spatialiser :** Traitement post-mission, gestion des patients et connexion au secteur quarantaine.

  **Constat :** La salle doit distinguer diagnostic, chirurgie et récupération. Le lit seul ne donne ni lecture de soins persistants ni gestion d’épidémie.

  **États de crise à montrer :** afflux de blessés, contamination, panne de support patient.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Lit médical latéral réglable, rails, supports et matelas sans patient.
- `hero-emissive` — Moniteur vital et témoins du lit seuls.
- `hero-off` — Lit hors tension, moniteur noir.
- `hero-damaged` — Lit endommagé, bras articulé bloqué et écran fendu.
- `hero-shadow` — Ombre de contact du lit.
- `secondary-a` — Medpod/diagnostic compact avec bras chirurgicaux repliés, sans occupant.
- `secondary-b` — Armoire de fournitures, chariot d’urgence et séparateurs médicaux.
- `state-overlay-atlas` — États: stérile, afflux de blessés, contamination et urgence électrique.
### 8. Laboratoire scientifique — `science-lab`

  **Fonction à faire lire immédiatement :** Recherche MIRE, analyse d’échantillons, Pathogen et technologie Engineer.

  **Systèmes Tantalus à spatialiser :** Interface psionique, analyse biologique et archives de terrain.

  **Constat :** L’identité MIRE et les risques du laboratoire ne sont pas assez visibles. Il faut séparer le poste d’analyse, les échantillons, l’interface psionique et la zone propre.

  **États de crise à montrer :** échantillon instable, signal psionique, contamination de laboratoire.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Console de laboratoire MIRE avec paillasse, analyseur et modules physiques.
- `hero-emissive` — Écrans d’analyse, spectres abstraits et témoins seuls.
- `hero-off` — Console hors tension avec capots fermés.
- `hero-damaged` — Console contaminée ou sabotée, chambre d’analyse ouverte.
- `hero-shadow` — Ombre de contact précise.
- `secondary-a` — Interface psionique blindée, arceau de capteurs et siège vide.
- `secondary-b` — Congélateur d’échantillons, boîtes de prélèvement et artefact Engineer sous cloche opaque.
- `state-overlay-atlas` — États: analyse nominale, signal psionique, Pathogen instable et verrouillage MIRE.
### 9. Quarantaine — `quarantine`

  **Fonction à faire lire immédiatement :** Confinement, décontamination et accès sécurisé aux expériences.

  **Systèmes Tantalus à spatialiser :** Terminal d’accès BIOFORGE uniquement; l’arène et les créatures restent hors du hub.

  **Constat :** Il faut une vraie chaîne propre/sale, des portes doubles et des barrières. Le secteur ne doit jamais donner l’impression qu’un spécimen peut sortir directement dans le couloir principal.

  **États de crise à montrer :** fuite biologique, acide, résine, brèche de confinement.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Unité de quarantaine et sas de transfert latéral, portes doubles et verre blindé vide.
- `hero-emissive` — Voyants de décontamination et statut de verrouillage seuls.
- `hero-off` — Unité scellée hors tension avec verrous mécaniques engagés.
- `hero-damaged` — Verre étoilé, corrosion acide et joint de porte attaqué, sans créature.
- `hero-shadow` — Ombre de contact du module.
- `secondary-a` — Douche de décontamination, buses et casiers EPI.
- `secondary-b` — Terminal d’accès BIOFORGE, imprimante non visible depuis le hub, aucun ennemi intégré.
- `state-overlay-atlas` — États: nominal, résine, fuite acide et quarantaine totale.
### 10. Armurerie — `armory`

  **Fonction à faire lire immédiatement :** Loadout, fabrication légère, munitions et sécurité des armes.

  **Systèmes Tantalus à spatialiser :** Arsenal modulaire, racks reflétant réellement les armes débloquées.

  **Constat :** P0. Le canvas 1024×512 est rendu à 580×290 px, alors que son collider est 520×136. Le volume visuel et le volume physique divergent fortement, avec le même risque de perspective 3/4 et d’éclairage collé que la table d’opérations.

  **États de crise à montrer :** verrouillage sécurité, pénurie de munitions, sabotage.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Nouveau comptoir d’armurerie latéral, blindé, bas et compatible avec un marine de 128 px.
- `hero-emissive` — Lecteur d’identification, témoins de casiers et petites lampes seuls.
- `hero-off` — Comptoir verrouillé hors tension.
- `hero-damaged` — Comptoir forcé, volet tordu et modules retirés.
- `hero-shadow` — Ombre de contact du comptoir.
- `secondary-a` — Racks modulaires vides/armes longues/armes de poing à remplir procéduralement.
- `secondary-b` — Banc de loadout, casiers de munitions et support d’armure.
- `state-overlay-atlas` — États: armurerie ouverte, sécurité verrouillée, pénurie et alerte intrusion.
### 11. Atelier — `workshop`

  **Fonction à faire lire immédiatement :** Réparation, fabrication, outils et prototypes.

  **Systèmes Tantalus à spatialiser :** Repair Bay, Echo Shroud, maintenance des drones et modules.

  **Constat :** La pièce peut devenir l’un des meilleurs marqueurs identitaires du Tantalus, mais le banc unique n’expose pas la fabrication ni les prototypes spécifiques au projet.

  **États de crise à montrer :** surcharge, incendie d’atelier, prototype instable.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Établi latéral robuste avec étau, bras de maintien et rangements.
- `hero-emissive` — Lampes de travail et écran de diagnostic seuls.
- `hero-off` — Établi hors tension, outils rangés.
- `hero-damaged` — Établi brûlé, tiroir ouvert et bras cassé.
- `hero-shadow` — Ombre de contact de l’établi.
- `secondary-a` — Portique Repair Bay pour équipements et drones, vide de personnage.
- `secondary-b` — Rig Echo Shroud original, câbles, bobines et blindage expérimental.
- `state-overlay-atlas` — États: fabrication, soudage, surcharge et incendie maîtrisé.
### 12. Baie des véhicules — `vehicle-bay`

  **Fonction à faire lire immédiatement :** Entretien, sélection et préparation des véhicules terrestres.

  **Systèmes Tantalus à spatialiser :** M577 déjà présent comme acteur; états de réparation et châssis lourds.

  **Constat :** Le M577 est une bonne ancre, mais il manque tout ce qui explique son entretien: lift crédible, outillage, énergie, carburant, accès équipage et porte de sortie.

  **États de crise à montrer :** véhicule indisponible, fuite de carburant, portique bloqué.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Lift de véhicule latéral avec rails, vérins et butées, sans véhicule intégré.
- `hero-emissive` — Guidage au sol et témoins hydrauliques seuls.
- `hero-off` — Lift abaissé et hors tension.
- `hero-damaged` — Lift bloqué, vérin rompu et panneau ouvert.
- `hero-shadow` — Ombre de contact du lift.
- `secondary-a` — Portique de service M577, tuyaux, roues et bras de maintenance.
- `secondary-b` — Racks d’outils lourds, palettes et unité de recharge/carburant.
- `state-overlay-atlas` — États: prêt, réparation, panne et alerte fuite.
### 13. Hangar dropship — `dropship-hangar`

  **Fonction à faire lire immédiatement :** Déploiement, retour de mission, chargement et scène sociale principale.

  **Systèmes Tantalus à spatialiser :** UD-4L déjà présent, contrôle de lancement et crises de décompression.

  **Constat :** C’est l’espace qui doit porter l’échelle du vaisseau. Le dropship existe, mais le sol, le portique, la porte de lancement, les équipes et les états de préparation doivent raconter le cycle de mission.

  **États de crise à montrer :** décompression, arc électrique, lancement d’urgence, retour endommagé.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Cabine de contrôle du hangar strictement latérale, vitres et pupitre sans personnages.
- `hero-emissive` — Guidage de lancement, voyants et écrans de cabine seuls.
- `hero-off` — Cabine fermée et hors tension.
- `hero-damaged` — Cabine touchée, vitre fendue et câbles exposés.
- `hero-shadow` — Ombre de contact de la cabine.
- `secondary-a` — Portique de service UD-4L, passerelles, échelle et bras de chargement sans dropship intégré.
- `secondary-b` — Chariots de pont, tuyaux, caisses d’arrimage et extincteurs.
- `state-overlay-atlas` — États: préparation, lancement, décompression et retour d’urgence.
### 14. Réacteur — `reactor`

  **Fonction à faire lire immédiatement :** Production électrique, délestage, réparation de coque et crises techniques.

  **Systèmes Tantalus à spatialiser :** Power Runs, surcharge, propagation des pannes vers tous les autres systèmes.

  **Constat :** Le réacteur doit être lisible comme un système distribué, pas une seule colonne lumineuse. Il manque pompes, relais, conduites, accès technique et états de charge.

  **États de crise à montrer :** surcharge, arc, perte de refroidissement, délestage.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Colonne de réacteur latérale avec blindage, couplages et trappe de maintenance.
- `hero-emissive` — Cœur lumineux et indicateurs de puissance seuls.
- `hero-off` — Réacteur arrêté, cœur sombre et verrous engagés.
- `hero-damaged` — Blindage ouvert, conduites rompues et isolants brûlés.
- `hero-shadow` — Ombre de contact du socle.
- `secondary-a` — Pompes de refroidissement, échangeurs et tuyauterie lourde.
- `secondary-b` — Relais de puissance, armoires et câbles de forte section.
- `state-overlay-atlas` — États: charge nominale, surcharge, arc électrique et perte de refroidissement.
### 15. Support-vie — `life-support`

  **Fonction à faire lire immédiatement :** Oxygène, pression, température, eau et air des conduits.

  **Systèmes Tantalus à spatialiser :** Stale Air des conduits, contamination et décompression persistantes.

  **Constat :** Le scrubber central est une bonne base, mais il faut montrer que l’air, l’eau et la pression parcourent le vaisseau. Les crises doivent être visibles dans les tuyaux et les filtres.

  **États de crise à montrer :** air vicié, filtre saturé, gel, baisse de pression.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Scrubber de support-vie latéral avec filtres, trappes et conduites.
- `hero-emissive` — Débit, pression et témoins de qualité d’air seuls.
- `hero-off` — Scrubber hors tension, volets fermés.
- `hero-damaged` — Filtre éclaté, conduite givrée et panneau ouvert.
- `hero-shadow` — Ombre de contact du scrubber.
- `secondary-a` — Banques de filtres, bouteilles d’oxygène et réservoirs d’eau.
- `secondary-b` — Collecteur de pression, recyclage condensats et conduits vers les vents.
- `state-overlay-atlas` — États: nominal, air vicié, décompression et contamination.
### 16. Salle des capteurs — `sensor-array`

  **Fonction à faire lire immédiatement :** Capteurs longue portée, communications, signaux inconnus et contre-mesures.

  **Systèmes Tantalus à spatialiser :** Signal Analyzer, Ghost Mode, détection des secrets et anomalies.

  **Constat :** La salle utilise le même archétype de console que le CIC; elle doit avoir une silhouette propre, tournée vers l’écoute et l’analyse plutôt que le commandement tactique.

  **États de crise à montrer :** interférences, perte de réseau, faux contact, signal xénobiologique.

  **Paquet OpenAI Image V67 — 8 fichiers/atlas :**
    - `hero-base` — Console d’analyse de signaux latérale avec baies de réception et pupitre étroit.
- `hero-emissive` — Formes d’onde, balayages et voyants seuls, sans texte.
- `hero-off` — Console de capteurs hors tension.
- `hero-damaged` — Récepteur brûlé, câbles arrachés et écran fendu.
- `hero-shadow` — Ombre de contact précise.
- `secondary-a` — Signal Analyzer original: bobines, guide d’onde et antenne intérieure protégée.
- `secondary-b` — Station Ghost Mode, moniteurs spectraux et racks de contre-mesures.
- `state-overlay-atlas` — États: balayage nominal, interférence, faux contact et anomalie psionique.

---

# 7. Dix annexes cohérentes à ajouter sans casser les 16 salles

Le trajet principal doit rester compact. Les annexes sont de petites branches de une à deux salles, reliées à un lieu logique.

| Annexe | Liaison recommandée | Rôle |
|---|---|---|
| Sas d’arrivée | Hangar ou baie véhicules | Retour de mission, pressurisation, contrôle biologique. |
| Soute/logistique | Baie véhicules/atelier | Rend visibles ressources, pénuries, palettes et réparations. |
| Archives/Palimpsest | Briefing/CIC | Replays historiques, bestiaire, simulateur, rapports. |
| Baie synthétique | Quartiers/Cryo | Recharge, diagnostic, pièces et boucles de directive. |
| Sécurité/CCTV | Passerelle/CIC | Caméras, historique d’accès, portes et lockdown. |
| Proving Ground | Armurerie/atelier | Test d’armes, Power Loader, tutoriels et simulations. |
| Morgue/autopsie | Médical/quarantaine | Pertes, preuves, autopsie et contamination séparées. |
| Capsules d’évacuation | Habitat/hangar | Crises de coque et évacuation réelle. |
| Noyau Durandal Ω | CIC/capteurs | IA du bord, guerre électronique et accès restreint. |
| Accès BIOFORGE isolé | Quarantaine | Terminal et sas vers un niveau séparé; aucun ennemi dans le hub. |

Chaque annexe reçoit quatre couches, une station de base, un émissif, un atlas off/damaged, un cluster secondaire et un atlas d’accès : **9 fichiers par annexe, 90 au total**.

---

# 8. Comparaison avec les références de la franchise

| Référence | Ce que le Tantalus doit reprendre | Ce qu’il ne faut pas copier |
|---|---|---|
| **Aliens: Infestation — Sulaco** | Lisibilité immédiate en vue latérale, silhouettes de salles, exploration/revisite, sauvetage et conséquence sur l’effectif. | Répétition de tuiles et simplification DS appliquées telles quelles à un hub moderne. |
| **Nostromo / grammaire Alien 1979** | Matériaux pratiques, machinerie compréhensible, désordre vécu, interfaces physiques, hiérarchie entre zones propres et techniques. | Transformer toutes les salles en copie du Nostromo ou saturer chaque surface de câbles. |
| **Sulaco / Sephora** | Discipline militaire, cryo, hangars, armurerie, largeur nécessaire aux marines et véhicules, signalétique de sécurité. | Le « tout gris militaire » qui rendrait les 16 salles interchangeables. |
| **Sevastopol — Alien: Isolation** | Corridors comme mécaniques, conduits utiles, boucles, réseaux locaux, portes et énergie qui modifient les trajets. | Une dégradation uniforme et permanente: le Tantalus est un vaisseau vivant, pas déjà condamné. |
| **USM Auriga** | Séparation stricte recherche/quarantaine, observation, sas multiples et chaîne de confinement. | Faire de tout le vaisseau un laboratoire blanc et stérile. |
| **Prometheus / Covenant** | Propreté scientifique réservée au médical, au laboratoire et à la cryo; volumes clairs et équipements spécialisés. | Étendre le design lisse et luxueux aux ponts militaires/industriels. |
| **Otago — Aliens: Dark Descent** | Retour de mission visible: blessures, recherche, recrutement, technologie et état du vaisseau doivent changer le hub. | Réduire le vaisseau à une série d’écrans de gestion sans circulation physique. |
| **UAS Endeavor — Fireteam Elite** | Présence d’équipage, poste d’armurerie identifiable, hangar servant de sas émotionnel entre missions. | Un unique hangar social où tout le reste du vaisseau reste inaccessible. |
| **USCSS Montero / intérieurs infestés** | Étroitesse, maintenance et portes comme sources de tension pour les missions internes ou crises. | Appliquer l’infestation permanente au hub normal; elle doit être un état exceptionnel. |
| **Tantalus propre au projet** | Hub vivant, crises, conduits profonds, Durandal Ω, MIRE, Signal Analyzer, Ghost Mode, Echo Shroud, BIOFORGE isolé et replays Palimpsest. | Empiler les fonctions dans des menus sans équivalent spatial ou dans un unique prop central. |

## Synthèse de direction artistique

Le Tantalus ne doit ressembler exactement à aucun vaisseau existant. Sa formule doit être :

- **structure militaire** lisible comme Sulaco/Sephora ;
- **matière industrielle vécue** comme la famille Nostromo/Sevastopol ;
- **laboratoire plus propre** limité à science/médical/quarantaine ;
- **hub de campagne qui change** comme l’Otago ;
- **équipage et préparation visibles** comme l’Endeavor ;
- **lecture latérale et revisitabilité** héritées d’Infestation ;
- **installations uniques** propres au projet.

---

# 9. Inventaire OpenAI Image

## Volume de production

- **45** fichiers globaux de calibration, sols, éclairages, sas, ascenseur et conduits.
- **128** fichiers/atlas pour les seize salles, soit huit par salle.
- **40** overlays d’amélioration, dix familles de modules × quatre niveaux.
- **90** fichiers pour dix annexes facultatives mais recommandées.
- **303** nouveaux fichiers ou remplacements.
- **64** plaques existantes à contrôler avant toute régénération.
- **367** fichiers dans le pire cas où les 64 plaques actuelles échoueraient toutes.
- Les atlas étant assemblés à partir de frames séparées, le manifeste représente **473 entrées source OpenAI Image** pour les 303 fichiers finaux.

Le manifeste JSON joint contient chaque chemin, priorité, couche, nombre de frames, hook Codex et brief d’image.

---

# 10. Changements Codex indispensables

## Métadonnée de prop

```js
const HUB_PROP_V67 = {
  asset: "...",
  sourceSize: { w: 1024, h: 512 },
  opaqueBounds: { x: 84, y: 142, w: 856, h: 248 },
  pivot: { x: 512, y: 390 },
  renderSize: { w: 500, h: 145 },
  contactLineY: 624,
  shadowAsset: "...",
  emissiveAsset: "...",
  lightGroup: "command",
  collisionBounds: { x: -212, y: -74, w: 424, h: 74 },
  interactionBounds: { x: -270, y: -130, w: 540, h: 160 }
};
```

## Pipeline

- créer `hub-camera-bible-v67.js`;
- créer `hub-prop-registry-v67.js`;
- calculer automatiquement les alpha bounds;
- refuser un asset avec plus de 12 % de marge alpha inutile sur chaque axe, sauf VFX;
- déplacer la passe d’éclairage après props/personnages;
- redessiner les émissifs après l’éclairage;
- supprimer le scale-up du prop actif;
- séparer les portes en back/front;
- utiliser un sol propre à chaque pont;
- lier les overlays à `hubState.crisis`, à l’intégrité et au niveau du module;
- assigner les PNJ à des postes/schedules plutôt qu’un PNJ arbitraire par salle;
- charger le pont courant et les voisins seulement;
- ajouter debug `F8`: pivots, opaqueBounds, colliders, interactionBounds, floor line et light groups.

---

# 11. Tests d’acceptation

## Image

- aucune vue 3/4 involontaire ;
- aucun objet flottant ;
- pas de double ligne de sol ;
- pas de personnage ou texte intégré dans un prop ;
- cohérence des matériaux et de la lumière ;
- silhouette lisible à 25 % ;
- alpha propre ;
- pas de crop en animation ;
- aucune frame dupliquée.

## Intégration

- le collider suit les parties solides ;
- le joueur passe correctement devant/derrière portes et foreground ;
- l’éclairage touche décor, props, PNJ et joueur ;
- l’émissif reste lumineux après la passe ambiante ;
- réduction de mouvement conserve les alertes ;
- état normal, panne, dégâts et niveau 1–4 changent visuellement ;
- aucun asset BIOFORGE d’ennemi n’est préchargé dans le hub normal ;
- sauvegarde v66 migrée sans perdre position, niveaux, crises ou équipage.

## Parcours QA

1. Passerelle → briefing → table d’opérations.
2. Briefing → CIC → capteurs → Durandal.
3. Cryo → quartiers → mess → médical.
4. Laboratoire → quarantaine → accès BIOFORGE sans spawn.
5. Armurerie → atelier → baie véhicules → hangar.
6. Réacteur → support-vie → blackout → retour nominal.
7. Conduit normal → profondeur → sortie sur un autre pont.
8. Mobile, mouvement réduit et reprise de sauvegarde.

---

# 12. Ordre de production recommandé

## Vague 0 — verrouillage de la caméra

Créer les six guides QA, un sol commandement, un sas back/front, la table et le comptoir. Ne rien produire en masse avant validation en 1280×720.

## Vague 1 — correction P0

Table d’opérations, armurerie, quatre sols, douze masques lumineux, sas et ascenseur. Corriger le pipeline Codex en même temps.

## Vague 2 — quatre salles étalons

Briefing, armurerie, hangar et médical. Elles couvrent meuble horizontal, racks, véhicule massif, verre, lumière propre et états de crise.

## Vague 3 — douze autres salles

Produire les huit fichiers/atlas de chacune après validation des étalons.

## Vague 4 — progression et crises

Ajouter les quarante overlays de niveaux et brancher intégrité/blackout/contamination.

## Vague 5 — annexes

Archives Palimpsest, sécurité, synth bay, Durandal et BIOFORGE en premier; puis logistique, stand, morgue, évacuation et sas d’arrivée.

---

# 13. Références documentaires utilisées

- Nintendo France — *Aliens: Infestation*: 2D latérale, Sulaco, 20 marines, exploration, furtivité et sauvetage.
- Focus Entertainment — *Aliens: Dark Descent Gameplay Overview*: retour à l’Otago pour soigner, recruter, rechercher et développer.
- Aliens: Fireteam Elite — site officiel et profils d’équipage de l’UAS Endeavor.
- PlayStation Blog / Creative Assembly — recherche et références de production pour *Alien: Isolation*.
- Domus — analyse de Sevastopol comme architecture conçue pour le gameplay.
- Documents de production du projet: système du vaisseau-hub, hub v25, contrat BIOFORGE v67.

