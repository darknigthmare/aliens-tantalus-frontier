# Xeno Trials V258 — Manifeste

Dans **Parcours individuels → Arbiter / Manifeste → Ouvrir · Joe de combat → Le pupitre**, retrouvez les deux sœurs d’[Écho](V257-GAMEPLAY.md) sur la passerelle du Tantalus. Huit témoins avaient quitté la station avant le vote. Pourquoi leurs signatures figurent-elles au bas d’une renonciation à embarquer ?

**Manifeste** se joue en français et en anglais, dans le jeu principal et dans l’édition autonome. Les douze dossiers sont accessibles dès le départ. Vous pouvez commencer par celui de votre choix, même sans avoir fini Écho.

## Suivre la navette

- **Les huit paraphes** retrace l’origine des signatures entre les registres de quart, de soins et de rationnement.
- **Le pont des passagers** confronte les étiquettes des huit sièges aux deux files qui attendent sur le quai.
- **Le dernier départ** vérifie la levée de la quarantaine, les clauses du contrat et les possibilités de retour à Orsay.

Chaque ensemble révèle sa conclusion après quatre dossiers terminés. Chaque dossier prête son combattant pour quatre chapitres à gagner dans l’ordre. La première victoire en finale donne l’autorisation permanente. Le journal de navette compte les 48 chapitres de Manifeste.

Pour retrouver une arène, ouvrez **Destinations accessibles**, choisissez le lieu puis **Trouver le chapitre**. Le jeu vous place sur la carte du chapitre pour lire ses règles avant le lancement. Une coche indique une arène déjà remportée. Un lieu ne vaut qu’un visa, même si vous y gagnez plusieurs combats dans différents parcours.

## Les douze premiers combats

Les neuf synthétiques ouvrent chacun une arène jusque-là absente des parcours individuels. Les trois Engineers complètent le dernier ensemble. Le chronomètre s’applique à chaque manche. Il faut en gagner deux.

| Ensemble | Combattant | Chapitre d’ouverture | Arène | Règle de départ |
| --- | --- | --- | --- | --- |
| 1 | Joe de combat | Le pupitre | Tantalus / Passerelle simulée | 60 s sans spéciaux |
| 1 | Joe albinos | Le dortoir | Habitat abandonné | 30 s |
| 1 | Synthétique albinos | La plume | Purdan / Colonie Zeta | 60 s |
| 1 | Joe acide | Le premier puits | Ryushi / Prosperity Wells | 60 s sans spéciaux |
| 2 | Synthétique acide | La paroi souple | Chambre de ruche simulée | 60 s |
| 2 | Joe cryo | L’orbite muette | Sphacteria / Orbite morte | 30 s, spéciaux verrouillés pendant 20 s |
| 2 | Synthétique cryo | Le premier tirage | Maginot / Passerelle | 60 s |
| 2 | Bombardier AFE2 | La plaine | Surface planétaire simulée | 30 s |
| 3 | Joe de protection | Le sas jaune | Station Epsilon / Quarantaine | 60 s sans spéciaux |
| 3 | Engineer de bataille | La plaque | LV-223 / Chambre des urnes | 75 s, spéciaux verrouillés pendant 20 s |
| 3 | Space Jockey originel | Le premier siège | LV-426 / Chambre du pilote | 60 s sans spéciaux |
| 3 | Engineer de pilotage | La première liste | Prometheus / Salle du module médical | 60 s |

Dans les épreuves de survie, vous pouvez battre l’adversaire ou rester en vie jusqu’à la fin du temps imparti. Si le briefing indique **1 PV**, les deux combattants commencent chaque manche avec un seul point de vie.

## Progression et sauvegardes

La V258 poursuit la V257 au commit parent `ecf8f606`. Les visas se calculent à partir des chapitres déjà validés dans tous les parcours. Les victoires antérieures comptent dès le chargement, sans nouveau champ de sauvegarde pour les visas. Le jeu conserve les nouveaux chapitres dans `modesV119.characterRoutesClearedV258` à mesure que vous les gagnez.

| Mesure | V257 | V258 | Gain |
| --- | ---: | ---: | ---: |
| Arènes utilisées en parcours | 123/132 | 132/132 | 9 |
| Arènes accessibles sur profil vierge | 60 | 69 | 9 |
| Synthétiques avec parcours | 32/41 | 41/41 | 9 |
| Engineers avec parcours | 10/13 | 13/13 | 3 |
| Xénomorphes avec parcours | 54/130 | 54/130 | 0 |
| Combattants avec parcours | 114/202 | 126/202 | 12 |
| Chapitres individuels | 456 | 504 | 48 |

## Vérifications et suite

Les essais automatisés ont remporté les 48 nouveaux combats contre le CPU avec reprise après sauvegarde. Un contrôle distinct a vérifié les 504 configurations de chapitre en préparant les victoires préalables nécessaires à leur ouverture. Le nombre de configurations contrôlées ne mesure pas les victoires en combat.

```sh
npm run test:trials:v258
node scripts/xeno-trials-completion-v258.mjs --html > /tmp/Xeno-Trials-V258-Avancement.html
```

Les 132 arènes existaient déjà. Le gain concerne leur présence dans les parcours. Le prochain chantier porte sur les **76 xénomorphes encore sans dossier**, soit 304 chapitres si le format de quatre combats est conservé. La couverture des parcours reste distincte du travail sur les animations, les illustrations et les autres exigences de la bible.
