# V194 — La vie de service entre et pendant les missions

Suite de [V192–V193](SPEE_USCM_V192_JEU_UNIFIE.md). Règles dans `src/spee/game/service.mjs` (données et fonctions pures), état dans `career.mjs`, terrain dans `field-sim.mjs`, écrans dans `tools/spee-preview/game-main.mjs`.

## Ce qui s'ajoute

| Système | Contenu |
| --- | --- |
| Spécialités | 8, choisies à l'engagement ; changer coûte un jour. Synthétique : définitif |
| Recrues | 4 places, noms générés. Une recrue à terre peut mourir et rejoint le mémorial ; l'équipage nommé est seulement blessé |
| État de l'escouade | fatigue et tension, qui baissent la visée et l'endurance ; le repos les enlève |
| Décorations | 10, d'après les états de service |
| VESTA-6 | 5 systèmes qui s'usent, pénalisent route et carburant, se réparent |
| Factions | 5 relations ; embargo à −40 (contrats et port fermés) |
| Commerce | 6 marchandises, 40 unités de soute, cours par monde |
| Contrats | 8 types, 5 au tableau, renouvelés tous les 5 jours ; patrouille libre à durée choisie |
| Rencontres en route | 4, à deux réponses ; deux ouvrent une mission à bord |
| Théâtre | production, convois, fret, terraformation, escadrille : fonctions de `frontier-war-session` enfin accessibles |
| Codex | 24 fiches, ouvertes par ce qui a été rencontré |
| Ruche | œufs vivants, disparus dans la résine, éclosion puis croissance, assauts depuis le plafond |
| Ordres | 6 : avec moi, tenir, avancer, regroupement, faites-le, repli |
| Confort | troisième personne, éclairs réduits, sang désactivable, volumes séparés, couleur du viseur, touches modifiables, mode photo, musique générée |

## Image et confort revus

Bâtiments de colonie : silhouettes propres à chaque famille (habitats voûtés, usines, serres, réservoirs, tours, hangars), un seul objet par matière. Rues, lampadaires et M577 garé. Portes de ruche prises dans la résine. Cailloux du sol sans anneaux. Au tactile, les jauges montent sous l'objectif et ne passent plus sous les boutons.

Visages resculptés (nez, bouche, sourcils, oreilles), épaules reliées au cou, bretelles et fermetures posées sur le corps, peinture moins mouchetée.

## Solstice au quotidien

Le poste de la colonie donne l'heure locale, la liste des six habitants nommés de `colony-population.mjs` et le conseil des quarts : partager, doubler les rations ou imposer le quota. À 60 de colère, grève : la colonie ne rapporte plus rien. Le ciel suit l'heure (aube, jour, crépuscule, nuit) ; la nuit, presque tout le monde est rentré. Répliques, coûts et effets : **[PROPOSÉ]**.

Les missions du chapitre et leurs fins ne dépendent d'aucun de ces systèmes. Une ancienne sauvegarde les reçoit à leur valeur de départ.

## Sources et adaptations

| Élément | Appui |
| --- | --- |
| Œuf qui s'ouvre à l'approche, parasite, éclosion | *Alien* (1979) |
| Disparus pris dans la résine, assaut par le plafond, guerriers et reine | *Aliens* (1986) |
| Naissance depuis un animal, quadrupède | *Alien³* (1992) |
| Working Joe, Seegson | *Alien: Isolation* (2014) |
| UPP | scénario *Alien 3* de William Gibson ; repris par le jeu de rôle officiel |
| ICC | *Aliens* (1986) |

Ces appuis n'ont pas été recontrôlés image par image. Croissance de l'embryon en quelques minutes, retrait d'un embryon à l'infirmerie, œuf plus lent face à quelqu'un d'accroupi, soutien des factions, prix, durées, dégâts, noms des recrues, décorations et textes du codex : **[PROPOSÉ]**.

## Limites

- Aucune certification « 1:1 » (0/30). Modèles et sons sont des créations du projet.
- Équilibrage, manette, tactile et téléphone non essayés par des joueurs. Aucune performance mesurée.
- L'anglais n'a pas été relu par une personne anglophone.

## Vérification

`node --test scripts/verify-spee-service-v194.mjs scripts/verify-spee-game-v192.mjs`
