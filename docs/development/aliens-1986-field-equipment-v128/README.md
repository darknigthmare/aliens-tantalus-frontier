# Aliens (1986) — Raccords d’équipement V128

Deux PNG existants prennent un consommateur réel, sans nouvelle image : **le sac médical pendant le soin natif**, et **le M314 à côté de son HUD natif**. Le catalogue reste à **172 PNG**, révision d’assets 127 ; la présentation passe à 128.

Le soin exige le vrai joueur Ripley, le vrai monde et l’équipe, une opération active non suspendue et une action `medical` dont les snapshots, le stock et la portée passent `checkExecution`. Le sac utilise un point de sol libre et visible, sans toucher les collisions. Il conserve son rapport de dimensions, son pied au sol et le tri de profondeur natif. Une interruption ou la fin du soin retire ce raccord. Les 30 HP et la consommation d’un soin restent exclusivement calculés par le moteur.

Le M314 est une petite illustration stable avant le canvas du détecteur. Les échos, le délai de recharge, la commande T et les textes restent natifs. Aucune pose en main, donnée supplémentaire, arme ou ressource n’est créée. Les menus, pauses, échecs et autres chapitres cachent l’illustration. Les images absentes ou invalides conservent le secours et les contrôles historiques.

Les sources V114 et les images/documents V115–V127 sont conservés. Le raccord s’effectue uniquement dans la copie dérivée du renderer et de l’application. La fidélité artistique 1:1, un cycle complet ou la fin d’une scène/campagne ne sont pas déclarés acquis.

Les 32 tests Node V124–V128 passent, dont 8 nouveaux tests V128. Le contrôle de présentation valide 357 assertions ; la QA V128 valide 24 rendus préparés et 5 parcours natifs sur 1280/390 px, y compris les pannes et les mauvaises dimensions. Le pilote historique des directions conserve 33/33 contrôles. Les pilotes V124 et V127 vérifient aussi le démarrage du vrai dérivé et les défaites natives. La galerie charge ses 2 sources et 5 liens sur les deux formats sans débordement. Le contrôle global des ascendances reste à exécuter après le gel PASS5 par son propriétaire. Les reçus et limites exacts sont dans [verification.json](verification.json).

[Galerie](index.html) · [Bible complète](bible.json) · [Bible lisible](bible.md) · [Manifeste](manifest.json) · [Références](references.md) · [Raccords](binding-ledger.json) · [Dettes et portée](scope-audit.md).
