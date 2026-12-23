# Spec 022 — Chiffres des armes

**Demande** : « continue à fond […] tout ce qui est trop éloigné de la fidélité 1:1 de la franchise » (2026-12-22).

## Constat

Les armes 002 à 040 du catalogue de base tiraient leurs statistiques de leur rang dans la liste : 18 cartouches dans un M41A2, 41 pour une tourelle automatique, 89 roquettes annoncées dans un M5. Seul le M41A avait été relu. La demande « fidélité 1:1 » est un but ; aucune fidélité « 1:1 » n'est annoncée.

## Résultat attendu

- Quand un chiffre est publié pour une arme, son chargeur l'applique, sur le modèle de base et ses trois finitions.
- Chaque correction cite sa source ; un désaccord entre sources est écrit.
- La puissance soutenue de l'arme reste proche de l'ancienne : plus de cartouches, des coups plus légers. Le M56 reste le plafond des armes tenues.
- Noms, identifiants, prix, sauvegardes et reprises de Xeno Trials ne changent pas.

## Chiffres retenus

Toutes les sources sont **secondaires** (résumés du *Colonial Marines Technical Manual* de 1995, guides de jeux). Aucun film, manuel ou jeu n'a été ouvert. La plupart ont été lues par extrait de moteur de recherche ; les pages réellement ouvertes sont marquées ●.

| Arme | Avant | Après | Source |
| --- | --- | --- | --- |
| M41A2 | 18 | 69 | ● avpcentral (*Fireteam Elite*) ; d'autres guides : 50 ou 60 |
| M4A3 | 35 | 12 | ● avpcentral, manuel technique |
| M56 | 69 | 200 | désaccord : 150, 200 ou 500 |
| M240 | 86, 10 s de feu | 200, 20 s de feu | ● avpcentral, manuel technique : environ 20 s |
| M39 | 21 | 48 (500 coups/min) | wiki, *Aliens: Colonial Marines* |
| M42A | 38 | 15 | ● avpcentral, manuel technique |
| UA 571-C | 41 | 500 | ● avpcentral, manuel technique |
| F44AA | 75 | 400 | désaccord : 400 ou 450 |

Inchangées faute d'accord ou de source : M37A2 (4, dans la fourchette 4 à 8), Heavy Pulse Rifle, Type 88, AK-4047, ES-4, armes Yautja, industrielles et créations du projet. Cadences, temps de rechargement et dégâts restent [PROPOSÉ].

Décision RN-9 du propriétaire (2026-12-23) : VP70 à 18 coups, boulonneuse à un boulon à la fois (elles étaient à 52 et 61). VP70 : 39 dégâts, rechargement 1,5 s [PROPOSÉ], cadence inchangée. Boulonneuse : 150 dégâts, réarmement 1,2 s [PROPOSÉ]. Décision RN-12 : arc, harpon et harpon sonique tirent aussi un projectile à la fois ; 12 roquettes par lanceur, 24 boulons. Décisions antérieures conservées : une roquette par tube et six chambres (A2 à A4). L'armurerie affiche maintenant la contenance réellement chargée en mission.

## Capture d'un organisme vivant

« Capture d'un spécimen » (Arc 2 de *Les bâtisseurs*) se résumait à tenir une position. Désormais : appâter, affaiblir la bête sous 40 % sans la tuer, puis maintenir E trois secondes à portée de perche. Un coup reçu interrompt le geste. L'escouade ne peut pas la tuer ; tuée par le joueur, elle est remplacée par une autre. La cage reste dans la scène. Valeurs [PROPOSÉ].

## Armes sans planche

105 armes n'ont pas encore d'illustration. Leurs onze silhouettes de classe, faites de quelques rectangles, sont redessinées en Canvas dans `src/weapon-class-art-v188.js` (crosse, garde, chargeur, canon, viseur) et varient de finition selon l'arme, à l'armurerie comme en main. Ce sont des schémas de classe, pas la forme exacte de chaque arme ; les vraies planches restent à produire.

## Mécaniques ajoutées dans le même lot

- **Murs de MIRE-9** : cycle de 6 s (ouverts 4,4 s, fermés 1,6 s, valeurs [PROPOSÉ]). Un mur ne se ferme jamais sur quelqu'un ni devant les colons guidés ; il se rouvre toujours, aucune impasse possible. Caler le mur le laisse ouvert.
- **Flaque de fluide blanc** sous un synthétique touché, sans fumée (*Alien*, 1979 ; *Aliens*, 1986).
- **Capture vivante** et silhouette de l'Ingénieur : voir `tasks.md`.
