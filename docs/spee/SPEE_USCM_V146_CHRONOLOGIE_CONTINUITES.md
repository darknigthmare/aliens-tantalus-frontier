# V146 — Chronologie multi-continuités et ponts transmedia — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Développe les exigences chronologiques évoquées dans [BIBLE_SPEE_USCM.md](BIBLE_SPEE_USCM.md), [V03](SPEE_USCM_V03_TRANSMEDIA.md), [V64 Pack 26](SPEE_USCM_V64_PACK_26_HISTORIQUE.md), [V64 Pack 27](SPEE_USCM_V64_PACK_27_AVP.md) et [V80](SPEE_USCM_V80_COUVERTURE_MEDIAS.md). Aucun nouveau dépouillement primaire ni test runtime exécuté.

Légende d'attestation : **[ATTESTÉ]** (ancre établie de la franchise, édition/scène exacte à indexer en H01) · **[UE/RPG]** (univers étendu / RPG) · **[ORIGINAL/SPEE]** (création du projet) · **[À VÉRIFIER]** (date ou rattachement exact non certifié ici).

## 1. Principe directeur : séparation des continuités
La franchise *Alien* couvre plus de quatre décennies d'œuvres cinématographiques, télévisuelles, vidéoludiques, littéraires et graphiques comportant des divergences assumées ou débattues. **Le moteur SPEE ne fusionne jamais deux continuités incompatibles dans une même ligne du temps active.** Chaque scénario, lieu, personnage et technologie porte un champ `continuity` et un champ `epoch`.

| ID continuité | Périmètre principal | Règle d'isolation |
|---|---|---|
| `canon-mainline` | Films *Alien* (1979), *Aliens* (1986), *Alien³* (1992), *Alien: Resurrection* (1997) ; préquelles *Prometheus* (2012), *Alien: Covenant* (2017) ; *Alien: Romulus* (2024) | Continuité de référence ; les liens causaux entre *Covenant* et *Alien* (1979) restent ouverts tant qu'aucune œuvre officielle ne les clôt |
| `canon-expanded-isolation` | *Alien: Isolation* (2014), *Alien: Blackout* (2019), romans liés (ex. *Out of the Shadows*, *River of Pain*, *Sea of Sorrows*) | Cohérence à qualifier œuvre par œuvre avant mélange avec `canon-mainline` |
| `canon-expanded-games` | *Aliens: Fireteam Elite* (2021), *Aliens: Dark Descent* (2023), *Alien: Rogue Incursion* | Chronologie et événements propres à vérifier ; **ne pas fusionner** automatiquement les statistiques, castes ou destinées de personnages |
| `canon-expanded-rpg` | *Alien RPG* (Free League, *Core Rulebook*, *Colonial Marines Operations Manual*, suppléments) | Sert de cadre géopolitique et de nomenclature **[UE/RPG]** ; vérifier les différences éventuelles avec les films et jeux |
| `disputed-colonial-marines` | *Aliens: Colonial Marines* (2013) et DLC *Stasis Interrupted* | Statut canonique débattu dans la communauté ; **maintenu isolé** et activable uniquement en scénario historique dédié |
| `series-alien-earth` | *Alien: Earth* (série télévisée) | Préquelle antérieure à *Alien* (1979) **[À VÉRIFIER]** ; organismes, corporations et continuité traités séparément en attendant l'audit complet H01 |
| `uchronia-lazare` | *Alien 5 / Projet Lazare* (concepts/archives DLC de Tantalus) | **Uchronie** incompatible avec *Alien³* / *Alien: Resurrection* ; strictement séparée des modes historiques standards |
| `avp-opt-in` | Films *AVP* (2004), *AVP: Requiem* (2007), jeux et comics *Aliens vs. Predator* | **Désactivée par défaut** (`AVP opt-in`, [V64 Pack 27](SPEE_USCM_V64_PACK_27_AVP.md)). Ne modifie ni les dates, ni la genèse Weyland, ni la chronologie Alien principale |
| `comics-novels-legacy` | Dark Horse / Marvel (*Genocide*, *Labyrinth*, *Defiance*, *Original Years*, *Cold Forge*, *Into Charybdis*, etc.) | Fiches par série/édition ; les arcs alternatifs (ex. *Newt/Hicks* pré-*Alien³* rebaptisés *Billie/Wilks*) restent isolés |
| `licensed-toys` | Gammes Kenner et variantes dérivées | Continuité purement ludique / cosmétique, jamais présentée comme canon |
| `tantalus-2d-original` | *Aliens: Tantalus Frontier* (2D) : *USS Tantalus*, *Cocyte* (`TR-417`), *Port-Méridien*, *Asphodèle*, *Orphée* | Campagne 2D indépendante préservée ; **aucune mutation** ni mélange de sauvegardes avec le jeu 3D |
| `spee-original` | *USCM : The Perpetual Conquest* : prologue *Silent Colony*, hub original 4 ponts, carrière ouverte | Continuité sandbox/campagne originale respectant la grammaire Alien sans réécrire les événements historiques protégés |

## 2. Repères chronologiques de référence (matrice de travail)
Les années ci-dessous ne sont inscrites qu'à titre de repères de structure : toute date précise doit être vérifiée sur l'édition de référence lors d'H01 / `MED80` avant verrouillage dans `catalog.mjs`.

| Époque / Période | Œuvres et événements repères | Statut temporel | Remarques de cohérence |
|---|---|---|---|
| **Pré-ère humaine** | Civilisation des Ingénieurs ; installation sur LV-223 ; crash du vaisseau *Derelict* sur LV-426 | **[ATTESTÉ]** (durées exactes **[À VÉRIFIER]**) | Ne pas trancher l'écart entre l'ancienneté apparente du *Space Jockey* (1979) et les événements de *Prometheus* |
| **Ère AVP (opt-in)** | *AVP* (2004), *AVP: Requiem* (2007) — début XXIe siècle terrestre | **[À VÉRIFIER]** / `avp-opt-in` | Incompatible avec la biographie corporative de *Prometheus* ; jamais mélangé à `canon-mainline` |
| **Fondation & expansion (fin XXIe s.)** | Essor de Weyland Corp, débuts des vols interstellaires, fondation des premières colonies extrasolaires, *Alien: Earth* | **[À VÉRIFIER]** | *Alien: Earth* se situe peu avant *Alien* (1979) : année exacte et compatibilité corporative à valider sur source primaire |
| **Expéditions *Prometheus* / *Covenant*** | *Prometheus* (vers 2093), puis *Alien: Covenant* (vers 2104) | **[ATTESTÉ]** (mois/jours et dates exactes de *Covenant* **[À VÉRIFIER]**) | Paradoxe esthétique documenté en [V150](SPEE_USCM_V150_VAISSEAUX_TECHNOLOGIE_VIE_BORD.md) : technologie visuellement plus lisse que celle du *Nostromo* |
| **Époque *Nostromo* / *Sevastopol* / *Renaissance*** | *Alien* (1979 — vers 2122), *Alien: Isolation* (vers 2137), *Alien: Romulus* (entre *Alien* et *Aliens*, vers 2142), *Alien: Blackout* | **[ATTESTÉ]** (ordre relatif) · années exactes **[À VÉRIFIER]** | *Isolation* précède *Romulus* ; *Romulus* réutilise directement les suites de l'incident du *Nostromo* et introduit une référence au pathogène noir |
| **Époque *Aliens* / *Fiorina 161*** | *River of Pain* (chute de Hadley's Hope), *Aliens* (1986 — vers 2179), *Alien³* (1992 — peu après), *Aliens: Colonial Marines* (disputé) | **[ATTESTÉ]** (écart de ~57 ans après *Nostromo*) · années exactes **[À VÉRIFIER]** | L'ère **USCM classique** (*M41A*, *M56*, *M577*, *UD-4L*, *Conestoga*). *Hadley's Hope* est protégée en mode historique |
| **Époque post-*Aliens* / Frontière active** | *Alien RPG* (autour de 2183–2184 **[UE/RPG]**), *Aliens: Fireteam Elite* (vers 2202 **[À VÉRIFIER]**), *Aliens: Dark Descent* (**[À VÉRIFIER]**), romans *Cold Forge* / *Into Charybdis* | **[UE/RPG]** / **[À VÉRIFIER]** | Zone temporelle la plus naturelle pour une carrière ouverte **USCM : The Perpetual Conquest** (après validation de la date de départ) |
| **Époque tardive *Auriga*** | *Alien: Resurrection* (1997 — environ deux siècles après *Alien³*, vers 2381) | **[ATTESTÉ]** (écart approximatif) · année exacte **[À VÉRIFIER]** | Contexte radicalement différent : **United Systems Military (USM)** remplace l'USCM classique, **Weyland-Yutani** rachetée (mention de Walmart dans le film — **[ATTESTÉ]** / version exacte à vérifier). Ne jamais mélanger son matériel à l'ère 2179 |

## 3. Règles de verrouillage temporel dans le moteur SPEE
1. **Époque active unique par campagne** : le joueur choisit une époque de départ ou un scénario historique. Un vaisseau, une arme ou une corporation ne peut pas apparaître avant sa date d'existence documentée (`validFromEpoch`, `validToEpoch`).
2. **Protection des sites et personnages historiques** : en mode libre `spee-original`, la destruction de *Hadley's Hope*, la chute de *Sevastopol* ou la mort d'un personnage nommé canon ne peuvent pas être déclenchées par le générateur aléatoire.
3. **Archives historiques isolées** : le menu « Archives historiques » ([V113](SPEE_USCM_V113_CAMPAGNE_PROLOGUE.md) / [V139](SPEE_USCM_V139_CONTRATS_LANCEUR.md)) charge des scénarios figés avec leur propre continuité, leurs propres règles de caste/technologie et un espace de sauvegarde séparé.
4. **Détails non tranchés** : lorsqu'une date, une parenté biologique (ex. origine exacte du *Derelict*) ou une cohérence entre deux œuvres est débattue, le Codex et l'UI affichent explicitement *« source divergente / non confirmée »* plutôt qu'une vérité inventée.
5. **Chronologie du *Tantalus Reach* (2D)** : la campagne 2D reste figée dans son propre registre temporel (`tantalus-2d-original`), aligné sur l'atmosphère de la fin des années 2170–2180 sans dater officiellement de lien causal avec les films.

## 4. Contrats proposés
```text
ContinuityRef  {id, label, kind, defaultEnabled, allowedEpochIds, conflictsWithIds, evidenceStatus}
EpochRef       {id, label, approxRange, anchorWorkRef, verificationStatus, lockedEvents}
TimelineEvent  {id, continuityId, epochId, workRef, sceneOrPageRef|null, protected, prerequisites, outcomeTag}
CanonLockRule  {entityRef, continuityId, validFromEpoch, validToEpoch|null, reasonTag}
```
Invariants : aucun objet ni événement ne peut être chargé si son `continuityId` est incompatible avec la session courante ; l'activation/désactivation d'un mode optionnel (`avp-opt-in`, `uchronia-lazare`) exige un slot de sauvegarde distinct.

## 5. Prompts addenda (`CHR146-01` à `CHR146-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `HIS-07`, `LORE-10`, `LORE-12` et `MED80`.

| ID | Objet | Preuve attendue |
|---|---|---|
| CHR146-01 | Vérification primaire des années de films (*Alien* à *Romulus*) | Tableau daté avec édition/scène et sources vérifiées |
| CHR146-02 | Audit chronologique *Alien: Earth* et compatibilité pré-1979 | Note d'écarts et règles d'isolation |
| CHR146-03 | Audit *Isolation*, *Blackout* et trilogie romanesque (*Out of the Shadows* / *River of Pain* / *Sea of Sorrows*) | Chronologie relative et statuts canon/UE |
| CHR146-04 | Audit *Fireteam Elite*, *Dark Descent*, *Rogue Incursion* et *Colonial Marines* | Matrice de cohérence et exclusions |
| CHR146-05 | Audit *Alien RPG* (dates, suppléments, compatibilité avec films) | Fiche des différences documentées |
| CHR146-06 | Audit *Resurrection* (ère USM, fin de l'USCM classique, matériel) | Verrous d'époque empêchant mélange 2179/2381 |
| CHR146-07 | Isolement *AVP* (`avp-opt-in`) et uchronie *Projet Lazare* | Tests de non-fuite entre slots |
| CHR146-08 | Cartographie des comics (*Original Years*, *Genocide*, *Defiance*, etc.) et Kenner | Séparation arcs officiels, alternatifs et jouets |
| CHR146-09 | Choix et verrouillage de l'année de départ d'*USCM: The Perpetual Conquest* | Décision propriétaire consignée, cohérente avec [V113](SPEE_USCM_V113_CAMPAGNE_PROLOGUE.md) |
| CHR146-10 | Règles `CanonLockRule` et filtrage dans `catalog.mjs` | Tests refus d'un item hors époque / hors continuité |
| CHR146-11 | Rédaction des fiches « Archives historiques » et notes de divergence dans le Codex | Textes FR/EN neutres sans copie de scripts |
| CHR146-12 | QA croisée chronologie, sauvegardes séparées et non-régression 2D | Matrice complète, zéro régression Tantalus 2D |

## 6. Limites
- Les dates exactes de plusieurs œuvres récentes (*Alien: Earth*, *Dark Descent*, *Romulus*, romans récents) sont marquées approximatives ou **[À VÉRIFIER]** faute d'inspection directe des sources primaires dans cette session.
- Aucun code de filtrage par époque n'est encore implémenté dans `src/spee/core/catalog.mjs`.
