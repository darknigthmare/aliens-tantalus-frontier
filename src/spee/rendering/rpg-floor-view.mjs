// Cut shaft openings across every rectangle they overlap, including seams in a traced plan.
const HALF=.74;
export function cutShaftSlabs(site,rects,{ceiling=false}={}){
 const openings=(site.wells??[]).filter(w=>ceiling?w.dir>0:w.dir<0);
 let pieces=rects.map(r=>({...r}));
 for(const w of openings)pieces=pieces.flatMap(r=>{
  if(r.deck!==undefined&&r.deck!==w.deck)return[r];
  const x0=Math.max(r.minX,w.x-HALF),x1=Math.min(r.maxX,w.x+HALF),z0=Math.max(r.minZ,w.z-HALF),z1=Math.min(r.maxZ,w.z+HALF);
  if(x0>=x1||z0>=z1)return[r];
  return [[r.minX,x0,r.minZ,r.maxZ],[x1,r.maxX,r.minZ,r.maxZ],[x0,x1,r.minZ,z0],[x0,x1,z1,r.maxZ]]
   .filter(([a,b,c,d])=>b-a>1e-7&&d-c>1e-7).map(([minX,maxX,minZ,maxZ])=>({...r,minX,maxX,minZ,maxZ}));
 });
 return {pieces,openings};
}
// The square service plate closes the corners around the circular, physically traversed shaft.
export function shaftCollarGeometry(T,w,y){
 const shape=new T.Shape();shape.moveTo(-.8,-.8);shape.lineTo(.8,-.8);shape.lineTo(.8,.8);shape.lineTo(-.8,.8);shape.closePath();
 const hole=new T.Path();hole.absarc(0,0,.6,0,Math.PI*2,true);shape.holes.push(hole);
 const geometry=new T.ExtrudeGeometry(shape,{depth:.04,bevelEnabled:false,curveSegments:32});geometry.rotateX(Math.PI/2);geometry.translate(w.x,y,w.z);return geometry;
}
