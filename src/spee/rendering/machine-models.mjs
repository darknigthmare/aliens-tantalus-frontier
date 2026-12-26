// V195 — Vehicles, sentry, loader and weapons read from the model files of tools/spee-assets.
// Each file holds named parts whose origin is their pivot; an instance is a group of those parts, all facing +Z.
import {enhance} from './surface-maps.mjs';
let T=null;const lib={},mats=new Map();
export const machineReady=id=>Boolean(lib[id]);
export async function loadMachines(three,{parse,urls}){T=three;await Promise.all(Object.entries(urls).map(async([id,u])=>{try{const {scene}=await parse(u);const parts=[];
 for(const n of scene.children){const pos=n.position.clone();n.position.set(0,0,0);n.updateMatrixWorld(true);const meshes=[];n.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);meshes.push({geo:g,slot:o.material.name.replace(/\.\d+$/,'')});});parts.push({name:n.name.replace(/\.\d+$/,''),pos,meshes});}
 lib[id]={parts};}catch{/* that object keeps its built-in shape */}}));}
// slot: [colour, roughness, metalness, surface]
const BASE={hull:[0x565b48,.72,.22,'vehicle'],hull2:[0x4a4f40,.74,.22,'vehicle'],dark:[0x1f221e,.72,.3,'vehicle'],gun:[0x17191b,.42,.72,'arms'],rubber:[0x121211,.95,0,'tyre'],steel:[0x85898a,.38,.82,'arms'],glass:[0x0b1216,.06,.85,null],red:[0x8a2318,.6,.05,'vehicle'],yellow:[0xc08a1c,.6,.1,'vehicle'],white:[0xc9c7bb,.7,0,'vehicle'],brass:[0x9a7430,.32,.9,'arms'],interior:[0x3a3d38,.8,.2,'vehicle'],web:[0x3b3a2c,.95,0,'cloth'],lamp:[0xffffff,.4,0,null,0xf2f6ff,2.4]};
const LOOK={p5000:{hull2:[0xb98a1e,.6,.12,'vehicle'],yellow:[0xc4931f,.58,.12,'vehicle'],lamp:[0xffffff,.4,0,null,0xffa020,2]},ud4l:{hull:[0x55584a,.74,.18,'vehicle'],hull2:[0x474b3e,.74,.2,'vehicle']},ua571c:{hull:[0x5d6152,.62,.3,'arms'],hull2:[0x4c5145,.62,.3,'arms']}};
function material(id,slot,over){const s=over?.[slot]??LOOK[id]?.[slot]??BASE[slot]??BASE.dark,k=s.join();let m=mats.get(k);if(!m){m=new T.MeshStandardMaterial({color:s[0],roughness:s[1],metalness:s[2],vertexColors:true,emissive:s[4]??0,emissiveIntensity:s[5]??0});if(s[3])enhance(m,s[3]);mats.set(k,m);}return m;}
export function buildMachine(id,over=null,shadow=true){const root=new T.Group();root.name=id;for(const p of lib[id].parts){const g=new T.Group();g.name=p.name;g.position.copy(p.pos);for(const q of p.meshes){const m=new T.Mesh(q.geo,material(id,q.slot,over));m.castShadow=shadow;m.receiveShadow=true;g.add(m);}root.add(g);}return root;}
