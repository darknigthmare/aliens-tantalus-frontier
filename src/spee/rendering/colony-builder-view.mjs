// Interactive 3D RTS <-> FPS view for the 5m x 5m City Builder (65 structures V167/V174, 3 Alien kits, live power network).
import {GRID_UNIT_M,getStructureProfile,buildColonyCompartmentNetwork} from '../core/citybuilder-catalog.mjs';
import {roomLighting} from '../core/compartments.mjs';

const KIT_COLORS=Object.freeze({wy:0x58728a,seegson:0xc68b4b,frontier:0x666d66});
const CAT_HEIGHTS=Object.freeze({
 administration:4.5,habitat:4.0,life_support:5.0,agriculture:3.6,
 industry:6.0,science_medical:4.2,defense:3.2,social:4.2,space_transport:3.0,logistics:3.8
});

export function createColonyBuilderView(T,canvas,getColony,getPopulation=null){
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 const scene=new T.Scene();
 scene.background=new T.Color(0x0c131a);
 const camera=new T.PerspectiveCamera(60,1,.1,300);
 const ambient=new T.HemisphereLight(0x9ec0d8,0x272a2e,1.4);scene.add(ambient);
 const sun=new T.DirectionalLight(0xeef6ff,1.6);sun.position.set(25,45,20);scene.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshStandardMaterial({color:0x232d35,roughness:.95}));
 ground.rotation.x=-Math.PI/2;scene.add(ground);
 const grid=new T.GridHelper(120,24,0x496676,0x2a3b45);
 grid.position.y=0.02;scene.add(grid);

 const buildingMeshes=[];
 const citizenMeshes=[];
 let lastSignature='';
 let cameraMode='rts';
 let rtsAngle=0.72,rtsRadius=42;
 let fpsPose={x:0,y:1.65,z:18,yaw:Math.PI,pitch:0};

 function rebuildBuildings(){
  const colony=getColony();
  const net=buildColonyCompartmentNetwork(colony);
  const sig=JSON.stringify([colony.structures,net.circuits]);
  if(sig===lastSignature)return;
  lastSignature=sig;
  for(const m of buildingMeshes){scene.remove(m);m.geometry.dispose();m.material.dispose();}
  buildingMeshes.length=0;
  for(const s of colony.structures){
   const p=getStructureProfile(s.profileId);
   if(!p)continue;
   const h=p.id==='CB-SUP-06'?14:(CAT_HEIGHTS[p.category]??4);
   const mode=p.fpsInterior?roomLighting(net,s.instanceId):(net.circuits.general?'normal':'emergency');
   const baseColor=KIT_COLORS[s.kit]??0x68777c;
   const emissive=mode==='normal'?0x112430:mode==='emergency'?0x55140c:0x000000;
   const mat=new T.MeshStandardMaterial({color:baseColor,emissive,emissiveIntensity:s.enabled?.45:.08,roughness:.78});
   const mesh=new T.Mesh(new T.BoxGeometry(p.widthM-.3,h,p.depthM-.3),mat);
   mesh.position.set((s.gx+p.cellsW/2)*GRID_UNIT_M,h/2,(s.gz+p.cellsD/2)*GRID_UNIT_M);
   scene.add(mesh);
   buildingMeshes.push(mesh);
  }
  sun.color.setHex(net.circuits.general?0xeef6ff:0xff6644);
 }

 function syncCitizens(){
  const pop=getPopulation?.();
  if(!pop||!Array.isArray(pop.citizens))return;
  while(citizenMeshes.length<pop.citizens.length){
   const m=new T.Mesh(new T.CapsuleGeometry(.26,.95,4,8),new T.MeshStandardMaterial({color:0x8fa888,emissive:0x1b3322,emissiveIntensity:.35}));
   scene.add(m);citizenMeshes.push(m);
  }
  for(let i=0;i<citizenMeshes.length;i++){
   const c=pop.citizens[i],m=citizenMeshes[i];
   m.visible=Boolean(c);
   if(!c)continue;
   m.scale.set(1,c.isChild?0.68:1,1);
   m.position.set(c.x,c.isChild?0.58:0.85,c.z);
   const color=c.synthetic?0xd8d8cc:c.isChild?0x66ccee:pop.strikeActive?0xee7733:0x8fa888;
   m.material.color.setHex(color);
   m.material.emissive.setHex(pop.strikeActive&&!c.synthetic?0x993311:c.synthetic?0x446677:0x1b3322);
  }
 }

 return {
  get cameraMode(){return cameraMode;},
  get visibleCitizenCount(){return citizenMeshes.filter(m=>m.visible).length;},
  setCameraMode(m){if(!['rts','fps'].includes(m))throw Error('Invalid builder camera mode');cameraMode=m;return cameraMode;},
  step({forward=0,side=0,turn=0},dt){
   if(cameraMode==='rts'){
    rtsAngle+=turn*dt*2;
    rtsRadius=Math.max(16,Math.min(85,rtsRadius-forward*dt*24));
   }else{
    fpsPose.yaw+=turn*dt*2;
    const speed=7*dt;
    fpsPose.x=Math.max(-55,Math.min(55,fpsPose.x+(Math.sin(fpsPose.yaw)*forward+Math.cos(fpsPose.yaw)*side)*speed));
    fpsPose.z=Math.max(-55,Math.min(55,fpsPose.z+(Math.cos(fpsPose.yaw)*forward-Math.sin(fpsPose.yaw)*side)*speed));
   }
  },
  resize(w,h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();},
  render(){
   rebuildBuildings();
   syncCitizens();
   if(cameraMode==='rts'){
    camera.position.set(Math.sin(rtsAngle)*rtsRadius+10,rtsRadius*0.72,Math.cos(rtsAngle)*rtsRadius+10);
    camera.lookAt(10,0,10);
   }else{
    camera.position.set(fpsPose.x,fpsPose.y,fpsPose.z);
    camera.lookAt(fpsPose.x+Math.sin(fpsPose.yaw),fpsPose.y,fpsPose.z+Math.cos(fpsPose.yaw));
   }
   renderer.render(scene,camera);
  },
  dispose(){
   for(const m of buildingMeshes){m.geometry.dispose();m.material.dispose();}
   for(const m of citizenMeshes){m.geometry.dispose();m.material.dispose();}
   ground.geometry.dispose();ground.material.dispose();
   renderer.dispose();
  }
 };
}

