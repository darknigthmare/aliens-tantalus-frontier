# Pack 06 — Atmosphères, météo et dangers
A01 requis. Réutiliser atmosphere.mjs, vitals.mjs, world-clock.mjs; distinguer gaz des compartiments et climat planétaire.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| ATM-01 | Profil pression, composition, température et gravité | PLN-01 | Unités, valeurs documentées/estimées séparées |
| ATM-02 | Diffusion Rayleigh/Mie et ciel orbital/sol | ATM-01,GPU-05 | Transitions, comparaison visuelle, fallback |
| ATM-03 | Nuages volumétriques, brouillard et cycle jour/nuit | ATM-02 | Ombres, continuité, coût GPU mesuré |
| ATM-04 | Météo régionale déterministe, saisons, vent | ATM-01,G01 | Reprise, cohérence régionale et hors écran |
| ATM-05 | Pluie, neige, poussière, wetness et accumulation | ATM-03,ATM-04 | Transitions, matériaux, accessibilité |
| ATM-06 | Dangers environnementaux et protection Marine | ATM-04,H02 | Exposition, oxygène, équipement, refus et tests |
| ATM-07 | Dépressurisation, sas, ventilation et support vital | ATM-01,ARC-04 | Conservation gaz, portes, reprise, limites du modèle |
| ATM-08 | Terraformage progressif | ATM-04,G02 | Ressources, durée, effets bornés et persistants |
## Prompt d'exécution
Implémenter par couches atmosphériques et profils d'astre. Ne pas confondre rendu et simulation. Relier climat, vol, IA, santé et économie via contrats explicites; ne pas supprimer la simulation hors champ. Les phénomènes doivent respecter l'époque et les sources; les paramètres non attestés sont originaux. Prévoir options flash, secousses, densité et fallback mobile. Mesurer coût CPU/GPU, vérifier transition orbite-sol, conservation des gaz et reprise des événements. Tous critères ouverts.