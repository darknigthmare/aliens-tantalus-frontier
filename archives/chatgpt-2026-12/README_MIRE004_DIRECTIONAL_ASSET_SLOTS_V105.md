# MIRE 004 - Slots d'animations directionnelles V105

Les animations directionnelles sont facultatives. Le runtime V105 fonctionne sans ces fichiers et conserve les timings/hitboxes existants.

## Chemins conseilles

`assets/mire004/v105/ripley8/`
- ripley-front-idle.png
- ripley-front-step.png
- ripley-front-fire.png
- ripley-front-evade.png
- ripley-back-idle.png
- ripley-back-step.png
- ripley-back-fire.png
- ripley-back-evade.png
- ripley-side-idle.png
- ripley-side-run.png
- ripley-side-fire.png
- ripley-side-evade.png

`assets/mire004/v105/crew/`
- crew-front-idle.png / crew-front-step.png / crew-front-fire.png
- crew-back-idle.png / crew-back-step.png / crew-back-fire.png
- crew-side-idle.png / crew-side-run.png / crew-side-fire.png

`assets/mire004/v105/xeno/`
- xeno-front-stalk.png / xeno-front-advance.png / xeno-front-strike.png
- xeno-back-stalk.png / xeno-back-advance.png / xeno-back-strike.png
- xeno-side-stalk.png / xeno-side-run.png / xeno-side-strike.png

`assets/mire004/v105/facehugger/`
- front/back/side: idle, scuttle, pounce

`assets/mire004/v105/newborn/`
- front/back/side: idle, advance/run, swipe

## Regle de fallback

Si le fichier ou l'atlas directionnel n'existe pas, le runtime conserve la logique V105 et utilise l'animation laterale existante. Aucun asset manquant ne doit bloquer le jeu.
