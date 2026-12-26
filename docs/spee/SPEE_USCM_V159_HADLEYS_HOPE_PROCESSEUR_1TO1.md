# V159 — Fiches architecturales 1:1 de Hadley's Hope (LV-426) et du Processeur atmosphérique — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Développe intégralement les `30` zones répertoriées en [V103](SPEE_USCM_V103_ARCHITECTURE_1TO1.md) (`HH103-01` à `HH103-30`) et le complexe du Processeur atmosphérique sur LV-426 (*Acheron*) en visant la fidélité **1:1** pour toute géométrie attestée dans *Aliens* (1986), la séparation stricte vis-à-vis du plan *Alien RPG* (grille 5 m), et le recours à des connecteurs **au plus proche du 1:1** (`ORIGINAL_CONNECTOR`) uniquement là où l'écran ou le plan ne documentent pas la liaison.

**Décision propriétaire (2026-12-25) — Lieu physique hommage dans son système solaire réel :** *LV-426 (Acheron) / Hadley's Hope* existe **physiquement comme lune réelle autour de la géante gazeuse *Calpamos* dans le système *Zeta² Reticuli*** (`role: 'physical_homage_site'`, `physicalLocation: true`, `mainCampaignAllowed: false`), visitable en voyage spatial libre ou rejouable en Archive d'époque, mais **jamais** utilisé comme planète principale de la campagne originale *USCM : The Perpetual Conquest* ([V168](SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md)). Son kit préfabriqué modulaire 5 m sert aussi de référence 1:1 au city builder ([V167](SPEE_USCM_V167_CITYBUILDER_65_BATIMENTS_1TO1.md)).

Légende d'attestation architecturale :
- `FILM_1TO1` (**[ATTESTÉ]**) : espace, cadrage ou repère vu dans *Aliens* (1986, version cinéma / *Special Edition* à distinguer en H01).
- `RPG_MAP` (**[UE/RPG]**) : pièce présente sur le plan officiel *Hadley's Hope* d'*Alien RPG* (grille 5 m) sans preuve filmique directe.
- `ESTIMATED` : volume, hauteur sous plafond ou raccord déduit proportionnellement à l'échelle humaine (~1,80 m) / *M577 APC* sans cote primaire certifiée.
- `ORIGINAL_CONNECTOR` (**[ORIGINAL/SPEE]**) : couloir, sas ou cage d'accès ajouté dans la grammaire visuelle 1:1 d'*Aliens* pour rendre la colonie parcourable en 3D sans téléportation.

## 1. Principes de fidélité 1:1 sur LV-426 / *Hadley's Hope*
1. **Trois couches non confondues** :
   - *Mode Archive historique « Hadley's Hope — 2179 »* ([V158](SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md)) : disposition verrouillée sur *Aliens* + *River of Pain* (selon scénario), dégâts post-siège (barricades soudées, trous d'acide dans le plancher du Medlab/couloirs, eau stagnante, éclairage de secours).
   - *Mode Colonie intacte (pré-incident)* : état fonctionnel destiné à la référence architecturale et aux visites d'archives pré-chute.
   - *Kit constructible city builder* ([V102](SPEE_USCM_V102_CITYBUILDER.md)) : modules dérivés de la grammaire préfabriquée Weyland-Yutani *Hadley's Hope* pour bâtir des colonies originales sur d'autres mondes, sans prétendre reproduire un bâtiment canon unique.
2. **Grammaire matérielle 1:1 (*Aliens*, 1986)** :
   - Extérieur : modules préfabriqués trapézoïdaux en composite/acier mat gris-bleu et sable poussiéreux, volets anti-tempête blindés, passerelles surélevées, câbles lourds, mâts de projecteurs dans la pluie et la cendre volcanique (**[ATTESTÉ]**).
   - Intérieur : cloisons nervurées modulaires, faux-plafonds à dalles amovibles (accès *Xénomorphe* crucial dans *Aliens* ! **[ATTESTÉ]**), sols en caillebotis métallique et linoléum usé, néons blancs froids / gyrophare ambre, portes coulissantes blindées avec verrous manuels et panneaux de commande muraux.
3. **Divergences connues à ne pas masquer** : les chiffres exacts de population (~158 habitants mentionnés dans *Aliens* — **[ATTESTÉ]**, variantes scripts/éditions **[À VÉRIFIER]**) et les distances entre la colonie, le *Processeur atmosphérique* et l'épave *Derelict* diffèrent selon les brouillons de script, le montage final et le plan *Alien RPG* (**[À VÉRIFIER]** lors d'H01).

## 2. Fiches détaillées des 30 zones `HH103-01` à `HH103-30`

### A. Noyau de commandement, opérations et sécurité (`HH103-01`, `09`, `10`, `23`, `25`, `26`, `28`, `29`)
| ID V103 | Zone | Preuve | Architecture, circulation & repères 1:1 / au plus proche | Gameplay, circuits & danger |
|---|---|---|---|---|
| `HH103-01` | **Control Block & Salle Opérations** | `FILM_1TO1` | Salle nerveuse centrale à consoles CRT multiples, grand plan rétro-éclairé de la colonie (secteurs/réseau), baies vitrées intérieures, faux-plafond technique traversable, double accès vers Medlab et couloirs principaux | QG de défense (scène du dernier carré d'*Aliens*) ; consoles d'état des tourelles/portes ; **risque plafond** si non surveillé |
| `HH103-09` | **Contrôle trafic aérien (ATC)** | `RPG_MAP` + `ESTIMATED` | Poste surélevé donnant sur la plateforme `HH103-21`, vitres blindées inclinées, écrans radar météo/approche, balises d'atterrissage | Guidage *UD-4L Cheyenne*, météo LV-426, coupure radio possible si antennes endommagées |
| `HH103-10` | **Bureaux administratifs** | `FILM_1TO1` (*Special Edition* — bureau Simpson/Lydecker **[À VÉRIFIER]**) + `RPG_MAP` | Bureaux exigus préfabriqués, terminaux WY, dossiers papier/microfiches, carte des concessions, archives de charte ECA | Journaux de correspondance WY (délai de 2 semaines vers la Terre **[ATTESTÉ]**), mandats civils |
| `HH103-23` | **Réseau communications** | `FILM_1TO1` (antenne/relais endommagé par le crash du dropship **[ATTESTÉ]**) + `RPG_MAP` | Baie d'émetteurs longue portée, parabole extérieure sur tour métallique, conduite de câbles blindés vers `HH103-01` | Point clé de la boucle d'isolement : pilotage à distance du 2e dropship (*Bishop* dans le conduit vers l'émetteur **[ATTESTÉ]**) |
| `HH103-25` | **Terminaux d'accès** | `FILM_1TO1` + `RPG_MAP` | Bornes murales monochromes réparties aux intersections (plan de zone, journal de portes, verrouillage local) | Interaction FPS/TPS diégétique ([V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md)), dépendantes du circuit électrique du secteur |
| `HH103-26` | **Mainframe** | `RPG_MAP` + `ORIGINAL_CONNECTOR` | Salle serveur ventilée à baies magnétiques et câbles de sol, accès restreint par carte | Permet réallocation globale d'énergie/portes ou diagnostic d'alimentation du processeur |
| `HH103-28` | **Armurerie coloniale** | `RPG_MAP` | Local sécurisé de la sécurité civile (matériel de sécurité coloniale modeste, **pas** d'arsenal lourd USCM) | Munitions légères, lampes, combinaisons de sécurité, serrures électroniques |
| `HH103-29` | **Interphones** | `FILM_1TO1` + `RPG_MAP` | Boîtiers muraux audio/visuels dans les couloirs et sas | Relais vocal local, signaux d'alerte accessibles, faux espoirs/grésillements d'horreur |

### B. Concourse, vie communautaire et quartiers civils (`HH103-02`, `11`, `12`, `14`, `15`, `16`)
| ID V103 | Zone | Preuve | Architecture, circulation & repères 1:1 / au plus proche | Gameplay, circuits & danger |
|---|---|---|---|---|
| `HH103-02` | **Concourse principal** | `FILM_1TO1` | Grande galerie couverte à double niveau/mezzanine : panneaux *Hadley's Hope — Pop. 158*, tricycles/effets personnels abandonnés, enseignes utilitaires, barricades improvisées des colons lors du siège (**[ATTESTÉ]**) | Axe majeur de narration environnementale ; traces de lutte, portes soudées, angles morts sur passerelles hautes |
| `HH103-11` | **Billy's Bar** | `RPG_MAP` + `ORIGINAL_CONNECTOR` | Bar ouvrier colonial, comptoir métal/stratifié, tabourets boulonnés, néons fatigués, verres et bouteilles abandonnés | Vie quotidienne ([V156](SPEE_USCM_V156_SOCIETE_COLONIALE_ECONOMIE_FRONTIERE.md)), journaux privés de colons, couverture basse |
| `HH103-12` | **Bureau postal** | `RPG_MAP` | Comptoir de tri et casiers de courrier/colis interstellaires | Lettres différées vers la Terre, indices narratifs humains sur la vie avant la chute |
| `HH103-14` | **Bureaux commerciaux** | `RPG_MAP` | Guichets de contrats, comptabilité de concessions et logistique locale | Archives des parts, factures de fret WY, terminal commercial |
| `HH103-15` | **Tannen's Casino** | `RPG_MAP` + `ORIGINAL_CONNECTOR` | Salle de détente/jeux ouvrière (tables simples, bornes rétro, éclairage tamisé) | Ambiance contrastée (silence post-évacuation sur musique/néon résiduel en panne) |
| `HH103-16` | **Zone loisirs & familles** | `FILM_1TO1` (école / dessins d'enfants / quartiers familiaux **[ATTESTÉ]**) + `RPG_MAP` | Modules d'habitation, salle de classe/jeux, dessins de Newt, couloirs étroits et trappes de ventilation basses | Zone de vulnérabilité émotionnelle ; **accès conduits étroits** (posture `prone` dans le moteur SPEE !), aucun combat contre enfants |

### C. Santé, recherche et quarantaine (`HH103-17`, `19`, `27`)
| ID V103 | Zone | Preuve | Architecture, circulation & repères 1:1 / au plus proche | Gameplay, circuits & danger |
|---|---|---|---|---|
| `HH103-17` | **Bureau médical (accueil)** | `RPG_MAP` + `ESTIMATED` | Accueil clinique, fiches patients, armoires de premiers secours, accès vers `HH103-27` | Dossiers de premiers cas cliniques (symptômes d'incubation enregistrés avant l'isolement) |
| `HH103-19` | **Laboratoires** | `FILM_1TO1` (cuves de spécimens *Facehugger* **[ATTESTÉ]**) + `RPG_MAP` | Paillasses inox, cylindres de stase vitrés, microscopes/scanners CRT, cloisons vitrées armées | Indices biologiques majeurs, bris de cuves, risque de confinement ([V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md)) |
| `HH103-27` | **Medlab** | `FILM_1TO1` | Salle d'examen et de repos adjacent à `HH103-01` (baie vitrée vers Operations, brancards/lits, armoires, gicleurs anti-incendie au plafond — scène d'enfermement de Ripley & Newt **[ATTESTÉ]**) | Scène clé d'enfermement/verrouillage de porte, déclenchement d'alarme incendie, brèche par fenêtre/conduit |

### D. Enveloppe extérieure, sas, véhicules et logistique (`HH103-03`, `05`–`08`, `13`, `18`, `21`, `22`)
| ID V103 | Zone | Preuve | Architecture, circulation & repères 1:1 / au plus proche | Gameplay, circuits & danger |
|---|---|---|---|---|
| `HH103-03` | **Mur anti-tempête** | `FILM_1TO1` | Rempart incliné en béton/acier protégeant l'enceinte contre les vents violents et projections de LV-426 | Couvert extérieur, limite d'enceinte, point d'observation vers le *Processeur atmosphérique* |
| `HH103-05` à `08` | **Sas Nord, Sud, Est, Ouest** | `RPG_MAP` + `FILM_1TO1` (sas d'entrée principale de l'escouade) | Sas étanches à double porte lourde, lampes rotatives ambre, décontamination/pressurisation, panneau d'interlock | Directement modélisable via `createColonyPortalNetwork()` ([compartments.mjs](../../src/spee/core/compartments.mjs)) : interlock + soudure de porte |
| `HH103-13` | **Stockage / Entrepôts** | `RPG_MAP` + `ESTIMATED` | Rayonnages métalliques, caisses WY standardisées, palettes, chariot élévateur / *P-5000* | Pièces détachées, consommables de chantier, labyrinthe de lignes de vue courtes |
| `HH103-18` | **Entrée véhicules / Garage** | `FILM_1TO1` (entrée du *M577 APC* et barrière/rampe **[ATTESTÉ]**) + `RPG_MAP` | Baie large à volet motorisé vertical, fosse de maintenance, rack d'outillage, accès direct vers le concourse | Stationnement *M577* / véhicules miniers, zone d'extraction d'urgence |
| `HH103-21` | **Plateforme d'atterrissage** | `FILM_1TO1` | Aire bétonnée balisée (feux de périmètre, marquage pochoir), exposée aux vents et à la pluie battante | Zone d'insertion/extraction *UD-4L Cheyenne* ; terrain dégagé à haut risque si alerte |
| `HH103-22` | **Chargement ressources & carburant** | `RPG_MAP` + `ESTIMATED` | Citernes, flexibles haute pression, pompes et quai de transbordement relié à `HH103-21` et `HH103-18` | Ravitaillement navette/APC, **risque d'explosion fictif** si tirs lourds ([V153](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md) §3) |

### E. Infrastructures techniques et réseaux verticaux (`HH103-20`, `24`, `30`)
| ID V103 | Zone | Preuve | Architecture, circulation & repères 1:1 / au plus proche | Gameplay, circuits & danger |
|---|---|---|---|---|
| `HH103-20` | **Chaufferie & générateurs locaux** | `RPG_MAP` + `ESTIMATED` | Conduits vapeur, échangeurs thermiques, disjoncteurs principaux des circuits de la colonie | Point de coupure/rétablissement électrique ; vapeur réduisant visibilité et créant faux échos sur *M314* |
| `HH103-24` | **Atelier ingénierie** | `RPG_MAP` + `ESTIMATED` | Établis, postes à souder, pièces de maintenance pour *P-5000*, véhicules et sas | Réparation d'équipement, fabrication abstraite de pièces de secours |
| `HH103-30` | **Accès échelles, conduits & tunnels de service** | `FILM_1TO1` (tunnels souterrains des tourelles *UA 571-C* + conduits de service de Newt & Bishop **[ATTESTÉ]**) + `RPG_MAP` | Puits verticaux à échelles cage, couloirs souterrains en béton brut (goulets de défense *UA 571-C* de la *Special Edition*), gaines d'air basses (`prone`) | **Colonne vertébrale tactique** : défense par tourelles, contournement furtif, chasse xénomorphe en conduits ([V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md)) |

## 3. Fiche 1:1 du Processeur atmosphérique (`HH103-04` — *Atmosphere Processing Plant*)
Structure emblématique dominant l'horizon de LV-426 (**[ATTESTÉ]** *Aliens*, 1986) :
- **Extérieur (`FILM_1TO1`)** : tour monolithique industrielle à cheminées d'émission de vapeur massive, passerelles extérieures, structures de refroidissement, échelle cyclopéenne (dimensions exactes en mètres/étages **[À VÉRIFIER]** sur *CMTM* / *Alien RPG*).
- **Niveaux intérieurs clés (`FILM_1TO1` + `ORIGINAL_CONNECTOR`)** :
  1. *Accès base / Tunnel d'entrée véhicule* : zone de stationnement du *M577 APC* à l'extérieur des portes massives, escalier métallique montant vers les coursives.
  2. *Coursives & échangeur thermique principal* : grillages suspendus, nuages de vapeur, tuyauteries géantes, **dilemme de tir restreint** ([V153](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md) §3 : risque de rupture du refroidissement du réacteur à fusion !).
  3. *Cœur du Nid (Sous-niveau 3 — `Sub-level 3` **[ATTESTÉ]**)* : architecture industrielle totalement envahie de résine noire brillante, cocons d'hôtes collés aux parois, chaleur humide, éclairage quasi nul hors lampes frontales et fusées éclairantes.
  4. *Chambre de la Reine & Pont d'ascenseur industriel* : vaste caverne industrielle envahie d'œufs, ovipositeur suspendu, ascenseur de service à double cage permettant l'évacuation verticale vers la plateforme supérieure (scène finale *Aliens* **[ATTESTÉ]**).
  5. *Séquence de surcharge critique* : alarmes vocales/visuelles progressives, effondrement thermique/vapeur et compte à rebours d'évacuation (mode Archive historique uniquement ; en city builder libre, la surcharge est un incident récupérable par intervention technique [V106](SPEE_USCM_V106_TERRAFORMAGE.md)).

## 4. Connexion au City Builder incarné (au plus proche du 1:1)
- Chaque bâtiment modulaire de [V102](SPEE_USCM_V102_CITYBUILDER.md) reprend la trame préfabriquée de *Hadley's Hope* (trame au sol multiple de `5 m` compatible avec le plan RPG et avec les cellules de collision SPEE).
- Les variantes d'environnement (poussière volcanique, givre, pluie acide, désert) ajustent les volets anti-tempête, les sas et les matériaux PBR sans inventer d'architecture fantastique étrangère au lore.

## 5. Prompts addenda (`HAD159-01` à `HAD159-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `ARCH103-01..12`, `LOC74-01`, `TER106-02` et `HIS-05`.

| ID | Objet | Preuve attendue |
|---|---|---|
| HAD159-01 | Réconciliation primaire film (*Theatrical* + *Special Edition*) vs plan *Alien RPG* (grille 5 m) | Table de concordance et écarts consignés |
| HAD159-02 | Bloc `HH103-01/17/19/27` (*Operations*, *Medlab*, *Labs*) + faux-plafond navigable | Plan métrique + test trajet plafond xéno |
| HAD159-03 | Bloc `HH103-02/11/12/14/15/16` (*Concourse*, *Bar*, *Familles*) + narration environnementale | Plan + props abandonnés + conduits bas |
| HAD159-04 | Bloc `HH103-03/05–08/18/21/22` (*Mur*, *4 Sas*, *Garage M577*, *Pad*) | Tests interlock sas + gabarit entrée *M577* |
| HAD159-05 | Bloc `HH103-20/23/24/25/26/28/29` (*Chaufferie*, *Comms*, *Mainframe*, *Interphones*) | Graphe électrique et dépendance relais |
| HAD159-06 | Réseau `HH103-30` (tunnels souterrains *UA 571-C* + conduits *prone*) | Tests postures + placement tourelles sentinelles |
| HAD159-07 | Extérieur & structure verticale 1:1 du *Processeur atmosphérique* (`HH103-04`) | Multi-vues, échelle relative vs *UD-4L*/*M577* |
| HAD159-08 | Intérieur *Processeur* (échangeur, *Sub-level 3*, chambre Reine, ascenseur) | Tests zone tir restreint + propagation résine |
| HAD159-09 | États visuels doubles : colonie intacte vs colonie assiégée/dévastée | Bascule d'état sans duplication de géométrie |
| HAD159-10 | Dérivation du kit city builder constructible (trame 5 m, `ORIGINAL_CONNECTOR` marqués) | Placement libre + visite FPS sans coupure |
| HAD159-11 | Paysage sonore LV-426 (tempête, néons, alarmes, vapeur, échos métalliques) | Mixage par compartiment + occlusion sas |
| HAD159-12 | QA croisée parcours complet *Pad -> Concourse -> Operations -> Processeur -> Extraction* | Captures, collisions, non-régression 2D |

## 6. Limites
- Les plans haute résolution du PDF Free League (`AL_HADLEYS_HOPE_map_PRINT.pdf`) et des scripts complets de 1985 n'ont pas été inspectés pixel par pixel dans cette session : les coordonnées exactes de chaque porte restent **[À VÉRIFIER]** lors d'H01.
- Aucun label `VERIFIED_1TO1` n'est délivré par cette fiche avant modélisation, comparaison multi-angle et revue humaine.
