# V226 · Le poste de pilotage entre le Vesta et la surface

Depuis **Vol libre → Planètes et étoiles** ou après une sortie autorisée du [pont C](V226_NAVIGATION.md), ouvrir le poste avec **I**, **LT + croix haut** ou **Tab → Instruments**. Le pilote baisse les yeux et laisse la navette poursuivre sa trajectoire. Les écrans, sélecteurs et mains sont dans le repère du siège avant. Le même poste reste accessible après l’atterrissage tant que le pilote occupe son siège.

## Première descente

1. Choisir le site sur la carte de surface. Une planète gazeuse ou un terrain dangereux empêche de lancer la descente.
2. Sur le tableau, presser **Contrôles**. Le tube central vérifie la coque, les propulseurs, le train, le carburant, la soute et la liaison en 2,4 secondes. Une radio coupée ou des capteurs détruits se lisent sur cette page.
3. Presser **Descendre**. Les trois tubes affichent l’assiette et l’altitude à gauche, la page de mission au centre et l’état du véhicule à droite. Cliquer sur un tube pour le lire de près et recliquer pour retrouver l’ensemble. **I** redonne la main sur le vol. Les touches de poussée n’actionnent aucun moteur pendant la manipulation des commandes du tableau.
4. Suivre la chauffe, la pression, la vitesse verticale et le train. Surveiller les alertes de dérive et de taux de descente en finale. Une fois posé, **E** permet de descendre du véhicule. Revenir au poste, rembarquer l’équipe et arrimer le blindé avant de choisir **Rentrer**.

La position de la cible tient compte de la courbure. Un site de l’autre côté du globe se situe sous l’horizon. L’écart au Vesta et la vitesse de rapprochement viennent du point de capture mobile. Les repères du radar tournent avec le nez. La page de soute lit les occupants et l’arrimage de la simulation.

## Commandes

| Geste | Clavier | Manette |
|---|---|---|
| Ouvrir le poste | I | LT + croix haut |
| Choisir une touche du tableau | Flèches | Croix |
| Actionner | Entrée ou E | A ou X |
| Afficher le clavier tactile | V | Y |
| Changer de tube à regarder | F | Clic du stick droit |
| Portée et page centrale | R et C | LB et RB |
| Compensateur | Page suivante ou précédente | Boutons − et + du tableau |
| Quitter le poste | I ou Retour arrière | B |

La rangée sous les trois tubes se manipule directement à la souris ou au toucher. **Touches** affiche une grille plus large. Les deux pages sont les suivantes.

| Groupe | Pilotage | Réglages |
|---|---|---|
| Sous la navigation | Mode de vol, maintien de hauteur, train, phares | Alignement, frein continu, recherche d’un terrain praticable, cadence |
| Sous le tube central | Cible Vesta ou sol, descente, retour, amarrage | Portée, radio, éclairage de nuit, mire |
| Sous les moteurs | Contrôles, libération ou décollage, changement de page centrale, réglages | Entretien, profil de réponse, instruments, pilotage |

Le tube central présente le radar, le vecteur vers la cible, la soute, l’air, les contrôles ou la liaison. L’alignement s’interrompt à la reprise manuelle de la visée. Le maintien de hauteur exige l’assistance, un sol accessible, une hauteur de 1 à 5 000 m, une vitesse verticale d’au plus 16 m/s en valeur absolue et une vitesse au sol d’au plus 120 m/s. Le compensateur déplace la consigne de 1,92 m par cran. Une poussée verticale volontaire reprend le contrôle.

Les réglages communs aux [deux postes](V226_PILOTAGE.md) suivent l’appareil entre patrouille et vol. L’action en cours et les consignes automatiques sont propres au trajet. Les transferts interplanétaires, le transit stellaire et la détresse condamnent le poste. Les écrans représentent le fonctionnement du simulateur de jeu. Le tracé, les paramètres d’assistance et le nom des touches relèvent du prototype.

## Vérification

- `node --test scripts/verify-spee-orbital-console-v226.mjs scripts/verify-spee-space-v226.mjs` couvre les commandes, les invalidations, l’orbite, les états dégradés, la reprise et la navigation.
- `node --test tools/spee-preview/verify-flight-deck-view.mjs` charge les modèles du dépôt. Le test projette les touches à cinq formats et trois attitudes. Il contrôle les segments de visée jusqu’aux écrans et le raccord du plancher.
- `tools/spee-preview/verify-orbital-console-browser.mjs` effectue une descente par le clavier de bord, un rechargement sur place, une sortie, un rembarquement et une remontée. La manette standard est simulée. La trajectoire avance par pas de 0,1 s entre les manipulations pour limiter la durée du contrôle. Les clics, les menus et le rendu utilisent la page du jeu.
- `tools/spee-preview/verify-flight-console-browser.mjs` vérifie les deux claviers en français et en anglais, à 12 tailles de fenêtre de 320 × 568 à 1 536 × 864. Ce contrôle de disposition suspend le rafraîchissement du monde entre les redimensionnements.
