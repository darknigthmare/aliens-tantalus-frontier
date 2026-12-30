# V170 — Bible Audio 1:1, Gestion de l'information & lumière (Motion Tracker M314, Torches, Soudeuses, Munitions) et UI diégétique CRT — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Développe [V15](SPEE_USCM_V15_ART_AUDIO_UI.md), [V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md), [V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md), [V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md) et [V161](SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md) autour du pilier propriétaire **Information, Lumière & Rareté matérielle**, implémenté côté simulation dans [`src/spee/core/field-gear.mjs`](../../src/spee/core/field-gear.mjs).

Légende : `[ATTESTÉ]` (œuvre primaire) · `[UE/RPG]` (source étendue/RPG) · `[ORIGINAL/SPEE]` (raccord technique au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. Le Détecteur de mouvements *M314* — Outil principal de paranoïa `[ATTESTÉ]`
Dans *Aliens* (1986) et *Alien: Isolation* (2137), la peur naît de **ce que l'on ne voit pas** et de **ce que le détecteur refuse de confirmer**.
- **Règle d'or physique (`movingOnly: true`)** : le *M314* ne détecte **uniquement ce qui bouge** (`vitesse > 0.15 m/s`) dans un cône avant (`180°`, portée nominale `30 m` en extérieur, réduite à `18–22 m` par les cloisons métalliques épaisses **[UE/RPG]**). Un Xénomorphe immobile en embuscade ou un *Working Joe* figé reste **totalement invisible** à l'écran.
- **Cadence du ping acoustique** : la fréquence et la hauteur du bip s'accélèrent à mesure que le contact se rapproche (`>20 m` lent -> `<5 m` strident), **mais le ping lui-même est audible dans l'environnement** — l'utiliser en silence complet attire ou alerte un prédateur proche (`[ATTESTÉ]`).
- **Incompatibilité d'usage à deux mains** : sortir le *M314* empêche le tir précis d'un fusil à deux mains (*M41A*, *M56*) ; seul un pistolet léger ou une lampe frontale reste utilisable simultanément (**[ORIGINAL/SPEE]** fidèle à *Aliens* / *Isolation*).
- **Faux positifs physiques (anti-certitude)** : fuites de vapeur sous pression, gouttes d'eau lourdes, pales de ventilateurs, débris flottants en `0-G`, portes automatiques ou faune fouisseuse génèrent de vrais échos mobiles. Le joueur doit croiser le bip, le son et la lumière.
- **Perturbation électromagnétique (EMP)** : sous tempête EMP ([V175](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md)), l'écran du *M314* neige, perd sa lecture de distance précise et déclenche des interférences intermittentes.

---

## 2. Gestion stricte de la lumière, des torches et de la visibilité `[ATTESTÉ]` / `[ORIGINAL/SPEE]`
- **Lampe torche / lampe d'épaule M3** :
  - **Batterie finie (`0–100 %`)** : consommation continue quand allumée ; recharge uniquement aux bornes alimentées (`circuit ON`), piles de rechange limitées ou retour *UD-4L* / Hub `VESTA-6`.
  - **Compromis visibilité / furtivité** : la torche perce les secteurs en panne (`dark`) et révèle les conduits ou flaques d'acide, **mais augmente le rayon de détection visuelle** des Xénomorphes, synthétiques et mercenaires.
  - **Flicker & usure** : sous `15 %` de batterie ou pendant une **tempête EMP**, le faisceau vacille brièvement avant de faiblir.
- **Fusées éclairantes (*Flares*) & bâtons lumineux** : éclairage fixe temporaire au sol (utile pour sécuriser un carrefour sombre ou distraire brièvement un prédateur — sujet à l'adaptation IA en [V175](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md)).
- **Couplage aux circuits de compartiments (`compartments.mjs`)** : chaque secteur bascule entre `normal` (néons/halogènes), `emergency` (gyrophares/rouge secours) et `dark` (noir complet où seule la torche ou le tir éclaire la pièce).

---

## 3. Soudeuses / Découpeurs (*Welder / Cutting Torch*) & Contrôle des portes `[ATTESTÉ]`
Directement hérité d'*Aliens* (scellement des cloisons d'Opérations) et d'*Alien: Isolation* :
- **Scellement de portes (`weldDoor`)** : permet de souder une porte coulissante fermée pour couper l'avance d'un poursuivant ou protéger un flanc.
  - **Coût et vulnérabilité** : consomme une **réserve limitée de gaz/charge (`welderFuel`)**, produit une **gerbe lumineuse + bruit fort** détectables par l'IA pendant l'opération, et impose une durée physique (jamais instantanée).
  - **Résistance finie (`sealIntegrity: 0..100`)** : bloque totalement les mercenaires sans découpeur et retarde fortement un *Working Joe* ou un Xénomorphe classique ; un **Traqueur spécial** s'adapte en contournant par un **conduit d'aération** ou en forçant la soudure si aucune autre voie n'existe.
- **Découpage (`cutWeld`)** : ouvre une porte soudée ou un panneau de maintenance verrouillé, au prix du même bruit et de la même consommation.

---

## 4. Gestion stricte des munitions & discipline de feu `[ATTESTÉ]`
- **Comptage réaliste** : chaque cartouche compte (compteur LED *M41A* `99 -> 00`, chargeurs limités, carburant *M240* précieux face aux Traqueurs). Recharger un chargeur partiel conserve les balles restantes ou les place en réserve — zéro « munition magique infinie ».
- **Dilemme d'environnement** : tirer au fusil à impulsion près d'un échangeur thermique de réacteur ou dans une coursive en `0-G` expose au risque d'explosion ou de **sang acide flottant** ([V153](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md), [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md)).

---

## 5. Signatures audio 1:1 & UI diégétique *Cassette Futurism* `[ATTESTÉ]`
| Famille | Signature 1:1 à reproduire (zéro rip) | Fonction gameplay |
|---|---|---|
| **Motion Tracker *M314*** | Ping électronique sec + tonalité croissante + bruit blanc sous EMP | Signal principal de menace mobile et de paranoïa |
| **Arsenal USCM** | Salve sèche staccato *M41A*, rugissement grave *M56*, souffle pressurisé *M240* | Lisibilité de l'arme et alerte sonore des ennemis |
| **Architecture & sas** | Relais électromécaniques, vérins hydrauliques, klaxon de dépressurisation, cliquetis clavier CRT | Ancrage matériel *Cassette Futurism* |
| **Silence EVA / 0-G** | Atténuation quasi totale hors vibrations de coque et respiration dans le casque | Contraste sensoriel extrême en sortie spatiale |
| **Interface CRT *VESTA-6* / *MU/TH/UR*** | Monospace vert/ambre, lignes de balayage subtiles, pas de HUD fluo moderne | Cohérence visuelle 100 % diégétique + mode accessibilité |

---

## 6. Contrats techniques (`src/spee/core/field-gear.mjs`)
```text
MotionTrackerScan {rangeM, contacts:[{id, distanceM, bearingRad, kind(hostile|friendly|false_positive)}],
                   empInterference:0..1, pingIntervalMs|null, silent:boolean}
FieldGearState    {ammoLoaded, ammoReserve, flamethrowerFuel, torchOn:boolean, torchBattery:0..100,
                   welderFuel:0..100, flaresCount, doorSeals:{[portalId]:0..100}}
```

## 7. Prompts addenda (`AUD170-01` à `AUD170-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `UI123`, `VFX124`, `HOR157` et `PRP161`.

| ID | Objet | Preuve attendue |
|---|---|---|
| AUD170-01 | Algorithme *Motion Tracker M314* strictement basé sur le mouvement (`speed > 0.15`) | Tests immobilité invisible + cadence ping |
| AUD170-02 | Générateur de faux positifs physiques (vapeur, gouttes, ventilateurs, 0-G) | Tests échos crédibles sans spam |
| AUD170-03 | Interférence EMP sur *M314*, torches, circuits et communications | Tests dégradation progressive sous tempête |
| AUD170-04 | Gestion stricte batterie torche + impact furtivité / détection ennemie | Tests décharge, flicker <15 % et visibilité |
| AUD170-05 | Soudeuse physique (`weldDoor`/`cutWeld`) : gaz, bruit, durée, résistance de sceau | Tests blocage portail et contournement IA |
| AUD170-06 | Compteur de munitions strict (`M41A`, `M240`, `M56`) + rechargement sans perte magique | Tests zéro munition négative / infinie |
| AUD170-07 | Contrainte d'usage à 2 mains (*M314* vs fusil lourd) | Tests bascule propre clavier/manette/tactile |
| AUD170-08 | Banque SFX synthétisée originale *Cassette Futurism* (relais, sas, *M314*, salves) | Zéro rip audio + budgets mémoire |
| AUD170-09 | Mixage spatial 3D + silence EVA / filtre casque pressurisé | Tests bascule atmosphère/vide |
| AUD170-10 | UI diégétique CRT *VESTA-6*/*MU/TH/UR* (vert/ambre) et HUD minimal FPS/TPS | Contraste lisible sans surcharge écran |
| AUD170-11 | Sous-titres directionnels & indicateurs visuels d'accessibilité du *M314* | Jouabilité complète sans son |
| AUD170-12 | QA croisée *Silent Colony* 6 secteurs (torche + soudeuse + *M314* + sauvegarde) | Reprise intacte de tous compteurs |

## 8. Limites
- Les niveaux exacts de décibels et courbes de fréquence du *M314* et du *M41A* restent des spécifications de mixage originales inspirées des films (**[ORIGINAL/SPEE]**), sans aucun échantillon protégé extrait des œuvres.
- La portée murale exacte du *M314* selon les sources UE/RPG reste **[À VÉRIFIER]** lors d'H01.
