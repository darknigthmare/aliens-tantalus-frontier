# Sources et limites — V126

Les trois sources locales ont été inspectées visuellement avant sélection ou édition. Leurs octets restent inchangés.

| Source | SHA-256 | Usage |
| --- | --- | --- |
| `assets/dlc/aliens-1986/v115/variants/newt-drain.png` | `cbdd1959c2d6aac596414ede64e6779be061173a9e3382167406a009db641c85` | Pose humide existante, utilisée directement |
| `assets/dlc/aliens-1986/v115/variants/ripley-hive-rescue.png` | `b4b479eb950692cd6845d1b32cdbf8652d8be46eaba756edb7f35e811466791d` | Référence d’identité, tenue et proportions pour édition par image_gen |
| `assets/openai/equipment/v117-weapons/m41a-pulse-rifle-native-v117.png` | `8ec28caf174cd92c2d9b26d5cb6e249a8370591fc3d294575626702f903f2cc2` | Référence locale de silhouette et finition du M41A |

Résultat natif `image_gen` copié sans redimensionnement, recadrage ni réencodage : `assets/dlc/aliens-1986/v126/characters/ripley-hive-pulse-idle-right.png`, SHA-256 `bac074ea5462d5068104f6fa92206d64b9edb777e3407d191964c075af48080c`, 1024×1536, RGBA, alpha [0,254]. Le prompt exact figure dans `prompts.json`. Les références sont des productions locales antérieures : elles ne constituent pas à elles seules une attestation indépendante d’identité ou de conformité film.

Mesure en lecture seule de l’alpha >=128 : boîte [165,15,904,1526], chaussures sur les 136 lignes inférieures : x[271,639]. Pivot du jeu [455,1526]. Le fusil étend la boîte vers la droite ; son centre global ne sert pas de pied. Newt conserve sa boîte [274,25,688,1529] et son pivot [481,1529]. Le miroir gauche reprend la convention du renderer, sans prétendre résoudre les asymétries des accessoires.

Contexte documentaire hérité : [20th Century Studios — Aliens](https://www.20thcenturystudios.com/movies/aliens), [Propstore — M41A](https://propstore.com/product/aliens-1986/m41a-pulse-rifle/). Ces liens existaient dans la bible ; aucune nouvelle consultation documentaire ni validation 1:1 n’est revendiquée par ce lot.
