# V226 — Adversaires en incursion

La simulation de terrain raccorde les profils de la [Bible](BIBLE_SPEE_USCM.md) et de [V175 §1–2](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md) aux collisions, à l’équipement, aux [risques du milieu](V226_MILIEUX_HOSTILES.md) et à l’escouade V176. Les distances, temps et seuils sont des réglages de jeu.

## Ce que le Marine peut observer et faire

| Contact | Indice | Réponse |
| --- | --- | --- |
| Traqueur | Un bruit répété sous un vrai toit peut provoquer une attente au plafond. L’écho du M314 s’éteint à l’arrêt et revient au bond. | Changer d’accès. Les fusées le distraient de moins en moins. À partir du troisième lancer, il peut examiner le départ s’il l’a vu. Le M240 le fait décrocher mais chaque exposition distincte augmente légèrement sa tolérance. |
| Essaim | Cris d’alerte, mouvements sur le mur et au plafond, approches décalées. Un isolé sous feu soutenu se replie. | Séparer le groupe, fermer la porte et vérifier les grilles. Un cri localise son auteur. Les murs, la distance et l’atmosphère limitent sa portée. |
| Working Joe | Avance lente, avertissement et saisie. Le gaz et les brûlures faibles sont sans effet. | Viser la tête, utiliser une impulsion EMP ou profiter d’un orage. Maintenir **E** pendant la prise pour se dégager, 0,93 s ou 0,58 s avec un couteau de sangle. Une prise intacte inflige une blessure au bout de 2,85 s. |
| Section WY | Annonce radio ou à portée de voix, accroupissement derrière un obstacle, retour en position de tir et rafale de trois coups. | Contourner ou tirer près du couvert. Détourner le regard à l’annonce d’une aveuglante. Les lunettes réduisent l’éblouissement de moitié. La fumée masque les lignes de vue et le verrouillage. |
| Sécurité et pillards | Panique plus rapide si le secteur s’assombrit ou si une créature attaque. | Viser un adversaire démoralisé à moins de 6,2 m et maintenir **E** pour exiger sa reddition. À moins de 2,1 m, **E** désarme aussi un soldat étourdi ou pris au filet. |
| Patrouille UPP | Brassard de reconnaissance et appel dans les incidents frontaliers UPP. | Rengainer, regarder l’interlocuteur à moins de 9 m puis maintenir **E** pendant 1,64 s. Attendre 4 s après un coup porté. Les coéquipiers joignables à proximité peuvent accepter la trêve. |

Les factions peuvent se viser entre elles. Une perte par tir adverse reste distincte des éliminations du Marine. Le débrief français ou anglais distingue les redditions, les trêves acceptées, les pertes UPP imputées et les pertes entre factions. Un tir direct reste dangereux après une reddition.

## Simulation et reprises

- `field-pursuit.mjs` emploie les indices perçus, la navigation de la carte et les champs de tir des sentinelles. Les prises murales sont limitées aux faces proches. Les grilles doivent être accessibles pour les détours au sol. Une soudure achevée et une rafale continue comptent chacune une fois. Le directeur de tension peut déclencher 8,5 s de répit avec repli au sol ou par conduit.
- `field-enemies.mjs` gère les lignes de vue, les groupes, le moral, la saisie et le désarmement. Une grenade par mercenaire, avec délai commun de 12 s. La trajectoire vérifie les obstacles. La fumée s’étend jusqu’à 2,65 m et dure 6,7 s. Au contact d’un M577 occupé, la plaque accessible est la cible.
- `field-contact.mjs` conserve une mémoire versionnée par place dans la population et dans les gardes de l’objectif courant. Les anciennes reprises utilisent encore le compteur historique des pertes. Les prises en cours, projectiles, positions exactes et références de cible restent temporaires. Après une reprise les ennemis doivent retrouver leur cible. Les vagues de défense sont régénérées selon les règles de la mission.
- `enemy-action.mjs` anime les modèles disponibles et rend les trajectoires, les fumées et les contacts. La réduction des effets atténue les flashes. Les répliques sont sous-titrées et ponctuées de bruitages synthétisés. Les armes déposées lors d’une reddition restent des accessoires visuels, sans duplication dans l’inventaire.
- Les archives isolées, le stand et l’option AVP gardent leur accès et leurs scénarios particuliers. Les incidents UPP ne reclassent pas tous les pirates de la campagne.

## Vérification

`node --test tools/spee-preview/verify-field-enemies.mjs scripts/verify-spee-adaptive-ai-v175.mjs scripts/verify-spee-fireteam-v226.mjs scripts/verify-spee-cargo-field.mjs`

Le test croisé traverse les six secteurs de Silent Colony par les commandes de déplacement avec le M314 en main, soude puis découpe une porte et utilise sa commande murale. Il vérifie le brouillage EMP, la reprise des échos, l’arrêt du Joe et le détour du Traqueur. Une passe commence en conduit, l’autre au sol. Les seuils de dégâts et les reprises JSON font l’objet de scénarios distincts.

Avec le jeu de prévisualisation lancé, `BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-field-enemies-browser.mjs ../scratch/fx-contacts` capture treize vues ciblées en français et anglais. Ces scènes contrôlées isolent les animations, appels et prompts réels. Le test de campagne V192 vérifie séparément les missions jusqu’à l’extraction.
