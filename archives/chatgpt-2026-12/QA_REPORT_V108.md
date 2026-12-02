# QA REPORT - Alien Resurrection V108

## Resultat V108

- Suite V108 : **59/59 PASS**.
- Regression cumulative V92-V108 : **719/719 PASS**.
- Verification syntaxique JS/MJS du pack : **126/126 PASS**.
- Installateur : clean x2 + V92...V107 -> V108 -> rollback exact : **PASS**.

## Cas sensibles verifies

- acide sur la bonne ligne degrade l'obstacle ;
- acide sur une autre ligne n'endommage pas l'obstacle ;
- acide trop eloigne n'endommage pas l'obstacle ;
- urgence critique peut eroder lentement l'integrite ;
- transitions intact -> damaged -> collapsed ;
- effondrement ouvre un raccourci persistant ;
- aucun raccourci sur obstacle intact ;
- calme = aucun volet actif ;
- maximum deux volets actifs ;
- ligne d'objectif non condamnee ;
- fallback si toutes les routes sont penalisees ;
- score de danger par ligne (acide/alerte/corps) ;
- compagnon capable de changer de ligne ;
- Ripley jamais auto-deplacee ;
- capture/resume V108 ;
- rejet d'un schema V108 incompatible ;
- final 2D sans layout V108.

## Rapport visuel

Les captures sont produites avec le renderer QA instrumente alimente par les donnees reelles du build V108. Elles ne sont pas presentees comme un deploiement Vercel public.
