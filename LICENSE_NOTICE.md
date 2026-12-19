# Licence et provenance

Ce dépôt est préparé pour un titulaire de licence de la franchise *Alien*.
Les noms, personnages, créatures, lieux et designs appartenant à leurs ayants droit restent leur propriété.

Les images rangées sous `assets/openai/` sont générées avec OpenAI pour ce projet et documentées dans `docs/ART_PROVENANCE.md`, `docs/ART_PROVENANCE_V47_1.md`, `docs/ART_PROVENANCE_V48.md` et `docs/ART_PROVENANCE_V49.md`.

La v49 utilise dans le hub 36 assets runtime distincts : 16 salles, 4 couches lointaines et 16 props PNG indépendants. Les quatre panoramas v48 restent présents comme masters legacy et éléments de provenance, mais ne sont plus chargés par le runtime v49.
Les références officielles ne sont pas redistribuées comme fichiers sources dans le dépôt.

Les huit fichiers V132 de `assets/audio/` sont des compositions et effets originaux
créés pour ce projet par synthèse hors ligne. Ils n'utilisent aucun échantillon
de film, de jeu ou de bibliothèque commerciale. La partition et le générateur
sont fournis dans `src/audio-score-v132.js` et `scripts/generate-audio-v132.mjs`.

Les 40 bruitages prioritaires ajoutés en V188 (`assets/audio/sfx/`, détecteur,
pas, portes et sas, ascenseurs, alarmes, ambiances, cris et armes) sont eux aussi
des sons originaux de synthèse hors ligne, sans échantillon. Leurs recettes et
leur générateur sont `src/audio-cues-v188.js` et `scripts/generate-audio-v188.mjs`.

Le 12 décembre 2026, PASS10 ajoute deux arrangements instrumentaux originaux de
travail dans `assets/audio/music/`. Le thème du menu M-01 (`menu.webm`, 150 s)
et le quart de nuit M-02 (`hub.webm`, 180 s) ont été composés pour le projet et
synthétisés hors ligne par `scripts/compose-music-pass10.py` avec NumPy et SciPy.
FFmpeg et libopus assurent l’encodage stéréo. Les sons proviennent des
oscillateurs, du bruit filtré et des réverbérations du programme. Aucun
échantillon externe ni aucune mélodie d’une œuvre existante n’a été importé.
Les deux boucles V132 au format Ogg restent disponibles en repli.

Le même jour, PASS11 ajoute trois compositions originales en boucle pour
l’alerte à bord M-03 (`alert.webm`, 150 s), le voyage M-04 (`travel.webm`,
180 s) et le briefing M-05 (`briefing.webm`, 120 s). Le programme
`scripts/compose-music-pass11.py` reprend les instruments de PASS10 et y
ajoute les anches, les coups d’archet et les percussions de cette partition.
La synthèse et l’encodage suivent le même procédé, sans échantillon externe.
Les pistes Ogg V132 restent disponibles en cas d’échec de lecture.

Le 13 décembre 2026, PASS12 ajoute les 26 compositions originales M-06 à
M-31 dans `assets/audio/music/`. La partition et les instruments de synthèse
figurent dans `scripts/compose-music-pass12.py`, avec les outils de PASS10.
Le chœur sans paroles et les ambiances sont synthétisés sur place, sans voix
enregistrée, échantillon externe ni reprise d'une bande originale. Les masters
stéréo sont encodés avec FFmpeg et libopus. Les trois boucles Ogg de V132 sont
conservées. Les lieux et les personnages cités désignent les scènes du jeu.

Les musiques que le propriétaire produira avec Google Flow Music devront être
ajoutées ici avec l'outil et la date de génération.

## V163 native capture illustrations

The three RGBA pose atlases in `assets/openai/sprites/trials-v163/` are original OpenAI ImageGen adaptations of the existing native commando, guardian and cultist illustrations. They supply nine measured capture/recovery poses per identity. They are presentation assets for this fan project, not official franchise artwork or a claim of canonical visual fidelity. Atlas source hashes and geometry are recorded in `src/xeno-trials-capture-data-v163.js`.
