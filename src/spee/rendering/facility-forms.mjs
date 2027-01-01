// The lower skin of a finished building is a real enclosure. Keep its
// distinctive towers, domes, tanks and roof furniture above the ceiling.
import {mat} from './figures.mjs';
import {buildColonyBuilding,fuse} from './site-view.mjs';
const PI=Math.PI;
const departments={
 administration:0x507b84,habitat:0xb57147,life_support:0x418069,agriculture:0x678739,industry:0xc39a46,
 science_medical:0x3e879a,defense:0x737749,social:0xac6c5a,space_transport:0x5278a1,logistics:0xb48742
};
function roof(T,b,y){
 const group=buildColonyBuilding(T,b),bounds=new T.Box3().setFromObject(group);
 const cut=Math.min(y,bounds.max.y-.8);
 group.position.y+=y-cut;
 // Fused exterior geometry is a triangle list. Clip at a horizontal
 // plane, interpolating the original normals and texture coordinates.
 for(const mesh of [...group.children]){
  const g=mesh.geometry,{position:p,normal:n,uv:t}=g.attributes;
  g.computeBoundingBox();
  if(g.boundingBox.min.y>=cut)continue;
  if(g.boundingBox.max.y<cut){group.remove(mesh);g.dispose();continue;}
  const points=[],normals=[],uv=[];
  const point=i=>[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),t.getX(i),t.getY(i)];
  function emit(v){points.push(v[0],v[1],v[2]);normals.push(v[3],v[4],v[5]);uv.push(v[6],v[7]);}
  for(let i=0;i<p.count;i+=3){
   if(p.getY(i)<cut&&p.getY(i+1)<cut&&p.getY(i+2)<cut)continue;
   const a=[point(i),point(i+1),point(i+2)],out=[];
   for(let j=0;j<3;j++){
    const u=a[j],v=a[(j+1)%3];
    if(u[1]>=cut)out.push(u);
    if((u[1]<cut)!==(v[1]<cut)){
     const step=(cut-u[1])/(v[1]-u[1]);
     out.push(u.map((x,k)=>x+step*(v[k]-x)));
    }
   }
   for(let j=1;j+1<out.length;j++){emit(out[0]);emit(out[j]);emit(out[j+1]);}
  }
  g.dispose();
  if(!points.length){group.remove(mesh);continue;}
  const h=mesh.geometry=new T.BufferGeometry();
  h.setAttribute('position',new T.Float32BufferAttribute(points,3));
  h.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  h.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 }
 return group;
}
function palette(f){
 const b=f.b,theme=b.kit;
 const skin={wy:0x76828a,seegson:0xa59982,frontier:0x656861}[theme];
 const stripe={wy:0x4d637a,seegson:0xcd783a,frontier:0x975b3e}[theme];
 const paint=(name,c,r=.64,m=.22)=>mat(name,c,{rough:r,metal:m});
 const emit=(key,c,n=1.5)=>mat(key,0x151d1d,{emissive:c,glow:n});
 return {skin:paint('bk'+theme,skin),stripe:paint('bcStripe',stripe),trim:paint('bcTrim',departments[b.category]),
  wall:paint('bcWhite',theme==='seegson'?0xc9bea3:theme==='wy'?0x9ca7a9:0xa6a597),
  dark:paint('pdark',0x252b2c),steel:paint('steel',0x939998,.39,.71),grate:paint('bkf',0x505656,.72,.36),
  yellow:paint('pyl',0xc1922e),red:paint('knobr',0x983f28),leaf:paint('crop',0x659849,.98,0),
  seat:paint('cloth',0x556153,.96,.08),sheet:paint('cloth',0xc2bba1,.94,.06),
  glass:paint('conco',0x2d515c,.15,.41),wood:paint('cbpal',0x895934,.86,.07),
  indicator:emit('bcLed',0x7ae2b0),monitor:emit('bcMonitor',0x6ab9c5,.85),amber:emit('bcHot',0xf3a742),
  white:emit('bcTube',0xffe6bd,2.1),grow:emit('bcGrow',0xe8a7dd,1.7)
 };
}
function parts(T){
 const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.5,.5,1,12),ball=new T.SphereGeometry(.5,8,6);
 const group=(parent,x=0,y=0,z=0,yaw=0)=>{
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;parent.add(g);return g;
 };
 const shape=(geo,g,m,w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
  const o=new T.Mesh(geo,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o;
 };
 return {group,B:(...a)=>shape(cube,...a),C:(...a)=>shape(cylinder,...a),S:(...a)=>shape(ball,...a),
  dispose(){for(const q of [cube,cylinder,ball])q.dispose();}};
}
// Narrow dark kick plates, kit colours, department stripes, offset edges,
// warm utility light. All side portals are present in the collision plan.
function enclosure(f,g,p,{B,C,group}){
 const {b,blocks,height:H,ports}=f;
 const {skin,stripe,wall,trim,dark,steel,grate,yellow,white}=p;
 B(g,grate,b.w,.09,b.d,b.x,-.008,b.z);
 B(g,skin,b.w+.13,.22,b.d+.13,b.x,H+.11,b.z);
 for(const q of blocks){
  if(q.kind==='roof'&&q.h<.2)B(g,skin,q.w,.15,q.d,q.x,q.y+.075,q.z);
  if(!['wall','lintel','link'].includes(q.kind))continue;
  const {w,d,x,z,h,y,axis}=q;
  const a=group(g,x,y,z,axis==='x'?PI/2:0),length=axis==='x'?d:w;
  B(a,wall,length,h,.238,0,h/2);
  if(q.kind!=='lintel'){
   B(a,dark,length,.24,.31,0,.13);B(a,trim,length,.23,.26,0,1.14);
   B(a,stripe,length,.06,.265,0,1.34);B(a,skin,length,.11,.29,0,h-.3);
   const count=Math.floor(length/2.5),out=q.side%2?1:-1;
   if(q.kind==='wall'&&length>.6){
    B(a,dark,length,.13,.073,0,h-.51,out*.145);
    B(a,steel,length,.042,.08,0,h-.443,out*.151);
    B(a,skin,length,.27,.11,0,.32,out*.155);
   }
   for(let j=0;j<count;j++){
    const u=length*((j+.5)/count-.5);
    B(a,skin,.105,h-.04,.31,u,h/2);
    if(q.kind==='wall'){
     // External ribs, corner cleats, conduit and safety paint stay inside
     // the service setback. A clear strip runs under every room join.
     B(a,skin,.205,h-.24,.12,u,h/2,out*.183);
     B(a,dark,.048,h-.48,.08,u,h/2,out*.223);
     for(const y of [.37,h-.53]){
      B(a,steel,.26,.18,.09,u,y,out*.238);
      B(a,dark,.2,.04,.05,u,y,out*.265);
     }
     if(j%2===0&&h>2.9){
      B(a,dark,.98,.44,.074,u+.64,2.13,out*.167);
      B(a,p.glass,.9,.35,.08,u+.64,2.13,out*.179);
      B(a,white,.78,.045,.089,u+.64,2.27,out*.18);
      for(const i of [-1,0,1])B(a,steel,.027,.33,.084,u+.64+i*.29,2.1,out*.184);
     }
    }
    if((j+q.side)%3===1&&count>1){
     B(a,steel,.71,.44,.28,u,1.89);
     for(const r of [-.11,0,.11])B(a,dark,.6,.046,.30,u,1.89+r);
    }
   }
  }else B(a,skin,length,h,.28,0,h/2);
 }
 for(const q of ports){
  const a=group(g,q.x,0,q.z,Math.atan2(q.dx,q.dz)),through=!!q.room;
  for(const s of [-1,1]){
   B(a,dark,.19,2.56,.38,s*1.17,1.28);
   for(let j=0;j<4;j++)B(a,through?steel:yellow,.18,.2,.39,s*1.17,.37+j*.52);
  }
  B(a,dark,2.58,.22,.38,0,2.52);B(a,white,1.66,.06,.4,0,2.53);
  B(a,steel,2.2,.06,.45,0,.025);
  if(!through){
   B(a,dark,2.79,.138,.72,0,3.126,.21);
   B(a,skin,2.85,.09,.74,0,3.205,.213);
   B(a,trim,2.76,.054,.107,0,3.14,.533);
   B(a,white,1.94,.035,.15,0,3.052,.395);
   for(const s of [-1,1]){
    B(a,steel,.08,.54,.42,1.245*s,2.82,.219);
    B(a,dark,.18,.75,.19,1.386*s,2.726,.207);
    B(a,p.amber,.097,.5,.195,1.386*s,2.68,.22);
   }
  }
 }
 for(const q of f.links)B(g,grate,q.w,.08,q.d,q.x,-.004,q.z);
 // Clearly marked pedestrian spine, even under the processor.
 for(const s of [-1,1])B(g,yellow,.034,.012,b.d-.6,b.x+s*.9,.043,b.z);
 const spans=Math.min(8,Math.max(1,Math.round((b.d-1)/4)));
 for(let j=0;j<spans;j++){
  const z=b.z+b.d*((j+.5)/spans-.5);
  B(g,dark,2.46,.11,.54,b.x,H-.08,z);
  for(const s of [-1,1])B(g,white,2.16,.06,.12,b.x,H-.155,z+s*.108);
  if(H>3.1)B(g,steel,b.w-.3,.14,.12,b.x,H-.09,z+.5);
  for(const s of [-1,1]){
   B(g,dark,.24,.01,b.d/spans-.08,b.x+s*.68,.041,z);
   for(let k=0;k<8;k++)B(g,steel,.192,.014,.028,b.x+s*.68,.045,z+((k+.5)/8-.5)*(b.d/spans-.1));
  }
 }
 for(const s of [-1,1])C(g,stripe,.13,b.d-.48,.13,b.x+s*1.24,H-.18,b.z,PI/2);
}

function furnishings(q,parent,p,shape){
 const {group}=shape,g=group(parent,q.x,0,q.z,q.yaw);
 const side=Math.abs(Math.sin(q.yaw))>.5;
 g.scale.set(side?q.d:q.w,q.h,side?q.w:q.d);
 const {skin,stripe,wall,trim,dark,steel,grate,seat,sheet,yellow,red,leaf,glass,wood,indicator,monitor,amber,white,grow}=p;
 const b=(m,...v)=>shape.B(g,m,...v),c=(m,...v)=>shape.C(g,m,...v),s=(m,...v)=>shape.S(g,m,...v);
 const rails=(r=.43,h=1)=>{for(const x of [-r,r])for(const z of [-r,r])b(steel,.044,h,.044,x,h/2,z);};
 const shelf=y=>b(skin,.94,.055,.92,0,y,0);
 const crt=(x,y,z,screen=monitor)=>{
  b(dark,.34,.275,.25,x,y,z);b(screen,.28,.19,.018,x,y+.015,z+.131);
  for(let i=0;i<3;i++)b(dark,.14-i*.025,.011,.012,x-.05,y-.022+.031*i,z+.143);
  b(indicator,.034,.013,.012,x+.11,y-.109,z+.14);
 };
 const kind=q.piece;
 switch(kind){
  case'bunk':case'cot':case'bed':{
   const stacked=kind==='bunk';rails(.43,stacked?1:.63);
   for(const y of stacked?[.19,.67]:[.5]){
    b(dark,.98,.06,.93,0,y);b(stacked?seat:wall,.93,.1,.86,0,y+.078);
    b(sheet,.28,.069,.71,.302,y+.153);b(stacked?stripe:trim,.35,.027,.84,-.235,y+.14);
   }
   if(stacked){
    for(let i=0;i<6;i++)b(steel,.2,.018,.036,.34,.1+i*.12,.45);
    b(steel,.59,.024,.021,-.11,.88,.435);
   }else{b(steel,.7,.04,.063,0,.81,.405);b(red,.155,.035,.038,0,.5,.477);}
   break;
  }
  case'archive':case'stores':case'cold':case'locker':case'rack':{
   rails();for(const h of [.07,.37,.67,.95])shelf(h);
   for(let j=0;j<3;j++){
    const y=.22+j*.294;
    if(kind==='archive'){
     for(let i=0;i<7;i++){
      const x=-.36+i*.12;
      b(i%3?stripe:sheet,.105,.23,.55,x,y);b(wood,.061,.025,.02,x,y+.03,.28);
     }
    }else if(kind==='stores'){
     for(const a of [-1,1]){
      b(j%2?seat:wood,.365,.23,.72,a*.205,y);
      b(dark,.033,.24,.73,a*.205-.094,y);b(yellow,.103,.071,.02,a*.205+.05,y,.37);
     }
    }
   }
   if(kind==='locker'||kind==='cold'){
    for(const a of [-1,1]){
     b(kind==='cold'?wall:trim,.421,.84,.83,a*.221,.5);b(steel,.035,.14,.064,a*.069,.53,.42);
     for(const y of [.72,.76,.8])b(grate,.24,.016,.024,a*.23,y,.41);
    }
    b(kind==='cold'?monitor:yellow,.12,.02,.025,.246,.38,.42);
   }else if(kind==='rack'){
    b(grate,.86,.92,.07,0,.5,-.35);
    for(let i=0;i<4;i++){const x=i*.21-.32;
     b(dark,.066,.45,.2,x,.38,.28);b(steel,.044,.27,.08,x,.73,.265);
     b(trim,.12,.17,.24,x,.19,.28);
    }
    b(yellow,.91,.047,.07,0,.55,.42);b(red,.16,.09,.04,0,.54,.475);
   }
   break;
  }
  case'desk':case'table':case'bar':case'galley':case'sink':case'workbench':{
   const office=kind==='desk',communal=kind==='table';
   rails(.41,.6);shelf(.61);b(kind==='bar'?wood:steel,.96,.034,.89,0,.65);
   if(office||kind==='workbench'){
    crt(-.225,.82,-.18);b(grate,.42,.032,.17,-.22,.686,.182);
    b(office?sheet:yellow,.23,.032,.34,.243,.7,-.015,0,.19);
    if(!office)for(let i=0;i<3;i++)b(steel,.041,.09,.14,.175+i*.093,.756,-.03);
   }else if(kind==='sink'||kind==='galley'){
    b(dark,.61,.038,.44,0,.679);b(glass,.54,.031,.39,0,.69);
    c(steel,.055,.28,.05,.05,.812,-.32);b(steel,.052,.04,.28,.05,.944,-.22);
   }else for(const i of [-1,1]){
    c(sheet,.22,.025,.22,i*.223,.687,.005);c(wood,.095,.15,.095,i*.34,.742,-.21);
    if(!communal)b(amber,.19,.19,.12,i*.23,.76,-.28);
   }
   break;
  }
  case'chair':case'bench':{
   const w=kind==='chair'?.66:.98;
   for(const a of [-1,1])b(dark,.11,.44,.64,a*w*.36,.22);
   b(seat,w,.16,.8,0,.47);b(seat,w,.465,.12,0,.75,-.33);b(trim,w,.062,.14,0,.79,-.33);
   break;
  }
  case'board':case'memorial':case'glass':case'bars':case'lift':case'barrier':case'rail':{
   const jail=kind==='bars',gate=kind==='barrier'||kind==='rail';
   b(grate,.97,.09,.86,0,.055);
   for(const a of [-1,1])b(steel,.07,.87,.15,a*.415,.52);
   if(jail){
    for(let i=-3;i<=3;i++)b(dark,.034,.85,.05,i*.107,.515);
    for(const i of [.16,.72,.92])b(steel,.84,.03,.045,0,i,.052);
   }else if(gate){
    for(let i=0;i<6;i++)b(i%2?yellow:dark,.147,.13,.115,(i-2.5)*.148,.59,.091);
    b(amber,.14,.096,.2,.389,.94);
    if(kind==='rail')for(const s of [-1,1])b(steel,.94,.09,.06,0,.122,s*.31);
   }else if(kind==='lift'){
    for(const s of [-1,1])b(skin,.393,.82,.162,s*.202,.52);
    for(let i=0;i<6;i++)b(i%2?dark:yellow,.128,.048,.03,(i-2.5)*.128,.21,.091);
    b(amber,.18,.063,.078,0,.952,.023);
   }else if(kind==='memorial'){
    b(wall,.71,.88,.27,0,.533);b(grate,.55,.58,.082,0,.59,.138);
    for(let j=0;j<8;j++)b(steel,.36-(j%2)*.11,.012,.02,0,.4+j*.053,.18);
    for(let i=0;i<3;i++)b(amber,.036,.13,.036,i*.094-.094,.16,.29);
   }else{
    b(kind==='glass'?glass:dark,.8,.68,.069,0,.575);
    for(let i=0;i<5;i++)b(kind==='glass'?monitor:white,.24+(i%3)*.07,.009,.012,-.12,.41+.07*i,.04);
    b(steel,.89,.035,.13,0,.25,.09);
   }
   break;
  }
  case'server':case'radio':case'power':case'radar':case'diagnostic':case'map':{
   const map=kind==='map';
   b(dark,.91,map?.51:.96,.76,0,map?.255:.48);
   if(map){
    b(steel,.989,.058,.937,0,.527);b(glass,.89,.022,.86,0,.56);
    for(let i=0;i<7;i++){
     b(monitor,.008,.01,.815,-.36+i*.12,.573);b(monitor,.818,.01,.008,0,.573,-.36+i*.12);
     b(i%2?amber:indicator,.068,.035,.064,.24*Math.sin(i),.593,.32*Math.cos(i));
    }
   }else{
    for(const side of [-.424,.424])b(steel,.036,.97,.06,side,.5,.397);
    if(kind==='power'){
     for(const s of [-1,1]){
      b(trim,.37,.72,.078,s*.195,.55,.411);
      b(dark,.145,.22,.05,s*.2,.535,.464);b(red,.121,.047,.057,s*.2,.565,.49);
     }
    }else if(kind==='server'){
     for(let i=0;i<7;i++){
      const y=.152+i*.115;b(grate,.772,.095,.074,0,y,.392);
      for(const x of [-.27,-.192,.26])b(x>0?amber:indicator,.035,.019,.02,x,y,.438);
     }
    }else{
     crt(-.178,.72,.306,kind==='radar'?indicator:monitor);crt(.187,.72,.306);
     for(let j=0;j<4;j++)b(steel,.27,.033,.03,-.21,.2+j*.075,.397);
     b(kind==='radio'?amber:trim,.22,.17,.057,.176,.35,.41);
    }
   }
   break;
  }
  case'grow':case'trays':{
   rails();
   for(const y of [.09,.52]){
    shelf(y);b(wood,.82,.1,.79,0,y+.07);
    for(let i=0;i<6;i++)s(leaf,.22,.25,.23,(i%3-1)*.27,y+.21,i<3?-.17:.17,0,.2,i%2?-.6:.6);
    b(kind==='grow'?grow:white,.76,.022,.35,0,y+.39);
   }
   break;
  }
  case'pod':{
   b(steel,.98,.25,.72,0,.15);
   c(wall,.61,.85,.71,0,.51,0,0,0,PI/2);s(glass,.62,.48,.68,.075,.608);
   for(const a of [-1,1])c(dark,.66,.07,.766,a*.42,.51,0,0,0,PI/2);
   b(monitor,.24,.07,.05,-.136,.275,.35);break;
  }
  case'turbine':case'fan':case'scrubber':case'boiler':case'radiator':case'tank':case'vats':case'furnace':case'pump':{
   const rotor=['fan','turbine','scrubber','pump'].includes(kind),hot=['furnace','boiler','radiator'].includes(kind);
   b(grate,.97,.086,.93,0,.051);
   if(rotor){
    b(skin,.87,.76,.51,0,.475,-.12);c(steel,.84,.37,.80,0,.51,.185,PI/2);
    c(dark,.71,.06,.67,0,.51,.39,PI/2);
    for(let j=0;j<6;j++)b(kind==='fan'?grate:steel,.084,.631,.034,0,.51,.442,0,0,j*PI/6);
    c(kind==='pump'?monitor:yellow,.21,.09,.19,0,.51,.445,PI/2);
   }else{
    c(hot?stripe:kind==='vats'?leaf:steel,.78,.74,.71,0,.484);
    c(dark,.72,.086,.73,0,.91);
    for(let i=0;i<3;i++)c(grate,.814,.044,.75,0,.222+i*.218);
    for(const x of [-.376,.376])c(steel,.089,.84,.09,x,.508,.223);
    b(dark,.258,.453,.089,0,.515,.362);
    for(let i=0;i<6;i++)b(hot?amber:kind==='vats'?indicator:monitor,.175,.038,.019,0,.375+i*.057,.403);
   }
   break;
  }
  case'crates':case'ore':{
   b(wood,.94,.12,.89,0,.116);
   for(const x of [-1,1])for(const z of [-1,1]){
    b(kind==='ore'?grate:stripe,.388,.47,.37,x*.218,.414,z*.206);
    if(kind==='ore')s(wood,.41,.42,.38,x*.198,.67,z*.209);
    else b(dark,.044,.48,.38,x*.225,.419,z*.206);
   }
   break;
  }
  case'rover':{
   b(trim,.72,.39,.91,0,.413);b(skin,.679,.23,.64,0,.682,-.093);b(glass,.589,.16,.19,0,.71,.177);
   for(const a of [-1,1])for(const v of [-1,1])c(dark,.33,.13,.38,a*.403,.256,v*.281,0,0,PI/2);
   for(const a of [-1,1])b(white,.13,.07,.04,a*.216,.421,.463);break;
  }
  case'crane':case'loader':case'press':case'drill':case'beam':{
   b(dark,.87,.14,.93,0,.093);
   for(const a of [-1,1]){
    b(yellow,.09,.8,.16,a*.334,.52,-.193);b(steel,.09,.66,.1,a*.344,.451,.214);
    b(dark,.143,.126,.52,a*.31,.22,.161);
   }
   b(stripe,.81,.106,.64,0,.91,.028);
   if(kind==='drill')c(steel,.27,.65,.27,0,.54);
   else if(kind==='beam')c(white,.344,.447,.344,0,.659,.099,PI/2);
   else{
    c(steel,.123,.325,.125,0,.73);
    b(kind==='loader'?yellow:kind==='press'?steel:grate,.431,.166,.34,0,.531);
   }
   break;
  }
  default:throw Error('Missing Solstice furnishing '+kind);
 }
}

export function createFacilityView(T,f,{sign,drop,plate}){
 const {b,station:q}=f,g=new T.Group(),props=new T.Group(),shape=parts(T),p=palette(f);
 const {B,C,group}=shape,inside=f.profile.fpsInterior;
 const root=new T.Group(),surfaces=[],lamps=[];
 // Materials from figures are shared across the whole colony. Dim
 // only this workstation's own fixtures during a local power failure.
 for(const k of ['white','indicator','monitor','grow','amber']){
  const m=p[k]=p[k].clone();lamps.push([m,m.emissiveIntensity]);
 }
 root.name='facility:'+b.id;
 const top=inside?roof(T,b,f.height+.17):buildColonyBuilding(T,b);
 root.add(top);
 if(inside){
  enclosure(f,g,p,shape);
  for(const item of f.blocks)if(item.kind==='prop')furnishings(item,props,p,shape);
 }
 const body=f.blocks.find(q=>q.kind==='console'),desk=group(props,body.x,0,body.z,q.yaw);
 const depth=inside?.68:.35,w=inside?.96:.78,front=depth/2;
 B(desk,p.dark,w,.11,depth,0,.07);
 B(desk,p.skin,w-.08,1.58,depth-.08,0,.845);
 B(desk,p.wall,w,.657,depth,0,1.298);
 B(desk,p.dark,w-.054,.522,.076,0,1.312,front+.029);
 B(desk,p.dark,w-.2,.466,.059,0,.71,front-.01);
 B(desk,p.trim,w-.044,.097,.063,0,.173,front-.012);
 for(let i=0;i<5;i++){
  B(desk,p.steel,.24,.028,.055,-.113,.582+i*.048,front+.011);
  B(desk,i===1?p.amber:p.dark,.062,.032,.056,-.174+i*.078,.96,front+.023);
 }
 for(const s of [-1,1])C(desk,p.dark,.034,.6,.04,s*(w/2-.022),1.31,front+.012);
 B(desk,p.trim,w,.083,depth+.092,0,1.653,.02);
 const frame=group(root,q.x,0,q.z,q.yaw);frame.name='operator:'+b.id;
 const read=(kind)=>()=>plate(b.id,kind);
 surfaces.push(sign(frame,w-.113,.434,0,1.312,-.057,read('console'),{px:590}));
 const status=new T.MeshStandardMaterial({color:0x1d2821,emissive:0x49f1a4,emissiveIntensity:2});
 B(frame,status,w-.24,.024,.024,0,1.66,0);
 const lever=group(frame,.18,.61,-.05);
 B(lever,p.steel,.028,.2,.03,0,.084,.013);
 B(lever,p.red,.155,.069,.056,0,.205,.018);
 if(inside){
  for(const e of f.entries){
   const a=group(root,e.x,0,e.z,Math.atan2(e.dx,e.dz));
   surfaces.push(sign(a,1.89,.398,0,2.85,.221,read('entry'),{px:570}));
   B(a,status,.081,.224,.073,.994,1.62,.178);
  }
  // Wayfinding and signal lights are independent of the ambient sky.
  const path=group(root,body.x+.034,.05,body.z,body.yaw<0?PI:0);
  for(let i=0;i<3;i++)for(const r of [-1,1])B(path,status,.26,.017,.041,.44+i*.207,0,r*.107,0,r*.66);
 }
 const shell=fuse(T,g),interior=fuse(T,props);
 root.add(shell,interior);
 const lights=inside?[{cx:q.approach.x,cz:q.approach.z},{cx:b.x,cz:b.z},...f.entries.map(e=>({cx:e.x-1.6*e.dx,cz:e.z-1.6*e.dz}))]:[];
 let powered=true;
 return {root,interior,lights,frame,lever,status,
  tick(camera,report,time,use=0){
   const distance=Math.hypot(Math.max(0,Math.abs(camera.x-b.x)-b.w/2),Math.max(0,Math.abs(camera.z-b.z)-b.d/2));
   interior.visible=frame.visible=distance<38;root.visible=distance<200;
   if(!root.visible)return;
   const worked=report?.why==='worked',ready=!!report?.can;
   const live=!['power','off','damage','air','water'].includes(report?.why);
   if(live!==powered)for(const [m,intensity] of lamps)m.emissiveIntensity=live?intensity:.075;
   powered=live;
   status.emissive.setHex(!powered?0xff492b:worked?0x4ab3ff:ready?0x69ffb3:0xffae47);
   status.emissiveIntensity=!powered?1.06+.6*Math.sin(time*5):use?2.45:1.55;
   lever.rotation.x=worked?1.64:.2+use*1.45;
   for(const l of lights)l.dim=!powered;
  },
  dispose(){
   for(const s of surfaces)drop(s);
   status.dispose();shape.dispose();for(const [m] of lamps)m.dispose();
   for(const child of [shell,interior,top])child.traverse(o=>o.geometry?.dispose());
   root.removeFromParent();
  }};
}
