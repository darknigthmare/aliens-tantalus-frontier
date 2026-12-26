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
   {min:[-0.14,0,-0.07],max:[0.14,0.14,0.07]},
   {min:[-0.05,0.14,-0.06],max:[0.13,0.22,0.05]}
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
   {min:[-0.3475,0.09,-0.04],max:[0.3475,0.24,0.04]},
   {min:[-0.08,0,-0.032],max:[0.14,0.11,0.032]},
   {min:[0.14,0.13,-0.025],max:[0.3475,0.19,0.025]}
  ]
 },
 'ua571c-sentry-gun':{
  id:'ua571c-sentry-gun',name:'Tourelle automatique UA 571-C',fidelity:'1TO1_DERIVED',
  sizeM:[0.85,1.35,0.9],baseColor:[0.32,0.38,0.29,1.0],metallic:0.6,roughness:0.55,
  boxes:[
   {min:[-0.425,0,-0.45],max:[0.425,0.14,0.45]},
   {min:[-0.12,0.14,-0.12],max:[0.12,0.95,0.12]},
   {min:[-0.22,0.95,-0.32],max:[0.22,1.35,0.35]},
   {min:[-0.06,1.08,0.35],max:[0.06,1.22,0.45]}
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
   {min:[-2.6,0,-12.59],max:[2.6,4.2,12.59]},
   {min:[-6.295,1.8,-4.5],max:[6.295,3.2,2.5]},
   {min:[-1.8,4.2,-8.0],max:[1.8,6.05,3.5]}
  ]
 },
 'm577-apc-hull':{
  id:'m577-apc-hull',name:'Véhicule blindé M577 APC',fidelity:'1TO1_DERIVED',
  sizeM:[3.8,2.86,8.58],baseColor:[0.27,0.33,0.28,1.0],metallic:0.58,roughness:0.64,
  boxes:[
   {min:[-1.9,0.4,-4.29],max:[1.9,2.35,4.29]},
   {min:[-1.9,0,-3.4],max:[1.9,1.1,-1.8]},
   {min:[-1.9,0,1.8],max:[1.9,1.1,3.4]},
   {min:[-0.9,2.35,-1.2],max:[0.9,2.86,1.4]}
  ]
 },
 'p5000-power-loader':{
  id:'p5000-power-loader',name:'Exosquelette Caterpillar P-5000 Power Loader',fidelity:'1TO1_DERIVED',
  sizeM:[1.6,2.85,1.55],baseColor:[0.86,0.68,0.14,1.0],metallic:0.48,roughness:0.54,
  boxes:[
   {min:[-0.65,0,-0.45],max:[-0.2,1.25,0.45]},
   {min:[0.2,0,-0.45],max:[0.65,1.25,0.45]},
   {min:[-0.62,1.25,-0.775],max:[0.62,2.85,0.45]},
   {min:[-0.8,1.35,-0.25],max:[-0.58,2.15,0.775]},
   {min:[0.58,1.35,-0.25],max:[0.8,2.15,0.775]}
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
   {min:[-18,0,-192.5],max:[18,44,192.5]},
   {min:[-25,14,-110],max:[25,38,90]},
   {min:[-11,44,-145],max:[11,65,-20]},
   {min:[-8,22,120],max:[8,56,192.5]}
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
   {min:[-0.22,0,-0.14],max:[-0.04,0.88,0.14]},
   {min:[0.04,0,-0.14],max:[0.22,0.88,0.14]},
   {min:[-0.31,0.88,-0.19],max:[0.31,1.56,0.19]},
   {min:[-0.12,1.56,-0.13],max:[0.12,1.86,0.13]}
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
   {min:[-0.85,0,-0.6],max:[0.85,1.8,0.6]},
   {min:[-1.05,1.8,-0.85],max:[1.05,3.4,0.95]},
   {min:[-1.3,3.2,-1.5],max:[1.3,4.5,1.4]},
   {min:[-0.25,0.6,-2.8],max:[0.25,1.5,-0.6]}
  ]
 },
 'm56-smartgun':{
  id:'m56-smartgun',name:'Mitrailleuse lourde M56 Smartgun',fidelity:'1TO1_DERIVED',
  sizeM:[1.22,0.34,0.24],baseColor:[0.26,0.3,0.25,1.0],metallic:0.65,roughness:0.52,
  boxes:[
   {min:[-0.61,0.1,-0.08],max:[0.61,0.3,0.08]},
   {min:[-0.32,0,-0.12],max:[0.12,0.14,0.12]},
   {min:[0.18,0.22,-0.06],max:[0.61,0.34,0.06]}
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
 if(cycle==='xeno_climb')return {path:'translation',type:'VEC3',values:new Float32Array([0,0,0, 0,1.4,0.6, 0,2.6,0])};
 return {path:'translation',type:'VEC3',values:new Float32Array([0,0,0, 0,0.12,0.45, 0,0,0.9])};
}

export function buildCanonicalGlbAsset(assetId,{weathering='none',lod=0,animation=null}={}){
 const spec=CANONICAL_ASSET_SPECS_V184[assetId];
 if(!spec)throw Error('Unknown canonical asset id: '+assetId);
 if(!LOD_LEVELS.includes(lod))throw Error('Invalid LOD level: '+lod);
 if(animation!==null&&!GLTF_ANIMATION_CYCLES.includes(animation))throw Error('Invalid glTF animation cycle: '+animation);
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
 if(animation){
  animTimes=new Float32Array([0,0.5,1.0]);
  animSpec=animationKeyframesFor(animation);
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
 if(animation){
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
 const nodes=animation?[{name:spec.id+'-root',children:[1]},{name:spec.id+'-joint',mesh:0}]:[{name:spec.id,mesh:0}];
 const gltf={
  asset:{version:'2.0',generator:'USCM-SPEE-V186-GLB-Builder',extras:{assetId:spec.id,fidelity:spec.fidelity,sizeM:spec.sizeM,textureProfile,weathering,lod,animationName:animation}},
  scene:0,
  scenes:[{name:spec.name,nodes:[0]}],
  nodes,
  materials:[{name:spec.id+'-mat',pbrMetallicRoughness:{baseColorFactor:spec.baseColor,metallicFactor:spec.metallic,roughnessFactor:spec.roughness}}],
  meshes:[{name:spec.id+'-mesh',primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:3},indices:2,material:0}]}],
  buffers:[{byteLength:paddedBinLen}],
  bufferViews,
  accessors
 };
 if(animation){
  bufferViews.push(
   {buffer:0,byteOffset:animTimeOffset,byteLength:animTimes.byteLength},
   {buffer:0,byteOffset:animValOffset,byteLength:animSpec.values.byteLength}
  );
  accessors.push(
   {bufferView:4,componentType:5126,count:3,type:'SCALAR',min:[0],max:[1]},
   {bufferView:5,componentType:5126,count:3,type:animSpec.type}
  );
  gltf.animations=[{
   name:animation,
   channels:[{sampler:0,target:{node:1,path:animSpec.path}}],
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
 return {bytes:out,triangles:triCount,vertices:posF32.length/3,bounds:{min,max},textureProfile,weathering,lod,animation,gltf};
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
  hasAnimation:Array.isArray(json.animations)&&json.animations.length>0,
  animationName:json.animations?.[0]?.name??null,
  nodeCount:json.nodes?.length??0,
  hasUv:json.meshes?.[0]?.primitives?.[0]?.attributes?.TEXCOORD_0!==undefined,
  triangles:(json.accessors?.[2]?.count??0)/3,
  bounds:{min:json.accessors?.[0]?.min,max:json.accessors?.[0]?.max}
 };
}


