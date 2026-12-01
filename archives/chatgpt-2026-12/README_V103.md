# Alien Resurrection DLC V103

Version cumulative V92 → V103 pour **Aliens: Tantalus Frontier**.

## Installer

```bash
node scripts/install-alien-resurrection-v103.mjs --root=/chemin/vers/aliens-tantalus-frontier
node scripts/verify-alien-resurrection-v103.mjs
npm run check
```

## Revenir exactement à l’état précédent

```bash
node scripts/revert-alien-resurrection-v103.mjs --root=/chemin/vers/aliens-tantalus-frontier
```

V103 peut être installée depuis `main` propre ou par-dessus une version V92 à V102 ; son rollback restitue l’état précédant immédiatement l’installation V103.

## Nouveauté principale

La V102 définissait **où** et **pourquoi** utiliser la profondeur. La V103 définit maintenant **comment construire visuellement et physiquement ces salles** : trois plans de parallaxe, obstacles solides, premier plan occultant, formations de compagnons, steering IA, suivi caméra et coutures de perspective.

Le rapport illustré se trouve dans `docs/RAPPORT_VISUEL_V103.pdf`.
