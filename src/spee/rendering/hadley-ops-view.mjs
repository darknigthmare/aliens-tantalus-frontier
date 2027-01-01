// Interior bay frames, pressed panels and a visible technical ceiling. The shared site owns their dimensions and collisions.
export function pressedPanelGeometry(T,panels){
 const points=[],indices=[];
 function quad(a,b,c,d,reverse){const n=points.length/3;for(const p of [a,b,c,d])points.push(...p);indices.push(...(reverse?[n,n+2,n+1,n,n+3,n+2]:[n,n+1,n+2,n,n+2,n+3]));}
 for(const p of panels){
  const front=p.side<0?p.max[0]:p.min[0],normal=-p.side,width=p.max[2]-p.min[2],height=p.max[1]-p.min[1];
  const ring=(iy,iz,depth)=>{const x=front-normal*depth,y0=p.min[1]+iy,y1=p.max[1]-iy,z0=p.min[2]+iz,z1=p.max[2]-iz;return[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]];};
  const bz=p.borderZ??p.border,vz=p.bevelZ??p.bevel;
  if(p.border+p.bevel>=height/2||bz+vz>=width/2)throw Error('Pressed panel border exceeds field');
  const rings=[ring(0,0,.055),ring(.025,.018,0),ring(p.border,bz,0),ring(p.border+p.bevel,bz+vz,p.recess)];
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<4;i++){const k=(i+1)%4;quad(rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i],p.side<0);}
  quad(...rings.at(-1),p.side<0);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function panelCrownGeometry(T,crowns){
 const points=[],indices=[];
 function quad(a,b,c,d,reverse){const n=points.length/3;for(const p of [a,b,c,d])points.push(...p);indices.push(...(reverse?[n,n+2,n+1,n,n+3,n+2]:[n,n+1,n+2,n,n+2,n+3]));}
 for(const p of crowns){
  const front=p.side<0?p.max[0]:p.min[0],normal=-p.side;
  const profile=(iy,baseInset,topInset,depth,shoulder=p.shoulder)=>{const x=front-normal*depth;return[[x,p.min[1]+iy,p.min[2]+baseInset],[x,p.min[1]+iy,p.max[2]-baseInset],[x,p.max[1]-iy,p.max[2]-shoulder-topInset],[x,p.max[1]-iy,p.min[2]+shoulder+topInset]];};
  const back=profile(0,0,0,p.max[0]-p.min[0],p.shoulder*.5),edge=profile(0,0,0,p.frontDepth),field=profile(p.rim,.024,.017,p.innerDepth);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(back[i],back[j],edge[j],edge[i],p.side<0);quad(edge[i],edge[j],field[j],field[i],p.side<0);}
  quad(...field,p.side<0);quad(...back,p.side>0);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function createHadleyOpsView(T,site,own){
 const a=site.opsArchitecture;if(!a)return null;
 const root=new T.Group();root.name='hadley-operations-architecture';root.userData.room=a.room;
 const keep=o=>{own.push(o);return o;},unit=new T.BoxGeometry(1,1,1),cube=keep(new T.BufferGeometry().copy(unit));unit.dispose();
 const material=(color,roughness=.65,metalness=.35)=>keep(new T.MeshStandardMaterial({color,roughness,metalness}));
 const frame=material(0x59666e,.55,.45),panel=material(0x6a7377,.66,.3),ceil=material(0x5a676c,.83,.15),roof=material(0x303b40,.9,.15),dark=material(0x1c272d,.78,.2),lip=material(0x87908d,.38,.55);
 const glass=keep(new T.MeshPhysicalMaterial({color:0xa7bebf,roughness:.2,metalness:.03,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide,clearcoat:.6}));
 const matrix=new T.Matrix4(),rotation=new T.Quaternion(),position=new T.Vector3(),scale=new T.Vector3();
 function boxes(name,rows,mat,shadow=true){
  if(!rows.length)return;
  const mesh=new T.InstancedMesh(cube,mat,rows.length);mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=shadow;mesh.userData.parts=rows.map(q=>q.id);
  rows.forEach((q,i)=>{position.set(...q.min.map((v,k)=>(v+q.max[k])/2));scale.set(...q.min.map((v,k)=>q.max[k]-v));matrix.compose(position,rotation,scale);mesh.setMatrixAt(i,matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);return mesh;
 }
 boxes('ops-bay-frames-and-roof-grid',a.details,frame);boxes('ops-plain-side-lining',a.lining,panel);boxes('ops-upper-dark-channel',a.recesses,dark);boxes('ops-horizontal-bands',a.trims,frame);
 const tube=new T.CylinderGeometry(1,1,1,24,1);tube.rotateX(Math.PI/2);const tubeGeometry=keep(new T.BufferGeometry().copy(tube));tube.dispose();
 const bars=new T.InstancedMesh(tubeGeometry,frame,a.crossbars.length);bars.name='ops-round-horizontal-crossbars';bars.castShadow=bars.receiveShadow=true;
 a.crossbars.forEach((v,i)=>{position.set(v.x,v.y,(v.z0+v.z1)/2);scale.set(v.r,v.r,v.z1-v.z0);matrix.compose(position,rotation,scale);bars.setMatrixAt(i,matrix);});bars.instanceMatrix.needsUpdate=true;bars.computeBoundingSphere();root.add(bars);
 const pressed=new T.Mesh(keep(pressedPanelGeometry(T,a.panels)),panel);pressed.name='ops-pressed-wall-panels';pressed.castShadow=pressed.receiveShadow=true;root.add(pressed);
 const crowns=new T.Mesh(keep(panelCrownGeometry(T,a.crowns)),frame);crowns.name='ops-panel-crowns';crowns.castShadow=crowns.receiveShadow=true;root.add(crowns);
 const beads=new T.InstancedMesh(tubeGeometry,frame,a.crowns.length);beads.name='ops-crown-horizontal-beads';beads.castShadow=beads.receiveShadow=true;
 a.crowns.forEach(({bead:v},i)=>{position.set(v.x,v.y,(v.z0+v.z1)/2);scale.set(v.r,v.r,v.z1-v.z0);matrix.compose(position,rotation,scale);beads.setMatrixAt(i,matrix);});beads.instanceMatrix.needsUpdate=true;beads.computeBoundingSphere();root.add(beads);
 for(const [slot,mat]of [['dark',dark],['rib',frame],['lip',lip]])boxes('ops-local-grille-'+slot,a.grille.filter(p=>p.slot===slot),mat);
 boxes('ops-ceiling-panels',a.ceiling,ceil);boxes('ops-roof',a.roof,roof);
 const panes=boxes('ops-interior-glazing',a.windows,glass,false);panes.renderOrder=5;
 const sphere=new T.SphereGeometry(1,20,12),globe=keep(new T.BufferGeometry().copy(sphere));sphere.dispose();
 const cap=material(0x26343e,.32,.5),covers=new T.InstancedMesh(globe,cap,a.vents.length);covers.name='ops-paired-round-covers';covers.castShadow=covers.receiveShadow=true;
 a.vents.forEach((v,i)=>{position.set(v.x,v.y,v.z);scale.set(.085,v.r,v.r);matrix.compose(position,rotation,scale);covers.setMatrixAt(i,matrix);});covers.instanceMatrix.needsUpdate=true;covers.computeBoundingSphere();root.add(covers);
 return {root,glazing:panes};
}
