// V211–V212 — Space seen from the pilot's seat, and the crossing seen from outside. Original hulls, drawn here from simple solids:
// VESTA-6, the ring port, the relay, the freighter wreck, the lifeboat, the raiders. Planet, stars and cockpit come from approach-view.
import {buildEarth,earthReady} from './globe-view.mjs';
import {SOL,worldOf} from '../game/sol.mjs';
import {facing} from '../game/orbit.mjs';
import {createGasPlumes,approachJets,createCruiseGas} from './orbital-plumes.mjs';
import {RING_PORT} from '../game/orbital-port-geometry.mjs';
import {VESTA_BAY,VESTA_BAY_PARTS} from '../game/vesta-bay-geometry.mjs';
import {HAVEN_RADIATOR_LAYOUT} from '../game/haven-radiator-geometry.mjs';
import {HAVEN_MAST_LAYOUT,HAVEN_MAST_TEMPLATES} from '../game/haven-mast-geometry.mjs';
import {enhance} from './surface-maps.mjs';
import {initFigures,mat} from './figures.mjs';
import {buildPlanet,buildStars,buildCockpit} from './approach-view.mjs';
import {rng} from '../game/site.mjs';
import {WORLDS} from '../game/catalog.mjs';
export const kit=T=>{
 initFigures(T);const std=(c,r,m,k='station')=>enhance(new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),k),M={hull:std(0x687276,.6,.45),deep:std(0x2b3134,.55,.55),pale:std(0x9a9c94,.62,.3),rust:std(0x6e4a34,.85,.25),olive:std(0x565f4c,.65,.35),foil:std(0xa8843a,.35,.75),solar:std(0x16243c,.25,.6),black:std(0x15181a,.8,.3),orange:std(0xb8642a,.6,.25),lit:mat('orwin',0x1a1206,{emissive:0xffd9a0,glow:2.4}),cold:mat('orcold',0x081018,{emissive:0x9fd8ff,glow:3.2}),red:mat('orred',0x200000,{emissive:0xff2a1a,glow:5}),green:mat('orgreen',0x001a08,{emissive:0x5dffa0,glow:5}),amber:mat('oramb',0x1a1000,{emissive:0xffa030,glow:4})};
 const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
 // A plated box: bevelled edges catch the sun where a plain cube would look like a toy.
 const slab=(w,h,d,b=Math.min(w,h,d)*.12)=>{const s=new T.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-h/2);s.lineTo(x,-h/2);s.lineTo(w/2,-y);s.lineTo(w/2,y);s.lineTo(x,h/2);s.lineTo(-x,h/2);s.lineTo(-w/2,y);s.lineTo(-w/2,-y);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.01,d-b*2),bevelEnabled:true,bevelSize:b*.5,bevelThickness:b,bevelSegments:2,steps:1});g.translate(0,0,-(d-b*2)/2);return g;};
 const cyl=(a,b,h,n=32)=>new T.CylinderGeometry(a,b,h,n);
 // Many small parts of one kind, in one draw.
 const many=(g,geo,m,list)=>{const o=new T.InstancedMesh(geo,m,list.length),q=new T.Object3D();list.forEach(([x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0],i)=>{q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(rx,ry,rz);q.updateMatrix();o.setMatrixAt(i,q.matrix);});o.castShadow=o.receiveShadow=true;g.add(o);return o;};
 const ball=(r,n=20)=>new T.SphereGeometry(r,n,Math.round(n*.7));return {T,M,add,slab,cyl,many,ball};
};
// VESTA-6: two long keels held apart by frames, the living drum between them, tanks astern, the hangar open under the bow.
export function buildVesta(T,{operationalBay=false}={}){
 const {M,add,slab,cyl,many,ball}=kit(T),g=new T.Group(),r=rng('vesta-hull'),eng=[];
 for(const s of [-1,1]){add(g,slab(7,10,150),M.hull,s*13,2,4);add(g,slab(3,3,164),M.deep,s*17.6,2,2);add(g,slab(5,4,46),M.olive,s*13,9,38);add(g,slab(9,7,22),M.pale,s*13,2,84);add(g,slab(6,5,10),M.deep,s*13,1.5,98);}
 for(let i=0;i<9;i++){const z=-62+i*17;add(g,slab(20,2.2,3),M.deep,0,6.4,z);add(g,slab(20,2.2,3),M.deep,0,-2.6,z);for(const s of [-1,1])add(g,slab(1.4,12,2),M.hull,s*8.4,2,z);}
 const drum=new T.Group();drum.position.set(0,2,26);g.add(drum);add(drum,cyl(7.6,7.6,42,48),M.pale,0,0,0,Math.PI/2);for(let i=0;i<5;i++)add(drum,new T.TorusGeometry(7.8,.45,10,56),M.deep,0,0,-20+i*10);many(drum,new T.BoxGeometry(.5,1.1,1.9),M.lit,Array.from({length:70},()=>{const a=Math.floor(r()*18)*.349,z=-18+Math.floor(r()*13)*3;return [Math.cos(a)*7.6,Math.sin(a)*7.6,z,.4,1,1,0,0,a];}));
 for(let i=0;i<3;i++)for(const s of [-1,1]){add(g,ball(6.2,32),M.foil,s*5.4,2,-14-i*14);add(g,new T.TorusGeometry(6.3,.35,8,48),M.deep,s*5.4,2,-14-i*14,0,Math.PI/2);}
 add(g,slab(34,16,20),M.hull,0,2,-70);for(const [x,y] of [[-11,6],[11,6],[-11,-3],[11,-3]]){add(g,cyl(3.4,4.8,12,36),M.deep,x,y,-84,Math.PI/2);add(g,cyl(4.1,4.1,.4,36),M.black,x,y,-90,Math.PI/2);const e=add(g,cyl(3.3,3.3,.3,36),M.cold.clone(),x,y,-90.3,Math.PI/2);e.castShadow=false;eng.push(e);}
 // Radiators, bridge, masts, and the open bay with its lights.
 for(const s of [-1,1])for(let i=0;i<3;i++){add(g,slab(24,.7,13),M.black,s*33,7,-58+i*16,0,0,s*.22);many(g,new T.BoxGeometry(23,.2,.3),M.deep,Array.from({length:6},(_,k)=>[s*33,7.5,-63+i*16+k*2,1,1,1,0,0,s*.22]));}
 add(g,slab(18,6,16),M.hull,0,12,52);add(g,slab(12,4,9),M.pale,0,16.6,55);many(g,new T.BoxGeometry(1.1,.8,.2),M.lit,Array.from({length:8},(_,i)=>[-4.6+i*1.3,16.9,59.7]));add(g,cyl(.25,.5,22,12),M.deep,4,27,48);add(g,cyl(.2,.4,15,12),M.deep,-5,24,46);add(g,new T.SphereGeometry(3.6,28,12,0,6.283,0,1.1),M.pale,-5,31,46,-1.2);add(g,ball(.4,10),M.red,4,38.4,48);
 if(!operationalBay){
  for(const p of VESTA_BAY_PARTS){const o=add(g,new T.BoxGeometry(...p.size),M[p.material],...p.at);o.name='vesta-bay:'+p.id;}const bay=new T.PointLight(0xffd8a0,260,70,1.7);bay.position.set(VESTA_BAY.berth[0],VESTA_BAY.berth[1],VESTA_BAY.berth[2]-3);g.add(bay);
 }
 many(g,slab(1,1,1,.1),M.deep,Array.from({length:120},()=>{const s=r()<.5?-1:1;return [s*(13+(r()-.5)*5),7+r()*.8,-60+r()*140,1+r()*3,.8+r()*1.6,1+r()*5];}));many(g,slab(1,1,1,.1),M.hull,Array.from({length:90},()=>{const s=r()<.5?-1:1;return [s*(16.7+r()*.8),(r()-.3)*9,-62+r()*142,.7+r(),1+r()*3,2+r()*6];}));many(g,new T.BoxGeometry(.25,.5,1),M.lit,Array.from({length:80},()=>{const s=r()<.5?-1:1;return [s*16.6,Math.floor(r()*4)*2-1,-30+Math.floor(r()*50)*2.2];}));
 add(g,ball(.5,10),M.red,-17.6,4.5,84);add(g,ball(.5,10),M.green,17.6,4.5,84);g.userData={eng,drum};return g;
}
function buildPort(T){
 const {M,add,slab,cyl,many,ball}=kit(T),g=new T.Group(),R=RING_PORT,r=rng('ring-port'),wheel=new T.Group();g.add(wheel);add(g,cyl(R.coreRadius,R.coreRadius,R.coreLength,48),M.hull,0,0,0,0,0,Math.PI/2);add(g,cyl(R.hubRadius,R.hubRadius,R.hubLength,48),M.pale,0,0,0,0,0,Math.PI/2);
 add(wheel,new T.TorusGeometry(R.ringRadius,R.ringTube,R.ringSegments,120),M.pale,0,0,0,0,Math.PI/2);add(wheel,new T.TorusGeometry(R.ringRadius,R.reinforcedTube,R.reinforcedSegments,120,R.reinforcedArc),M.olive,0,0,0,0,Math.PI/2);for(let i=0;i<R.spokes;i++){const a=i*Math.PI*2/R.spokes;add(wheel,cyl(R.spokeRadius,R.spokeRadius,R.spokeLength,20),M.deep,0,Math.cos(a)*R.spokeCentre,Math.sin(a)*R.spokeCentre,a);}
 many(wheel,new T.BoxGeometry(.8,1.2,.6),M.lit,Array.from({length:150},()=>{const a=Math.floor(r()*120)*.05236,s=r()<.5?-1:1;return [s*4.3,Math.cos(a)*46.4,Math.sin(a)*46.4,.5,1,1.6,a];}));
 for(const s of [-1,1]){add(g,cyl(R.collarOuterRadius,R.collarInnerRadius,R.collarLength,40),M.deep,s*R.collarCentre,0,0,0,0,-s*Math.PI/2);add(g,new T.TorusGeometry(R.collarRimRadius,R.collarRimTube,R.collarRimSegments,56),M.foil,s*R.collarRimX,0,0,0,Math.PI/2);for(let i=0;i<8;i++){const a=i*.785;add(g,ball(.45,10),M.green,s*47.4,Math.cos(a)*4.6,Math.sin(a)*4.6);}for(const q of [-1,1]){add(g,slab(12,.6,46),M.solar,s*26,0,q*36);many(g,new T.BoxGeometry(12.2,.8,.4),M.deep,Array.from({length:8},(_,i)=>[s*26,0,q*(16+i*5.8)]));}}
 // Two rows of lamps lead the nose to each collar.
 for(const s of [-1,1])for(let i=0;i<5;i++)for(const q of [-1,1])add(g,ball(.38,10),M.amber,s*(56+i*8),-3.2-i*.5,q*(3.4+i*1.1));
 g.userData={wheel};return g;
}
function buildWreck(T,seed=1){
 const {M,add,slab,cyl,many,ball}=kit(T),g=new T.Group(),r=rng('wreck-hull'+seed);add(g,slab(6,5,62),M.rust,0,0,-2);for(let i=0;i<4;i++)for(const s of [-1,1]){if(i===2&&s===1)continue;add(g,slab(8,8,12),i%2?M.rust:M.hull,s*7.4+(r()-.5),(r()-.5)*1.4,-20+i*13.4,(r()-.5)*.08,(r()-.5)*.1,(r()-.5)*.14);}
 add(g,slab(13,8,12),M.pale,.4,2,33,0,.06,.03);many(g,new T.BoxGeometry(1.4,.7,.2),M.black,Array.from({length:6},(_,i)=>[-3.6+i*1.6,3.4,39.2]));add(g,slab(17,10,14),M.deep,0,0,-32,0,-.05,.04);for(const s of [-1,1])add(g,cyl(2.6,3.6,8,32),M.black,s*5,0,-42,Math.PI/2);
 // The tear, with ribs bare and pieces that never drifted far.
 for(let i=0;i<9;i++)add(g,slab(.4,7.5-r()*2,.5,.05),M.rust,10.6+r()*1.4,(r()-.5)*2,1.5+i*1.4,r()*.4,0,(r()-.5)*.9);many(g,slab(1,1,1,.12),M.rust,Array.from({length:70},()=>[8+r()*26,(r()-.5)*24,-10+r()*34,.3+r()*2.4,.1+r()*.5,.4+r()*2.6,r()*6,r()*6,r()*6]));many(g,slab(1,1,1,.1),M.deep,Array.from({length:70},()=>[(r()-.5)*7,2.8+r()*.8,-28+r()*56,.6+r()*2,.5+r(),.8+r()*4]));
 add(g,slab(.5,3.4,.5),M.amber,-6.9,2,33.5);g.userData={blink:add(g,ball(.5,10),M.red.clone(),0,7,33)};return g;
}
function buildRelay(T){const {M,add,slab,cyl,ball}=kit(T),g=new T.Group();add(g,cyl(2.3,2.3,6,12),M.foil);add(g,cyl(2.6,2.6,1,12),M.deep,0,-2);const dish=add(g,new T.SphereGeometry(5.2,40,14,0,6.283,0,.95),M.pale,0,7.4,0,Math.PI);dish.material=M.pale.clone();dish.material.side=T.DoubleSide;add(g,cyl(.12,.12,5,8),M.deep,0,6.6);for(const s of [-1,1]){add(g,slab(12,3.6,.2),M.solar,s*8.6,s>0?0:-.6,0,0,s>0?0:.5,s>0?0:-.25);add(g,cyl(.2,.2,3,8),M.deep,s*2.6,0,0,0,0,Math.PI/2);}g.userData={blink:add(g,ball(.35,10),M.red.clone(),0,-3.6),panel:g.children[6]};return g;}
function buildPod(T){const {M,add,slab,cyl,ball}=kit(T),g=new T.Group();add(g,cyl(1.25,1.25,3.4,24),M.orange,0,0,0,Math.PI/2);for(const z of [-1.5,0,1.5])add(g,new T.TorusGeometry(1.3,.14,8,32),M.deep,0,0,z);add(g,slab(1,.3,1.4),M.pale,0,1.3);g.userData={blink:add(g,ball(.22,8),M.amber.clone(),0,1.6)};return g;}
function buildBoat(T){const {M,add,slab,cyl,ball}=kit(T),g=new T.Group();add(g,new T.CapsuleGeometry(2.4,7,10,28),M.pale,0,0,0,Math.PI/2);add(g,slab(5.4,1.2,6),M.orange,0,-1.6,-.6);for(const s of [-1,1]){add(g,cyl(.9,1.2,2.6,20),M.deep,s*2.2,.4,-4.8,Math.PI/2);add(g,slab(.1,.8,3.4),M.lit,s*2.35,.5,1);}add(g,cyl(1.2,1.2,1,24),M.deep,0,2.4,0);g.userData={blink:add(g,ball(.35,10),M.red.clone(),0,3.3)};return g;}
function buildRaider(T){const {M,add,slab,cyl}=kit(T),g=new T.Group(),eng=[];add(g,slab(2.6,2,9),M.rust,0,0,0);add(g,slab(2,1.2,3.6),M.black,0,.9,2.6);for(const s of [-1,1]){add(g,slab(5,.35,3.4),M.deep,s*3.4,-.2,-1,0,s*.35,s*-.18);add(g,cyl(.7,1,4,20),M.hull,s*2.2,.1,-3,Math.PI/2);add(g,cyl(.12,.12,3.6,8),M.black,s*5,-.7,1.6,Math.PI/2);eng.push(add(g,cyl(.75,.75,.2,20),M.orange,s*2.2,.1,-5.1,Math.PI/2));}for(const e of eng)e.material=mat('orfire',0x100400,{emissive:0xff7a2a,glow:5});g.userData.nozzles=eng;return g;}
function buildEscort(T,i){const {M,add,slab,cyl,many}=kit(T),g=new T.Group();g.userData.nozzles=[];add(g,slab(9,7,46),i%2?M.olive:M.hull);add(g,slab(14,9,12),M.deep,0,0,-24);add(g,slab(6,4,9),M.pale,0,5,12);for(const s of [-1,1]){add(g,slab(5,5,26),i%2?M.hull:M.orange,s*7,-.6,0);add(g,cyl(2,2.8,5,28),M.black,s*4,0,-32,Math.PI/2);g.userData.nozzles.push(add(g,cyl(1.9,1.9,.2,28),M.cold,s*4,0,-34.6,Math.PI/2));}many(g,new T.BoxGeometry(.2,.4,.9),M.lit,Array.from({length:24},(_,k)=>[(k%2?1:-1)*3.1,5+(k%4>1?.7:0),8+Math.floor(k/4)*1.5]));return g;}
function buildBarge(T,i=0){const {M,add,slab,cyl,many}=kit(T),g=new T.Group(),hue=[M.olive,M.rust,M.orange];add(g,slab(3.4,1.2,20),M.deep);add(g,slab(4.6,3.6,4),M.pale,0,1.4,8.6);many(g,new T.BoxGeometry(.7,.5,.1),M.lit,[-1.4,-.5,.5,1.4].map(x=>[x,2,10.65]));for(let k=0;k<8;k++)add(g,slab(2.3,2.3,3.3),hue[(k+i)%3],k%2?1.4:-1.4,k<4&&k%3?1.8:-1.8+(k>5?3.6:0),4-Math.floor(k/2)*3.6);for(const s of [-1,1])add(g,cyl(.8,1.2,2.4,22),M.black,s*1.6,0,-10.6,Math.PI/2);g.userData={nozzles:[-1,1].map(s=>add(g,cyl(.7,.7,.15,22),M.cold,s*1.6,0,-11.9,Math.PI/2)),blink:add(g,new T.SphereGeometry(.3,10,8),M.amber.clone(),0,3.6,8.6)};return g;}
function buildGate(T){const {M,add,slab,cyl,ball}=kit(T),g=new T.Group();for(const s of [-1,1]){add(g,cyl(1,1,3.4,24),M.orange,s*26);add(g,cyl(1.3,1.3,.5,24),M.deep,s*26,-1.2);add(g,cyl(.09,.09,5,10),M.deep,s*26,3.8);add(g,ball(.42,12),M.amber,s*26,6.4);add(g,slab(.15,1.4,3),M.solar,s*28.4);for(let i=0;i<6;i++)add(g,ball(.34,10),M.amber,s*(24-i*1.6),-3,5+i*11);}return g;}
// The dry dock: four long beams and their hoops, and inside, a hull that gains plates with every day.
function buildYard(T,c){
 const {M,add,slab,cyl,ball}=kit(T),g=new T.Group(),lat=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(g,cyl(r,r,A.distanceTo(B),10),M.deep);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());return o;};
 for(const x of [-22,22])for(const y of [-17,17]){for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])lat([x+i,y+j,-46],[x+i,y+j,46],.2);for(let k=0;k<12;k++){const z=-46+k*8;lat([x-1,y-1,z],[x+1,y+1,z+4],.1);lat([x+1,y+1,z+4],[x-1,y-1,z+8],.1);}add(g,slab(3.4,3.4,4),M.orange,x,y,-46);add(g,slab(3.4,3.4,4),M.orange,x,y,46);for(const z of [-46,0,46])add(g,ball(.5,12),M.amber,x+Math.sign(x)*2,y,z);}
 for(const z of [-40,-13,13,40]){for(const y of [-17,17])add(g,slab(42,1.1,1.1),M.deep,0,y,z);for(const x of [-22,22])add(g,slab(1.1,32,1.1),M.deep,x,0,z);}
 add(g,slab(12,6,9),M.pale,31,6,10);for(let i=0;i<8;i++)add(g,slab(.9,.7,.15),M.lit,27.6+i*1,7,14.6);for(let i=0;i<4;i++)add(g,slab(3.4,3,7),[M.olive,M.rust,M.orange,M.olive][i],-28.5,-9+i*3.6,-24+i*9);
 // The hull: keel and frames first, then its plates from stern to bow.
 const hull=buildEscort(T,1),k=Math.max(.04,Math.min(1,c.built??0));for(let i=0;i<13;i++){const z=-26+i*4,o=add(g,new T.TorusGeometry(5.2,.22,8,28),M.rust,0,0,z);o.scale.set(1,.86,1);}add(g,slab(1.2,1,52),M.rust,0,-4.6,-2);
 const parts=[...hull.children];parts.forEach((o,i)=>{o.visible=i/parts.length<k;});hull.scale.setScalar(.98);g.add(hull);const arm=new T.Group();g.add(arm);add(arm,slab(1.6,1.6,30),M.orange,0,13,0);add(arm,cyl(.5,.5,8,14),M.pale,0,9,8);add(arm,cyl(.2,.35,2,12),M.black,0,4.6,8);
 const spark=[[4.8,3.6,-6],[-5,1,9],[0,5.2,20]].map(p=>add(g,ball(.34,12),M.cold.clone(),...p));g.userData={arm,spark};return g;
}
// What the pilot sees from the escape seat: one round pane, a harness, a bottle of air.
function buildSeat(T){
 const {M,add,cyl,slab}=kit(T),g=new T.Group(),lin=new T.MeshStandardMaterial({color:0x3a3f3d,roughness:.85,side:T.BackSide}),lin2=enhance(new T.MeshStandardMaterial({color:0x474d4a,roughness:.8,metalness:.2}),'station');const shell=add(g,new T.CylinderGeometry(.62,.95,1.5,48,1,true).rotateX(Math.PI/2),lin,0,0,-.35);shell.castShadow=false;
 const face=new T.RingGeometry(.44,1.7,64,6);add(g,face,lin2,0,0,-1.04);add(g,new T.TorusGeometry(.45,.035,14,64),M.pale,0,0,-1.03);for(let i=0;i<16;i++)add(g,cyl(.012,.012,.02,8),M.pale,Math.cos(i*.3927)*.54,Math.sin(i*.3927)*.54,-1.02,Math.PI/2);for(const s of [-1,1]){add(g,cyl(.018,.018,.9,12),M.orange,s*.5,-.1,-.75,1.2,0,s*.25);add(g,slab(.05,.5,.02),M.orange,s*.17,-.55,-.62,-.5);}
 add(g,cyl(.055,.055,.34,20),M.foil,.4,-.38,-.86,0,0,.5);add(g,slab(.24,.1,.05),M.black,0,-.5,-.95,-.4);const lamp=new T.PointLight(0xffb070,.5,2,1.6);lamp.position.set(0,.2,-.4);g.add(lamp);g.traverse(o=>{o.castShadow=false;});return g;
}
// High Roads, over Earth: a great open arc of housing towers looking inward, a mast through its heart, two collars on the axle.
// Our own station: no part of it follows one that was filmed.
function buildHaven(T){
 const {M,add,slab,cyl,many,ball}=kit(T),g=new T.Group(),r=rng('high-roads'),R=150,N=26,A=1.95;add(g,cyl(9,9,74,48),M.hull,0,0,0,0,0,Math.PI/2);add(g,cyl(17,17,24,64),M.pale,0,0,0,0,0,Math.PI/2);for(const s of [-1,1])add(g,cyl(13,17,5,64),M.deep,s*14.5,0,0,0,0,-s*Math.PI/2);
 for(const s of [-1,1]){add(g,cyl(5,8,10,40),M.deep,s*42,0,0,0,0,-s*Math.PI/2);add(g,new T.TorusGeometry(4.6,.5,12,56),M.foil,s*47,0,0,0,Math.PI/2);for(let i=0;i<8;i++){const a=i*.785;add(g,ball(.45,10),M.green,s*47.4,Math.cos(a)*4.6,Math.sin(a)*4.6);}for(let i=0;i<5;i++)for(const q of [-1,1])add(g,ball(.38,10),M.amber,s*(56+i*8),-3.2-i*.5,q*(3.4+i*1.1));}
 // Mast: stacked drums, tanks in clusters, a comb of radiators below, a crown of dishes above.
 for(const q of HAVEN_MAST_LAYOUT){const t=HAVEN_MAST_TEMPLATES[q.mesh];add(g,t.type==='capsule'?new T.CapsuleGeometry(...t.args):cyl(...t.args),M[q.material],...q.at);}
 for(const q of HAVEN_RADIATOR_LAYOUT){add(g,slab(...q.panel.size),M.pale,...q.panel.at);add(g,slab(...q.strip.size),M.deep,...q.strip.at);}add(g,cyl(.8,2.4,60,20),M.deep,0,158,0);for(let i=0;i<3;i++){const a=i*2.1,d=add(g,new T.SphereGeometry(8,40,16,0,6.3,0,.95),M.pale,Math.cos(a)*13,140+i*9,Math.sin(a)*13,.9,a,0);d.material=M.pale;add(g,cyl(.5,.5,13,10),M.deep,Math.cos(a)*7,138+i*9,Math.sin(a)*7,0,-a,Math.PI/2);}add(g,ball(1.3,14),M.red,0,189,0);
 // Arc: a double keel, a tower at every step, streets of windows on the inner face, hangars on the back.
 const p=a=>[0,Math.sin(a)*R,-Math.cos(a)*R];for(const [x,q,w] of [[-7,R+9,1.5],[7,R+9,1.5],[0,R-3,2.4]]){const c=new T.EllipseCurve(0,0,q,q,-A-.06,A+.06),pts=c.getPoints(90).map(v=>new T.Vector3(x,v.y,-v.x));add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),120,w,12),x?M.deep:M.hull);}
 const lit=[],cold=[];for(let i=0;i<=N;i++){const a=-A+i*A*2/N,[,y,z]=p(a),h=13+r()*13,w=9+r()*5,t=new T.Group();t.position.set(0,y,z);t.rotation.x=-a+Math.PI/2;g.add(t);
  // In the tower's own frame +y points away from the heart of the arc.
  const m=[M.pale,M.hull,M.hull,M.olive,M.pale,M.rust][Math.floor(r()*6)];for(const s of [-1,1]){const H=h*(.7+r()*.5);add(t,slab(w,H,11.5),m,s*(w/2+3.4),-H/2+4,0);add(t,slab(w*.7,3,8),M.deep,s*(w/2+3.4),-H+3,0);if(r()<.4)add(t,cyl(.12,.12,9,8),M.deep,s*(w/2+3.4)+2,-H-2,2);
   for(let k=0;k<26;k++){const f=Math.floor(r()*3),yy=2-Math.floor(r()*Math.floor(H/1.7))*1.7;t.updateMatrix();const v=new T.Vector3(...(f===0?[s*(w/2+3.4)+(r()-.5)*w*.8,yy,5.8]:f===1?[s*(w/2+3.4)+(r()-.5)*w*.8,yy,-5.8]:[s*(w+3.45),yy,(r()-.5)*9])).applyMatrix4(t.matrix);(r()<.8?lit:cold).push([v.x,v.y,v.z,1,1,1,-a+Math.PI/2]);}}
  add(t,slab(7.6,6,10),M.deep,0,2,0);if(i%4===1){add(t,slab(20,8,13),M.hull,0,14,0);add(t,slab(14,.4,9),M.black,0,18.2,0);for(const s of [-1,1])add(t,slab(.4,.5,9),M.amber,s*7.4,18.3,0);}if(i%5===3){add(t,cyl(.4,.4,26,12),M.deep,0,24,0);for(const s of [-1,1]){add(t,slab(17,.25,9),M.solar,s*10,33,0);add(t,slab(17,.25,9),M.solar,s*10,22,0);}}}
 many(g,new T.BoxGeometry(.75,.6,.75),M.lit,lit);many(g,new T.BoxGeometry(.75,.6,.75),M.cold,cold);
 // Spokes carry the lifts from the mast to the arc.
 for(const a of [-1.5,-.75,0,.75,1.5]){const [,y,z]=p(a),L=R-8,o=add(g,cyl(2.1,2.1,L,20),M.hull,0,y*.5,z*.5);o.rotation.x=Math.atan2(z,y);for(const s of [-1,1]){const q=add(g,cyl(.35,.35,L,8),M.orange,s*3.4,y*.5,z*.5);q.rotation.x=o.rotation.x;}for(let k=1;k<9;k++)add(g,slab(8.4,1,1.6),M.deep,0,y*k/9,z*k/9).rotation.x=o.rotation.x;}
 for(const a of [-A-.1,A+.1]){const [,y,z]=p(a);add(g,ball(1.2,14),M.red,0,y,z);}g.userData={blink:add(g,ball(1,12),M.amber.clone(),0,-134,0)};return g;
}
const MAKE={haven:buildHaven,yard:buildYard,corridor:buildGate,barge:(T,c)=>buildBarge(T,c.lane),home:buildVesta,port:buildPort,wreck:T=>buildWreck(T),derelict:T=>buildWreck(T,2),relay:buildRelay,pod:buildPod,distress:buildBoat,raider:buildRaider};
// The survey flight owns these instances and releases them when their
// local orbital frame is unloaded. The V211 scene keeps its own vessels.
export function buildOrbitalContact(T,contact){
 if(contact.kind==='fleet')return buildEscort(T,contact.lane);
 if(contact.kind==='escort')return buildRaider(T);
 const make=MAKE[contact.skin??contact.kind];
 return make(T,contact);
}
const sunDir=[-.5,.35,-.79];
export function sky(T,scene,color,seed,{planet:at=[-2300,-1500,2500],radius=1500,gas=false,earth=null}={}){
 const g=new T.Group(),real=earth&&earthReady();g.add(buildStars(T,2600,5200));const p=real?buildEarth(T,{radius,sun:sunDir,site:earth.site??undefined,face:earth.face??at.map(v=>-v)}):buildPlanet(T,{color,seed,radius,sun:sunDir,air:gas?1.2:.9});p.position.set(...at);g.add(p);
 const sun=new T.DirectionalLight(0xfff2dc,4.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-150,right:150,top:150,bottom:-150,near:10,far:900});sun.shadow.bias=-.0012;sun.shadow.normalBias=.35;g.add(sun,sun.target,new T.HemisphereLight(color,0x12181c,1.1));
 const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),k=q.createRadialGradient(64,64,0,64,64,64);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.09,'rgba(255,246,226,1)');k.addColorStop(.2,'rgba(255,220,170,.28)');k.addColorStop(1,'rgba(255,190,120,0)');q.fillStyle=k;q.fillRect(0,0,128,128);const t=new T.CanvasTexture(c),disc=new T.Sprite(new T.SpriteMaterial({map:t,blending:T.AdditiveBlending,depthWrite:false,fog:false}));disc.position.set(...sunDir.map(v=>v*4800));disc.scale.setScalar(900);g.add(disc);scene.add(g);
 return {g,planet:p,follow(x,y,z){sun.target.position.set(x,y,z);sun.position.set(x+sunDir[0]*420,y+sunDir[1]*420,z+sunDir[2]*420);},time(v){(real?p.userData.u.t:p.userData.time).value=v;}};
}
export const lens=(scene,camera,fov)=>{const was={near:camera.near,far:camera.far,fov:camera.fov,bg:scene.background,fog:scene.fog,env:scene.environmentIntensity};camera.near=.12;camera.far=11000;camera.fov=fov;camera.updateProjectionMatrix();scene.fog=null;scene.background=scene.background??null;return ()=>{Object.assign(camera,{near:was.near,far:was.far,fov:was.fov});camera.updateProjectionMatrix();scene.fog=was.fog;scene.background=was.bg;scene.environmentIntensity=was.env;};};
export const clear=g=>{const seen=new Set();g.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}if(o.isInstancedMesh)o.dispose();if(o.isSprite){o.material.map?.dispose();o.material.dispose();}if(o.shadow?.map)o.shadow.map.dispose();});};
// A worn body: broad swells, then craters with a raised lip, closed at the seam and the poles.
function boulder(T,n,seed,count,swell){
 const g=new T.SphereGeometry(1,n,Math.round(n*.62)),p=g.attributes.position,v=new T.Vector3(),r=rng('boulder'+seed),pits=Array.from({length:count},()=>{const a=r()*6.283,y=r()*2-1,k=Math.sqrt(1-y*y);return [new T.Vector3(Math.cos(a)*k,y,Math.sin(a)*k),.05+Math.pow(r(),3)*.42];}),col=[];
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let h=1+swell*(Math.sin(v.x*2.3+seed)*Math.sin(v.y*2.9+1)*Math.sin(v.z*2.1+2)*1.6+Math.sin(v.x*6+v.y*4)*Math.sin(v.z*7+seed)*.3)+Math.sin(v.x*23+v.z*11)*Math.sin(v.y*19+v.x*7)*.004,c=.86;for(const [o,w] of pits){const d=v.distanceTo(o)/w;if(d<1.5){const depth=w*(swell>.1?.12:.075);h+=d<1?-depth*(1-d*d*d*d)+depth*.35*d*d*d*d:depth*.35*Math.pow(1-(d-1)*2,2);c+=d<.8?-.13:d<1.15?.1:0;}}
  p.setXYZ(i,v.x*h,v.y*h*(swell>.1?.82:1),v.z*h);c=Math.max(.4,Math.min(1.1,c));col.push(c,c*.98,c*.95);}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 // The seam is two rows of the same points: give them one normal.
 const q=g.attributes.normal,row=n+1;for(let y=0;y<=Math.round(n*.62);y++){const a=y*row,b=a+n,m=[0,1,2].map(k=>q.array[a*3+k]+q.array[b*3+k]),L=Math.hypot(...m)||1;for(const k of [0,1,2])q.array[a*3+k]=q.array[b*3+k]=m[k]/L;}return g;
}
export function createOrbitView(T,scene,camera,orbit,{fov=75,quality=1,site=null}={}){
 const restore=lens(scene,camera,fov);scene.background=new T.Color(0x010204);scene.environmentIntensity=.45;const root=new T.Group();scene.add(root);const w=worldOf(orbit.worldId),air=sky(T,root,w.color,(w.x*7+w.y*3)%23,{earth:orbit.worldId===SOL?{site}:null,gas:w.sky==='gas',radius:w.sky==='gas'?1900:1500}),models=new Map();
 const rockGeo=boulder(T,quality>.6?56:32,3,9,.3),moonGeo=boulder(T,quality>.6?220:120,11,90,.05);
 const stone=enhance(new T.MeshStandardMaterial({color:0x857b70,roughness:.95,vertexColors:true}),'rock'),rocks=new T.InstancedMesh(rockGeo,stone,orbit.rocks.length),q=new T.Object3D();orbit.rocks.forEach((k,i)=>{q.position.set(...k.pos);q.rotation.set(k.spin,k.spin*1.7,0);q.scale.setScalar(k.r);q.updateMatrix();rocks.setMatrixAt(i,q.matrix);});rocks.castShadow=rocks.receiveShadow=true;rocks.frustumCulled=false;root.add(rocks);
 orbit.contacts.forEach((c,i)=>{const g=c.kind==='moon'?new T.Group().add(new T.Mesh(moonGeo,stone)):c.kind==='fleet'?buildEscort(T,i):MAKE[c.skin??c.kind](T,c);if(c.kind==='moon')g.children[0].scale.setScalar(93);if(c.kind==='raider')g.scale.setScalar(1.5);root.add(g);models.set(c.id,g);});
 // Tracers, sparks and blasts: one pool of points of light each.
 const glow=(n,color,geo)=>{const o=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),n);o.count=0;o.frustumCulled=false;root.add(o);return o;},bolt=new T.CylinderGeometry(.09,.09,9,6).rotateX(Math.PI/2),mine=glow(60,new T.Color(3,2.2,1),bolt),theirs=glow(80,new T.Color(3.4,.7,.3),bolt),puff=glow(260,new T.Color(2.6,1.3,.5),new T.IcosahedronGeometry(1,1)),bits=[];
 const cable=new T.Mesh(new T.CylinderGeometry(.05,.05,1,6).rotateX(Math.PI/2),mat('orcab',0x101214,{rough:.6,metal:.5}));root.add(cable);
 const cockpit=buildCockpit(T);cockpit.position.y-=.03;camera.add(cockpit);const lamp=new T.SpotLight(0xf4f8ff,2600,260,.42,.6,1.7);camera.add(lamp,lamp.target);lamp.position.set(0,-1,-2);lamp.target.position.set(0,-1,-20);
 const dust=new T.BufferGeometry(),dp=new Float32Array(260*3),dr=rng('orbit-dust');for(let i=0;i<dp.length;i++)dp[i]=(dr()-.5)*120;dust.setAttribute('position',new T.BufferAttribute(dp,3));const motes=new T.Points(dust,new T.PointsMaterial({color:0x9fb0bc,size:.09,transparent:true,opacity:.7,depthWrite:false}));motes.frustumCulled=false;root.add(motes);
 const place=(o,i,p,d,s=1)=>{q.position.set(...p);q.scale.setScalar(s);if(d)q.lookAt(p[0]+d[0],p[1]+d[1],p[2]+d[2]);q.updateMatrix();o.setMatrixAt(i,q.matrix);};
 const burst=(p,n,power,life)=>{for(let i=0;i<n&&bits.length<250;i++){const a=Math.random()*6.283,y=Math.random()*2-1,k=Math.sqrt(1-y*y),s=power*(.3+Math.random());bits.push({p:[...p],v:[Math.cos(a)*k*s,y*s,Math.sin(a)*k*s],t:life*(.5+Math.random()),n:life,r:power*.05});}};
 const jets=createGasPlumes(T,root,quality);
 let seat=null;return {models,jets,volumeLevel:jets.volumeLevel,event(e){if(e.type==='ejected'){{const v=facing(orbit.player.yaw,orbit.player.pitch);burst(e.pos.map((x,n)=>x+v[n]*34),70,30,1.9);}camera.remove(cockpit);seat=buildSeat(T);camera.add(seat);}if(e.type==='strike')burst(e.pos,5,18,.4);if(e.type==='spark')burst(e.pos,3,10,.3);if(e.type==='kill')burst(e.pos,90,46,1.8);},
  update(dt,time,{shake=true,third=false}={}){
   const p=orbit.player,jig=shake?(p.shake*.35+(p.burn??0)*.012):0,j=k=>Math.sin(time*k)*jig;{let d=200;for(const c of orbit.contacts)if(!c.stowed&&!c.done&&c.id!==p.tow)d=Math.min(d,orbit.gap(c));lamp.intensity+=(2600*Math.max(.015,Math.min(1,Math.pow(Math.max(0,d)/80,1.7)))-lamp.intensity)*Math.min(1,dt*5);}camera.position.set(p.pos[0],p.pos[1],p.pos[2]);camera.rotation.set(p.pitch+j(41)*.03,p.yaw+Math.PI,p.roll*-.5+j(33)*.04,'YXZ');air.follow(...p.pos);air.time(time);air.g.position.set(p.pos[0]*.6,p.pos[1]*.6,p.pos[2]*.6);
   for(const c of orbit.contacts){const g=models.get(c.id);g.visible=!c.stowed&&!(c.kind==='raider'&&c.done);g.position.set(...c.pos);g.rotation.set(-(c.pitch??0),c.yaw,-(c.bank??0)*.9,'YXZ');if(c.kind==='pod')g.rotation.z=c.id===p.tow?0:time*.3;const b=g.userData.blink;if(b){b.visible=!c.done&&(time*1.1+c.yaw)%1<.22;}if(g.userData.wheel)g.userData.wheel.rotation.x=orbit.time*RING_PORT.wheelRate;if(c.kind==='relay'&&g.userData.panel){const k=c.done?0:.5;g.rotation.z=c.done?0:.35;g.userData.panel.rotation.y+=(k-g.userData.panel.rotation.y)*Math.min(1,dt);}if(g.userData.arm){const z=c.done?30:Math.sin(time*.11)*18;g.userData.arm.position.z=z;g.userData.spark.forEach((s,i)=>{const on=Math.sin(time*(1.3+i*.4)+i*2)>.1;s.material.emissiveIntensity=on?2+7*Math.abs(Math.sin(time*(37+i*9))):.05;});}if(g.userData.drum)g.userData.drum.rotation.z=time*.12;if(g.userData.eng)for(const e of g.userData.eng)e.material.emissiveIntensity=.5;}
   if(jets.begin(camera,time)){approachJets(jets,orbit.contacts,models);jets.end();}
   let a=0,b=0;for(const s of orbit.shots)if(s.foe){if(b<80)place(theirs,b++,s.pos,s.vel);}else if(a<60)place(mine,a++,s.pos,s.vel);mine.count=a;theirs.count=b;mine.instanceMatrix.needsUpdate=theirs.instanceMatrix.needsUpdate=true;
   for(let i=bits.length-1;i>=0;i--){const s=bits[i];s.t-=dt;if(s.t<=0){bits.splice(i,1);continue;}for(let n=0;n<3;n++)s.p[n]+=s.v[n]*dt;}bits.forEach((s,i)=>place(puff,i,s.p,null,s.r*Math.min(1,s.t/s.n*1.6)));puff.count=bits.length;puff.instanceMatrix.needsUpdate=true;
   const tow=p.tow&&orbit.contacts.find(c=>c.id===p.tow);cable.visible=Boolean(tow);if(tow){const o=[p.pos[0]-Math.sin(p.yaw)*2,p.pos[1]-2,p.pos[2]-Math.cos(p.yaw)*2],d=[0,1,2].map(n=>tow.pos[n]-o[n]),L=Math.hypot(...d);cable.position.set(...o.map((x,n)=>x+d[n]/2));cable.scale.set(1,1,L);cable.lookAt(...tow.pos);}
   for(let i=0;i<dp.length;i+=3)for(let n=0;n<3;n++){let k=dp[i+n]-p.pos[n];if(k>60)dp[i+n]-=120*Math.ceil((k-60)/120);else if(k<-60)dp[i+n]+=120*Math.ceil((-60-k)/120);}dust.attributes.position.needsUpdate=true;
  },
  dispose(){jets.dispose();camera.remove(cockpit,lamp,lamp.target);if(seat){camera.remove(seat);clear(seat);}scene.remove(root);clear(root);root.traverse(o=>{if(o.isLight)o.dispose?.();});restore();}};
}
// The crossing. The eye floats beside VESTA-6: a world falls behind, the stars draw out, the dark, another world.
export function createVoyageView(T,scene,camera,{from,to}){
 const restore=lens(scene,camera,48);scene.background=new T.Color(0x010204);scene.environmentIntensity=.45;const root=new T.Group();scene.add(root);const A=worldOf(from),B=worldOf(to),a=sky(T,root,A.color,(A.x*7+A.y*3)%23,{earth:from===SOL?{}:null,planet:[900,-700,-2600],radius:1300,gas:A.sky==='gas'}),b=sky(T,root,B.color,(B.x*7+B.y*3)%23,{earth:to===SOL?{}:null,planet:[2300,-500,2500],radius:1500,gas:B.sky==='gas'}),ship=buildVesta(T);root.add(ship);
 const n=900,sp=new Float32Array(n*6),r=rng('streaks'),geo=new T.BufferGeometry(),seed=Array.from({length:n},()=>{const k=r()*6.283,d=40+r()*420;return [Math.cos(k)*d,Math.sin(k)*d,(r()-.5)*1600];});geo.setAttribute('position',new T.BufferAttribute(sp,3));const streak=new T.LineSegments(geo,new T.LineBasicMaterial({color:new T.Color(1.6,2,2.6),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));streak.frustumCulled=false;root.add(streak);
 const flame=[];for(const e of ship.userData.eng){const f=new T.Mesh(new T.ConeGeometry(3.1,60,28,1,true).rotateX(-Math.PI/2).translate(0,0,-30),new T.MeshBasicMaterial({color:new T.Color(.5,1.1,2.2),transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));f.position.copy(e.position);ship.add(f);flame.push(f);}
 const jets=createCruiseGas(T,root,ship,flame);
 return {jets,volumeLevel:jets.volumeLevel,update(dt,time,at){
  const burn=at.id==='burn',jump=at.id==='jump',dark=at.id==='dark',come=at.id==='arrive',k=at.k,ease=k*k*(3-2*k);a.g.visible=burn||jump;b.g.visible=come;ship.visible=!dark||k<.05;
  const push=burn?.35+ease*.65:jump?1:come?Math.max(0,.7-k):.0;for(const f of flame){f.scale.set(1,1,.15+push*(1+(jets.calm?0:Math.sin(time*50)*.06)));f.visible=push>.02;}for(const e of ship.userData.eng)e.material.emissiveIntensity=.6+push*6;ship.userData.drum.rotation.z=time*.12;
  a.g.position.set(0,0,burn?-ease*500:-500-k*k*3000);const stretch=jump?k*k*900:dark?900:come?Math.max(0,1-k*5)*700:0;streak.visible=stretch>1;streak.material.opacity=dark?.5*Math.sin(Math.PI*Math.min(1,k*1.02)):.8;if(streak.visible){const run=time*900;for(let i=0;i<n;i++){const [x,y,z]=seed[i],q=((z-run)%1600+2400)%1600-800;sp.set([x,y,q,x,y,q-stretch*.4],i*6);}geo.attributes.position.needsUpdate=true;}
  ship.position.set(0,0,jump?k*k*k*900:come?-(1-ease)*300:0);if(burn||jump){camera.position.set(-120+ease*(burn?24:0)+(jump?24:0),34-(burn?ease*16:16),150-(burn?ease*40:40));camera.lookAt(0,2,burn?20-ease*10:10+k*k*260);}else if(dark){camera.position.set(0,0,0);camera.rotation.set(0,Math.PI,0,'YXZ');}else{camera.position.set(-96,-14+ease*8,-104);camera.lookAt(0,8,-20+ease*40);b.g.position.set(0,0,(1-ease)*500);}
  jets.update(camera,time,push);
  (come?b:a).follow(ship.position.x,ship.position.y,ship.position.z);(come?b:a).time(time);
 },dispose(){jets.dispose();scene.remove(root);clear(root);restore();}};
}
