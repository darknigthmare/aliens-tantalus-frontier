# Le sas 03 du Vesta

## Essai à bord

En vol libre autour de la Terre, **B** passe de la vue du porteur au siège, puis à la caméra ventrale. Le panneau du sas confirme l’arrimage depuis le siège. **J** lance la sortie, avec la même commande depuis la formation pour rappeler le berceau. **O** enchaîne la sortie et l’approche d’une zone sûre. **Y** règle le temps. Le cycle de 47 s dure un peu moins de 8 s en automatique. Les doubles portes de la coque et la rampe du M577 sont des organes distincts.

Pour une approche manuelle, quitter la formation, choisir la référence du port sur le tube de navigation et suivre V6 sous le ventre du porteur. Le frein amortit la vitesse dans le référentiel tournant du Vesta. Entrer dans une sphère de 4 m, avec au plus 1,3 m/s de vitesse relative et une assiette proche de celle du porteur. Le calculateur et la commande **J** vérifient les mêmes tolérances, soit 0,16 rad en cap, 0,14 rad en tangage et 0,18 rad en roulis. La capture conserve la position et la vitesse initiales, aligne la coque pendant six secondes, puis rappelle le berceau. **R** conserve le retour guidé.

En patrouille embarquée, les conditions de passation restent celles de `flightPermit`. L’équipage, l’armement, les objets déposés, le pilote, les avaries, la porte de soute et les ancrages du M577 sont contrôlés avant la sortie. Le retour sur le pont C se fait depuis le même poste d’amarrage, sur l’orbite de départ, avec **N**. La patrouille reprend les dégâts et le manifeste. Le vol libre séparé ne transfère aucun objet vers une carrière.

## Données et choix de représentation

Cette soute du Vesta-6 est une conception de jeu issue du modèle de la navette du dépôt et des besoins de la tâche 99. Ses dimensions, les vitesses de treuil et les tolérances sont des réglages de simulation. Les seize profils UD‑4L et UD‑4B partagent provisoirement le même modèle de base. Le niveau d’origine, les archives et les autres scènes conservent leur enveloppe extérieure.

- Le repère du véhicule se trouve sur le plan des roues. Sur le modèle chargé, les extrémités sont à environ ±6,35 m en largeur, −14,43 et +10,10 m dans le sens de la marche. Le haut est à 7,64 m. Les longerons de part et d’autre de la rampe atteignent les appuis à 1,96 m, train rentré.
- Les appuis se rétractent pendant les trois premières secondes. Les panneaux coulissent ensuite de 8,92 m de chaque côté en cinq secondes. La navette rejoint la position de capture 20 m en dessous, dégage l’arrière du porteur et s’établit en formation. Les panneaux se referment dès le passage dégagé. La séquence s’inverse au retour.
- La translation et la vitesse tiennent compte de la rotation du repère orbital. La navette utilise des volumes conservateurs projetés sur les axes du Vesta. Le segment parcouru à chaque pas est testé contre la soute, les deux longerons, les radiateurs, le poste supérieur et les mâts. La pénétration à vitesse faible est amortie. Une arrivée violente appelle le secours. Le contact ne repose pas sur une collision triangle par triangle.
- Les guides du sas, les vérins, l’affichage intérieur bilingue et l’objectif de vol lisent les phases de la simulation. Les vibrations suivent le treuil et respectent le mode calme. L’hydraulique se transmet par la liaison de la navette. Le remplissage lumineux sous la coque dépend du diamètre apparent de la planète et de sa phase. C’est une approximation diffuse.
- La reprise d’une ancienne sauvegarde à quai adapte la position de la navette à la soute. Une capture enregistrée avec une vitesse, une orientation ou une durée incohérente est rejetée. Le contrôle et le coût des autres routes restent indépendants de la soute.

## Contrôles reproductibles

```sh
node --test scripts/verify-spee-carrier-bay-v226.mjs tools/spee-preview/verify-carrier-bay.mjs tools/spee-preview/verify-flight-deck-view.mjs
node tools/spee-preview/verify-carrier-bay-browser.mjs
```

Le test du navigateur utilise `BASE_URL` vers la sortie Vite et prend treize vues du même aller-retour, dont une reprise pendant la remontée. Les tests Node examinent les deux sens du mouvement, les erreurs de saisie, les cas de collision, les surfaces du modèle chargé, les 64 contacts d’appui et le volume libre à chaque dixième de seconde.
