# V226 · Préparer et commander son escouade

## Première sortie

1. Sur le **pont C du VESTA-6**, viser le titre du tableau au-dessus des noms et appuyer sur **E**. Le dossier d’équipage donne aussi accès à **Kits, qualifications et soins**.
2. Choisir **Fusilier**, puis **Équiper** et **Adapter le support**. Sélectionner **Relève**, la première case, puis **Poser**. Le délai de récupération passe de 30 à 24 secondes.
3. Dans **Qualifications**, choisir un équipier et commander sa formation. L’onglet **Travaux** donne l’heure de fin. Un repos ou un trajet fait avancer le calendrier.
4. Partir en incursion avec le Marine formé. Ouvrir **Ordre à l’escouade** par **X**, **croix directionnelle haut** ou **Ordre** sur écran tactile. Activer le kit ou la qualification sur sa fiche. Les ordres de groupe et les [cinq ordres tactiques V176](V226_ESCOUADE.md) restent gratuits. Un kit équipé peut aussi s’utiliser en solo si son effet le permet.
5. Pour les blessés, viser le clavier près du scanner au **pont B**, appuyer sur **E**, saisir les quatre chiffres de service et valider. La rubrique **Soins** indique les six régions, le stress, la fatigue et les éventuels travaux en cours.

## Trois choix distincts

La [spécialité de service V194](SPEE_USCM_V194_SERVICE.md) conserve les règles du Fusilier, du Chef d’escouade, du Tireur M56, de l’Infirmier, du Technicien, du Pilote, de l’Éclaireur ou du Synthétique. Le vestiaire, les armes et les modules d’armes gardent leurs propres sélections.

Le joueur peut porter un des [sept kits de mission](SPEE_USCM_V03_TRANSMEDIA.md) ou le retirer. Chaque équipier humain peut suivre une des cinq qualifications ci-dessous et en changer en terminant une autre formation. Un technicien formé à la reconnaissance continue donc de savoir souder. ALDEN-3 reste synthétique.

Les effets et valeurs ci-dessous correspondent aux règles de jeu d’Ophir, révision 1 pour les kits et révision 1 pour les qualifications, suivies séparément dans `field-doctrine.mjs`. Les Archives, hommages historiques, exercices, prêts imposés, sorties sans arme et modes AVP sont isolés. Ce programme concerne les incursions de carrière. Patrouille et exploration planétaire conservent leurs propres mécanismes.

## Kits du joueur

Le coût est prélevé à l’activation acceptée. Une batterie doit garder de la charge après ce prélèvement. Un brouillage bloque les effets électroniques. Ranger, changer ou déposer l’arme liée interrompt le bénéfice en conservant la dépense et le délai. Les durées et délais partent ensemble.

| Kit et action | Condition et effet de base | Prix | Durée / délai |
|---|---|---|---|
| Fusilier · Feu coordonné | Dispersion réduite de 30 % sur l’arme de tir. Les camarades reliés à moins de 9 m visent mieux. | M314 −4 | 8 / 30 s |
| Démolisseur · Hausse de tir | Corrige la chute d’une grenade vers le point visé entre 4 et 45 m. Nécessite gravité, tube ou lanceur balistique et munition. Déclencher le tir soi-même. | Lampe −4 | 12 / 24 s |
| Technicien · Torche couplée | Soudure et découpe 50 % plus rapides. Le chalumeau consomme son gaz. | Lampe −5 | 16 / 32 s |
| Médecin · Pansement compressif | Soigne 28 points de santé et réduit d’autant la lésion la plus grave d’un camarade humain conscient à 2 m. | 1 trousse | Immédiat / 26 s |
| Reconnaissance · Écoute longue | Sort le M314 et augmente de 16 m la portée de ses échos de mouvement anonymes. | M314 −8 | 14 / 34 s |
| Phalange · Mur mobile | Fabriquer l’écran, sortir un pistolet ou revolver et viser. Jusqu’à 64 % du choc frontal absorbé, usure de la plaque avant, marche plafonnée à 1,9 m/s. Un coéquipier aligné derrière à 2 m peut bénéficier de l’interception. Flancs et acide restent dangereux. | Lampe −6 | 10 / 30 s |
| Lancier · Appui lourd | Réduit le recul de 55 % sur place avec une arme lourde ou de précision. | M314 −5 | 10 / 28 s |

Chaque support de 3 × 2 cases garde ses propres réglages. Le budget passe de 2 à 4 puis 6 cases. La prévisualisation indique les chevauchements, incompatibilités et dépassements. Déplacer, déposer ou vider le support est gratuit.

| Module | Cases | Niveau minimal | Effet |
|---|---|---|---|
| Relève | 2 horizontales | 0 | Délai −20 %, arrondi à la seconde |
| Maintien | 2 verticales | 0 | Durée +30 % pour les effets temporisés |
| Régulateur | 1 | 1 | Coût électrique réduit de 2 points |
| Spécialisation | 3 en L | 1 | Selon le kit, dispersion −45 %, mesure 72 m, soudure +80 %, soins 45, portée +24 m, couverture 3 m ou recul −70 % |
| Récupération | 1 | 2 | Fatigue des participants réduite de 5 points au bilan si le kit a servi |

## Qualifications et commandement

Les équipiers partagent **3 points de commandement**. Récupération d’un point en 18 secondes de simulation si le Marine et au moins un équipier qualifié restent opérationnels et en liaison. Délai réduit à 13 secondes auprès d’un chef disponible. En cas de brouillage, la voix peut porter à moins de 5,5 m à vue. Un écho distant exige la radio.

| Qualification | Prix | Durée / délai | Action |
|---|---|---|---|
| Sergent | 1 PC | 12 / 32 s | Tenir la ligne réduit la montée du stress chez les camarades proches. Le sergent doit être calme. |
| Mitrailleur | 2 PC | 8 / 28 s | Barrage accélère les rafales du M41A. Les coups sont décomptés du chargeur. |
| Secouriste | 1 PC | Immédiat / 24 s | Secourir soigne 26 points et réduit une lésion. Pansement du soignant ou trousse empruntée à portée. Le délai de soin partagé est de 45 s. |
| Éclaireur | 1 PC | 12 / 28 s | Veille circulaire prélève 8 points sur son M314 et relaie nombre et distance des échos mobiles à 38 m. |
| Technicien de combat | 1 PC | 15 / 32 s | Travail sous tension accélère de 55 % la soudure et la pose d’une sentinelle. Donner l’ordre réel avec le gaz et le trépied disponibles. |

Un chef calme et actif à 9 m apporte la résistance locale. Le bonus de visée et de résistance de la spécialité du joueur dépend aussi de la liaison et de la proximité. **Regroupement** retire au plus 35 points de stress à chaque équipier conscient, relié et à 8 m. Le délai de 26 secondes est individuel. Le banc [V190](SPEE_USCM_V190_SILHOUETTES10_RIGS_ESCOUADE3D_DETRESSE4P_MUTHUR_2X2.md) vérifie la présence d’un chef actif et sauvegarde aussi son délai.

## Calendrier et retour

Chaque service exécute jusqu’à trois ordres en file, dans l’ordre de commande. Les trois services avancent en parallèle sur l’horloge du VESTA-6. Une pièce ou fourniture disponible est utilisée en priorité. La commande consomme une seule fois le prix affiché. Si la sortie est suspendue, une formation achevée pour un Marine déployé ou l’écran du kit Phalange en service porte la mention **Prêt au retour**. Les capacités et délais en cours restent inchangés à la reprise.

| Service | Travail | Heures | Prix |
|---|---|---|---|
| Recherche | Formation d’un équipier | 12 | 12 réquisitions |
| Recherche | Étude d’un kit vers le niveau 1 | 18 | 18 réquisitions |
| Atelier | Écran Phalange | 18 | 1 pièce ou 32 réquisitions |
| Atelier | Montage de niveau 2 après étude et au moins une mission réussie avec activation de ce kit | 24 | 1 pièce ou 26 réquisitions |
| Soins | Rééducation | 12 | 1 fourniture médicale ou 16 réquisitions |

Tête et torse influent sur le choc, tête et bras sur la visée, bras sur le maniement et les travaux, torse et jambes sur la marche. Les six régions perdent jusqu’à 4 points de lésion par jour de bord. Une séance de rééducation retire le Marine de l’équipe, traite jusqu’à 32 points par région et avance d’un jour une éventuelle date de retour. Le chevet et les traitements personnels de [V218](SPEE_USCM_V218_SURVIE.md) restent indépendants. Une vitre bloque les soins et l’emprunt de trousses. Les quatre places de recrues et le délai de remplacement de neuf jours restent ceux du service.

Une reprise enregistre points, fraction de recharge, délais, blessures, chargeurs, pansements et batteries de l’opération. L’abandon rend à l’armurerie la dotation de service dans son état courant. Les armes lâchées sont retrouvées au râtelier, sauf la dernière arme conservée en bandoulière si le Marine rentre les mains vides. Les chargeurs éjectés et abandonnés sont perdus. Les dépenses du M314, de la lampe et les dégâts des plaques restent acquis. L’évacuation d’un blessé raccourcit sa convalescence de deux jours. Les dotations de soins et munitions des compagnons suivent les règles de ravitaillement V176.

## Vérification

- `node --test scripts/verify-spee-doctrine-v226.mjs` exerce le calendrier, le coût des activations, les reprises, le brouillage, les obstacles, les deux modes de conduite des équipiers, une évacuation et la mission complète de la Colonie silencieuse.
- `tools/spee-preview/verify-doctrine-browser.mjs` utilise le jeu construit et une carrière de test locale. Il couvre le tableau du pont C, le clavier de soins du pont B, le dossier, la grille, les ordres, l’écran en deux vues, le rechargement de carrière et les commandes manette et tactiles en français et anglais.
