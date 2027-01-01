# V226 · Explorer le sous-sol et ouvrir un chantier

Après le poser sur OR‑17, quitter le siège pilote puis ouvrir **Tab → Pilotage → Géologie**. Choisir **Cible suivante** et **Guider sur le terrain**. La direction, la distance et un marqueur turquoise guident le Marine. **E** réalise l’action indiquée. La manette, la souris et les boutons tactiles donnent accès aux mêmes actions. **Fin du suivi** range le guidage.

| Destination | Marche à suivre |
| --- | --- |
| Galerie minérale | Rejoindre l’entrée au sud, descendre la pente entre les balises jaunes et chercher le filon dans la salle du fond. Rester à moins de 2,46 m pendant le relevé. Suivre la rampe en sens inverse. |
| Station abandonnée | Descendre, actionner le disjoncteur latéral et attendre l’ouverture des deux panneaux. Passer sous la cloison et lire l’enregistreur. Le courant reste établi au retour. |
| Brouteurs cuirassés | Sur OR‑41, s’approcher doucement, lampe éteinte. Attendre à 8–12 m que les animaux se calment. Ils s’écartent à l’approche du M577 ou après un tir. Leur observation conserve la paix du site. |
| Gisement | Prélever une carotte à pied, puis reculer à environ 2 m. Libérer l’emprise des balises, objets et équipiers. Choisir **Excaver**. En cas de doute, consulter la cause de refus dans le panneau. |

Les relevés exigent une ligne de vue. Tirer, sprinter, sauter, recharger, sortir de portée ou annuler interrompt le travail. La sauvegarde en cours de geste en conserve la durée restante.

## Chantier et retour

Une coupe de 2,68 m de côté expose la couche située 61 cm plus bas. Le matériau récupéré fournit un châssis et le remblai sur place. Choisir **Construire la sonde** ou **Remblayer**. Les pieds du Marine, les roues et les tirs utilisent aussitôt la nouvelle surface et ses obstacles.

La sonde P‑06 se déploie sur un socle à 13,5 cm au-dessus du niveau d’origine. **Activer la sonde** effectue une mesure à 34 m avec contrôle de visibilité et restitue jusqu’à 90 s d’air en une seule utilisation. Pour dégager le sol, **Démonter la sonde** puis **Remblayer**. Le retour au relief initial consomme les matériaux réservés. La carotte reste unique, y compris après un aller-retour en orbite.

Déposer les tubes au sas du vaisseau ou du M577 et arrimer le blindé avant de repartir. Dans **Journal**, le lieu observé et la zone de poser sont enregistrés séparément. La reprise sur la même zone retrouve les relevés, les cloisons et les chantiers. Le bilan additionne les relevés, les fouilles et les constructions une seule fois par séjour. Les soldes de campagne et les objectifs de missions restent inchangés.

## Provenance et limites

- Le climat moyen dépend de la latitude, de l’altitude et de la pression. La diversité des roches et la végétation tiennent compte de l’humidité, des cratères et du contexte de chaque monde. Les six familles minérales sont des estimations de jeu. Le sol de référence conserve sa géométrie.
- Les galeries occupent les zones sèches suffisamment régulières des mondes fictifs. Les stations souterraines sont réservées aux mondes habités d’Ophir. Les sites attestés, le relief terrestre, les corps du Système solaire et les exoplanètes référencées restent en étude de surface. Les sauvegardes antérieures conservent leurs objets et leur ancien terrain.
- Le détail local se renouvelle autour du joueur dans 81 cellules de 24 m au maximum. Chaque emplacement peut accueillir jusqu’à deux galeries, trois brouteurs et cinq chantiers actifs. Les modèles et animaux emploient des formes provisoires.
- Les sommets de la surface découpée et les hauteurs de collision utilisent les mêmes triangles. La sauvegarde conserve les identifiants des prélèvements, les étapes et la réserve de chaque sonde. La reconstruction vérifie la provenance et recalcule les ressources. Le journal conserve les 32 derniers sites complets. Un site évincé perd ses modifications locales.

## Contrôles

- `node --test scripts/verify-spee-planet-geology-v226.mjs` couvre les pôles, les graines, le relief, les sites d’Ophir, les descentes, les interruptions, la reprise et la conservation des carottes.
- `tools/spee-preview/verify-planet-geology-browser.mjs` suit les 14 étapes visuelles sur le banc WebGL.
- `tools/spee-preview/verify-planet-geology-ui.mjs` exerce le jeu compilé du départ jusqu’au retour en vol, avec clavier, manette simulée et émulation tactile en 390 × 844.

Références de conception [Pack 05](SPEE_USCM_V59_PACK_05_PLANETES.md), [débarquement](V226_DEBARQUEMENT.md), [sites](V226_SITES.md), [équipe](V226_EQUIPE_PLANETAIRE.md) et [opérations](V226_OPERATIONS_PLANETAIRES.md).
