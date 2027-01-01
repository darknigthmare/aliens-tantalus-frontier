# V226 — Milieux hostiles en incursion

La partie de terrain applique la [Bible](BIBLE_SPEE_USCM.md) et les annexes [V175 §3](SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md), [V165](SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md), [V166](SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md) et [V180](SPEE_USCM_V180_GLB15_CAMPAGNE_OPHIR_HOMMAGES_BIO_PONT.md). Le temps, les portées et les coefficients ci-dessous sont des réglages de jeu SPEE.

## Préparer la sortie

Le briefing de la carte indique les risques. Le vestiaire propose une contre-mesure à la fois. La ligne sous l’objectif indique la situation réelle, y compris les alertes, l’état de la radio et les pièces utiles. À découvert, la flèche indique le cap et la distance jusqu’au périmètre de l’abri le plus proche, sans calcul d’itinéraire.

| Terrain | Ce qui change | Réaction possible |
| --- | --- | --- |
| Pluie acide, E03 et E09 | Brume, impacts et vapeur au sol. La pluie couvre les sons faibles. Le joint, les plaques et la coque exposés s’usent. | Suivre les balises vertes, embarquer dans un M577 ou une cabine fermée. Les volets WY réduisent la corrosion personnelle de 60 %. Les pièces M10, M3 et grèves en résine encore intactes amortissent les projections. |
| Orage EMP, notamment E10 | La décharge brouille radio, vidéo et M314. Elle affecte éclairage, recharge et sentinelles. Les Working Joes se figent et les camouflages décrochent. | Profiter de la fenêtre pour avancer. Le blindage réduit l’interférence personnelle de 70 %. La borne et les liaisons de site restent perturbées. À l’extraction la navette attend une fenêtre radio. |
| LV-223 | La silice coupe la radio et les PUPS dans la zone ouverte. La réserve d’air baisse. La portée tombe près de 4,5 m. | Suivre les deux feux de porte jusqu’aux pièces couvertes. Le signal et l’air reviennent dans la pyramide. |
| Planète 4 | Le joint biologique se verrouille sur un M10 intact. Les spores invisibles se concentrent dans les hautes herbes. Sans étanchéité, la dose augmente et devient dangereuse au-delà de 75 %. | Colmater une déchirure avec les soins. Le filtre atténue de 75 % la dose inhalée. Les balises indiquent où se décontaminer. La réparation du relais rétablit les communications. |
| Blizzard, E16 et entrée d’E19 | Givre périphérique, poudrerie, refroidissement et gestes ralentis. | L’isolant réduit la perte thermique de 65 %. Une fusée active à moins de 3,2 m réchauffe. La réparation d’E16 améliore la tenue au froid. |
| Vide et pression | Les déchirures et le sprint accélèrent la perte d’oxygène. Le rétablissement de la gravité sur une épave ne suffit pas à rétablir l’air. E15 est immergée. E04 reste une mission de surface sous pression. | Refaire le plein aux postes ou au sas et colmater les fuites. Le bus de l’E08 rétablit la pression. Les synthétiques se passent d’air. |
| Renaissance | La coupure de Romulus déclenche une fuite et des cycles de 14 s sans pesanteur puis 8 s avec pesanteur. L’acide déjà répandu se soulève et retombe. | Éviter les gouttes, surveiller le compte à rebours de gravité et rejoindre le quai pour terminer la dépressurisation. |

## Règles d’intégration

- `createFieldWeather` complète les profils existants du noyau `field-gear` et garde la phase de balayage du M314. L’opération expose `op.environment`. La fréquence de rendu ne commande ni l’usure ni le rythme des décharges.
- Les abris de surface reprennent les rayons de 8 m aux postes et 9 m à la zone de départ. Leurs balises signalent une zone de protection conventionnelle. Les bâtiments du jeu utilisent leurs pièces ouvertes et couvertes. Les missions qui restent intégralement à l’intérieur restent protégées des précipitations.
- Le retour à couvert restaure le joint extérieur. L’atelier répare les plaques. Le point de reprise conserve les jauges, les doses, le cycle de gravité et le bilan de mission. Les sauvegardes antérieures restent lisibles. Un point de reprise réinstalle toujours le joueur au poste prévu par la mission. Les nappes et particules temporaires ne sont pas enregistrées.
- Le débrief français ou anglais affiche l’exposition cumulée et, selon le cas, la perte de protection, la dose maximale, le nombre de décharges ou la réserve d’air restante.
- La visière est propre à la vue subjective. Les modes économique et mouvements réduits diminuent la densité des effets. Le rendu réutilise le brouillard, les précipitations, les hautes herbes et le lot d’effets instanciés. Les effets proches sont plafonnés à 132, 232 ou 324 instances selon la qualité.
- L’ambiance est synthétisée en Web Audio à partir du bruit interne du mixeur. Quatre sources continues et douze impulsions au maximum. Dans le vide, le canal extérieur reste muet. Le détendeur, les fuites et les actions au contact de l’équipement passent par le canal d’effets. Les masques de pluie et de vent agissent aussi sur les impacts éloignés.

## Vérification

Depuis la racine du dépôt, ces commandes couvrent les profils du catalogue, les contre-mesures, les transitions réelles, les sauvegardes et douze vues du jeu dans Chromium. Le script navigateur utilise le serveur du jeu indiqué par `BASE_URL`. Ses captures et sa courte piste comparative de bruitages sont des produits locaux de contrôle.

```sh
node --test tools/spee-preview/verify-field-weather.mjs
BASE_URL=http://127.0.0.1:5173/ node tools/spee-preview/verify-field-weather-browser.mjs /tmp/field-weather
```

Le parcours automatique de référence emploie son mode immortel. Les tests de consommation, de corrosion, de contamination et de protection emploient des opérations distinctes avec leurs jauges actives. Les spores, la dépressurisation et les abris sont des abstractions locales. Les archives conservent leurs règles d’isolement.
