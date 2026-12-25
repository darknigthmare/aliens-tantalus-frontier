# V86 — Ordonnancement et coordination Codex
Recalcul du graphe explicite V66; les lots V67–85 restent des extensions à qualifier, non inclus dans les vagues ci-dessous.

## Vague 1 (1)
A01

## Vague 2 (12)
A02, H01, H02, F01, B01, J01, ARC-01, REF-01, GPU-01, NMS-01, SAV-01, QA-01

## Vague 3 (40)
F02, D01, C01, E01, G01, ARC-02, ARC-04, REF-02, REF-05, GPU-02, GPU-04, GPU-05, GAL-01, SHP-01, VEH-01, VEH-07, CHR-06, EQP-04, EQP-05, ANI-02, ANI-07, BIO-06, AI-02, AI-08, HIV-07, COL-01, BLD-01, ECO-01, ECO-09, MIS-03, SUR-08, UI-08, UI-09, AVP-08, NMS-09, NMS-10, QA-02, QA-03, QA-04, QA-05

## Vague 4 (54)
F03, D02, G02, ARC-03, ARC-05, REF-03, REF-06, GPU-03, GPU-06, GPU-07, GPU-10, GAL-02, PLN-01, SHP-02, SHP-03, SHP-07, VEH-02, VEH-08, CHR-04, CHR-08, EQP-03, EQP-07, ANI-03, ANI-05, ANI-06, AI-01, AI-05, AI-06, AI-07, HIV-05, COL-04, COL-08, BLD-09, ECO-02, ECO-03, ECO-07, FAC-07, USCM-04, USCM-09, SQD-02, SQD-04, SQD-05, MIS-07, SUR-01, UI-01, UI-02, AVX-01, AVX-09, HIS-05, AVP-04, NMS-04, SAV-02, SAV-03, QA-07

## Vague 5 (48)
D03, M01, ARC-06, REF-04, REF-07, GPU-08, GPU-09, GAL-03, GAL-05, PLN-02, ATM-01, OCN-01, VEH-04, VEH-05, VEH-06, CHR-02, CHR-03, CHR-07, EQP-02, EQP-08, ANI-01, ANI-04, BIO-02, BIO-03, BIO-08, AI-03, HIV-08, COL-02, COL-03, COL-05, USCM-02, USCM-06, SQD-01, SQD-03, SQD-07, SUR-02, SUR-03, UI-07, AVX-03, HIS-08, NMS-03, NMS-05, NMS-08, SAV-04, SAV-05, SAV-06, SAV-07, QA-06

## Vague 6 (43)
J02, GAL-04, GAL-07, PLN-03, PLN-06, PLN-07, ATM-02, ATM-04, ATM-07, OCN-02, SHP-06, VEH-03, CHR-01, CHR-05, EQP-01, ANI-08, BIO-01, BIO-04, BIO-05, HIV-04, ECO-05, FAC-01, USCM-01, USCM-03, SQD-08, MIS-01, MIS-04, MIS-05, SUR-06, UI-04, AVX-02, AVX-04, AVX-06, AVX-08, HIS-01, HIS-02, HIS-03, HIS-04, AVP-01, AVP-02, SAV-08, SAV-09, QA-08

## Vague 7 (29)
X01, GAL-06, PLN-04, PLN-05, ATM-03, ATM-06, ATM-08, OCN-03, OCN-04, OCN-08, SHP-04, SHP-05, AI-04, HIV-01, HIV-06, COL-06, BLD-02, FAC-02, FAC-08, USCM-05, MIS-08, MIS-09, UI-03, HIS-06, AVP-03, AVP-05, NMS-02, QA-09, QA-10

## Vague 8 (27)
PLN-08, ATM-05, OCN-05, OCN-06, SHP-08, EQP-06, BIO-07, HIV-02, HIV-03, COL-07, BLD-03, BLD-04, BLD-07, ECO-04, FAC-03, FAC-04, FAC-06, USCM-10, SUR-04, SUR-07, UI-05, UI-06, AVX-07, HIS-07, AVP-06, AVP-07, NMS-07

## Vague 9 (11)
OCN-07, BLD-05, BLD-08, ECO-06, ECO-08, FAC-05, USCM-07, SQD-06, MIS-06, SUR-05, AVX-05

## Vague 10 (4)
BLD-06, USCM-08, MIS-02, NMS-06

## Contrôle
269 tickets, 269 IDs uniques, 0 références inconnues détectées, 0 non ordonnancés. Extraction des dépendances par motif ID; vérifier les dépendances sémantiques avant exécution.
## Rôles et orchestration
Coordinateur A01/H01 et intégrateur unique; équipes moteur spatial, rendu, référentiels, personnages/biologie, flotte/véhicules, colonies/économie, gameplay/UI, QA. Affectation par contrat et fichier réservé, pas par nombre fixe d'agents. Commencer avec 1 intégrateur et au plus 3 travailleurs parallèles (proposition), augmenter seulement si conflits et CI maîtrisés. Chaque agent reçoit ID, SHA de départ, dépendances validées, périmètre, critères, commandes, preuves et blocages. États READY, CLAIMED, IN_PROGRESS, REVIEW, PASS, BLOCKED; aucun PASS sans preuves. Worktrees/branches isolés, intégration séquentielle des contrats partagés, rebase et tests avant revue. Aucun merge vers main ni déploiement.
## Extensions
LORE-01 après A01/H01; V79 prérequis par famille; V80 recherche en parallèle autorisée; V82/83 production après audit et admission; V84 intégration après contrats; V85 certification après preuves. Ne pas traiter les 461 entrées hiérarchiques comme tâches indépendantes. Les dépendances étendues et conflits réels de fichiers restent à auditer.
## Prompt maître
Lire V57, V66, V78–85 et cette annexe. Exécuter uniquement les tickets prêts et autorisés. Réserver fichiers, vérifier SHA et dépendances, produire diff minimal, tests réels et preuves. En cas de conflit ou blocage, arrêter le ticket concerné et informer le coordinateur. Préserver 2D et DLC. Aucun agent lancé dans cette phase documentaire.
