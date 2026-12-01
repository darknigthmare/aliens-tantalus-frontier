# Alien Resurrection DLC - V109

V109 est une livraison cumulative pour Aliens: Tantalus Frontier. Elle conserve V92-V108 et remplace la logique de fond/placeholder encore trop generique par une passe de level design dense, contextuelle et auditable couvrant les 60 segments de la campagne Alien Resurrection.

## Installation

Depuis la racine du projet cible :

```bash
node scripts/install-alien-resurrection-v109.mjs --root=/chemin/vers/le/projet
node scripts/verify-alien-resurrection-v109.mjs
npm run check
```

## Rollback

```bash
node scripts/revert-alien-resurrection-v109.mjs --root=/chemin/vers/le/projet
```

L'installateur est idempotent et sait mettre a niveau V92...V108. Le rollback restaure exactement l'etat precedent a V109.

## Points majeurs V109

- Passe level design sur 60/60 segments, profils 2D et profondeur 2.5D compris.
- Fond a cinq plans : coque profonde, architecture lointaine, infrastructure service, backing fonctionnel, detail atmospherique.
- 2 879 modules de fond proceduraux/contextuels.
- 554 props sol, 523 props muraux, 342 props plafond, 172 avant-plans.
- 212 elements de signaletique, 798 decals, 406 lumieres, 272 FX ambiants.
- 6 158 elements visuels recenses dans la matrice V109.
- Interdiction des placeholders plats dominants : fallback procedural theme obligatoire.
- Zones de respiration obligatoires autour des entrees, sorties, objectifs et interactions.
- Materiaux, props et signaletique lies a la fonction reelle de la salle.
- Contamination metal -> resine progressive dans la ruche au lieu d'une substitution brutale.
- Identite visuelle Betty, FATHER, cuisines, clone lab et Auriga d'urgence distincte.
- Codex Level Design Ultra : 160 regles cumulees, dont 72 regles V109 dediees a la densite/coherence.
- Matrice machine-readable des 20 chapitres / 60 segments.
- Rapport visuel V109 fourni en PDF et Markdown.

## Politique de placeholder

V109 ne pretend pas que tous les futurs bitmaps finaux existent. La regle est plus stricte : si un asset final manque, le runtime doit produire un fallback procedural qui exprime la fonction de la salle. Un grand rectangle plat ou une paroi vide sans grammaire fonctionnelle n'est plus accepte comme solution de production.

## Captures

Les captures V109 proviennent du renderer QA instrumente alimente par les donnees reelles V109. Elles servent a verifier composition, densite, coherence et lisibilite ; elles ne sont pas presentees comme des captures d'un deploiement Vercel public.
