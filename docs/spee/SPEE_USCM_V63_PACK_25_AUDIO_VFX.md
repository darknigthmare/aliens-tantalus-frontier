# Pack 25 — Audio, VFX et SFX AAA
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| AVX-01 | Inventaire audiovisuel par variante | REF-05 | Provenance et droits |
| AVX-02 | Audio spatial, occlusion et réverbération | GPU-09 | Tests par compartiment |
| AVX-03 | Ambiances, musique et tension adaptative | AI-05 | Transitions et mixage |
| AVX-04 | Sons armes, outils et véhicules | EQP-08 | Synchronisation et variantes |
| AVX-05 | VFX atmosphère, fluides et particules | ATM-05,OCN-03 | Budgets et fallback |
| AVX-06 | VFX biologiques et dégâts fictifs | BIO-08 | Références et options gore |
| AVX-07 | Éclairage d'urgence et effets de panne | COL-06 | État réel et accessibilité |
| AVX-08 | Pooling, LOD et mixage adaptatif | GPU-09 | Mesures CPU/GPU/audio |
| AVX-09 | Sous-titres, volumes et réduction flash | UI-08 | Contrôles indépendants |
## Prompt d'exécution
Auditer les sources audio/visuelles, droits et capacités du moteur. Développer spatialisation, occlusion, réverbération, ambiances, mixage dynamique et événements synchronisés. Ne pas copier musique ou sons sans droits. Prévoir silence du vide selon contexte, particules bornées, pooling, decals, LOD, options gore/flash/secousses et sous-titres. Mesurer coût et fournir captures/vidéos réelles.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback. Aucun merge ni déploiement sans autorisation.