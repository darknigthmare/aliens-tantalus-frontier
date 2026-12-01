# AUDIT LEVEL DESIGN V110 - CINQ PASSES

Validation automatique initiale : 20 chapitres / 100 passes / 501 instances de props authorees.

## Audit 1 - Film / references

Objet : verifier que chaque chapitre correspond a une sequence/fonction documentee avant toute adaptation gameplay.
Resultat : 20/20 PASS apres correction des chapitres dont la verticalite n etait pas suffisamment justifiee dans la premiere iteration V110.

## Audit 2 - Architecture / circulation

Objet : verifier les trois fonctions successives, les coutures, les reutilisations de lieux et l absence de teleports spatiaux arbitraires.
Resultat : 20/20 PASS. Dock, Royal Waste Tank et Betty sont reutilises comme memoire spatiale.

## Audit 3 - Gameplay 2D / 2.5D

Objet : verifier que plateformes, ladders, lanes et encounters decoulent de la fonction du set.
Resultat : 20/20 PASS. Les cuisines, le shaft et le final Betty restent profil 2D.

## Audit 4 - Props / dressing / causalite

Objet : verifier chaque cluster, famille interdite, ancrage et utilite.
Resultat : 20/20 PASS. Le placement canonique V110 ne contient aucun tirage random/seeded/hash.

## Audit 5 - QA visuelle

Objet : verifier les 20 planches chapitre apres rendu instrumente, puis refuser toute version dont les props, coutures ou fonctions sortent de leur salle.
Resultat final : **20/20 PASS apres rerendu complet des 60 salles.** La premiere passe V110 a ete explicitement rejetee : l audit visuel a detecte un bug systemique de coordonnees qui reinterpretaient certains X monde comme offsets locaux et decalaient les clusters vers les salles suivantes. Le materialiseur runtime et le renderer QA ont ete corriges, un test automatique `every materialized prop stays inside its authored room bounds` a ete ajoute, puis les 20 chapitres ont ete rerendus et reinspectes.

## Tableau complet

### Clone n°8 (ar01-clone-eight)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Réveil postopératoire -> extraction de la Reine -> tests/observation de Ripley 8
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Le Betty (ar02-betty-docking)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Approche du Betty -> baie d’amarrage Auriga -> contrôle militaire
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Maintenance gantries and dock service ladders are part of the submarine-pen scale; they frame the Betty without becoming mandatory platforming.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Cargaison vivante (ar03-host-cargo)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Couloir restreint -> chambre des cryotubes -> observation et système d’œufs au plafond
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Confinement (ar04-containment)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Galerie cellule -> commande de conditionnement -> observation scientifique
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - A single maintenance catwalk above the repeated containment cells gives technicians access to gas/camera services; the player never needs an arbitrary platform chain.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Sang acide (ar05-acid-breach)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Cellule des adultes -> sacrifice et corrosion du plancher -> sous-plancher de maintenance
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - The only vertical transition is the floor breach created by Xenomorph acid, followed by the lower maintenance space.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Effondrement de la sécurité (ar06-collapse)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Coursives d’évacuation -> poste sécurité -> baie des capsules
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Verticality is confined to the escape-pod bay, where launch arms, cylindrical pod wells and service gantries justify two maintenance ladders.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Alliance forcée (ar07-join-betty)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Grande salle de conférence/basket -> arrestation/fusillade -> sortie service
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Les sept précédentes (ar08-clone-lab)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Archives clonage -> clones ratés numérotés -> Clone 7 et incinération
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Les hôtes (ar09-host-room)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Zone d’incubation -> victimes/cryotubes ouverts -> Purvis vivant rejoint le groupe
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Cuisines inondées (ar10-flooded-kitchen)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Cooling tower approach -> flooded galley ~90 ft -> freight elevator exit
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Vertical movement is the authored water entry/exit between cooling tanks, flooded galley and the freight-elevator well.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Le monte-charge (ar11-shaft)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Freight elevator base -> egg/facehugger trap -> vertical escape to upper landing
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - The chapter is explicitly the freight-elevator shaft; ladders and lift travel are the spatial premise rather than optional decoration.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Trahison (ar12-betrayal)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Coursive service -> Wren récupère arme/contrôle -> fusillade et regroupement
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Call (ar13-call)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Accès chapelle -> connexion manuelle de Call à FATHER -> redirection/navigation
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Compte à rebours biologique (ar14-purvis)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Level 1 vers Betty -> emergency override 45V -> confrontation Wren/Purvis
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### La ruche de l’Auriga (ar15-hive)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Coursive contaminée -> capture de Ripley -> descente vers hive/waste tank
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - A single damaged Auriga service descent is retained under resin to connect the contamination threshold to the lower waste-tank hive.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Mutation de la Reine (ar16-queen-birth)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Hive bas -> Reine avec nouvel utérus -> Gediman cocooné
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Le Newborn (ar17-newborn)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Naissance dans la même chambre royale -> meurtre de la Reine/Gediman -> fuite de Ripley
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Course vers le Betty (ar18-run-to-betty)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Level 1 endommagé -> baie d’amarrage -> rampe du Betty avant impact
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - The player reuses damaged dock gantries already learned in chapter 2 during the escape; no new arbitrary vertical route is introduced.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Passager clandestin (ar19-newborn-aboard)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Betty cargo hold -> auxiliary/service route -> Newborn corners Call and kills Distephano
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.

### Décompression (ar20-airlock)
- A1 FILM_REFERENCE : 100/100 - PASS - Séquence: Cargo/airlock du Betty -> hublot -> sang acide et décompression
- A2 SPATIAL_FUNCTION : 100/100 - PASS - Trois fonctions successives, transitions architecturales et circulation justifiée.
- A3 GAMEPLAY_GENRE : 100/100 - PASS - Aucune verticalité ajoutée : circulation au sol conforme à la fonction du set.
- A4 DRESSING_CAUSALITY : 100/100 - PASS - Chaque cluster est rattaché à la fonction de la pièce.
- A5 VISUAL_QA : 100/100 - PASS - Plan authoré sans placement aléatoire ; entrée, objectif et sortie réservés.
