# Aliens: Tantalus Frontier — MIRE Archive 004 / Alien Resurrection V95

Pack cumulatif **V92 + V93 + V94 + V95**. Il transforme la reconstitution de l’USM Auriga et du Betty en campagne MIRE de 20 chapitres plein format, avec sauvegarde isolée, casting persistant, IA dédiée, Ripley 8, Purvis, Call/FATHER, cuisines noyées, ruche et finale du Newborn par décompression.

## Nouveautés V95

V95 ajoute une couche de rejouabilité et de finition sans altérer la route cinéma obligatoire :

- **20 objectifs secondaires**, un par chapitre ;
- **22 nœuds physiques** d’objectifs, dont trois balises distinctes dans la ruche ;
- **7 chapitres à deux routes physiques** (14 nœuds de choix) ;
- consommation d’oxygène réellement différente selon la route des cuisines noyées ;
- stabilisation facultative de Purvis (+10 s) ;
- réserve d’air, munitions, cloison du Betty et enregistreur final réellement interactifs ;
- **directeur de tension** avec incidents ambiants, blackouts, révélations tracker et au maximum un renfort dynamique non bloquant par chapitre compatible ;
- soutien actif du Betty : Call scanne, Johner/Christie/Distephano couvrent, Vriess ravitaille, Elgyn stabilise la cohésion ;
- cohésion d’équipage persistante ;
- **note de reconstruction MIRE S/A/B/C/D** calculée à partir des preuves, maîtrises, secondaires, chronologie, synchronisation et survie ;
- migration automatique V94 → V95.

Les objectifs V95 sont **facultatifs** : les manquer est enregistré, mais ne peut pas soft-locker la campagne principale.

## Installer

Depuis le dossier extrait du pack :

```bash
node scripts/install-alien-resurrection-v95.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

Puis dans le projet cible :

```bash
node scripts/verify-alien-resurrection-v95.mjs
npm run check
```

L’installateur accepte un `main` propre, V92, V93 ou V94. Il est idempotent et crée `.alien-resurrection-v95-backup`. Le script de rollback V95 est copié dans le projet cible.

## Revenir exactement à l’état précédent

Dans le projet cible :

```bash
node scripts/revert-alien-resurrection-v95.mjs
```

Le rollback restaure le point de départ exact de V95 : main, V92, V93 ou V94.

## QA incluse

- V92 : **11/11**
- V93 : **22/22**
- V94 : **22/22**
- V95 : **27/27**
- cumul gameplay : **82/82**
- stress sweep des 20 chapitres : **PASS**
- installation propre x2 : **PASS**
- upgrade / rollback V92 : **PASS**
- upgrade / rollback V93 : **PASS**
- upgrade / rollback V94 : **PASS**

Voir `docs/ALIEN_RESURRECTION_DLC_V95.md` et `docs/QA_REPORT_V95.md` pour le détail.
