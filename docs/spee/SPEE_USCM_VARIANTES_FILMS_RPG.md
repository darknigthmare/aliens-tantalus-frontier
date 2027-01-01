# Variantes films et RPG — LV-426

Le tableau des hommages propose **Films / RPG** pour trois scénarios. Changer la sélection conserve la carrière et son stockage. Les checkpoints croisés sont refusés, sans réinterprétation de coordonnées.

| Scénario | Films : identifiant conservé | RPG : nouvel identifiant |
| --- | --- | --- |
| Hadley's Hope | `homage-hadley` | `homage-hadley-rpg` |
| Défense UA-571-C | `homage-hadley-sentries` | `homage-hadley-sentries-rpg` |
| Derelict | `homage-derelict` | `homage-derelict-rpg` |

## Hadley RPG

Référence primaire : [plan Free League, deux pages](https://freeleaguepublishing.com/wp-content/uploads/2023/09/AL_HADLEYS_HOPE_map_PRINT.pdf). Le carré légendé vaut 5 × 5 m ; les stries de passerelles ne sont pas la grille métrique. Lecture raster : carré d'environ 8,16 points PDF, ±0,3 point ; relevés ordinaires ±1 point. L'ATC incliné est échantillonné par bandes, erreur horizontale bornée à 0,45 m. Les données conservent le SHA du PDF ; celui-ci n'est pas redistribué dans le jeu.

Blocs A–E, deux niveaux, sous-sol, cloisons et ouvertures visibles sont relevés dans `hadley-rpg-plan.mjs`. Les cours restent découvertes ; la masse grise ATC de L2 ne devient pas un plancher. Les zones masquées par icônes ou textes restent inconnues.

Le parcours normal visite les opérations, soude le vrai sas nord depuis l'intérieur, inspecte deux cuves puis rejoint le relais de maintenance et l'extraction par un autre sas. Souder l'unique accès des opérations aurait enfermé le Marine : ce n'est pas le parcours retenu. Contact et carburant de soudure sont réels. La défense utilise les vraies UA-571-C, leurs bandes, l'orientation et le poste CRT. Le relais est un appareil physique inspectable.

Hauteur de 3,4 m, épaisseur des murs, mobilier et état des portes sont des choix SPEE, faute de cotes correspondantes. Les marqueurs d'échelles répétés proposent les liaisons L1/L2 ; le raccord au sous-sol et le porche ATC sont adaptés. Leurs destinations ne sont pas certifiées par le PDF.

## Derelict RPG

Référence : repères visibles d'[Alien (1979)](https://www.avpcentral.com/space-jockey-ships), complétés par l'extrapolation cohérente demandée par le propriétaire. Ce niveau n'est pas un plan RPG officiel du Derelict.

La coque et les onze emprises hautes restent celles du parcours films, avec des identifiants RPG séparés. Une écoutille relie ce niveau à une soute d'œufs en contrebas ; une boucle permet le retour et l'extraction. Le tour extérieur reste accessible dans les deux sens. Les limites physiques empêchent de rejoindre le plan inférieur en marchant entre les représentations.

## Moteur et contrôle

Les étages utilisent les plans déportés et les écoutilles natives SPEE ; `deckFrames` les restitue dans l'espace des capteurs. La séparation verticale 2H reste une convention du moteur, pas une cote de film. Les décors sont découpés au niveau actif et les acteurs de l'autre niveau sont masqués. Bras et arme FPS restent visibles. Le niveau actif vient du Marine, pour éviter une bascule causée par la caméra à la troisième personne.

Les surfaces respectent les rectangles relevés au lieu d'imposer 10 m. Les puits traversent les dalles rendues : centre libre, anneau solide et dalle opposée conservée. Le guidage suit les connexions réelles entre niveaux, y compris L2 → L1 → S1. Les cartes films conservent données et sauvegardes.

Commandes : `npm run test:spee:variants`, `npm run test:spee`. Le pilote `tools/spee-preview/verify-scenario-variants-browser.mjs` contrôle les boutons natifs FR/EN, le stockage, le découpage, les dalles et les vues GPU. Ses caméras et snapshots de carrière sont des fixtures déclarées ; ils ne remplacent pas les parcours FIELD natifs.

La suite SPEE du snapshot documenté a réussi **682/682 tests**, sans échec, annulation ni test ignoré. Les reçus append-only [Hadley](../../.fidelity/subjects/hadley-rpg/revisions/002-integrated-plan.json) et [Derelict](../../.fidelity/subjects/derelict-rpg/revisions/002-integrated-plan.json) conservent l'empreinte du journal et les fichiers contrôlés ; les références initiales restent intactes. Il s'agit de la suite SPEE, pas d'une déclaration de réussite de tous les tests du dépôt.

Le [rapport navigateur conservé byte-exact](reviews-variants/browser.json) valide **18 transitions natives FR/EN**, avec carrière et stockage inchangés, **7 captures WebGL** et **26 puits** : centre ouvert, quatre bords solides et dalle opposée conservée. Il ne contient aucune erreur navigateur/GPU. La simulation est figée ; chapitre 1 préparé par l'API de campagne, missions lancées par `startField`, caméras imposées et ennemis neutralisés sont des fixtures explicites. Le rendu utilise Chromium/SwiftShader, qualité 0, ratio de pixels 0,75 et ombres désactivées.

Trois des sept captures sont conservées ici : [approche Hadley](reviews-variants/hadley-approach.jpg), [poste CRT L2](reviews-variants/hadley-command.jpg) et [soute basse du Derelict](reviews-variants/derelict-low.jpg). Les reçus associent leurs noms abrégés aux entrées du rapport. Le vrai relais S1 a également atteint le rendu GPU ; son contact, sa progression et sa validation sont contrôlés dans les deux parcours FIELD Hadley.

Ces preuves décrivent le bundle `game-6iYlAqji.js`, SHA-256 `251f0cb8bb17930f4f701094a16a20774f893b97e4d6b52a4008c4450945e349`. Les révisions 003 [Hadley](../../.fidelity/subjects/hadley-rpg/revisions/003-native-routing-and-roof.json) et [Derelict](../../.fidelity/subjects/derelict-rpg/revisions/003-native-routing-and-roof.json) ajoutent les preuves du runtime corrigé : grimpe refusée dans la cour D1, guidage spatial depuis l’ATC isolé, **684/684 SPEE**, **8/8 Three** et **71/71 contrôles historiques**. Le build commun de 4 429 fichiers passe `check:built` ; son jeu compilé valide à nouveau les 18 transitions, 7 rendus et 26 puits. Le portail réel ouvre USCM, revient au choix des jeux puis lance le moteur 2D en conservant la sentinelle de stockage. Les empreintes distinguent ce build testé des seules corrections QA ajoutées ensuite.

Aucune fidélité globale 1:1 n'est certifiée. Ces essais ne mesurent pas les FPS et ne constituent pas un comparatif calibré avec une caméra de film. Mesures, extrapolations et inconnues restent séparées dans les données et les mémoires `.fidelity`.
