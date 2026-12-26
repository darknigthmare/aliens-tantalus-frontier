# V153 — Doctrine militaire USCM, arsenal fictif et véhicules tactiques — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), hors snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs). Approfondit [V04](SPEE_USCM_V04_CARRIERE.md), [V05](SPEE_USCM_V05_EQUIPMENT.md), [V11](SPEE_USCM_V11_VEHICLES.md), [V70](SPEE_USCM_V70_VEHICULES_1TO1.md), [V71](SPEE_USCM_V71_EQUIPEMENTS_1TO1.md), [V116](SPEE_USCM_V116_ORGANISATION_USCM.md), [V117](SPEE_USCM_V117_ARMES_EQUIPEMENTS.md) et [V118](SPEE_USCM_V118_VEHICULES.md).

Légende : **[ATTESTÉ]** · **[UE/RPG]** · **[ORIGINAL/SPEE]** · **[À VÉRIFIER]**.
Sécurité et fiction : toutes les armes, protections, doctrines et véhicules ci-dessous sont exclusivement fictifs et abstraits (représentation audiovisuelle et règles de jeu locales, jamais déclarées canon ; aucun procédé de fabrication ou balistique réelle).

## 1. Doctrine opérationnelle USCM (*United States Colonial Marine Corps*)
L'USCM d'*Aliens* (1986), du *Colonial Marines Technical Manual* et d'*Alien RPG: Colonial Marines Operations Manual* n'est pas une armée futuriste omnipotente : c'est une force expéditionnaire de projection rapide, souvent sous-effectif sur la Frontière, dépendante de liaisons orbitales fragiles et d'un matériel robuste mais daté (**[ATTESTÉ]** / **[UE/RPG]**).

- **Architecture d'unité de combat** (**[UE/RPG]**, composition exacte par édition **[À VÉRIFIER]**) :
  - **Fireteam** : cellule élémentaire de 2 à 4 Marines (traditionnellement divisée en équipe *Rifle* et équipe *Gun / Smartgun* selon *CMTM* **[À VÉRIFIER]** ; adaptée à 3 Marines dans *Fireteam Elite*).
  - **Squad (Escouade)** : 2 fireteams + chef d'escouade (sergent) + véhicule d'appui (*M577 APC*) et opérateur/conducteur.
  - **Platoon / Section & Company** : échelons de commandement embarqués sur croiseur de classe *Conestoga* ou affectés à une garnison régionale.
- **Chaîne de commandement et failles narratives** : l'officier commande fréquemment depuis le poste tactique du *M577 APC* via les caméras de casque et moniteurs biométriques (**[ATTESTÉ]** : lieutenant Gorman dans *Aliens*), tandis que le sous-officier mène le terrain (sergent Apone, caporal Hicks). Un officier inexpérimenté ou des ordres contradictoires venus de la Compagnie créent une friction dramatique authentique.
- **Doctrine d'insertion orbitale (« *Combat Drop* »)** : lancement d'une navette *UD-4L Cheyenne* depuis la soute ventrale du croiseur, entrée atmosphérique à forte contrainte, largage de l'*APC*, maintien de la navette en attente/extraction. Une perte du dropship transforme immédiatement la mission en survie et recherche d'extraction secondaire (**[ATTESTÉ]**).
- **Raccord prototype actuel** : [squad.mjs](../../src/spee/core/squad.mjs) propose déjà 7 kits (`gunner`, `demolisher`, `technician`, `doc`, `recon`, `phalanx`, `lancer`), 3 formations (`column`, `line`, `wedge`), `readiness()` (`averageMobility`, `averageStress`) et `evacuate()`. La doctrine complète ajoute la séparation **grade / poste / qualification / kit** ([V116](SPEE_USCM_V116_ORGANISATION_USCM.md)).

## 2. Arsenal fictif emblématique par époque et rôle tactique
Règle absolue : aucune fusion automatique de statistiques entre *Aliens*, *Isolation*, *Fireteam Elite*, *Dark Descent* et *Romulus* ; chaque profil porte `continuityId`, `epochRange` et `evidenceStatus`.

| Équipement fictif | Rôle ludique & identité visuelle | Époque / Continuité | Points **[À VÉRIFIER]** |
|---|---|---|---|
| **M41A Pulse Rifle** | Fusil d'assaut standard USCM : silhouette carénée olive/métal, compteur numérique LED rouge, lance-grenades sous-canon, sonorité sèche emblématique | *Aliens* (2179+) **[ATTESTÉ]** | Variantes *Mk2*, *M41A2*, *M41E2* par jeu/RPG |
| **M56 Smartgun** | Arme d'appui lourd portée sur harnais articulé avec viseur de suivi de mouvement ; encombrement fort, gestion du champ de tir et des munitions | *Aliens* (2179+) **[ATTESTÉ]** | Variantes *M56A2* et règles de batterie/ciblage |
| **M240 Incinerator Unit** | Lance-flammes tactique : dissuasion des Xénomorphes, dégagement de résine/œufs, mais risque d'incendie et de consommation d'O₂ en milieu confiné | *Aliens* / *Isolation* (modèle industriel distinct) **[ATTESTÉ]** | Distinction modèle militaire *M240* vs bricolé/industriel *Sevastopol* |
| **M37A2 Pump Shotgun** / **M4A3 / VP70** | Armes de secours compactes pour couloirs étroits et secours quand le réacteur ou le manque de munitions interdit les rafales | *Aliens* / **[UE/RPG]** **[ATTESTÉ]** | Désignations exactes par œuvre/édition |
| **UA 571-C Automated Sentry Gun** | Tourelle déployable autonome pour verrouiller un couloir ou couvrir un repli ; compteur de munitions qui décroît sous pression dramatique | *Aliens* (*Special Edition* **[ATTESTÉ]**), *Dark Descent*, *Fireteam* | Variantes *571-D* et règles de déploiement |
| **M314 Motion Tracker** | Détecteur de mouvement portatif à écran monochrome et bip croissant ; identifie le mouvement, jamais les menaces immobiles (voir [V157](SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md)) | *Aliens* / *Isolation* (version antérieure distincte) **[ATTESTÉ]** | Modèles par époque (*Sevastopol* vs *Sulaco*) |
| **M3 Personal Armor & M10 Helmet** | Armure composite modulaire (marquages personnels au pochoir), casque avec lampe, micro, caméra tactique et capteur biométrique | *Aliens* (2179+) **[ATTESTÉ]** | Variantes environnementales/EVA et marquages autorisés |
| **F44AA Pulse Rifle** | Fusil à assistance de ciblage vu sur *Renaissance Station* | *Alien: Romulus* (~2142) **[ATTESTÉ]** | Nom/variante exacte et isolation chronologique |
| **Outils civils & survie (*Sevastopol*)** | *Maintenance Jack*, *Security Access Tuner*, *Ion Torch / Plasma Torch*, fusées éclairantes, brouilleurs fictifs | *Alien: Isolation* (~2137) **[ATTESTÉ]** | Rôles d'interaction physique sans dérive militaire |
| **Arsenal USM tardif** | Armement distinct de l'ère *USM Auriga* (ex. *Draco Double Burner*, fusils USM) | *Alien: Resurrection* (~2381) **[ATTESTÉ]** | **Verrouillé 2381** ; interdit dans les campagnes 2179 |

## 3. Règle d'environnement critique : le « dilemme du processeur atmosphérique »
Dans *Aliens* (1986), la scène sous l'échangeur thermique du processeur atmosphérique interdit l'usage de munitions explosives/perforantes par risque de rupture du réacteur (**[ATTESTÉ]**). En gameplay **[ORIGINAL/SPEE]**, certains compartiments sensibles portent un indicateur `hazardSensitivity` :
- **Zones à coque fine / sas / réacteurs / conduits cryogéniques** : le tir lourd, les grenades fictives ou la mort d'un Xénomorphe (sang acide) risquent d'ouvrir une brèche, de couper un circuit électrique ([V34](SPEE_USCM_V34_COMPARTMENTS.md)) ou d'enclencher une surcharge d'urgence.
- **Décision tactique du chef d'escouade** : imposer des consignes de tir restrictives, basculer sur armes de secours/outils de soudure, ou accepter un risque environnemental mesuré.

## 4. Chaîne logistique et véhicules tactiques imbriqués
En cohérence avec [V11](SPEE_USCM_V11_VEHICLES.md), [V49](SPEE_USCM_V49_VEHICLES_RUNTIME.md) et [V118](SPEE_USCM_V118_VEHICULES.md), les véhicules ne sont jamais des menus abstraits : ce sont des entités persistantes emboîtées dans un graphe de parentage acyclique (`Croiseur -> Hangar -> Dropship -> APC/Fret -> Marine`).

| Véhicule | Rôle & usage gameplay | Capacités / Contraintes clés | Continuité |
|---|---|---|---|
| **UD-4L Cheyenne** | Dropship tactique de liaison orbite <-> sol | Transporte 1 *M577 APC* ou module cargo + équipage cockpit (pilote + copilote/armement) ; sensible aux tempêtes et pentes d'atterrissage | *Aliens* **[ATTESTÉ]** |
| **UD-4S Skycrane / Cargo Lifter** | Manutention lourde et transport de modules coloniaux | Raccord direct au city builder [V102](SPEE_USCM_V102_CITYBUILDER.md) / [V105](SPEE_USCM_V105_INDUSTRIE.md) pour livrer structures et conteneurs | **[UE/RPG]** / **[À VÉRIFIER]** |
| **M577 Armored Personnel Carrier (APC)** | Transport d'escouade + poste de commandement mobile | Habitacle visitable : poste de conduite, console tactique/biométrique, banquettes escouade, rack matériel, tourelle dorsale escamotable | *Aliens* **[ATTESTÉ]** |
| **P-5000 Powered Work Loader** | Exosquelette industriel de manutention (hangar, cargo, colonie) | Manipulation physique de caisses/conteneurs par sockets ; combat improvisé de dernier recours uniquement en situation critique (référence *Aliens* **[ATTESTÉ]**) | *Aliens* **[ATTESTÉ]** |
| **Véhicules coloniaux & d'exploration** | *Daihotai Tractor*, *RT01*, *Terra-Truck 6×6*, *NR-9 / Prometheus Rovers* | Déplacement de colons, fret minier, reconnaissance géologique ; non blindés par défaut | *Prometheus* / *Aliens* / **[UE/RPG]** **[À VÉRIFIER]** |
| **Blindés lourds & appui UE** | *M570*, *M579*, *M22 Jackson*, *M40 Ridgeway*, *AD-19 Bearcat* | Réservés aux théâtres militaires majeurs ([V114](SPEE_USCM_V114_GUERRE_DYNAMIQUE.md)), jamais banalisés en mission de reconnaissance | **[UE/RPG]** **[À VÉRIFIER]** |

## 5. Personnalisation authentique des Marines
Dans *Aliens*, chaque Marine personnalise son armure M3 (inscriptions, trèfles, cœurs, marquages tactiques, bandana, caméra, cigarettes ou porte-bonheur — **[ATTESTÉ]**) tout en restant immédiatement identifiable dans la silhouette USCM :
- **Cosmétique vs statistiques** : les marquages, camouflages, cicatrices, coiffures et insignes d'unité ne modifient jamais les statistiques ni les habilitations ([V142](SPEE_USCM_V142_MARINE_MODULAIRE.md)).
- **Usure persistante** : traces de boue, suie, givre, éraflures et impacts d'acide fictif s'accumulent en mission et se nettoient/réparent à l'armurerie du hub.

## 6. Contrats proposés
```text
SquadDoctrine     {unitId, echelon(fireteam|squad|platoon), commandLinkState, roe(standard|restricted_reactor|non_lethal), revision}
ArmoryIssue       {id, itemInstanceId, actorId, missionId, condition, ammoCount, checkedOutTick, returnedTick|null}
VehicleNesting    {parentVehicleId, bayId, childVehicleId|cargoLotId, locked, massKg, compatibilityRef}
HazardZoneRule    {compartmentId, sensitivity(none|hull|reactor|cryo), heavyFireRisk, acidBreachRisk}
```

## 7. Prompts addenda (`MIL153-01` à `MIL153-12`)
Addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) rattachables à `USC116`, `EQ117`, `VEH118`, `SQD` et `V142`.

| ID | Objet | Preuve attendue |
|---|---|---|
| MIL153-01 | Vérification primaire structure USCM (*Aliens*, *CMTM*, *CMOM*) | Tableau échelons/effectifs avec sources |
| MIL153-02 | Liaisons tactiques casque-APC (caméras, biométrie, coupure signal) | Contrat UI + test perte liaison |
| MIL153-03 | Fiches comparatives arsenal par époque (`2137` / `2142` / `2179` / `2381`) | Zéro fuite d'arme hors époque |
| MIL153-04 | Comportement ludique *M41A*, *M56*, *M240* et *UA 571-C* (abstrait) | Tests munitions, chauffe/O₂, tourelle déployable |
| MIL153-05 | Règles d'environnement critique (réacteur, coque fine, sas) | Tests consignes de tir restreintes et brèche |
| MIL153-06 | Chaîne de parentage imbriquée *Croiseur -> UD-4L -> M577 -> Marine* | Tests embarquement, transit, débarquement sans doublon |
| MIL153-07 | Intérieur visitable et poste tactique du *M577 APC* | Plan métrique sourcé/estimé, sièges, consoles |
| MIL153-08 | *P-5000 Power Loader* : sockets fret, manutention et contraintes | Tests chargement/déchargement sans duplication |
| MIL153-09 | Véhicules civils/miniers et distinction blindés lourds UE | Fiches par rôle et droits d'accès |
| MIL153-10 | Armurerie physique du hub : dotation, usure, restitution, entretien | Cycle `ArmoryIssue` atomique et reprise |
| MIL153-11 | Marquages personnels armure M3 et séparation cosmétique/stats | Tests presets visuels et usure persistante |
| MIL153-12 | QA croisée escouade, véhicules, sauvegarde et non-régression 2D | Suite complète + isolation Tantalus 2D |

## 8. Limites
- Les numéros exacts de calibres fictifs, cadences, capacités de chargeurs et tonnages de *CMTM* / *Alien RPG* restent **[À VÉRIFIER]** sur source primaire lors d'H01.
- Aucun code (`src/spee/core/squad.mjs`, `combat.mjs`, `vehicles.mjs`) n'a été modifié dans cette passe.
