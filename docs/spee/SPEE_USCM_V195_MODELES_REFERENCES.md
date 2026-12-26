# SPEE V195 — Personnages, véhicules et armes modélisés

Les personnages, les machines et les armes principales sont maintenant des modèles construits dans Blender. Les anciennes formes du jeu ne servent plus que si un fichier ne se charge pas.

**Aucune certification « 1:1 » (0/30).** Les modèles suivent des photos et des fiches publiques ; seule une personne peut signer la conformité, pièce par pièce.

## Personnages

- Deux corps (féminin, masculin) à proportions humaines : *Human Base Meshes* v1.4.1 de Blender Studio, licence **CC0**, <https://download.blender.org/demo/asset-bundles/human-base-meshes/>. Le jeu ne contient que la tête, les bras et les mains de ces corps ; le reste est toujours un vêtement.
- Vêtements drapés par simulation de tissu, squelette avec poignets et mains, neuf variations de visage, paupières, parole, cheveux et barbe en mèches.
- Au-delà de 7 m, chaque personnage passe à une version allégée de ses pièces.

## Références et écarts restants

| Élément | Appui | Écarts connus |
| --- | --- | --- |
| Armure M3, casque M10 | avpcentral.com/m3-armor, thearmorylife.com/colonial-marine-armor-project | pas d'inscriptions personnelles ; camouflage recréé |
| M41A | natedsanders.com (lot 46649), avpcentral.com/m41a-pulse-rifle-history-and-variants | marquages simplifiés |
| M56 et harnais | hollywood-collectibles.com, avpcentral.com/m56-smartgun-specs-types-operators | harnais : pièce la moins proche |
| M240, M314 | hollywood-collectibles.com, avpcentral.com | textes simplifiés |
| M37A2 | commons.wikimedia.org/wiki/File:Ithaca_37.jpg | |
| VP70 | modernfirearms.net, athlonoutdoors.com | |
| M4A3, M83 SADAR | avpcentral.com/colonial-marine-weapons-uscm-arsenal | adaptations : photos insuffisantes |
| M577 | starshipmodeler.com/rv/ps_apc.htm, brothers-brick.com, avpcentral.com/m577-apc | largeur de 3 m tirée des photos (4 m sur certaines fiches) |
| UD-4L | hollywood-collectibles.com/aliens-dropship | nez simplifié |
| P-5000 | avpcentral.com/p-5000-power-loader | |
| UA 571-C | avpcentral.com/ua-571-c-automated-sentry-gun | dos et pieds interprétés |

La M42A, la M41AE2 et les autres armes de rechange gardent une construction du projet.

## Fabrication

Scripts et mode d'emploi : `tools/spee-assets/README.md`.

## Limites

- Aucune mesure de fluidité sur une vraie carte graphique ni sur téléphone.
- Bâtiments de Hadley's Hope, créatures et accessoires : pas encore refaits de cette façon.

## Vérification

`node --test scripts/verify-spee-models-v195.mjs`
