// In metres, measured against the actual game primitives and the Marine
// glove mesh. One entry per shape, shared by every finish on that shape.
// Frame is Y up, Z forward. The support socket is evaluated AFTER fitting
// the accessory. A foregrip replaces the handguard as the active anchor.
function hand(id,grip,curl,index,...angles){
 return {id,grip,curl,index,angles,fitted:true};
}
const support=(...args)=>({...hand(...args),left:true});

const service=hand('standard',[-.00884,-.06903,.03122],.3816,.955,-.2546,-.3393,-.0958);
const pistol=hand('compact',[-.02428,-.07073,.03074],.4187,.963,-.4201,-.3882,-.3894);
const shaft=hand('shaft',[.00308,-.04733,.05069],.7873,.1013,-.4233,-.0849,.0312);

const palm=support('guard',[-.01409,-.01128,.00324],.6936,.3873,-.6184,-.6733,-2.3306);
const stock=support('forestock',[-.01265,.00583,.01506],.7476,.392,-.4243,-.8435,-2.1293);
const short=support('stub',[.00472,-.05064,.02759],.4624,.6963,-.2108,.3054,-.0698);
const launcher=hand('tube',[-.0089,-.07023,.03031],.379,.979,-.2642,-.3442,-.0986);
const grenade=hand('grenade',[-.00721,-.03321,.03468],.2246,.4299,-.3865,.1689,.1412);
const handle=support('vertical',[.0269,-.06483,.04339],.2295,.5255,-.4523,-.4033,.2032);
const under=support('under',[-.03683,-.04521,-.01501],.6682,.4173,.0732,-1.2759,-1.6753);
const burner=support('burner',[-.03289,-.04324,-.01011],.5112,.1775,-.3712,-1.324,-1.8079);
const tripod=support('crossbar',[-.0009,.22315,-.00048],.657,.257,.1497,-.256,1.3779);

const shift=(pos,x,y,z)=>[x+pos[0],y+pos[1],z+pos[2]];
export function fitHandles(u,p){
 const platform=u.platform;
 if(!p||u.mount||u.tracker||u.tool)return;
 if(!u.sculpted&&!u.right){
  const one=u.kind==='melee'||u.kind==='shield';
  const heavy=u.kind==='sentry'||p.role==='Launcher'||p.role==='Grenade launcher';
  u.right=one?shaft:u.single?(u.kind==='disc'?shaft:grenade):u.pistol?pistol:heavy?launcher:service;
  const dz=platform==='nsg23_assault_rifle'?.02:0;
  if(u.grip)u.handle=u.grip;
  u.grip=shift(u.right.grip,0,0,dz);
  if(dz)u.right={...u.right,grip:u.grip,id:u.right.id+'-raised'};
 }
 if(u.pistol||u.single)return;
 // Four issue rifles are built around measured fore-end contacts. A
 // different wrist orientation must not move those sockets off their guard.
 if(u.boundedGrip&&!u.parts.grip&&!u.parts.underbarrel){
  u.left=platform==='m41ae2_heavy_rifle'?'cradle':stock;return;
 }
 const [x,y,z]=u.fore,vertical=u.left==='vertical';
 let off;
 if(u.parts.grip&&vertical){
  off=short;
  u.fore=shift(off.grip,x,y+.04,z);
 }else if(!u.sculpted&&!u.left){
  if(u.glMuzzle&&p.base!==1)off=under;
  else if(u.flameMuzzle)off=burner;
  else if(platform==='m39_submachine_gun')off=short;
  else if(['m42a_scope_rifle','m4ra_battle_rifle','nsg23_assault_rifle'].includes(platform))off=stock;
  else if(platform==='dv303_bolt_gun')off=short;
  else off=palm;
  u.fore=shift(off.grip,0,0,z);
 }else if(!u.sculpted&&vertical){
  off=handle;u.fore=shift(off.grip,0,0,z);
 }else if(u.kind==='sentry'){
  off=tripod;u.fore=shift(off.grip,0,0,z);
 }
 if(off)u.left=off;
}
