# Alien : Hors des Ombres — bible de reprise du 26 novembre 2026

[Retour à l'index des DLC](../DLC_INDEX_20261126.md)

## PASS9 du 12 décembre 2026 — mobilier et rangement

Les onze baies techniques, treize caisses, huit armoires et six chaises utilisent quatre nouveaux PNG. Avec les lits, casiers et barils de la passe précédente, **sept silhouettes couvrent 63 emplacements**, dont 38 nouveaux. Leurs proportions et couleurs proviennent des dessins Canvas existants. Les textures et les détails de fabrication restent des interprétations.

Le [rapport de production](../../development/HORS_DES_OMBRES_ART_PASS9_20261212.json) distingue les 24 tests de source, les 13 contrôles dans le navigateur et les cas de rendu isolés. Le dessin d’origine a été vérifié pixel par pixel en attente de chargement, puis sur les 63 emplacements après l’échec volontaire des sept requêtes. Le parcours joué couvre notamment le déplacement, la sauvegarde, le redémarrage du navigateur et les commandes mobiles. La version récupérée reste la **0.10.0 à 41 pièces**. Le parcours intégral, les apparences canoniques et la récupération de la 0.11 restent ouverts.

## PASS8 du 10 décembre 2026 — trois corps de props raccordés

Le runtime récupéré reste **0.10.0, 41 pièces**. Trois nouveaux PNG indépendants remplacent les seuls corps natifs `bed`, `locker` et `barrel`, soit **25 placements : deux lits, onze armoires et douze barils**. Le modèle, les dimensions physiques, les règles de couvert, le tri, la transparence d’occlusion et les sauvegardes restent ceux de la source. Une image absente, en attente ou invalide laisse le dessin natif.

Les silhouettes, proportions et palettes proviennent des vrais appels Canvas du projet. Les matériaux et détails sont des adaptations déclarées ; ils ne sont pas des vues canoniques authentifiées du roman. Le [reçu de production et de validation](../../development/HORS_DES_OMBRES_ART_PASS8_20261210.json) conserve les prompts, les empreintes des trois originaux, les ancrages et les limites. Le lot est nommé `art-pass8` : il ne récupère pas l’ancienne V0.11 à 49 pièces.

Un parcours HTTP réel vérifie le menu, la campagne, les commandes, les sauvegardes/reprises, la carte, le codex, le mobile et le retour. Les 25 placements et le repli pixel à pixel sont vérifiés séparément dans des fixtures Chromium explicitement préparées ; ils ne représentent pas 25 salles parcourues en continu. La confrontation intégrale du texte, les portraits, les lieux complets et les trois écarts ci-dessous restent ouverts.

## Périmètre et version

**Source examinée : 0.10.0.** Extrait autorisé et sources éditoriales ; roman/dramatique à distinguer.

41 pièces ; 52 liaisons /104 seuils ; 16 chapitres /48 objectifs ; 48 types /331 placements ; 228 notices ; 18 équipements ; 10 profils /28 présences.

Ces comptes reprennent la définition de la version source : états de scène, pièces physiques, inspections, occurrences de frames et images uniques sont comptés séparément.

## Publication et raccord au jeu

PR #59 ouverte ; comparer les modifications locales aux octets de cette branche avant nettoyage.

[PR #59](https://github.com/darknigthmare/aliens-tantalus-frontier/pull/59)

Chemins repérés : `dlc/alien-hors-des-ombres/`, `archives/dlc-hors-des-ombres-v010/`.

## Décisions à préserver

Cette fiche applique les exigences `D01`, `D02`, `D03`, `D04`, `D05`, `D06`, `D07`, `D08`, `D09`, `D13`, `D18`, `D19`, `D20`, `D21`, `D22` du [registre commun](../DLC_INDEX_20261126.md#exigences-issues-des-discussions). Leur portée est une demande de production et de qualité, pas l'affirmation que leur réalisation est achevée.

## Déjà documenté dans la source

- Portes dans retours de cloison ; plans originaux non cotés.
- Cinq outils utilisables distincts des références documentaires.
- Rôles civils et apparences provisoires sans portraits des comédiens vocaux.

## Écarts concrets encore ouverts

- **OUT-OF-THE-SHADOWS-01** — Quatre adultes au vestibule, vitres rompues et décompression partiels.
- **OUT-OF-THE-SHADOWS-02** — Carte minière/quartiers/systèmes épave incomplets.
- **OUT-OF-THE-SHADOWS-03** — Xénobiologie épave non authentifiée ; ne pas identifier automatiquement les vestiges aux Ingénieurs.

## Reprise artistique et intégration

1. Comparer les packs déjà générés et PR #59 avant génération.
2. La morphologie non décrite par les sources doit rester interprétation de production, même si le PNG est détaillé.

Pour chaque asset, renseigner un identifiant stable, la référence et sa scène, la tenue/l'état, le fichier et son empreinte, le pivot et l'échelle, puis le propriétaire du raccord. Conserver les états **absent → candidat → admis → chargé → raccordé → observé en jeu**. La correction d'une pose ne change pas le collider, la sauvegarde ni le destin narratif du personnage. La règle de priorité est la couverture réellement manquante au commit courant, après comparaison des manifests et des PR ci-dessus.

## Production commune précisée par les discussions

Les décisions `D18` à `D22` complètent le contrat commun : PNG indépendant par asset ou pose, profil latéral 2D et direction artistique Tantalus ; identité, tenue et variante conservées ; galerie et archive vérifiables. Associer une référence visuelle contextualisée lorsque disponible. Un résultat de recherche non ouvert reste une piste. Chaque continuité et chaque version gardent leur provenance ; les états d’IA propres aux castes restent à relier à des comportements réellement présents. Ces exigences ne certifient ni la couverture, ni un raccord encore absent.

## Documents examinés

- `docs/AUDIT_FIDELITE_V010.json` — contenu lu.
- `docs/CODEX_LEVEL_DESIGN.html` — contenu lu.

## Qualification

Les données décrivent les sources récupérées et les documents d'intégration cités. Aucun test gameplay n'a été relancé pour rédiger cette fiche. L'existence d'un document, d'un PNG ou d'une archive ne prouve pas sa jouabilité ni une fidélité 1:1.

La cible demeure `1:1` ; l'état de qualification reste `exact:false` et `canonExact:false` tant que la comparaison spécifique n'est pas acquise. Une adaptation identifiée conserve son étiquette.
