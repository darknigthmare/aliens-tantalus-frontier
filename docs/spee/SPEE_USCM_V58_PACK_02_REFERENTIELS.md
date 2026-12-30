# Pack 02 — Alien_Base / Yautja_Base et fidélité
Appliquer norme V57. A01 requis.
| ID | Travail | Dépendance | Acceptation |
|---|---|---|---|
| REF-01 | Auditer schémas, exports, licences, SHA des bases | A01 | Inventaire sourcé, aucune donnée privée exposée |
| REF-02 | Snapshot Alien_Base filtré et versionné | REF-01 | Hash, export reproductible, refus des entrées non admises |
| REF-03 | Adaptateur catalog.mjs et bridge natif | REF-02 | IDs stables, stats locales, variantes non fusionnées |
| REF-04 | AVP opt-in via Yautja_Base | REF-03 | Désactivation par défaut, tests de séparation |
| REF-05 | Registre assets par œuvre/édition/scène/page | REF-01 | Provenance, droits, angles, statut, hash |
| REF-06 | Pipeline GLB/PBR/rig/animations/audio | REF-05 | Validation technique, comparaison multi-angle, revue humaine |
| REF-07 | Audit manquants transmedia | REF-03,REF-05 | Matrice film/série/jeu/DLC/comic/roman/guide/NECA/Kenner, lacunes explicites |
Prompt : utiliser exports réels, ne jamais recopier un dépôt privé dans le public, séparer documentation et assets autorisés. Aucun canon inventé, aucune certification automatique, aucun téléchargement massif sans droits. Les paramètres gameplay non attestés sont originaux. Tous critères ouverts.