# Rapport visuel V106 - Alien Resurrection Hybrid

## Nature des captures

Les images de ce rapport proviennent du **renderer QA instrumente V106** alimente directement par les donnees de level design, navigation, animation, combat et aftermath du build. Le navigateur Chromium local etant bloque par politique d'environnement, elles ne sont pas presentees comme des captures du Vercel public.

## 00 - Comparaison V105 / V106

![Comparaison](screenshots/00_v105_v106_comparison.png)

V105 pose les animations directionnelles et le combat par ligne. V106 ajoute les traces de combat, les etats d'alerte et le dressing identitaire.

## 01 - Dock du Betty : hit reaction + contact

![Dock](screenshots/01_ch02_hit_alert.png)

Ripley recoit une reaction directionnelle de hit. L'alerte `CONTACT` active les projecteurs rouges sans effacer les lignes ni l'objectif.

## 02 - Alliance forcee : sweep multi-lignes

![Sweep](screenshots/02_ch07_multi_lane_sweep.png)

Le balayage lourd affiche sa zone d'impact au sol avant resolution et couvre plusieurs lignes de profondeur.

## 03 - Ruche : corps + mares acides

![Ruche](screenshots/03_ch15_aftermath_acid.png)

Les morts Xenomorphes laissent une information spatiale temporaire. Les mares acides restent liees a leur ligne et sont limitees en quantite.

## 04 - Chambre royale : alerte critique

![Critical](screenshots/04_ch16_critical_alert.png)

L'etat critique intensifie la lumiere d'alerte tout en laissant lisibles ennemis, telegraphes et balise.

## 05 - Course vers le Betty : dressing identitaire

![Chase](screenshots/05_ch18_dressing_chase.png)

Le dressing V106 complete les micro-props V105 sans creer de nouvelles collisions invisibles.

## 06 - Ruche apres combat : retour au calme

![Afterbattle](screenshots/06_ch15_afterbattle.png)

Apres disparition des menaces, l'alerte revient au calme alors que l'aftermath subsiste encore temporairement.

## 07 - Final Newborn : profil 2D protege

![Final](screenshots/07_ch20_final_profile.png)

Le final hublot / poignee / decompression reste volontairement 2D et n'adopte ni sweep de profondeur ni mare acide V106.

## 08 - Console MIRE / Codex V106

![Console](screenshots/08_console_v106_codex.png)

La Console expose les compteurs V106 et les douze regles B01-B12. Le Codex hybride atteint 64 regles.

## Qualification

- V106 : 64/64 tests PASS.
- Regression cumulative V92-V106 : 604/604 tests PASS.
- Installateur : main propre x2 + V92-V105 -> V106 -> rollback exact PASS.
- Syntaxe : 111 fichiers JS/MJS PASS.
