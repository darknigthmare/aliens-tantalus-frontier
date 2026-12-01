# QA REPORT V107

## Résultat

**V107 : 56/56 PASS**

**Régression cumulative V92-V107 : 660/660 PASS**

## Couverture V107

- 21/21 arènes 2.5D associées à une couche résilience V107 ;
- 42/42 nœuds de corrosion ;
- 105/105 relais d’alerte ;
- 63/63 circuits d’urgence ;
- 84/84 volumes de corps souples ;
- 126/126 decals structurels ;
- reroutage vers un portail sain ;
- fallback quand tous les portails autour d’un obstacle sont corrodés ;
- Ripley non déplacée par les corps ;
- propagation L3 -> L2/L4 -> L1/L5 avec atténuation ;
- réveil d’un ennemi voisin uniquement après franchissement du seuil ;
- ligne distante encore non alertée quand la propagation est insuffisante ;
- lecture directe des blessures compagnons V96 ;
- compagnon critique sans mort historique inventée ;
- urgence Auriga saine / dégradée / blackout ;
- sauvegarde/reprise V107 ;
- rejet d’un schéma V107 incompatible ;
- payload de résolution V107 ;
- final 2D protégé.

## Installation / rollback

- main propre -> V107 x2 : PASS ;
- V92 -> V107 -> V92 : PASS ;
- V93 -> V107 -> V93 : PASS ;
- V94 -> V107 -> V94 : PASS ;
- V95 -> V107 -> V95 : PASS ;
- V96 -> V107 -> V96 : PASS ;
- V97 -> V107 -> V97 : PASS ;
- V98 -> V107 -> V98 : PASS ;
- V99 -> V107 -> V99 : PASS ;
- V100 -> V107 -> V100 : PASS ;
- V101 -> V107 -> V101 : PASS ;
- V102 -> V107 -> V102 : PASS ;
- V103 -> V107 -> V103 : PASS ;
- V104 -> V107 -> V104 : PASS ;
- V105 -> V107 -> V105 : PASS ;
- V106 -> V107 -> V106 : PASS.

## Statique

- 119/119 fichiers JS/MJS : `node --check` PASS ;
- `visual/v107-scenes.json` : génération PASS ;
- captures V107 : inspection visuelle PASS ;
- rapport PDF V107 : rendu/inspection requis avant packaging final.

## Politique de capture

Les captures V107 proviennent du renderer QA instrumenté alimenté par les données du build. Elles ne sont pas présentées comme des captures du Vercel public.
