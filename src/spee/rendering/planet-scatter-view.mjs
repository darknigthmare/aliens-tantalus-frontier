// Near-field meshes share one bounded instance pool per shape. The scatter
// model owns all positions, the survey owns all tags and beacon batteries.
import {rockColors,SCATTER_RADIUS} from '../game/planet-scatter.mjs';
import {at} from '../game/patrol-chart.mjs';
import {SURVEY_RULES} from '../game/planet-survey.mjs';
const POOL=(2*SCATTER_RADIUS+1)**2*16;
function fieldMeshes(K,root,site){
 const {T,keep,metal}=K,{scatter,survey}=site;
 const tint=new T.Color(),pose=new T.Object3D();
 function batch(g,m,name,count=POOL){
  const mesh=keep(new T.InstancedMesh(keep(g),m,count));mesh.name='site-'+name;mesh.count=0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.receiveShadow=true;root.add(mesh);
  return mesh;
 }
 function fill(batch,x,y,z,w,h,d,yaw,color){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.y=yaw;pose.updateMatrix();
  batch.setColorAt(batch.count,tint.setHex(color));batch.setMatrixAt(batch.count++,pose.matrix);
 }
 function stone(j){
  const shape=j===2?new T.DodecahedronGeometry(1):new T.IcosahedronGeometry(1,j);
  // Perturb coincident vertices alike to keep each fracture closed.
  const a=shape.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.86+.14*Math.sin(x*5+y*4+z*2+j*9);
   a.setXYZ(i,(x+y*.22)*k,y<-.45?-.56:y*k,z*k);
  }
  shape.computeVertexNormals();return shape;
 }
 const rock=metal(0xffffff,site.land.profile.ice?.4:.9,.07);
 const rockGroups=[0,1,2].map(j=>batch(stone(j),rock,'stone-'+j));
 // A single instanced rosette gives foreground pasture a bent silhouette
 // without adding a scene node or alpha texture for each blade.
 function fronds(){
  const q=new T.BufferGeometry(),p=[],index=[],color=[];
  for(let i=0;i<9;i++){
   const k=i*4,a=i*2.39,c=Math.cos(a),s=Math.sin(a),w=.117+i%3*.076,r=.42+.45*Math.sin(i*.68)**2;
   const h=i%3===0?.73:.45+.24*Math.cos(i*.91);
   p.push(0,-.48,0,r*.31*c-w*s,-.073,r*.31*s+w*c,r*.32*c+w*s,-.065,r*.32*s-w*c,r*c,h,r*s);
   color.push(.15,.16,.12,.8,.89,.73,.6,.77,.53,1,1,.84);
   index.push(k,k+1,k+2,k+1,k+3,k+2);
  }
  q.setAttribute('position',new T.Float32BufferAttribute(p,3));
  q.setAttribute('color',new T.Float32BufferAttribute(color,3));q.setIndex(index);q.computeVertexNormals();
  return q;
 }
 const living=site.geology?.plan.live;
 const shoots=living?keep(new T.MeshStandardMaterial({roughness:.89,metalness:.01,vertexColors:true,side:T.DoubleSide})):metal(0xffffff,.94,.02);
 const shrubs=batch(living?fronds():new T.ConeGeometry(1,1,6),shoots,'shrubs',3*POOL);
 const veins=batch(stone(2),metal(0xffffff,.36,.25),'ore');
 const shade=keep(new T.MeshBasicMaterial({color:0x100e0b,transparent:true,opacity:.64,vertexColors:true,
  depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 const disc=new T.CircleGeometry(1,12);disc.rotateX(-Math.PI/2);
 const colors=new Float32Array(disc.attributes.position.count*4);
 for(let i=0;i<colors.length;i+=4)colors.set([1,1,1,i===0?1:0],i);
 disc.setAttribute('color',new T.BufferAttribute(colors,4));
 const contact=batch(disc,shade,'mineral-contact');
 const all=[...rockGroups,shrubs,veins,contact];
 let revision=-1,surveyStamp=-1;
 return ()=>{
  if(revision===scatter.revision&&surveyStamp===survey.revision)return;
  revision=scatter.revision;surveyStamp=survey.revision;
  for(const g of all)g.count=0;
  for(const a of scatter.objects){
   if(site.geology?.removed(a.id))continue;
   const {x,y,z,orientation:r,radius:w,variant:j,height:h}=a;
   if(w>.18)fill(contact,x,y+.019,z,w*1.52,1,w*1.43,r,0xffffff);
   if(a.kind==='shrub'){
    for(let i=0;i<3;i++){
     const rad=r+i*2.15,k=i===0?h:h*.75;
     const scale=living?1.32:.66;
     const palette=living?[0x879a4b,0x586637,0xb6ac63]:[0x485034,0x353c24,0x768044];
     fill(shrubs,x+.3*w*Math.sin(rad),y+k*.35,z+.3*w*Math.cos(rad),w*scale,k*(living?.86:1.3),w*scale,rad,palette[i]);
    }
   }else{
    const c=rockColors[a.mineral],used=survey.used.has(a.id);
    fill(rockGroups[j],x,y+h*.18,z,w,h*.93,w*.98,r,c[j]);
    if(a.ore&&!used)fill(veins,x,y+h*.72,z,w*.51,h*.39,w*.34,r+.32,c[(j+1)%3]);
   }
  }
  for(const g of all){
   g.instanceMatrix.needsUpdate=true;
   if(g.instanceColor)g.instanceColor.needsUpdate=true;
   g.computeBoundingSphere();
  }
 };
}
function ramp(K,root,site){
 const {T,keep,metal,node,mesh,box:B}=K,{deck,approach}=site.land;
 if(!deck.ready)return ()=>{};
 const base=node(root,'m577-field-deck',0,0,0);
 base.rotation.y=deck.yaw;
 const w=2*(deck.halfWidth+deck.fade),d=deck.end-deck.start+deck.fade;
 // Use the *same* sloped approaches as the tyre probes, down to the
 // transition into ordinary DEM. Keep the primary tread just proud of it.
 const g=keep(new T.PlaneGeometry(w,d,36,45));g.rotateX(-Math.PI*.5);g.translate(0,0,deck.start+d/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const q=at(deck,p.getX(i),0,p.getZ(i));p.setY(i,approach(q.x,q.z)+.007);
 }
 g.computeVertexNormals();
 mesh(base,g,metal(0x474947,.83,.3));
 const line=metal(0xc9a14d),rubber=metal(0x252822,.84,.13),lamp=metal(0x4f6348,.54,.11,0x73bc6b,1.3);
 for(const side of [1,-1]){
  const y=deck.y+.015;
  B(base,rubber,.7,.014,deck.end-deck.start,side*1.18,y,(deck.start+deck.end)/2);
  B(base,line,.061,.018,deck.end-deck.start,side*2.13,y,(deck.start+deck.end)/2);
  for(let j=0;j<10;j++)B(base,line,.25,.016,.095,side*1.85,y,deck.start+.88+j*1.08,0,side*.5);
  for(const z of [deck.start+.65,9.3,13,deck.end-.3])B(base,lamp,.082,.041,.31,side*2.23,y,z);
  for(const z of [8.55,14.01])B(base,line,.56,.014,.08,side*1.19,y+.013,z);
 }
 return ()=>{base.visible=deck.active&&!site.land.away;};
}
function beacons(K,root,site){
 const {node,metal,cyl,ball,rod,box:B}=K;
 const steel=metal(0x717871,.46,.62),black=metal(0x161e20),tape=metal(0xdb9a42),glow=metal(0xa6fbe3,.3,.2,0x54fba9,2.4);
 const pods=Array.from({length:SURVEY_RULES.beacons},(_,i)=>{
  const o=node(root,'site-radiobeacon-'+i);
  for(let j=0;j<3;j++){
   const a=j*2*Math.PI/3,b=[Math.sin(a)*.23,.035,Math.cos(a)*.23];
   rod(o,steel,[0,.51,0],b,.015);cyl(o,black,.052,.11,...b);
  }
  cyl(o,black,.071,.32,0,.51,0);cyl(o,steel,.024,.91,0,.96,0);
  B(o,tape,.14,.21,.17,0,.79,0);B(o,black,.15,.11,.18,0,.79,0);
  cyl(o,black,.098,.086,0,1.36,0);cyl(o,tape,.079,.06,0,1.43,0);
  const led=ball(o,glow,.069,.09,.069,0,1.49,0);
  return {o,led};
 });
 return time=>{
  pods.forEach(({o,led},i)=>{
   const b=site.state.survey.beacons[i];o.visible=!!b&&site.chart.domain.active(b);if(!o.visible)return;
   o.position.set(b.x,b.y,b.z);o.userData.serial=b.id;
   led.visible=b.charge>0&&((time+b.id*.3)%1.3)<.66;
  });
 };
}
function tags(K,root,site){
 const {T,mesh,keep}=K;
 const make=color=>keep(new T.MeshBasicMaterial({color,toneMapped:false,side:T.DoubleSide}));
 const geometry=keep(new T.RingGeometry(.049,.064,4));
 const mark=make(0xffc762),done=make(0x73ffd3);
 const tags=Array.from({length:12},()=>{
  const m=mesh(root,geometry,done);m.name='survey-tag';return m;
 });
 return (time,eye)=>{
  let i=0;
  if(site.state.role==='marine')for(const q of site.survey.reports()){
   if(!q.known&&i)continue;
   if(i>=tags.length)break;
   const obj=site.scatter.resources.get(q.id),m=tags[i++];
   m.visible=true;m.position.set(q.x,q.y+obj.height+.22+.036*Math.sin(time*2.6),q.z);
   m.material=q.known?done:mark;m.quaternion.copy(eye.quaternion);
   m.scale.setScalar(Math.max(.68,q.distance*.186));
  }
  for(;i<tags.length;i++)tags[i].visible=false;
 };
}
export function createPlanetScatterView(K,root,site){
 const surface=K.node(root,'survey-ground'),meshes=fieldMeshes(K,surface,site),deck=ramp(K,surface,site);
 const points=beacons(K,surface,site),labels=tags(K,surface,site);
 return {update(time,eye){meshes();deck();points(time);labels(time,eye);}};
}
