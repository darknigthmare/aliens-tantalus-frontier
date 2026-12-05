# ALIENS 1986 DLC v100 — Gold QA & Final Polish

## Finalité
v100 ne rajoute pas une nouvelle couche de contenu. Elle consolide les systèmes v89→v99, corrige des comportements de progression/pacing et rend les reprises de checkpoint cohérentes avec les systèmes critiques du DLC.

## Bugs corrigés
- Holdouts v89 : suppression de la double-vague au tick initial. Une vague est créée au démarrage de l'étape, la suivante n'arrive qu'au premier vrai intervalle `waveEvery`.
- Clear objectives : les étapes `secure-survivor`, `ammo-check` et `clear-lab` ne comptent plus tous les ennemis éloignés du niveau. Elles attendent uniquement les hostiles générés par le Director du chapitre.
- Checkpoint mission : le temps de mission revient désormais au temps du checkpoint lors d'un restart Gold ; les hard deadlines ne bouclent plus instantanément après une reprise.
- Checkpoints critiques : véhicule historique, sentry guns, état de la Reine et couches MIRE v89→v99 sont capturés/restaurés.
- Véhicule critique : un état absent/détruit ne peut plus laisser le joueur attendre indéfiniment ; la mission échoue explicitement et le checkpoint peut restaurer le véhicule.
- Reine critique : état mort/dormant incohérent avant le sas/nurserie réparé depuis le checkpoint lorsqu'une Reine physique existe encore ; sinon échec explicite.
- Sentry shortage : une étape exigeant plus de sentry que le nombre encore utilisable échoue clairement au lieu de devenir un soft-lock silencieux.
- Sas final : absence de la console physique devient un état invalide explicite ; aucune auto-validation n'est ajoutée.
- Difficulté Story : les trois deadlines du processeur final reçoivent une marge de 18–20 % ; Standard et Nightmare gardent les valeurs historiques du Director.

## HUD Gold
Les panneaux persistants v89/v90/v91/v92/v93/v95/v96/v99 sont consolidés en un seul panneau permanent v100 :
- objectif courant ;
- progression du chapitre ;
- archives ;
- maîtrises v90/v91/v92 ;
- deadline ;
- tension/cohésion ;
- Newt lorsque l'escorte est active ;
- état du sas lorsqu'il devient critique.

Les cartes temporaires de mise en scène v94, v97 et v98 restent visibles.

## Checkpoint Gold
Chaque checkpoint conserve désormais :
- `mission.elapsed` ;
- états MIRE v89→v99 ;
- véhicule historique ;
- sentry guns ;
- Reine ;
- état sas / Newt / set-pieces / stations / chorégraphie / environnement / destruction via les resumes de leurs couches respectives.

Le nombre de retries n'est pas effacé : le checkpoint corrige le monde, pas la pénalité de tentative.

## Score / progression
- 162 objectifs/conditions conservés.
- Aucun objectif v100 supplémentaire.
- Aucune auto-complétion.
- Le score `sync` existant n'est pas augmenté par v100.
- Deux médailles purement récapitulatives possibles : `v100-gold-clean-state` et `v100-all-archives`.

## QA
Quatre profils QA formalisés sur les 16 chapitres :
1. progression / pacing ;
2. combat / pression ;
3. cinématique / lisibilité ;
4. sauvegarde / reprise / états critiques.
