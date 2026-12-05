# RAPPORT ILLUSTRÉ — DLC Aliens 1986 v103

## Nature des captures

Les images de ce rapport ne sont **pas des concepts générés**. Elles proviennent d'un harness QA local qui importe et exécute les vrais modules `aliens-1986-runtime-v102.js`, `aliens-1986-hybrid-physics-v103.js` et `aliens-1986-runtime-v103.js`, avec les vrais profils v88/v90/v94/v102.

Le dépôt complet et tous ses assets PNG ne peuvent pas être clonés depuis le conteneur de cette session (réseau Git bloqué). Ces captures montrent donc la **géométrie/physique calculée par le runtime** sous une représentation QA simplifiée ; elles ne prétendent pas être le rendu artistique final du build public.

## Capture 1 — Sentry Corridor / pression continue

![Sentry Corridor v103](report-captures/v103-sentry-runtime-qa.png)

Points vérifiés visuellement :
- room `aliens86-room-c09-p3` en `DEPTH` ;
- Marines et Xénos répartis sur plusieurs lanes ;
- deux sentry guns affectées à leur profondeur ;
- tri fond → avant ;
- caméra stabilisée ;
- les tirs de sentry v103 ne sélectionnent plus une cible hors lane et ne gaspillent donc plus leurs munitions.

## Capture 2 — Nurserie / Reine

![Nurserie v103](report-captures/v103-nursery-runtime-qa.png)

Points vérifiés :
- room `aliens86-room-c14-p3` en `DEPTH` ;
- Newt suit la profondeur de l'escouade ;
- Xénos répartis sur les lanes ;
- Reine conservée comme acteur royal et toujours compatible avec la continuité v90/v93 ;
- œufs/props restent des objets de profondeur et non de simples overlays.

## Capture 3 — Duel P-5000

![P-5000 v103](report-captures/v103-p5000-runtime-qa.png)

Points vérifiés :
- room `aliens86-room-c16-p3` en `SETPIECE` ;
- P-5000 possède sa propre profondeur ;
- collision de ram filtrée par lane ;
- Reine rejoint la profondeur du joueur au lieu d'attaquer à travers le plan ;
- `power-loader-airlock` reste une exception d'autorité et ne peut pas être bloqué par le filtre v103.

## État brut

Le fichier `report-captures/V103_RUNTIME_CAPTURE_STATE.json` contient l'état calculé ayant servi à ces trois captures : room, mode, lanes, profondeurs acteurs/véhicules, caméra et télémétrie v103.
