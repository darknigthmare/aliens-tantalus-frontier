# V218 — Survie : blessures, soins, souffle, nerfs, infirmerie

- **Où le coup porte.** Six zones, selon la hauteur et le côté de l'attaque. Une jambe touchée ralentit et fait boiter, un bras gêne la visée, la tête trouble la vue. Un choc violent brise un membre : plus de course sans attelle.
- **Se soigner.** On garde la touche de soin : les mains quittent l'arme et travaillent sur la partie blessée. Bandage pour une plaie, gel pour une brûlure d'acide, attelle pour une fracture, injecteur quand les forces manquent. Une trousse fait trois gestes. Relâcher interrompt. Le pansement reste visible sur le corps.
- **Saignement.** Il use les forces jusqu'à un plancher ; il ne tue pas seul.
- **Souffle et nerfs.** Courir vide les poumons, marcher les remplit. L'ennemi tout proche fait monter le stress ; la panique passe seule, plus vite accroupi et au calme. Les équipiers craquent aussi quelques secondes ; un ordre les ramène.
- **Traîner un blessé.** Une touche prend le harnais d'un équipier à terre, la même le lâche. Près de la sortie, il est à l'abri. À l'ordre d'évacuer, l'équipe ramène aussi les siens. Un blessé ramené a bien plus de chances de vivre.
- **Froid, pression, vide.** Le givre gagne la vue et freine le souffle, une fusée éclairante réchauffe. En plongée ou dans le vide, une combinaison percée fuit jusqu'au pansement.
- **Infirmerie.** Arche de scanner sur le lit, quatre tiroirs de soin, perfusion au chevet des blessés couchés. Aucune fenêtre.
- **Quarantaine.** Après un parasite au visage ou une éclosion toute proche, on revient au pont D : douche, puis test sanguin. L'ascenseur reste fermé jusque-là, sauf si un geste d'histoire attend ailleurs.
- **Mur des noms.** Une plaque par mort, pont B.
- **Une seule vie.** Choix à la création, refusé par défaut. À la mort, le dossier se ferme et reste lisible. Exercices, archives, vol et sorties dans l'espace ne comptent pas.
- **Confort.** Option « Effets des blessures à l'image » : entiers, adoucis, coupés. Adoucis d'office si le système demande moins d'animations.

Sauvegardes : ajouts seulement ; une ancienne partie se charge avec un corps sain.

Contrôles :

- `scripts/verify-spee-survival-v218.mjs`, 17 essais.
- Joueur de référence, difficulté normale, 76 missions sur 3 tirages : 224 missions finies sur 228, contre 225 sur 228 avant. Sur 30 tirages, les deux missions les plus dures donnent 22 au lieu de 24 (E13) et 27 au lieu de 27 (chapitre 12). L'écart est petit, mais il va dans le sens d'un jeu un peu plus dur.
- Parcours au clavier dans le navigateur : soin d'un bras, prise et dépôt d'un équipier, course ; ascenseur refusé, douche, test sanguin ; scanner, bandage, perfusion ; choix d'une seule vie, mort, dossier fermé et rouvert. Joueur placé devant les objets, blessures et contact provoqués par le script, ennemis retirés sauf pour la mort.

Limites : aucune mission n'a de forte chaleur, donc rien n'est fait pour elle. Un soin au torse ou à la tête montre les mains et l'objet, pas la plaie. Les pansements se voient sur le joueur en vue extérieure, pas sur les équipiers. Non contrôlés : vrai téléphone, manette, carte graphique, écoute des sons.

Valeurs (durées de soin, coût du souffle, seuils de stress, chances de survie) : [PROPOSÉ].
