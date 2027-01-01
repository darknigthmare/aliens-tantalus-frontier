# SPEE V226 · Modules de bord

Sur le VESTA-6, les modules se montent depuis les bornes des quatre paliers. Le même équipement se retrouve dans le parc, onglet **Modules**, bouton **Diagnostic et liaisons**. Le banc d’essai du menu principal utilise ses propres prêts.

## Utilisation

1. Au débouché de l’ascenseur, viser l’une des deux armoires murales qui encadrent la porte centrale. Maintenir **E** pendant un quart de seconde, ou la commande d’utilisation à la manette ou à l’écran. La borne ouverte présélectionne son circuit. Il reste possible de consulter et configurer l’autre pont depuis ce pupitre.
2. Filtrer par nom, numéro ou effet. La fiche précise le niveau, la consommation, le coût en réquisitions et la place disponible. Le devis de remplacement tient compte de la pièce démontée. Le démontage la conserve au magasin. Chaque premier achat est facturé une seule fois.
3. **Relier à la mission** affecte un service de terrain au pont. Un second choix sur le même pont déconnecte le premier et garde son module en service de bord. Le supplément électrique vaut un mégawatt de plus que le niveau.
4. **Isoler** laisse la pièce en place et suspend ses deux effets. **Rétablir** reconnecte le circuit si le budget le permet. **Priorité 1** fait alimenter le circuit en premier sans déplacer le module. **Couper la liaison** libère le supplément de puissance et conserve l’effet de bord.
5. Le montage et le câblage sont verrouillés pendant une opération, une patrouille, le séjour dans le Système solaire, une rencontre engagée ou une visite médicale en cours. En orbite terrestre, la passerelle réserve ses commandes au globe et au levier de départ. Le matériel reste visible. Les missions d’exercice et les archives isolées n’empruntent aucune liaison de la carrière.

| Pont | Repère 1 | Repère 2 | Modules admissibles |
| --- | --- | --- | ---: |
| A | Passerelle et opérations | Communications | 40 |
| B | Cryostase | Habitat et infirmerie | 40 |
| C | Armurerie et atelier | Hangar et fret | 39 |
| D | Réacteur et secours | Sas EVA et décontamination | 39 |

Chaque meuble montre le matériel de sa famille par des formes provisoires, ses témoins et son niveau. La plaque donne le numéro du circuit et l’état du module. La lampe indique en orange une baie libre, en vert le service, en bleu une liaison active, en rouge le délestage et en brun l’isolement. Les deux positions sont fixes. Une armoire occupe 1,56 × 0,30 m au sol. Aucune porte, cabine, borne existante ou équipe de scénario n’a été déplacée.

## Fonctions

Les 158 références `module-001` à `module-158` utilisent la répartition des fonctions de la révision V188. Les effets de bord s’appliquent dès la mise sous tension. La colonne de droite donne le supplément **par niveau**, uniquement si le circuit est relié et alimenté.

| Famille | Effet de bord V188 | Liaison SPEE par niveau |
| --- | --- | --- |
| Commandement | Sécurité | Visée des équipiers +2 points de pourcentage |
| Infirmerie | Soins | Vitesse de réanimation +12 % |
| Armurerie | Sécurité | Dispersion −4 % |
| Énergie | Maintenance | Vitesse des travaux +6 % |
| Équipage | Moral | Malus de visée lié au stress −13 % |
| Hangar | Maintenance | Résistance des engins +8 % |
| Support vital | Soins | Mobilité sous charge +3,5 points |
| Capteurs | Détection | Portée du détecteur +2 m |
| Laboratoire | Recherche | Soin par trousse +3 PV |
| Quarantaine | Sécurité | Bruit des pas −6 % |

Les pourcentages de même nature s’additionnent avant application à la spécialité et à l’équipement. Les améliorations exprimées en points, mètres et PV s’ajoutent directement. Les liaisons ne fabriquent ni consommables ni munitions. Les six effets de bord existants concernent la protection et la maintenance des engins de patrouille, le rétablissement du personnel, le stress, la portée du balayage et l’expérience des relevés ou livraisons.

Les niveaux vont de 1 à 3. La contribution de bord vaut `niveau + 0,22 × MW`. L’achat coûte `arrondi supérieur de (7 + 5 × niveau + 1,5 × MW)` dans la caisse commune. Le budget vaut la puissance de la coque multipliée par `0,45 + 0,55 × état du réacteur / 100`, arrondie vers le bas. Le VESTA-6 dispose de 84 MW au maximum et conserve 37 MW de secours. Un achat ou une liaison qui dépasserait le budget est refusé sans débit. Si le réacteur se dégrade après le montage, chaque circuit est alimenté dans l’ordre des priorités s’il reste assez de puissance. Les autres sont délestés et retrouvent automatiquement leurs fonctions au retour du courant.

## Données, filiation et limites

- Le [schéma V141](SPEE_USCM_V141_ARCHITECTURE_HUB.md), les [plans V160](SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md) et le [service V194](SPEE_USCM_V194_SERVICE.md) guident l’implantation, la circulation et la caisse de carrière. La feuille *Ponts 35* du suivi V198 décrit les salles du jeu historique. Les huit bornes du VESTA-6 donnent accès aux services des modules depuis les quatre ponts existants. Cette livraison n’ajoute pas 158 salles distinctes.
- `src/content-core-v50.js` fournit les identifiants, ponts, niveaux et consommations. `src/ship-neuro-figures-v188.js` corrige les bénéfices historiques attribués par rang dans la liste. `scripts/build-spee-stores.mjs` en prépare la table 3D. Le montage et les priorités sont sous la responsabilité de `shipyard.mjs`. Les valeurs des liaisons dans `board-services.mjs`, la forme des appareils, le câblage et les puissances de coque sont des choix de conception SPEE.
- Le diagnostic fonctionne sur les 53 fiches de coques, avec un câblage propre à chacune. La carrière ordinaire n’ouvre que le VESTA-6. Les circuits de l’essai libre restent séparés de la carrière. Le jeu ne confond pas une fiche d’épave ou d’étude avec un vaisseau de service.
- Le format de sauvegarde V1 accepte encore les listes de montage seules. Il attribue les emplacements dans leur ordre d’origine, puis inscrit les ports, les isolements et les liaisons. Les priorités, achats et états restent distincts par coque. Les ports doubles, doublons et raccordements incompatibles sont refusés à la lecture.

## Vérification

```sh
node scripts/build-spee-stores.mjs --check
node --test scripts/verify-spee-{board-v226,aboard-v203,access-v226,lift-v226,medpod-v226,hangar-scale,patrol-v226}.mjs tools/spee-preview/verify-board-view.mjs
BASE_URL=http://127.0.0.1:5195/ node tools/spee-preview/verify-board-browser.mjs
```

Le dernier contrôle attend un aperçu déjà servi à l’adresse indiquée, Chromium et Playwright. Les variables `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de désigner les exécutables de l’environnement. Les essais parcourent les 316 montages physiques possibles, les états électriques, les huit points d’interaction avec geste de la main, la circulation, la reprise de partie, les refus de dépense et le passage réel en mission E01. L’essai navigateur couvre les deux langues, le prêt sans écriture sur la carrière, les paliers, le diagnostic et la relecture depuis le stockage local.
