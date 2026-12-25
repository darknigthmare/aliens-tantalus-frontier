# V123 — Interfaces et terminaux — USCM : THE PERPETUAL CONQUEST
V72/V77 relues. Références candidates: MU/TH/UR 6000/9000, APOLLO, FATHER, MOM, M314, PUPS, Security Access Tuner, terminaux Nostromo/Sevastopol/Sulaco, interfaces Fireteam Elite/Dark Descent. Aucun nouveau dépouillement primaire. Vérifier œuvre, scène, version, droits, couleurs, typographie, résolution, animation, audio et interaction. 
## Interfaces physiques
Terminaux de bord, portes, ascenseurs, inventaires, communications, maintenance, médecine fictive, cartographie et administration. Interaction depuis FPS/TPS, distance et visibilité, permissions, refus explicite, retour au personnage. UI rétrofuturiste originale pour fonctions non attestées; pas de copie d'interface universelle.
## HUD et accessibilité
Profils distincts FPS/TPS/RTS/cockpit/EVA, informations contextualisées, sous-titres, contraste, remappage, taille du texte, réduction scintillement et secousses, signaux visuels et sonores. Écrans CRT stylisés optionnels, lisibilité prioritaire. 
## Contrats
InterfaceRef {id,sourceRef,continuity,epoch,evidence}; TerminalInstance {id,profileId,siteId,serviceId,state,revision}; UIAction {id,actorId,terminalId,permissionRef,expectedRevision,result}. Même état simulation et interface; actions idempotentes, aucune duplication de ressources, sauvegarde et reprise. Données distantes datées, permissions V107/V110. 
## Prompts
UI123-01 sources; 02 terminaux films; 03 Isolation; 04 détecteurs; 05 HUD; 06 cockpit; 07 consoles coloniales; 08 RTS/atlas; 09 interactions physiques; 10 audio/accessibilité; 11 optimisation/persistance; 12 QA. Addenda UI/TEC72/AV77/GP84/CERT85, pas nouveaux tickets V99/V115. Tests accès, refus, données périmées, retour FPS, résolution, lisibilité, reprise, non-régression 2D. Aucun asset/runtime/test/merge/déploiement.
