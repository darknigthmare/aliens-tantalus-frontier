# V192–V193 — Le jeu 3D d'un seul tenant : USCM, The Perpetual Conquest

Page d'entrée : `tools/spee-preview/game.html` (`npm run dev` dans `tools/spee-preview`, puis `/game.html`). Le hub technique `launcher.html` et `deck.html` restent inchangés, avec un lien vers le jeu.

## Ce que le jeu enchaîne

Titre → création du marine → pont de VESTA-6 (formation, armurerie, vestiaire, quartiers, carte) → route → approche (descente ou amarrage) → mission → bilan → colonie. Logique dans `src/spee/game/`, rendu dans `src/spee/rendering/`, sans dépendance de la logique vers le rendu.

- Douze chapitres de la Marche d'Ophir, sept loyautés, cinq factions, expéditions, lieux d'hommage, archives par époque, exercices.
- Les lieux connus de la franchise restent des hommages ou des archives. Aucun n'est une planète de campagne.
- Le contenu AVP est éteint par défaut et demande un consentement explicite.
- Sauvegardes : clés `uscm.spee.*` seulement. Aucune écriture dans les sauvegardes du jeu 2D.

## V193 — Armes alternatives

`USCM_ALTERNATE_ARMS` est séparé du registre `USCM_ARSENAL_1TO1`, qui garde ses cinq armes. Ouvrages dont viennent les noms :

| Arme | Source du nom |
| --- | --- |
| VP70 | *Aliens* (1986) ; pistolet Heckler & Koch réel |
| M41AE2, M42A, M83 SADAR | *Colonial Marines Technical Manual* (1995) |
| M39, M4RA, NSG 23 | *Aliens: Colonial Marines* (2013) |
| DV-303 | *Alien: Isolation* (2014) |

Chargeur du VP70 (18) et du DV-303 (1) : décision du propriétaire. Poids, dégâts, cadence, rechargement, réserves, prix et grades : **[PROPOSÉ]**. Les attributions n'ont pas été recontrôlées page par page dans les ouvrages ; modèles 3D et sons sont des créations du projet, à comparer à des références par une personne.

## V193 — Vestiaire

`src/spee/game/wardrobe.mjs` : 25 tenues, 12 finitions d'arme, 10 camouflages. Trois choix sauvegardés : ma tenue, celle de l'escouade, la finition des armes. Les déblocages suivent chapitres, grade, civils sauvés, hostiles abattus, loyautés et certains lieux ; aucun achat. Tous les noms et motifs sont **[PROPOSÉ]**, sauf la base M3/M10 d'*Aliens*. Une ancienne sauvegarde sans vestiaire reprend la tenue réglementaire.

## V193 — Image

| Demande | Où |
| --- | --- |
| Normales, rugosité, métal, occlusion, bruit procédural | `surface-maps.mjs` (`mapSet`, `enhance`) |
| Ombres directionnelles douces | `installSoftShadows` : pénombre qui s'élargit avec la distance |
| Diffusion sous la peau, Fresnel | `enhance`, matières `skin`, `flesh`, `chitin`, `resin` |
| Réflexion plane, flaques | sol des intérieurs et du sol mouillé |
| Caustiques | missions sous-marines (Pelagis) |
| Brouillard volumétrique | `post.mjs`, éclairé par lampes, torche et soleil |
| Occlusion d'écran, bloom émissif, ACES filmique | `post.mjs` |
| Vaisseau, M577, poste de pilotage, station, planète, relief | `figures.mjs`, `approach-view.mjs` |
| Sapins, blés, herbe | `flora.mjs` (Planète 4, Solstice) |

Qualité basse : rendu direct, sans chaîne d'image ni relief procédural. Qualités moyenne et haute : chaîne complète.

## Limites

- Aucune performance mesurée sur une vraie carte graphique ou un téléphone : les contrôles visuels ont été faits en rendu logiciel.
- Aucune certification « 1:1 » : seule une personne peut la signer (0/30).
- Les voix ne sont pas enregistrées. L'équilibrage n'a pas été essayé par des joueurs. L'anglais n'a pas été relu par une personne anglophone.
- Noms de lieux **[PROPOSÉ]** : OR-17 « Cendres », OR-31 « Couloir du blocus », OR-38 « Géante Halcyon ». V168 et le code diffèrent sur certains noms OR-*, V163 et V190 sur des prénoms de l'escouade : à trancher par le propriétaire.

## Vérification

`node --test scripts/verify-spee-game-v192.mjs scripts/verify-spee-arsenal-1to1-v188.mjs`
