# V113 — Campagne et prologue — USCM : THE PERPETUAL CONQUEST
V101/V14/V04 relues. Titre utilisateur définitif; scénario ORIGINAL proposé, époque et classe de vaisseau à valider après audit Alien_Base. Préserver Aliens Tantalus Frontier 2D et DLC. Aucun nouveau dépouillement primaire.
## Entrée
Lanceur commun deux jeux à égalité -> intro dédiée rejouable/skip -> main menu indépendant (Nouvelle partie, Continuer, Charger, Carrière libre, Archives historiques, Options, Crédits, Retour lanceur). Intro originale: transmission Frontier, transit du vaisseau, réveil cryostase, titre. Sous-titres, remappage, réduction flash, audio réglable, reprise erreur GPU; sauvegardes séparées. Pas de vidéo/voix officielle copiée sans droits.
## Prologue et campagne proposée
| Chapitre | Titre | Gameplay |
|---|---|---|
| 01 | Réveil | Création Marine, cryostase, dossier et visite du hub |
| 02 | Première affectation | Formation, qualification, escouade et briefing |
| 03 | Silent Colony | Première opération, reconnaissance, secours, extraction |
| 04 | Les routes du vide | Navigation, cargo disparu, retour au hub |
| 05 | Frontière contestée | Conflit humain fictif, médiation et protection |
| 06 | Machines silencieuses | Incident synthétique, enquête et assistance |
| 07 | Monde vivant | Faune locale, observation et secours |
| 08 | Vestiges | Ruines des Ingénieurs si continuité autorise, exploration |
| 09 | Le premier avant-poste | Mandat, construction et support vital |
| 10 | Une colonie prend vie | Habitants, industrie et console RTS |
| 11 | Réseau fragile | Commerce, pénurie et réparation |
| 12 | La longue frontière | Coordination multicolonies, flotte et carrière ouverte |
Chapitres 01–03 prologue; Silent Colony réutilise scénario V55/V56 après audit, ne pas recréer. Déblocages par qualification et mandat, pas uniquement XP. Chapitres 04–12 jalons narratifs dans galaxie persistante, missions secondaires et voyages libres; ordre partiellement flexible selon préconditions. Pas de téléportation obligatoire; briefing, préparation, trajet, opération, extraction, bilan et conséquences. Après campagne, carrière ouverte et événements persistants. 
## Personnages
Marine personnalisable, chef d'escouade, officier opérations, pilote, technicien, médecin, administrateur colonial et synthétique de soutien: rôles originaux à nommer, casting et époque à valider. Personnages officiels uniquement selon continuité et droits; costumes/équipements attestés prioritaires. Relations, blessures, disponibilité et remplacement persistants; aucun décès obligatoire d'un PNJ nommé canon hors scénario autorisé.
## Contrats
CampaignState {id,profileId,chapterId,completedObjectives,unlocks,revision}; NarrativeBeat {id,chapterId,conditions,participants,choices,effects}; QualificationGate {id,requirements,grants}; IntroState {profileId,seen,checkpoint}; ChapterCheckpoint {id,missionId,worldRevision,saveRef}. Événements idempotents, reprise, récompenses uniques, échec/abandon/alternatives, aucune mutation 2D. Archives historiques isolées, pas de mélange chronologique. 
## Prompts
CAM113-01 identité/lanceur; 02 intro; 03 main menu; 04 création Marine; 05 hub; 06 formation; 07 Silent Colony; 08 chapitres 04–08; 09 chapitres 09–12; 10 personnages/dialogues; 11 carrière post-campagne; 12 QA. Addenda A02/M01/F01/J02/GP84/V101, pas nouveaux tickets V99. Tests parcours complet, skip/rejouer, sauvegarde/reprise, échec, accès refusé, retour lanceur, 2D intact. Aucun asset/runtime/test/merge/déploiement.
