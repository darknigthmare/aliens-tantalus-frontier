# V157 — Horreur de survie, furtivité, paysage sonore, IA prédatrice et directeur de tension — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Développe la boucle systémique d'horreur de survie et d'audio-sensorialité au-delà des résumés [V12](SPEE_USCM_V12_COMBAT.md), [V15](SPEE_USCM_V15_ART_AUDIO_UI.md), [V39](SPEE_USCM_V39_XENO_AI.md), [V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md) et [V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md).

Légende : **[ATTESTÉ]** · **[UE/RPG]** · **[ORIGINAL/SPEE]** · **[À VÉRIFIER]**.

## 1. Architecture à deux couches : Directeur de tension + IA prédatrice locale
Inspirée par le principe reconnu de la conception d'*Alien: Isolation* et reliée aux modules déjà prototypés [xeno-ai.mjs](../../src/spee/core/xeno-ai.mjs) (`createCreature`, `stepCreature`, `surfaceRoute`, `tensionStep`) et [compartments.mjs](../../src/spee/core/compartments.mjs) :

1. **Couche Macro — Directeur de tension (`TensionDirector`)** :
   - Mesure en continu une jauge normalisée `tension ∈ [0, 1]` (`tensionStep` dans `xeno-ai.mjs`), modulée par la proximité de menace, les combats récents, la visibilité, le stress d'escouade et le temps passé en zone calme.
   - Alterne délibérément **montée -> pic -> répit précaire** : une horreur permanente sans pause anesthésie la peur. En phase de répit, la créature peut regagner les conduits pour laisser le joueur fouiller un terminal, soigner un blessé ou souder une porte.
   - **Règle d'honnêteté** : le Directeur oriente la *zone générale* de patrouille, **jamais** les coordonnées exactes du joueur caché.
2. **Couche Micro — IA prédatrice non omnisciente (`PredatorBrain`)** :
   - Ne lit **jamais** directement la position du joueur hors capteurs autorisés : fonctionne uniquement sur `visibleTarget`, `audibleTarget`, traces/odeurs abstraites (ex. porte fraîchement ouverte, fusée éclairante, sang/fluide), et une mémoire sensorielle bornée (`memory`, `age` dans `xeno-ai.mjs`).
   - Exploite les graphes multi-surfaces (`floor`, `wall`, `ceiling`, `vent` via `surfaceRoute`).
   - Adapte son profil selon le **registre de mission** ([V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md) §5) : traqueur solitaire quasi indifférent aux armes légères (*Isolation*), embuscades de nid coordonnées (*Aliens*/*Dark Descent*) ou vagues bornées en défense (*Fireteam Elite*).

## 2. Modèle sensoriel, postures et furtivité physique
En raccord direct avec les postures déjà introduites sur cette branche (`standing` / `crouched` / `prone` dans les commits `fab3e497`..`6f04142b`) :
- **Signature sonore par action** :
  - `prone` (ramper dans un conduit de maintenance) : signature quasi nulle, vitesse lente, accès aux passages bas.
  - `crouched` (accroupi) : pas étouffés, silhouette réduite derrière consoles/caisses.
  - `standing` marche / course : bruit croissant propagé à travers les cloisons ouvertes et conduits.
  - Interactions bruyantes : ouverture/fermeture de sas hydraulique, soudure/découpe de porte, recharge bruyante, rafale de *M41A*, **bip du Motion Tracker** (audible à courte distance !).
- **Signature visuelle et lumineuse** : lampe frontale, fusée éclairante, écran de terminal allumé, éclairage de compartiment (`normal` / `emergency` / `dark` dans `roomLighting()` de `compartments.mjs`).
- **Cachettes non magiques** : se dissimuler dans un casier ou sous un bureau brise la ligne de vue **uniquement** si la créature n'a pas vu le joueur y entrer et si aucun bruit (respiration en panique, tracker actif) ne le trahit.

## 3. Les quatre outils tactiques emblématiques de la survie *Alien*
1. **Le Détecteur de mouvement (`M314` / modèle *Sevastopol*)** :
   - Affiche uniquement les **corps en mouvement** dans un cône frontal borné (distance, arc, cadence de bip accélérant à l'approche — **[ATTESTÉ]**).
   - **Angle mort psychologique** : un Xénomorphe immobile en embuscade au plafond est invisible ; des conduites de vapeur, pales de ventilateur ou civils en fuite produisent des échos ambigus.
   - **Compromis tactile** : tenir le détecteur monopolise le regard (profondeur de champ courte) et émet un son détectable si le joueur ne baisse pas l'appareil.
2. **Soudure et découpe de portes / sas** (*Aliens*, *Dark Descent* **[ATTESTÉ]** / **[UE/RPG]**) :
   - Fermer et souder une cloison crée un répit temporaire ou canalise une menace hors d'un couloir, mais consomme du temps et de l'énergie/charge de torche, fait du bruit et **peut piéger l'escouade** si aucune sortie secondaire n'existe.
   - Un Xénomorphe peut contourner par les conduits si ceux-ci restent ouverts, ou forcer une porte légère après un délai audible.
3. **Gestion énergétique des compartiments (type *Rewire* / circuits `compartments.mjs`)** :
   - Sur la branche actuelle, `createColonyPortalNetwork()` modélise déjà des circuits indépendants (`a`, `b`, `c`), des verrous de sas (`airlock-1`) et des terminaux alimentés par proximité.
   - Extension cible **[ORIGINAL/SPEE]** : réallouer une puissance limitée entre **éclairage**, **portes/sas**, **ventilation/purification d'air**, **caméras** et **alarmes** — éteindre un secteur favorise la discrétion mais plonge l'escouade dans le noir ou coupe les portes motorisées.
4. **Conduits de ventilation et signes avant-coureurs** :
   - Avant chaque attaque depuis un conduit : bruits métalliques au-dessus de la tête, tremblement léger de grille, gouttes de bave/condensation sous la trappe (**[ATTESTÉ]** *Isolation*/*Aliens*). Jamais d'élimination instantanée sans indice sensoriel lisible (visuel + sonore pour l'accessibilité).

## 4. Paysage sonore d'*Alien* et audio diégétique
Dans la franchise, le son crée plus de la moitié de l'horreur (**[ATTESTÉ]**) :
- **Loi du silence** : dans le vide spatial ou lors d'une sortie EVA, les sons extérieurs disparaissent au profit de la respiration dans le casque, des battements radio et des vibrations transmises par contact physique (coque/bottes magnétiques).
- **Couches d'ambiance industrielle** : bourdonnement basse fréquence des réacteurs, cliquetis de relais électriques, sifflement des sas, grincement de coque sous contrainte thermique, pluie/vent martelant les modules coloniaux.
- **Signatures iconiques (créations originales ou licenciées, zéro rip)** : bip montant du détecteur de mouvement, rafale sèche du *M41A*, clavier mécanique et imprimante de *MU/TH/UR*, klaxon d'évacuation lent, chuintement d'acide et vocalisations xénomorphes distinctes par caste.
- **Occlusion par compartiment** : une porte étanche fermée ou une dépressurisation filtre et étouffe immédiatement le spectre sonore des pièces adjacentes ([V15](SPEE_USCM_V15_ART_AUDIO_UI.md) `AUD-03`).

## 5. Accessibilité de l'horreur sans dénaturer la tension
Conformément à [V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md) et [V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md) :
- **Indications visuelles directionnelles optionnelles** : radar de bruit subtil, sous-titres descriptifs (`[bruit métallique au plafond]`, `[bip détecteur rapide]`, `[sas dépressurisé]`) pour jouer sans perte d'information sans audio.
- **Contrôles de confort indépendants** : réduction des flashs/stroboscopes d'alarme, réduction des secousses caméra, filtre de gore configurable, contraste CRT renforcé et taille de police réglable.

## 6. Contrats proposés
```text
TensionState     {siteId, level, phase(calm|buildup|peak|respite), lastEncounterTick, respiteBudgetSec}
SensoryEmission  {id, sourceActorId, kind(footstep|door|weld|tracker|gunfire|voice|light), position, radiusM, loudness, tick}
PredatorMemory   {creatureId, caste, lastSeenPos|null, lastHeardPos|null, ventNodeId|null, alertAgeSec, suspicion}
PortalWeldState  {portalId, weldedPct, integrity, bypassVentIds[], breakerProgress}
PowerAllocation  {compartmentId, budgetKw, lightingOn, doorsOn, ventsOn, camerasOn, alarmOn}
```

## 7. Prompts addenda (`HOR157-01` à `HOR157-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `V12`, `V39`, `AV77`, `UI123`, `AV124` et `AI` (V61 Pack 14).

| ID | Objet | Preuve attendue |
|---|---|---|
| HOR157-01 | Extension de `xeno-ai.mjs` vers le cycle 4 phases du `TensionDirector` | Tests montée, pic, répit et bornage `[0, 1]` |
| HOR157-02 | Bus d'émissions sensorielles (`SensoryEmission`) couplé aux postures | Tests `prone`/`crouched`/`standing`/course sans lecture directe position |
| HOR157-03 | Modèle de détection du *Motion Tracker* (mouvement seul, faux échos, bruit) | Tests cible immobile invisible + portée sonore du bip |
| HOR157-04 | Soudure et découpe de portes couplées à `compartments.mjs` | Tests blocage, contournement conduit, rupture temporisée |
| HOR157-05 | Réallocation énergétique par compartiment (éclairage, sas, air, caméras) | Tests cohérence avec `createColonyPortalNetwork()` |
| HOR157-06 | Navigation prédatrice en conduits et signes avant-coureurs obligatoires | Tests indice visuel+sonore avant toute embuscade |
| HOR157-07 | Cachettes physiques (casiers, sous-consoles) et règles de détection honnêtes | Tests vue d'entrée vs cachette silencieuse |
| HOR157-08 | Différenciation comportementale par caste (*Drone*, *Warrior*, *Runner*, *Queen*) | Profils séparés sur `surfaceRoute` et agressivité |
| HOR157-09 | Paysage sonore par compartiment, occlusion de sas et silence EVA | Tests filtres audio / transition vide spatial |
| HOR157-10 | Profils de menace par mission (*Isolation* / *Aliens* / *Fireteam*) | Fiches de réglage indépendantes sans mélange |
| HOR157-11 | Accessibilité horrifique (sous-titres descriptifs, anti-flash, filtre gore) | Tests visuels complets son coupé |
| HOR157-12 | QA croisée non-omniscience IA, persistance état portes/tension, non-régression 2D | Roundtrip complet + isolation Tantalus 2D |

## 8. Limites
- `src/spee/core/xeno-ai.mjs` implémente actuellement un automate minimal (`patrol`/`investigate`/`search`/`pursue`/`engage`, mémoire 12 s) sans capteurs géométriques ni bus d'émissions ; ce document fixe le contrat cible sans modifier le runtime.
- Aucun effet audio commercial issu des films ou jeux n'est réutilisé ; toute banque sonore devra être originale ou dûment licenciée.
