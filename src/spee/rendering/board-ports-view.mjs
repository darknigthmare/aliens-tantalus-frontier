// Twin, shallow distribution panels in each VESTA-6 lift lobby. All visible
// parts sit inside the common collision box and point into the lobby (+Z).
export function buildBoardPort(T,g,p,{G,keep,add,grp,sign,mat,plate,facts,fixture}){
 const steel=mat('racksteel',0x909185,{rough:.47,metal:.59}),black=mat('rackbody',0x202723,{rough:.63,metal:.48});
 const frame=mat('rackframe',0x687164,{rough:.74,metal:.24}),brass=mat('rackkey',0xe8a843,{rough:.55,metal:.3});
 const rust=mat('rackcoil',0xa66542,{rough:.67,metal:.45}),ice=mat('rackice',0x94bfc3,{rough:.43,metal:.18});
 const leds={live:0x9deab1,linked:0x64dffc,isolated:0x756652,offline:0xff653b,empty:0xffba57};
 const lamp=keep(new T.MeshBasicMaterial({color:leds.empty}));
 const cube=G('rail-u',()=>new T.BoxGeometry()),drum=G('rail-c',()=>new T.CylinderGeometry(.5,.5,1,16));
 const base=grp(g),insert=grp(g),rotor=grp(g,-.42,1.25,.132);
 const batches=new Map();
 function piece(parent,geo,m,w,h,d,x,y,z,rz=0,rx=0){
  const key=geo.uuid+m.uuid;
  if(!batches.has(key))batches.set(key,{geo,m,parent,list:[]});
  const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.scale.set(w,h,d);o.updateMatrix();
  batches.get(key).list.push(o.matrix);
 }
 function flush(){
  for(const {parent,geo,m,list} of batches.values()){
   const mesh=new T.InstancedMesh(geo,m,list.length);
   for(let j=0;j<list.length;j++)mesh.setMatrixAt(j,list[j]);
   mesh.receiveShadow=true;parent.add(mesh);
  }
  batches.clear();
 }
 function release(group){for(const m of group.children)m.dispose();group.clear();}
 keep({dispose(){release(base);release(insert);}});
 const B=(...a)=>piece(base,cube,...a),I=(...a)=>piece(insert,cube,...a);
 const F=(m,d,x,y,z,t=.03)=>piece(insert,drum,m,d,t,d,x,y,z,0,Math.PI/2);
 g.name='board-port-'+p.port;
 B(black,1.54,2.2,.15,0,1.11,-.068);
 B(frame,1.38,1.6,.062,0,1.33,.012);
 B(black,1.29,.43,.045,0,1.865,.068);
 B(black,1.28,.75,.054,0,1.2,.056);
 for(const side of [-1,1]){
  B(steel,.055,2.1,.053,.73*side,1.13,.027);
  for(const y of [.23,.7,1.61,2.04])piece(base,drum,black,.029,.019,.029,.73*side,y,.062,0,Math.PI/2);
  B(brass,.043,.72,.034,.654*side,1.2,.083);
 }
 for(let i=0;i<6;i++)B(frame,1.15,.016,.06,0,.15+i*.053,.009);
 for(let i=0;i<8;i++)B(black,.049,.18,.029,-.49+i*.106,.663,.052);
 for(let i=0;i<7;i++)B(steel,.044,.026,.037,-.49+i*.106,.684,.081);
 B(lamp,.21,.057,.024,.475,.657,.066);
 B(lamp,1.33,.03,.046,0,2.146,.035);
 flush();
 const lever=add(g,cube,brass,.237,.65,.098);lever.scale.set(.071,.17,.061);
 const needle=add(rotor,cube,lamp);needle.scale.set(.025,.25,.016);
 const center=add(rotor,cube,black,0,0,.010);center.scale.set(.053,.053,.012);
 sign(g,1.22,.37,0,1.864,.092,()=>fixture?plate(fixture):{tone:'dim',lines:[['VESTA-6',.4,'b']]},{px:672});
 function furnish(q){
  release(insert);
  g.userData.module=q?.id??null;insert.name=q?'installed-'+q.id:'open-bay';
  if(!q){
   for(const x of [-.42,0,.42]){I(black,.32,.6,.04,x,1.22,.087);for(const y of [.99,1.18,1.37])I(steel,.21,.023,.02,x,y,.113);}
   flush();return;
  }
  const tone={room:ice,system:steel,production:rust,defense:brass,comfort:frame}[q.category];
  I(tone,1.19,.67,.031,0,1.22,.089);
  for(let i=0;i<3;i++)I(i<q.level?lamp:black,.045,.095,.023,.36+i*.077,1.445,.121);
  for(let i=0;i<6;i++)I(black,.095,.015,.022,.49,.977+i*.053,.117);
  const x=-.09,y=1.235;
  switch(q.family){
   case 'Command':
    I(black,.82,.46,.02,x,y,.116);
    for(let i=0;i<7;i++){
     const a=.06+.25*Math.abs(Math.sin(q.power+i*.8));
     I(i===5?brass:lamp,.053,a,.018,x-.31+i*.1,1.04+a/2,.132);
    }
    break;
   case 'Medical':
    I(black,.44,.47,.02,x-.14,y,.115);
    for(const a of [0,Math.PI/2])I(lamp,.127,.35,.017,x-.14,y,.133,a);
    for(const dx of [.19,.33]){I(black,.12,.43,.026,x+dx,y,.117);I(ice,.08,.28,.018,x+dx,y,.138);}
    break;
   case 'Armory':
    for(let i=0;i<6;i++){
     const cx=x-.33+i*.13;I(black,.105,.48,.034,cx,y,.114);I(steel,.065,.285,.027,cx,y,.132);
     I(i%2?rust:brass,.066,.049,.023,cx,1.381,.132);
    }
    break;
   case 'Power':
    for(const dx of [-.26,0,.26]){
     I(black,.19,.53,.025,x+dx,y,.117);
     for(let i=0;i<7;i++)I(i===q.level?lamp:rust,.211,.034,.021,x+dx,1.045+i*.064,.135);
    }
    break;
   case 'Crew':
    for(const dx of [-.27,0,.27])for(const dy of [-.122,.122]){
     I(black,.24,.218,.019,x+dx,y+dy,.11);F(ice,.115,x+dx,y+dy+.024,.13,.021);
     I(lamp,.149,.024,.017,x+dx,y+dy-.071,.134);
    }
    break;
   case 'Hangar':
    for(const dx of [-.3,.3]){
     F(black,.36,x+dx,y,.117);F(steel,.18,x+dx,y,.138,.016);
    }
    for(const dy of [-.08,.08])I(black,.315,.054,.03,x,y+dy,.125);
    break;
   case 'Life Support':
    for(const dx of [-.25,.21]){
     F(black,.401,x+dx,y,.112);
     for(let j=0;j<4;j++)I(ice,.048,.29,.017,x+dx,y,.135,j*Math.PI/4);
     F(black,.1,x+dx,y,.142,.012);
    }
    break;
   case 'Sensor':
    F(black,.402,-.42,1.25,.108);
    for(let j=0;j<5;j++)I(j<=q.level?lamp:black,.062,.1+.065*j,.028,-.105+j*.1,1.078+.0325*j,.125);
    break;
   case 'Science':
    for(let i=0;i<4;i++){const dx=x-.31+i*.2;
     I(black,.133,.516,.024,dx,y,.116);
     const height=.18+.051*((q.level+i)%4);I(i%2?lamp:ice,.096,height,.019,dx,1.022+height/2,.135);
    }
    break;
   case 'Quarantine':
    I(black,.826,.483,.021,x,y,.115);
    for(let i=0;i<5;i++)I(brass,.073,.38,.023,x-.297+i*.15,y,.132,.352);
    I(steel,.846,.037,.023,x,.973,.128);break;
  }
  flush();
 }
 let previous;
 return (dt,time,aimed,use)=>{
  const q=fixture?facts(fixture):null,state=q?.state??'empty',card=q?.card??null;
  if(previous!==card){furnish(card);previous=card;}
  g.userData.state=state;
  const running=state==='live'||state==='linked';
  lamp.color.setHex(leds[state]??leds.empty);
  rotor.visible=card?.family==='Sensor';if(rotor.visible&&running)rotor.rotation.z=time*1.6;
  lever.rotation.x+=(Math.PI*(running?.075:-.075)-lever.rotation.x)*Math.min(1,dt*11);
  lever.position.y=.661-(aimed===fixture?use*.084:0);
 };
}
