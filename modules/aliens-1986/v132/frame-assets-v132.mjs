/* Existing PR92 frame originals, retained byte-for-byte. Native V114 remains the gameplay owner.
 * Provenance: origin/pr92, docs/development/ALIENS1986_FRAMES_PASS16.json.
 * These are reference-based project adaptations, not certified film geometry. */
export const FRAME_ASSETS_V132 = Object.freeze([
  {
    "id": "frame-breached",
    "path": "assets/story/aliens1986-pass16/frame-breached.png",
    "label": "Façade avant • brèche",
    "sha256": "74c739555e9bb3577a77e839be05b1738870f3e5cc7d3af0c295ce30078cb1f2",
    "bytes": 1965025,
    "width": 1024,
    "height": 1536,
    "bbox": [
      124,
      50,
      899,
      1486
    ],
    "pivot": [
      511.5,
      1486
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "breached",
    "source": "assets/dlc/aliens-1986/v130/architecture/door-frame-damaged.png",
    "sourceSha256": "2f1f79a5f629809cccf608d88d7242ad8dfc53d7e5ffd4a1d723eacb4f472af0",
    "prompt": "Adapt this supplied original 2D game art into the FINAL broken state of exactly the same worn industrial hatch surround. Portrait format 1024x1536. Keep identical straight-on orthographic view, same scale and positioning, same narrow ribbed posts, gray pewter metal, tiny rust, chamfered lintel, same foot plates with yellow/black stripes. Introduce highly readable large physical damage: the overhead central silver cylinder now hanging snapped into two halves with a dark jagged empty gap between them, the outer fascia midway down each upright torn away in two long rough crescents showing dark inner ribs and curled bright exposed edges, cracked keypad. Both feet and top corner vents intact. It remains a door FRAME ONLY with perfectly clear alpha throughout the tall empty central passage, transparent canvas outside as well. Keep both vertical legs continuous and absolutely straight. Nothing extends into the aperture. No sparks, smoke, inscriptions, humans or debris. Keep the source textures, stroke width and contrast. Isolated sprite with natural alpha, no ground or background.",
    "opening": [
      280,
      320,
      744,
      1440
    ]
  },
  {
    "id": "frame-reverse",
    "path": "assets/story/aliens1986-pass16/frame-reverse.png",
    "label": "Façade arrière • état initial",
    "sha256": "4d61d517167ed9a0d9373e53c7093680dbf246fbf574a2a6a0b47bc13c145d16",
    "bytes": 2040244,
    "width": 1024,
    "height": 1536,
    "bbox": [
      125,
      49,
      898,
      1484
    ],
    "pivot": [
      511.5,
      1484
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "intact",
    "source": "assets/dlc/aliens-1986/v115/architecture/door-frame.png",
    "sourceSha256": "4f2c6b67a752d9828545de69e847b4b1d60786a821bb51228bd89e2a621eecc1",
    "prompt": "Create a complementary reverse-side sprite of this original game hatch surround, same materials, identical straight-on orthographic front elevation, portrait 1024x1536. The viewer sees the opposite side, so replace the exposed cylinders and keyboard with a wide simple solid recessed access casing along the top with small double louvers, dark bolts and a central brushed steel plate. The two mechanical jambs must be simple, plainer ribbed metal backs with two long vertical recessed tracks and dark grey narrow shadow stripes. Keep the same gray and taupe, chipped paint, beveled corner gussets. Same feet striped cautions and yellow markings. Full object centered to the original position, straight columns, exactly same outer and inner extents. Entire center is empty TRANSPARENT alpha, a narrow floor sill like original. Isolated game art shot perpendicular, no perspective, no ground, no extra details or text, no actors, no door panel. Transparent outside too.",
    "opening": [
      280,
      320,
      744,
      1440
    ]
  },
  {
    "id": "rail-intact",
    "path": "assets/story/aliens1986-pass16/rail-intact.png",
    "label": "Montant latéral • état initial",
    "sha256": "be86962ac44c7e0e6d07d60a5aa4a7e72d5d84dc46c457b18ab641fb00f953fa",
    "bytes": 934496,
    "width": 1024,
    "height": 1536,
    "bbox": [
      482,
      12,
      542,
      1523
    ],
    "pivot": [
      512.0,
      1523
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "intact",
    "source": "assets/dlc/aliens-1986/v115/architecture/door-frame.png",
    "sourceSha256": "4f2c6b67a752d9828545de69e847b4b1d60786a821bb51228bd89e2a621eecc1",
    "prompt": "Make ONE new isolated game architectural sprite. Show only ONE extremely tall THIN standalone vertical metal rail based on the supplied side stile. No other parts of the door frame, no opening or lintel, frontal elevation of only one vertical post. Preserve the long dark ribbed steel panel running down its full height and little yellow/black hazard stripes on the foot. Entire object a slender line 14 to 18 times taller than wide, centered in portrait canvas, huge transparent space either side. Whole undamaged, with three riveted raised grooves. Muted dark gunmetal worn steel with pale edge highlights, detailed realistic texture just as supplied. Clear alpha outside, no ground shadow, no text or actors."
  },
  {
    "id": "rail-damaged",
    "path": "assets/story/aliens1986-pass16/rail-damaged.png",
    "label": "Montant latéral • impact",
    "sha256": "b1d405c8a9571f21051d4bcbab065ce146000db38d887cbc3aa60c2050012c5c",
    "bytes": 1049283,
    "width": 1024,
    "height": 1536,
    "bbox": [
      480,
      11,
      544,
      1524
    ],
    "pivot": [
      512.0,
      1524
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "damaged",
    "source": "assets/dlc/aliens-1986/v115/architecture/door-frame.png",
    "sourceSha256": "4f2c6b67a752d9828545de69e847b4b1d60786a821bb51228bd89e2a621eecc1",
    "prompt": "Make ONE new isolated game architectural sprite. Show only ONE extremely tall THIN standalone vertical metal rail based on the supplied side stile. No other parts of the door frame, no opening or lintel, frontal elevation of only one vertical post. Preserve the long dark ribbed steel panel running down its full height and little yellow/black hazard stripes on the foot. Entire object a slender line 14 to 18 times taller than wide, centered in portrait canvas, huge transparent space either side. Show visible dents and three bright deep scuffs crossing the shaft. Muted dark gunmetal worn steel with pale edge highlights, detailed realistic texture just as supplied. Clear alpha outside, no ground shadow, no text or actors."
  },
  {
    "id": "rail-reinforced",
    "path": "assets/story/aliens1986-pass16/rail-reinforced.png",
    "label": "Montant latéral • renfort",
    "sha256": "b2f3dc2b64754542bd21193be6f8f92d4af41297fc90bfaaa998177e33677cde",
    "bytes": 984770,
    "width": 1024,
    "height": 1536,
    "bbox": [
      479,
      9,
      545,
      1527
    ],
    "pivot": [
      512.0,
      1527
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "reinforced",
    "source": "assets/dlc/aliens-1986/v115/architecture/door-frame.png",
    "sourceSha256": "4f2c6b67a752d9828545de69e847b4b1d60786a821bb51228bd89e2a621eecc1",
    "prompt": "Make ONE new isolated game architectural sprite. Show only ONE extremely tall THIN standalone vertical metal rail based on the supplied side stile. No other parts of the door frame, no opening or lintel, frontal elevation of only one vertical post. Preserve the long dark ribbed steel panel running down its full height and little yellow/black hazard stripes on the foot. Entire object a slender line 14 to 18 times taller than wide, centered in portrait canvas, huge transparent space either side. Sturdy regularly spaced bolted horizontal reinforcement collars at the top, center and base. Muted dark gunmetal worn steel with pale edge highlights, detailed realistic texture just as supplied. Clear alpha outside, no ground shadow, no text or actors."
  },
  {
    "id": "rail-breached",
    "path": "assets/story/aliens1986-pass16/rail-breached.png",
    "label": "Montant latéral • brèche",
    "sha256": "c56d2a97b39fc170c3527988ee89dc50a963da7880824e81538d74ac9822577a",
    "bytes": 971979,
    "width": 1024,
    "height": 1536,
    "bbox": [
      466,
      10,
      559,
      1525
    ],
    "pivot": [
      512.5,
      1525
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "breached",
    "source": "assets/dlc/aliens-1986/v115/architecture/door-frame.png",
    "sourceSha256": "4f2c6b67a752d9828545de69e847b4b1d60786a821bb51228bd89e2a621eecc1",
    "prompt": "Make ONE new isolated game architectural sprite. Show only ONE extremely tall THIN standalone vertical metal rail based on the supplied side stile. No other parts of the door frame, no opening or lintel, frontal elevation of only one vertical post. Preserve the long dark ribbed steel panel running down its full height and little yellow/black hazard stripes on the foot. Entire object a slender line 14 to 18 times taller than wide, centered in portrait canvas, huge transparent space either side. Shattered bent outer metal skin missing in jagged patches, two long chipped breaks. Dark ribbed core connects foot to top. Muted dark gunmetal worn steel with pale edge highlights, detailed realistic texture just as supplied. Clear alpha outside, no ground shadow, no text or actors."
  },
  {
    "id": "reverse-damaged",
    "path": "assets/story/aliens1986-pass16/reverse-damaged.png",
    "label": "Façade arrière • impact",
    "sha256": "bd9b08fb8fd194c0151c051a717f3201c1a1aa7cc8d6ef27d71977a1fd52d629",
    "bytes": 2022488,
    "width": 1024,
    "height": 1536,
    "bbox": [
      101,
      49,
      923,
      1486
    ],
    "pivot": [
      512.0,
      1486
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "damaged",
    "source": "assets/story/aliens1986-pass16/frame-reverse.png",
    "sourceSha256": "4d61d517167ed9a0d9373e53c7093680dbf246fbf574a2a6a0b47bc13c145d16",
    "prompt": "Edit this supplied 2D game sprite, preserve the identical orthographic angle, size, positions of both posts, outer edges, vents, feet and tall clear central opening. Give the metal frame this state: Dents on both exterior edges and a diagonal scored bright metal scratch on one pillar. Both columns straight and intact. Keep the original detailed muted metal materials, natural texture and restrained contrast. Portrait canvas size 1024x1536. Nothing projects into the central aperture. No panel, actors, writing or background. Transparent alpha inside and outside the frame.",
    "opening": [
      280,
      320,
      744,
      1440
    ]
  },
  {
    "id": "reverse-reinforced",
    "path": "assets/story/aliens1986-pass16/reverse-reinforced.png",
    "label": "Façade arrière • renfort",
    "sha256": "984da845f6df5ade58bed3d526bc439b8262cd1845435e3cd1045f47479dcd8f",
    "bytes": 1942178,
    "width": 1024,
    "height": 1536,
    "bbox": [
      122,
      51,
      902,
      1485
    ],
    "pivot": [
      512.0,
      1485
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "reinforced",
    "source": "assets/story/aliens1986-pass16/frame-reverse.png",
    "sourceSha256": "4d61d517167ed9a0d9373e53c7093680dbf246fbf574a2a6a0b47bc13c145d16",
    "prompt": "Edit this supplied 2D game sprite, preserve the identical orthographic angle, size, positions of both posts, outer edges, vents, feet and tall clear central opening. Give the metal frame this state: Sturdy bolted iron guard strips over the outer edges of each of the two columns, evenly spaced bright studs, fastening sleeves above both feet. Keep the original detailed muted metal materials, natural texture and restrained contrast. Portrait canvas size 1024x1536. Nothing projects into the central aperture. No panel, actors, writing or background. Transparent alpha inside and outside the frame.",
    "opening": [
      280,
      320,
      744,
      1440
    ]
  },
  {
    "id": "reverse-breached",
    "path": "assets/story/aliens1986-pass16/reverse-breached.png",
    "label": "Façade arrière • brèche",
    "sha256": "70d3e216f70f9b9983e56c187214aa68abd830c19f4ccb196911ae4342f3d1eb",
    "bytes": 2004477,
    "width": 1024,
    "height": 1536,
    "bbox": [
      121,
      49,
      902,
      1486
    ],
    "pivot": [
      511.5,
      1486
    ],
    "runtimeEligible": true,
    "category": "architecture",
    "pose": "breached",
    "source": "assets/story/aliens1986-pass16/frame-reverse.png",
    "sourceSha256": "4d61d517167ed9a0d9373e53c7093680dbf246fbf574a2a6a0b47bc13c145d16",
    "prompt": "Edit this supplied 2D game sprite, preserve the identical orthographic angle, size, positions of both posts, outer edges, vents, feet and tall clear central opening. Give the metal frame this state: Torn away central plate on the overhead casing, leaving a rough black recess with torn peeled bright metal edges, visibly torn-out outer edges along the middle of each column with shredded metal curls and dark inner ribs. Both legs continuous. Keep the original detailed muted metal materials, natural texture and restrained contrast. Portrait canvas size 1024x1536. Nothing projects into the central aperture. No panel, actors, writing or background. Transparent alpha inside and outside the frame.",
    "opening": [
      280,
      320,
      744,
      1440
    ]
  }
].map(a => Object.freeze({...a,bbox:Object.freeze(a.bbox),pivot:Object.freeze(a.pivot),...(a.opening?{opening:Object.freeze(a.opening)}:{})})));
