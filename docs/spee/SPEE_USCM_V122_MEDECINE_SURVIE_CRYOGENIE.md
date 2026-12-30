# V122 — Médecine, survie, cryogénie et bio-confinement — USCM : THE PERPETUAL CONQUEST

Statut : addendum documentaire (`UNASSESSED`), conçu pour combler l'absence signalée de l'annexe V122 entre [V121](SPEE_USCM_V121_SYNTHETIQUES_IA.md) et [V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md). Aucun nouveau dépouillement primaire ni test runtime exécuté ; cet addendum reste hors du snapshot gelé [V135](SPEE_USCM_V135_REGISTRE_PRODUCTION.md) (720 IDs) jusqu'à qualification lors d'A01.

Règles d'épistémologie utilisées dans les annexes V122 et V146–V152 :
- **[ATTESTÉ]** : fait présent de manière établie dans les œuvres majeures de la franchise ou dans le dépôt ; l'identifiant de scène/édition exact reste à consigner lors d'H01.
- **[UE/RPG]** : élément issu de l'univers étendu (romans, comics, jeux vidéo, *Alien RPG* / *Colonial Marines Operations Manual*), valable uniquement dans la continuité correspondante.
- **[ORIGINAL/SPEE]** : adaptation de gameplay ou contenu original créé pour *USCM : The Perpetual Conquest*.
- **[À VÉRIFIER]** : désignation, date, dimension ou source exacte à confirmer sur document primaire (dont `Alien_Base` via H01).

Sécurité et fiction : toutes les mécaniques médicales, chimiques, cryogéniques et de quarantaine décrites ci-dessous sont exclusivement fictives et abstraites. Aucune procédure médicale, biologique ou de confinement réelle n'est fournie ni visée.

## 1. Sources et continuités à rapprocher
Références de la franchise : *Alien* (1979), *Aliens* (1986), *Alien³* (1992), *Alien: Resurrection* (1997), *Prometheus* (2012), *Alien: Covenant* (2017), *Alien: Romulus* (2024), *Alien: Earth* (série — périmètre à qualifier), *Alien: Isolation* (2014), *Aliens: Fireteam Elite* (2021), *Aliens: Dark Descent* (2023), *Alien: Blackout* (2019), *Colonial Marines Technical Manual* et *Alien RPG*. Complète [V04](SPEE_USCM_V04_CARRIERE.md), [V13](SPEE_USCM_V13_CONSTRUCTION.md), [V17](SPEE_USCM_V17_CREW_COMPANIONS.md), [V71](SPEE_USCM_V71_EQUIPEMENTS_1TO1.md), [V72](SPEE_USCM_V72_TECHNOLOGIES_1TO1.md), [V104](SPEE_USCM_V104_POPULATION.md) et [V108](SPEE_USCM_V108_DEFENSE_CRISES.md).

## 2. Cryogénie et hypersommeil (Cryostasis)
Dans la franchise Alien, le voyage interstellaire repose sur le maintien des équipages en hypersommeil pour traverser de longues durées de transit et limiter la consommation des systèmes de bord (**[ATTESTÉ]**).

- **Caissons d'hypersommeil** : modèles visuellement distincts selon fabricant, vaisseau et époque (*Nostromo*, *Sulaco*, *Prometheus*, *Covenant*, *Corbelan IV*, *Torrens*, *Otago*, *Endeavor* ; désignations commerciales et fabricants exacts **[À VÉRIFIER]**). Les rangées automatisées de type *Sulaco* s'ouvrent de concert à la mise en orbite (**[ATTESTÉ]**).
- **Effets de réveil** : désorientation passagère, déshydratation, frissons, nausées, raideur musculaire et amnésie contextuelle sur les événements survenus pendant le sommeil (**[ATTESTÉ]**). En jeu **[ORIGINAL/SPEE]**, ces effets se traduisent par une séquence de réveil courte et configurable (jamais punitive de manière bloquante) et un décalage informationnel : une relève qui sort de cryostase lit des rapports datés.
- **Risques narratifs** : panne d'alimentation d'une baie, dérive d'orbite, écourte ou prolongation anormale du sommeil, évacuation d'urgence en caisson (**[ATTESTÉ]** sur *Alien³* / *Covenant* / *Romulus*, exactitude des causes et durées par œuvre **[À VÉRIFIER]**). Dans le gameplay, la durée maximale sans maintenance et les effets de long séjour sont des paramètres **[ORIGINAL/SPEE]** et non des données canon.
- **Cryo-logistique** : distinction entre un caisson attribué à une identité persistante (`CryoPodState`), l'alimentation électrique du compartiment ([V34](SPEE_USCM_V34_COMPARTMENTS.md)) et l'état vital du passager ([V36](SPEE_USCM_V36_VITALS.md)). Aucune duplication d'équipage lors d'un réveil, d'un transfert de vaisseau ou d'une reprise de sauvegarde.

## 3. Médecine fictive, infirmeries et MedPods
- **Dispositifs automatisés** : le module chirurgical automatisé vu dans *Prometheus* (souvent désigné sous la référence *MedPod* ; désignation commerciale exacte et capacités par modèle **[À VÉRIFIER]**) est un équipement corporatif rare et coûteux, parfois calibré pour un profil précis. Il ne doit pas être banalisé dans chaque avant-poste colonial.
- **Infirmeries coloniales et militaires** : lits de soin, scanners de diagnostic fictifs, monitoring de signes vitaux, table d'examen, réserves de consommables abstraits, salle d'isolement et laboratoire médical (**[ATTESTÉ]** : *Nostromo*, *Sulaco*, *Sevastopol* / *San Cristobal*, *Fiorina 161*, *Hadley's Hope* ; inventaire exact par scène **[À VÉRIFIER]**).
- **Médecine de terrain USCM** : le médecin d'escouade (*Doc* / *Corpsman*) intervient avec des kits fictifs abstraits : stabilisation, pansement compressif fictif, attelle, analgésique générique, recharge d'oxygène et extraction vers l'infirmerie (**[ORIGINAL/SPEE]** aligné sur [V12](SPEE_USCM_V12_COMBAT.md) et [V116](SPEE_USCM_V116_ORGANISATION_USCM.md)). Les médicaments et marques de jeu (*Dark Descent*, *Fireteam Elite*, *Alien RPG*) restent séparés par continuité (**[À VÉRIFIER]**).
- **Blessures localisées et séquelles** : en cohérence avec [V36](SPEE_USCM_V36_VITALS.md) et [V142](SPEE_USCM_V142_MARINE_MODULAIRE.md), six zones corporelles suivent l'état fonctionnel (sain, contusionné, blessé, critique, immobilisé). Les traumatismes graves entraînent indisponibilité, convalescence en infirmerie, cicatrice persistante facultative ou remplacement par prothèse fictive cosmétique/fonctionnelle (**[ORIGINAL/SPEE]**).
- **Détection de gestation parasitaire** : dans la franchise, l'imagerie médicale et les capteurs dédiés jouent un rôle dramatique majeur (*Alien*, *Prometheus*, *Alien: Resurrection* — **[ATTESTÉ]**). En jeu, l'examen reste un diagnostic narratif et abstrait, déclenchant un choix de quarantaine, d'observation ou de transfert, sans description médicale réelle ni séquence graphique non filtrable (réglage accessibilité/gore [V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md)).

## 4. Support vital, combinaisons EVA et environnements létaux
- **Paramètres de compartiment et d'extérieur** : pression atmosphérique, fraction respirable (O₂), présence de gaz toxiques ou irritants, température, humidité, radiation, gravité et visibilité particulaire (**[ORIGINAL/SPEE]** raccordé à [V35](SPEE_USCM_V35_ATMOSPHERE.md) et [V106](SPEE_USCM_V106_TERRAFORMAGE.md)).
- **Combinaisons EVA et industrielles** : scaphandre de sortie spatiale, combinaison de surface pressurisée, tenue de maintenance industrielle, scaphandre de plongée/abyssal pour mondes océaniques ou atmosphères denses (**[ATTESTÉ]** : combinaisons *Nostromo*, *Prometheus*, *Covenant*, *Romulus* ; variantes industrielles et coloniales **[À VÉRIFIER]**). Intégrité de visière, réserve d'air, batterie thermique, éclairage frontal et radio courte portée sont liés à la même instance d'équipement ([V117](SPEE_USCM_V117_ARMES_EQUIPEMENTS.md)).
- **Décompression et brèches** : perte de pression progressive selon le volume du compartiment et le statut des portes/sas étanches. La fermeture automatique ou manuelle d'une cloison protège les ponts adjacents, au risque d'isoler un PNJ ou un objectif (**[ORIGINAL/SPEE]**, cohérent avec *Alien* et *Alien: Isolation*).

## 5. Quarantaine, décontamination et éthique de commandement
La règle de quarantaine constitue un pilier dramaturgique d'*Alien* (1979) : le refus initial d'ouvrir le sas par Ellen Ripley face à la pression de l'équipage et à l'intervention d'Ash (**[ATTESTÉ]**).

- **Chaîne de protocole fictive** : détection d'anomalie biologique ou chimique -> alerte de niveau (`WATCH`, `ISOLATION`, `LOCKDOWN`, `DECON`) -> sas de transition -> cycle de décontamination abstrait -> revue par officier médical ou autorité habilitée -> levée ou maintien (**[ORIGINAL/SPEE]**).
- **Conflit d'autorité** : l'officier médical, le commandant de mission, le représentant corporatif et l'IA embarquée peuvent disposer de priorités divergentes (secours immédiat vs protection de l'équipage vs préservation d'un échantillon selon directive spéciale — voir [V147](SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md)). Le joueur choisit et assume la conséquence journalisée.
- **Sécurité face au sang moléculaire acide** : contact traité comme risque environnemental et de coque (brèche, court-circuit, dommage de zone temporaire). La neutralisation ou l'évitement repose sur la distance, l'équipement fictif et le contrôle de compartiment (**[ORIGINAL/SPEE]**).
- **Pathogène noir (`A0-3959X.91-15`)** : dans les continuités *Prometheus*, *Covenant*, *Romulus* et *Fireteam Elite* (Pathogen), la contamination suit un profil distinct du cycle XX121 classique (voir [V149](SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md)). Le jeu traite toute exposition par des jauges et états fictifs de confinement, jamais comme une procédure biologique réelle.

## 6. Stress, panique, fatigue et santé mentale de l'escouade
Inspiré par *Aliens* (1986), *Alien RPG* (mécanique de *Stress / Panic* — **[UE/RPG]**) et *Aliens: Dark Descent* (gestion de la pression psychologique et du repos — **[UE/RPG]**) :
- **Facteurs de charge** : isolement, obscurité, signal positif au détecteur de mouvement, perte d'un coéquipier, manque de sommeil après cryostase, dépressurisation, proximité d'un nid, ordres contradictoires.
- **Réponses simulées** : nervosité (bruits parasites, respiration accélérée), tremblement léger de visée, hésitation, retrait vers la lumière, besoin de repos au hub. Les états de panique sévère restent lisibles, récupérables par le repos, le soutien d'escouade ou le retour au vaisseau (**[ORIGINAL/SPEE]**).
- **Évitement des clichés et dignité** : aucun stéréotype clinique réel ; la mécanique reflète la tension narrative d'horreur de survie et l'endurance opérationnelle d'un équipage épuisé. Les joueurs disposent d'options d'accessibilité pour limiter les effets visuels/sonores de stress (acouphènes, vignettage, secousses — [V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md) / [V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md)).

## 7. Contrats de données proposés
```text
CryoPodState       {id, shipId, compartmentId, occupantId|null, status, powerState, integrity, revision}
MedicalProfile     {actorId, bloodTypeTag|null, baselineVitals, allergiesTag|null, prostheticRefs, historyIds}
InjuryRecord       {id, actorId, region, severity, status, sourceTag, treatmentState, inflictedTick, resolvedTick|null}
AtmosphereExposure {actorId, compartmentId|siteId, o2State, pressureState, hazardTag, suitId|null, tick}
DecontaminationEvt {id, airlockId, actorIds, itemIds, triggerTag, decisionBy, result, tick}
QuarantineOrder    {id, siteId, scopeCompartments, authorityRef, directiveRef|null, state, issuedTick, expiresTick|null}
StressState        {actorId, level, fatigue, morale, triggersWindow, recoveryRate, lastTick}
```
Invariants :
- Identité unique d'occupant par caisson de cryostase ; réveil atomique et libération explicite du caisson.
- Une blessure ne peut pas être soignée deux fois ni consommée deux fois depuis l'inventaire médical.
- Une quarantaine bloque les transferts logistiques et humains non autorisés, sauf dérogation explicite journalisée avec autorité compétente.
- Les calculs de support vital et de stress restent déterministes, bornés et indépendants du framerate et du culling graphique.
- Compatibilité et séparation stricte vis-à-vis de la sauvegarde 2D (`save.js`) : aucune clé partagée.

## 8. Prompts addenda (`MED122-01` à `MED122-12`)
Ces 12 entrées sont des addenda documentaires (`UNASSESSED`, hors snapshot gelé V135 de 720 IDs) à rattacher aux familles `V04` / `V17` / `V35` / `V36` / `TEC72-03` / `TEC72-04` / `TEC72-08` / `TEC72-09` / `EQ71-08` / `EQ71-10` / `PRP73-08` / `CERT85` après audit A01.

| ID | Objet | Preuve attendue |
|---|---|---|
| MED122-01 | Audit sources cryogénie et médecine par œuvre/édition | Matrice provenance, droits, lacunes explicites |
| MED122-02 | Caissons d'hypersommeil, séquences de réveil et pannes | Schéma `CryoPodState`, tests occupation unique et coupure courant |
| MED122-03 | Infirmeries, MedPods et séparation rareté corporative/USCM | Fiches par lieu (*Nostromo*, *Sulaco*, *Prometheus*, *Sevastopol*, *Fiorina*) |
| MED122-04 | Médecine de terrain, kits abstraits et convalescence | Cycle blessure -> soin -> infirmerie sans duplication de stock |
| MED122-05 | Blessures localisées (6 zones) et prothèses fictives | Couplage vérifié [V36](SPEE_USCM_V36_VITALS.md) / [V142](SPEE_USCM_V142_MARINE_MODULAIRE.md) |
| MED122-06 | Support vital, pression, gaz toxiques et décompression | Tests brèche, fermeture sas, isolement compartiment [V35](SPEE_USCM_V35_ATMOSPHERE.md) |
| MED122-07 | Combinaisons EVA, industrielles et scaphandres spéciaux | Contrats d'équipement, visière, air, thermique, transitions sas |
| MED122-08 | Protocole de quarantaine, décontamination et conflits d'autorité | Tests refus d'ouverture, dérogation journalisée, sas bloqué |
| MED122-09 | Confinement fictif du sang acide et du pathogène `A0-3959X.91-15` | Règles abstraites de zone, séparation stricte XX121 / Pathogène |
| MED122-10 | Stress, panique, fatigue et repos au hub | Modèle borné, récupération, absence d'impact d'apparence cosmétique |
| MED122-11 | Accessibilité (gore, flashs, acouphènes, sous-titres) et UI médicale | Tests options [V123](SPEE_USCM_V123_INTERFACES_TERMINAUX.md) / [V124](SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md) |
| MED122-12 | Persistance, reprise en quarantaine/cryo et non-régression 2D | Roundtrip sauvegarde, aucun doublon, isolation totale Tantalus 2D |

## 9. Limites
- Aucune fiche primaire de *Prometheus*, *Alien: Isolation*, *Alien: Earth* ou *Alien RPG* n'a été relue durant cette passe ; les références commerciales précises (numéros de modèles MedPod, dénominations pharmaceutiques) restent **[À VÉRIFIER]**.
- Aucun code (`src/spee/core/vitals.mjs`, `atmosphere.mjs`, `compartments.mjs`) n'a été modifié ; les écarts entre ces contrats cibles et les prototypes actuels doivent être mesurés lors d'A01.
- Aucun merge ni déploiement autorisé par ce document.
