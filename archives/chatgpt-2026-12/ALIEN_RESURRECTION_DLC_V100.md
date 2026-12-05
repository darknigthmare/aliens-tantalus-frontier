# MIRE Archive 004 — Alien Resurrection V100

## Objectif de la passe

V100 transforme les systèmes accumulés entre V92 et V99 en une extension exploitable depuis une interface cohérente. Les fonctions de Replay, Director's Cut, Insights, records et réparation existaient déjà comme systèmes de gameplay ; V100 leur ajoute une surface d'utilisation dédiée, persistante et accessible dans le jeu.

## Console d'opérations MIRE

La console est une surcouche DOM créée uniquement lorsque la mission `mire-archive-004-alien-resurrection` est active. Les autres campagnes restent intactes.

Elle possède :

- un bouton flottant `MIRE // V100` ;
- le raccourci `F2` ;
- fermeture `Échap` ;
- six onglets ;
- mise en pause/restauration de pause ;
- navigation souris/tactile ;
- layout responsive mobile ;
- rôle ARIA `dialog` et libellé dédié ;
- état UI sauvegardé hors état `open`, afin qu'une reprise ne recharge jamais une partie bloquée derrière un modal.

## Accès physiques

Cinq terminaux sont intégrés au runtime, aux chapitres d'ouverture des cinq actes :

- Acte I — Clone n°8 ;
- Acte II — Sang acide ;
- Acte III — Les hôtes ;
- Acte IV — Call ;
- Acte V — Le Newborn.

À proximité, l'interaction devient `OUVRIR LA CONSOLE MIRE V100`. Le terminal possède un fallback vectoriel dessiné dans le monde et ne dépend d'aucun asset externe.

## Onglet Campagne

Affiche :

- chapitre `n/20` ;
- titre ;
- progression des trois milestones V97 ;
- rapport de chapitre V96 ;
- note globale V95 ;
- synchronisation ;
- preuves ;
- coque, puissance, incendies, inondation et infestation V96 ;
- rechargement du checkpoint V97 ;
- choix du HUD V100.

## Onglet Replay

Les 20 chapitres V98 sont représentés individuellement avec :

- verrouillage/déverrouillage ;
- meilleur grade ;
- meilleur score ;
- sélection persistante ;
- les six modificateurs V98 sélectionnables ;
- lancement direct via `beginAlienResurrectionReplayV98`.

Le lancement échoue proprement si le chapitre est verrouillé, si un Director est actif ou si les contraintes V98 interdisent la session.

## Onglet Director

Présente les quatre presets V99 :

- Archive+ ;
- Auriga Collapse ;
- Perfect Organism ;
- Last Breath.

Chaque carte affiche vies, multiplicateur, description et disponibilité. Le run est lancé par la méthode V99 existante : V100 ne duplique donc aucune logique de New Game+.

## Onglet Insights

Présente les six méta-upgrades V99 et leur coût. Les achats respectent :

- solde Insights ;
- possession préalable ;
- interdiction d'achat pendant un Director actif.

Les notifications V100 confirment ou expliquent le refus.

## Archives

Synthèse de :

- 24 preuves V92 ;
- 12 maîtrises V94 ;
- 8 cartes de setpiece V100 ;
- 8 déblocages V98.

## Statistiques

Affiche :

- distance ;
- kills ;
- tirs ;
- dégâts ;
- meilleur Director ;
- runs terminés/échoués ;
- audits et réparations V99 ;
- records Replay chapitre par chapitre ;
- télémétrie de la console elle-même.

## Cartes de menace

Huit setpieces obtiennent un feedback dédié :

1. rupture de confinement ;
2. cuisines submergées ;
3. monte-charge/Facehuggers ;
4. chambre de la ruche ;
5. mutation de la Reine ;
6. naissance du Newborn ;
7. chasse dans le Betty ;
8. décompression finale.

Lorsqu'une menace de type boss existe physiquement, V100 calcule son ratio de santé sans remplacer la logique de combat des versions précédentes.

## Journal et notifications

V100 conserve :

- les chapitres vus ;
- les setpieces vus ;
- jusqu'à 8 notifications actives ;
- jusqu'à 40 entrées d'historique ;
- actions de console, lancements Replay/Director et achats Insights.

Les notifications et l'historique sont bornés afin d'éviter une croissance continue de la sauvegarde.

## Compatibilité sauvegarde

État : `specialOperation.alienResurrectionV100`.

Le schéma V100 sauvegarde uniquement les préférences et journaux V100. Tous les états de campagne, Replay, Director et méta-progression restent propriétaires de V92 à V99.

La capture force `ui.open=false`. Une sauvegarde réalisée pendant l'ouverture du menu ne peut donc jamais restaurer un modal bloquant.

## Isolation

V100 reste activée uniquement pour l'identité de campagne Alien Resurrection. Les tests confirment que les missions non-DLC ne créent aucun état V100.
