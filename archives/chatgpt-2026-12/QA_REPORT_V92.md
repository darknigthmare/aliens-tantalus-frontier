# QA — MIRE Archive 004 / Alien Resurrection V92

## Résultat

- Syntaxe ES modules : **PASS**
- QA contenu/runtime : **11/11 PASS**
- QA installateur : **PASS**
- Installation répétée deux fois : **PASS / aucun doublon**
- Retour arrière : **PASS / fichiers d’origine restaurés**
- Compatibilité des marqueurs avec `main` vérifiée via GitHub : **7/7 marqueurs présents**
- Push GitHub : **non réalisé**, création de branche refusée par l’intégration (HTTP 403)

## Cas couverts

1. Contrat 20 chapitres / 16 entrées de cast / 24 preuves / 12 défis.
2. Contrat de niveau 20 secteurs / 60 salles / 59 transitions / 20 setpieces.
3. Ordre du parcours Clone 8 → Betty → hôtes → confinement → clones → cuisines → Call → ruche → Newborn → décompression.
4. Sanitization des sauvegardes corrompues ou hors plage.
5. Copie détachée de l’état de sauvegarde.
6. Calcul du score, grade, défis et récompenses.
7. Neutralisation des verrous génériques du moteur pour laisser MIRE posséder la progression.
8. Reprise au milieu d’un combat : IDs périmés supprimés, rencontre reconstruite.
9. Chapitre 18 `escape` : la vague de poursuite est réellement instanciée.
10. Newborn : impossibilité de descendre sous le plancher de santé avec les armes classiques.
11. Chapitre 20 : seule la décompression valide la mort du Newborn et la fin du DLC.

## Risques volontairement évités

- Aucun dialogue du film n’est recopié mot pour mot.
- Aucune modification permanente de la chronologie Tantalus 2204.
- Aucun changement du profil joueur principal hors runtime MIRE.
- Pas de push direct sur `main` en l’absence de branche de sécurité.
