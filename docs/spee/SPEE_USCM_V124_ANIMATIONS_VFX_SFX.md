# V124 — Animations, VFX et SFX — USCM : THE PERPETUAL CONQUEST
V77 relue; appliquer V06/V82–85/V94–97/V116–123. V122 enregistrement non confirmé, dépendance non présumée. Aucun nouveau dépouillement primaire. Familles documentaires:
## AV77-01 — Locomotion xénomorphe
Cibles : Big Chap, Warrior, Runner, Queen, castes spécialisées.
## AV77-02 — Cycles biologiques
Cibles : Œuf, facehugger, chestburster, cocon, mue, reine.
## AV77-03 — Marines et civils
Cibles : Marche, course, posture, interactions, portage, EVA.
## AV77-04 — Synthétiques et robots
Cibles : Working Joe, Bishop, David, Warden, Power Loader.
## AV77-05 — Véhicules et vaisseaux
Cibles : APC, Cheyenne, Sulaco, Nostromo, Juggernaut.
## AV77-06 — Interactions environnementales
Cibles : Sas, terminaux, échelles, cryostase, caisses.
## AV77-07 — VFX biologiques et dégâts fictifs
Cibles : Résine, acide fictif, fluides, impacts, dégâts.
## AV77-08 — VFX industriels et spatiaux
Cibles : Vapeur, étincelles, alarmes, propulsion, atmosphère.
## AV77-09 — SFX organismes et personnages
Cibles : Vocalisations, pas, mouvements, communications.
## AV77-10 — SFX équipements et environnements
Cibles : Motion Tracker, portes, moteurs, ventilation, ambiances.
## AV77-11 — HUD et interfaces
Cibles : CRT Nostromo, APOLLO, tracker Isolation, HUD Fireteam, tactique Dark Descent.
## AV77-12 — Intégration et certification
Cibles : Tous assets audiovisuels admis.
## Contrats proposés
## Consolidation suivante
## Pipeline animation
AnimationRef {id,entityRef,sourceRef,continuity,clipRef,evidence,rights}; AnimationEvent {id,clipId,normalizedTime,eventType}; PresentationProfile {id,rigRef,clips,audioRefs,vfxRefs,lodPolicy}. Locomotion, transitions, interactions, expressions, véhicules et créatures selon identité. Sprites 2D: pivots, frames, durée, silhouettes. 3D: rig, retarget uniquement compatible, IK, sockets, collision, blend, root motion selon profil. Événement logique autoritaire, animation ne crée pas de ressources. Annulation/reprise et transitions sans duplication.
## VFX
Atmosphère, poussière, pluie, neige, brouillard, éclairage, propulsion fictive, interfaces, dommages fictifs, fluides et effets biologiques stylisés. Profils par matériau, biome et source; variantes originales étiquetées. Pooling, budgets particules, LOD, culling, réduction flash et gore configurable.
## SFX
Ambiances vaisseau/colonie/ruche, locomotion, voix autorisées, interfaces, détecteurs, véhicules, équipements fictifs, musique originale ou licenciée. Audio spatial, occlusion, mixage par zone, transitions, priorité, sous-titres et alternatives visuelles. Aucun audio extrait sans droits, aucune imitation vocale non autorisée. 
## Validation
Comparaison référence par scène/version, preuve multi-vues, capture réelle, mesures frame time/mémoire/audio, tests FPS/TPS/RTS, sauvegarde/reprise, perte GPU, non-régression 2D. Budgets V06 à mesurer, pas de performance garantie.
## Prompts
AV124-01 sources; 02 locomotion humaine; 03 créatures; 04 synthétiques; 05 interactions; 06 véhicules; 07 animation 2D; 08 rig 3D; 09 VFX; 10 SFX/mixage; 11 optimisation/accessibilité; 12 QA. Addenda AV77/ANI/AVX/2D82/3D83/CERT85; pas nouveaux tickets V99/V115. Aucun asset/runtime/test/merge/déploiement.
