// Game props for the Marine's check and service animations. The simulation
// alone owns the count, chamber, serial numbers and uninterrupted transfers.
const rigs=new WeakMap();
const clamp=n=>Math.min(1,Math.max(0,n));
const curve=t=>clamp(t)**2*(3-2*clamp(t));
const band=(t,a,b,c,d)=>curve((t-a)/(b-a))*curve((d-t)/(d-c));
function label(node,name){node.name=name;return node;}

export function revolver(E,g,height=.046){
 const {group,tube,steel,dark,mat,boxG,add}=E;
 const d=dark(),b=steel(),cap=mat('shell',0xc99c53,{rough:.35,metal:.64});
 const pivot=label(group(g,0,height-.021,.004),'swing-out'),drum=label(group(pivot),'cylinder');
 tube(drum,b,.033,.004,.064,0,0,18);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,x=Math.sin(a)*.021,y=Math.cos(a)*.021;
  tube(drum,d,.009,.001,.005,y,x,14);
  label(tube(drum,cap,.007,-.001,.002,y,x,14),'round-'+i);
 }
 add(pivot,boxG(.012,.012,.074),d,0,0,.032);
 const arm=label(group(g,.015,height-.045,.056),'cylinder-link');
 add(arm,boxG(.011,.031,.013),b,0,.013,0);
}

function dial(E,g,part,type){
 if(!part)return;
 const {T,boxG,add,group,steel,dark,mat,cylG}=E;
 const bb=new T.Box3().setFromObject(part),at=bb.getCenter(new T.Vector3()),span=bb.getSize(new T.Vector3());
 const k=steel(),d=dark(),lit=mat('level',0xe8c82c,{emissive:0xd9a627,glow:.55});
 if(type==='tank'){
  // Fit the gauge in the lower arc of the cylinder, facing the left hand.
  at.x=bb.max.x-.0066;at.y-=Math.min(span.y*.235,.022);
 }
 else if(type==='belt'||type==='drum')at.x=bb.max.x-.001;
 else{
  // The window clears the well when the magazine is pulled down slightly.
  at.x=bb.max.x;at.y+=Math.min(.008,span.y*.066);
 }
 if(type==='cell'){
  // The four cell LEDs already sit on the moving feed.
  const support=new T.Vector3(bb.max.x+.012,bb.min.y-.015,bb.max.z+.031);
  return {cell:part,support:support.applyMatrix4(part.matrix.clone().invert()),target:at.clone()};
 }
 const bezel=label(group(g),'supply-window');
 bezel.position.copy(at);
 bezel.rotation.y=Math.PI/2;
 if(type==='box'&&g.userData.pistol)bezel.scale.z=.28;
 const strip=type==='box';
 const h=Math.min(.071,span.y*.51);
 if(strip){
  add(bezel,boxG(.011,h,.006),d);
  for(let i=0;i<4;i++)add(bezel,boxG(.007,h*.156,.003),lit,0,(i-1.5)*.24*h,.0033);
 }else{
  const radius=type==='belt'?1.65:type==='tank'?1.2:1.41;
  bezel.scale.set(radius,radius,1);
  add(bezel,cylG(.021,.021,.006,24),k,0,0,0,Math.PI*.5);
  add(bezel,cylG(.018,.018,.002,24),d,0,0,.0036,Math.PI*.5);
  for(let i=0;i<=4;i++){
   const a=(i/4-.5)*Math.PI*1.14;
   add(bezel,boxG(.0018,.004,.0012),i?lit:mat('empty-level',0xce4518),
    .014*Math.sin(a),.014*Math.cos(a),.0047,0,0,-a);
  }
  const pointer=label(group(bezel,0,0,.006),'pressure-needle');
  add(pointer,boxG(.0021,.016,.001),mat('pointer',0xf3efd1,{emissive:0xffe6a1,glow:1.21}),0,.005);
 }
 // Place in receiver space and transfer into the moving container's frame.
 // An ejected magazine takes its indicators with it.
 part.attach(bezel);
 const support=at.clone();
 // Slide underneath to read. A short box is held by its front edge.
 if(type==='box'&&g.userData.pistol)support.set(bb.max.x-.006,at.y-.079,at.z+.034);
 else if(type==='box')support.set(bb.max.x+.011,bb.min.y-.009,bb.max.z+.032);
 else if(type==='tank')support.set(bb.max.x-.015,at.y-.103,at.z+.008);
 else support.set(bb.max.x-.015,at.y-.101,at.z+.006);
 return {bezel,support:support.applyMatrix4(part.matrix.clone().invert()),target:at.clone()};
}

export function buildReadout(E,g,p,part){
 const {tube,group,steel,mat,dark}=E;
 const u=g.userData,type=p.feed,rig={type};
 if(type==='cylinder'){
  rig.pivot=g.getObjectByName('swing-out');if(!rig.pivot)return;
  rig.link=g.getObjectByName('cylinder-link');
  rig.drum=g.getObjectByName('cylinder');
  rig.rounds=Array.from({length:6},(_,i)=>rig.drum.getObjectByName('round-'+i));
  rig.axis=rig.pivot.position.y;
  rig.fast=u.parts?.magwell==='mag-speedloader';
  rig.push=label(group(rig.pivot),rig.fast?'speedloader':'single-cartridge');
  const brass=mat('shell',0xc99c53,{rough:.35,metal:.64});
  if(rig.fast){
   tube(rig.push,steel(),.032,-.015,0,0,0,18);
   tube(rig.push,dark(),.012,-.037,-.015,0,0,14);
  }
  rig.incoming=Array.from({length:rig.fast?6:1},(_,i)=>{
   const a=i*Math.PI/3;
   return label(tube(rig.push,brass,.007,0,.027,Math.cos(a)*.021,Math.sin(a)*.021,12),'insert-'+i);
  });
  rig.push.visible=false;
 }else if(type==='belt'||type==='tank'||type==='drum'||type==='cell'||type==='box'&&!u.led){
  rig.dial=dial(E,g,part,type);
 }else if((type==='tube'||type==='single')&&!u.single){
  rig.payload=label(group(g),'loading-round');
  const brass=mat('shell',0xc99c53,{rough:.35,metal:.64});
  if(type==='tube'){
   const red=mat('casing',0xba371a,{rough:.61});
   tube(rig.payload,red,.011,-.023,.031,0,0,12);
   tube(rig.payload,brass,.012,-.033,-.023,0,0,12);
  }else if(p.role==='Bow'||p.role==='Harpoon'||p.kind==='bolt'||p.kind==='arrow'){
   tube(rig.payload,steel(),.006,-.079,.265,0,0,10);
   tube(rig.payload,dark(),.012,.261,.317,0,0,10,.001);
   rig.bolt=true;
  }else{
   tube(rig.payload,steel(),.027,-.062,.111);
   tube(rig.payload,brass,.028,-.069,-.051);
   tube(rig.payload,dark(),.027,.109,.183,0,0,14,.01);
  }
  rig.payload.visible=false;
 }else return;
 rigs.set(g,rig);
}

// A ground feed can be recovered with a different remaining fill from
// the weapon now in hand. Always take its own recorded amount.
export function setContainerLevel(container,fraction){
 const node=container?.getObjectByName('supply-window');
 if(!node)return;
 const level=Number.isFinite(fraction)?clamp(fraction):0;
 if(node.userData.level===level)return;
 const hand=node.getObjectByName('pressure-needle');
 if(hand)hand.rotation.z=(.5-level)*Math.PI*1.14;
 else for(let j=1;j<node.children.length;j++)node.children[j].visible=j<=Math.ceil(level*4);
 node.userData.level=level;
}
function take(u,at,w){
 if(w<=0)return;
 u.serviceWeight=w;
 u.serviceGrip=u.fore.map((v,i)=>v+(at[i]-v)*w);
}
export function serviceReadout(g,handling){
 const q=rigs.get(g);if(!q)return;
 const u=g.userData;
 const {count,capacity=u.feedCapacity,fraction=1,action:a}=handling;
 const loading=a?.action==='reload',check=a?.action==='check';
 const t=a?.progress??0;
 if(q.dial){
  const n=q.dial.bezel,parent=n?.parent??q.dial.cell,k=parent?.userData.placement;
  const level=k==='pocket'?(a?.retained?.rounds??0)/capacity:
   k==='draw'?(a?.incoming?.rounds??capacity)/capacity:fraction;
  if(n&&n.userData.level!==level)setContainerLevel(parent,level);
  if(check&&!handling.absent&&!u.single){
   parent.updateMatrix();
   const pt=q.dial.target.copy(q.dial.support).applyMatrix4(parent.matrix);
   take(u,[pt.x,pt.y,pt.z],band(t,.01,.217,.82,.99));
  }
 }
 if(q.drum){
  const amount=Math.max(0,Math.min(6,count??Math.round(fraction*6)));
  q.rounds.forEach((v,i)=>{v.visible=i<amount;});
  const swing=loading||check?band(t,.031,.222,.82,.987):0;
  q.link.rotation.z=-swing*1.32;
  q.pivot.position.x=.061*swing;
  q.pivot.position.y=q.axis-.011*swing;
  q.drum.rotation.z=(amount%6+swing*(check?.45:0))*Math.PI/3;
  const reach=loading?band(t,.135,.272,.593,.83):0;
  const push=loading?band(t,.24,.46,.54,.73):0;
  q.push.visible=reach>.17&&amount<6;
  if(q.push.visible){
   // The next free chamber is at the top after indexing. A quick
   // loader carries only the cartridges available in the reserve.
   const n=Math.min(6-amount,handling.reserve??6);
   q.incoming.forEach((v,i)=>{v.visible=i<n;});
   q.push.position.set((1-reach)*.038,-.086*(1-reach),-.125+.098*push);
   q.push.rotation.y=-(1-reach)*.59;
  }
  const examine=[.052,q.axis-.105,.04];
  take(u,check?examine:[.092+reach*.012,q.axis-.039-.055*reach,.025-.153*reach+.087*push],swing);
 }
 if(q.payload){
  q.payload.visible=loading&&t>=.12&&t<.84;
  if(!loading)return;
  const into=curve((t-.186)/.58),under=q.type==='tube';
  const rest=1-into,off=.11*Math.sin(Math.PI*into);
  q.payload.position.set(.13*rest+off*.39,
    (under?-.019:q.bolt?u.muzzle[1]:.04)-rest*(under?.227:.106),
    (under?.138:q.bolt?.074:-.175)-rest*(q.bolt?.143:.108));
  q.payload.rotation.x=-(under?.65:.17)*rest;
  q.payload.rotation.y=(q.bolt?.69:-.83)*rest;
  const v=q.payload.position;
  const tip=under?[v.x+.023,v.y-.029,v.z-.013]:q.bolt?[v.x+.016,v.y-.047,v.z-.046]:[v.x+.015,v.y-.059,v.z-.028];
  take(u,tip,band(t,.005,.184,.731,.98));
 }
}
