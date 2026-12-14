# Xeno Trials V256 — Cadence

La V256 prolonge [Résonance](V255-GAMEPLAY.md), au commit `0ac1a6f4`. L’affaire du niveau −36 et les compositions sont originales. Les combattants, les planches et les arènes proviennent du projet. La version autonome et le jeu principal importent les mêmes modules.

## L'appel des huit témoins

Ouvrir **Parcours individuels → Arbiter / Cadence · −36**. La bande de contrôle a perdu son douzième temps. Pour commencer, choisir la piste 01, **Working Joe Classic · L’horloge du fond**, puis **Le réveil**. Chaque dossier prête un combattant pour quatre épreuves et rend un mot à la dernière victoire. Le journal réunit les 16 mots dans l’ordre du témoignage, quelle que soit la chronologie des combats. « Reprendre la collecte » ouvre la piste inachevée la plus avancée.

Les bobines, les 16 voyants et la transcription se fondent sur les chapitres effectivement gagnés. Les identifiants absents, étrangers ou hors séquence coupent la lecture de la piste à cet endroit. Le magnétophone ne consomme aucun crédit et ne démarre aucune évaluation. Une partie en attente garde la priorité.

Les 16 dossiers utilisent 64 adversaires et 64 arènes distincts. Pour les chapitres de survie et les départs à un seul PV, lire les règles du briefing. Les conditions de la fiche gagnent sur les réglages antérieurs du duel libre. Les profils ajoutent les lectures à `modesV119.characterRoutesClearedV256` selon le contrat des séries précédentes. Aucun nouveau droit n’est nécessaire pour commencer.

## Doubles neutralisations

Les trois premiers dossiers du tableau **Horde** contiennent trois vagues chacun. Une première neutralisation ouvre une fenêtre. Une deuxième à temps rend jusqu’à 20 points d’endurance. Un coup qui neutralise plusieurs ennemis peut constituer une ou plusieurs paires. Les paires ne se chevauchent pas. Une tentative manquée laisse la vague se poursuivre normalement. Vider les trois vagues reste la condition de victoire.

| Protocole | Contacts | PV par vague | Délai pour la paire |
| --- | ---: | --- | --- |
| Quai de transit | 24 | 15 / 16 / 18 | 4 temps · 2 s |
| Voies croisées | 26 | 16 / 18 / 20 | 3 temps · 1,5 s |
| Surrégime | 30 | 18 / 21 / 24 | 2 temps · 1 s |

La fenêtre débute au KO et dure un nombre de pas de simulation fixé à 120 Hz. Le morceau joue à 120 BPM. On peut gagner à volume nul en lisant le compteur. La mesure musicale ne décide jamais de la réussite. Le nombre de paires et le départ de la tentative en cours suivent la sauvegarde de vague. Le nouvel état est réservé aux trois protocoles.

## Lire la pression

- En duel libre Standard et Avancé, certains adversaires réagissent à deux frappes bloquées debout. Leur accroupissement annonce le balayage. Répondre avec la garde basse, un retrait, un saut, une interruption ou une parade basse. Le CPU tient compte de la portée, de sa récupération et de ses ressources. Ses spécialistes conservent leur priorité.
- Dans le **Banc libre → Échap → Réglages du laboratoire → Test de pression**, régler la réaction après le premier coup et un délai de 0 à 300 ms. Le mannequin bloque debout, bloque accroupi ou tente une légère. Comparer les deux gardes, puis refaire l’essai avec la réplique. Le démarrage effectif d’une attaque et son interruption sont deux événements distincts. Le journal conserve cinq essais pendant la séance. Ralenti et avance image par image utilisent les mêmes pas de simulation. Aucune certification, expérience ou récompense.

## Écoute et mouvements

La musique passe par la commande de volume musical existante. **Échap → Musique** propose les modes adaptatif, calme et coupé pour la séance. Le mode calme conserve la ligne principale. Le mode adaptatif ajoute basse et contrechant selon la manche, la pression de la horde, le temps et la santé. Une alerte importante réduit momentanément l’accompagnement. **Priorité aux alertes** maintient aussi la musique en retrait. Le silence local et la pause coupent l’ensemble du combat. Le retour au menu respecte le propriétaire courant de la scène sonore.

Sept compositions de huit mesures donnent 132 arrangements. La rame d’Orsay et la phrase du quai ont une durée de 18 secondes. La banque de cinq instruments est synthétisée dans le navigateur. Le contrôleur borne les sources musicales à 14 et conserve les huit voix distinctes des effets. Les attaques spéciales, alternatives et supers utilisent la famille et le style réellement déclenché parmi 17 profils. Il ne s’agit pas d’enregistrements de voix.

Les appuis, freinages, sauts, esquives et réceptions suivent les mouvements physiques. Les projections se déclinent sur sept types de sol. Le Drone bleu cale ses appuis sur les poses peintes V254. Les autres profils utilisent la distance parcourue. La réduction des mouvements conserve une lecture sobre. La trace des contacts est transitoire et n’ajoute rien aux collisions ni au format des sauvegardes.

## Vérification et limites

- `npm run test:trials:v256` regroupe les sept suites de la passe. Les tests Node utilisent notamment des sorties audio et des horloges simulées, un enregistreur de primitives Canvas, des profils partiels de lecture et des entrées de combat pilotées. Les parties contre le CPU et la reprise des 64 chapitres emploient le moteur réel. Les vues du journal peuvent aussi être vérifiées avec les sauvegardes issues de ces victoires.
- Contrôles de distribution sur une copie complète avec `npm run check`, `npm run build`, `npm run check:built`, `node scripts/build-xeno-trials-v207.mjs` et `npm run check:trials:built`. Servir le dossier autonome via HTTP local ou HTTPS. Le démarrage hors ligne et les briefings utilisent le précache. Certains médias doivent être chargés une première fois.
- Les relectures conservent la signature du moteur qui les a enregistrées. Garder la V255 pour lire ses combats. Les profils de progression sont compatibles.
- Suivi de la [bible](backlog-v250.json) pour G18, G20, G21 et E46. Le catalogue atteint 90 parcours et 360 chapitres sur 202 modèles. Les 112 parcours restants, les voix individuelles, les autres comportements de l’IA et les phases dessinées manquantes restent ouverts. Les 652 dessins et 164 planches sont inchangés. La synchronisation des effets ne constitue pas une nouvelle pose dessinée.
