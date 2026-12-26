# V163 — Plan détaillé de Silent Colony (6 secteurs + 8 rôles originaux) & uniformes 1:1 — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Concilie [V143](SPEE_USCM_V143_VERTICAL_SLICE.md) (vertical slice *Silent Colony*), [V142](SPEE_USCM_V142_MARINE_MODULAIRE.md) (Marine modulaire), [V151](SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md) (casting original) et les costumes/uniformes **1:1** de la franchise ([V75](SPEE_USCM_V75_PERSONNAGES_1TO1.md), [V116](SPEE_USCM_V116_ORGANISATION_USCM.md)).

Légende : `1TO1_REF` (**[ATTESTÉ]**) · `UE_REF` (**[UE/RPG]**) · `NEAR_1TO1` (**[ORIGINAL/SPEE]** — conçu au plus proche du 1:1 *Cassette Futurism* WY/USCM sans usurper un lieu ou personnage canon) · **[À VÉRIFIER]**.

## 1. Architecture détaillée des 6 secteurs de *Silent Colony* (`NEAR_1TO1`)
*Silent Colony* est le site colonial original du chapitre 03 ([V113](SPEE_USCM_V113_CAMPAGNE_PROLOGUE.md) / [V143](SPEE_USCM_V143_VERTICAL_SLICE.md)), pensé pour prolonger directement le prototype déjà codé dans [collision.mjs](../../src/spee/core/collision.mjs) (`original-uscm-colony-annex` : cloison, porte motorisée, plafond bas `maintenance-low-roof` à `y=0.8 m` imposant la posture `prone`), [compartments.mjs](../../src/spee/core/compartments.mjs) (`createColonyPortalNetwork` : `arrival` / `service` / `airlock` / `exterior`, circuits `a`/`b`/`c`, interlock `airlock-1`) et [colony-session.mjs](../../src/spee/rendering/colony-session.mjs) (terminaux alimentés par proximité `arrival-power` et `maintenance-power`).

### Plan topologique à boucles (zéro cul-de-sac fatal)
```text
[S1 Arrivée / Pad] ==(Sas A, interlock)==> [S2 Accueil / Admin] <==> [S3 Habitat / Quartiers]
         |                                         |                         |
         | (conduit bas prone)                     v                         v
         +-------------------------------> [S4 Services / Maint.] <==> [S5 Recherche / Medlab]
                                                   |                         |
                                                   +========(Sas B)==========+===> [S6 Extraction / Couloir]
```
Chaque secteur dispose d'**au moins deux accès** (porte principale motorisée + passage de maintenance bas `prone` ou conduit latéral) afin de rendre la furtivité, la soudure de portes et les coupures de courant ([V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md)) réellement tactiques.

### Fiches par secteur (grammaire visuelle au plus proche du 1:1 *Hadley's Hope* / *Sevastopol*)
| Secteur | Circuit | Ambiance & géométrie `NEAR_1TO1` | Props clés & terminaux | Objectifs & narration environnementale |
|---|---|---|---|---|
| **S1 — Arrivée / Plateforme & Sas Nord** | `a` (prioritaire) | Aire extérieure balayée par la pluie/vent, projecteurs d'approche, mur anti-tempête, sas à double porte (`airlock-1`), terminal `arrival-power` | Caisses cargo déchargées à moitié, marqueurs au pochoir, balise radio muette | Point d'insertion *UD-4L* ; vérification de pression ; premier indice visuel (chariot renversé, silence anormal) |
| **S2 — Accueil / Administration** | `a` | Hall préfabriqué gris-bleu, guichet de charte coloniale, tableau des quarts figé, écrans CRT verts clignotants, porte blindée vers S3 et S4 | Bureau de l'administrateur, terminal d'accès `admin-log`, interphone grésillant | Consultation du dernier journal daté (règle n°9 : fait vs hypothèse) ; récupération du badge d'accès S5 |
| **S3 — Habitat / Quartiers civils** | `b` | Modules de couchettes, réfectoire modeste (tasses tièdes, chaises renversées), salle commune familiale, armoires verrouillées | Photos/effets personnels, abri d'urgence scellé de l'intérieur, conduit bas vers S4 | Preuve d'une évacuation précipitée mais organisée ; choix d'ouvrir ou contourner une cloison soudée par les civils |
| **S4 — Services / Maintenance** *(prolonge `original-uscm-colony-annex`)* | `b` | Couloir technique à conduites vapeur, armoire `service-cabinet`, passage bas (`y=0.8 m`, `prone` seul), tableau `maintenance-power` coupant/rétablissant circuit `a` | Boîtiers *Rewire*, torche à souder, disjoncteurs normal/secours/noir | **Nœud électrique du site** : réallouer l'énergie pour déverrouiller S5 ou couper les alarmes ; premiers bips ambigus sur *M314* |
| **S5 — Recherche / Medlab** | `c` | Salle clinique et laboratoire vitré, cylindres de prélèvement, table d'examen, traces d'acide sur caillebotis, résine naissante près d'une grille de plafond | Terminal médical `med-survey`, dossiers d'isolement, cuve fissurée | **Objectif `survey`** (`scenario.mjs`) + premier contact hostile fictif (caste à choisir après H01, non certifiée 1:1 en P0) |
| **S6 — Extraction / Couloir de repli** | `c` (secours autonome) | Galerie blindée ouvrant sur le pad auxiliaire Sud, portes coupe-feu soudables, projecteurs rouges d'urgence | Console d'appel navette, balise d'extraction, abri de repli | Extraction réussie (objectifs requis validés) ou retrait précoce d'urgence (`failure` persistante sans bloquer la suite) |

## 2. Casting original proposé (8 rôles `NEAR_1TO1` — zéro collision vérifiée)
Les noms ci-dessous sont **[PROPOSÉ / ORIGINAL/SPEE]** pour validation propriétaire ; vérifiés sans collision avec les personnages canoniques *Alien* ni avec l'équipage/habitants de *Tantalus Frontier* 2D ([CAMPAGNE_PRINCIPALE.md](../narrative/CAMPAGNE_PRINCIPALE.md)).

| # | Rôle (V113 / V151) | Nom proposé `[ORIGINAL/SPEE]` | Affectation hub | Trait dramatique & costume cible |
|---|---|---|---|---|
| 1 | **Le / La Marine du joueur** | Personnalisable (indicatif escouade `Petrel-1`) | Pont B / C | Profil modulaire [V142](SPEE_USCM_V142_MARINE_MODULAIRE.md) ; tenue USCM complète, marquages libres |
| 2 | **Chef d'escouade vétéran** | **Sergent Henrik Lindholm** | Pont C (Armurerie / Briefing) | Pragmatique, sec, protège ses Marines face aux clauses de la Compagnie ; armure M3 usée, insignes de sergent |
| 3 | **Officier des opérations** | **Lieutenante Priya Deshmukh** | Pont A (Passerelle / Ops) | Fait le lien entre mandats UA/USCM, horloge des relais et terrain ; uniforme d'officier de bord olive/gris |
| 4 | **Pilote de dropship** | **Caporal-chef Tomasz Zielinski** | Pont C (Hangar *UD-4L*) | Calme sous tempête, réaliste sur les fenêtres carburant/météo ; combinaison de vol pilote USCM + casque visière |
| 5 | **Médecin de bord** | **Docteur Hélène Marceau** | Pont B (Infirmerie / Quarantaine) | Inflexible sur les sas et le protocole [V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md) ; blouse technique/combinaison médicale utilitaire (sans emblème Croix-Rouge protégé) |
| 6 | **Ingénieur / Technicien** | **Technicien-chef Kwame Mensah** | Pont D (Réacteur / Maintenance) | Maîtrise circuits, portes, *P-5000* et réparations de fortune ; combinaison utilitaire usée + harnais d'outils |
| 7 | **Administrateur *Silent Colony*** | **Esteban Morales** | Site *Silent Colony* (S2 / survivant) | Visage des colons endettés et des arbitrages civils ; veste de terrain coloniale + badge de charte |
| 8 | **Synthétique de soutien** | **ALDEN-3** *(modèle commercial proche 341-B)* | Pont A/B (Analyse / Soutien) | Poli, précis, loyauté cadrée par `DirectiveStack` ([V154](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md)) — pivot moral du chapitre 06 ; tenue technique sobre |

*Ordinateur de bord du hub original* : **VESTA-6** ([V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md) §7).

## 3. Fiches 1:1 des uniformes et tenues de la franchise (couches modulaires)
Règle de droits ([V17](SPEE_USCM_V17_CREW_COMPANIONS.md), [V142](SPEE_USCM_V142_MARINE_MODULAIRE.md)) : **reproduction fidèle des coupes, couches, couleurs, insignes et matériaux d'uniforme** ; **aucune** copie non autorisée de visage ou de voix d'acteur. Chaque tenue suit le découpage en couches du Marine modulaire : `sous-tenue -> combinaison/treillis -> armure/gilet -> casque/coiffure -> harnais/sac -> bottes/gants -> marquages`.

| Famille de tenue | Œuvre & preuve | Coupes, couleurs & détails 1:1 | Époque / Contexte |
|---|---|---|---|
| **Équipage commercial *Nostromo*** | *Alien* (1979) `1TO1_REF` | Combinaisons utilitaires patchées (écru, kaki, bleu pétrole, veste *bomber* matelassée, bandeau mécanique, écussons *USCSS Nostromo* / ailes *Weyland-Yutani* d'époque) | ~2122 — équipages civils / cargos |
| **USCM combat standard** | *Aliens* (1986) `1TO1_REF` | Treillis camouflage tonalité brun/olive/noir, plastron et épaulières **M3** vert-olive mat, casque **M10** avec caméra/micro, bottes lacées hautes, dog tags, marquages personnels | ~2179+ — dotation de référence SPEE |
| **USCM repos / service / pilote** | *Aliens* (1986) `1TO1_REF` | Débardeur/t-shirt gris ou olive au réveil cryo, chemise/pantalon de service kaki-gris (*Ripley*/*Gorman*), combinaison de vol pilote (*Ferro*/*Spunkmeyer* — casque intégral à visière sombre) | ~2179+ — hub vaisseau & cockpit |
| **Colons *Hadley's Hope*** | *Aliens* (1986) `1TO1_REF` | Parkas matelassées imperméables, vestes industrielles usées, salopettes de chantier, badges d'identification plastifiés, vêtements familiaux sobres | ~2179 — colonies de terraformation |
| **Détenus & personnel *Fiorina 161*** | *Alien³* (1992) `1TO1_REF` | Tuniques et pantalons grossiers brun/gris/ocre usés par la suie de fonderie, manteaux lourds contre le vent polaire, absence totale d'équipement tactique | ~2179 — archive *Fiorina* uniquement |
| **Station *Sevastopol* (Seegson / Marshal)** | *Isolation* (~2137) `1TO1_REF` | Combinaison verte/grise d'ingénieur (*Amanda*), blousons rembourrés rétro 70s/80s, gilets *Colonial Marshal*, combinaisons de chantier jaunes/oranges des *Working Joes* | ~2137 — stations commerciales |
| **Mineurs *Jackson's Star*** | *Romulus* (~2142) `1TO1_REF` | Parkas sombres usées, bottes boueuses, lampes de chantier, masques filtrants poussière, badges d'heures de contrat | ~2142 — colonies minières |
| **Expédition *Prometheus* / *Covenant*** | *Prometheus* / *Covenant* `1TO1_REF` | Combinaisons techniques ajustées à logos Weyland Corp (*Prometheus*) ou vestes/tenues coloniales vert/beige (*Covenant*) | ~2093 / ~2104 — préquelles |
| **7 Kits *Fireteam Elite*** | *Fireteam Elite* `UE_REF` | Silhouettes distinctes pour `gunner`, `demolisher`, `technician`, `doc`, `recon`, `phalanx`, `lancer` (alignées sur les 7 kits de [squad.mjs](../../src/spee/core/squad.mjs)) | `canon-expanded-games` |
| **Tenues *Alien: Earth*** | *Alien: Earth* `series-alien-earth` | Références déjà documentées dans le dépôt 2D ([docs/development/alien-earth-v12/BIBLE.md](../development/alien-earth-v12/BIBLE.md) : tenues de sauvetage grises, marine de Neverland, gilet du *Maginot*) | **Isolé** `series-alien-earth` |

## 4. Contrats proposés
```text
SilentColonySector {id(S1..S6), circuitId(a|b|c), portals[], lowPassages[], terminals[], narrativeClues[], lightingPreset}
OriginalCastMember {id, name, proposed:true, hubDeck, role, outfitLayers[], directiveStackRef|null, collisionChecked:true}
UniformLayerSet    {id, workRef, continuityId, epochRange, layers{under,suit,armor,helmet,rig,boots,gloves,patches}, rightsStatus}
```

## 5. Prompts addenda (`SLC163-01` à `SLC163-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `V142`, `V143`, `V144` (`ART144-01..05`), `CAM113` et `CHR75`.

| ID | Objet | Preuve attendue |
|---|---|---|
| SLC163-01 | Extension géométrique de `collision.mjs` de l'annexe P0 vers les 6 secteurs `S1..S6` | Tests boucles à 2 sorties + zéro blocage |
| SLC163-02 | Graphe de circuits `a`/`b`/`c` et terminaux diégétiques de *Silent Colony* | Tests coupure/rétablissement + reprise checkpoint |
| SLC163-03 | Conduits bas (`prone`) et narration environnementale des secteurs `S1..S6` | Tests postures `standing`/`crouched`/`prone` + indices |
| SLC163-04 | Validation propriétaire des 8 noms originaux & fiches biographiques courtes | Zéro collision canon / *Tantalus 2D* vérifiée |
| SLC163-05 | Fiches multi-vues 1:1 des uniformes *Aliens* (USCM combat, service, cryo, pilote) | Couches modulaires sans clipping |
| SLC163-06 | Fiches 1:1 des tenues civiles (*Nostromo*, *Hadley's Hope*, *Sevastopol*, *Jackson's Star*) | Palettes et usure par milieu |
| SLC163-07 | Fiches 1:1 tenues *Fiorina 161*, *Prometheus*, *Covenant* et *Fireteam* (7 kits) | Verrous de continuité et d'époque |
| SLC163-08 | Modèle d'armure modulaire FPS/TPS synchronisé sur le Marine joueur | Tests changement de couche en vestiaire Pont B |
| SLC163-09 | Intégration navigateur complète du vertical slice `S1 -> S5 -> S6` | Parcours Chromium desktop + tactile + captures SHA |
| SLC163-10 | Dialogues originaux FR/EN des 8 rôles (prologue chapitres 01–03) | Zéro réplique copiée de film, sous-titres accessibles |
| SLC163-11 | Persistance complète *Silent Colony* (pose, posture, circuits, portes, objectifs) | Roundtrip sauvegarde à chaque transition de secteur |
| SLC163-12 | QA croisée droits ressemblance/voix, performance V06 et non-régression 2D | Rapport complet + isolation Tantalus 2D |

## 6. Limites
- Les 8 noms originaux proposés (`Lindholm`, `Deshmukh`, `Zielinski`, `Marceau`, `Mensah`, `Morales`, `ALDEN-3`, `VESTA-6`) restent à valider par le propriétaire avant intégration dans le code.
- Les cotes exactes de *Silent Colony* seront figées lors de l'extension du prototype `createColonyDeck` en lot `F01`/`F02` après clôture du gate A01.
