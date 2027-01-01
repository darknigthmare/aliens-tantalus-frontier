// Folding M3 support plate. Its opening clears the sidearm and the camera.
// The same prop is attached once, to the eye or to the world, never both.
export function marineShield(T,{op,keep,root,camera}){
 const skills=op?.fireteam?.skills;
 if(!skills||skills.state.kit?.id!=='phalanx')return null;
 const screen=new T.Group();screen.name='marine-cover';
 const box=keep(new T.BoxGeometry()),paint=(color,metalness=.6,roughness=.46)=>
  keep(new T.MeshStandardMaterial({color,metalness,roughness}));
 const frame=paint(0x454d3e),liner=paint(0x222726,.27,.68),steel=paint(0x858573);
 const amber=paint(0xb39442),lamp=keep(new T.MeshBasicMaterial({color:0x9fe5ba,toneMapped:false}));
 const glass=keep(new T.MeshStandardMaterial({color:0x82c9bf,metalness:.1,roughness:.22,transparent:true,opacity:.105,depthWrite:false}));
 function add(parent,m,w,h,d,x,y,z){
  const a=new T.Mesh(box,m);a.scale.set(w,h,d);a.position.set(x,y,z);parent.add(a);
  return a;
 }
 // Raised centre with two hinged ears, bumper, fasteners and impact frame.
 add(screen,frame,.65,.49,.032,0,-.415,0);
 add(screen,liner,.67,.056,.046,0,-.65,0);
 add(screen,liner,.64,.04,.05,0,-.17,0);
 add(screen,glass,.52,.309,.007,0,0,0);
 add(screen,liner,.63,.033,.038,0,.17,0);
 for(const sign of [-1,1]){
  add(screen,frame,.071,.38,.04,.3*sign,0,0);
  add(screen,steel,.016,.34,.02,.262*sign,0,-.01);
  add(screen,liner,.045,.36,.053,.232*sign,-.423,0);
  for(const z of [-.023,.023]){
   for(const y of [.133,-.123,-.254,-.585])add(screen,steel,.019,.019,.008,.29*sign,y,z);
   for(let i=0;i<4;i++)add(screen,amber,.026,.057,.003,sign*(.09+i*.049),-.325,z).rotation.z=sign*.41;
  }
 }
 const ears=[-1,1].map(side=>{
  const flap=new T.Group();flap.position.set(side*.32,-.44,0);screen.add(flap);
  add(flap,frame,.199,.413,.025,side*.1,0,0);
  add(flap,liner,.04,.4,.041,side*.19,0,0);
  add(flap,steel,.026,.22,.043,0,0,0);
  return flap;
 });
 const ready=add(screen,lamp,.081,.009,.006,0,-.169,.03);
 for(const x of [-.022,.022])add(screen,steel,.012,.038,.006,x,-.193,.028);
 let up=0;screen.visible=false;camera.add(screen);
 return {
  update(dt,third,calm){
   const on=skills.shield,p=op.player;
   up=calm?+on:Math.max(0,Math.min(1,up+dt*(on?7:-10)));
   screen.visible=up>0;
   if(!screen.visible)return;
   const mount=third?root:camera;
   if(screen.parent!==mount)mount.add(screen);
   const v=1-up*up*(3-2*up);
   if(third){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    screen.position.set(p.x+.4*s+.09*c,p.y+(p.crouch?1:1.55)-v*.47,p.z+.4*c-.09*s);
    screen.rotation.set(.08-p.pitch*.18,p.yaw,-v*.22,'YXZ');
   }else{
    screen.position.set(-.05-v*.2,-.024-v*.52,-.484+v*.11);
    screen.rotation.set(.044,.045,v*.34);
   }
   for(let i=0;i<ears.length;i++)ears[i].rotation.y=(i?1:-1)*(.19+v*1.95);
   ready.material.color.setHex(op.protection?.hp('front')>25?0x9fe5ba:0xff9b54);
  },
  dispose(){screen.removeFromParent();}
 };
}
