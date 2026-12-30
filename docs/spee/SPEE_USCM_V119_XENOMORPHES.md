# V119 — Castes xénomorphes et ruches — USCM : THE PERPETUAL CONQUEST
V68 relue; appliquer V08/V40/V77/V82/V83/V85. Aucun nouveau dépouillement primaire. Candidats documentaires non certifiés:
## BIO68-01 — Films classiques
Cibles à vérifier : Big Chap, Warrior, Runner, Queen, facehugger, chestburster, œuf, Newborn, reine clonée.
## BIO68-02 — Prélogie et Romulus
Cibles à vérifier : Hammerpede, Trilobite, Deacon, Neomorph, Bloodburster, Scorched, Offspring, cocon.
## BIO68-03 — Alien Earth
Cibles à vérifier : Fly, Ticks, Eye Midge, Orchid, xénomorphes.
## BIO68-04 — Colonial Marines
Cibles à vérifier : Boiler, Crusher, Lurker, Raven, Spitter.
## BIO68-05 — Fireteam Elite
Cibles à vérifier : Burster, Crusher, Drone, Praetorian, Prowler, Spitter, Warrior.
## BIO68-06 — Pathogen
Cibles à vérifier : Blight, Brute, Husk, Popper, Queen, Runner, Stalker.
## BIO68-07 — Dark Descent et Infestation
Cibles à vérifier : Titan Ovomorph, Titan Xenomorph, Jockey Alien, hybride de Phobos.
## BIO68-08 — Comics et romans
Cibles à vérifier : Queen Mother, Red Queen Mother, Rogue/King, Necromorph, Rat-X.
## BIO68-09 — RPG et faune
Cibles à vérifier : Adjutor, Archdeacon, Empress, Harvesters, Naiad, Lion Worms, Swarm.
## BIO68-10 — Kenner et variantes licenciées
Cibles à vérifier : Gorilla, Mantis, Scorpion, Snake, Queen Facehugger.
## BIO68-11 — AVP et jeux anciens
Cibles à vérifier : Predalien, Carrier, Ravager, variantes arcade et Extinction.
## BIO68-12 — Faune et organismes secondaires
Cibles à vérifier : Drukathi, Giffs, centipèdes, Fire spites, Floaters, Kalisk.
## Contrat biologique
## Taxonomie
Séparer SpeciesRef, CasteRef, LifeStageRef, HostRef, NamedIndividual, MutationRef, MediaVariant, ContinuityRef. Ne pas confondre surnom, caste, stade, individu et variante cosmétique. Films: egg, facehugger, chestburster, adulte, reine, runner; préquelles et hybrides distincts, pas automatiquement Xenomorph XX121. Jeux et comics: profils par œuvre, aucune fusion automatique des statistiques. Kenner/licenciés en continuité séparée.
## Anatomie et production
Fiche par identité: silhouette multi-vues, crâne, mâchoires, membres, queue, posture, matériaux, échelle attestée, locomotion et animations observées. Sprites 2D et modèles 3D distincts, rig, collision, sockets, LOD, VFX/SFX sourcés. Variantes d'hôte uniquement attestées ou ORIGINAL. Droits et revue humaine avant certification.
## Cycle fictif et simulation
États narratifs egg/facehugger/chestburster/adulte selon continuité, transitions abstraites de jeu, sans procédure biologique réelle. HiveState {id,continuity,siteId,cohorts,individualIds,revision}; OrganismInstance {id,refId,stage,siteId,hiveId,state}; EncounterEvent {id,seed,ruleVersion,outcome}. Population bornée, identités uniques, transitions atomiques, événements idempotents, sauvegarde. Ruches persistantes, croissance abstraite selon scénario, pas de génération infinie; simulation agrégée distante, matérialisation sans duplication. Comportements par œuvre, menace rare Isolation vs hordes Fireteam vs opérations persistantes Dark Descent.
## Prompts
XEN119-01 sources; 02 taxonomie; 03 films classiques; 04 préquelles/hybrides; 05 jeux; 06 comics/romans; 07 licenciés/AVP; 08 anatomie/rig; 09 animations/audio/VFX; 10 cycles fictifs; 11 ruches/persistance; 12 QA. Addenda BIO68/BIO/HIV/ANI/2D82/3D83/CERT85; pas nouveaux tickets V99/V115. Tests identité, continuité, transition unique, population bornée, sauvegarde, LOD, non-régression 2D. Aucun asset/runtime/test/merge/déploiement.
