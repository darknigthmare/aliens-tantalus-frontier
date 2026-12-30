// New isolated rectangle-plan helper. No existing grid constant or mission is changed.
const EPS=1e-7;
export const ADAPTED_HEIGHT=3.4; // project choice; no vertical dimension is printed in the source
export function unionRects(rects){
 const xs=[...new Set(rects.flatMap(r=>[r.minX,r.maxX]))].sort((a,b)=>a-b),out=[];
 for(let i=1;i<xs.length;i++){const x0=xs[i-1],x1=xs[i],mid=(x0+x1)/2,zs=rects.filter(r=>r.minX<=mid&&r.maxX>=mid).map(r=>[r.minZ,r.maxZ]).sort((a,b)=>a[0]-b[0]),merged=[];
  for(const [a,b]of zs){const p=merged.at(-1);if(p&&a<=p[1]+EPS)p[1]=Math.max(p[1],b);else merged.push([a,b]);}
  for(const [a,b]of merged){const old=out.find(r=>Math.abs(r.maxX-x0)<EPS&&Math.abs(r.minZ-a)<EPS&&Math.abs(r.maxZ-b)<EPS);if(old)old.maxX=x1;else out.push({minX:x0,maxX:x1,minZ:a,maxZ:b});}
 }return out;
}
function subtractInterval(parts,lo,hi){return parts.flatMap(([a,b])=>hi<=a+EPS||lo>=b-EPS?[[a,b]]:[[a,Math.min(b,lo)],[Math.max(a,hi),b]].filter(([a,b])=>b-a>EPS));}
export function perimeterEdges(rects){
 const edges=[];
 for(const r of rects)for(const [axis,at,lo,hi,normal]of [['x',r.minX,r.minZ,r.maxZ,-1],['x',r.maxX,r.minZ,r.maxZ,1],['z',r.minZ,r.minX,r.maxX,-1],['z',r.maxZ,r.minX,r.maxX,1]]){
  let parts=[[lo,hi]];
  for(const s of rects){if(s===r)continue;const mid=at+normal*1e-5;if(axis==='x'?mid>s.minX&&mid<s.maxX:mid>s.minZ&&mid<s.maxZ)parts=subtractInterval(parts,axis==='x'?s.minZ:s.minX,axis==='x'?s.maxZ:s.maxX);}
  for(const [lo,hi]of parts)edges.push({axis,at,lo,hi,normal});
 }return edges;
}
export function corridorRects(points,width,step=.5){
 const out=[];
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z;
  if(Math.abs(dx)<EPS)out.push({minX:a.x-width/2,maxX:a.x+width/2,minZ:Math.min(a.z,b.z)-.12,maxZ:Math.max(a.z,b.z)+.12});
  else if(Math.abs(dz)<EPS)out.push({minX:Math.min(a.x,b.x)-.12,maxX:Math.max(a.x,b.x)+.12,minZ:a.z-width/2,maxZ:a.z+width/2});
  else {const n=Math.ceil(Math.hypot(dx,dz)/step);for(let j=0;j<=n;j++){const t=j/n;out.push({minX:a.x+dx*t-width/2,maxX:a.x+dx*t+width/2,minZ:a.z+dz*t-width/2,maxZ:a.z+dz*t+width/2});}}
 }return out;
}
export function authoredRectSite({id,env='colony',rooms,links,floors,openings=[],exterior=[],height=ADAPTED_HEIGHT,wallThickness=.2,doorHeight=2.5,start}){
 if(height<2||wallThickness<=0)throw Error('Invalid authored site dimensions');
 const boxes=[],doors=[],floorRects=[],roofRects=[],lamps=[],byDeck={};let k=0;
 const wall=(e,lo,hi,y0=0,y1=height,mat='wall')=>{if(hi-lo<EPS||y1-y0<EPS)return;const t=wallThickness/2;boxes.push({id:id+':wall:'+(k++),min:e.axis==='x'?[e.at-t,y0,lo]:[lo,y0,e.at-t],max:e.axis==='x'?[e.at+t,y1,hi]:[hi,y1,e.at+t],mat});};
 for(const deck of [...new Set(floors.map(f=>f.deck))]){
  const union=unionRects(floors.filter(f=>f.deck===deck));byDeck[deck]=union;
  floorRects.push(...union.map(r=>({...r,y:0,deck})));roofRects.push(...union.map(r=>({...r,y:height,deck})));
  for(const e of perimeterEdges(union)){let spans=[[e.lo,e.hi]];
   for(const o of openings.filter(o=>o.deck===deck&&o.axis===e.axis&&Math.abs((o.axis==='x'?o.x:o.z)-e.at)<.25)){
    const centre=o.axis==='x'?o.z:o.x,a=centre-o.width/2,b=centre+o.width/2;if(b<=e.lo||a>=e.hi)continue;
    spans=subtractInterval(spans,a,b);wall(e,Math.max(e.lo,a),Math.min(e.hi,b),doorHeight,height,'lintel');
   }
   for(const [a,b]of spans)wall(e,a,b);
  }
 }
 for(const o of openings)doors.push({id:o.id,x:o.x,z:o.z,axis:o.axis,width:o.width,a:o.a,b:o.b,open:o.open??0,welded:false,provenance:o.provenance??'SPEE_GAMEPLAY_ADAPTATION'});
 for(const r of rooms)lamps.push({x:r.x,y:height-.25,z:r.z,room:r.id,outdoor:!!r.open,flicker:false});
 let outdoor=exterior.map(r=>({...r,y:0,open:true}));for(const f of floorRects)outdoor=outdoor.flatMap(r=>r.deck===f.deck?subtractRect(r,f):[r]);floorRects.push(...outdoor);
 const xs=floorRects.flatMap(r=>[r.minX,r.maxX]),zs=floorRects.flatMap(r=>[r.minZ,r.maxZ]),spawnRoom=rooms.find(r=>r.id===start);
 if(!spawnRoom)throw Error('Missing authored start room');
 const site={id,env,indoor:true,height,rooms,links,boxes,doors,props:[],lamps,vents:[],floorRects,roofRects,navStep:.5,ground:()=>0,spawn:{x:spawnRoom.x,z:spawnRoom.z},exit:{x:spawnRoom.x,z:spawnRoom.z},bounds:{minX:Math.floor(Math.min(...xs)-2),maxX:Math.ceil(Math.max(...xs)+2),minZ:Math.floor(Math.min(...zs)-2),maxZ:Math.ceil(Math.max(...zs)+2)},authored:true,cellSize:5,verticalMetricStatus:'SPEE_ADAPTATION_UNDIMENSIONED_3_4M'};
 site.roomAt=(x,z)=>rooms.filter(r=>x>=r.bounds.minX&&x<=r.bounds.maxX&&z>=r.bounds.minZ&&z<=r.bounds.maxZ).sort((a,b)=>(a.bounds.maxX-a.bounds.minX)*(a.bounds.maxZ-a.bounds.minZ)-(b.bounds.maxX-b.bounds.minX)*(b.bounds.maxZ-b.bounds.minZ))[0];
 site.outdoorAt=(x,z)=>!floors.some(r=>x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ);
 site.ceilingAt=(x,z)=>site.outdoorAt(x,z)?Infinity:height;
 site.addPartition=(id,{axis,at,lo,hi},door)=>{let spans=[[lo,hi]];if(door){const centre=axis==='x'?door.z:door.x;spans=subtractInterval(spans,centre-door.width/2,centre+door.width/2);wall({axis,at},centre-door.width/2,centre+door.width/2,doorHeight,height,'lintel');doors.push({...door,axis,open:0,welded:false,provenance:'SPEE_GAMEPLAY_ADAPTATION'});}for(const [a,b]of spans)wall({axis,at},a,b);};
 return site;
}
export function attachWells(site,pairs,{deckOffsets,baseDeck='L1'}={}){
 site.wells=[];
 for(const p of pairs){const rank={S1:-1,L1:0,L2:1},d=Math.sign(rank[p.b.deck]-rank[p.a.deck])||1;for(const [a,b,dir]of [[p.a,p.b,d],[p.b,p.a,-d]]){
  const w={id:p.id+':'+a.deck,twin:p.id+':'+b.deck,x:a.x,z:a.z,deck:a.deck,to:b.deck,dir,foot:{x:a.x,z:a.z+.8},provenance:p.provenance};
  site.wells.push(w);
 }}
 site.deckAt=x=>Object.entries(deckOffsets).reduce((best,[id,offset])=>Math.abs(x-offset)<Math.abs(x-deckOffsets[best])?id:best,baseDeck);
 site.deckFrames=Object.fromEntries(Object.entries(deckOffsets).map(([deck,x])=>[deck,{x,y:deck===baseDeck?0:(deck==='L2'?1:-1)*site.height*2,z:0}]));
 return site;
}
// Split an outdoor floor around interior tiles so coincident faces do not flicker.
export function subtractRect(source,hole){
 if(source.maxX<=hole.minX||source.minX>=hole.maxX||source.maxZ<=hole.minZ||source.minZ>=hole.maxZ)return[source];
 const x0=Math.max(source.minX,hole.minX),x1=Math.min(source.maxX,hole.maxX),z0=Math.max(source.minZ,hole.minZ),z1=Math.min(source.maxZ,hole.maxZ);
 return[{...source,maxX:x0},{...source,minX:x1},{...source,minX:x0,maxX:x1,maxZ:z0},{...source,minX:x0,maxX:x1,minZ:z1}].filter(r=>r.maxX-r.minX>EPS&&r.maxZ-r.minZ>EPS);
}
// Conservative strips for a simple authored plan polygon, never a rotated collision box.
// Every vertex Z splits a strip; horizontal overshoot is bounded by step * max(dx/dz).
export function polygonRects(points,step=.25){
 if(points.length<3||step<=0)throw Error('Invalid authored polygon');
 const zs=[...new Set(points.map(p=>p.z))].sort((a,b)=>a-b),cuts=[];
 for(let i=1;i<zs.length;i++){const n=Math.ceil((zs[i]-zs[i-1])/step);for(let j=0;j<n;j++)cuts.push(zs[i-1]+j/n*(zs[i]-zs[i-1]));}cuts.push(zs.at(-1));
 const at=z=>{const xs=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if(z>=Math.min(a.z,b.z)&&z<=Math.max(a.z,b.z)&&Math.abs(b.z-a.z)>1e-8)xs.push(a.x+(z-a.z)/(b.z-a.z)*(b.x-a.x));}return xs.sort((a,b)=>a-b);},out=[];
 for(let i=1;i<cuts.length;i++){const z0=cuts[i-1],z1=cuts[i],rows=[at(z0+1e-8),at((z0+z1)/2),at(z1-1e-8)];for(let j=0;j+1<rows[1].length;j+=2){if(rows.some(xs=>xs.length!==rows[1].length))throw Error('Ambiguous authored polygon slab');out.push({minX:Math.min(...rows.map(xs=>xs[j])),maxX:Math.max(...rows.map(xs=>xs[j+1])),minZ:z0,maxZ:z1});}}
 return out;
}
