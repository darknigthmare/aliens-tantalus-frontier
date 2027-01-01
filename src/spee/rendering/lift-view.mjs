import {HEIGHTS,CAB,LIFT_BUTTONS} from '../game/lift.mjs';
import {makeYardSet} from './motor-forms.mjs';
import {batchRigid} from './primitive-batch.mjs';
import {eased} from '../game/bulkheads.mjs';

const PI=Math.PI,DECKS=Object.keys(HEIGHTS);
const ID={reset:'RST',stop:'STOP',spread:'◀ | ▶',shut:'▶ | ◀',call:'↕'};
function indicator(K){
 const {T,keep}=K;
 if(typeof document==='undefined')return {material:K.metal(0x000000),paint(){}};
 const c=document.createElement('canvas');c.width=640;c.height=176;
 const g=c.getContext('2d'),map=keep(new T.CanvasTexture(c));
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const material=keep(new T.MeshBasicMaterial({map,toneMapped:false}));
 let signature='';
 const text=(s,x,y,px,color,w)=>{
  g.fillStyle=color;g.textAlign='left';g.textBaseline='middle';g.font='bold '+px+'px monospace';g.fillText(s,x,y,w);
 };
 function paint(car,fr){
  const s=car.s,k=car.nearest(),level=(s.y+4.4)/19.8,on=car.power();
  const id=[fr,on,s.backup,k,s.phase,s.target,s.queue.join(''),s.obstructed,Math.round(level*110),s.v.toFixed(1)].join('/');
  if(signature===id)return;
  signature=id;
  const green='#a9edc3',orange='#ffc268',tone=!on||s.obstructed?'#ff785f':s.backup?orange:green;
  g.fillStyle='#061413';g.fillRect(0,0,640,176);
  const title=!on?(fr?'ARRÊT  ·  RST':'STOP  ·  RST'):s.obstructed?(fr?'SEUIL OCCUPÉ':'CLEAR SILL'):
   s.target?(fr?'PONT ':'DECK ')+s.target+(s.v>0?'  ↑':'  ↓'):
   ({opening:fr?'OUVERTURE':'OPENING',hold:fr?'EN STATION':'DOCKED',closing:fr?'FERMETURE':'CLOSING',level:fr?'ALIGNEMENT':'LEVELLING'})[s.phase]??(fr?'EN ATTENTE':'STANDING BY');
  text(k,20,76,126,tone,103);
  text(title,149,47,45,tone,436);
  text(s.backup?fr?'SECOURS':'AUX':fr?'VESTA  /  04':'VESTA  /  04',150,111,30,'#83a699',200);
  text(Math.abs(s.v).toFixed(1)+' m/s',380,109,32,'#d7dbc2',210);
  g.fillStyle='#376054';g.fillRect(19,151,603,4);
  for(const deck of DECKS){
   g.fillStyle=s.queue.includes(deck)?orange:'#658373';g.fillRect(19+(HEIGHTS[deck]+4.4)*593/19.8,145,8,15);
  }
  g.fillStyle=tone;g.fillRect(16+level*593,142,14,20);map.needsUpdate=true;
 }
 return {material,paint};
}

export function createLiftView(T,scene,site,car,{lang=()=>'fr'}={}){
 const K=makeYardSet(T),{keep,box:B,node,metal:M,cyl:C}=K;
 const label=(g,value,w,h,x,y,z,ry=0,rx=0,colour)=>K.stencil(g,value,w,h,x,y,z,ry,rx,colour,true);
 const root=node(scene,'deck-lift'),landing=node(root,'landing-'+site.deck),cabin=node(root,'lift-cabin');
 const well=node(root,'lift-guideway'),interior=node(cabin,'car-interior'),outer=node(landing,'frame');
 const y0=HEIGHTS[site.deck],dark=M(0x1d2425),wall=M(0x747c78,.47,.36),pipe=M(0x4c5759,.31,.64),
  ivory=M(0xc0c1a8),yellow=M(0xd99f32),floor=M(0x3c4748),olive=M(0x464d40),rubber=M(0x101414),
  glow=c=>keep(new T.MeshBasicMaterial({color:c,toneMapped:false})),
  lit=glow(0xb9ffd4),gold=glow(0xffcb6b),alert=glow(0xff5225),white=glow(0xdce9e7);
 const sign=indicator(K);
 const panel=(g,x,y,z,w,ry=0)=>{
  const t=node(g,'display',x,y,z);t.rotation.y=ry;
  B(t,rubber,w+.083,w*.28+.058,.035,0,0,0);
  K.mesh(t,keep(new T.PlaneGeometry(w,w*.275)),sign.material,0,0,.019);
 };
 panel(outer,0,2.573,-1.69,.955);
 B(outer,dark,3.52,site.height-2.37,.25,0,(site.height+2.37)*.5,-1.858);
 B(outer,wall,3.49,.082,.34,0,2.818,-1.9);
 B(outer,pipe,3.67,.09,.39,0,2.91,-1.9);
 B(outer,floor,3.22,.024,.401,0,.008,-1.926);
 for(let i=0;i<11;i++)B(outer,i%2?dark:yellow,.163,.008,.113,(i-5)*.167,.022,-1.761);
 for(const side of [-1,1]){
  const x=side*1.30;
  B(outer,wall,.864,2.39,.21,x,1.18,-1.864);
  B(outer,dark,.084,2.36,.205,side*.903,1.18,-1.824);
  B(outer,pipe,.19,2.86,.31,side*1.666,1.407,-1.87);
  B(outer,dark,.42,.655,.049,side*1.207,1.397,-1.746);
  B(outer,yellow,.287,.025,.02,side*1.207,1.166,-1.711);
  label(outer,site.deck,.56,.58,x,2,-1.746,0,0,'#e5e2c6');
  label(outer,'L  —  04',.444,.123,x,.813,-1.746);
  for(let n=0;n<6;n++)B(outer,dark,.451,.023,.04,x,.265+n*.051,-1.746);
  B(outer,pipe,.144,site.height,2.63,side*1.744,site.height*.5,-3.23);
 }
 B(interior,floor,3.075,.13,2.584,0,-.044,-3.282);
 B(interior,dark,3.12,.104,2.7,0,2.685,-3.301);
 B(interior,wall,3.12,2.76,.125,0,1.356,CAB.back);
 B(interior,dark,1.134,1.69,.066,0,1.54,-4.513);
 B(interior,pipe,1.044,1.57,.034,0,1.537,-4.482);
 panel(interior,0,2.087,-4.445,.865);
 panel(interior,0,2.504,-2.083,.717,PI);
 for(let q=0;q<16;q++)B(interior,dark,2.875,.008,.012,0,.024,-4.403+q*.147);
 for(const side of [-1,1]){
  B(interior,wall,.711,2.71,.077,side*1.205,1.37,-2.086);
  B(interior,dark,.027,2.63,.092,side*.869,1.35,-2.099);
  B(interior,pipe,.351,.13,2.29,side*.762,2.59,-3.362);
  B(interior,white,.226,.039,2.156,side*.762,2.512,-3.362);
  B(interior,wall,.138,1.12,2.581,side*1.538,.549,-3.321);
  B(interior,wall,.138,.723,2.581,side*1.538,2.311,-3.321);
  B(interior,dark,.167,.056,2.576,side*1.533,1.109,-3.321);
  B(interior,dark,.167,.056,2.576,side*1.533,1.944,-3.321);
  B(interior,yellow,.039,.079,2.54,side*1.442,.793,-3.32);
  B(interior,pipe,.643,1.022,.113,side*.999,1.649,-4.505);
  B(interior,ivory,.642,.041,.108,side*.999,1.043,-4.498);
  for(let k=0;k<6;k++)B(interior,dark,.376,.02,.033,side*.999,1.377+.052*k,-4.443);
  for(let n=0;n<=4;n++)B(interior,pipe,.172,.84,.063,side*1.54,1.516,-4.49+n*.56);
  for(const z of [-2.4,-3.62,-4.21])C(interior,pipe,.034,.206,1.397*side,.957,z,0,0,PI/2);
  C(interior,yellow,.035,2.07,side*1.328,.96,-3.334,PI/2);
  label(interior,'V 6',.517,.255,side*.997,1.911,-4.437);
 }
 // Secured tool case is in the car frame, including its body in the collision map.
 const bag=node(cabin,'tied-case',-1.11,0,-4.05);
 B(bag,olive,.482,.552,.635,0,.31,0);B(bag,olive,.5,.092,.66,0,.61,0);
 for(const a of [-1,1])B(bag,dark,.047,.641,.679,a*.138,.341,0);
 label(bag,'SVC  04',.28,.071,0,.334,.322);
 B(interior,wall,1.74,.284,.093,0,2.505,-2.003);
 const lamp=B(interior,lit,.32,.022,.035,0,2.591,-2.14);
 // Fixed inspection lights pass the grille at their real elevations. The
 // traveller can see the deck numbers through the side windows during travel.
 for(const side of [-1,1]){
  B(well,dark,.12,26,2.81,side*1.728,7.31-y0,-3.326);
  for(let i=0;i<32;i++){
   const h=i*.798-4.9-y0;
   B(well,pipe,.047,.061,2.511,side*1.62,h,-3.323);
   if(i%2!==0)B(well,i%4===1?white:gold,.048,.045,.737,side*1.642,h+.292,-3.314);
  }
  for(const id of DECKS){
   const h=HEIGHTS[id]+1.56-y0,ry=-side*PI/2;
   B(well,yellow,.049,.595,.461,side*1.615,h,-3.109);
   label(well,id,.438,.556,side*1.584,h,-3.109,ry,0,'#241f16');
  }
  for(const z of [-2.26,-3.31,-4.424])C(well,pipe,.036,26,side*1.572,7.31-y0,z);
 }
 const leaves=[];
 for(const fixed of [true,false])for(const side of [-1,1]){
  const gate=node(fixed?landing:cabin,(fixed?'landing':'car')+'-door-'+side,0,1.18,fixed?CAB.landing-.043:CAB.front);
  const plate=node(gate,'skin');if(!fixed)plate.rotation.y=PI;
  B(plate,fixed?pipe:wall,.859,2.351,.093,0,0,0);
  B(plate,dark,.624,1.89,.016,0,.026,.053);
  B(plate,fixed?wall:pipe,.562,1.822,.022,0,.022,.066);
  B(plate,rubber,.603,.15,.021,0,.314,.07);
  for(let i=0;i<5;i++)B(plate,yellow,.054,.152,.014,-.224+i*.109,.314,.084,0,0,-.415);
  label(plate,'04',.45,.38,0,-.292,.081);
  B(plate,dark,.791,.041,.016,0,-1,.056);
  batchRigid(T,plate,keep);
  leaves.push({fixed,side,gate});
 }
 const keys=LIFT_BUTTONS.map(q=>{
  const g=node(q.inside?cabin:landing,'switch-'+q.id,q.x,q.y,q.z);
  const r=q.inside?.077:.111;
  C(g,dark,r*1.16,.025,0,0,0,PI/2);const rim=C(g,ivory,r,.018,0,0,.018,PI/2);
  const button=node(g,'face',0,0,.031);
  C(button,q.id==='stop'?M(0x881d19):dark,r*.79,.025,0,0,0,PI/2);
  label(button,ID[q.id]??q.id,r*(q.inside?1.42:1.55),r*(q.id.length===1?1.65:1.06),0,0,.014);
  return {q,button,rim};
 });
 const innerLight=new T.HemisphereLight(0xdcf0ff,0x596566,1.27);
 root.add(innerLight);
 const motor=C(cabin,pipe,.157,1.17,0,2.89,-3.3,0,0,PI/2);motor.name='hoist';
 const lamps=B(landing,lit,.358,.028,.018,0,2.784,-1.709);
 // Put moving lamps outside the instanced panels.
 cabin.attach(lamp);
 for(const group of [outer,well,interior])batchRigid(T,group,keep);
 const update=(p,camera,goal,calm=false)=>{
  const s=car.s,riding=s.rider,on=car.power();
  root.visible=riding||Math.hypot(p.x,p.z-CAB.z)<18;
  if(!root.visible)return false;
  landing.visible=!riding;
  cabin.visible=well.visible=riding||s.at===site.deck&&s.phase!=='moving';
  innerLight.visible=riding;innerLight.intensity=on?1.27:.66;
  cabin.position.y=s.y-y0;
  motor.rotation.x=s.y/.157;
  if(riding){
   camera.position.y+=cabin.position.y;
   if(!calm&&car.running)camera.position.x+=Math.sin(s.t*71)*.0014*s.v;
   camera.updateMatrixWorld(true);
  }
  const closing=s.phase==='closing',warn=s.obstructed||!on;
  lamps.material=lamp.material=warn?alert:car.running||closing?gold:lit;
  for(const {fixed,side,gate} of leaves){
   const open=fixed?(s.at===site.deck?s.landing:0):s.door;
   gate.position.x=side*CAB.halfGate*(.5+eased(open));
  }
  for(const {q,button,rim} of keys){
   const key=q.id==='call'?site.deck:q.id;
   const active=s.target===key||s.queue.includes(key);
   rim.material=key==='stop'?alert:key==='reset'&&!on?gold:active?gold:!on?pipe:
    key===s.at&&!s.target?lit:key===goal?gold:ivory;
   button.position.z=car.last===q.id?.022:.035;
  }
  sign.paint(car,lang()!=='en');return riding;
 };
 return {root,cabin,bag,well,landing,leaves,keys,update,
  dispose(){root.removeFromParent();K.drop();}
 };
}
