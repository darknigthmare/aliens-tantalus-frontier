# V174 — Noyau logique City Builder `5 m × 5 m` des 65 structures (3 kits, réseaux & couplage compartiments) — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Traduit le catalogue complet des **`65` bâtiments** de [V167](SPEE_USCM_V167_CITYBUILDER_65_BATIMENTS_1TO1.md) (issus de [V102](SPEE_USCM_V102_CITYBUILDER.md)) en un registre déterministe exécutable implémenté dans [`src/spee/core/citybuilder-catalog.mjs`](../../src/spee/core/citybuilder-catalog.mjs) et validé par [`scripts/verify-spee-citybuilder-v174.mjs`](../../scripts/verify-spee-citybuilder-v174.mjs).

Légende : `[ATTESTÉ]` · `[UE/RPG]` · `[ORIGINAL/SPEE]` · `[À VÉRIFIER]`.

---

## 1. Grille modulaire `5 m × 5 m` & couverture exacte des `65` structures
Chaque structure de `V167` est encodée en cellules entières de **`5 m × 5 m`** (trame issue de *Hadley's Hope* [V159](SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md)) afin que tout bâtiment posé en vue RTS/construction corresponde **1:1** à une enveloppe physique visitable en FPS/TPS :

| # | Catégorie | Préfixe ID | Nombre | Exemples clés |
|---|---|---|---:|---|
| 1 | Administration | `CB-ADM-01..06` | `6` | Centre administratif, Salle de commandement (`HH103-01`), Tribunal/Marshal CMB |
| 2 | Habitat | `CB-HAB-01..06` | `6` | Abri préfabriqué, Dortoir ouvrier (*Jackson's Star*), Quartier résidentiel |
| 3 | Support vital | `CB-SUP-01..08` | `8` | Générateur, Station O₂, **Processeur atmosphérique** (`CB-SUP-06`, `12×12` cellules = `60×60 m`) |
| 4 | Agriculture & nourriture | `CB-AGR-01..06` | `6` | Serre hydroponique, Ferme à algues, Cantine/Mess |
| 5 | Industrie & extraction | `CB-IND-01..09` | `9` | Foreuse minière, Raffinerie, Atelier *P-5000*, Usine fabrication |
| 6 | Science & médical | `CB-SCI-01..07` | `7` | Infirmerie, Hôpital MedPod, Labo quarantaine, Centre xénobiologie |
| 7 | Militaire & défense | `CB-DEF-01..08` | `8` | Mur/Sas blindé, Tourelle *UA 571-C*, Caserne USCM, Bunker, Radar |
| 8 | Social & culture | `CB-SOC-01..05` | `5` | École coloniale, Centre médical psy, Chapelle/Mémorial, Place couverte |
| 9 | Spatial & transport | `CB-SPA-01..05` | `5` | Pad *UD-4L Dropship*, Spatioport, Hangar *M577*, Rail transit, Chantier orbital |
| 10 | Logistique & réseaux | `CB-LOG-01..05` | `5` | Entrepôt, Silo carburant, Conduits énergie/O₂, Station de pompage, Dépôt recyclage |
| — | **Total vérifié** | **`CB-*-*`** | **`65`** | **100 % couverts dans `CITYBUILDER_STRUCTURES_V167`** |

---

## 2. Les 3 kits architecturaux *Alien* (`wy`, `seegson`, `frontier`)
Chaque bâtiment placé choisit un kit cohérent avec le lore ([V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md), [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md), [V167](SPEE_USCM_V167_CITYBUILDER_65_BATIMENTS_1TO1.md)) qui modifie coût, maintenance et fiabilité sans casser la trame `5 m` :
- **`wy` (*Weyland-Yutani / Hadley's Hope* 1:1)** : coût `×1.15`, fiabilité haute (`maintenanceRate: 0.85`), volets anti-tempête natifs (résistance pluie acide accrue).
- **`seegson` (*Seegson / Sevastopol* 1:1)** : coût réduit (`×0.85`), maintenance plus fréquente (`maintenanceRate: 1.30`), compatible *Working Joes* de maintenance.
- **`frontier` (*Indépendant / Marche d'Ophir* `NEAR_1TO1`)** : coût neutre (`×1.00`), réparable sur le terrain avec matériaux locaux (`maintenanceRate: 1.00`).

---

## 3. Bilans physiques 5 flux & pont direct vers `compartments.mjs`
Le noyau calcule en continu le bilan de la colonie sur **5 flux physiques** :
- **`energy` (`E`)**, **`oxygen` (`O₂`)**, **`water` (`H₂O`)**, **`thermal` (`TH`)**, **`network` (`NET`)**.
- **Couplage direct à `compartments.mjs`** : `buildColonyCompartmentNetwork(colony)` projette les structures placées en pièces/circuits réels (`normal`/`emergency`/`dark`) ; lorsque le bilan `energy < 0`, les circuits non prioritaires basculent automatiquement en mode secours ou panne, permettant au joueur de **descendre en FPS réparer ou rediriger le générateur de sa propre colonie** !

---

## 4. Contrat logiciel (`src/spee/core/citybuilder-catalog.mjs`)
```text
StructureProfile {id, category, name, fidelity('1TO1_DERIVED'|'NEAR_1TO1'), cellsW, cellsD,
                  tier(1..5), fpsInterior:boolean, flows:{energy, oxygen, water, thermal, network},
                  housing, costCredits}
ColonyGridState  {id, tier, gridUnitM:5, structures:[{instanceId, profileId, kit, gx, gz, enabled}],
                  civilCredits}
```

## 5. Prompts addenda (`CBK174-01` à `CBK174-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `BLD167`, `CB133` et `CON48`.

| ID | Objet | Preuve attendue |
|---|---|---|
| CBK174-01 | Registre ESM exhaustif des `65` profils `CB-*-*` (10 catégories, grille `5 m`) | Test compte exact `65` + 0 ID dupliqué |
| CBK174-02 | Validation de placement sur grille `5 m × 5 m` (non-chevauchement & bornes) | Tests rejet chevauchement et coordonnées invalides |
| CBK174-03 | Verrou de paliers de colonie `P1–P5` (déblocage progressif organique) | Tests refus bâtiment P4 sur colonie P1 |
| CBK174-04 | Modificateurs des 3 kits (`wy`, `seegson`, `frontier`) sur coût et maintenance | Tests calculs déterministes par kit |
| CBK174-05 | Bilan agrégé 5 flux (`energy`, `oxygen`, `water`, `thermal`, `network`) + logements | Tests surplus/déficit et désactivation bâtiment |
| CBK174-06 | Séparation comptable stricte : construction payée en `civilCredits` uniquement | Tests solde insuffisant rejeté |
| CBK174-07 | Pont `buildColonyCompartmentNetwork()` reliant le City Builder à `compartments.mjs` | Tests panne `energy < 0` -> `emergency`/`dark` |
| CBK174-08 | Modificateur *Processeur atmosphérique* (`CB-SUP-06`) sur terraformation ([V106](SPEE_USCM_V106_TERRAFORMAGE.md)) | Tests progression pression/O₂ planétaire |
| CBK174-09 | Modificateur *Pluie acide* / *Tempête EMP* sur maintenance et bouclier kit WY | Tests usure différentielle WY vs Seegson |
| CBK174-10 | Raccordement console RTS incarnée (Pont A `VESTA-6` & `CB-ADM-01`) | Tests consultation/placement depuis terminal |
| CBK174-11 | Persistance atomique du plan de colonie (`version: 1`) | Tests roundtrip JSON complet |
| CBK174-12 | QA croisée construction -> visite FPS du bâtiment posé (zéro téléportation) | Continuité emprise 5 m et collision |

## 6. Limites
- Les valeurs numériques de coûts en `civilCredits` et de bilans de flux sont des classes d'équilibrage **[ORIGINAL/SPEE]** révisables après playtest ; aucune donnée économique n'est prétendue canonique.
