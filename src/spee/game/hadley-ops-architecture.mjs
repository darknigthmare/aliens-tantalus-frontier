// Film-visible structure inside the existing Hadley room; metres below are SPEE fit dimensions.
// Sources: avpcentral.com/images/hadleys-hope/hadleys-hope-operations.webp and
// avpcentral.com/images/dwayne-hicks/hicks-operations-battle.webp. No metric set plan is claimed.
export function installHadleyOpsArchitecture(site){
 const room=site.rooms.find(q=>q.id==='ops'),door=site.doors.find(d=>[d.a,d.b].includes('ops')&&[d.a,d.b].includes('hub'));
 if(!room||!door||door.axis!=='z')throw Error('Missing Hadley operations threshold');
 const H=room.tall??site.height,windows=[],details=[],panels=[],crowns=[],lining=[],recesses=[],trims=[],crossbars=[],grille=[],ceiling=[],vents=[],roof=[aabbRoof()];
 function aabbRoof(){return{id:'ops-roof',min:[room.x-5,H,room.z-5],max:[room.x+5,H+.3,room.z+5],slot:'roof'};}
 const aabb=(id,min,max,slot='frame')=>({id,min,max,slot});
 // The south bays overlook the real hub. Their placement fits this preserved route, not a certified film bearing.
 for(const [side,[lo,hi]]of [[-1,[-4.7,-1.45]],[1,[1.45,4.7]]]){
  const x0=room.x+lo,x1=room.x+hi,z=door.z,mid=(x0+x1)/2;
  const wall=site.boxes.find(b=>b.mat==='wall'&&Math.abs(b.min[2]-(z-.2))<1e-6&&Math.abs(b.max[2]-(z+.2))<1e-6&&b.min[0]<=x0&&b.max[0]>=x1&&b.min[1]===0&&b.max[1]===H);
  if(!wall)throw Error('Missing Hadley bay wall '+side);
  const index=site.boxes.indexOf(wall),solid=(id,min,max)=>({id,min,max,mat:'wall'});
  site.boxes.splice(index,1,
   solid(wall.id,[...wall.min],[wall.max[0],1.3,wall.max[2]]),
   solid(wall.id+':head',[wall.min[0],2.85,wall.min[2]],[...wall.max]),
   solid(wall.id+':outer',[wall.min[0],1.3,wall.min[2]],[x0,2.85,wall.max[2]]),
   solid(wall.id+':inner',[x1,1.3,wall.min[2]],[wall.max[0],2.85,wall.max[2]]),
   solid(wall.id+':mullion',[mid-.035,1.3,wall.min[2]],[mid+.035,2.85,wall.max[2]]));
  for(const [a,b]of [[x0,mid-.035],[mid+.035,x1]]){
   const pane={id:'hh_ops_glass_'+String(windows.length+1).padStart(2,'0'),min:[a,1.3,z-.065],max:[b,2.85,z+.065],mat:'glass',room:room.id};
   windows.push(pane);site.boxes.push(pane);
  }
  for(const x of [x0,mid,x1])details.push(aabb('bay-post',[x-.045,1.24,z-.26],[x+.045,2.91,z+.26]));
  for(const y of [1.27,2.885])details.push(aabb('bay-rail',[x0-.045,y-.035,z-.26],[x1+.045,y+.035,z+.26]));
 }
 // Film wall panels occupy the middle register, with a dark channel above and a separate lower band.
 // A plain lining hides the generic small louvre texture: it must not compete with the reference panel structure.
 for(const side of [-1,1]){
  const x=room.x+side*4.8,inward=(near,far)=>side<0?[x+near,x+far]:[x-far,x-near];
  let [x0,x1]=inward(-.005,.015);lining.push(aabb('plain-side-lining',[x0,0,room.z-4.8],[x1,H,room.z+4.8]));
  [x0,x1]=inward(.02,.065);recesses.push(aabb('upper-dark-channel',[x0,2.06,room.z-4.8],[x1,2.64,room.z+4.8]));
  for(const [y0,y1]of [[.17,.23],[.88,.96],[2.64,2.71]]){
   [x0,x1]=inward(.045,.11);trims.push(aabb('separate-horizontal-band',[x0,y0,room.z-4.8],[x1,y1,room.z+4.8]));
  }
  // The unoccluded source module is about 1.35:1; its inner field is about 1.62:1.
  // These local ratios use the same wall face, not an inferred absolute set scale or complete module count.
  const moduleWidth=.994,gap=.08,bays=[];
  for(const [lo,hi,count]of side<0?[[-4.8,-1.35,3],[-.65,4.8,5]]:[[-4.8,4.8,8]]){
   const start=lo+(hi-lo-count*moduleWidth-(count-1)*gap)/2;
   for(let i=0;i<count;i++)bays.push([start+i*(moduleWidth+gap),start+i*(moduleWidth+gap)+moduleWidth]);
  }
  for(const [lo,hi]of bays){
   [x0,x1]=inward(.02,.23);
   panels.push({...aabb('pressed-bevelled-panel',[x0,1.272,room.z+lo],[x1,2.01,room.z+hi],'panel'),side,border:.075,bevel:.041,borderZ:.057,bevelZ:.03,recess:.07});
   const front=side<0?x1:x0,normal=-side,r=.007;
   crowns.push({...aabb('panel-crown',[x0,2.01,room.z+lo],[x1,2.225,room.z+hi],'crown'),side,shoulder:(hi-lo)*.09,rim:.02,frontDepth:.025,innerDepth:.055,bead:{x:front-normal*(.055-r),y:2.12,z0:room.z+lo+(hi-lo)*.065,z1:room.z+hi-(hi-lo)*.065,r}});
  }
  // A true round crossbar runs along the wall and stops at the cover column on the west side.
  for(const [lo,hi]of side<0?[[-4.8,-1.35],[-.65,4.8]]:[[-4.8,4.8]]){
   crossbars.push({id:'round-horizontal-crossbar',x:room.x+side*4.67,y:2.38,z0:room.z+lo,z1:room.z+hi,r:.0525});
  }
 }
 // Ratios of the visible pair and grille are fitted to the battle shot; their absolute metre scale is unmeasured.
 details.push(aabb('round-cover-column',[room.x-4.8,.22,room.z-1.35],[room.x-4.58,2.95,room.z-.65]));
 for(const y of [2.12,2.67])vents.push({id:'round-cover',x:room.x-4.56,y,z:room.z-1,r:.205});
 grille.push(aabb('grille-dark-recess',[room.x-4.575,.48,room.z-1.23],[room.x-4.55,1.42,room.z-.77],'dark'));
 for(let i=0;i<9;i++){
  const z=room.z-1.2+i*.05;grille.push(aabb('grille-vertical-rib',[room.x-4.545,.52,z-.009],[room.x-4.515,1.4,z+.009],'rib'));
 }
 grille.push(aabb('grille-projecting-lip',[room.x-4.6,1.42,room.z-1.3],[room.x-4.44,1.48,room.z-.7],'lip'));
 // A shallow finish on the original roof, with a square technical lattice visible in the battle shot.
 // Spacing and complete bay count fit SPEE; the photograph does not establish metric dimensions.
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)ceiling.push(aabb('ceiling-panel',[room.x-4.8+i*2.4+.045,H-.015,room.z-4.8+j*2.4+.045],[room.x-4.8+(i+1)*2.4-.045,H+.035,room.z-4.8+(j+1)*2.4-.045],'ceiling'));
 for(let i=0;i<=40;i++){
  const p=-4.8+i*.24;
  details.push(aabb('ceiling-lattice-x',[room.x+p-.01,H-.035,room.z-4.8],[room.x+p+.01,H,room.z+4.8]));
  details.push(aabb('ceiling-lattice-z',[room.x-4.8,H-.035,room.z+p-.01],[room.x+4.8,H,room.z+p+.01]));
 }
 for(let i=0;i<=4;i++){
  const p=-4.8+i*2.4;
  details.push(aabb('ceiling-rail-x',[room.x+p-.035,H-.04,room.z-4.8],[room.x+p+.035,H+.035,room.z+4.8]));
  details.push(aabb('ceiling-rail-z',[room.x-4.8,H-.04,room.z+p-.035],[room.x+4.8,H+.035,room.z+p+.035]));
 }
 // Overhead slabs and rails are structure, not furniture occupying the threshold below.
 site.boxes.push(...[...details,...panels,...lining,...recesses,...trims,...grille,...ceiling,...roof].map(({id,min,max},i)=>({id:'hh_ops_detail_'+i,min,max,mat:id.startsWith('ceiling-')||id==='ops-roof'?'ceiling':'prop',room:room.id})),...crossbars.map((v,i)=>({id:'hh_ops_crossbar_'+i,min:[v.x-v.r,v.y-v.r,v.z0],max:[v.x+v.r,v.y+v.r,v.z1],mat:'prop',room:room.id})),...vents.map((v,i)=>({id:'hh_ops_cover_'+i,min:[v.x-.085,v.y-v.r,v.z-v.r],max:[v.x+.085,v.y+v.r,v.z+v.r],mat:'prop',room:room.id})));
 // Append a dedicated prefix so every previously installed detail, cover and crossbar keeps its ID.
 site.boxes.push(...crowns.map(({min,max},i)=>({id:'hh_ops_crown_'+i,min,max,mat:'prop',room:room.id})));
 site.opsArchitecture={room:room.id,windows,details,panels,crowns,lining,recesses,trims,crossbars,grille,ceiling,roof,vents,dimensionStatus:'SPEE_FIT_NOT_MEASURED_SET',glassStatus:'SOLID_NONDESTRUCTIBLE_ADAPTATION',plenumStatus:'UNRESOLVED_NO_ADDED_ACCESS'};
 return site.opsArchitecture;
}
