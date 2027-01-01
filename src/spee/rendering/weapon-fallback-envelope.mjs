// Shape remains an approximation. These metre envelopes are measured from the shipped
// game GLBs, not surveyed film dimensions or a certification of the weapon variant.
const envelopes={"m41a_pulse_rifle":{"min":[-0.036000002175569534,-0.16227971129852092,-0.19666243805812061],"max":[0.03140000253915787,0.1202252635366503,0.5223846083645524],"sourceSha256":"4da1e0a300bf08f102a27999611c4c178958740892052de5497d770360328a5b"},"m56_smartgun":{"min":[-0.07747600227594376,-0.21977885451123635,-0.06966522882022806],"max":[0.18585632555186749,0.06560330207691642,1.1511941313348897],"sourceSha256":"246179e8e8b9aff426a3e57cdcdbad9fe93d295d7d1e0d4d958854e884f7c023"},"m37a2_shotgun":{"min":[-0.022199999541044235,-0.11874514237906898,-0.07416002711451049],"max":[0.022199999541044235,0.0790207218662094,0.5745600733979074],"sourceSha256":"57ba0a081162bc121d07c2ca7bb764a007fad56916a031cac884d869ec3d64ff"},"m240_incinerator":{"min":[-0.0495690256357193,-0.3397600332063049,-0.13937603589265177],"max":[0.0495690256357193,0.15055807093735285,0.6512756828944278],"sourceSha256":"a199ed7aee34161fe7083a590b6a091a16cc93a7baf11bce543ba5cdc2892829"},"m4a3_service_pistol":{"min":[-0.01679999940097332,-0.08420000524225513,-0.052135630395307817],"max":[0.01679999940097332,0.04499999944674592,0.14140002370846536],"sourceSha256":"cecafa189d64200c50471880f68d14a313d5577f86e7d0ad399535f21f3b5af6"},"vp70_pistol":{"min":[-0.015000000596046448,-0.10421353287305506,-0.05239200113335954],"max":[0.015000000596046448,0.04624206915037759,0.15198404449943287],"sourceSha256":"318faf05b37bfb9e73317e2318c80cfc60fc5b48a1d60569fb5668fa60777944"},"m83_sadar":{"min":[-0.05950569361448288,-0.1120000532705427,-0.30000004645115647],"max":[0.09300000220537186,0.18400001634633317,0.5560000371351776],"sourceSha256":"a975db433913c1c228487a26bf8d2eb2ad835e9a8d4023cdd993ef768a917253"}};
for(const q of Object.values(envelopes)){Object.freeze(q.min);Object.freeze(q.max);Object.freeze(q);}Object.freeze(envelopes);
export const WEAPON_FALLBACK_ENVELOPES=envelopes;
export function fitWeaponFallback(T,g,id){
 const target=envelopes[id];if(!target||g.userData.envelopeSourceSha256===target.sourceSha256)return g;
 g.updateMatrixWorld(true);const box=new T.Box3().setFromObject(g),size=box.getSize(new T.Vector3()),rootMatrix=g.matrixWorld.clone();
 if(!size.toArray().every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid fallback envelope: '+id);
 const scale=target.max.map((v,i)=>(v-target.min[i])/size.getComponent(i)),matrix=new T.Matrix4().makeScale(...scale);
 matrix.setPosition(...target.min.map((v,i)=>v-box.min.getComponent(i)*scale[i]));const point=p=>new T.Vector3(...p).applyMatrix4(rootMatrix).applyMatrix4(matrix).toArray(),owned=[];
 // Keep every group and marker: only bake each mesh into its recalibrated parent frame.
 const nodes=[],origins=new Map([[g,new T.Vector3()]]);
 g.traverse(o=>{if(o===g)return;const origin=new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(matrix);origins.set(o,origin);nodes.push({o,origin,old:o.matrixWorld.clone()});});
 g.position.set(0,0,0);g.quaternion.identity();g.scale.set(1,1,1);
 for(const {o,origin,old}of nodes){
  o.position.copy(origin).sub(origins.get(o.parent));o.quaternion.identity();o.scale.set(1,1,1);
  if(o.isMesh){const geometry=new T.BufferGeometry().copy(o.geometry).applyMatrix4(matrix.clone().multiply(old)).translate(-origin.x,-origin.y,-origin.z);owned.push(geometry);o.geometry=geometry;}
 }

 const u=g.userData;for(const key of ['grip','fore','muzzle','glMuzzle','butt'])if(u[key])u[key]=point(u[key]);
 if(!u.grip)u.grip=point([0,-.045,-.005]);
 if(u.led){const led=u.led;u.led=[...point(led.slice(0,3)),led[3]*scale[led[5]?2:0],led[4]*scale[1],...led.slice(5)];}
 g.updateMatrixWorld(true);u.top=new T.Box3().setFromObject(g).max.y;if(id==='m37a2_shotgun')u.stockless=true;u.shapeStatus='APPROXIMATE_FALLBACK';u.envelopeSourceSha256=target.sourceSha256;
 let disposed=false;u.dispose=()=>{if(disposed)return;disposed=true;for(const geo of owned)geo.dispose();};return g;
}

// The base was baked into private buffers above. Fitted readouts, dummy
// cartridges and the smartgun linkage come from a shared primitive library.
// Give the fallback instance its own copies as well, even when the main GLB
// arrives and replaces it during the same sortie.
export function ownFallbackParts(T,g){
 if(g.userData.shapeStatus!=='APPROXIMATE_FALLBACK')return null;
 const original=new WeakSet();
 g.traverse(n=>{if(n.isMesh)original.add(n);});
 return ()=>{
  const added=new Map(),release=g.userData.dispose;
  g.traverse(n=>{
   if(!n.isMesh||original.has(n))return;
   const source=n.geometry;
   if(!added.has(source))added.set(source,new T.BufferGeometry().copy(source));
   n.geometry=added.get(source);
  });
  let released=false;
  g.userData.dispose=()=>{
   if(released)return;
   released=true;release?.();
   for(const geometry of added.values())geometry.dispose();
  };
 };
}
