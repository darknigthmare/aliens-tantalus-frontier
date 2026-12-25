# V85 — Certification AAA et fidélité 1:1
Douze lots de QA proposés, à subdiviser selon identité et variante. Aucun test exécuté dans cette phase documentaire.
## Prompt maître
Lire BIBLE_SPEE_USCM.md, V57, V06, V81–84. Vérifier A01/H01 et les preuves existantes. Pour chaque identité et variante, distinguer provenance, droits, fidélité visuelle, intégration, jouabilité, performance et persistance. Ne pas agréger en score unique masquant un blocage. Tester sur runtime réel, fournir commandes, environnement, SHA, résultats bruts, captures et écarts. Aucun placeholder certifié, aucune preuve inventée. Préserver 2D et DLC. Revue humaine obligatoire pour VERIFIED_1TO1; aucun merge ni déploiement sans autorisation.
## CERT85-01 — Provenance et droits
**Prompt :** appliquer le prompt maître. Identité, variante, œuvre, édition, repère primaire, droits et hash; contrôler export privé. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Aucune certification si référence ou droit nécessaire manque. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-02 — Anatomie et silhouette
**Prompt :** appliquer le prompt maître. Comparer vues disponibles, proportions, articulations, silhouette et détails distinctifs; consigner zones inconnues. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Écarts mesurés selon tolérances justifiées par référence; revue humaine. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-03 — Sprites 2D
**Prompt :** appliquer le prompt maître. Contrôler atlas, alpha, pivots, frames, couches, collisions et rendu historique. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Chargement réel, animations complètes et captures comparatives. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-04 — Modèles 3D et PBR
**Prompt :** appliquer le prompt maître. Valider glTF, unités, axes, normales, UV, textures, rig, LOD et matériaux. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Import réel sans erreur bloquante, comparaison multi-angle et rapport. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-05 — Animations et interactions
**Prompt :** appliquer le prompt maître. Tester transitions, IK, clipping, interruptions, événements et synchronisation. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Pas de duplication événementielle; reprises et états cohérents. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-06 — Architectures et véhicules
**Prompt :** appliquer le prompt maître. Comparer plans attestés, échelles, compartiments, collisions, accès et transports. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Parcours réel, parentage valide; raccords originaux identifiés. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-07 — Audio et VFX
**Prompt :** appliquer le prompt maître. Vérifier sources autorisées, déclenchements, spatialisation, pooling, mixage et accessibilité. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Captures/mesures et options gore/flash; aucun média non autorisé. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-08 — Interfaces
**Prompt :** appliquer le prompt maître. Comparer variantes HUD, CRT, tracker et données runtime; FR/EN, lisibilité et commandes. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Données exactes, navigation clavier/tactile selon profil, alternatives accessibles. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-09 — Performance et streaming
**Prompt :** appliquer le prompt maître. Mesurer p95 frame CPU/GPU, mémoire, cache, latence, chargement et context loss sur appareils réels. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Comparer budgets V06, préciser appareil, résolution, scénario, durée et écarts. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-10 — Simulation et persistance
**Prompt :** appliquer le prompt maître. Tester identité unique, transactions, migrations, reprise, corruption, événements hors écran. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Aucun double débit/récompense; sauvegardes versionnées et rollback. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-11 — Non-régression et vertical slice
**Prompt :** appliquer le prompt maître. Exécuter tests historiques 2D et SPEE, build, parcours navigateur complet Silent Colony. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** Rapports réels, captures et erreurs; aucun test simulé présenté comme exécuté. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## CERT85-12 — Admission finale
**Prompt :** appliquer le prompt maître. Assembler preuves, statuts par axe, écarts, droits et validation humaine. Identifier les fichiers et contrats via A01, réserver les modifications éventuelles, conserver preuves et résultats bruts. **Acceptation :** VERIFIED_1TO1 limité au périmètre attesté; blocages explicites, aucun merge automatique. En cas d'échec, consigner reproduction, gravité, responsable et correction; ne pas certifier. Aucun merge ni déploiement.

## Matrice de décision
Axes indépendants: provenance, droits, visuel, animation, audio, runtime, performance, persistance, accessibilité, non-régression. États NOT_APPLICABLE (justifié), NOT_TESTED, BLOCKED, FAIL, PASS. Toute exigence applicable non passée bloque l'admission correspondante. VERIFIED_1TO1 exige référence suffisante, comparaison et revue humaine; une interprétation peut être jouable sans être certifiée 1:1. Preuves: identité/variante, SHA, appareil, version, commande, résultat, artefact, date, évaluateur. Budgets V06 cibles, non résultats. Les 12 lots ne modifient pas automatiquement le graphe V66.
