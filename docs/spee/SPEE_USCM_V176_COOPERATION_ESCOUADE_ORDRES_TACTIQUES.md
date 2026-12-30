# V176 — Coopération escouade IA / multijoueur, ordres tactiques USCM, stress individuel & répliques d'équipage — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Approfondit [V17](SPEE_USCM_V17_CREW_COMPANIONS.md), [V37](SPEE_USCM_V37_SQUAD.md), [V153](SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md) et [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md) autour de la **doctrine de fireteam USCM** (4 membres en solo assisté IA ou coop 2–4 joueurs), implémentée dans [`src/spee/core/squad.mjs`](../../src/spee/core/squad.mjs) et validée par [`scripts/verify-spee-squad-tactics-v176.mjs`](../../scripts/verify-spee-squad-tactics-v176.mjs).

Légende : `[ATTESTÉ]` (doctrine *Aliens* / USCM) · `[UE/RPG]` (système stress *Alien RPG*) · `[ORIGINAL/SPEE]` (raccord technique au plus proche du 1:1) · `[À VÉRIFIER]`.

---

## 1. Ordres tactiques de fireteam USCM (1:1 doctrine *Aliens*) `[ATTESTÉ]`
En complément des ordres de base (`follow`, `hold`, `move`, `regroup`, `evacuate`), le chef d'escouade dispose de **5 ordres tactiques contextuels** cohérents avec la gestion d'information, de lumière et d'extraction ([V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md), [V172](SPEE_USCM_V172_MOTEUR_QUETES_MISSIONS_DYNAMIQUES.md)) :

| Ordre tactique | ID runtime | Cible / Précondition | Effet gameplay & lore |
|---|---|---|---|
| **Couvrir l'arrière** | `cover_rear` | Arc arrière `180°` | Un Marine surveille le secteur traversé au *M314* / lampe pour prévenir une embuscade de Traqueur par les conduits |
| **Souder ce sas** | `weld_airlock` | Portail identifié + `welderFuel` | Un technicien ou équipier scelle une porte pendant que le reste de l'escouade le couvre (vulnérable pendant la soudure) |
| **Poser tourelle *UA 571-C*** | `deploy_turret` | Position couloir + tourelle disponible | Déploie un trépied *UA 571-C* (munitions strictes ; rappel : un Traqueur adaptatif finit par contourner [V175](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md)) |
| **Escorter un civil** | `escort_civilian` | ID civil vulnérable | Forme un écran mobile autour d'un colon ou scientifique, adapte la cadence et protège les non-combattants |
| **Tenir la zone d'extraction (LZ)** | `hold_lz` | Pad *UD-4L* + phase `pressured_extraction` | Périmètre défensif à 360° jusqu'au toucher du *Dropship*, discipline de munitions et repli séquentiel |

---

## 2. Stress individuel, panique humaine & calme synthétique `[UE/RPG]` / `[ATTESTÉ]`
Inspiré de la tension psychologique d'*Aliens* (*Hudson*) et de la mécanique de stress *Alien RPG* :
- **Échelle de stress individuel (`0..100`)** par membre :
  - `0..39` -> **`steady`** (précision nominale, obéissance immédiate).
  - `40..74` -> **`shaken`** (respiration haletante, répliques tendues, temps de soudure/rechargement légèrement rallongé).
  - `75..100` -> **`panicked`** (peut refuser une avance isolée dans le noir ou vider une rafale de suppression ; jamais de tir ami involontaire punitif en coop).
- **Facteurs d'escalade** : proximité d'un prédateur, secteur `dark` sans torche, brouillage EMP du *M314*, perte d'un équipier, compte à rebours `pressured_extraction`.
- **Facteurs d'apaisement** : présence d'un leader calme (**Sgt. Henrik Lindholm** -> réduction active du gain de stress `×0.65`), secteur sécurisé/éclairé (`S1`/`S6`, Hub `VESTA-6`), soins du **Dr. Hélène Marceau** ([V122](SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md)).
- **Immunité synthétique (`synthetic: true`)** : **`ALDEN-3`** conserve strictement **`stress = 0`** (`steady`) en toute circonstance — utile pour souder un sas sous pression ou tenir un terminal pendant une panique humaine, sans le transformer en super-soldat invincible ([V154](SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md)).

---

## 3. Répliques réactives d'équipage (cast original zéro collision [V163](SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md))
Déclenchées par des événements réels de simulation (jamais de bavardage gratuit qui casse le silence horrifique) :
- `emp_jam` : *« Le M314 est plein de neige — passez à la lumière directe et serrez les angles. »* (`Lindholm`) / *« Interférence électromagnétique confirmée. Mes capteurs optiques restent opérationnels. »* (`ALDEN-3`).
- `stalker_vent` : *« Mouvement au-dessus des gaines. Ne restez pas sous les grilles. »* (`Zielinski`).
- `door_welded` : *« Sas scellé. Ça ne le retiendra pas s'il trouve un conduit. »* (`Mensah`).
- `extraction_countdown` : *« Fenêtre *Petrel-1* ouverte ! Tout le monde vers le pad, personne derrière ! »* (`Deshmukh` / `Lindholm`).

---

## 4. Contrat coop IA / multijoueur (`src/spee/core/squad.mjs`)
```text
TacticalOrder   {type('cover_rear'|'weld_airlock'|'deploy_turret'|'escort_civilian'|'hold_lz'),
                 assigneeId|null, targetId|null, position[3]|null}
MemberPsychology{stress:0..100, stressState('steady'|'shaken'|'panicked'), synthetic:boolean,
                 leadershipBonus:boolean}
CalloutEvent    {memberId, memberName, trigger, text}
```
Règle coop multijoueur : si un second joueur rejoint un emplacement d'escouade, il remplace le contrôle IA du membre sans dupliquer l'inventaire ni casser l'état de mission (`single-authority`).

## 5. Prompts addenda (`SQD176-01` à `SQD176-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `CREW17`, `SQD37`, `MIL153` et `SLC163`.

| ID | Objet | Preuve attendue |
|---|---|---|
| SQD176-01 | 5 ordres tactiques USCM (`cover_rear`, `weld_airlock`, `deploy_turret`, `escort_civilian`, `hold_lz`) | Tests validation et assignation dans `squad.mjs` |
| SQD176-02 | Machine de stress individuel (`steady`/`shaken`/`panicked`) et modificateur leader (`Lindholm`) | Tests escalade et atténuation leader |
| SQD176-03 | Immunité stress synthétique (`ALDEN-3`, `synthetic: true` -> `stress === 0`) | Test stabilité sous terreur extrême |
| SQD176-04 | Refus d'ordre isolé en `panicked` + récupération en secteur sûr / médical | Tests transition état et reprise contrôle |
| SQD176-05 | Générateur borné de répliques réactives (`triggerCallout`) sans spam sonore | Tests 1 réplique pertinente par événement |
| SQD176-06 | Coordination soudure sous couverture (1 technicien soude, 2 couvrent) | Tests complétion coordonnée |
| SQD176-07 | Déploiement de tourelle *UA 571-C* par ordre d'escouade et partage munitions | Tests consommation stricte sans duplication |
| SQD176-08 | Escorte physique de civils vulnérables (cadence adaptée, protection enfants non combattants) | Tests chemin complet sans blocage PNJ |
| SQD176-09 | Périmètre `hold_lz` couplé à `pressured_extraction` ([V172](SPEE_USCM_V172_MOTEUR_QUETES_MISSIONS_DYNAMIQUES.md)) | Tests embarquement séquentiel complet |
| SQD176-10 | Contrat de prise de relais coop joueur <-> IA sur un slot d'escouade | Tests transfert autorité sans perte d'état |
| SQD176-11 | Persistance atomique du stress, des ordres et des blessures d'escouade | Tests roundtrip JSON complet |
| SQD176-12 | QA croisée 6 secteurs avec escouade 4 membres + Traqueur adaptatif | Zéro régression sur `verify-spee-squad-v37.mjs` |

## 6. Limites
- Le multijoueur réseau temps réel (transport WebRTC/WebSocket et réconciliation) reste hors périmètre du prototype local `docs/spee-uscm-foundation` ; seule l'autorité logique déterministe d'escouade est implémentée ici.
