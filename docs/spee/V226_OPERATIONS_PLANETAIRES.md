# V226 · Interventions facultatives au sol

Atterrir près d’un [poste](V226_SITES.md), rétablir son alimentation et entrer par le sas. À une station radio, régler le canal. Au terminal, consigner le relevé avec **E** puis ouvrir **Pilotage** avec **Tab** ou le bouton de la manette. Les boutons acceptent aussi la souris et le toucher. Lire la fiche de risque et valider **Accepter la mission**. Fermer une fiche ou consulter une archive laisse le secteur paisible.

| Dossier | Limite | Action sur place |
| --- | --- | --- |
| Transport | 300 s | Prendre l’enregistreur dans la cour. Il occupe les deux mains. Le poser avec **E** en chemin ou le charger au sas du vaisseau ou du M577. |
| Secours | 240 s | Guider le technicien. Se rapprocher s’il perd le contact. Une place doit rester libre à bord. Attendre son arrivée près du sas avant d’embarquer. |
| Urgence | 105 s | Isoler la vanne depuis 1 à 2 m. Le jet sous pression blesse à moins d’un mètre. Entrer, refermer le sas depuis l’intérieur et contrôler la pression au terminal. |
| Alerte | 48 s | Protéger le relais de cinq animaux attirés par le moteur. La transmission réussit si le relais tient ou si toute la vague est neutralisée. Une réparation sur place rend jusqu’à 37 points. |

L’alerte est réservée aux installations d’Ophir sur OR-17 et OR-12. Les fouisseurs de Cendres réagissent aux vibrations et aux tirs. Un faisceau direct fait reculer les crabes de digue. L’escouade peut couvrir ou fouiller les abords. La tourelle du M577 et les armes personnelles consomment leurs vraies munitions. Les explosions exposent le technicien et le relais. Les plaques historiques et les points de relevé restent pacifiques. Une épave isolée peut proposer le transport seul.

## Retour et ravitaillement

**E** lance le geste indiqué et peut l’annuler. La progression exige de rester à portée. Le chargement dans le M577 suspend le délai et alourdit le véhicule. L’arrimage au vaisseau termine la mission. En cas de panne, ouvrir **Pilotage** devant le sas du blindé pour décharger et reprendre à pied. Un technicien embarqué doit descendre avant un retrait.

La réserve des [Marines](V226_EQUIPE_PLANETAIRE.md) suit chaque combattant du pont C jusqu’au sol et au retour. Un fusil plein contient 99 coups avec 198 en réserve. Le rechargement transfère les cartouches disponibles en 2,4 s. Pour refaire le plein en patrouille, asseoir les Marines dans le véhicule actif et choisir **Ravitailler** à une zone de service encore approvisionnée. Un rechargement de partie conserve les stocks et les gestes en cours.

Le départ exige un résultat ou **Interrompre la mission → Confirmer le retrait**. Une perte du relais, un délai dépassé ou une évacuation médicale clôt le dossier. Le journal conserve la réussite, l’échec ou le retrait par poste et par mission. Les 32 derniers sites complets et jusqu’à 4 096 résultats de poste sont conservés séparément. Changer d’aire de poser ne rouvre pas un dossier conservé. Cette activité laisse les quêtes, le butin et les conditions de progression de la campagne inchangés.

## Vérification

- `node --test scripts/verify-spee-planet-operations-v226.mjs` couvre les deux biomes, les passagers, la charge, les blessures, les contrôles de reprise et le bilan de vol.
- `tools/spee-preview/verify-planet-operations-browser.mjs` observe les objets et le combat dans le banc WebGL.
- `tools/spee-preview/verify-planet-operations-ui.mjs` teste le jeu compilé à Mexico, la manette simulée, les commandes tactiles en 390 × 844 et le retour en vol.
