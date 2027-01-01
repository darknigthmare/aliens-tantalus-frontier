# Sons du matériel de combat V226

Le pas de tir C-02, les opérations et la patrouille à pied utilisent le même mélangeur Web Audio. Les prescriptions de [V170](SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md) guident la lisibilité et l’écoute spatiale. Les familles et les commandes proviennent des données d’armurerie [V188](SPEE_USCM_V188_STUDIO_1TO1_TRAQUEUR3D_INTERIEURS_ARSENAL_EXP21_MAIN.md) et du [jeu actif](V226_ARMES_OUTILS.md). Ce sont des interprétations sonores originales, sans extrait d’œuvre, chargement de média, musique ajoutée ou certification de fidélité.

## Essais en jeu

| Action | Repère à l’oreille |
| --- | --- |
| M41A, M56 et M240 | Attaque sèche et courte, salve grave avec maillons, puis pression continue du jet et fermeture de vanne |
| M4A3 et M37A2 | Claquement de culasse et étui au sol, détonation plus large puis mouvement de pompe |
| Départ secondaire | Impulsion grave des sept lance-grenades, deux canons de la 226, coup isolé de la 225 ou brûleur du 313 |
| Maintenir la visée sur arc, HEL, rail et plasma à charge | Montée progressive, cran de fin et relâchement à l’interruption |
| M-90 en prérotation | Vitesse du mécanisme avant le tir puis décélération |
| Mine, roquette, grenade, disque ou harpon | Geste, trajet, rebond, pose, retour ou impact selon les événements reçus |
| Porte, cocon, foyer et fuite | Découpe, levier, renforcement, ouverture forcée, libération et confinement au contact |
| Grappins 24 et 287 | Le treuil démarre quand la traction est acceptée. Marcher vers l’ancrage ne produit aucun bruit de moteur |
| Protection et blindé | Les plaques portées réagissent aux coups qu’elles absorbent. Les tubes jumelés du M577 alternent à gauche et à droite avec des timbres distincts au toit et au nez |
| Contrôle, dépôt et reprise | Frottement, retrait et insertion au bon moment, poids au sol après la chute |

Les quarante familles de [signatures](../../src/spee/rendering/weapon-signatures.mjs) partagent leurs principes physiques avec les effets visuels. Une finition conserve la mécanique de sa base. La masse règle le timbre, le modérateur change niveau et spectre, le montage amorti adoucit l’alimentation et les pointes ajoutent une réaction à l’impact. Le canon 298 garde son onde visuelle sans bruit de départ ou d’impact artificiel. Une gerbe restitue au plus trois contacts. Un déclenchement bloqué ne lance aucune détonation. Le tir immédiat du SADAR ne produit qu’un départ.

## Diffusion

`weapon-timbres.mjs` synthétise au premier usage les pressions, bruits filtrés, cliquetis et boucles. La banque mono à 32 kHz garde jusqu’à 96 tampons d’une seconde au plus. `weapon-audio.mjs` plafonne la lecture à 36 impulsions et neuf sources continues, plus neuf enveloppes courtes en extinction. La pause relâche automatiquement les sons continus. La sortie de scène débranche également les impacts différés. Le volume des effets reste celui choisi dans le jeu.

`weapon-acoustics.mjs` tient compte de l’orientation, de la distance en trois dimensions, des portes et des obstacles. Les premières réflexions de coursive et de grand volume dépendent de la portée de quatre rayons. Les projectiles et zones suivent leurs positions. Les impacts distinguent plaque, métal, roche, sol, eau, résine, vêtement, carapace et synthétique. Le casque fermé, l’habitacle et l’immersion filtrent les sources. Dans le vide, l’oreille du Marine ne reçoit que le bruit transmis par sa propre arme et le souffle interne du masque. Les autres systèmes du jeu conservent leurs alertes et leur interface.

Le modèle est une approximation stéréo avec absorption et premières réflexions. Le moteur de jeu garde l’autorité sur l’audition des ennemis, les collisions et la dépense de munitions. Les sons suivent les tirs acceptés et les marqueurs de manipulation. L’écoute de la patrouille reste au siège ou au Marine, même si la caméra recule.

## Vérification

- `node --test tools/spee-preview/verify-weapon-audio.mjs` exerce chaque première action du catalogue, les modes secondaires, le contrôle des outils, les protections, les interruptions, les surfaces, la saturation et la libération des sources.
- Le jeu doit être servi pour `BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-weapon-audio-browser.mjs`. Les variables `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de spécifier les chemins locaux. Le dernier argument facultatif indique le dossier de résultats.
- Chromium observe un clic en jeu, puis exécute les modules sources dans des contextes audio hors ligne. `weapon-audio.json` contient les crêtes, niveaux RMS, débuts, queues et niveaux des deux canaux. Les fichiers d’écoute `mechanisms.wav`, `equipment.wav`, `space.wav`, `energy.wav` et `armour.wav` suivent l’ordre donné par `results.groups`. Ces fichiers se créent pendant le test, hors des ressources du jeu.

La passe locale Chromium couvre les 342 fiches et 34 comparaisons. Au clic réel, le chargeur passe de 95 à 94 avec trois départs de tampon mesurés pour l’arme, la réflexion et l’impact. En rendu isolé, le même tir allié commence à 12 ms à deux mètres et 99 ms à 32 mètres. À deux mètres, le niveau RMS passe de 0,00878 à 0,00136 derrière la porte fermée. Il est nul dans le vide pour cette source extérieure. Ces niveaux numériques décrivent le mélangeur de test, sans étalonnage acoustique de l’appareil du joueur.
