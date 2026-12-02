# Alien Resurrection DLC V106 - Arena Aftermath & Alertes

V106 est une extension cumulative de V92-V105. Elle conserve les 20 chapitres, le mode hybride, les systemes Replay/Director, les objectifs, la sauvegarde MIRE et les sequences 2D protegees.

## Ajouts principaux

- reactions de hit directionnelles `front/back/side` pour Ripley, crew, Xenomorphes, Facehuggers et Newborn ;
- deux profils d'attaque lourde multi-lignes par arene, avec telegraphe et windup ;
- corps Xenomorphes persistants apres la mort, bornes en quantite et duree ;
- mares acides post-combat persistantes, sauvegardees et dangereuses uniquement sur la ligne occupee ;
- quatre etats d'eclairage d'alerte : `calm`, `contact`, `combat`, `critical` ;
- huit props identitaires supplementaires par arene, distincts des cinq micro-props V105 ;
- sauvegarde/reprise V106 sous `specialOperation.alienResurrectionV106` ;
- Codex hybride porte a 64 regles.

## Densite V106

Sur les 21 arenes 2.5D :

- 84 ancrages de corps ;
- 63 ancrages de mares acides ;
- 168 props identitaires ;
- 42 projecteurs d'alerte ;
- 42 profils de balayage multi-lignes ;
- 315 contrats de reaction de hit.

## Logique d'alerte

- `calm` : aucune menace active ;
- `contact` : au moins un hostile actif ;
- `combat` : trois hostiles ou plus, ou un balayage lourd en preparation ;
- `critical` : Ripley sous environ 34% de sante ou boss actif.

L'alerte modifie uniquement la presentation et la lisibilite : elle ne change pas silencieusement les statistiques d'ennemis.

## Aftermath

Les corps et mares acides sont temporaires et limites pour eviter l'accumulation infinie. Les mares acides suivent la ligne de profondeur : un joueur sur une autre ligne n'est pas touche. Le final Newborn reste integralement en profil 2D.

## Compatibilite

L'installateur V106 accepte une base propre ainsi que V92 a V105. Le rollback restaure exactement l'etat precedent.
