# V226 · Transit stellaire en vol libre

Le Vesta se charge du trajet entre deux systèmes. La navette, l’équipe, l’armement et la soute restent à bord. Le réservoir de saut est distinct de celui de l’UD-4L. En carrière, la passerelle conserve les routes et le débit du scénario. Une patrouille locale ne peut pas déclencher une traversée interstellaire avec le réservoir d’exercice.

## Essayer la route vers Solstice

1. Choisir **Vol libre · planètes et étoiles** et rester amarré. Appuyer sur **Tab → Étoiles**.
2. Chercher **OR-41**. L’exemple au départ du Soleil passe par **OR-11**, puis **OR-22**. Les traits et les carrés de la carte indiquent les étapes. Tourner la carte pour écarter les symboles proches. La fiche du système indique la réserve et la dépense de la totalité du parcours.
3. Choisir **Éviter la première étape**. La fermeture du passage vers OR-11 coupe l’accès depuis le Soleil. **Rétablir les liaisons** le libère. S’il existe un détour, la carte le calcule. Pour l’essayer, partir d’OR-11 et exclure sa liaison directe avec OR-22.
4. Le bouton **Hypersommeil** ou **Quart éveillé** change la tenue de quart et le coût. Déclencher le saut vers l’orbite de référence ou ouvrir les planètes et sélectionner une autre destination. Le transit fait escale automatiquement aux nœuds intermédiaires.
5. Le panneau de pilotage suit le tronçon actuel et l’arrivée finale. Il montre la réserve et le temps de veille ou de sommeil. Sauver et quitter, puis reprendre. À quai, la commande **Ravitailler** annonce le délai d’intervention du ravitailleur avant validation. Les données cumulées restent accessibles dans **Journal**.

## Convention de jeu et persistance

Le graphe d’Ophir reprend les liaisons du catalogue. OR-11 sert de porte d’accès depuis l’extérieur. Les autres étoiles sont reliées directement par défaut. En cas d’exclusion, le calcul examine les huit voisins de chaque extrémité pour proposer un détour local. Cette recherche bornée peut refuser un parcours qui demanderait une exploration plus vaste. Les 24 exclusions possibles sont symétriques et limitées à la sauvegarde en cours.

La durée de service de référence est de 0,7 année-lumière par jour. Pour les traversées de plus de 35 années-lumière, le relais fictif d’exploration prend 50 jours plus huit fois le logarithme décimal du rapport entre la distance et 35 années-lumière. La simulation mesure les séparations avec les positions de son atlas. Les déplacements FTL et les chiffres suivants sont des paramètres de jeu.

- La capacité d’exercice est de 800 unités. Un jour de propulsion consomme 2,8 unités, soit quatre par année-lumière à la vitesse de référence. Le quart éveillé ajoute 12 % pour le maintien des systèmes habités. L’arrondi supérieur s’applique une seule fois à l’ensemble de la route.
- Les deux choix mènent à la même date d’arrivée. En automatique, le quart fait défiler le transit à 63 % de la cadence de l’hypersommeil. La commande de vitesse temporelle reste disponible.
- Le ravitaillement complet à quai prend 30 minutes plus 36 secondes par unité délivrée. L’orbite avance pendant ce délai. Un appel lorsque le réservoir est plein est sans effet.
- Le noyau `atlas.mjs` choisit le parcours et ouvre puis clôt le transit. La réservation, les étapes, l’astre final, le temps restant et le cumul dépensé voyagent ensemble dans la sauvegarde. Un rechargement ne lance aucun nouveau débit. Les anciennes sauvegardes déjà en saut terminent la liaison engagée sans prélèvement rétroactif.
- Les transferts entre corps d’un même système relèvent du vol orbital. L’approche et la remontée utilisent le carburant de la navette.

## Vérification

`scripts/verify-spee-stellar-drive-v226.mjs` couvre les couples d’Ophir, les fermetures, le détour, le manque de carburant, le ravitailleur, les deux régimes, les anciens fichiers, les valeurs incohérentes et les droits en service. `tools/spee-preview/verify-stellar-drive-browser.mjs` suit la sélection de Solstice, une coupure et sa levée, la sauvegarde en traversée, le ravitaillement puis le retour vers la Terre. Le contrôle utilise le jeu compilé. Il avance directement les intervalles en vol pour accélérer la vérification.
