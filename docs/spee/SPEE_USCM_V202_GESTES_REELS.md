# V202 — De vrais gestes à la place des fenêtres

Règle : ce que le personnage fait se fait dans le décor, sur un objet visible. Une fenêtre reste pour ce qui est un écran dans la fiction (carte, armurerie, dossiers).

- **Portes** (`src/spee/game/devices.mjs`) : trois sortes. Automatique ; à interrupteur, solide jusqu'à l'appui, refermée après 6 s ; à manivelle quand le courant manque, ouverte pour de bon après 1,8 s d'effort bruyant. Un boîtier sur chaque face. Équipiers, civils et ennemis passent par leurs propres moyens. Les ponts scellés de VESTA-6 (quarantaine, sas, réacteur, armurerie) ont aussi leur interrupteur.
- **Objectifs** : chaque tâche a son appareil, qui bouge avec le geste : console, disjoncteur, volant, clavier, mallette, sonde, plaque à souder. Il faut lui faire face.
- **Décisions** : un levier par choix, avec son panneau. La fenêtre a disparu de ces missions.
- **Ascenseur** : quatre boutons au mur, choisis du regard. La liste a disparu.
- **Main** : le bras gauche quitte l'arme et va vers l'objet.
- **Sons et effets** : un son par appareil, pendant le geste et à la fin ; étincelles et lueur à la soudure, poussière au volant.
- **Affichage** : la touche et le verbe se posent à côté de l'objet ; l'anneau se remplit avec le geste.
- **Sauvegarde** : aucun nouveau champ. Une porte ouverte à la manivelle est refermée après une reprise.

## Limites

- Les lieux de mémoire et les archives gardent leur ancien fonctionnement (portes automatiques, anneau au sol).
- Restent des fenêtres : carte, accès aux missions, armurerie, bilan de fin, visite des postes, infirmerie, réacteur.
- Seuils et durées **[PROPOSÉ]**. Sons synthétisés, non écoutés par une personne. Aucune mesure sur carte graphique ou téléphone réels.
