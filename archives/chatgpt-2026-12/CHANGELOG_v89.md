# Changelog v89 — Acheron Director

## Campagne

- Conserve les 16 chapitres de v88 et leur verrouillage séquentiel.
- Ajoute un Director spécifique à chacun des 16 chapitres.
- 66 étapes de mission au total : zones, tracker, alimentation, conduits, éliminations, vagues, défense, véhicules et boss.
- Ajoute 48 archives MIRE physiques et persistantes.
- Ajoute des rôles de reconstitution MIRE par chapitre (Ripley, Hicks, Bishop, Marines, etc.) sans remplacer le personnage sauvegardé du joueur.

## Combat / survie

- Ch. 8 : fortification et première Sentry.
- Ch. 9 : au moins deux Sentry, deux phases d’assaut et nettoyage final.
- Ch. 10 : séquence Facehugger centrée Medlab.
- Ch. 11 : assaut depuis les couloirs/plafonds via vagues rapprochées.
- Ch. 13–14 : pression ruche, blackout/bioluminescence et lance-flammes placé comme arme active.
- Ch. 14 : Reine multi-phase et renforts de ruche.
- Ch. 15 : vraie fenêtre d’évacuation chronométrée.
- Ch. 16 : P-5000 obligatoire, frappe dédiée, combo 3 coups, stagger, dégâts hors-loader réduits et télémétrie de l’affrontement.

## Véhicules

- M577 : montée à bord + checkpoints de progression physique.
- UD-4L : montée à bord + corridor d’extraction.
- P-5000 : famille exosuit native conservée, final spécialisé ajouté au-dessus du runtime existant.
- Perte d’un véhicule critique durant les chapitres concernés = échec de séquence.

## Progression / scoring

- Score Sync 0–100.
- Grades D / C / B / A / S.
- Médailles : aucune perte, archives complètes, sous le temps par, Sync 90+, final Power Loader.
- Meilleur grade, meilleur Sync, meilleur temps, archives et médailles persistés par chapitre.
- Bonus stratégie en crédits, recherche et alliage selon performance.
- Tableau Opérations dédié avec progression 16/16, archives 48/48 et Sync moyen.

## Technique

- Nouveau `withAliens1986RuntimeV89` composé au-dessus de `withPlaceablesRuntimeV86`.
- Nouveau `aliens1986V89` migré dans les sauvegardes existantes.
- Resume state natif étendu sans nouveau format incompatible.
- Service Worker et cache v89 mis à jour.
- Installation transactionnelle depuis 86.0.0 ou 88.0.0.
