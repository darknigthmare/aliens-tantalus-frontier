# ALIENS (1986) DLC — v93 Continuity & Archive Isolation Pass

## Axe de cette passe

La v93 ne rajoute pas artificiellement une nouvelle couche d'objectifs. Elle corrige deux lacunes structurelles qui restaient après v92 : la reconstitution MIRE était encore traitée par certains chemins comme une vraie opération stratégique de 2204, et les 16 chapitres ne formaient pas encore un run historique continu suffisamment lisible.

## Isolation stratégique MIRE

Les 16 campagnes `dlc-aliens86-*` passent désormais par `beginAliens1986OperationV93` / `resolveAliens1986OperationV93`.

Pendant une reconstitution :
- l'horloge stratégique reste gelée ;
- aucun crédit, carburant, consommable d'annexe ou ressource de déploiement n'est consommé ;
- l'état réel du hub et de ses annexes est restauré après création du manifeste ;
- la sélection réelle du véhicule stratégique est restaurée ;
- santé, statut, stress, fatigue, missions et blessures des Marines Tantalus ne sont pas modifiés par la simulation ;
- aucun décès réel ni entrée mémorial ne peut être créé par un échec MIRE ;
- stabilité, infestation, quarantaine et niveau de colonie de LV-426 en 2204 ne sont pas modifiés ;
- `applyCampaignConsequence` et `advanceGalaxy` sont court-circuités pour les résolutions MIRE isolées ;
- les contrôles de départ physique du Tantalus (relais/hangar/manifeste) sont ignorés uniquement pour cette archive.

Les campagnes normales utilisent toujours les fonctions stratégiques génériques sans isolation. Les récompenses MIRE explicitement gagnées par la performance v89 restent autorisées : elles sont une récompense méta, pas une conséquence physique de la reconstitution.

## Continuité historique

Un état `aliens1986ContinuityV93` est ajouté à la sauvegarde et migré proprement. Il suit 16 personnages historiques et 16 jalons narratifs, sans recopier les dialogues du film.

Le suivi permet notamment de conserver la continuité entre :
- découverte de Newt ;
- pertes de la section sous le processeur ;
- perte du dropship ;
- chute d'Operations ;
- capture puis récupération de Newt ;
- Reine repoussée dans la nurserie ;
- blessure de Hicks et évacuation ;
- retour de la Reine et expulsion finale du Sulaco.

## Run Acheron 01→16

La v93 ajoute un run séquentiel sur les 16 chapitres. Un chapitre ne fait avancer ce run que s'il correspond au prochain chapitre attendu. Rejouer un chapitre ancien ou lancer un chapitre hors séquence reste possible, mais est classé comme entraînement/pratique et ne détruit pas le run actif.

Le run conserve :
- nombre d'échecs ;
- sync moyenne ;
- grade final ;
- temps cumulé ;
- archives récupérées ;
- nombre de runs terminés ;
- runs sans échec ;
- meilleur sync ;
- meilleur temps ;
- meilleur total d'archives.

## UI / runtime

Le Director passe à `V93`. Le panneau DLC affiche l'état du run Acheron et chaque chapitre affiche son jalon de continuité historique. Le HUD de mission peut rappeler le jalon et les personnages au premier plan du chapitre courant.

## Compatibilité

L'installateur cumulatif accepte : `86.0.0`, `88.0.0`, `89.0.0`, `90.0.0`, `91.0.0`, `92.0.0` et `93.0.0`.

Le chemin `86→88→89→90→91→92→93` a été réinstallé sur fixture. Le chemin `91→92→93` a également été testé sur une fixture plus riche. Les variantes compactes de `save.js` utilisées par certaines fixtures sont prises en charge sans rendre les marqueurs permissifs.

## Correctifs QA

- restauration exacte de `selectedVehicleId` pendant un lancement MIRE ;
- restauration transactionnelle du `serial`, du journal, de la campagne planifiée et de l'opération courante si `beginOperation` échoue après une mutation partielle ;
- test de passthrough confirmant qu'une campagne non-DLC garde les conséquences génériques ;
- rollback forcé après écriture et après échec de QA : hashes identiques au projet v92 avant installation et aucun fichier v93 résiduel ;
- validation syntaxique de tous les modules v93.
