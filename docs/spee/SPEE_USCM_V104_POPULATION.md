# V104 — Population coloniale — USCM : THE PERPETUAL CONQUEST
Fidélité prioritaire aux références V75 relues (95 notices personnages, 65 synthétiques candidates au snapshot V75, non manquants confirmés). Aucun nouveau dépouillement primaire ici. V101–103, V04, V17, V75, V92, V94–97 obligatoires.
## Références à qualifier
- Aliens : Newt, familles de Hadley's Hope, personnel colonial, Marines Hicks/Hudson/Vasquez/Apone, Bishop. River of Pain : compléter rôles et familles après lecture autorisée.
- Romulus : Rain, Andy, travailleurs de Jackson's Star; costumes, badges, conditions de vie par scène.
- Isolation : Amanda, Samuels, civils de Sevastopol, Working Joes; distinction employés, survivants, sécurité.
- Fireteam Elite : Herrera, Savane, Santos, Ko Feiyan, Shipp, Park Han-jae, Hoenikker; vérifier fonctions et tenues par mission.
- Dark Descent : Hayes, Harper, Pryce; personnels de Lethe à qualifier.
- Alien/Prometheus/Covenant : équipages, techniciens, scientifiques, officiers, Ash/David/Walter; ne pas mélanger époque ou modèles.
## Population originale modulaire
Profils de rôle proposés : administrateur, employé administratif, commerçant, cuisinier, agent entretien, enseignant, soignant, ingénieur, technicien, mineur, raffineur, agriculteur, conducteur, pilote, manutentionnaire, chercheur, cartographe, météorologue, opérateur communications, sécurité civile, Marine, officier, mécanicien naval, logisticien, synthétique de service. Familles et enfants non combattants, protection/évacuation; pas de violence graphique contre enfants. Tenues attestées par œuvre, combinaisons originales étiquetées. Aucun visage/voix réelle sans droits.
## Contrats proposés
Resident {id,identityRef,variantRef,householdId,homeId,jobId,locationId,needs,health,relationships,availability}; Household {id,members,homeId,budget}; JobSlot {id,buildingId,qualification,shift,occupantId}; Routine {id,actorId,activities,priority,interruptions}; Cohort {siteId,role,ageBand,count,needsAggregate,ledgerRef}. IDs uniques, parentage acyclique, affectation atomique. Membres nommés persistants; matérialisation déterministe des cohortes sans duplication; démographie abstraite et configurable, migration via capacité transport/logement. Pas de temps réel obligatoire hors session.
## Vie quotidienne
Cycle sommeil, repas, trajet, travail, pauses, loisirs, achats, entretien, relations, soins; horaires et quarts, météo, accès, pression, énergie, transport et besoins. Priorités urgence > sécurité > besoins vitaux > travail > loisirs. Routines interrompues/reprises, chemin alternatif, attente si service indisponible. Enfants école/loisirs/famille, évacuation prioritaire; aucune affectation militaire. Relations confiance, camaraderie, famille et conflits sociaux abstraits; consentement et limites narratives. Aucun stéréotype de compétence.
## Synthétiques
Distinguer modèle, individu, propriétaire, habilitation, affectation, état, mémoire et maintenance. Working Joe, Bishop, Andy et autres références à qualifier; aucune capacité universelle. Synthétiques originaux par rôle, pas de copie d'individu nommé. Routines service/maintenance, panne et remplacement; autonomie selon modèle et continuité.
## City builder et Marine
Console population: logements, emplois, quarts, services, besoins, moral, migration, budget, alertes, familles et dossiers selon permissions. Marine rencontre mêmes PNJ en FPS/TPS, dialogue, aide, escorte, secours, réquisition autorisée; pas de génération d'un second PNJ pour la vue RTS. Crises: panne, tempête, pénurie, évacuation, disparition, contamination fictive; événements et conséquences persistants.
## Optimisation et QA
Simulation détaillée proche, réduite intermédiaire, cohortes distantes; culling indépendant, pathfinding borné, horaires événementiels, pas de recalcul global par frame. Tests conservation population, logement unique, emploi unique, interruption/reprise, migration, évacuation, synthétique en panne, transition RTS/FPS, sauvegarde et non-régression 2D. Mesures V06 réelles.
## Prompts addenda
POP104-01 sources et rôles; 02 identités/costumes; 03 familles; 04 logements; 05 emplois/quarts; 06 routines/navigation; 07 besoins/services; 08 relations/dialogues; 09 synthétiques; 10 migration/crises; 11 cohortes/optimisation; 12 QA. Chaque lot lire V75/V102, auditer A01/H01, définir API réelle, preuves par variante, fixtures et tests, rapport SHA/écarts. Rattacher CHR75, G01/G02, GP84-09/10, sans modifier automatiquement V99. Aucun runtime, asset, test, merge ou déploiement.
