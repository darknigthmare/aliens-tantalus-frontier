import {machineReady,buildMachine} from './machine-models.mjs';
// Aliens1986 hand prop, not the colony workshop cart. Photo-derived reconstruction, metre scale.
export function buildHandWelder(T){
 let g;const own=[];
 if(machineReady('uscm_hand_welder'))g=buildMachine('uscm_hand_welder',{hull:[0x635845,.62,.35,'arms'],hull2:[0x474133,.65,.3,'arms'],brass:[0x776a4b,.56,.7,'arms'],glass:[0x293329,.22,.1,null,0,0,.4]});
 else{g=new T.Group();const m=new T.MeshStandardMaterial({color:0x635845,roughness:.65,metalness:.4}),d=new T.MeshStandardMaterial({color:0x25292a,roughness:.4,metalness:.7});own.push(m,d);const add=(geo,mat,x,y,z)=>{own.push(geo);const q=new T.Mesh(geo,mat);q.position.set(x,y,z);g.add(q);};add(new T.CylinderGeometry(.017,.015,.15,18),m,0,-.018,0);const n=new T.CylinderGeometry(.009,.015,.065,18);n.rotateX(Math.PI/2);add(n,d,0,.066,.032);add(new T.BoxGeometry(.05,.072,.012),m,0,.124,-.012);}
 g.name='uscm_hand_welder';g.userData={grip:g.getObjectByName('grip_anchor')?.position.toArray()??[0,-.04449,0],fore:[.02,-.04,0],muzzle:g.getObjectByName('muzzle')?.position.toArray()??[0,.06618,.06502],pistol:true,single:true,tool:true,top:.16,dispose:()=>own.forEach(o=>o.dispose())};return g;
}
