# V200 — Lumière, atmosphère et particules

| Technique | État avant V200 | V200 |
| --- | --- | --- |
| Albédo | Cartes de couleur calculées | Réflectance bornée entre 1 % et 85 % après usure et salissures (`surface-maps.mjs`) |
| GPU instancing | Végétation, équipements répétés | Étendu à toutes les particules : un seul appel de dessin (`spray.mjs`) |
| Shadow mapping | Soleil et torche, pénombre variable | Ciel, ombres et rayons partagent la même direction du soleil |
| Atmospheric scattering | Dégradé peint | Diffusion simple, Rayleigh et Mie, dans le ciel et sur les lointains (`atmosphere.mjs`) |
| Subsurface scattering | Peau, chair, résine | Inchangé |
| Particle spray | Quatorze points agrandis | Braises, étincelles, poussière, gravats, gouttes, éclaboussures de pluie, projections des roues |
| God rays | Brume volumétrique proche | Rayons du soleil masqués par nuages, relief et silhouettes (`post.mjs`) |
| Filmic tone mapping | Courbe ACES | Inchangé |

## Limites

- Qualité basse : ciel et particules seulement. Rayons et brume des lointains demandent la qualité moyenne ou haute.
- Les rayons n'existent que si le soleil est dans l'image ou juste à côté.
- Images vérifiées avec un rendu logiciel. Fluidité non mesurée sur une vraie carte graphique ni sur téléphone.
- Gerbes vérifiées dans une page isolée ; explosion et pluie éclaboussante non vues dans une mission complète.
