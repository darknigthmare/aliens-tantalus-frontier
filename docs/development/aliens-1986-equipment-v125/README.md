# Aliens (1986) — Soudeur et balise V125

Deux PNG déjà présents trouvent leurs consommateurs réels. Le soudeur apparaît dans la main de Ripley pendant les trois gestes de génie admis (`brace`, `cut-brace`, `repair-hatch`). La balise remplace le petit corps procédural des balises effectivement déployées. Le catalogue reste à **169 images**, sans nouvelle génération ni modification de leurs octets.

## Admission et ancrages

Le soudeur exige le vrai joueur Ripley, le monde courant, un geste validé par `checkExecution` V114 et le chargement effectif de la pose `ripley-interact-right`. Son ancrage utilise la paume de cette image source (884,302), sa poignée (500,900) et son bec (475,335). Les coordonnées du corps sont mesurées par le chargeur existant ; l’échelle reste isotrope et le miroir suit le personnage. Le rayon de travail existant part du bec uniquement lorsque le soudeur est réellement dessiné.

Le corps de balise utilise le marqueur exact du registre natif et son vrai pied projeté. Les 4 charges collectées, le débit d’une charge au lancer, la lumière, les obstacles, la portée et la durée de 36 secondes continuent d’appartenir au modèle V114. Après expiration, le même PNG devient plus discret ; le registre n’est pas écrit par le dessin. Le corps procédural reste disponible au chargement ou en cas d’image indisponible.

Le personnage et l’outil chargent séparément : aucune image d’outil ne s’ajoute à une pose de personnage indisponible. Aucun soudeur ne reste affiché après annulation, déplacement ou refus du geste. L’installateur est une extension de présentation après V124 ; il préserve les gardes de combat de Hicks.

## Vérification

Six tests Node passent. Sept états natifs préparés sont restaurés par l’import V114 puis observés dans Chromium, dans trois contextes : images normales, deux PNG d’équipement volontairement bloqués et pose du personnage bloquée. Les **21 contrôles d’état préparé passent** ; les rendus de secours retrouvent les pixels du même dérivé sans l’installateur V125. Une opération démarre aussi par son bouton dans le vrai HTML dérivé.

Les positions initiales des fixtures sont déclarées. Stocks, gestes, annulation et lancer passent ensuite par leurs commandes natives. Pour la réparation, le placement initial d’un ennemi et son stimulus sont préparés ; le dommage et les compteurs résultent de sa frappe native chronométrée. Ce protocole ne constitue pas un parcours complet de campagne.

Le défaut CI de la QA des directions V123 a été reproduit : son preflight exigeait encore 166 images/V123, alors que le dérivé admis en contenait 169/V124. La QA vérifie désormais la liste complète contre la dérivation canonique tout en gardant ses deux cibles V123, ses poses et ses pannes. Son reçu avant/après reste séparé de cette intégration V125.

## Fidélité et reste

Les PNG restent des poses statiques. Le raccord de la paume ouverte au soudeur est une adaptation de présentation, pas un cycle de prise en main filmé. La balise est l’accessoire de présentation déjà prévu par le projet. **Aucune fidélité film 1:1 ni animation complète n’est nouvellement certifiée.** Les terrains, parcours manquants, sources historiques perdues, cadres de porte et provenance des alarmes restent à poursuivre.

[Galerie](index.html) · [Bible complète](bible.json) · [Manifeste](manifest.json) · [Références](references.md) · [Raccords](binding-ledger.json) · [Vérifications](verification.json).
