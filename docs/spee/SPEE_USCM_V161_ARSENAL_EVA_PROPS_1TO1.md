# V161 — Fiches 1:1 d'arsenal, combinaisons EVA, détecteurs et props iconiques — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Développe au niveau fiche produit **1:1** (existant franchise) et **au plus proche du 1:1** (`[ORIGINAL/SPEE]` si inexistant) les familles [V71](SPEE_USCM_V71_EQUIPEMENTS_1TO1.md), [V73](SPEE_USCM_V73_PROPS_1TO1.md), [V117](SPEE_USCM_V117_ARMES_EQUIPEMENTS.md) et [V153](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md).

Sécurité et provenance : aucune recette de fabrication, balistique réelle ou mécanique interne d'arme réelle ; toutes les statistiques de jeu sont locales et jamais déclarées canon. Les références d'identité présentes dans le dépôt 2D (`docs/arsenal/data/tantalus_arsenal_master_v1.csv`, `weapon-001` à `weapon-039`) sont signalées comme **pont d'identité documentaire**, pas comme modèle 3D prêt ni certification 1:1.

Légende : `1TO1_REF` (**[ATTESTÉ]**) · `UE_REF` (**[UE/RPG]**) · `NEAR_1TO1` (**[ORIGINAL/SPEE]**) · **[À VÉRIFIER]**.

## 1. Fiches visuelles & sensorielles 1:1 de l'arsenal fictif

| Équipement | Preuve & époque | Silhouette, matériaux & marquages 1:1 | Sockets, animations & audio/VFX distinctifs |
|---|---|---|---|
| **M41A Pulse Rifle** *(ref 2D: `weapon-001`)* | `1TO1_REF` (*Aliens* 2179+) | Carénage composite vert-olive (`Brown Bess` / olive USCM usé), fût inférieur strié, poignée de transport basse, crosse télescopique métal, **compteur LED rouge 2 chiffres** sur flanc gauche, bouche lance-grenades sous canon | Deux mains + sangle ; inspection du compteur, bascule tir/grenade fictive, éjection chargeur vertical ; sonorité sèche haute cadence emblématique ; flash sec, fumée froide |
| **M56 Smartgun** *(ref 2D: `weapon-005`)* | `1TO1_REF` (*Aliens* 2179+) | Corps lourd noir/acier mat monté sur **bras articulé gyrostabilisé** fixé au harnais de taille M3, poignée avant de guidage, tambour d'alimentation latéral, viseur monoculaire tête relié par câble | Harnais obligatoire (empêche port simultané sac lourd), mouvement de suivi inertiel, encombrement dans conduits étroits ; sonorité lourde profonde + bourdonnement servo discret |
| **M240 Incinerator Unit** *(ref 2D: `weapon-006`)* | `1TO1_REF` (*Aliens* 2179+) | Tube métallique thermique court à buse perforée, réservoir inférieur cylindrique sous pression (marquages sécurité jaune/noir), veilleuse bleutée au bout du canon | Éclairage dynamique chaud qui illumine les couloirs sombres, fumée/chaleur résiduelle, **consommation d'O₂ locale** en pièce fermée |
| **UA 571-C Sentry Gun** *(ref 2D: `weapon-015`)* | `1TO1_REF` (*Aliens SE* 2179+) | Trépied métallique pliable lourd, tête rotative à capteur optique frontal et canon refroidi, valise de transport + **console déportée CRT monochrome** affichant munitions et cône de tir | Déploiement physique au sol (temps d'installation), verrouillage IFF amis/ennemis, décompte sonore/visuel des munitions à distance |
| **M37A2 Shotgun** & **VP70 / M4A3** *(refs 2D: `007`/`004`/`003`)* | `1TO1_REF` / `UE_REF` (2179+) | Fusil à pompe compact métal brossé/bois ou composite sombre (porté en bandoulière dos par Hicks) ; pistolet angulaire polymère/acier mat en étui de cuisse | Dégainé rapide en espace confiné et zones à tir restreint (réacteur) ; claquement sec distinct du *M41A* |
| **F44AA Pulse Rifle** *(ref 2D: `weapon-017`)* | `1TO1_REF` (*Romulus* ~2142) | Carénage blanc/gris industriel usé, compteur numérique, module d'assistance de visée optique intégré | Verrouillé continuité *Renaissance* (~2142) ; retour audio/visuel d'accrochage de visée fictif |
| **Arsenal UPP (*Type 88*, *AK-4047*)** *(refs 2D: `018`/`019`)* | `UE_REF` (*Fireteam* / *RPG*) | Esthétique industrielle angulaire bloc de l'Est (acier phosphaté, marquages cyrilliques/pochoirs techniques **[À VÉRIFIER]**) | Réservé aux unités UPP et récupérations sur théâtres frontaliers ([V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md)) |
| **Outils civils *Sevastopol*** *(refs 2D: `029`/`030`/`033`, `021`/`022`)* | `1TO1_REF` (*Isolation* ~2137) | *Maintenance Jack* (clé à cliquet lourde métal/caoutchouc), *Cutting/Ion Torch* (chalumeau industriel à bonbonne), *Bolt Gun* (pistolet industriel à chargement bruyant), *Revolver .357*, *Stun Baton* | Interactions physiques : forcer un verrou mécanique, découper une plaque soudée, court-circuiter un *Working Joe* |
| **Harpoon Gun / Grappling** *(ref 2D: `weapon-024`)* | `1TO1_REF` (*Alien* 1979) | Lance-grappin utilitaire de sauvetage/EVA compact, câble acier | Outil de secours en gravité zéro / archive *Nostromo* |

## 2. Détecteurs, capteurs et outils tactiques 1:1
| Appareil | Preuve & époque | Apparence & affichage 1:1 | Comportement gameplay SPEE |
|---|---|---|---|
| **M314 Motion Tracker** | `1TO1_REF` (*Aliens* 2179+) | Boîtier trapézoïdal olive/gris poigné à une main, écran CRT monochrome vert/cyan gradué en arcs de distance, diodes latérales | Détecte uniquement le mouvement ; angle mort en embuscade immobile ; **son du bip audible par l'IA prédatrice** ([V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md)) |
| **Motion Tracker *Sevastopol*** | `1TO1_REF` (*Isolation* ~2137) | Boîtier plastique gris-beige rétro plus volumineux, écran vert bombé, curseur périphérique d'objectif | Effet de mise au point (profondeur de champ : écran net / fond flouté ou inversement) |
| **Security Access Tuner** | `1TO1_REF` (*Isolation* ~2137) | Boîtier de diagnostic Seegson à petit écran monochrome et sélecteurs de fréquence | Ouverture de portes verrouillées sous pression temporelle (jamais de pause magique par défaut) |
| **PUPS (*Mapping Drones*)** | `1TO1_REF` (*Prometheus* ~2093) | Sphères rouges lumineuses autonomes à scan laser volumétrique projeté vers la passerelle | Cartographie 3D progressive de ruines/grottes inconnues ; perte de signal en tempête de silice |
| **Torche à souder / découper USCM** | `1TO1_REF` (*Aliens* / *Dark Descent*) | Chalumeau compact à bonbonne amovible, étincelles chaudes intenses, jauge de charge | Soude ou découpe les cloisons ; forte signature visuelle et sonore |

## 3. Armures personnelles et combinaisons EVA 1:1
| Tenue / Combinaison | Preuve & époque | Détails 1:1 matériaux & visibilité | Fonction gameplay |
|---|---|---|---|
| **Armure M3 + Casque M10 USCM** | `1TO1_REF` (*Aliens* 2179+) | Plaques composites vert-olive mat (plastron, épaulières, dorsale, grèves), sous-treillis camouflage USCM, casque profilé à **micro-perche, caméra latérale, viseur rabattable, lampe** et marquages personnels au pochoir | Protection balistique/griffure modérée, liaison vidéo/biométrique vers le *M577* ; **non pressurisée** contre le vide |
| **Combinaison EVA *Nostromo*** | `1TO1_REF` (*Alien* 1979) | Scaphandre lourd matelassé blanc/crème/gris (ou orange/gris selon membre d'équipage **[À VÉRIFIER]**), plastron de contrôle rigide, pack dorsal massif, grand casque vitré éclairé de l'intérieur (visage lisible) | Pression totale, protection tempête/vide, mobilité réduite, buée/respiration en casque |
| **Combinaison EVA *Prometheus* / *Covenant*** | `1TO1_REF` (~2093 / ~2104) | Tenue ajustée bleu/gris ou beige technique, casque bulle panoramique transparent avec affichage tête haute discret et lampes d'épaule | Visibilité périphérique élevée, vulnérable aux bris de visière et spores si filtre percé |
| **Scaphandre industriel *Sevastopol* / *Romulus*** | `1TO1_REF` (~2137 / ~2142) | Scaphandre épais jaune/orange/blanc vieilli, joints métalliques apparents, câbles externes, phare d'épaule lourd | Travaux extérieurs en vide spatial, amarrage magnétique, autonomie d'air limitée |
| **Combinaison abyssale / haute pression** | `NEAR_1TO1` (`[ORIGINAL/SPEE]`) | Dérivée de la grammaire EVA *Nostromo*/*Sevastopol* : caisson renforcé jaune sécurité, propulseurs hydro-directionnels, projecteurs coniques doubles | Exploration des mondes océaniques ([V59 Pack 07](SPEE_USCM_V59_PACK_07_OCEANS.md)) sans esthétique fantastique |

## 4. Props iconiques 1:1 & outils industriels au plus proche du 1:1
| Famille de props | Preuve | Détails 1:1 / au plus proche du 1:1 | Interaction physique |
|---|---|---|---|
| **Terminaux CRT (*MU/TH/UR*, *Sevastopol*, *Hadley*)** | `1TO1_REF` | Boîtiers beige/gris épais, écrans bombés verts ou ambrés, claviers mécaniques bruyants, lecteurs de cassettes/disquettes optiques, autocollants de maintenance | Lecture journaux, contrôle sas/circuits, diagnostic réseau ([V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md)) |
| **Caissons d'hypersommeil** | `1TO1_REF` | Modèles distincts : *Nostromo* (blanc octogonal), *Sulaco* (gris métallique rangé), *Prometheus* (verre courbé), *Corbelan* (compact utilitaire) | Occupation unique `CryoPodState` ([V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md)), coupure d'alimentation visible |
| **Boîtiers *Rewire* & tableaux de circuits** | `1TO1_REF` (*Isolation*) + `NEAR_1TO1` | Armoires murales à disjoncteurs physiques, voyants LED vert/ambre/rouge, schémas électriques collés à l'intérieur du capot | Raccord direct aux circuits `compartments.mjs` (`normal` / `emergency` / `dark`) |
| **Caisses cargo, fûts & conteneurs WY / Seegson** | `1TO1_REF` | Conteneurs nervurés gris/jaune/orange, poignées encastrées, pochoirs de masse/lot, sangles d'arrimage | Manipulables par *P-5000*, couverture tactique, inventaire de lot physique |
| **Sondes, balises & foreuses city builder** | `NEAR_1TO1` (`[ORIGINAL/SPEE]`) | Trépieds météo, balises de quarantaine ambre, foreuses minières compactes, caisses de modules préfabriqués dans la palette *Cassette Futurism* | Outils séparés remplaçant tout « multi-tool laser magique » ([V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md) §3) |
| **Objets narratifs iconiques** | `1TO1_REF` | Oiseau buveur (*Drinking Bird* du mess), boîtes de rations, gobelets de café, badges d'employé, cassettes de journal, cuves de stase de laboratoire, fusées éclairantes rouges | Inspection manuelle, narration environnementale, aucune collecte arbitraire inutile |

## 5. États d'usure et de dommage unifiés
Chaque instance d'équipement (`EquipmentInstance`) partage 4 niveaux visuels et logiques :
`PRISTINE` (neuf d'armurerie) -> `FIELD_WORN` (éraflures, poussière/boue) -> `DAMAGED` (fissure visière, étincelles, portée/fiabilité réduite) -> `CORRODED_OR_BROKEN` (corrosion d'acide fictive, inutilisable avant réparation à l'atelier).

## 6. Prompts addenda (`PRP161-01` à `PRP161-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `EQ71`, `PRP73`, `EQ117`, `2D82` et `3D83`.

| ID | Objet | Preuve attendue |
|---|---|---|
| PRP161-01 | Alignement d'IDs documentaires avec `tantalus_arsenal_master_v1.csv` (sans copier stats 2D) | Table de correspondance sans doublon |
| PRP161-02 | Fiches multi-vues 1:1 *M41A*, *M56*, *M240*, *UA 571-C* (sockets, LED, audio) | Dossier visuel, revue droits |
| PRP161-03 | Fiches 1:1 *M37A2*, *VP70/M4A3*, *F44AA* et armement UPP (*Type 88*/*AK-4047*) | Verrous d'époque testés |
| PRP161-04 | Fiches 1:1 outils *Sevastopol* (*Maintenance Jack*, *Torch*, *Access Tuner*, *Bolt Gun*) | Interactions physiques vérifiées |
| PRP161-05 | Fiches 1:1 *M314 Motion Tracker*, *Tracker Sevastopol* et *PUPS* | Contrats capteurs et profondeur de champ |
| PRP161-06 | Fiches 1:1 armure *M3* / casque *M10* (caméra, biométrie, marquages) | Tests clipping sur rig Marine [V142](SPEE_USCM_V142_MARINE_MODULAIRE.md) |
| PRP161-07 | Fiches 1:1 combinaisons EVA (*Nostromo*, *Prometheus*, *Covenant*, *Sevastopol/Romulus*) | Tests pression, buée, bris visière |
| PRP161-08 | Conception `NEAR_1TO1` scaphandre abyssal et outils de chantier city builder | Cohérence *Cassette Futurism* validée |
| PRP161-09 | Fiches 1:1 terminaux CRT, boîtiers *Rewire* et caissons cryo par époque | Zéro mélange visuel *Prometheus*/*Nostromo* |
| PRP161-10 | Bibliothèque props logistiques (conteneurs WY/Seegson, sockets *P-5000*, objets narratifs) | Pivots, collisions et LOD |
| PRP161-11 | Pipeline d'usure 4 états (`PRISTINE` -> `CORRODED_OR_BROKEN`) et réparation atelier | Cohérence logique <-> matériaux PBR |
| PRP161-12 | QA croisée droits, accessibilité visuels/audio et non-régression 2D | Zéro régression sur catalogue 2D |

## 7. Limites
- Les côtes millimétriques, masses exactes et gravures de série des accessoires de tournage (*M41A* base Thompson/SPAS-12, *M56* base MG42) relèvent des sources primaires et des droits de design ; elles restent **[À VÉRIFIER]** lors d'H01.
- Aucun procédé réel d'armement ou de pyrotechnie n'est modélisé ni documenté.
