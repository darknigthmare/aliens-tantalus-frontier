# RAPPORT VISUEL V110 - Reconstruction film-authored

V110 retire V109 comme reference canonique de level design. Les captures ci-dessous proviennent du renderer QA instrumente alimente par les plans V110 corriges. Elles ne sont pas presentees comme des captures du Vercel public.

## Verdict

- 20 chapitres / 60 salles explicitement authorees.
- 5 audits par chapitre, soit 100/100 passes finales.
- 501 instances de props canoniques explicites.
- 80 regles V110, 240 regles hybrides cumulees.
- Premiere iteration V110 rejetee par A5 pour un bug de coordonnees monde/local ; correction runtime + renderer, test de bornes puis rerendu complet des 60 salles.

## Comparaisons V109 -> V110

### FATHER

![FATHER V109 vers V110](screenshots/compare_father_v109_v110.png)

V109 utilisait une data-cathedral procedurale. V110 reconstruit la chapelle, le port manuel de Call vers FATHER et le relais de navigation.

### Dock du Betty

![Dock V109 vers V110](screenshots/compare_dock_v109_v110.png)

Le dock V110 privilegie les fonctions identifiables, les coutures d amarrage et la memoire spatiale reutilisee au chapitre 18.

## Audit des 20 chapitres

### 01 - Clone n°8

![Clone n°8](screenshots/chapter_01_ar01-clone-eight.png)

**Sequence de reference :** Réveil postopératoire -> extraction de la Reine -> tests/observation de Ripley 8
**Continuite :** `auriga-genetics`
**Audit final :** 5/5 PASS - moyenne 100/100

### 02 - Le Betty

![Le Betty](screenshots/chapter_02_ar02-betty-docking.png)

**Sequence de reference :** Approche du Betty -> baie d’amarrage Auriga -> contrôle militaire
**Continuite :** `auriga-dock`
**Audit final :** 5/5 PASS - moyenne 100/100

### 03 - Cargaison vivante

![Cargaison vivante](screenshots/chapter_03_ar03-host-cargo.png)

**Sequence de reference :** Couloir restreint -> chambre des cryotubes -> observation et système d’œufs au plafond
**Continuite :** `host-processing`
**Audit final :** 5/5 PASS - moyenne 100/100

### 04 - Confinement

![Confinement](screenshots/chapter_04_ar04-containment.png)

**Sequence de reference :** Galerie cellule -> commande de conditionnement -> observation scientifique
**Continuite :** `xeno-containment`
**Audit final :** 5/5 PASS - moyenne 100/100

### 05 - Sang acide

![Sang acide](screenshots/chapter_05_ar05-acid-breach.png)

**Sequence de reference :** Cellule des adultes -> sacrifice et corrosion du plancher -> sous-plancher de maintenance
**Continuite :** `containment-breach`
**Audit final :** 5/5 PASS - moyenne 100/100

### 06 - Effondrement de la sécurité

![Effondrement de la sécurité](screenshots/chapter_06_ar06-collapse.png)

**Sequence de reference :** Coursives d’évacuation -> poste sécurité -> baie des capsules
**Continuite :** `auriga-evacuation`
**Audit final :** 5/5 PASS - moyenne 100/100

### 07 - Alliance forcée

![Alliance forcée](screenshots/chapter_07_ar07-join-betty.png)

**Sequence de reference :** Grande salle de conférence/basket -> arrestation/fusillade -> sortie service
**Continuite :** `conference-hall`
**Audit final :** 5/5 PASS - moyenne 100/100

### 08 - Les sept précédentes

![Les sept précédentes](screenshots/chapter_08_ar08-clone-lab.png)

**Sequence de reference :** Archives clonage -> clones ratés numérotés -> Clone 7 et incinération
**Continuite :** `failed-clones`
**Audit final :** 5/5 PASS - moyenne 100/100

### 09 - Les hôtes

![Les hôtes](screenshots/chapter_09_ar09-host-room.png)

**Sequence de reference :** Zone d’incubation -> victimes/cryotubes ouverts -> Purvis vivant rejoint le groupe
**Continuite :** `host-ward`
**Audit final :** 5/5 PASS - moyenne 100/100

### 10 - Cuisines inondées

![Cuisines inondées](screenshots/chapter_10_ar10-flooded-kitchen.png)

**Sequence de reference :** Cooling tower approach -> flooded galley ~90 ft -> freight elevator exit
**Continuite :** `flooded-galley`
**Audit final :** 5/5 PASS - moyenne 100/100

### 11 - Le monte-charge

![Le monte-charge](screenshots/chapter_11_ar11-shaft.png)

**Sequence de reference :** Freight elevator base -> egg/facehugger trap -> vertical escape to upper landing
**Continuite :** `freight-shaft`
**Audit final :** 5/5 PASS - moyenne 100/100

### 12 - Trahison

![Trahison](screenshots/chapter_12_ar12-betrayal.png)

**Sequence de reference :** Coursive service -> Wren récupère arme/contrôle -> fusillade et regroupement
**Continuite :** `service-standoff`
**Audit final :** 5/5 PASS - moyenne 100/100

### 13 - Call

![Call](screenshots/chapter_13_ar13-call.png)

**Sequence de reference :** Accès chapelle -> connexion manuelle de Call à FATHER -> redirection/navigation
**Continuite :** `chapel-father`
**Audit final :** 5/5 PASS - moyenne 100/100

### 14 - Compte à rebours biologique

![Compte à rebours biologique](screenshots/chapter_14_ar14-purvis.png)

**Sequence de reference :** Level 1 vers Betty -> emergency override 45V -> confrontation Wren/Purvis
**Continuite :** `level1-to-betty`
**Audit final :** 5/5 PASS - moyenne 100/100

### 15 - La ruche de l’Auriga

![La ruche de l’Auriga](screenshots/chapter_15_ar15-hive.png)

**Sequence de reference :** Coursive contaminée -> capture de Ripley -> descente vers hive/waste tank
**Continuite :** `hive-transition`
**Audit final :** 5/5 PASS - moyenne 100/100

### 16 - Mutation de la Reine

![Mutation de la Reine](screenshots/chapter_16_ar16-queen-birth.png)

**Sequence de reference :** Hive bas -> Reine avec nouvel utérus -> Gediman cocooné
**Continuite :** `royal-waste-tank`
**Audit final :** 5/5 PASS - moyenne 100/100

### 17 - Le Newborn

![Le Newborn](screenshots/chapter_17_ar17-newborn.png)

**Sequence de reference :** Naissance dans la même chambre royale -> meurtre de la Reine/Gediman -> fuite de Ripley
**Continuite :** `royal-waste-tank`
**Audit final :** 5/5 PASS - moyenne 100/100

### 18 - Course vers le Betty

![Course vers le Betty](screenshots/chapter_18_ar18-run-to-betty.png)

**Sequence de reference :** Level 1 endommagé -> baie d’amarrage -> rampe du Betty avant impact
**Continuite :** `dock-escape`
**Audit final :** 5/5 PASS - moyenne 100/100

### 19 - Passager clandestin

![Passager clandestin](screenshots/chapter_19_ar19-newborn-aboard.png)

**Sequence de reference :** Betty cargo hold -> auxiliary/service route -> Newborn corners Call and kills Distephano
**Continuite :** `betty-interior`
**Audit final :** 5/5 PASS - moyenne 100/100

### 20 - Décompression

![Décompression](screenshots/chapter_20_ar20-airlock.png)

**Sequence de reference :** Cargo/airlock du Betty -> hublot -> sang acide et décompression
**Continuite :** `betty-final`
**Audit final :** 5/5 PASS - moyenne 100/100

## Vue globale

![Contact sheet 20 chapitres](screenshots/contact_sheet_20_chapters_v110.png)

## Dashboard des cinq audits

![Audit dashboard](screenshots/audit_dashboard_v110.png)

## Sources de conception

- **Alien Resurrection (1997)** - Primary visual/canonical sequence reference. - film://alien-resurrection
- **American Cinematographer - Malevolent Mutations: Alien Resurrection** - Production design, built-in lighting, gratings, ribs, cavernous sets. - https://theasc.com/articles/alien-resurrection
- **Alien Resurrection screenplay** - Room functions, host chamber, conference hall, FATHER/45V, route beats. - https://assets.scriptslug.com/live/pdf/scripts/alien-resurrection-1997.pdf
- **GameSpot - Alien Resurrection Update** - Secondary source for production drawings/unfilmed ship areas only. - https://www.gamespot.com/articles/alien-resurrection-update/1100-2452148/
- **GameSpot - Aliens: Infestation Review** - 2D ship exploration/readability benchmark. - https://www.gamespot.com/reviews/aliens-infestation-review/1900-6346310/
- **MobyGames - Alien vs. Predator (Arcade, 1994)** - 2.5D brawler staging reference only. - https://www.mobygames.com/game/63136/alien-vs-predator/

## Regle de production retenue

A partir de V110, aucun prop canonique ne doit etre place parce qu une recette de densite veut remplir un vide. Chaque cluster doit etre rattache a une fonction de set, un beat du film, une circulation de maintenance ou une necessite de lisibilite de gameplay. Les adaptations du genre n ont pas le droit de redefinir l architecture du film.