# Rapport visuel V105 - Alien Resurrection Hybrid

## Nature des captures

Les images de ce rapport proviennent du **renderer QA instrumente V105** alimente directement par les donnees de level design, navigation, combat, animation et eclairage du build. Elles ne sont pas presentees comme des captures du Vercel public, puisque V105 n'est pas deployee.

## 00 - Comparaison V104 / V105

![Comparaison](screenshots/00_v104_v105_comparison.png)

V104 structure les lignes et portails. V105 ajoute animation directionnelle, ombres de contact, micro-dressing, zones lumineuses et telegraphes de combat.

## 01 - Dock du Betty : orientation FRONT

![Dock](screenshots/01_ch02_directional_lighting.png)

Ripley se deplace vers l'avant de la profondeur. Les acteurs utilisent leurs contrats directionnels, trois zones lumineuses traversent l'arene et l'attaque Xeno est telegraphiee au sol.

## 02 - Gymnase : attaque SIDE

![Gym](screenshots/02_ch07_side_attack.png)

La pose de tir laterale reste la reference lorsque l'action se deroule sur l'axe horizontal. Les compagnons sont repartis sur plusieurs lignes.

## 03 - Ruche : collisions de groupe

![Ruche](screenshots/03_ch15_crowd_collision.png)

La separation anti-pile empeche plusieurs Xenomorphes de fusionner visuellement sur une seule silhouette tout en conservant leurs lignes d'attaque.

## 04 - Chambre royale : lumiere de profondeur

![Queen](screenshots/04_ch16_depth_lights.png)

Le premier, milieu et arriere-plan recoivent des gains lumineux differents. Les ombres de contact restent uniquement visuelles.

## 05 - Course vers le Betty : telegraphe + couture

![Chase](screenshots/05_ch18_attack_telegraph.png)

Le telegraphe au sol annonce la ligne d'impact sans ajouter une grosse icone HUD. La transition de perspective reste architecturale et explicite.

## 06 - Dock : occultation + ombres

![Occlusion](screenshots/06_ch02_occlusion_shadows.png)

Le premier plan continue de s'effacer lorsqu'il masque Ripley, tandis que les nouvelles ombres de contact maintiennent l'ancrage des silhouettes au sol.

## 07 - Final Newborn : profil 2D protege

![Final](screenshots/07_ch20_final_profile_v105.png)

Le final hublot / poignee / decompression reste volontairement 2D. V105 ne convertit pas les sequences ou la precision mecanique doit primer.

## 08 - Console MIRE / Codex V105

![Console](screenshots/08_console_v105_codex.png)

Le nouvel encart du Codex expose les contrats d'animation, les compteurs par arene et les douze regles A01-A12.

## Qualification

- V105 : 53/53 tests PASS.
- Regression cumulative V92-V105 : 540/540 tests PASS.
- Installateur : main propre x2 + V92-V104 -> V105 -> rollback exact PASS.
- Syntaxe : 102 fichiers JS/MJS PASS.
- JSON / scenes visuelles : PASS.
