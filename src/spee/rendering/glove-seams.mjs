// The supplied fingerless gloves use the same hand vertices as the arms,
// offset by 2.2 mm in the relaxed pose (build_humans.py). Their grip and
// index morphs can invert that offset. Reconstruct the common seam once,
// cut the covered skin and close both layers at the cuffs and fingertips.
const seams=new WeakMap(),pairs=new WeakMap();
const edge=(a,b)=>a>b?a+':'+b:b+':'+a;
const face=f=>f.slice().sort((x,y)=>x-y).join(':');
function seam(skin,cloth){
 if(seams.has(skin))return seams.get(skin);
 if(!skin.index||!cloth.index)return null;
 const p=skin.attributes.position,q=cloth.attributes.position;
 const byX=new Map(),covered=new Set(),mapped=[];
 const bin=x=>Math.floor(x/.003);
 for(let i=0;i<p.count;i++){
  const k=bin(p.getX(i));if(!byX.has(k))byX.set(k,[]);
  byX.get(k).push(i);
 }
 for(let i=0;i<q.count;i++){
  const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=bin(x);
  let nearest=-1,error=.000002;
  for(let j=k-1;j<=k+1;j++)for(const n of byX.get(j)??[]){
   const d=Math.abs(Math.sqrt((x-p.getX(n))**2+(y-p.getY(n))**2+(z-p.getZ(n))**2)-.0022);
   if(d<error){nearest=n;error=d;}
  }
  // An unrelated model's skin must be left intact.
  if(nearest<0||covered.has(nearest))return null;
  mapped.push(nearest);covered.add(nearest);
 }
 const perimeter=new Set(),faces=new Set();
 const toggle=(s,k)=>s.has(k)?s.delete(k):s.add(k);
 const boundary=(f,s)=>{for(let j=0;j<3;j++)toggle(s,edge(f[j],f[(j+1)%3]));};
 const g=cloth.index.array,a=skin.index.array;
 for(let i=0;i<g.length;i+=3){
  const tri=[mapped[g[i]],mapped[g[i+1]],mapped[g[i+2]]];
  faces.add(face(tri));boundary(tri,perimeter);
 }
 const hem=new Set([...perimeter].flatMap(k=>k.split(':').map(Number))),index=[],removed=new Set();
 for(let i=0;i<a.length;i+=3){
  const f=[a[i],a[i+1],a[i+2]];
  // A few interior quads use the other diagonal after triangulation.
  if(f.every(n=>covered.has(n))&&(f.some(n=>!hem.has(n))||faces.has(face(f))))boundary(f,removed);
  else index.push(...f);
 }
 if(perimeter.size!==removed.size||[...perimeter].some(k=>!removed.has(k)))return null;
 const join=mapped.map((n,i)=>[i,n]).filter(([,n])=>hem.has(n));
 const fitted={index,join};seams.set(skin,fitted);
 return fitted;
}
export function glovePair(skin,cloth,source,layer){
 if(pairs.has(skin))return pairs.get(skin);
 const hem=seam(source.geo,layer.geo);
 if(!hem)return {arms:skin,gloves:cloth};
 const arms=skin.clone(),gloves=cloth.clone();
 arms.setIndex(hem.index);
 const transfer=(a,b,i,n)=>{
  for(let c=0;c<a.itemSize;c++)a.setComponent(i,c,b.getComponent(n,c));
 };
 for(const [i,n] of hem.join){
  transfer(gloves.attributes.position,skin.attributes.position,i,n);
  const a=gloves.attributes.skinIndex,b=skin.attributes.skinIndex;
  for(let k=0;k<a.itemSize;k++){
   const j=layer.names.indexOf(source.names[b.getComponent(n,k)]);
   a.setComponent(i,k,Math.max(0,j));
  }
  transfer(gloves.attributes.skinWeight,skin.attributes.skinWeight,i,n);
  for(const name of ['grip','trig']){
   transfer(gloves.morphAttributes.position[layer.morph[name]],skin.morphAttributes.position[source.morph[name]],i,n);
  }
 }
 const pair={arms,gloves};pairs.set(skin,pair);
 return pair;
}
