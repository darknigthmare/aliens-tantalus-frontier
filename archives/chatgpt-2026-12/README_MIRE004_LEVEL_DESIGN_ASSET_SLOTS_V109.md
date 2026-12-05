# MIRE 004 - Asset Slots Level Design V109

V109 fonctionne sans nouveaux bitmaps grace aux fallbacks proceduraux contextuels. Les assets finaux pourront remplacer ces fallbacks sans modifier les contrats de gameplay.

## Principe

Un asset final ne doit jamais etre un collage d'une scene complete. Les familles restent separees pour permettre le parallaxe, la destruction, l'occultation et le remplacement par salle.

## Familles recommandees

### Background deep shell
- auriga-deep-hull-panels
- auriga-exterior-ribs
- betty-patched-hull
- father-data-depth
- hive-deep-ribbing

### Far architecture
- docking-gantries
- clone-observation-bays
- cargo-racks
- containment-frames
- father-data-columns
- hive-metal-to-resin-arches
- royal-chamber-ribs

### Service infrastructure
- cable-trays
- coolant-lines
- ventilation-ducts
- fiber-bundles
- emergency-pipes
- betty-loose-cabling

### Functional backing
- medical-consoles
- clone-cells
- cargo-lockers
- security-panels
- father-control-plinths
- kitchen-equipment
- betty-tool-racks

### Floor props
- gurney
- service-cart
- cargo-dolly
- pallet-crates
- portable-console
- bench
- tool-case
- oxygen-canister

### Wall / ceiling
- lockers
- status-panels
- signage-frames
- sprinkler-heads
- fan-units
- cable-looms
- emergency-lights
- resin-growths

### Decals
- acid-scarring
- blood-smear
- coolant-leak
- soot
- condensation
- waterline
- boot/drag marks
- resin-film

### Foreground
- hanging-cables
- gantry-legs
- damaged-panels
- steam-columns
- resin-curtains

## Contraintes

- PNG/WebP transparents pour les props/foreground.
- Les backgrounds doivent pouvoir etre tuiles ou assembles sans bande vide au bord haut.
- Pas de texte bake dans la signaletique si le runtime doit changer la destination.
- Aucun asset ne doit imposer une collision invisible : collision et image restent separees.
- Les assets organiques de la ruche doivent exister en plusieurs niveaux de contamination afin de conserver la transition metal -> resine.
- Les futurs sprite sheets doivent fournir leur metadata d'atlas ; leur simple presence ne doit pas etre consideree comme suffisante.
