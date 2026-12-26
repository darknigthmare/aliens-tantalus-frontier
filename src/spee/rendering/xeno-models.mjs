// V197 — The xenomorph family: one skinned mesh per caste, moved by the same joints as the built-in shapes.
import {enhance} from './surface-maps.mjs';
let T=null;const lib={},mats=new Map();
export const xenoReady=kind=>Boolean(lib[kind]);
export async function loadXenos(three,{parse,urls}){T=three;await Promise.all(Object.entries(urls).map(async([id,u])=>{try{const {scene}=await parse(u);let rig=null;const parts=[];
 scene.traverse(o=>{if(o.userData.rig)rig=JSON.parse(o.userData.rig);if(!o.isSkinnedMesh)return;const g=o.geometry,names=o.skeleton.bones.map(b=>b.name);g.deleteAttribute('normal');g.computeVertexNormals();parts.push({geo:g,slot:o.material.name.replace(/\.\d+$/,''),names});});
 for(const q of parts)if(q.slot.endsWith('~')){const near=parts.find(p=>p.slot===q.slot.slice(0,-1)&&!p.far);if(!near)continue;const f=near.geo.clone();f.setIndex(q.geo.index);near.far=f;}
 const rest={},inv={};for(const [n,m] of Object.entries(rig.bones)){rest[n]=new T.Matrix4().fromArray(m);inv[n]=rest[n].clone().invert();}
 lib[id]={parts:parts.filter(q=>!q.slot.endsWith('~')),rest,inv,rig};}catch{/* that caste keeps its built-in shape */}}));}
// slot: [colour, roughness, metalness, surface]
const BASE={shell:[0x2b3031,.34,.35,'chitin'],dome:[0x1b1f21,.16,.38,'dome'],dark:[0x181b1c,.42,.3,'chitin'],bone:[0x555c5a,.38,.25,'chitin'],tooth:[0xcfd4d0,.16,.65,null],gum:[0x3a2826,.22,.05,null],tendon:[0x8b7d6c,.3,0,null],hug:[0xc2a27c,.46,0,'flesh'],hugd:[0x94714f,.5,0,'flesh'],glass:[0x0e1315,.07,.1,null,.5],skull:[0x7d7a68,.5,.05,'chitin'],plate:[0x4a2f1e,.42,.2,'chitin'],skin:[0xa8a29a,.34,0,'flesh'],egg:[0x6c6650,.36,0,'flesh'],flesh:[0x8a4a3c,.24,0,'flesh']};
const LOOK={chestburster:{hug:[0xcdae92,.32,0,'flesh'],hugd:[0x9a6d55,.36,0,'flesh']},runner:{shell:[0x5a3a28,.38,.2,'chitin'],dome:[0x6b4128,.2,.2,'dome'],dark:[0x352219,.45,.2,'chitin'],bone:[0x7a573d,.42,.12,'chitin']},queen:{shell:[0x232a2e,.3,.42,'chitin'],dome:[0x1a2126,.24,.42,'dome']},bigchap:{shell:[0x2a2d2b,.28,.4,'chitin'],dark:[0x141716,.36,.35,'chitin'],bone:[0x4d5048,.34,.3,'chitin']},crusher:{shell:[0x2f2922,.4,.25,'chitin'],bone:[0x5b4a38,.42,.15,'chitin'],dark:[0x1b1815,.45,.25,'chitin']},predalien:{shell:[0x4a4333,.42,.16,'chitin'],bone:[0x7b6e52,.44,.1,'chitin'],dark:[0x26231b,.46,.2,'chitin'],dome:[0x3c3728,.36,.22,'chitin']},praetorian:{shell:[0x272c2d,.32,.4,'chitin']}};
function material(kind,slot){const s=LOOK[kind]?.[slot]??BASE[slot]??BASE.dark,k=s.join();let m=mats.get(k);if(!m){m=new T.MeshStandardMaterial({color:s[0],roughness:s[1],metalness:s[2],vertexColors:true,transparent:s[4]!==undefined,opacity:s[4]??1,depthWrite:s[4]===undefined});if(s[3])enhance(m,s[3]);mats.set(k,m);}return m;}
// Joints named after the file's bones, all children of `body`, and one skin over them.
function skinOver(kind,body){
 const L=lib[kind],q=new T.Quaternion(),s=new T.Vector3(),g=(n,parent=body)=>{const o=new T.Group();if(parent===body)L.rest[n].decompose(o.position,o.quaternion,s);parent.add(o);o.name=n;return o;},map={};
 for(const n of Object.keys(L.rest))if(n!=='jaw'&&n!=='tongue')map[n]=g(n);
 if(L.rest.jaw){map.jaw=g('jaw',map.head);map.jaw.position.set(0,-.025,.08);map.tongue=g('tongue',map.jaw);map.tongue.position.set(0,.012,0);}
 const lods=[];for(const p of L.parts){const m=new T.SkinnedMesh(p.geo,material(kind,p.slot));m.bind(new T.Skeleton(p.names.map(n=>map[n]),p.names.map(n=>L.inv[n])),new T.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;body.add(m);if(p.far)lods.push([m,p.geo,p.far]);}
 return {map,L,far:false,detail(far){if(far===this.far)return;this.far=far;for(const [m,a,b] of lods)m.geometry=far?b:a;}};
}
export function buildBroodModel(kind,body){const {map}=skinOver(kind,body);return n=>Object.keys(map).filter(k=>k.startsWith(n)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(k=>map[k]);}
export function buildXenoModel(kind,body){
 const skin=skinOver(kind,body),{map,L}=skin;
 const [ua,fa]=L.rig.arm,[th,sh]=L.rig.leg,side=k=>['R','L'].map(k);
 const h={hip:map.hip,chest:map.chest,head:map.head,jaw:map.jaw,tongue:map.tongue,belly:[0,1,2,3].map(i=>map['belly'+i]),neck:[0,1,2].map(i=>map['neck'+i]),arms:side(q=>({a:map['up'+q],b:map['fore'+q],la:ua,lb:fa})),legs:side(q=>({a:map['thigh'+q],b:map['shin'+q],m:map['meta'+q],f:map['foot'+q],la:th,lb:sh})),inner:kind==='queen'?side(q=>({a:map['iup'+q],b:map['ifore'+q],la:.2,lb:.22})):[],tail:Array.from({length:13},(_,i)=>map['tail'+i]),sculpted:true,far:false,detail(far){skin.detail(far);h.far=far;}};
 return h;
}
