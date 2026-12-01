# RAPPORT ILLUSTRÉ — ALIENS 1986 v104

## Nature des captures

Ces images ne sont **pas** des concept arts. Elles sont produites par `report-captures/render-v104-captures.mjs`, qui appelle directement les fonctions du renderer v104 : profils de famille, 10 plans de parallaxe, foregrounds, grade et éléments du plan gameplay.

Le harness local ne possède pas les PNG complets du dépôt Tantalus. Les captures utilisent donc le **fallback procédural v104**. Dans le jeu complet, `ensureAliens1986ParallaxAssetsV104()` tente d'abord de charger les vrais FAR/MID/FOREGROUND existants (`tantalus-mission`, `colony-multiroute`, `planet-exterior`) avant de retomber sur ce fallback.

---

## Capture 1 — Hadley's Hope / Colony Ruin

![Hadley v104](report-captures/v104-hadley-runtime-qa.png)

**Ce que la capture valide :** silhouette coloniale multi-plans, architecture MID différenciée, câbles/occlusion FOREGROUND, état DAMAGED, lisibilité du plan gameplay et présence d'une profondeur au-delà de la plateforme.

---

## Capture 2 — Medlab / Clinical Breach

![Medlab v104](report-captures/v104-medlab-runtime-qa.png)

**Ce que la capture valide :** famille clinique identifiable, panneaux/verre/tanks distincts du reste de la colonie, palette médicale froide + alarme, segmentation MID/NEAR et budget d'occlusion réduit pour les Facehuggers.

---

## Capture 3 — Nursery Royal

![Nursery v104](report-captures/v104-nursery-runtime-qa.png)

**Ce que la capture valide :** famille royale différente de la ruche standard, macro-silhouette, champs d'œufs à plusieurs profondeurs, ribs/résine en MID et FOREGROUND, grade royal et densité volontairement supérieure tout en conservant le corridor de gameplay.

---

## Capture 4 — Sulaco Emergency / Hangar final

![Sulaco v104](report-captures/v104-sulaco-runtime-qa.png)

**Ce que la capture valide :** changement CLEAN → EMERGENCY/BREACH, bulkheads militaires, grands volumes de hangar, foreground industriel et maintien de l'espace central nécessaire au duel P-5000/Reine.

---

## Résultat QA visuel

- les quatre familles choisies produisent des silhouettes différentes ;
- le même renderer gère intérieur colonial, médical, ruche royale et hangar militaire ;
- aucune couche de décor ne devient collision par effet de parallaxe ;
- v103 reste l'autorité de profondeur gameplay ;
- le foreground est limité par un budget de famille ;
- reduced-motion et high-contrast sont couverts par le CSS v104 ;
- les futurs assets dédiés pourront remplacer chaque slot sans modifier le graph du niveau.

## Prochaine cible de QA visuelle

Dans une copie complète du dépôt avec tous ses assets montés : refaire les mêmes quatre vues avec les vrais PNG FAR/MID/FOREGROUND, puis ajouter une matrice entrée/milieu/combat/état-détruit pour chacun des 16 chapitres.
