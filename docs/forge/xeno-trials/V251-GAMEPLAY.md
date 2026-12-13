# Xeno Trials V251 — Le journal de la tablette

Cette passe repart de `main` au commit `982c2ded`. Elle reprend de la [PR 92](https://github.com/darknigthmare/aliens-tantalus-frontier/pull/92), au commit `dc1c5bd6`, la correction de fin de victoire aérienne et ses tests. La comparaison des temps avant division permet de rejoindre le sol à la dernière image, y compris sur un trajet long. Les autres changements des PR 91 et 92 restent indépendants.

## Campagne et parcours

Le lanceur autonome affiche le journal de la tablette Arbiter AB40-LT-074 en français et en anglais. L’illustration de la galerie a été créée pour ce dossier. Les relevés racontent comment les cadres se servent des paris clandestins pour trancher leurs conflits. La pièce à conviction de la campagne conserve son illustration d’origine.

Un premier relevé est lisible à la découverte du terminal. Les suivants demandent les 3, 6, 9, 12, 15, 18 et 19 premières victoires de la campagne MIRE, dans l’ordre. Une victoire isolée importée depuis un autre profil ne révèle pas le dénouement. Le raccourci ouvre le premier briefing manquant, puis les archives une fois les 19 missions terminées. Une rencontre à reprendre ou un défi en cours garde la priorité. La lecture ne rapporte aucun crédit et ne modifie aucun droit.

Les deux éditions partagent huit nouveaux parcours de quatre combats. Les enjeux et les histoires sont des simulations originales de Tantalus. Les deux dossiers Praetorian conservent des identités jouables distinctes.

| Dossier | Modèle du registre |
| --- | --- |
| Siren | `mire-v210-siren` |
| Striker | `mire-v210-striker` |
| Praetorian comparatif | `mire-v209-praetorian` |
| Praetorian AFE2 | `mire-v210-praetorian-afe2` |
| Grid | `grid` |
| Crusher ACM | `crusher-acm` |
| Synth Guard | `synth-guard` |
| Mantis | `mantis` |

Après les quatre chapitres, le modèle prêté devient disponible. La sélection respecte les droits déjà acquis et retrouve le dossier actif lors d’une reprise. Les huit parcours ajoutent la clé facultative `characterRoutesClearedV251`. Les profils plus anciens restent lisibles. L’import autonome vérifie que la normalisation préserve les crédits, les droits et les chapitres enregistrés avant de remplacer le profil. Une lecture impossible peut être réessayée.

## Combat et lisibilité

- En duel libre difficile, le CPU peut sauter un pulse horizontal qui toucherait encore sa garde basse. Il suit la trajectoire observée et conserve les décisions déjà engagées. Les parcours écrits, les défis et les situations qui présentent plusieurs menaces gardent leur comportement précédent. La couverture du point G21 reste partielle.
- En horde, le sas du côté annoncé s’éclaire avant l’arrivée. Son ouverture et la vapeur suivent la vague. Le réglage de réduction des mouvements conserve un repère fixe. Le décor ne change ni le calendrier ni les collisions.
- Le registre commun passe de 532 à 548 dessins, répartis sur 138 planches. Les quatre nouvelles planches s’appuient sur les références de tenues fournies au projet. Les deux sens de combat utilisent les appuis et les cadrages mesurés de chaque cellule.

| Tenue | Trois phases d’attaque | Quatrième pose |
| --- | --- | --- |
| Engineer Armorsuit | Légère | Maintien bas |
| Engineer BattleSuit | Légère | Maintien bas |
| Engineer Respirator | Lourde | Maintien bas |
| Chair Suit, variante Drive | Lourde | Garde |

Le PNG BattleSuit présente 0,203043 % de masse alpha faible. Son contrôle est lié à l’empreinte exacte de la planche et fixe une limite de 0,204 %. Les trois autres restent sous 0,2 %. Les seuils des lots précédents sont conservés. Le rendu n’est pas certifié identique image par image aux références.

## Portée et reproduction

Le catalogue compte toujours 202 modèles et 131 arènes. Les 42 parcours totalisent 168 chapitres. Il reste 160 modèles sans parcours propre. Sur le périmètre de la [matrice V250](V250-GAMEPLAY.md), les 13 phases principales et les 3 complémentaires ajoutées laissent respectivement 8 168 et 1 152 emplacements ouverts. Cette matrice couvre une partie des animations de la Bible.

Lancer `npm run test:trials:v251` pour les contrôles ciblés. Les tests des parcours jouent aussi les 32 nouveaux combats contre le CPU avec commandes natives, stockage en mémoire et reprise. Les profils de test ne prouvent aucune acquisition en campagne. Pour vérifier la distribution depuis une copie complète, lancer `npm run build:trials`, `npm run check:built` et `npm run check:trials:built`. Contrôler dans le navigateur le premier briefing, la reprise d’un profil à six victoires et l’accès aux archives à dix-neuf victoires dans les deux langues.
