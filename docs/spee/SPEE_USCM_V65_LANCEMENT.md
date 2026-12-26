# V65 — Dossier maître de lancement Codex / Claude Code
Lire BIBLE_SPEE_USCM.md, prompt maître V57, norme V57 et les 30 packs. A01 seul en premier. Vérifier SHA des quatre dépôts, CI V55/V56, build Vite, baseline 2D et droits. Ne pas lancer tous les tickets en parallèle.
## Index des annexes
- [SPEE_USCM_V58_PACK_01_ARCHITECTURE.md](SPEE_USCM_V58_PACK_01_ARCHITECTURE.md)
- [SPEE_USCM_V58_PACK_02_REFERENTIELS.md](SPEE_USCM_V58_PACK_02_REFERENTIELS.md)
- [SPEE_USCM_V58_PACK_03_RENDER_AAA.md](SPEE_USCM_V58_PACK_03_RENDER_AAA.md)
- [SPEE_USCM_V59_PACK_04_GALAXIE.md](SPEE_USCM_V59_PACK_04_GALAXIE.md)
- [SPEE_USCM_V59_PACK_05_PLANETES.md](SPEE_USCM_V59_PACK_05_PLANETES.md)
- [SPEE_USCM_V59_PACK_06_ATMOSPHERES.md](SPEE_USCM_V59_PACK_06_ATMOSPHERES.md)
- [SPEE_USCM_V59_PACK_07_OCEANS.md](SPEE_USCM_V59_PACK_07_OCEANS.md)
- [SPEE_USCM_V60_PACK_08_VAISSEAUX.md](SPEE_USCM_V60_PACK_08_VAISSEAUX.md)
- [SPEE_USCM_V60_PACK_09_VEHICULES.md](SPEE_USCM_V60_PACK_09_VEHICULES.md)
- [SPEE_USCM_V60_PACK_10_PERSONNAGES.md](SPEE_USCM_V60_PACK_10_PERSONNAGES.md)
- [SPEE_USCM_V60_PACK_11_ARMES_EQUIPEMENTS.md](SPEE_USCM_V60_PACK_11_ARMES_EQUIPEMENTS.md)
- [SPEE_USCM_V60_PACK_12_ANIMATIONS.md](SPEE_USCM_V60_PACK_12_ANIMATIONS.md)
- [SPEE_USCM_V61_PACK_13_ESPECES.md](SPEE_USCM_V61_PACK_13_ESPECES.md)
- [SPEE_USCM_V61_PACK_14_IA.md](SPEE_USCM_V61_PACK_14_IA.md)
- [SPEE_USCM_V61_PACK_15_RUCHES.md](SPEE_USCM_V61_PACK_15_RUCHES.md)
- [SPEE_USCM_V61_PACK_16_COLONIES.md](SPEE_USCM_V61_PACK_16_COLONIES.md)
- [SPEE_USCM_V62_PACK_17_CONSTRUCTION.md](SPEE_USCM_V62_PACK_17_CONSTRUCTION.md)
- [SPEE_USCM_V62_PACK_18_ECONOMIE.md](SPEE_USCM_V62_PACK_18_ECONOMIE.md)
- [SPEE_USCM_V62_PACK_19_FACTIONS.md](SPEE_USCM_V62_PACK_19_FACTIONS.md)
- [SPEE_USCM_V62_PACK_20_CARRIERE_USCM.md](SPEE_USCM_V62_PACK_20_CARRIERE_USCM.md)
- [SPEE_USCM_V63_PACK_21_ESCOUADES.md](SPEE_USCM_V63_PACK_21_ESCOUADES.md)
- [SPEE_USCM_V63_PACK_22_MISSIONS.md](SPEE_USCM_V63_PACK_22_MISSIONS.md)
- [SPEE_USCM_V63_PACK_23_SURVIE.md](SPEE_USCM_V63_PACK_23_SURVIE.md)
- [SPEE_USCM_V63_PACK_24_INTERFACES.md](SPEE_USCM_V63_PACK_24_INTERFACES.md)
- [SPEE_USCM_V63_PACK_25_AUDIO_VFX.md](SPEE_USCM_V63_PACK_25_AUDIO_VFX.md)
- [SPEE_USCM_V64_PACK_26_HISTORIQUE.md](SPEE_USCM_V64_PACK_26_HISTORIQUE.md)
- [SPEE_USCM_V64_PACK_27_AVP.md](SPEE_USCM_V64_PACK_27_AVP.md)
- [SPEE_USCM_V64_PACK_28_PARITE_NMS.md](SPEE_USCM_V64_PACK_28_PARITE_NMS.md)
- [SPEE_USCM_V64_PACK_29_PERSISTANCE.md](SPEE_USCM_V64_PACK_29_PERSISTANCE.md)
- [SPEE_USCM_V64_PACK_30_QA.md](SPEE_USCM_V64_PACK_30_QA.md)
## Ordre proposé (non topologique certifié)
M0 A01 audit; M1 A02/H01/H02 isolation et contrats; M2 F01/F02/F03 colonie jouable, B01/C01 terrain; M3 D01/D02/D03 transport et vol; M4 E01/G01/M01 personnages et simulation; M5 J01/J02 validation verticale; M6 extensions X01. J01 commence dès A01. Les dépendances réelles priment; aucune vague n'est autorisée automatiquement.
## Travail multi-agents
Un coordinateur tient le registre des tickets, SHA et preuves. Un seul écrivain par fichier, contrats intégrés avant branches dépendantes, branches dédiées, revue des conflits avant intégration. Codex et Claude Code interchangeables selon disponibilité; aucun accès présumé. Séparer audit, moteur, contenu et QA; aucun agent ne certifie son propre asset 1:1 sans revue humaine.
## Prompt atomique paramétrable
Exécute uniquement le ticket [ID] de son annexe. Lis le prompt maître, norme et contrats concernés. Vérifie dépendances et baseline; si blocage, rapporte sans contourner. Développe le diff minimal, tests ciblés et historiques, preuves navigateur/GPU selon ticket, provenance et droits. Rapporte SHA, commandes, logs, captures, écarts et rollback. Aucun merge/deploy sans autorisation.
## Registre et audit à compléter
Les 19 tickets principaux et 250 sous-tickets sont le total documentaire annoncé V64, non recompté ici. Consolider les tableaux réels, détecter IDs dupliqués, références inconnues et cycles; ne pas corriger silencieusement les dépendances. Comparer SPEE Alien/Yautja/NMS avec preuves par capacité. Statuts A AUDITER, SPECIFIED, IMPLEMENTED, TESTED, INTEGRATED, PLAYABLE, VISUALLY_VERIFIED distincts. Préserver 2D et saves, Alien_Base privé, AVP opt-in. Aucun runtime testé en V65.