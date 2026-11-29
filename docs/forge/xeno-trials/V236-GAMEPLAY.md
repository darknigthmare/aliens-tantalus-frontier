# Xeno Trials V236 · Reprise à deux, laboratoire et assaut coordonné

Base examinée : `9370c0f68fb35c31f6d98d7d840e530e3f04e5dd`, tête publique V235. Cette continuation développe les sous-lots ci-dessous. Elle complète le [suivi des priorités](V236-PRIORITIES.md), le [catalogue des manquants](backlog-v236.json) et la [couverture des trois guides](combat-guide-coverage-v236.json). L’intégration est **en cours** ; une fonction présente, un catalogue importé, un test natif et une recette des distributions constituent des preuves différentes.

Les trois textes de référence conservent leurs empreintes, **66 chantiers, 68 sections, 640 unités de lecture et 8 616 ancres historiques V146**. Ils ne sont pas redistribués. P0, P1 et P2 viennent du guide général ; **P3 est l’ordonnancement local** demandé pour les accès et la découverte.

| Priorité | Sous-lot V236 | Frontière de livraison |
| --- | --- | --- |
| P0 · Reprise | Conserver puis reconstituer une horde coopérative libre à deux depuis sa transcription native | Stockage par propriétaire, aucun ticket ou gain de campagne ; coût synchrone encore non mesuré |
| P0 · Laboratoire | Vitesses 0,25×, 0,5× et 1× ; avancer exactement un pas natif pendant la pause | Banc libre uniquement, sans validation d’objectif ni ressource accordée |
| P1 · Parcours | Quatre routes et seize chapitres FR/EN supplémentaires ; total 18 routes/72 chapitres | 184 modèles encore sans route dédiée ; récits MIRE originaux, scènes peintes ouvertes |
| P2 · Équipe | Option Assaut coordonné pour les exhibitions locales en relais | Super active et soutien natif de réserve payés par leurs deux membres ; finitions d’équipe distinctes |
| P3 · Enquêtes | Quatre dossiers et huit indices supplémentaires ; total huit dossiers/seize indices | Modèles existants et identités MIRE exactes ; aucun secret global du roster ni service de droits |

Le registre conserve **202 modèles sélectionnables et 131 arènes**. Le corpus de recherche explique séparément les 204 identités et 205 apparences selon la convention V233. Aucun modèle, arène, PNG, dessin de phase ou planche de présentation n’est ajouté dans ce lot. Aucune fidélité canonique 1:1 n’est approuvée. Les refus historiques de génération restent conservés et ne sont pas retentés.

La [reprise coopérative](../../../src/xeno-trials-coop-checkpoint-v236.js) enregistre une transcription partielle issue du véritable enregistreur V232. Les deux flux de commandes logiques sont présents, même lorsque J2 reste neutre. La reprise reconstruit un nouveau match depuis sa configuration initiale, rejoue les opérations natives, vérifie leurs empreintes, puis restitue le match vivant et un enregistreur qui continue le même historique. Elle n’hydrate pas une vue de replay ni un état de combat arbitraire fourni par le stockage.

La pause fait partie de cette transcription. La session restaurée reste en pause avant le réarmement des commandes physiques. Les PV, KO, ressources, états du boss, projectiles, IA, RNG, vagues et instances proviennent de la reconstruction native ; une reprise ne ressuscite pas un allié et ne rétablit pas gratuitement ses ressources. L’interface doit vérifier le propriétaire actif, son droit d’écriture et la possession des deux modèles avant de lancer la session.

La clé `atf:xeno-trials:coop-checkpoints:v236` contient au maximum **quatre propriétaires**, chacun avec **une reprise**. Chaque transcription conserve les limites du replay : **768 Kio, vingt minutes et 160 000 opérations**. Une réserve pleine n’évince pas un autre propriétaire. Une écriture refusée conserve le dernier état valide. Le panneau de préparation admet les métadonnées bornées ; la sauvegarde et la reprise effectuent leur vérification native complète. Cette reconstitution est synchrone et aucun budget de durée sur les matériels cibles n’est encore mesuré.

L’identité des sources du moteur doit correspondre exactement. Une ancienne transcription de replay ou de reprise portant une autre identité devient incompatible avec le moteur courant. Elle reste stockée et ne subit pas de migration implicite ; la suppression relève d’une action explicite du propriétaire. Une archive en lecture seule ne devient pas automatiquement une reprise vivante. Cette mémoire libre reste distincte du profil de campagne, des tickets/checkpoints payants, du banc libre et de la liste des replays ; elle ne verse ni CR ni XP.

Les **80 protocoles coopératifs V235** restent les quarante hordes de base et leurs quarante finales V186. Les escortes conservent **15–35 PV**, les contacts majeurs **140–310 PV**, et les durées natives vont jusqu’à 600 secondes. V236 n’ajoute ni phase de boss, ni coopération de campagne, ni mini-jeu coopératif, ni réseau.

Le [runtime](../../../src/xeno-trials-runtime-v96.js) limite les nouveaux contrôles de temps au **banc libre**. Le banc configurable V208 et l’enregistrement/lecture en boucle du partenaire V209 existaient déjà ; ils ne sont plus décrits comme des fonctions absentes. Les ateliers à objectifs, exhibitions, hordes, coopérations, activités payantes et replays ne deviennent pas admissibles à ces réglages.

`getLabSpeedV236`, `setLabSpeedV236` et `stepLabFrameV236` exposent les vitesses 0,25×/0,5×/1× et un pas natif de **1/120 seconde**. Leur modification exige un banc chargé, actif et en pause, dans un runtime utilisable. L’avance d’image déroule les véritables événements physiques et commandes du partenaire, puis conserve la pause. Elle ne répète pas le cycle de pause natif à chaque pas, ce qui effacerait les actions en cours. Les contrôles se trouvent sous Échap dans le laboratoire ; aucun raccourci technique permanent n’est ajouté au terrain de combat. La reprise vivante d’un replay général et le diagnostic exhaustif de toutes les hit/hurtboxes restent ouverts.

L’[assaut coordonné](../../../src/xeno-trials-duo-v236.js) est une comparaison originale MIRE. L’option `exhibitionV232.duoV236` exige une exhibition **locale en relais avec soutiens activés**. Sans cette option, les commandes historiques conservent leur comportement. L’[éditeur d’exhibition](../../../src/xeno-trials-exhibition-ui-v236.js) ne doit pas fabriquer une configuration incompatible.

Une pression conjointe sur **Super + Soutien** demande l’action. Le membre actif doit pouvoir utiliser sa véritable super et payer **100 unités** ; la réserve vivante et disponible paie sa propre jauge et son endurance selon son profil natif de soutien lourd ou projectile. Les deux ressources doivent avoir été gagnées normalement. Le coordinateur aligne le début des fenêtres natives ; portée, dégâts, garde, projectile, récupération et vulnérabilité restent ceux des deux actions. Une interruption, parade, absence de contact ou KO n’est pas transformé en dégâts garantis. Le délai propre est de **960 ticks, soit huit secondes simulées**. Les événements et statistiques distinguent les contributions et instances.

Ce sous-lot ne réalise pas une nouvelle attaque canonique de tous les duos, une chorégraphie peinte unique ou une finition d’équipe. Il ne s’étend pas implicitement à la horde, à la campagne ou au réseau. L’admission du replay doit conserver explicitement l’option, tandis que les configurations historiques sans option restent historiques.

Le [catalogue des parcours](../../../src/xeno-trials-character-routes-v236.js) conserve les quatorze anciens objets et ajoute quatre identités déjà présentes :

| Route | Identité du registre | Lieux et continuité |
| --- | --- | --- |
| `spitter-acm` | `spitter` · Colonial Marines | Salles originales MIRE et ARBITER ; prolongement du Spectre acide, sans localisation canonique inventée |
| `xenoborg-avp1999` | `xenoborg` · AvP 1999 | Salles originales MIRE et ARBITER ; comparaison de signaux, sans nouvelle usine ou origine biologique |
| `synth-sniper-afe` | `synth-sniper` · Fireteam Elite | Plateaux de Katanga déjà disponibles ; ligne de tir et réserve native conservées |
| `panther-kenner` | `panther` · Kenner | Salles originales MIRE et ARBITER ; trajectoire basse, sans lui attribuer une autre édition |

Les chapitres `xt236-{routeId}-1` à `-4` apportent amorçage, rivalité, revers et finale, avec textes FR/EN et règles natives. Le champ `modesV119.characterRoutesClearedV236` garde le préfixe contigu propre aux nouvelles routes ; les espaces V231–V235 restent distincts. Le prêt temporaire exige le chapitre ouvert et l’identité imposée. Une finale, un achat ou une enquête antérieure n’accorde pas un second modèle ou une seconde prime de route. Les références identifient les œuvres ; ces comparaisons restent des fictions Tantalus et ne certifient pas une scène canonique.

Les [quatre nouveaux dossiers](../../../src/xeno-trials-investigations-v236.js) conservent les quatre enquêtes V235 et leur namespace. Ils visent précisément les modèles déjà indexés ci-dessous :

| Dossier et modèle existant | Premier indice | Second indice |
| --- | --- | --- |
| Cadence rompue → `mire-v209-deacon` | Atelier Parade/punition | Trois validations initiales de campagne **OU** quarantaine `xth180-quarantine-1` |
| Trace mobile → `mire-v209-neomorph` | Atelier Interception anti-air | Poursuite `xth180-pursuit-1` **OU** route Runner complète |
| Index de la crête → `mire-v210-praetorian-afe` | Atelier Dégagement de prise | Finale `xth186-quarantine-1` **OU** route Synth Trooper AFE complète |
| Écho du relais → `mire-v210-siren` | Parade/punition **OU** Dégagement | Opération `xto188-relay-1` **OU** six validations initiales de campagne |

Le Praetorian et Siren conservent leur interprétation originale MIRE et leur édition de registre ; un nom voisin ne les fusionne pas avec une autre identité. Les deux indices ordonnés sont requis ensemble, avec les alternatives OU indiquées à l’intérieur des preuves. Le stockage optionnel `investigationsV236` ne remplace pas `investigationsV235`. La normalisation revalide IDs, ordre, preuves actuelles et possession ; un simple drapeau ne crée pas un droit. L’attribution permanente de ces modèles existants reste idempotente et n’ajoute ni CR, XP, ticket, ledger ou numéro de série. Les droits locaux ne constituent pas une autorité serveur.

Les preuves V235 restent historiques, sans transfert à V236. Les sept nouvelles suites passent **102 cas uniques** après le dernier épinglage du moteur : routes 16, enquêtes 18, runtime 15, checkpoints 12, replay 6, duo 24 et interface 11. Les sous-comptes ne s’ajoutent pas à ce total. Les seize chapitres sont gagnés contre les CPU avec seize checkpoints, et les acquisitions restent idempotentes. Deux parcours de duo gagnent les jauges par huit frappes lourdes et des relais natifs, puis reproduisent leurs états par relecture ; l’un est interrompu par pause. Le calcul d’ouverture suit les additions réelles du moteur à 120 Hz, y compris le décalage flottant du Runner. Quatre traces historiques demeurent identiques.

Les checkpoints couvrent les 80 configurations, une finale réellement terminée après reprise, un partenaire naturellement KO et la continuité de l’archive. La pause coopérative efface déjà les attaques/projectiles/résidus dans le moteur ; la reprise reproduit cet état de pause et ne promet pas de conserver un projectile actif à travers cette pause. Le retour vivant d’un préfixe non pausé avec projectile est vérifié séparément au niveau replay. Les refus de propriétaire, possession, source, données altérées et quota sont éprouvés. Une fin de partie ne retire que l’ID exact du checkpoint enregistré par cette session, préservant une ancienne source ou le remplacement d’une autre session.

Les hôtes DOM/RAF/Canvas/images et stockages sont doublés. La possession Queen/Queen et les sauvegardes historiques pour certaines branches de preuves sont des fixtures déclarées. Les victoires, contacts défensifs et jauges acquises décrits ne sont pas des résultats injectés. L’identité native est **0bea0f41…77a427, 130 modules**. Ces preuves ne clôturent pas le matériel physique, les performances cibles, la matrice complète ni la recette finale des artefacts.

Les résultats de la régression générale, des builds et du navigateur final seront conservés dans leurs reçus distincts après exécution. Les commandes de reproduction déclarées sont les suivantes ; leur présence ne signifie pas qu’elles ont déjà toutes réussi :

```sh
npm run test:trials:v236
npm run check
npm run build:trials
npm run check:built
npm run check:trials:built
```

Le gel des sources et de l’identité du moteur, la régression complète, les distributions intégrée et autonome, les parcours navigateur sur leur commit nommé, les vrais redémarrages hors connexion et la publication restent des étapes distinctes. Les documents et outils restent exclus des deux distributions.

La Bible demeure partielle : **184 modèles sans route dédiée**, nombreuses phases et réactions sans dessin, matrice anatomique des prises/finitions, scènes narratives, relations, transitions physiques entre arènes, chorégraphies et finitions d’équipe, autres groupes de Clash, exploration marchable, réseau/rollback/classement et services de droits. Le [catalogue V236](backlog-v236.json) conserve ces critères sans clôture collective.
