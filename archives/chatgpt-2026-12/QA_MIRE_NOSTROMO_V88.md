# Rapport QA — MIRE Archive 001 : Nostromo V88

## Résultat

**PASS** sur la logique du DLC et l’installateur réversible.

### Définition de contenu

- 12 chapitres : PASS
- 8 membres du casting : PASS
- 19 entrées de codex : PASS
- identifiants uniques : PASS
- au moins 3 interactions physiques par chapitre : PASS
- chapitres de traque Big Chap : 5
- chapitres avec lance-flammes : 3
- autodestruction chronométrée : PASS
- finale Narcissus : PASS

### Playtest logique complet

Simulation automatisée du chapitre 1 jusqu’au chapitre 12 :

- chapitres terminés : 12/12
- codex récupéré : 19/19
- Jones sauvé : oui
- score de synchronisation de la route parfaite : 100 %
- événements Big Chap : 5
- événements lance-flammes : 3
- événements détecteur : 5
- événement `mission-complete` : exactement 1
- kills transmis à la résolution : 0
- Big Chap repoussé mais jamais tué par le lance-flammes : PASS

### Sauvegarde / reprise

- état natif enveloppé dans `specialOperation.nostromoV88` : PASS
- restauration en cours de chapitre : PASS
- chapitre, étape, temps, codex, Jones, carburant, détecteur et autodestruction sanitizés : PASS

### Isolation stratégique

Conception du chemin spécial :

- aucun coût stratégique : PASS
- aucune avance de l’horloge par le lancement MIRE : PASS
- aucun équipier Echo-9 déployé : PASS
- aucun véhicule de campagne : PASS
- résolution dédiée sans `applyCampaignConsequence` : PASS
- résolution dédiée sans `advanceGalaxy` : PASS
- progression stockée dans `mireArchivesV88` : PASS

### Installateur

Fixture locale :

1. hash SHA-256 de tous les fichiers d’origine ;
2. installation du DLC ;
3. `node --check` des JS installés ;
4. playtest V88 exécuté depuis la fixture installée ;
5. désinstallation ;
6. nouveau hash des fichiers d’origine.

Résultat : **12/12 chapitres dans la fixture installée, puis 0 fichier manquant et 0 fichier modifié après restauration**.

### Compatibilité avec le `main` public vérifié le 24/09/2026

Toutes les ancres de patch importantes ont été retrouvées sur le dépôt actuel. Deux motifs génériques apparaissaient plusieurs fois (`simulateElapsed` et le préambule d’événement) ; l’installateur a été durci pour utiliser des contextes uniques. Les contextes définitifs testés apparaissent exactement une fois sur le `main` vérifié.

## Limite de vérification

Le dépôt complet actuel n’a pas pu être cloné dans l’environnement de travail : le réseau du conteneur ne résout pas GitHub et l’intégration GitHub refuse les mutations. Le pack a donc été validé par lecture directe des sources actuelles, tests de syntaxe, fixture transactionnelle et playtest logique du runtime, mais `npm run check` du dépôt complet ne peut être affirmé comme exécuté ici.
