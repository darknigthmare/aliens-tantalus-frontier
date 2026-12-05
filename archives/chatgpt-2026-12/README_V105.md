# MIRE Archive 004 - Alien Resurrection V105

V105 ajoute la couche **Animation & Combat de profondeur** au mode hybride V102-V104.

## Installation

Depuis la racine du projet Aliens Tantalus Frontier :

```bash
node scripts/install-alien-resurrection-v105.mjs --root=/chemin/vers/projet
```

Le script accepte `main` propre ou une installation V92-V104.

## Rollback

```bash
node scripts/revert-alien-resurrection-v105.mjs --root=/chemin/vers/projet
```

## Verification

```bash
node scripts/verify-alien-resurrection-v105.mjs
node scripts/verify-installer-v105.mjs
```

## Rapport illustre

Voir `docs/RAPPORT_VISUEL_V105.pdf` et `docs/screenshots/`.

Les captures sont issues du renderer QA instrumente alimente par les donnees du build V105. Elles ne sont pas presentees comme des captures du Vercel public.
