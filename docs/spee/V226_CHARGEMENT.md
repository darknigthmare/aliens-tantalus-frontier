# V226 · Chargement des modèles par activité

Le titre et la première transmission ne demandent aucun modèle GLB ou WebP de personnage. La page conserve les URL du catalogue. Au changement de lieu, le jeu réserve les groupes nécessaires. Si la préparation se poursuit après le fondu, un compteur français ou anglais indique le nombre de groupes prêts. Les deux corps et leurs six cartes de visage forment un groupe cohérent.

| Activité | Éléments à préparer |
|---|---|
| Établi | Corps, armes, harnais, moniteur, détecteur, outils |
| Stand C-02 | Établi, couloir, portes et mobilier de la piste |
| Vol planétaire | Appareil, soute, M577, équipage, matériel de terrain |
| Patrouille | Véhicules, navires, quartiers et hangar |
| Ponts | Ponts habités et mobilier |
| Opération | Matériel de campagne, organismes et ruche |
| Archives | Complément propre au scénario historique |

Une intention sur un bouton de départ amorce jusqu’à trois modèles après 200 ms. La sélection initiale automatique, le défilement tactile et les appareils à mémoire limitée ou en économie de données ne déclenchent pas cette anticipation. Une navigation différente retire de la file les prévisions qui n’ont pas commencé. Le plafond de lectures concurrentes est de six, abaissé à trois sur les appareils limités. Le jeu réutilise un modèle même si deux scènes le demandent en même temps. Un échec conserve la forme de remplacement quand elle existe et permet un nouvel essai au passage suivant.

Les scènes libèrent leurs instances. La bibliothèque des modèles déjà décodés reste commune jusqu’à la fermeture de la page. Pour le relief, les [tuiles](V226_TERRAIN.md), les cartes, les étoiles et les détails de matériau, les budgets et politiques de résidence sont indépendants.

## Contrôle en navigateur

Version compilée servie localement avec Chromium et WebGL logiciel. Les nombres sont les tailles de corps des réponses GLB et WebP relevées dans Resource Timing. La comparaison exclut le code, le son, les PNG, les en-têtes HTTP et la mémoire après décodage. Aucun temps de chargement sur matériel joueur n’est déduit de ces tailles.

| Étape du parcours | Fichiers cumulés | Octets cumulés |
|---|---:|---:|
| Ancienne version au titre, avant séparation | 179 | 55 256 538 |
| Titre depuis un profil vierge | 0 | 0 |
| Ouvrir l’établi | 20 | 10 845 314 |
| Entrer au stand | 35 | 12 143 938 |
| Quitter le stand et embarquer en vol libre | 51 | 18 646 056 |
| Réserver également le groupe patrouille | 100 | 35 349 716 |
| Puis les ponts | 142 | 39 613 220 |
| Puis les opérations | 159 | 51 479 736 |
| Puis les archives | 181 | 56 263 324 |

Les quatre dernières lignes sont des appels successifs au chargeur dans la même page, pour exercer toutes les dépendances. Les 181 fichiers correspondent aux 179 éléments de la bibliothèque et aux deux WebP jour et nuit de la Terre. Le test exige une seule lecture par fichier et un retour de la file à zéro. Les pages de validation utilisant directement des scènes arbitraires avec `?qa` conservent le chargement complet. Le paramètre `?qa&streaming` donne accès aux mêmes sondes tout en conservant la politique du jeu normal.

- `node --test scripts/verify-spee-model-stream-v226.mjs` vérifie les budgets, la fusion des demandes, les annulations et la récupération après erreur.
- `tools/spee-preview/verify-model-stream-browser.mjs` vérifie le parcours réel jusqu’au vol et la couverture de tous les groupes avec le serveur indiqué par `BASE_URL`.
- `tools/spee-preview/verify-model-recovery-browser.mjs` bloque artificiellement la première réponse du M41A. Le compteur affiche 12 groupes sur 13, puis l’établi reste utilisable avec la forme de secours. L’entrée dans le stand réessaie ce seul modèle manquant et le fusil détaillé redevient visible.
