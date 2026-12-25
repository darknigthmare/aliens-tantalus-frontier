# V98 — Graphe étendu proposé
461 entrées, dont 11 parents de coordination non tâches indépendantes. Arêtes V66 explicites, V79 proposées par famille, extensions V80–85 proposées selon ordre local. Les liens parent ne sont pas des prérequis de clôture. Ce graphe structurel n'autorise pas la production: admission par identité, contrats et conflits à vérifier A01. Les portes inter-domaines restent conditionnelles au périmètre, non arêtes exhaustives.

| ID | Type | Parent documentaire | Prérequis |
|---|---|---|---|
| A01 | technical | — | — |
| A02 | technical | — | A01 |
| H01 | technical | — | A01 |
| H02 | technical | — | A01 |
| F01 | technical | — | A01 |
| F02 | technical | — | F01 |
| F03 | technical | — | F02, H01 |
| D01 | technical | — | A02, H01, H02 |
| D02 | technical | — | D01, H02 |
| B01 | technical | — | A01 |
| C01 | technical | — | B01 |
| D03 | technical | — | C01, D02 |
| E01 | technical | — | H01 |
| G01 | technical | — | H02 |
| G02 | technical | — | G01, C01 |
| M01 | technical | — | F03, G01 |
| J01 | technical | — | A01 |
| J02 | technical | — | A02, H02, D03, M01, J01 |
| X01 | technical | — | J02, H01 |
| ARC-01 | technical | — | A01 |
| ARC-02 | technical | — | ARC-01 |
| ARC-03 | technical | — | ARC-02 |
| ARC-04 | technical | — | ARC-01 |
| ARC-05 | technical | — | ARC-04 |
| ARC-06 | technical | — | ARC-03 |
| REF-01 | technical | — | A01 |
| REF-02 | technical | — | REF-01 |
| REF-03 | technical | — | REF-02 |
| REF-04 | technical | — | REF-03 |
| REF-05 | technical | — | REF-01 |
| REF-06 | technical | — | REF-05 |
| REF-07 | technical | — | REF-03, REF-05 |
| GPU-01 | technical | — | A01 |
| GPU-02 | technical | — | GPU-01 |
| GPU-03 | technical | — | GPU-02 |
| GPU-04 | technical | — | GPU-01 |
| GPU-05 | technical | — | GPU-01 |
| GPU-06 | technical | — | GPU-05 |
| GPU-07 | technical | — | GPU-04, GPU-05 |
| GPU-08 | technical | — | GPU-03, GPU-04 |
| GPU-09 | technical | — | GPU-03 |
| GPU-10 | technical | — | GPU-02, GPU-04 |
| GAL-01 | technical | — | H01 |
| GAL-02 | technical | — | GAL-01 |
| GAL-03 | technical | — | GAL-02, A02 |
| GAL-04 | technical | — | GAL-03, H02 |
| GAL-05 | technical | — | GAL-02, D01 |
| GAL-06 | technical | — | GAL-04, G01 |
| GAL-07 | technical | — | GAL-03, B01 |
| PLN-01 | technical | — | GAL-01 |
| PLN-02 | technical | — | PLN-01, B01 |
| PLN-03 | technical | — | PLN-02 |
| PLN-04 | technical | — | PLN-03 |
| PLN-05 | technical | — | PLN-03, H01 |
| PLN-06 | technical | — | PLN-02, H02 |
| PLN-07 | technical | — | PLN-02, C01 |
| PLN-08 | technical | — | PLN-05, GAL-07 |
| ATM-01 | technical | — | PLN-01 |
| ATM-02 | technical | — | ATM-01, GPU-05 |
| ATM-03 | technical | — | ATM-02 |
| ATM-04 | technical | — | ATM-01, G01 |
| ATM-05 | technical | — | ATM-03, ATM-04 |
| ATM-06 | technical | — | ATM-04, H02 |
| ATM-07 | technical | — | ATM-01, ARC-04 |
| ATM-08 | technical | — | ATM-04, G02 |
| OCN-01 | technical | — | PLN-01 |
| OCN-02 | technical | — | OCN-01, GPU-04 |
| OCN-03 | technical | — | OCN-02, GPU-05 |
| OCN-04 | technical | — | OCN-02, ATM-04 |
| OCN-05 | technical | — | OCN-01, ATM-06 |
| OCN-06 | technical | — | OCN-04, D02 |
| OCN-07 | technical | — | OCN-05, PLN-04, H01 |
| OCN-08 | technical | — | OCN-01, PLN-03 |
| SHP-01 | technical | — | H01 |
| SHP-02 | technical | — | D01 |
| SHP-03 | technical | — | D01 |
| SHP-04 | technical | — | ATM-07 |
| SHP-05 | technical | — | GAL-04 |
| SHP-06 | technical | — | D03 |
| SHP-07 | technical | — | G01 |
| SHP-08 | technical | — | GAL-06 |
| VEH-01 | technical | — | H01 |
| VEH-02 | technical | — | C01 |
| VEH-03 | technical | — | D03 |
| VEH-04 | technical | — | D02, H02 |
| VEH-05 | technical | — | D02 |
| VEH-06 | technical | — | D02 |
| VEH-07 | technical | — | H01 |
| VEH-08 | technical | — | G01 |
| CHR-01 | technical | — | REF-07 |
| CHR-02 | technical | — | REF-06 |
| CHR-03 | technical | — | REF-06 |
| CHR-04 | technical | — | E01 |
| CHR-05 | technical | — | M01 |
| CHR-06 | technical | — | H02 |
| CHR-07 | technical | — | REF-06 |
| CHR-08 | technical | — | G01 |
| EQP-01 | technical | — | REF-07 |
| EQP-02 | technical | — | REF-06 |
| EQP-03 | technical | — | F02 |
| EQP-04 | technical | — | H02 |
| EQP-05 | technical | — | F01 |
| EQP-06 | technical | — | ATM-06 |
| EQP-07 | technical | — | G01 |
| EQP-08 | technical | — | REF-06 |
| ANI-01 | technical | — | REF-06 |
| ANI-02 | technical | — | F01 |
| ANI-03 | technical | — | E01 |
| ANI-04 | technical | — | D02 |
| ANI-05 | technical | — | F02 |
| ANI-06 | technical | — | F02 |
| ANI-07 | technical | — | H02 |
| ANI-08 | technical | — | GPU-09 |
| BIO-01 | technical | — | REF-07 |
| BIO-02 | technical | — | REF-06 |
| BIO-03 | technical | — | REF-06 |
| BIO-04 | technical | — | REF-07 |
| BIO-05 | technical | — | REF-07 |
| BIO-06 | technical | — | H01 |
| BIO-07 | technical | — | PLN-05 |
| BIO-08 | technical | — | ANI-06 |
| AI-01 | technical | — | F02 |
| AI-02 | technical | — | F01 |
| AI-03 | technical | — | ANI-06 |
| AI-04 | technical | — | BIO-04 |
| AI-05 | technical | — | F02 |
| AI-06 | technical | — | AI-02 |
| AI-07 | technical | — | G01 |
| AI-08 | technical | — | J01 |
| HIV-01 | technical | — | BIO-01 |
| HIV-02 | technical | — | HIV-01 |
| HIV-03 | technical | — | PLN-04 |
| HIV-04 | technical | — | BIO-03 |
| HIV-05 | technical | — | G01 |
| HIV-06 | technical | — | ATM-07 |
| HIV-07 | technical | — | H02 |
| HIV-08 | technical | — | F03 |
| COL-01 | technical | — | H01 |
| COL-02 | technical | — | REF-06 |
| COL-03 | technical | — | F03 |
| COL-04 | technical | — | D01 |
| COL-05 | technical | — | AI-06 |
| COL-06 | technical | — | ATM-07 |
| COL-07 | technical | — | HIV-06, G01 |
| COL-08 | technical | — | GPU-04, J01 |
| BLD-01 | technical | — | H01 |
| BLD-02 | technical | — | PLN-06 |
| BLD-03 | technical | — | BLD-02 |
| BLD-04 | technical | — | COL-06 |
| BLD-05 | technical | — | BLD-03 |
| BLD-06 | technical | — | OCN-07, D01 |
| BLD-07 | technical | — | ATM-08 |
| BLD-08 | technical | — | H02, BLD-04 |
| BLD-09 | technical | — | GPU-04 |
| ECO-01 | technical | — | H01 |
| ECO-02 | technical | — | ECO-01 |
| ECO-03 | technical | — | G01 |
| ECO-04 | technical | — | GAL-06 |
| ECO-05 | technical | — | M01 |
| ECO-06 | technical | — | BLD-07 |
| ECO-07 | technical | — | VEH-07 |
| ECO-08 | technical | — | FAC-03 |
| ECO-09 | technical | — | H02 |
| FAC-01 | technical | — | REF-07 |
| FAC-02 | technical | — | FAC-01 |
| FAC-03 | technical | — | FAC-02 |
| FAC-04 | technical | — | FAC-02 |
| FAC-05 | technical | — | FAC-03 |
| FAC-06 | technical | — | GAL-06 |
| FAC-07 | technical | — | G01 |
| FAC-08 | technical | — | FAC-01 |
| USCM-01 | technical | — | REF-07 |
| USCM-02 | technical | — | CHR-04 |
| USCM-03 | technical | — | USCM-02 |
| USCM-04 | technical | — | AI-02 |
| USCM-05 | technical | — | USCM-03 |
| USCM-06 | technical | — | USCM-04 |
| USCM-07 | technical | — | BLD-04, ECO-05 |
| USCM-08 | technical | — | SHP-08, USCM-07 |
| USCM-09 | technical | — | CHR-06 |
| USCM-10 | technical | — | M01, USCM-05 |
| SQD-01 | technical | — | USCM-04 |
| SQD-02 | technical | — | AI-02 |
| SQD-03 | technical | — | AI-06 |
| SQD-04 | technical | — | CHR-06 |
| SQD-05 | technical | — | BIO-06 |
| SQD-06 | technical | — | SHP-08 |
| SQD-07 | technical | — | USCM-09 |
| SQD-08 | technical | — | USCM-06 |
| MIS-01 | technical | — | REF-07 |
| MIS-02 | technical | — | FAC-05 |
| MIS-03 | technical | — | F01 |
| MIS-04 | technical | — | SQD-03 |
| MIS-05 | technical | — | GAL-05 |
| MIS-06 | technical | — | COL-07, FAC-04 |
| MIS-07 | technical | — | ECO-09 |
| MIS-08 | technical | — | MIS-01 |
| MIS-09 | technical | — | GAL-04 |
| SUR-01 | technical | — | CHR-06 |
| SUR-02 | technical | — | SQD-04 |
| SUR-03 | technical | — | AI-05 |
| SUR-04 | technical | — | ATM-06 |
| SUR-05 | technical | — | EQP-06 |
| SUR-06 | technical | — | SQD-03 |
| SUR-07 | technical | — | HIV-06 |
| SUR-08 | technical | — | H02 |
| UI-01 | technical | — | REF-05 |
| UI-02 | technical | — | EQP-05 |
| UI-03 | technical | — | SQD-08 |
| UI-04 | technical | — | GAL-03 |
| UI-05 | technical | — | EQP-04, USCM-05 |
| UI-06 | technical | — | COL-06 |
| UI-07 | technical | — | ARC-05 |
| UI-08 | technical | — | A02 |
| UI-09 | technical | — | J01 |
| AVX-01 | technical | — | REF-05 |
| AVX-02 | technical | — | GPU-09 |
| AVX-03 | technical | — | AI-05 |
| AVX-04 | technical | — | EQP-08 |
| AVX-05 | technical | — | ATM-05, OCN-03 |
| AVX-06 | technical | — | BIO-08 |
| AVX-07 | technical | — | COL-06 |
| AVX-08 | technical | — | GPU-09 |
| AVX-09 | technical | — | UI-08 |
| HIS-01 | technical | — | REF-07 |
| HIS-02 | technical | — | REF-07 |
| HIS-03 | technical | — | REF-07 |
| HIS-04 | technical | — | REF-07 |
| HIS-05 | technical | — | COL-01 |
| HIS-06 | technical | — | CHR-01, EQP-01 |
| HIS-07 | technical | — | MIS-08 |
| HIS-08 | technical | — | REF-06 |
| AVP-01 | technical | — | REF-04 |
| AVP-02 | technical | — | REF-04 |
| AVP-03 | technical | — | EQP-01 |
| AVP-04 | technical | — | SHP-01, COL-01 |
| AVP-05 | technical | — | BIO-04 |
| AVP-06 | technical | — | AI-04 |
| AVP-07 | technical | — | MIS-08, FAC-01 |
| AVP-08 | technical | — | H02 |
| NMS-01 | technical | — | A01 |
| NMS-02 | technical | — | GAL-07 |
| NMS-03 | technical | — | BLD-09 |
| NMS-04 | technical | — | ECO-09 |
| NMS-05 | technical | — | SUR-08, SQD-05 |
| NMS-06 | technical | — | OCN-07, MIS-05 |
| NMS-07 | technical | — | MIS-09 |
| NMS-08 | technical | — | CHR-04, UI-09 |
| NMS-09 | technical | — | H02, J01 |
| NMS-10 | technical | — | NMS-01 |
| SAV-01 | technical | — | A01 |
| SAV-02 | technical | — | ARC-04 |
| SAV-03 | technical | — | ECO-09 |
| SAV-04 | technical | — | SAV-02 |
| SAV-05 | technical | — | SAV-03 |
| SAV-06 | technical | — | SAV-02 |
| SAV-07 | technical | — | SAV-03 |
| SAV-08 | technical | — | SAV-04 |
| SAV-09 | technical | — | SAV-07 |
| QA-01 | technical | — | A01 |
| QA-02 | technical | — | QA-01 |
| QA-03 | technical | — | F01 |
| QA-04 | technical | — | A02, H02 |
| QA-05 | technical | — | GPU-01 |
| QA-06 | technical | — | AI-07, GPU-04 |
| QA-07 | technical | — | UI-08 |
| QA-08 | technical | — | HIS-08 |
| QA-09 | technical | — | SAV-09 |
| QA-10 | technical | — | J02 |
| LORE-01 | audit | — | A01, H01 |
| LORE-02 | coordination | — | LORE-01 |
| LORE-03 | coordination | — | LORE-01 |
| LORE-04 | coordination | — | LORE-01 |
| LORE-05 | coordination | — | LORE-01 |
| LORE-06 | coordination | — | LORE-01 |
| LORE-07 | coordination | — | LORE-01 |
| LORE-08 | coordination | — | LORE-01 |
| LORE-09 | coordination | — | LORE-01 |
| LORE-10 | coordination | — | LORE-01 |
| LORE-11 | coordination | — | LORE-01 |
| LORE-12 | coordination | — | LORE-01 |
| BIO68-01 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-02 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-03 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-04 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-05 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-06 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-07 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-08 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-09 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-10 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-11 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| BIO68-12 | lore | LORE-02 | LORE-01, BIO-01, REF-06 |
| SHP69-01 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-02 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-03 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-04 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-05 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-06 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-07 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-08 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-09 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-10 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-11 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| SHP69-12 | lore | LORE-08 | LORE-01, SHP-01, REF-06 |
| VEH70-01 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-02 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-03 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-04 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-05 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-06 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-07 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-08 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-09 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-10 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-11 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| VEH70-12 | lore | LORE-04 | LORE-01, VEH-01, REF-06 |
| EQ71-01 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-02 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-03 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-04 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-05 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-06 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-07 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-08 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-09 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-10 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-11 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| EQ71-12 | lore | LORE-05 | LORE-01, EQP-01, REF-06 |
| TEC72-01 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-02 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-03 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-04 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-05 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-06 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-07 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-08 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-09 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-10 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-11 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| TEC72-12 | lore | LORE-06 | LORE-01, REF-01, REF-06 |
| PRP73-01 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-02 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-03 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-04 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-05 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-06 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-07 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-08 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-09 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-10 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-11 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| PRP73-12 | lore | LORE-07 | LORE-01, REF-05, REF-06 |
| LOC74-01 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-02 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-03 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-04 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-05 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-06 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-07 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-08 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-09 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-10 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-11 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| LOC74-12 | lore | LORE-03 | LORE-01, COL-01, HIS-05 |
| CHR75-01 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-02 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-03 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-04 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-05 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-06 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-07 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-08 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-09 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-10 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-11 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| CHR75-12 | lore | LORE-09 | LORE-01, CHR-01, REF-06 |
| FAC76-01 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-02 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-03 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-04 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-05 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-06 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-07 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-08 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-09 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-10 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-11 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| FAC76-12 | lore | LORE-10 | LORE-01, FAC-01, REF-01 |
| AV77-01 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-02 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-03 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-04 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-05 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-06 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-07 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-08 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-09 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-10 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-11 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| AV77-12 | lore | LORE-11 | LORE-01, ANI-01, AVX-01, UI-01 |
| MED80-01 | extension | — | LORE-01 |
| MED80-02 | extension | — | LORE-01 |
| MED80-03 | extension | — | LORE-01 |
| MED80-04 | extension | — | LORE-01 |
| MED80-05 | extension | — | LORE-01 |
| MED80-06 | extension | — | LORE-01 |
| MED80-07 | extension | — | LORE-01 |
| MED80-08 | extension | — | LORE-01 |
| MED80-09 | extension | — | LORE-01 |
| MED80-10 | extension | — | LORE-01 |
| MED80-11 | extension | — | LORE-01 |
| MED80-12 | extension | — | LORE-01, MED80-01, MED80-02, MED80-03, MED80-04, MED80-05, MED80-06, MED80-07, MED80-08, MED80-09, MED80-10, MED80-11 |
| 2D82-01 | extension | — | LORE-01 |
| 2D82-02 | extension | — | LORE-01, 2D82-01 |
| 2D82-03 | extension | — | LORE-01, 2D82-01 |
| 2D82-04 | extension | — | LORE-01, 2D82-01 |
| 2D82-05 | extension | — | LORE-01, 2D82-01 |
| 2D82-06 | extension | — | LORE-01, 2D82-01 |
| 2D82-07 | extension | — | LORE-01, 2D82-01 |
| 2D82-08 | extension | — | LORE-01, 2D82-01 |
| 2D82-09 | extension | — | LORE-01, 2D82-01 |
| 2D82-10 | extension | — | LORE-01, 2D82-01 |
| 2D82-11 | extension | — | LORE-01, 2D82-01, 2D82-02, 2D82-03, 2D82-04, 2D82-05, 2D82-06, 2D82-07, 2D82-08, 2D82-09, 2D82-10 |
| 2D82-12 | extension | — | LORE-01, 2D82-01, 2D82-11 |
| 3D83-01 | extension | — | LORE-01 |
| 3D83-02 | extension | — | LORE-01, 3D83-01 |
| 3D83-03 | extension | — | LORE-01, 3D83-01 |
| 3D83-04 | extension | — | LORE-01, 3D83-01 |
| 3D83-05 | extension | — | LORE-01, 3D83-01 |
| 3D83-06 | extension | — | LORE-01, 3D83-01 |
| 3D83-07 | extension | — | LORE-01, 3D83-01 |
| 3D83-08 | extension | — | LORE-01, 3D83-01 |
| 3D83-09 | extension | — | LORE-01, 3D83-01 |
| 3D83-10 | extension | — | LORE-01, 3D83-01 |
| 3D83-11 | extension | — | LORE-01, 3D83-01 |
| 3D83-12 | extension | — | LORE-01, 3D83-01, 3D83-02, 3D83-03, 3D83-04, 3D83-05, 3D83-06, 3D83-07, 3D83-08, 3D83-09, 3D83-10, 3D83-11 |
| GP84-01 | extension | — | LORE-01 |
| GP84-02 | extension | — | LORE-01, GP84-01 |
| GP84-03 | extension | — | LORE-01, GP84-01 |
| GP84-04 | extension | — | LORE-01, GP84-01 |
| GP84-05 | extension | — | LORE-01, GP84-01 |
| GP84-06 | extension | — | LORE-01, GP84-01 |
| GP84-07 | extension | — | LORE-01, GP84-01 |
| GP84-08 | extension | — | LORE-01, GP84-01 |
| GP84-09 | extension | — | LORE-01, GP84-01 |
| GP84-10 | extension | — | LORE-01, GP84-01 |
| GP84-11 | extension | — | LORE-01, GP84-01 |
| GP84-12 | extension | — | LORE-01, GP84-01, GP84-02, GP84-03, GP84-04, GP84-05, GP84-06, GP84-07, GP84-08, GP84-09, GP84-10, GP84-11 |
| CERT85-01 | qa | — | LORE-01 |
| CERT85-02 | qa | — | LORE-01 |
| CERT85-03 | qa | — | LORE-01 |
| CERT85-04 | qa | — | LORE-01 |
| CERT85-05 | qa | — | LORE-01 |
| CERT85-06 | qa | — | LORE-01 |
| CERT85-07 | qa | — | LORE-01 |
| CERT85-08 | qa | — | LORE-01 |
| CERT85-09 | qa | — | LORE-01 |
| CERT85-10 | qa | — | LORE-01 |
| CERT85-11 | qa | — | LORE-01 |
| CERT85-12 | qa | — | LORE-01, CERT85-01, CERT85-02, CERT85-03, CERT85-04, CERT85-05, CERT85-06, CERT85-07, CERT85-08, CERT85-09, CERT85-10, CERT85-11 |

## Vagues calculées
### Vague 1 (1)
A01

### Vague 2 (12)
A02, H01, H02, F01, B01, J01, ARC-01, REF-01, GPU-01, NMS-01, SAV-01, QA-01

### Vague 3 (41)
F02, D01, C01, E01, G01, ARC-02, ARC-04, REF-02, REF-05, GPU-02, GPU-04, GPU-05, GAL-01, SHP-01, VEH-01, VEH-07, CHR-06, EQP-04, EQP-05, ANI-02, ANI-07, BIO-06, AI-02, AI-08, HIV-07, COL-01, BLD-01, ECO-01, ECO-09, MIS-03, SUR-08, UI-08, UI-09, AVP-08, NMS-09, NMS-10, QA-02, QA-03, QA-04, QA-05, LORE-01

### Vague 4 (90)
F03, D02, G02, ARC-03, ARC-05, REF-03, REF-06, GPU-03, GPU-06, GPU-07, GPU-10, GAL-02, PLN-01, SHP-02, SHP-03, SHP-07, VEH-02, VEH-08, CHR-04, CHR-08, EQP-03, EQP-07, ANI-03, ANI-05, ANI-06, AI-01, AI-05, AI-06, AI-07, HIV-05, COL-04, COL-08, BLD-09, ECO-02, ECO-03, ECO-07, FAC-07, USCM-04, USCM-09, SQD-02, SQD-04, SQD-05, MIS-07, SUR-01, UI-01, UI-02, AVX-01, AVX-09, HIS-05, AVP-04, NMS-04, SAV-02, SAV-03, QA-07, LORE-02, LORE-03, LORE-04, LORE-05, LORE-06, LORE-07, LORE-08, LORE-09, LORE-10, LORE-11, LORE-12, MED80-01, MED80-02, MED80-03, MED80-04, MED80-05, MED80-06, MED80-07, MED80-08, MED80-09, MED80-10, MED80-11, 2D82-01, 3D83-01, GP84-01, CERT85-01, CERT85-02, CERT85-03, CERT85-04, CERT85-05, CERT85-06, CERT85-07, CERT85-08, CERT85-09, CERT85-10, CERT85-11

### Vague 5 (139)
D03, M01, ARC-06, REF-04, REF-07, GPU-08, GPU-09, GAL-03, GAL-05, PLN-02, ATM-01, OCN-01, VEH-04, VEH-05, VEH-06, CHR-02, CHR-03, CHR-07, EQP-02, EQP-08, ANI-01, ANI-04, BIO-02, BIO-03, BIO-08, AI-03, HIV-08, COL-02, COL-03, COL-05, USCM-02, USCM-06, SQD-01, SQD-03, SQD-07, SUR-02, SUR-03, UI-07, AVX-03, HIS-08, NMS-03, NMS-05, NMS-08, SAV-04, SAV-05, SAV-06, SAV-07, QA-06, SHP69-01, SHP69-02, SHP69-03, SHP69-04, SHP69-05, SHP69-06, SHP69-07, SHP69-08, SHP69-09, SHP69-10, SHP69-11, SHP69-12, VEH70-01, VEH70-02, VEH70-03, VEH70-04, VEH70-05, VEH70-06, VEH70-07, VEH70-08, VEH70-09, VEH70-10, VEH70-11, VEH70-12, TEC72-01, TEC72-02, TEC72-03, TEC72-04, TEC72-05, TEC72-06, TEC72-07, TEC72-08, TEC72-09, TEC72-10, TEC72-11, TEC72-12, PRP73-01, PRP73-02, PRP73-03, PRP73-04, PRP73-05, PRP73-06, PRP73-07, PRP73-08, PRP73-09, PRP73-10, PRP73-11, PRP73-12, LOC74-01, LOC74-02, LOC74-03, LOC74-04, LOC74-05, LOC74-06, LOC74-07, LOC74-08, LOC74-09, LOC74-10, LOC74-11, LOC74-12, MED80-12, 2D82-02, 2D82-03, 2D82-04, 2D82-05, 2D82-06, 2D82-07, 2D82-08, 2D82-09, 2D82-10, 3D83-02, 3D83-03, 3D83-04, 3D83-05, 3D83-06, 3D83-07, 3D83-08, 3D83-09, 3D83-10, 3D83-11, GP84-02, GP84-03, GP84-04, GP84-05, GP84-06, GP84-07, GP84-08, GP84-09, GP84-10, GP84-11, CERT85-12

### Vague 6 (58)
J02, GAL-04, GAL-07, PLN-03, PLN-06, PLN-07, ATM-02, ATM-04, ATM-07, OCN-02, SHP-06, VEH-03, CHR-01, CHR-05, EQP-01, ANI-08, BIO-01, BIO-04, BIO-05, HIV-04, ECO-05, FAC-01, USCM-01, USCM-03, SQD-08, MIS-01, MIS-04, MIS-05, SUR-06, UI-04, AVX-02, AVX-04, AVX-06, AVX-08, HIS-01, HIS-02, HIS-03, HIS-04, AVP-01, AVP-02, SAV-08, SAV-09, QA-08, AV77-01, AV77-02, AV77-03, AV77-04, AV77-05, AV77-06, AV77-07, AV77-08, AV77-09, AV77-10, AV77-11, AV77-12, 2D82-11, 3D83-12, GP84-12

### Vague 7 (78)
X01, GAL-06, PLN-04, PLN-05, ATM-03, ATM-06, ATM-08, OCN-03, OCN-04, OCN-08, SHP-04, SHP-05, AI-04, HIV-01, HIV-06, COL-06, BLD-02, FAC-02, FAC-08, USCM-05, MIS-08, MIS-09, UI-03, HIS-06, AVP-03, AVP-05, NMS-02, QA-09, QA-10, BIO68-01, BIO68-02, BIO68-03, BIO68-04, BIO68-05, BIO68-06, BIO68-07, BIO68-08, BIO68-09, BIO68-10, BIO68-11, BIO68-12, EQ71-01, EQ71-02, EQ71-03, EQ71-04, EQ71-05, EQ71-06, EQ71-07, EQ71-08, EQ71-09, EQ71-10, EQ71-11, EQ71-12, CHR75-01, CHR75-02, CHR75-03, CHR75-04, CHR75-05, CHR75-06, CHR75-07, CHR75-08, CHR75-09, CHR75-10, CHR75-11, CHR75-12, FAC76-01, FAC76-02, FAC76-03, FAC76-04, FAC76-05, FAC76-06, FAC76-07, FAC76-08, FAC76-09, FAC76-10, FAC76-11, FAC76-12, 2D82-12

### Vague 8 (27)
PLN-08, ATM-05, OCN-05, OCN-06, SHP-08, EQP-06, BIO-07, HIV-02, HIV-03, COL-07, BLD-03, BLD-04, BLD-07, ECO-04, FAC-03, FAC-04, FAC-06, USCM-10, SUR-04, SUR-07, UI-05, UI-06, AVX-07, HIS-07, AVP-06, AVP-07, NMS-07

### Vague 9 (11)
OCN-07, BLD-05, BLD-08, ECO-06, ECO-08, FAC-05, USCM-07, SQD-06, MIS-06, SUR-05, AVX-05

### Vague 10 (4)
BLD-06, USCM-08, MIS-02, NMS-06

## Validation
461 IDs uniques, aucune référence inconnue, aucun cycle dans ce graphe proposé. Les contrôles QA ne sont prêts qu'après preuves du livrable concerné; production après droits/admission; intégration après contrats. Les vagues ne garantissent pas parallélisme sans conflit. Aucun runtime ni test exécuté.
