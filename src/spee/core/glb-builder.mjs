// Deterministic procedural binary glTF 2.0 (.glb) asset builder calibrated 1:1 to Cassette Futurism budgets (V06/V83/V178).
// Zero external dependencies; outputs real spec-compliant GLB 2.0 buffers (magic 0x46546C67) with PBR metallicRoughness materials.
export const GLB_MAGIC=0x46546C67; // "glTF"
export const GLB_VERSION=2;
export const V06_MAX_TRIS_PROP=2500;

export const CANONICAL_ASSET_SPECS_V178=Object.freeze({
 'hh-bulkhead-5m':{
  id:'hh-bulkhead-5m',name:'Cloison modulaire Hadley\'s Hope 5 m',fidelity:'1TO1_DERIVED',
  sizeM:[5.0,3.2,0.3],baseColor:[0.38,0.44,0.48,1.0],metallic:0.45,roughness:0.78,
  boxes:[
   {min:[-2.5,0,-0.11],max:[2.5,3.2,0.11]},
   {min:[-2.5,0,-0.15],max:[-2.15,3.2,0.15]},
   {min:[2.15,0,-0.15],max:[2.5,3.2,0.15]},
   {min:[-2.15,2.85,-0.14],max:[2.15,3.2,0.14]}
  ]
 },
 'uscm-airlock-door':{
  id:'uscm-airlock-door',name:'Porte sas hydraulique USCM',fidelity:'1TO1_DERIVED',
  sizeM:[2.0,3.0,0.25],baseColor:[0.58,0.42,0.22,1.0],metallic:0.55,roughness:0.65,
  boxes:[
   {min:[-1.0,0,-0.09],max:[-0.02,3.0,0.09]},
   {min:[0.02,0,-0.09],max:[1.0,3.0,0.09]},
   {min:[-0.95,1.2,-0.125],max:[0.95,1.45,0.125]}
  ]
 },
 'vesta6-crt-console':{
  id:'vesta6-crt-console',name:'Console CRT VESTA-6 / MU/TH/UR',fidelity:'1TO1_GRAMMAR',
  sizeM:[1.1,1.35,0.75],baseColor:[0.24,0.28,0.3,1.0],metallic:0.35,roughness:0.7,
  boxes:[
   {min:[-0.55,0,-0.375],max:[0.55,0.85,0.375]},
   {min:[-0.45,0.85,-0.25],max:[0.45,1.35,0.35]},
   {min:[-0.5,0.78,-0.375],max:[0.5,0.88,-0.08]}
  ]
 },
 'm314-motion-tracker':{
  id:'m314-motion-tracker',name:'Détecteur de mouvements M314',fidelity:'1TO1_DERIVED',
  sizeM:[0.28,0.22,0.14],baseColor:[0.22,0.26,0.24,1.0],metallic:0.4,roughness:0.62,
  boxes:[
   {min:[-0.035,0,-0.035],max:[0.035,0.09,0.03]},       // pistol grip
   {min:[-0.04,0.05,0.03],max:[0.04,0.09,0.055]},       // trigger handguard
   {min:[-0.14,0.08,-0.07],max:[0.14,0.16,0.065]},      // main aluminum chassis
   {min:[-0.13,0.14,-0.07],max:[0.02,0.22,0.05]},       // ultrasonic emitter hood
   {min:[0.02,0.13,-0.065],max:[0.135,0.215,0.055]},    // recessed CRT scope housing
   {min:[0.035,0.145,0.055],max:[0.12,0.20,0.07]},      // green CRT bezel ring
   {min:[-0.135,0.095,0.055],max:[-0.09,0.13,0.07]},    // rotary gain dial
   {min:[-0.08,0.095,0.055],max:[-0.04,0.13,0.07]},     // rotary range dial
   {min:[-0.14,0.15,-0.02],max:[-0.11,0.20,0.02]},      // port strap bracket
   {min:[0.04,0.06,-0.055],max:[0.12,0.09,0.045]}       // battery pack pod
  ]
 },
 'uscm-cargo-crate':{
  id:'uscm-cargo-crate',name:'Caisse de fret USCM standard (P-5000)',fidelity:'NEAR_1TO1',
  sizeM:[1.2,0.9,1.0],baseColor:[0.44,0.47,0.36,1.0],metallic:0.3,roughness:0.82,
  boxes:[
   {min:[-0.58,0,-0.48],max:[0.58,0.9,0.48]},
   {min:[-0.6,0,-0.5],max:[0.6,0.12,0.5]},
   {min:[-0.6,0.78,-0.5],max:[0.6,0.9,0.5]}
  ]
 }
});

export const CANONICAL_ASSET_SPECS_V180=Object.freeze({
 ...CANONICAL_ASSET_SPECS_V178,
 'm41a-pulse-rifle':{
  id:'m41a-pulse-rifle',name:'Fusil à impulsion M41A (10×24 mm)',fidelity:'1TO1_DERIVED',
  sizeM:[0.695,0.24,0.08],baseColor:[0.28,0.32,0.24,1.0],metallic:0.55,roughness:0.58,
  boxes:[
   {min:[-0.3475,0.085,-0.024],max:[-0.19,0.195,0.024]}, // buttstock pad & slide
   {min:[-0.19,0.105,-0.038],max:[0.19,0.205,0.038]},    // iconic olive shroud body
   {min:[-0.16,0.205,-0.026],max:[0.12,0.24,0.026]},     // top carry handle & sight rail
   {min:[-0.17,0.01,-0.022],max:[-0.10,0.11,0.022]},     // pistol grip
   {min:[-0.03,0,-0.025],max:[0.065,0.11,0.025]},        // 95-rd 10x24mm magazine
   {min:[0.07,0.065,-0.024],max:[0.295,0.115,0.024]},    // 30mm U1 underbarrel launcher tube
   {min:[0.11,0.055,-0.032],max:[0.24,0.105,0.032]},     // ribbed pump-action foregrip
   {min:[0.19,0.13,-0.028],max:[0.31,0.19,0.028]},       // vented forward barrel shroud
   {min:[0.31,0.145,-0.014],max:[0.3475,0.175,0.014]},   // 10mm pulse muzzle
   {min:[0.295,0.075,-0.018],max:[0.335,0.108,0.018]},   // 30mm launcher muzzle
   {min:[-0.08,0.135,0.034],max:[-0.01,0.18,0.04]},      // right-side 2-digit red LED ammo counter
   {min:[-0.08,0.135,-0.04],max:[-0.01,0.18,-0.034]}     // left ejection port cover
  ]
 },
 'ua571c-sentry-gun':{
  id:'ua571c-sentry-gun',name:'Tourelle automatique UA 571-C',fidelity:'1TO1_DERIVED',
  sizeM:[0.85,1.35,0.9],baseColor:[0.32,0.38,0.29,1.0],metallic:0.6,roughness:0.55,
  boxes:[
   {min:[-0.425,0,-0.45],max:[-0.32,0.08,-0.32]},        // rear-left tripod foot pad
   {min:[0.32,0,-0.45],max:[0.425,0.08,-0.32]},          // rear-right tripod foot pad
   {min:[-0.07,0,0.34],max:[0.07,0.08,0.45]},            // front tripod foot pad
   {min:[-0.36,0.06,-0.36],max:[-0.06,0.68,-0.06]},      // rear-left splayed leg strut
   {min:[0.06,0.06,-0.36],max:[0.36,0.68,-0.06]},        // rear-right splayed leg strut
   {min:[-0.05,0.06,0.05],max:[0.05,0.68,0.38]},         // front splayed leg strut
   {min:[-0.14,0.64,-0.14],max:[0.14,0.94,0.14]},        // elevation pedestal & rotary ring
   {min:[-0.24,0.94,-0.18],max:[0.24,1.04,0.16]},        // swivel cradle yoke
   {min:[-0.18,1.02,-0.32],max:[0.18,1.26,0.24]},        // main weapon receiver housing
   {min:[-0.26,0.96,-0.12],max:[-0.17,1.20,0.12]},       // left 500-rd ammo drum box
   {min:[-0.13,1.26,-0.18],max:[0.13,1.35,0.18]},        // dual IFF optical/thermal sensor head
   {min:[-0.06,1.09,0.24],max:[0.06,1.20,0.41]},         // cooling barrel assembly
   {min:[-0.075,1.08,0.41],max:[0.075,1.21,0.45]}        // muzzle compensator
  ]
 },
 'm240-incinerator':{
  id:'m240-incinerator',name:'Lance-flammes M240 Incinerator Unit',fidelity:'1TO1_DERIVED',
  sizeM:[0.76,0.28,0.14],baseColor:[0.34,0.33,0.3,1.0],metallic:0.58,roughness:0.62,
  boxes:[
   {min:[-0.38,0.12,-0.05],max:[0.38,0.26,0.05]},
   {min:[-0.18,0,-0.07],max:[0.18,0.14,0.07]},
   {min:[0.28,0.16,-0.04],max:[0.38,0.28,0.04]}
  ]
 },
 'uscm-cryotube':{
  id:'uscm-cryotube',name:'Caisson d\'hypersommeil USCM / Sulaco',fidelity:'1TO1_DERIVED',
  sizeM:[2.3,1.15,0.95],baseColor:[0.62,0.68,0.72,1.0],metallic:0.42,roughness:0.45,
  boxes:[
   {min:[-1.15,0,-0.475],max:[1.15,0.55,0.475]},
   {min:[-1.08,0.55,-0.42],max:[1.08,1.15,0.42]},
   {min:[-1.15,0.55,-0.475],max:[-0.85,1.08,0.475]}
  ]
 },
 'medpod-720i':{
  id:'medpod-720i',name:'Caisson chirurgical MedPod 720i / Infirmerie',fidelity:'1TO1_DERIVED',
  sizeM:[2.45,1.45,1.25],baseColor:[0.76,0.8,0.82,1.0],metallic:0.35,roughness:0.32,
  boxes:[
   {min:[-1.225,0,-0.625],max:[1.225,0.65,0.625]},
   {min:[-1.1,0.65,-0.55],max:[1.1,1.35,0.55]},
   {min:[-0.5,1.25,-0.58],max:[0.5,1.45,0.58]}
  ]
 },
 'ovomorph-egg':{
  id:'ovomorph-egg',name:'Œuf Ovomorphe XX121',fidelity:'1TO1_DERIVED',
  sizeM:[0.55,0.92,0.55],baseColor:[0.24,0.28,0.2,1.0],metallic:0.12,roughness:0.74,
  boxes:[
   {min:[-0.275,0,-0.275],max:[0.275,0.34,0.275]},
   {min:[-0.24,0.34,-0.24],max:[0.24,0.72,0.24]},
   {min:[-0.17,0.72,-0.17],max:[0.17,0.92,0.17]}
  ]
 },
 'ud4l-cheyenne-hull':{
  id:'ud4l-cheyenne-hull',name:'Navette d\'assaut UD-4L Cheyenne',fidelity:'1TO1_DERIVED',
  sizeM:[12.59,6.05,25.18],baseColor:[0.29,0.35,0.31,1.0],metallic:0.52,roughness:0.68,
  boxes:[
   {min:[-2.35,0.85,-9.5],max:[2.35,4.15,7.5]},          // central armored fuselage & APC hold
   {min:[-1.55,1.4,7.5],max:[1.55,3.7,12.59]},           // stepped tandem cockpit nose
   {min:[-0.95,0.9,10.5],max:[0.95,1.55,12.59]},         // chin gatling/sensor turret pod
   {min:[-2.0,4.15,-7.8],max:[2.0,6.05,2.4]},            // dorsal turbine intake & spine
   {min:[-6.295,2.25,-3.6],max:[-2.35,3.25,1.4]},        // port swing-out weapons boom
   {min:[2.35,2.25,-3.6],max:[6.295,3.25,1.4]},          // starboard swing-out weapons boom
   {min:[-6.295,1.65,-2.6],max:[-4.5,2.4,2.8]},          // port missile pod rack
   {min:[4.5,1.65,-2.6],max:[6.295,2.4,2.8]},            // starboard missile pod rack
   {min:[-3.6,2.1,-12.59],max:[-1.9,4.35,-6.2]},         // port aft VTOL vectored thruster nacelle
   {min:[1.9,2.1,-12.59],max:[3.6,4.35,-6.2]},           // starboard aft VTOL vectored thruster nacelle
   {min:[-2.5,4.1,-12.2],max:[-1.7,5.85,-8.6]},          // port tail stabilizer fin
   {min:[1.7,4.1,-12.2],max:[2.5,5.85,-8.6]},            // starboard tail stabilizer fin
   {min:[-2.15,0,-6.5],max:[-1.45,0.95,5.2]},            // port landing skid & shock struts
   {min:[1.45,0,-6.5],max:[2.15,0.95,5.2]}               // starboard landing skid & shock struts
  ]
 },
 'm577-apc-hull':{
  id:'m577-apc-hull',name:'Véhicule blindé M577 APC',fidelity:'1TO1_DERIVED',
  sizeM:[3.8,2.86,8.58],baseColor:[0.27,0.33,0.28,1.0],metallic:0.58,roughness:0.64,
  boxes:[
   {min:[-1.65,0.55,-3.8],max:[1.65,2.25,3.6]},          // main armored troop bay hull
   {min:[-1.55,0.75,3.6],max:[1.55,1.85,4.29]},          // sloped front armored glacis
   {min:[-1.2,1.85,2.4],max:[1.2,2.22,3.75]},            // armored driver & commander visor brow
   {min:[-0.55,1.05,4.0],max:[0.55,1.65,4.29]},          // front chin dual-gun mount
   {min:[-1.9,0,-3.25],max:[-1.45,1.25,-1.65]},          // rear-left heavy armored tire
   {min:[1.45,0,-3.25],max:[1.9,1.25,-1.65]},            // rear-right heavy armored tire
   {min:[-1.9,0,1.65],max:[-1.45,1.25,3.25]},            // front-left heavy armored tire
   {min:[1.45,0,1.65],max:[1.9,1.25,3.25]},              // front-right heavy armored tire
   {min:[-1.8,0.85,-1.65],max:[-1.62,2.15,1.65]},        // port armored side skirt
   {min:[1.62,0.85,-1.65],max:[1.8,2.15,1.65]},          // starboard sliding troop entry door
   {min:[-1.55,0.8,-4.29],max:[1.55,2.15,-3.75]},        // aft engine deck & heat louvers
   {min:[-0.85,2.25,-2.6],max:[0.85,2.42,1.6]},          // dorsal turret retraction track rails
   {min:[-0.78,2.40,-1.25],max:[0.78,2.86,0.95]},        // retractable dorsal dual-cannon turret housing
   {min:[-0.36,2.52,0.95],max:[0.36,2.72,2.85]}          // twin 20mm phased plasma cannon barrels
  ]
 },
 'p5000-power-loader':{
  id:'p5000-power-loader',name:'Exosquelette Caterpillar P-5000 Power Loader',fidelity:'1TO1_DERIVED',
  sizeM:[1.6,2.85,1.55],baseColor:[0.86,0.68,0.14,1.0],metallic:0.48,roughness:0.54,
  boxes:[
   {min:[-0.64,0,-0.32],max:[-0.22,0.22,0.42]},          // left heavy articulated foot pad
   {min:[0.22,0,-0.32],max:[0.64,0.22,0.42]},            // right heavy articulated foot pad
   {min:[-0.56,0.22,-0.16],max:[-0.28,1.18,0.16]},       // left hydraulic leg strut
   {min:[0.28,0.22,-0.16],max:[0.56,1.18,0.16]},         // right hydraulic leg strut
   {min:[-0.58,1.12,-0.38],max:[0.58,1.42,0.24]},        // pelvis & waist actuator frame
   {min:[-0.54,1.38,-0.775],max:[0.54,2.45,-0.26]},      // rear hydraulic engine powerpack
   {min:[-0.56,1.42,0.16],max:[-0.46,2.68,0.28]},        // front-left tubular roll-cage post
   {min:[0.46,1.42,0.16],max:[0.56,2.68,0.28]},          // front-right tubular roll-cage post
   {min:[-0.56,2.58,-0.45],max:[0.56,2.72,0.30]},        // overhead safety roll-cage canopy
   {min:[-0.10,2.72,-0.35],max:[0.10,2.85,-0.15]},       // amber flashing warning beacon
   {min:[-0.8,1.88,-0.32],max:[-0.54,2.34,0.14]},        // left shoulder actuator housing
   {min:[0.54,1.88,-0.32],max:[0.8,2.34,0.14]},          // right shoulder actuator housing
   {min:[-0.78,1.36,-0.14],max:[-0.56,1.94,0.52]},       // left hydraulic forearm boom
   {min:[0.56,1.36,-0.14],max:[0.78,1.94,0.52]},         // right hydraulic forearm boom
   {min:[-0.76,1.28,0.50],max:[-0.56,1.76,0.775]},       // left hydraulic cargo pincer claw
   {min:[0.56,1.28,0.50],max:[0.76,1.76,0.775]}          // right hydraulic cargo pincer claw
  ]
 },
 'seegson-rewire-panel':{
  id:'seegson-rewire-panel',name:'Boîte de dérivation Seegson Rewire',fidelity:'1TO1_DERIVED',
  sizeM:[0.68,0.84,0.22],baseColor:[0.74,0.42,0.16,1.0],metallic:0.44,roughness:0.66,
  boxes:[
   {min:[-0.34,0,-0.11],max:[0.34,0.84,0.11]},
   {min:[-0.26,0.16,0.06],max:[0.26,0.72,0.11]}
  ]
 }
});

export const CANONICAL_ASSET_SPECS_V184=Object.freeze({
 ...CANONICAL_ASSET_SPECS_V180,
 'uss-sulaco-conestoga':{
  id:'uss-sulaco-conestoga',name:'USS Sulaco (classe Conestoga)',fidelity:'1TO1_DERIVED',
  sizeM:[50.0,65.0,385.0],baseColor:[0.28,0.34,0.38,1.0],metallic:0.62,roughness:0.58,
  boxes:[
   {min:[-16,12,-140],max:[16,44,125]},                   // main pulse-rifle Conestoga spine
   {min:[-11,20,125],max:[11,42,175]},                    // forward armored sensor/battery nose
   {min:[-6.5,24,175],max:[-2.2,34,192.5]},               // port forward railgun/comms spar
   {min:[2.2,24,175],max:[6.5,34,192.5]},                 // starboard forward railgun/comms spar
   {min:[-14,0,-55],max:[14,15,65]},                      // ventral dropship hangar bay blister
   {min:[-25,16,-110],max:[-16,38,80]},                   // port armored flank fairing
   {min:[16,16,-110],max:[25,38,80]},                     // starboard armored flank fairing
   {min:[-10,44,-130],max:[10,60,-20]},                   // dorsal cryo/command superstructure
   {min:[-6,60,-105],max:[6,65,-52]},                     // dorsal bridge conning tower
   {min:[-3,44,20],max:[3,57,85]},                        // forward dorsal comms fin
   {min:[-18,14,-168],max:[18,46,-132]},                  // aft fusion reactor engineering block
   {min:[-17,22,-192.5],max:[-7,38,-168]},                // port main sublight thruster bell
   {min:[7,22,-192.5],max:[17,38,-168]},                  // starboard main sublight thruster bell
   {min:[-5,16,-192.5],max:[5,32,-168]}                   // ventral center thruster bell
  ]
 },
 'uscss-nostromo-tug':{
  id:'uscss-nostromo-tug',name:'USCSS Nostromo (remorqueur Lockmart CM-88B)',fidelity:'1TO1_DERIVED',
  sizeM:[215.0,97.0,334.0],baseColor:[0.34,0.36,0.34,1.0],metallic:0.58,roughness:0.68,
  boxes:[
   {min:[-62,0,-167],max:[62,56,167]},
   {min:[-107.5,12,-88],max:[107.5,48,74]},
   {min:[-24,56,-110],max:[24,97,22]}
  ]
 },
 'narcissus-shuttle':{
  id:'narcissus-shuttle',name:'Navette d\'évacuation Narcissus (CM-88B)',fidelity:'1TO1_DERIVED',
  sizeM:[16.2,6.4,15.6],baseColor:[0.72,0.75,0.76,1.0],metallic:0.44,roughness:0.48,
  boxes:[
   {min:[-4.5,0,-7.8],max:[4.5,4.8,7.8]},
   {min:[-8.1,1.2,-5.4],max:[8.1,3.6,3.8]},
   {min:[-2.6,4.8,-4.2],max:[2.6,6.4,2.8]}
  ]
 },
 'usm-auriga-hull':{
  id:'usm-auriga-hull',name:'USM Auriga (vaisseau laboratoire 2381)',fidelity:'1TO1_DERIVED',
  sizeM:[68.0,82.0,290.0],baseColor:[0.24,0.34,0.4,1.0],metallic:0.64,roughness:0.5,
  boxes:[
   {min:[-22,0,-145],max:[22,52,145]},
   {min:[-34,26,-90],max:[34,58,70]},
   {min:[-16,52,-120],max:[16,82,110]}
  ]
 },
 'uss-otago-hull':{
  id:'uss-otago-hull',name:'USS Otago (classe Conestoga — Secteur Lethe)',fidelity:'1TO1_DERIVED',
  sizeM:[48.0,62.0,360.0],baseColor:[0.32,0.35,0.33,1.0],metallic:0.6,roughness:0.62,
  boxes:[
   {min:[-17,0,-180],max:[17,42,180]},
   {min:[-24,14,-100],max:[24,36,80]},
   {min:[-10,42,-130],max:[10,62,-10]}
  ]
 },
 'working-joe-frame':{
  id:'working-joe-frame',name:'Androïde industriel Seegson Working Joe',fidelity:'1TO1_DERIVED',
  sizeM:[0.62,1.86,0.38],baseColor:[0.76,0.62,0.46,1.0],metallic:0.25,roughness:0.52,
  boxes:[
   {min:[-0.20,0,-0.12],max:[-0.05,0.12,0.15]},           // left industrial work boot
   {min:[0.05,0,-0.12],max:[0.20,0.12,0.15]},             // right industrial work boot
   {min:[-0.19,0.12,-0.10],max:[-0.05,0.88,0.10]},        // left leg coverall
   {min:[0.05,0.12,-0.10],max:[0.19,0.88,0.10]},          // right leg coverall
   {min:[-0.22,0.86,-0.16],max:[0.22,1.04,0.16]},         // pelvis & Seegson utility belt
   {min:[-0.23,1.04,-0.19],max:[0.23,1.52,0.19]},         // ribbed rubberized torso coverall
   {min:[-0.13,1.50,-0.12],max:[0.13,1.59,0.12]},         // collar neck ring
   {min:[-0.10,1.59,-0.11],max:[0.10,1.86,0.11]},         // smooth synthetic latex skull
   {min:[-0.08,1.72,0.09],max:[0.08,1.77,0.125]},         // recessed glowing amber eye visor strip
   {min:[-0.31,1.34,-0.11],max:[-0.22,1.52,0.11]},        // left shoulder pad
   {min:[0.22,1.34,-0.11],max:[0.31,1.52,0.11]},          // right shoulder pad
   {min:[-0.31,0.92,-0.08],max:[-0.22,1.34,0.08]},        // left forearm & synthetic hand
   {min:[0.22,0.92,-0.08],max:[0.31,1.34,0.08]},          // right forearm & synthetic hand
   {min:[-0.15,1.22,-0.19],max:[0.15,1.46,-0.13]}         // dorsal Seegson maintenance plate
  ]
 },
 'facehugger-xx121':{
  id:'facehugger-xx121',name:'Parasitoïde Facehugger XX121',fidelity:'1TO1_DERIVED',
  sizeM:[0.64,0.18,1.05],baseColor:[0.58,0.52,0.38,1.0],metallic:0.1,roughness:0.68,
  boxes:[
   {min:[-0.18,0.03,-0.18],max:[0.18,0.18,0.22]},
   {min:[-0.32,0,-0.12],max:[-0.16,0.12,0.2]},
   {min:[0.16,0,-0.12],max:[0.32,0.12,0.2]},
   {min:[-0.05,0.02,-0.83],max:[0.05,0.09,-0.18]}
  ]
 },
 'queen-xx121':{
  id:'queen-xx121',name:'Matriarche Queen XX121 (4,5 m)',fidelity:'1TO1_DERIVED',
  sizeM:[2.6,4.5,4.2],baseColor:[0.14,0.17,0.16,1.0],metallic:0.24,roughness:0.42,
  boxes:[
   {min:[-0.95,0,-0.35],max:[-0.42,0.28,0.65]},           // left talon foot
   {min:[0.42,0,-0.35],max:[0.95,0.28,0.65]},             // right talon foot
   {min:[-0.85,0.28,-0.55],max:[-0.45,1.65,0.35]},        // left digitigrade leg
   {min:[0.45,0.28,-0.55],max:[0.85,1.65,0.35]},          // right digitigrade leg
   {min:[-0.78,1.55,-0.65],max:[0.78,2.15,0.45]},         // armored biomechanical pelvis
   {min:[-0.82,2.10,-0.55],max:[0.82,3.40,0.62]},         // elongated ribbed Queen thorax
   {min:[-0.58,2.55,-1.15],max:[-0.32,3.75,-0.45]},       // left dorsal bio-pipe spire
   {min:[0.32,2.55,-1.15],max:[0.58,3.75,-0.45]},         // right dorsal bio-pipe spire
   {min:[-1.3,2.35,-0.25],max:[-0.82,3.35,0.75]},         // left upper warrior arm & claws
   {min:[0.82,2.35,-0.25],max:[1.3,3.35,0.75]},           // right upper warrior arm & claws
   {min:[-0.45,2.20,0.55],max:[0.45,2.78,1.05]},          // dual inner chest forelimbs
   {min:[-0.38,3.30,0.15],max:[0.38,3.82,1.25]},          // elongated skull & inner pharyngeal jaw
   {min:[-1.22,3.62,-1.45],max:[1.22,4.5,1.4]},           // iconic swept-back scalloped Queen crown crest
   {min:[-0.24,1.35,-1.55],max:[0.24,1.95,-0.55]},        // proximal segmented tail base
   {min:[-0.18,0.95,-2.35],max:[0.18,1.50,-1.45]},        // mid whip tail segment
   {min:[-0.10,0.65,-2.8],max:[0.10,1.20,-2.25]}          // dorsal bladed tail spear tip
  ]
 },
 'm56-smartgun':{
  id:'m56-smartgun',name:'Mitrailleuse lourde M56 Smartgun',fidelity:'1TO1_DERIVED',
  sizeM:[1.22,0.34,0.24],baseColor:[0.26,0.3,0.25,1.0],metallic:0.65,roughness:0.52,
  boxes:[
   {min:[-0.61,0.11,-0.07],max:[-0.44,0.25,0.07]},        // rear spade firing handle
   {min:[-0.44,0.12,-0.065],max:[0.18,0.27,0.065]},       // heavy receiver chassis
   {min:[-0.24,0,-0.055],max:[-0.08,0.14,0.055]},         // steadycam articulated harness bracket
   {min:[-0.14,0.06,0.055],max:[0.10,0.24,0.12]},         // starboard 500-round caseless drum
   {min:[-0.14,0.08,-0.12],max:[0.08,0.22,-0.055]},       // port counter-balance feed chute
   {min:[0.02,0.27,-0.045],max:[0.32,0.34,0.045]},        // top infrared auto-tracking sensor module
   {min:[0.18,0.15,-0.042],max:[0.48,0.24,0.042]},        // ventilated cooling jacket
   {min:[0.48,0.165,-0.025],max:[0.61,0.225,0.025]},      // heavy barrel & flash suppressor
   {min:[0.10,0.03,-0.035],max:[0.22,0.15,0.035]},        // forward chainsaw control grip
   {min:[-0.36,0.24,-0.04],max:[-0.12,0.31,0.04]},        // top power-cell housing
   {min:[-0.48,0.04,-0.035],max:[-0.32,0.13,0.035]}       // trigger assembly & battery cable port
  ]
 },
 'm37a2-shotgun':{
  id:'m37a2-shotgun',name:'Fusil de combat M37A2 (12-gauge)',fidelity:'1TO1_DERIVED',
  sizeM:[0.74,0.18,0.06],baseColor:[0.25,0.27,0.26,1.0],metallic:0.62,roughness:0.54,
  boxes:[
   {min:[-0.37,0.06,-0.03],max:[0.37,0.18,0.03]},
   {min:[-0.14,0,-0.025],max:[0.16,0.08,0.025]}
  ]
 },
 'sevastopol-airlock':{
  id:'sevastopol-airlock',name:'Sas pressurisé Sevastopol (Seegson)',fidelity:'1TO1_DERIVED',
  sizeM:[2.4,3.1,0.45],baseColor:[0.66,0.52,0.36,1.0],metallic:0.5,roughness:0.66,
  boxes:[
   {min:[-1.2,0,-0.18],max:[-0.04,3.1,0.18]},
   {min:[0.04,0,-0.18],max:[1.2,3.1,0.18]},
   {min:[-1.1,2.6,-0.225],max:[1.1,3.1,0.225]}
  ]
 },
 'atmospheric-processor':{
  id:'atmospheric-processor',name:'Processeur atmosphérique WY (tour de refroidissement)',fidelity:'1TO1_DERIVED',
  sizeM:[18.0,28.0,18.0],baseColor:[0.42,0.45,0.44,1.0],metallic:0.55,roughness:0.74,
  boxes:[
   {min:[-9.0,0,-9.0],max:[9.0,8.5,9.0]},
   {min:[-6.2,8.5,-6.2],max:[6.2,22.0,6.2]},
   {min:[-4.4,22.0,-4.4],max:[4.4,28.0,4.4]}
  ]
 },
 'muthur-interface-core':{
  id:'muthur-interface-core',name:'Chambre centrale MU/TH/UR 6000',fidelity:'1TO1_DERIVED',
  sizeM:[3.2,2.6,3.2],baseColor:[0.72,0.74,0.72,1.0],metallic:0.32,roughness:0.46,
  boxes:[
   {min:[-1.6,0,-1.6],max:[1.6,0.95,1.6]},
   {min:[-1.4,0.95,-1.4],max:[-0.5,2.6,1.4]},
   {min:[0.5,0.95,-1.4],max:[1.4,2.6,1.4]},
   {min:[-0.6,0.95,-1.4],max:[0.6,2.1,-0.6]}
  ]
 },
 'engineer-juggernaut-urn':{
  id:'engineer-juggernaut-urn',name:'Urne Pathogène A0-3959X.91-15 (LV-223)',fidelity:'1TO1_DERIVED',
  sizeM:[0.38,0.86,0.38],baseColor:[0.22,0.24,0.26,1.0],metallic:0.48,roughness:0.52,
  boxes:[
   {min:[-0.19,0,-0.19],max:[0.19,0.58,0.19]},
   {min:[-0.15,0.58,-0.15],max:[0.15,0.86,0.15]}
  ]
 },
 'arc-welder-torch':{
  id:'arc-welder-torch',name:'Chalumeau soudeur de sas USCM / Maintenance',fidelity:'NEAR_1TO1',
  sizeM:[0.44,0.22,0.14],baseColor:[0.82,0.62,0.18,1.0],metallic:0.56,roughness:0.58,
  boxes:[
   {min:[-0.22,0.06,-0.07],max:[0.16,0.2,0.07]},
   {min:[0.16,0.11,-0.03],max:[0.22,0.22,0.03]},
   {min:[-0.16,0,-0.05],max:[0.04,0.08,0.05]}
  ]
 }
});

const TEXTURE_PROFILES_V182=Object.freeze({
 'hh-bulkhead-5m':'uscm_hull',
 'uscm-airlock-door':'hazard_yellow',
 'vesta6-crt-console':'crt_green',
 'm314-motion-tracker':'crt_green',
 'uscm-cargo-crate':'uscm_hull',
 'm41a-pulse-rifle':'uscm_hull',
 'ua571c-sentry-gun':'uscm_hull',
 'm240-incinerator':'uscm_hull',
 'uscm-cryotube':'med_white',
 'medpod-720i':'med_white',
 'ovomorph-egg':'bio_organic',
 'ud4l-cheyenne-hull':'uscm_hull',
 'm577-apc-hull':'uscm_hull',
 'p5000-power-loader':'hazard_yellow',
 'seegson-rewire-panel':'seegson_amber',
 // V184 additions (15 new canonical assets -> 30 total)
 'uss-sulaco-conestoga':'uscm_hull',
 'uscss-nostromo-tug':'uscm_hull',
 'narcissus-shuttle':'med_white',
 'usm-auriga-hull':'uscm_hull',
 'uss-otago-hull':'uscm_hull',
 'working-joe-frame':'seegson_amber',
 'facehugger-xx121':'bio_organic',
 'queen-xx121':'bio_organic',
 'm56-smartgun':'uscm_hull',
 'm37a2-shotgun':'uscm_hull',
 'sevastopol-airlock':'seegson_amber',
 'atmospheric-processor':'hazard_yellow',
 'muthur-interface-core':'crt_green',
 'engineer-juggernaut-urn':'bio_organic',
 'arc-welder-torch':'hazard_yellow'
});

function appendBoxGeometry(positions,normals,uvs,indices,{min,max}){
 const [x0,y0,z0]=min,[x1,y1,z1]=max;
 const faces=[
  {n:[0,0,1],v:[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]},
  {n:[0,0,-1],v:[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]]},
  {n:[1,0,0],v:[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]]},
  {n:[-1,0,0],v:[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]},
  {n:[0,1,0],v:[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]},
  {n:[0,-1,0],v:[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]}
 ];
 const faceUv=[[0,0],[1,0],[1,1],[0,1]];
 for(const f of faces){
  const base=positions.length/3;
  for(let k=0;k<4;k++){positions.push(...f.v[k]);normals.push(...f.n);uvs.push(...faceUv[k]);}
  indices.push(base,base+1,base+2,base,base+2,base+3);
 }
}

export const LOD_LEVELS=Object.freeze([0,1,2]);
export const GLTF_ANIMATION_CYCLES=Object.freeze(['marine_walk','xeno_climb','airlock_hydraulic','turret_sweep']);
export const ARTICULATED_RIG_CYCLES_V190=Object.freeze(['marine_walk','xeno_climb','airlock_hydraulic','turret_sweep','p5000_lift']);
export const ICONIC_HIGH_DETAIL_IDS_V190=Object.freeze([
 'ud4l-cheyenne-hull','m577-apc-hull','p5000-power-loader','m41a-pulse-rifle','m56-smartgun',
 'ua571c-sentry-gun','m314-motion-tracker','uss-sulaco-conestoga','queen-xx121','working-joe-frame'
]);

export const ARTICULATED_SKELETON_SPECS_V190=Object.freeze({
 'p5000-power-loader':{
  defaultCycle:'p5000_lift',
  nodes:[
   {name:'root',children:[1]},
   {name:'pelvis_frame',mesh:0,children:[2,3]},
   {name:'arm_left',translation:[-0.68,2.0,0]},
   {name:'arm_right',translation:[0.68,2.0,0]}
  ],
  animatedNodeIndices:[2,3]
 },
 'queen-xx121':{
  defaultCycle:'xeno_climb',
  nodes:[
   {name:'root',children:[1]},
   {name:'thorax_core',mesh:0,children:[2,3,4]},
   {name:'head_crest',translation:[0,3.5,0.4]},
   {name:'tail_whip',translation:[0,1.4,-0.8]},
   {name:'inner_arms',translation:[0,2.4,0.6]}
  ],
  animatedNodeIndices:[2,3]
 },
 'uscm-airlock-door':{
  defaultCycle:'airlock_hydraulic',
  nodes:[
   {name:'root',children:[1,2,3]},
   {name:'frame_lock',mesh:0},
   {name:'leaf_left',translation:[-0.5,0,0]},
   {name:'leaf_right',translation:[0.5,0,0]}
  ],
  animatedNodeIndices:[2,3]
 },
 'sevastopol-airlock':{
  defaultCycle:'airlock_hydraulic',
  nodes:[
   {name:'root',children:[1,2,3]},
   {name:'seegson_frame',mesh:0},
   {name:'leaf_left',translation:[-0.6,0,0]},
   {name:'leaf_right',translation:[0.6,0,0]}
  ],
  animatedNodeIndices:[2,3]
 },
 'ua571c-sentry-gun':{
  defaultCycle:'turret_sweep',
  nodes:[
   {name:'root',children:[1]},
   {name:'tripod_base',mesh:0,children:[2]},
   {name:'head_swivel',translation:[0,0.95,0],children:[3]},
   {name:'barrel_muzzle',translation:[0,0.18,0.35]}
  ],
  animatedNodeIndices:[2]
 },
 'working-joe-frame':{
  defaultCycle:'marine_walk',
  nodes:[
   {name:'root',children:[1]},
   {name:'torso_coverall',mesh:0,children:[2,3,4]},
   {name:'head_latex',translation:[0,1.62,0]},
   {name:'arm_left',translation:[-0.27,1.42,0]},
   {name:'arm_right',translation:[0.27,1.42,0]}
  ],
  animatedNodeIndices:[3,4]
 }
});

function selectLodBoxes(boxes,lod){
 if(lod===0)return boxes;
 if(lod===1)return boxes.slice(0,Math.max(1,Math.ceil(boxes.length/2)));
 // LOD2: single silhouette bounding box (12 tris minimum)
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const b of boxes){
  for(let a=0;a<3;a++){min[a]=Math.min(min[a],b.min[a]);max[a]=Math.max(max[a],b.max[a]);}
 }
 return [{min,max}];
}

function animationKeyframesFor(cycle){
 if(cycle==='airlock_hydraulic')return {path:'translation',type:'VEC3',values:new Float32Array([0,0,0, 0.9,0,0, 0,0,0])};
 if(cycle==='turret_sweep')return {path:'rotation',type:'VEC4',values:new Float32Array([0,-0.3827,0,0.9239, 0,0.3827,0,0.9239, 0,-0.3827,0,0.9239])};
 if(cycle==='p5000_lift')return {path:'rotation',type:'VEC4',values:new Float32Array([0,0,0,1, -0.2588,0,0,0.9659, 0,0,0,1])};
 if(cycle==='xeno_climb')return {path:'translation',type:'VEC3',values:new Float32Array([0,0,0, 0,1.4,0.6, 0,2.6,0])};
 return {path:'translation',type:'VEC3',values:new Float32Array([0,0,0, 0,0.12,0.45, 0,0,0.9])};
}

export function buildCanonicalGlbAsset(assetId,{weathering='none',lod=0,animation=null,rigged=false}={}){
 const spec=CANONICAL_ASSET_SPECS_V184[assetId];
 if(!spec)throw Error('Unknown canonical asset id: '+assetId);
 if(!LOD_LEVELS.includes(lod))throw Error('Invalid LOD level: '+lod);
 const rigSpec=rigged?ARTICULATED_SKELETON_SPECS_V190[assetId]??null:null;
 const activeAnim=animation??(rigSpec?rigSpec.defaultCycle:null);
 if(activeAnim!==null&&!ARTICULATED_RIG_CYCLES_V190.includes(activeAnim))throw Error('Invalid glTF animation cycle: '+activeAnim);
 const textureProfile=TEXTURE_PROFILES_V182[assetId]??'uscm_hull';
 const boxes=selectLodBoxes(spec.boxes,lod);
 const posArr=[],normArr=[],uvArr=[],idxArr=[];
 for(const b of boxes)appendBoxGeometry(posArr,normArr,uvArr,idxArr,b);
 const triCount=idxArr.length/3;
 if(triCount>V06_MAX_TRIS_PROP)throw Error('Asset exceeds V06 prop triangle budget');
 const posF32=new Float32Array(posArr);
 const normF32=new Float32Array(normArr);
 const idxU16=new Uint16Array(idxArr);
 const uvF32=new Float32Array(uvArr);
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<posF32.length;i+=3){
  for(let a=0;a<3;a++){min[a]=Math.min(min[a],posF32[i+a]);max[a]=Math.max(max[a],posF32[i+a]);}
 }
 const posBytes=posF32.byteLength,normBytes=normF32.byteLength,idxBytes=idxU16.byteLength,uvBytes=uvF32.byteLength;
 const uvOffset=(posBytes+normBytes+idxBytes+3)&~3;
 let rawBinLen=uvOffset+uvBytes;

 // Optional glTF 2.0 keyframe buffers (bufferView 4=times, bufferView 5=values) preserving accessor[2]=INDICES
 let animTimeOffset=0,animValOffset=0,animTimes=null,animSpec=null;
 if(activeAnim){
  animTimes=new Float32Array([0,0.5,1.0]);
  animSpec=animationKeyframesFor(activeAnim);
  animTimeOffset=(rawBinLen+3)&~3;
  animValOffset=(animTimeOffset+animTimes.byteLength+3)&~3;
  rawBinLen=animValOffset+animSpec.values.byteLength;
 }
 const paddedBinLen=(rawBinLen+3)&~3;
 const binBuf=new Uint8Array(paddedBinLen);
 binBuf.set(new Uint8Array(posF32.buffer),0);
 binBuf.set(new Uint8Array(normF32.buffer),posBytes);
 binBuf.set(new Uint8Array(idxU16.buffer),posBytes+normBytes);
 binBuf.set(new Uint8Array(uvF32.buffer),uvOffset);
 if(activeAnim){
  binBuf.set(new Uint8Array(animTimes.buffer),animTimeOffset);
  binBuf.set(new Uint8Array(animSpec.values.buffer),animValOffset);
 }

 const bufferViews=[
  {buffer:0,byteOffset:0,byteLength:posBytes,target:34962},
  {buffer:0,byteOffset:posBytes,byteLength:normBytes,target:34962},
  {buffer:0,byteOffset:posBytes+normBytes,byteLength:idxBytes,target:34963},
  {buffer:0,byteOffset:uvOffset,byteLength:uvBytes,target:34962}
 ];
 const accessors=[
  {bufferView:0,componentType:5126,count:posF32.length/3,type:'VEC3',min,max},
  {bufferView:1,componentType:5126,count:normF32.length/3,type:'VEC3'},
  {bufferView:2,componentType:5123,count:idxU16.length,type:'SCALAR'},
  {bufferView:3,componentType:5126,count:uvF32.length/2,type:'VEC2'}
 ];
 const nodes=rigSpec
  ?rigSpec.nodes.map(nd=>({...nd}))
  :activeAnim
   ?[{name:spec.id+'-root',children:[1]},{name:spec.id+'-joint',mesh:0}]
   :[{name:spec.id,mesh:0}];
 const gltf={
  asset:{version:'2.0',generator:'USCM-SPEE-V190-GLB-Builder',extras:{assetId:spec.id,fidelity:spec.fidelity,sizeM:spec.sizeM,textureProfile,weathering,lod,animationName:activeAnim,rigged:Boolean(rigSpec)}},
  scene:0,
  scenes:[{name:spec.name,nodes:[0]}],
  nodes,
  materials:[{name:spec.id+'-mat',pbrMetallicRoughness:{baseColorFactor:spec.baseColor,metallicFactor:spec.metallic,roughnessFactor:spec.roughness}}],
  meshes:[{name:spec.id+'-mesh',primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:3},indices:2,material:0}]}],
  buffers:[{byteLength:paddedBinLen}],
  bufferViews,
  accessors
 };
 if(activeAnim){
  bufferViews.push(
   {buffer:0,byteOffset:animTimeOffset,byteLength:animTimes.byteLength},
   {buffer:0,byteOffset:animValOffset,byteLength:animSpec.values.byteLength}
  );
  accessors.push(
   {bufferView:4,componentType:5126,count:3,type:'SCALAR',min:[0],max:[1]},
   {bufferView:5,componentType:5126,count:3,type:animSpec.type}
  );
  const targetNodes=rigSpec?rigSpec.animatedNodeIndices:[1];
  gltf.animations=[{
   name:activeAnim,
   channels:targetNodes.map(nodeIdx=>({sampler:0,target:{node:nodeIdx,path:animSpec.path}})),
   samplers:[{input:4,interpolation:'LINEAR',output:5}]
  }];
 }

 const jsonRaw=new TextEncoder().encode(JSON.stringify(gltf));
 const paddedJsonLen=(jsonRaw.length+3)&~3;
 const jsonBuf=new Uint8Array(paddedJsonLen);
 jsonBuf.set(jsonRaw);
 jsonBuf.fill(0x20,jsonRaw.length); // glTF 2.0 spec requires 0x20 space padding on JSON chunk

 const totalLen=12+8+paddedJsonLen+8+paddedBinLen;
 const out=new Uint8Array(totalLen);
 const dv=new DataView(out.buffer);
 dv.setUint32(0,GLB_MAGIC,true);
 dv.setUint32(4,GLB_VERSION,true);
 dv.setUint32(8,totalLen,true);
 dv.setUint32(12,paddedJsonLen,true);
 dv.setUint32(16,0x4E4F534A,true); // "JSON"
 out.set(jsonBuf,20);
 const binHeaderOffset=20+paddedJsonLen;
 dv.setUint32(binHeaderOffset,paddedBinLen,true);
 dv.setUint32(binHeaderOffset+4,0x004E4942,true); // "BIN\0"
 out.set(binBuf,binHeaderOffset+8);
 return {bytes:out,triangles:triCount,vertices:posF32.length/3,bounds:{min,max},textureProfile,weathering,lod,animation:activeAnim,rigged:Boolean(rigSpec),gltf};
}

export function validateGlbBinary(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength<28)throw Error('Invalid GLB buffer');
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const magic=dv.getUint32(0,true),version=dv.getUint32(4,true),length=dv.getUint32(8,true);
 if(magic!==GLB_MAGIC||version!==GLB_VERSION||length!==bytes.byteLength)throw Error('Invalid GLB header');
 const jsonLen=dv.getUint32(12,true),jsonType=dv.getUint32(16,true);
 if(jsonType!==0x4E4F534A||jsonLen%4!==0)throw Error('Invalid GLB JSON chunk');
 const json=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLen)).trim());
 const binOff=20+jsonLen;
 const binLen=dv.getUint32(binOff,true),binType=dv.getUint32(binOff+4,true);
 if(binType!==0x004E4942||binLen%4!==0||binOff+8+binLen!==length)throw Error('Invalid GLB BIN chunk');
 return {
  ok:true,version,byteLength:length,
  assetId:json.asset?.extras?.assetId??null,
  textureProfile:json.asset?.extras?.textureProfile??null,
  weathering:json.asset?.extras?.weathering??'none',
  lod:json.asset?.extras?.lod??0,
  rigged:Boolean(json.asset?.extras?.rigged),
  hasAnimation:Array.isArray(json.animations)&&json.animations.length>0,
  animationName:json.animations?.[0]?.name??null,
  animationChannelCount:json.animations?.[0]?.channels?.length??0,
  nodeCount:json.nodes?.length??0,
  hasUv:json.meshes?.[0]?.primitives?.[0]?.attributes?.TEXCOORD_0!==undefined,
  triangles:(json.accessors?.[2]?.count??0)/3,
  bounds:{min:json.accessors?.[0]?.min,max:json.accessors?.[0]?.max}
 };
}


