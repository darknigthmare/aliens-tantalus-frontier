# V158 — Archives historiques, mode AVP opt-in et filtrage de parité No Man's Sky — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Concilie et développe trois zones restées à l'état de simples tableaux : [V14](SPEE_USCM_V14_MISSIONS.md) (campagnes historiques), [V64 Pack 26](SPEE_USCM_V64_PACK_26_HISTORIQUE.md), [V64 Pack 27](SPEE_USCM_V64_PACK_27_AVP.md), [V64 Pack 28](SPEE_USCM_V64_PACK_28_PARITE_NMS.md) et [V16](SPEE_USCM_V16_PARITY.md).

Légende : **[ATTESTÉ]** · **[UE/RPG]** · **[ORIGINAL/SPEE]** · **[À VÉRIFIER]**.

## 1. Fiches cadres des « Archives historiques » (scénarios isolés)
Le mode **Archives historiques** ([V113](SPEE_USCM_V113_CAMPAGNE_PROLOGUE.md), [V146](SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md)) propose des scénarios autonomes à sauvegarde séparée qui reproduisent la **grammaire, les contraintes et l'atmosphère** de chaque œuvre majeure, sans modifier la carrière libre `spee-original`. Aucun dialogue, visage ou audio officiel n'est copié sans droits.

| Archive | Continuité & époque | Grammaire gameplay obligatoire | Interdits de cohérence lore |
|---|---|---|---|
| **Incident *USCSS Nostromo*** (*Alien*, 1979) | `canon-mainline` (~2122) | 1 seul *Big Chap* furtif et implacable ; outils improvisés/détecteur artisanal ; conflits de quarantaine et *Special Order 937* via *MU/TH/UR 6000* ; évacuation en navette *Narcissus* | Aucun fusil *M41A*, aucune Reine, aucune troupe USCM |
| **Chute & intervention *Hadley's Hope*** (*River of Pain* / *Aliens*, 1986) | `canon-mainline` (~2179) | Insertion *UD-4L* + *M577*, dilemme du processeur atmosphérique, défense par tourelles *UA 571-C* et soudure, sauvetage survivants, extraction d'urgence | Aucune arme *USM* (2381), aucun *Neomorph*, aucun *Working Joe* |
| **Fonderie *Fiorina 161*** (*Alien³*, 1992) | `canon-mainline` (~2179) | **Zéro arme à feu moderne** ; 1 *Runner* rapide dans des couloirs industriels ; pièges mécaniques, portes coupe-feu, plomb en fusion et coordination d'équipe désarmée | Aucune armure M3 ni détecteur militaire entre les mains des détenus |
| **Crise *Sevastopol*** (*Alien: Isolation*, 2137) | `canon-expanded-isolation` (~2137) | Horreur de survie furtive, *Working Joes* sous *APOLLO*, boîtiers *Rewire*, survie civile et outils d'ingénierie (*Maintenance Jack*, *Access Tuner*) | Pas d'assaut militaire massif, pas de mélange avec *Romulus* |
| **Station *Renaissance*** (*Alien: Romulus*, ~2142) | `canon-mainline` (~2142) | Transition colonie minière (*Jackson's Star*) -> station divisée (*Romulus*/*Remus*), gravité zéro, sang acide en apesanteur, compte à rebours orbital, modules de directive synthétique | Pas de confusion avec la technologie 2179 de *Sulaco* |
| **Expéditions *LV-223* & *Planet 4*** (*Prometheus* / *Covenant*) | `canon-mainline` (~2093 / ~2104) | Expédition scientifique en combinaison EVA, tempêtes de silice, pathogène `A0-3959X.91-15`, ruines Ingénieurs, *Neomorph*/*Deacon*, mystère cosmique | Aucune mention *Weyland-Yutani* sur *Prometheus* (Weyland Corp seule), pas de ruche classique *Hadley's Hope* |
| **Laboratoire *USM Auriga*** (*Resurrection*, ~2381) | `canon-mainline` (~2381) | Époque **USM** verrouillée, contrebandiers (*Betty*), confinement rompu, conduits inondés, *Auton*, *Newborn* | Strictement isolé : **aucun** objet/vaisseau exportable vers 2179 |
| **Théâtres étendus (*LV-895*, *Lethe*, *Projet Lazare*)** | `canon-expanded-games` / `uchronia-lazare` | Profils de missions propres à chaque jeu ou uchronie, clairement étiquetés hors continuité principale | Aucune fusion avec *Cocyte* (`TR-417` 2D) ni réécriture d'*Alien³* en mode standard |

## 2. Cadre strict du mode optionnel *AVP* (`avp-opt-in`)
Conformément à [V64 Pack 27](SPEE_USCM_V64_PACK_27_AVP.md) et [V43](SPEE_USCM_V43_CATALOG.md) (`catalog.mjs`) :
- **Activation explicite uniquement** : désactivé par défaut, stocké dans un slot de sauvegarde isolé, sans aucune fuite d'entités, de dates ou de technologies vers la campagne *Alien* standard.
- **Point de vue USCM maintenu** : dans *USCM: The Perpetual Conquest*, même en mode *AVP*, le joueur reste un Marine colonial (ou civil/officier humain), pas un chasseur Yautja jouable (rôle déjà couvert par le projet distinct *Yautja* / `Yautja_Base`, consulté en lecture seule).
- **Dynamique à trois camps** :
  - *USCM / Humains* : survie, sauvetage, compréhension de la situation, matériel conventionnel.
  - *Ruche Xénomorphe* : expansion biologique, embuscades, création éventuelle d'hybride *Predalien* uniquement dans ce mode.
  - *Yautja (IA tierce)* : chasseurs isolés suivant un code de chasse distinct (**[UE/RPG]** à qualifier via `Yautja_Base` : ciblage prioritaire des adversaires armés et des Xénomorphes, désintérêt relatif pour les civils désarmés ou malades).
- **Interdiction de détournement technologique** : aucune arme plasma, camouflage optique ou vaisseau Yautja ne devient équipement standard de l'armurerie USCM ; au mieux objet narratif confisqué/analysé en fin de scénario dédié.

## 3. Matrice de filtrage : Parité *No Man's Sky* traduite en lore *Alien*
La Bible [V01](BIBLE_SPEE_USCM.md) (P7), [V16](SPEE_USCM_V16_PARITY.md) et [V64 Pack 28](SPEE_USCM_V64_PACK_28_PARITE_NMS.md) demandent d'évaluer les grandes capacités de *No Man's Sky* sans jamais trahir la crédibilité industrielle et horrifique d'*Alien*. Cette matrice fixe la règle éditoriale avant tout portage technique :

| Famille fonctionnelle *NMS* | Décision SPEE | Traduction cohérente en lore *Alien* | Justification |
|---|---|---|---|
| **Vol continu espace -> orbite -> atmosphère -> sol** | **ADAPTER FIDÈLEMENT** | Croiseur en orbite -> hangar -> descente en *UD-4L Cheyenne* / navette -> atterrissage physique ([V10](SPEE_USCM_V10_NAVIGATION.md), [V131](SPEE_USCM_V131_AUDIT_MOTEUR_PLANETAIRE.md)) | Renforce l'immersion *Combat Drop* et supprime les écrans de chargement artificiels |
| **Exploration planétaire, météo extrême, océans & épaves spatiales** | **ADAPTER FIDÈLEMENT** | Lunes hostiles (tempêtes abrasives, froid, pression), fonds abyssaux en scaphandre, épaves dérivantes multi-ponts en 0-G | 100 % au cœur de l'ADN *Alien* |
| **Construction de bases, gestion de colonies, cargos & flottes** | **ADAPTER FIDÈLEMENT** | City builder incarné ([V102](SPEE_USCM_V102_CITYBUILDER.md)), chantiers progressifs, processeur atmosphérique, flottes civiles/militaires ([V111](SPEE_USCM_V111_FLOTTES.md)) | Cohérent avec *Hadley's Hope*, *Jackson's Star* et les opérations USCM |
| **Expéditions scénarisées rejouables** | **ADAPTER FIDÈLEMENT** | 21 expéditions USCM ([V14](SPEE_USCM_V14_MISSIONS.md) `E01..E21`) archivées en permanence, **sans FOMO** | Respecte le rythme solo et la préservation de contenu |
| **Multi-Tool polyvalent à rayons colorés** | **TRANSFORMER** | Outils physiques séparés et réalistes : torche à souder/découper, scanner portable, *Motion Tracker*, *Access Tuner*, foreuse industrielle | Un pistolet-laser magique qui mine et construit en un clic casserait le *Cassette Futurism* |
| **Téléporteurs de bases & portails instantanés** | **TRANSFORMER** | Liaisons physiques par navette, cargo ou transit FTL/hypersommeil ; gestion distante via console de communication soumise aux délais de relais ([V110](SPEE_USCM_V110_MULTICOLONIES.md)) | L'isolement et le temps de trajet sont indispensables à la tension *Alien* |
| **Terraformation libre au rayon de poche** | **TRANSFORMER** | Processeurs atmosphériques colossaux, chantiers civils lourds et évolution climatique lente par cellules ([V106](SPEE_USCM_V106_TERRAFORMAGE.md)) | Fidèle à l'échelle industrielle de *Hadley's Hope* |
| **Compagnons créatures exotiques, œufs génétiques & montures** | **TRANSFORMER** | Escouade humaine, synthétiques, drones, véhicules mécaniques (*M577*, *P-5000*, rovers) et animaux domestiques crédibles (*Jonesy*) ([V17](SPEE_USCM_V17_CREW_COMPANIONS.md)) | Aucune domestication de Xénomorphe ; aucune monture alien fantaisiste |
| **Stations spatiales colorées & races marchandes variées** | **TRANSFORMER** | Stations corporatives/industrielles (WY, Seegson, indépendantes) peuplées d'humains et de synthétiques ; civilisations aliens (Ingénieurs) rares et énigmatiques | L'espace humain d'*Alien* est solitaire, industriel et sans cantina galactique multi-espèces |
| **Vaisseaux vivants organiques, magie cosmique, économie omnisciente instantanée** | **EXCLURE** | Exclu du mode standard (toute géométrie biomécanique est réservée aux épaves Ingénieurs non commerciales) | Incompatible avec le ton réaliste-industriel de la franchise |
| **Multijoueur / Coopération** | **DIFFÉRER (P7)** | Coopération d'escouade (3–4 Marines) uniquement après validation solo, architecture réseau et sécurité ([V64 Pack 28](SPEE_USCM_V64_PACK_28_PARITE_NMS.md) `NMS-09`) | Évite la complexité prématurée et préserve l'ambiance solo d'horreur |

## 4. Contrats proposés
```text
ArchiveScenarioSpec {id, workRef, continuityId, epochId, allowedArsenalIds, forbiddenFeatureTags[], threatProfile, saveNamespace}
AvpModeConfig       {enabled:false, saveSlotId, yautjaReadOnlyCatalogVersion, allowPredalien:boolean, humanTechLock:true}
NmsParityDecision   {featureId, nmsUpdateRef, verdict(adapt|transform|exclude|defer), alienEquivalentRef|null, rationale}
```

## 5. Prompts addenda (`ARC158-01` à `ARC158-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `HIS-01..08`, `AVP-01..08`, `NMS-01..10`, `V14` et `V16`.

| ID | Objet | Preuve attendue |
|---|---|---|
| ARC158-01 | Fiches détaillées *Nostromo* (1979) et *Fiorina 161* (1992 — zéro arme à feu) | Contraintes vérifiées, isolation sauvegarde |
| ARC158-02 | Fiches détaillées *Hadley's Hope* (1986) et *Sevastopol* (2137) | Grammaires distinctes, zéro mélange d'assets |
| ARC158-03 | Fiches détaillées *Renaissance / Jackson's Star* (~2142) et *USM Auriga* (2381) | Gravité zéro / verrou 2381 testés |
| ARC158-04 | Fiches détaillées *LV-223* (*Prometheus*) et *Planet 4* (*Covenant*) | Séparation Weyland Corp / WY et pathogène |
| ARC158-05 | Architecture d'isolation des slots « Archives historiques » | Tests zéro impact sur carrière libre et 2D |
| ARC158-06 | Spécification complète du mode `avp-opt-in` (3 camps, point de vue USCM) | Tests `enabled:false` par défaut, zéro fuite |
| ARC158-07 | Comportement IA tierce Yautja (code de chasse, lecture seule `Yautja_Base`) | Tests ciblage armé/xéno vs civils désarmés |
| ARC158-08 | Verrou technologique humain en mode AVP (`humanTechLock:true`) | Tests interdiction équipement Yautja en armurerie standard |
| ARC158-09 | Matrice `NmsParityDecision` complète raccordée à [V16](SPEE_USCM_V16_PARITY.md) et release log | Justification explicite par capacité |
| ARC158-10 | Conception détaillée des 21 expéditions rejouables sans FOMO ([V14](SPEE_USCM_V14_MISSIONS.md)) | Graines, jalons, récompenses uniques, archive locale |
| ARC158-11 | Audit des droits et limites sur noms/scènes des œuvres historiques | Registre droits avant toute production d'archive |
| ARC158-12 | QA croisée bascule archives / carrière / AVP / non-régression 2D | 0 fuite inter-continuités + isolation Tantalus 2D |

## 6. Limites
- Les release logs exhaustifs de *No Man's Sky* jusqu'à la date d'exécution n'ont pas été relus en ligne dans cette passe ; l'inventaire patch par patch reste rattaché à `NMS-01`.
- Aucune donnée privée de `Yautja_Base` n'a été importée ou recopiée ici.
