# Xeno Trials V254 — Huit heures de moins

Cette version prolonge la [boîte noire du Nérée](V253-GAMEPLAY.md) publiée au commit `db3d719c`. La gare d’Orsay, son équipe et la disparition des salaires sont une histoire originale du projet. Les identités de combat servent de prête-noms aux deux camps dans MIRE.

## Quart de nuit

Ouvrir **Parcours individuels**, puis **Arbiter / Quart de nuit d’Orsay**. La direction alimente une caisse de paris avec les salaires de huit heures de travail. Choisir **Ouvrir le dossier** pour retrouver le parcours inachevé le plus avancé d’un poste. Chaque dossier prête son combattant pendant quatre chapitres. La dernière victoire accorde l’autorisation permanente.

| Heure et poste | Équipe de nuit | Direction | Enjeu du relais | Durée et CPU |
| --- | --- | --- | --- | --- |
| 22 h · Portique | Stalker Arcade | Synthétique DD | Première heure de salaire | 45 s · Initiation |
| Minuit · Pesée | Porteur APE | Snake Alien | Prime de risque | 60 s · Standard |
| 02 h · Convoyeur | Ultramorph | Mechanoid | Prime de rendement | 75 s · Standard |
| 04 h · Guichet | Engineer Armure de guerre | TecSek | Solde du quart | 90 s · Difficile |

Une fois les deux dossiers d’un poste terminés, **Contester** lance un relais de deux contre deux sur le quai. Runner et Warrior sont disponibles en réserve dès le premier relais. Chaque nouvelle paire habilitée permet de faire appel au représentant de nuit d’un autre poste. Le représentant de la direction de ce même poste accompagne automatiquement l’équipe adverse. On peut vérifier les deux réserves avant de jouer. Les choix sont conservés au retour de pause.

Chaque victoire rend la somme contestée à l’équipe de nuit. Une seule manche gagnée suffit, y compris avec le remplaçant actif à la fin. Les quatre restitutions révèlent le dénouement. Rejouer un poste ne modifie ni crédits, ni expérience, ni statistiques des duels de carrière.

## Orsay / Quai de nuit

L’arène 132 est disponible dans la catégorie des simulations. Le sas au fond du hall, les piliers, la voie suspendue, la rambarde, le plancher et le bord avant se déplacent à des profondeurs différentes. Le plancher suit la même projection que les pieds des combattants. Sur un cycle de 18 secondes, le signal commence à 2 s, les wagons traversent le fond entre 4 et 12 s, puis la vapeur se dissipe à 15 s. La rame revient en sens inverse au cycle suivant. Le convoi et la vapeur sont décoratifs. La pause et la relecture suivent l’horloge du match. La réduction des mouvements immobilise les éléments d’ambiance.

## Combat

- Sur les 24 vagues précédant les finales des 11 mini-jeux de horde, abattre le meneur marqué en premier étourdit les autres membres du détachement de 0,50 à 0,90 s selon son rôle. Un premier KO groupé incluant le meneur compte aussi. Les renforts, les projectiles déjà partis et les boss ne sont pas affectés.
- En duel libre Initiation ou Standard, certaines paires permettent au CPU de tenter une prise après une pression rapprochée. Une brève garde annonce sa tentative. Dans le duel miroir du Warrior, elle dure 25 ticks en Initiation et 16 en Standard à 120 Hz. Le retrait, le saut, la garde ou une interruption changent l’issue. Les coûts et la rupture de prise suivent le contrat de combat existant.
- **Retourner sa garde**, quatorzième atelier avancé, propose 30 modèles compatibles. Bloquer la première frappe, relâcher pendant le franchissement, pivoter, bloquer la lourde de l’autre côté puis riposter avec une légère pendant sa récupération. Le miroir ou un second joueur au clavier peuvent assurer la réplique. Seule la certification est persistante.

## Dessins et animation

Le lot utilise les références du **Pack 270926** fourni au projet. Les neuf identités étaient dépourvues de planche peinte dans le registre précédent. Chaque ligne d’attaque ajoute préparation, contact, récupération et garde.

| Action | Modèles |
| --- | --- |
| Légère | Drone bleu, Jerri I |
| Lourde | Reine bleue, Jerri II, King Extermination, Roi vert, Rogue King, Space Jockey géant, Gorillaxeno |
| Marche | Drone bleu, quatre dessins supplémentaires |

Le cycle du Drone bleu alterne les doubles appuis et les passages sur une patte. La distance parcourue dans le sens du regard pilote les images, y compris au recul. Les deux demi-pas mesurent 236 et 247 pixels sur une stature de 451 pixels. L’arrêt, le saut, la défense et les attaques gardent leur priorité. Sur les lourdes confirmées en duel au sol, le décalage du dessin est borné par les appuis. Aucune collision ni valeur de dégâts n’en dépend.

Les dix PNG conservent leurs octets de sortie et leurs coordonnées mesurées. Une variante debout du Roi vert a été refusée et écartée. La planche accroupie a passé les contrôles. Les dessins restent des adaptations des références fournies. La fidélité exacte n’est pas certifiée.

## Sauvegarde et contrôle

Les deux éditions partagent les chapitres dans `modesV119.characterRoutesClearedV254` et les restitutions dans la liste facultative `shiftV254`. Une restitution nécessite deux dossiers complets et leurs autorisations. L’import autonome contrôle les identifiants et refuse les doublons et les preuves impossibles à restaurer. En cas d’échec d’écriture, le résultat reste en attente pour le même profil. Une reprise ne rejoue pas le gain. Les votes de l’Atlas et les preuves du Nérée restent indépendants.

- Lancer `npm run test:trials:v254`. Les fixtures donnent les habilitations pour isoler les tests des relais. La suite des parcours acquiert séparément les 32 chapitres contre le CPU. Les tests de la borne simulent une erreur de stockage. Les contrôles de menu passent aussi par des profils issus de victoires réelles du moteur.
- Depuis un dépôt complet, lancer `npm run build:trials`, `npm run check:built` et `npm run check:trials:built`. Servir `dist-xeno-trials` par HTTP local ou HTTPS. Tester une première installation en ligne puis le menu et les dossiers hors ligne. La préparation des médias d’un duel reste distincte.
- Les essais Chromium utilisent des événements clavier simulés. Ils couvrent notamment le cycle du quai, la marche dans les deux sens, les 18 impacts rapprochés en miroir, la pause, les réserves, une victoire au Portique et sa restauration. Ces essais ne valident pas une manette physique ni tous les affrontements entre modèles différents.

Le catalogue contient 202 modèles, 132 arènes et 66 parcours pour 264 chapitres. Il reste 136 modèles sans dossier dédié. Le registre peint atteint 652 dessins sur 164 planches. Sur la [matrice V250](V250-GAMEPLAY.md), les 27 phases d’attaque et neuf gardes laissent 8 072 emplacements principaux et 1 145 complémentaires avant tout reclassement de la locomotion. Les quatre dessins de marche sont comptés séparément. La couverture de la Bible reste partielle.
