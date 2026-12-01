# QA REPORT V106

## Resultat

**V106 : 64/64 PASS**

**Regression cumulative V92-V106 : 604/604 PASS**

## Couverture V106

- 21/21 arenes 2.5D associees a une couche aftermath V106 ;
- 84/84 ancrages de corps ;
- 63/63 ancrages acides ;
- 168/168 props identitaires ;
- 42/42 projecteurs d'alerte ;
- 42/42 profils de sweep multi-lignes ;
- 315/315 contrats de hit reaction ;
- corps et mares bornes en quantite ;
- disparition temporelle des traces ;
- acide dangereux uniquement sur la meme ligne ;
- sweep large capable de couvrir une ligne adjacente ou plus ;
- sweep etroit incapable de toucher une ligne distante ;
- quatre niveaux d'alerte ;
- sauvegarde/reprise V106 ;
- rejet d'un schema V106 incompatible ;
- payload de resolution V106 ;
- final 2D protege.

## Installation / rollback

- main propre -> V106 x2 : PASS ;
- V92 -> V106 -> V92 : PASS ;
- V93 -> V106 -> V93 : PASS ;
- V94 -> V106 -> V94 : PASS ;
- V95 -> V106 -> V95 : PASS ;
- V96 -> V106 -> V96 : PASS ;
- V97 -> V106 -> V97 : PASS ;
- V98 -> V106 -> V98 : PASS ;
- V99 -> V106 -> V99 : PASS ;
- V100 -> V106 -> V100 : PASS ;
- V101 -> V106 -> V101 : PASS ;
- V102 -> V106 -> V102 : PASS ;
- V103 -> V106 -> V103 : PASS ;
- V104 -> V106 -> V104 : PASS ;
- V105 -> V106 -> V105 : PASS.

## Statique

- 111/111 fichiers JS/MJS : `node --check` PASS ;
- `visual/v106-scenes.json` : generation PASS ;
- rapport illustre V106 : generation et inspection visuelle requises avant packaging final.

## Limitation declaree

Chromium dans l'environnement d'execution bloque les navigations locales avec `ERR_BLOCKED_BY_ADMINISTRATOR`. Les captures V106 sont donc issues du renderer QA instrumente alimente par les donnees reelles V106, et ne sont pas presentees comme des captures du deploiement public Vercel.
