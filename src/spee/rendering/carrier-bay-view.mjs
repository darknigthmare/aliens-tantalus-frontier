// A clear well under the drum, with sliding doors, pressure pads and working
// lights. The bay is built once. The transforms follow simulated time even
// after a pause, checkpoint restore, camera cut or reversed journey.
import {kit} from './orbit-view.mjs';
import {BERTH,hangarState,hangarLegend} from '../game/carrier-bay.mjs';

function displayBoard(T,root){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=256;
 const c=canvas.getContext('2d');if(!c)return null;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,toneMapped:false});
 const screen=new T.Mesh(new T.PlaneGeometry(10.2,2.55),mat);
 screen.name='lift-03-board';screen.rotation.y=Math.PI;screen.position.set(0,-11,64.96);root.add(screen);
 let previous='';
 function update(q,fr){
  const level=q.phase==='unlock'||q.phase==='lock'||q.phase==='secured'?q.support:q.phase==='lower'||q.phase==='raise'?q.lift:q.open;
  const n=Math.round(level*24),key=q.phase+'|'+fr+'|'+n;if(key===previous)return;
  previous=key;
  const ink=q.moving?'#ffc271':'#8de6ca',fg='#daebe4';
  c.fillStyle='#061413';c.fillRect(0,0,1024,256);
  c.fillStyle=ink;c.fillRect(22,20,7,213);
  c.fillStyle=fg;c.font='bold 34px monospace';c.fillText('VESTA  06   /   '+(fr?'SAS':'BAY')+'   03',58,65);
  c.fillStyle=ink;c.font='bold 70px monospace';c.fillText(hangarLegend(q.phase,fr).toUpperCase(),54,155,906);
  for(let i=0;i<24;i++){
   c.fillStyle=i<n?ink:'#153938';c.fillRect(56+i*39,196,31,20);
  }
  c.fillStyle=fg;c.font='bold 29px monospace';c.textAlign='right';c.fillText('UD–4L',978,65);c.textAlign='left';
  c.fillStyle='rgba(0,8,7,.16)';for(let i=0;i<256;i+=4)c.fillRect(0,i,1024,1);
  map.needsUpdate=true;
 }
 return {screen,update,dispose(){mat.dispose();map.dispose();}};
}

export function createCarrierBay(T,carrier,options={}){
 const {M,many}=kit(T),root=new T.Group(),doors=[],pads=[];
 root.name='vesta-lift-03';carrier.add(root);
 const batches=new Map(),unit=new T.BoxGeometry();
 function box(parent,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(!batches.has(parent))batches.set(parent,new Map());
  const materials=batches.get(parent);if(!materials.has(m))materials.set(m,[]);
  materials.get(m).push([x,y,z,w,h,d,rx,ry,rz]);
 }
 const slab=(...args)=>box(root,...args);
 const lamps=new T.MeshBasicMaterial({color:0x9dffc3});
 // The keel cross-members stop 2.4 m above the ceiling. The drum clears
 // the plating on the aft half of the well.
 slab(M.deep,0,-6.64,48.15,18.3,.52,36.8);
 slab(M.hull,0,-11.27,30.05,19.5,9.42,.84);
 slab(M.hull,0,-11.27,66,19.5,9.42,.86);
 slab(M.black,0,-11,65.34,11.02,3.55,.65);
 slab(M.deep,0,-14.5,65.32,14.4,2.15,.59);
 for(const side of [-1,1]){
  const sideX=side*9.63;
  // Bridge the well into the two keels. Door sleeves have a free slot.
  slab(M.deep,side*12.3,-4.95,48,5,4.7,36);
  slab(M.hull,sideX,-11,48,1.58,9.45,36);
  slab(M.hull,side*13.72,-15.06,48,9.41,1.38,36.3);
  slab(M.olive,side*18.25,-17.27,48,.84,4.61,36.8);
  slab(M.deep,side*13.74,-19.57,48,9.6,.6,36.8);
  slab(M.orange,side*18.67,-18,48,.19,2.46,36.8);
  for(const z of [29.95,66.1]){
   slab(M.deep,side*9.1,-17.4,z,18.1,3.2,1.05);
   slab(M.cold,side*5,-19.04,z,6.1,.08,.28);
  }
  for(let i=0;i<8;i++){
   const z=32.4+i*4.44;
   slab(M.pale,side*8.46,-11.44,z,.84,8.85,.56);
   slab(M.deep,side*8.19,-10.9,z,.32,4,.85);
   slab(M.black,side*8.67,-12.1,z+2,.2,6.8,3.05);
   slab(M.olive,side*8.5,-11.4,z+2,.42,4.9,2.72);
   slab(M.hull,side*8.38,-8.34,z+2,.52,1,2.89);
   slab(M.lit,side*8.03,-8.37,z+2,.1,.18,2.39);
   slab(M.orange,side*8.28,-14.25,z,.57,.45,3.9);
   slab(M.cold,side*6.66,-6.98,z,.48,.12,3);
   slab(i===0||i===7?M.red:lamps,side*8.88,-19.71,z,.38,.16,2.5);
   slab(M.hull,side*14.15,-19.96,z,6.5,.24,3.9);
  }
  // Protective jambs and guide lights frame the board in the windshield.
  slab(M.deep,side*6.38,-11.22,65.28,1.3,8.9,.86);
  slab(M.pale,side*5.96,-11.25,64.82,.34,8.72,.45);
  slab(M.cold,side*5.23,-11,64.94,.09,2.66,.08);
  slab(M.lit,side*2.85,-8.23,65.36,5.08,.16,.41);
  for(let n=0;n<6;n++)slab(n===0?M.red:lamps,side*6.49,-13.71+n*.97,64.8,.47,.45,.17);
  for(let n=0;n<10;n++)slab(M.orange,side*(.42+.65*n),-14.34,64.94,.25,.96,.23,0,0,side*.44);
  const door=new T.Group();door.name='lift-shutter-'+(side===1?'R':'L');root.add(door);doors.push({door,side});
  const plate=(m,...args)=>box(door,m,...args);
  plate(M.deep,side*4.38,-17.29,48,8.74,2.5,34.8);
  plate(M.black,side*.16,-17.5,48,.28,2.95,34.8);
  plate(M.orange,side*.54,-18.62,48,.43,.27,34.8);
  plate(M.hull,side*4.34,-16.03,48,7.59,.05,34.8);
  plate(M.orange,side*3.84,-15.98,48,.18,.04,34.8);
  for(let i=0;i<8;i++){
   const z=32.75+4.35*i;
   plate(M.hull,side*4.58,-18.66,z,7.2,.44,3.98);
   plate(M.olive,side*4.24,-18.94,z,5.86,.13,3.29);
   plate(M.pale,side*6.01,-19.04,z,.6,.07,2.6,0,side*.48);
   plate(M.deep,side*2.05,-19.04,z,1.46,.07,2.73);
   plate(M.amber,side*.51,-18.8,z,.19,.12,1.9);
   plate(M.lit,side*3.27,-15.98,z,.18,.04,1.5);
  }
  // The longitudinal beams either side of the ramp sit 1.96 m above
  // the gear plane. The cheeks withdraw completely before opening.
  const pad=new T.Group();pad.name='lift-shoes-'+(side===1?'R':'L');door.add(pad);pads.push(pad);
  for(const u of [-3.34,3.4]){
   const x=side*1.973,z=BERTH.z+u;
   plate(M.black,x,-15.97,z,1.16,.11,1.87);
   box(pad,M.hull,x,.89,z,.41,1.9,.81);
   box(pad,M.orange,x,1.53,z,.72,.44,1.27);
   box(pad,M.black,x,1.845,z,.26,.23,1.14);
   box(pad,M.cold,x+side*.366,1.53,z,.034,.07,.87);
  }
 }
 for(const [parent,materials] of batches)for(const [m,instances] of materials)many(parent,unit,m,instances);
 batches.clear();
 const board=displayBoard(T,root);
 const lamp=new T.PointLight(0xffcc89,166,27,1.9);lamp.position.set(0,-9,62.2);root.add(lamp);
 const shaft=new T.PointLight(0x9bcaff,300,42,1.87);shaft.position.set(0,-11.55,39);root.add(shaft);
 function update(f,s){
  const q=f.hangar??hangarState(s.mode,s.plan);
  for(const {door,side} of doors)door.position.x=8.92*side*q.open;
  for(const pad of pads)pad.position.y=BERTH.y-2.12*(1-q.support);
  // Only the two structural lights remain in the broadside view.
  const near=!f.traveling&&f.carrier?.rangeM<270;
  lamps.color.set(q.moving?q.open===1?0xffbe38:0xff4227:0x87ffc7);
  lamp.intensity=near?156:0;
  shaft.position.set(7.5*q.open,-11.55-7.9*q.open,39);
  shaft.intensity=near?300+360*q.open:0;
  if(board){board.screen.visible=near;if(near)board.update(q,options.lang?.()!=='en');}
 }
 return {root,doors,pads,board,update,dispose(){board?.dispose();lamps.dispose();lamp.dispose();shaft.dispose();}};
}
