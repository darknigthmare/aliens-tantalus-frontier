# V225 — La Terre vivante : rues, rails, eau, ciel, habitants, engin, sons

- **Rues.** Les vraies rues, rampes et ponts forment un graphe de voies. Sept véhicules civils originaux roulent du côté du pays, respectent les sens uniques, gardent leurs distances, freinent devant le joueur, les piétons, les trains et les carrefours. Feux aux grands croisements, priorité ailleurs, phares la nuit. Le nombre est fixe autour de l'œil ; tout apparaît et disparaît loin ou hors de vue.
- **Heurt.** Klaxon d'abord, puis un choc qui blesse sans tuer. À bout de forces, les gardes ramènent le joueur à l'appareil.
- **Rails, eau, ciel.** Trains et rames légères sur les vraies voies, avec arrêts et portes. Vedettes, bacs et barges sur les eaux assez larges, au niveau de l'eau, à l'écart des pontons. Appareils au-dessus des toits et des tours.
- **Habitants.** Trottoirs, traversées, terrasses, conversations, travail ; abri sous la pluie, rues plus vides la nuit. Ils s'écartent des véhicules et fuient un coup de feu ou une arme braquée.
- **Parole.** Le geste existant donne une réplique courte (français, anglais) choisie selon la compagnie, l'eau, la gare, la montagne, l'heure, le temps, l'activité et la peur. Regarder un garde figeait l'image ; c'est corrigé.
- **Conduire.** L'engin choisi au hangar descend avec l'appareil s'il est en état. On ouvre sa porte à la main, on roule dans la ville contre de vrais murs, véhicules, trains et eau. Tourelle et phares marchent. L'usure et le carburant reviennent au hangar quand on repart.
- **Sons.** Rue, foule, port, montagne, pluie, oiseaux ; moteurs, rames et appareils qui passent avec effet Doppler ; klaxons, avertisseurs, portes. Tout est synthétisé et suit les volumes du joueur.

**Relevé** (OpenStreetMap par OpenFreeMap, relief Terrarium) : tracé, largeur et sens des rues, rails, eaux. **Estimé** : voies, trottoirs, feux, arrêts, profondeur de l'eau, côté de conduite par pays (boîtes grossières).

Règles : `src/spee/earth/` (`lanes`, `traffic`, `people`, `movers`, `life`, `drive`, `talk`). Image et son : `src/spee/rendering/earth-{vehicles,people,movers,life,audio}.mjs`. Contrôles : `scripts/verify-spee-earth-life-v225.mjs` (ville inventée, sans réseau) ; images relues en rendu logiciel à Marseille, New York et Tokyo ; sons rendus hors ligne et mesurés, pas écoutés.

Limites : pas d'arme en main à pied sur Terre, donc seuls les tirs de la tourelle font fuir. La tourelle n'abîme ni véhicules ni murs, et les gardes n'y répondent pas. Un piéton touché par l'engin s'écarte, il ne tombe pas. On ne monte pas dans les trains, bacs et véhicules civils. Pas de tâches données par les habitants. Non contrôlés : vrai téléphone, manette, carte graphique, écoute.

Valeurs (nombres, vitesses, dégâts, horaires de foule, niveaux sonores) : [PROPOSÉ].
