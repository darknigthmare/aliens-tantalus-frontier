# Xeno Trials V257 — Écho

Écho poursuit [Cadence](V256-GAMEPLAY.md) au commit `479b2934`. Le jeu principal et le jeu autonome partagent les modules de combat, les menus et les données. Les récits, les signaux sonores, les effets et les nouveaux plans de décor sont originaux. Les modèles et les fonds proviennent du projet.

## La minute manquante

Ouvrir **Parcours individuels → Arbiter / Écho · 03∶17 → Joe tactique → La file de service**. Deux sœurs se disputent une cargaison. L’enregistrement officiel a coupé la déposition de l’aînée après « Je cède ». Quatre canaux permettent de reconstituer la minute contestée.

- Chacun des quatre canaux réunit six dossiers. Un dossier prête son combattant pour quatre épreuves. Lire les contraintes dans le briefing avant de lancer un combat.
- Remporter au moins un chapitre sur chaque canal pour révéler ses secondes. Relier les quatre repères du plus ancien au plus récent. Une erreur permet de recommencer. Résoudre l’énigme révèle un fragment du récit sans dépenser de crédits.
- Terminer les six dossiers d’un même canal pour lire sa conclusion. L’ordre des canaux reste libre. Les chapitres gagnés sont conservés dans `modesV119.characterRoutesClearedV257`. Les branchements du récepteur restent locaux à la consultation.

Les 96 chapitres français et anglais emploient 96 adversaires et 96 arènes distincts dans la série. Les sauvegardes antérieures conservent leurs parcours. Pour relire un replay de la V256, conserver son moteur d’origine. Le changement de comportement du CPU modifie l’empreinte de simulation.

## Balises de la Horde

Dans **Horde**, après les trois protocoles Cadence, choisir **Écho 01 · Passerelle**. Chaque vague annonce une bande lumineuse pendant 1,5 seconde. Suivre son déplacement au sol pendant les 2,5 secondes suivantes. La charge progresse deux fois plus vite quand on occupe seul la bande. Un verrouillage rend jusqu’à 24 points d’endurance et permet d’intercepter des projectiles. En cas d’échec, sauter ou sortir de la bande au retour du signal évite de perdre jusqu’à 12 points. L’objectif est facultatif. Éliminer les adversaires suffit pour passer à la vague suivante.

| Protocole | Adversaires | PV des trois vagues | Maximum simultané |
| --- | ---: | --- | ---: |
| Passerelle | 24 | 15 / 17 / 19 | 6 |
| Bande témoin | 26 | 16 / 18 / 20 | 6 |
| Couloir de sortie | 30 | 17 / 19 / 21 | 8 |

## Lire le combat

- Douze défenseurs CPU peuvent rompre une prise au sol avant de subir des dégâts. L’efficacité de la rupture dépend de l’adversaire, du temps restant et des ressources. En Avancé, surveiller la frappe légère à courte portée ou le retrait après la rupture.
- Les deux barres de vie affichent les PV actuels dès le contact. La trace rouge conserve la perte récente pendant 48 pas de simulation puis s’efface en 54 pas à 120 Hz. Elle peut regrouper plusieurs coups. Le réglage **Trace des dégâts** est dans la pause. Le chiffre de perte disparaît à faible largeur.
- Douze animations de huit images distinguent les impacts, les défenses et la riposte. La réduction des mouvements conserve les repères fixes. Les 16 signaux audio de la série couvrent aussi les balises, les fins de manche et les confrontations. Les timbres varient avec la famille.
- Trois plans arrière supplémentaires animent chaque décor historique concerné. Un balayage d’échantillons, une turbine, une pulsation de sève, un transit orbital, un treuil et un front nuageux suivent la caméra. Ces événements restent visuels. La réduction des mouvements fige leur animation et limite la parallaxe.

## Mesurer chaque livraison

À chaque livraison, donner la valeur précédente, le gain, le total actuel et le reste quand la cible est connue. Distinguer les contenus jouables, les images dédiées, les variantes partagées et les contrôles effectivement réalisés. Le rapport utilise les catalogues du jeu et permet de retrouver chaque modèle ou arène. Il ne lit aucune sauvegarde.

| Mesure | V256 | V257 | Reste |
| --- | ---: | ---: | ---: |
| Modèles avec parcours | 90 sur 202 | 114 sur 202 | 88 |
| Chapitres individuels | 360 | 456 | 352 au format de quatre par dossier |
| Protocoles hors missions Arbiter | 94 | 97 | Cible ouverte |
| Vagues | 404 | 413 | Cible ouverte |
| Apparitions en Horde | 3 929 | 4 009 | Cible ouverte |
| Arènes avec profil de scène, profondeur ou séquence dédiée | 126 sur 132 | 132 sur 132 | 0 pour ce critère |
| Modèles avec dessin répertorié V240–V254 | 76 sur 202 | 76 sur 202 | 126 |
| Sélection, entrée et victoire présentes dans ce registre | 30 sur 202 | 30 sur 202 | 172 |

Les 88 parcours restants concernent 76 xénomorphes, 9 synthétiques et 3 Engineers. Neuf arènes restent inutilisées en parcours individuel. Une fiche avec trois poses ne garantit pas trois animations complètes. Les 96 sprites d’impact sont comptés séparément des 652 dessins de personnages. Les 206 couples de prise compatibles désignent des possibilités du moteur.

Les 66 exigences de la bible et de ses deux extensions gardent dans le rapport leur état historique V250. Le réseau, le classement et l’avatar figurent notamment parmi les travaux ouverts. Les proportions par domaine reposent sur des dénominateurs différents. Les additionner ne donnerait pas un taux de finition du jeu.

```sh
node scripts/xeno-trials-completion-v257.mjs --html > /tmp/Xeno-Trials-V257-Avancement.html
node scripts/xeno-trials-completion-v257.mjs > /tmp/Xeno-Trials-V257-Avancement.json
npm run test:trials:v257
```
