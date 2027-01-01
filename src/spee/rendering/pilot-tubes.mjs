// A single set of measured CRT surfaces for airfield, orbital and planetary operations.
// Positions are local to the pilot's seat in the UD-4L model.
const PI=Math.PI;
export function tubeFactory(K,root,panels){
 const {T,mesh,keep}=K;
 function face(kind,w,h,x,y,z,rx=0,ry=PI){
  const c=document.createElement('canvas');c.width=384;c.height=288;
  const map=keep(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const m=keep(new T.MeshBasicMaterial({map,toneMapped:false,transparent:kind==='combiner',fog:false,depthWrite:kind!=='combiner'}));
  const plane=mesh(root,keep(new T.PlaneGeometry(w,h)),m,x,y,z);plane.rotation.set(rx,ry,0,'YXZ');
  plane.name='tube-'+kind;plane.castShadow=false;plane.receiveShadow=false;
  panels.push({kind,c,ctx:c.getContext('2d'),plane,map});
 }
 return face;
}
export function pilotTubes(face,seat){
  // Match the glass under the hood. A flat face at the old ray origin passed
  // through the shroud and covered the bottom line of each instrument.
  for(const [kind,d] of [['nav',1],['machinery',-1]]){
   face(kind,.191,.131,seat.x+d*.221,seat.y-.51,seat.z+.512,-.68,PI+d*.158);
  }
  face('radar',.157,.111,seat.x,seat.y-.533,seat.z+.494,-.68);
  face('combiner',.18,.135,seat.x,seat.y-.1,seat.z+.551,Math.atan2(.103,.14));
}
