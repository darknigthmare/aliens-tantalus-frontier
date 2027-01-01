// The bridge, landing and shoulder seats share the exterior hull's +Z frame.
// There is only one cargo cradle. Never clone the moving M577 for this view.
import {GALLERY,STEPS,JAWS,rampFloor} from '../game/patrol-cabins.mjs';
import {batch} from './patrol-interior.mjs';
const PI=Math.PI,HALF=PI*.5;
function palette(K){
 const m=K.metal,bulb=color=>K.keep(new K.T.MeshBasicMaterial({color,toneMapped:false}));
 return {dark:m(0x121c1d),steel:m(0x455657,.49,.5),edge:m(0x748582,.47,.4),silver:m(0xa6b1a3),
  strap:m(0x99977d),pad:m(0x373f31),yellow:m(0xd19c44),red:m(0xa33b2a),
  cold:bulb(0xceffea),green:bulb(0x69ef9a),amber:bulb(0xffad39),alarm:bulb(0xff5d3c)};
}
// The shipped cockpit has its aft bulkhead permanently shut at z=6.68–6.75.
// Replace that slice on this instance only with two articulated leaves.
function clearBulkhead(K,g){
 const point=new K.T.Vector3();
 g.updateMatrixWorld(true);
 let removed=0;
 g.getObjectByName('ud4l_cockpit')?.traverse(o=>{
  if(!o.isMesh)return;
  const src=o.geometry,p=src.attributes.position,ids=src.index?.array;
  if(src.groups.length)return;
  const mask=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   if(point.z>=6.655&&point.z<=6.773)mask[i]=1;
  }
  const length=ids?.length??p.count,next=[];
  for(let i=0;i<length;i+=3){
   const a=ids?ids[i]:i,b=ids?ids[i+1]:i+1,c=ids?ids[i+2]:i+2;
   if(mask[a]&&mask[b]&&mask[c])continue;
   next.push(a,b,c);
  }
  if(next.length===length)return;
  removed+=(length-next.length)/3;
  o.geometry=K.keep(src.clone());o.geometry.setIndex(next);
 });
 return removed;
}
export function attachBoardingSkin(K,hull){
 const shell=K.node(hull,'personnel-trunk'),m=palette(K),api=batch(K,shell,m),B=api.box;
 const d=GALLERY.deck;
 B(m.steel,4.74,.082,.81,0,d-.041,4.7);
 B(m.steel,1.12,.1,.97,0,d+.052,5.51,-.246);
 for(const side of [-1,1]){
  B(m.pad,.079,1.08,.82,side*.521,d+.62,5.51);
  B(m.steel,1.74,1.13,.075,side*1.374,d+.535,5.086);
  for(let j=0;j<7;j++)B(m.dark,.1,.61,.014,side*(.756+j*.181),d+.546,5.128);
  B(m.edge,.08,1.08,.07,side*.546,d+.63,5.893);
  B(m.yellow,1.7,.041,.016,side*1.384,d+.156,5.128);
 }
 api.finish();
 // Fixed guides do not reach the ground. A suspended step follows the Marine.
 const hoist=K.node(hull,'personnel-hoist',GALLERY.hatchX,d,4.7);
 K.box(hoist,m.steel,.82,.084,.694,0,-.045,0);
 for(const a of [-1,1])K.box(hoist,m.yellow,.712,.011,.036,0,-.006,a*.312);
 K.box(hoist,m.yellow,.054,.096,.76,-.418,-.046,0);
 const rails=[];
 for(const a of [-1,1]){
  rails.push(K.cyl(hoist,m.edge,.031,1,.28,0,a*.334));
  K.box(hoist,m.steel,.77,.036,.048,-.018,.85,a*.34);
 }
 let lining=hull.getObjectByName('ud4l_hold');
 if(!lining){
  lining=K.node(hull,'spare-bay-liner');
  const walls=batch(K,lining,m);
  for(const a of [-1,1]){
   walls.box(m.steel,.088,3.16,8.68,2.081*a,3.66,.15);
   for(let j=0;j<8;j++){
    const z=-3.724+j*1.099;
    walls.box(m.edge,.08,2.9,.12,a*1.984,3.612,z);
    walls.box(m.dark,.056,.97,.726,a*1.982,3.273,z+.467);
    walls.box(m.cold,.04,.05,.611,a*1.914,4.804,z+.467);
   }
  }
  walls.box(m.dark,4.122,.086,8.68,0,5.256,.15);
  walls.box(m.steel,4.122,3.16,.061,0,3.66,-4.18);walls.finish();
 }
 const interiorChildren=new Set([hull.userData.ramp,lining,hoist,...hull.userData.pistons??[]]);
 const hidden=new Map();
 function restore(){
  for(const [o,visible] of hidden)o.visible=visible;
  hidden.clear();
 }
 function update(interior,apc,person,transfer,door){
  restore();
  const x=person?.x??0,height=person?.y??0;
  let y=d*(1-door);
  if(transfer)y=x<=GALLERY.hatchX+.04?Math.max(d*(1-door),Math.min(d,(height-1.4)*d/(d+GALLERY.eye-1.4))):d;
  hoist.position.y=y;
  for(const o of rails){o.scale.y=d-y+.82;o.position.y=o.scale.y*.5;}
  if(interior&&(!transfer||height>2.65))for(const o of hull.children){
   if(o===apc||interiorChildren.has(o))continue;
   hidden.set(o,o.visible);o.visible=false;
  }
 }
 return {update,restore,hoist,shell};
}
export function createBoardingView(K,parent,{cab,cockpit,language=()=> 'fr',restraints=true}){
 const {T,node,box:box,stencil}=K,m=palette(K),d=GALLERY.deck;
 const root=node(parent,'transport-gallery'),structure=node(root,'landing-structure'),api=batch(K,structure,m),B=api.box,C=api.tube;
 const cut=clearBulkhead(K,cockpit);
 const plates=[];
 function plate(group,fr,en,w,h,x,y,z,ry=PI){
  const pair=[fr,en].map(text=>stencil(group,text,w,h,x,y,z,ry,0,'#e1e9d1',true));
  if(pair[0])plates.push(pair);
 }
 // Keep the side lift well entirely separate from the ramp opening.
 B(m.dark,4.18,.08,.82,0,d-.04,4.7);
 B(m.steel,4.41,.054,.95,0,5.067,4.7);
 B(m.dark,1.14,.055,1.37,0,5.087,5.845,.11);
 B(m.steel,1.05,.05,.485,0,d+.42,6.53);
 for(let k=0;k<30;k++)B(m.steel,.112,.017,.693,(k-14.5)*.136,d-.002,4.71);
 const treads=STEPS.map(step=>{
  const {z,y,width,depth,number}=step;
  const o=box(root,m.steel,width,.086,depth,0,y-.045,z);
  o.name='boarding-step-'+number;
  for(let k=0;k<4;k++)B(m.dark,.87,.008,.021,0,y+.004,z-.075+k*.058);
  B(m.yellow,.89,.028,.027,0,y-.015,z-.153);
  for(const a of [-1,1])B(m.cold,.068,.018,.024,a*.467,y-.018,z-.154);
  return o;
 });
 const gates=[],lockLamps=[];
 // A recessed pocket masks the seam between the sliding leaves and the
 // stairwell. Keep the 0.88 m opening clear for the boarding eye.
 B(m.dark,1.36,.119,.048,0,5.044,6.696);
 for(const a of [-1,1]){
  const panelX=a*1.423;
  B(m.steel,1.694,1.8,.081,panelX,d+.892,5.121);
  B(m.edge,.09,1.79,.09,a*.575,d+.903,5.076);
  B(m.edge,.051,1.65,.078,a*1.86,d+.878,5.054);
  B(m.dark,.065,1.725,1.512,a*.555,4.246,5.882);
  for(let n=0;n<4;n++){
   const z=5.268+n*.346;
   B(m.steel,.046,1.61,.314,a*.513,4.295,z);
   B(m.edge,.085,.86,.052,a*.482,3.763+n*.085,z);
   B(m.dark,.081,.075,.186,a*.49,4.727,z);
   B(m.cold,.083,.012,.16,a*.488,4.743,z);
  }
  C(m.yellow,.033,1.64,a*.434,4.195,5.817,1.327);
  C(m.dark,.026,1.36,a*.467,4.95,5.783,HALF);
  B(m.edge,.064,1.437,.15,a*.478,4.37,6.485);
  B(m.dark,.469,1.425,.036,a*.677,4.37,6.69);
  if(a<0)B(m.steel,.962,.103,.188,0,5.039,6.458);
  const gate=node(root,'cockpit-leaf-'+a,a*.23,4.34,6.649);
  box(gate,m.steel,.461,1.31,.042,0,0,0);
  box(gate,m.edge,.392,.498,.037,0,.285,-.029);
  box(gate,m.dark,.337,.421,.037,0,.286,-.042);
  box(gate,m.pad,.368,.568,.031,0,-.319,-.027);
  box(gate,m.yellow,.033,1.3,.032,-a*.194,0,-.057);
  plate(gate,a>0?'PILOTE':'TIREUR',a>0?'PILOT':'GUNNER',.29,.061,0,.298,-.064);
  stencil(gate,a>0?'01':'02',.24,.177,0,.164,-.064,PI,0,'#e1e9d1',true);
  for(let n=0;n<4;n++)box(gate,m.dark,.252,.017,.024,0,-.349-n*.042,-.052);
  gates.push(gate);
  const xp=a*2.813;
  B(m.dark,1.334,1.892,.095,xp,d+.929,3.004);
  B(m.steel,.086,1.841,2.2,a*3.445,d+.932,4.055);
  B(m.dark,1.322,1.875,.079,xp,d+.913,5.124);
  B(m.steel,1.337,.062,2.197,xp,5.092,4.055);
  B(m.cold,.058,.013,1.679,xp,5.05,4.078);
  B(m.steel,1.334,.08,1.362,xp,d-.04,3.686);
  B(m.steel,a<0?.65:1.33,.08,.793,a<0?-3.127:xp,d-.04,4.697);
  // Protective fence along the gallery. The middle section retracts only
  // with the ladder. It never advances into the swept volume of the APC.
  B(m.dark,1.44,.158,.066,a*1.177,d+.074,4.336);
  C(m.edge,.026,1.44,a*1.177,d+.753,4.336,0,0,HALF);
  for(let k=0;k<3;k++)C(m.steel,.034,.8,a*(.461+k*.708),d+.382,4.336);
  B(m.dark,1.18,.775,.064,a*1.228,d+.983,5.058);
  B(m.edge,1.12,.728,.043,a*1.228,d+.983,5.009);
  for(let k=0;k<7;k++)B(m.dark,.384,.017,.032,a*1.497,d+.837+k*.047,4.982);
  B(m.steel,.451,.509,.05,a*.945,d+.989,4.962);
  for(let k=0;k<5;k++)B(k===2?m.amber:m.cold,.265,.022,.021,a*.945,d+.906+k*.047,4.926);
  B(m.dark,1.141,.186,.095,a*1.225,d+1.462,5.002);
  B(m.cold,.733,.018,.085,a*1.225,d+1.617,5.0);
 }
 plate(root,'▲  POSTE DE VOL','▲  FLIGHT DECK',.624,.113,0,5.039,6.352);
 plate(root,'SORTIE  ▸','EXIT  ▸',.801,.123,-1.23,d+1.459,4.948);
 plate(root,restraints?'◂  ARRIMAGE':'◂  ENTRETIEN',restraints?'◂  RESTRAINTS':'◂  SERVICE',.928,.123,1.23,d+1.459,4.948);
 for(const seat of cab.seats.slice(2)){
  const {x,z}=seat;
  B(m.steel,.395,.374,.39,x,d+.196,z);
  B(m.pad,.471,.106,.445,x,d+.423,z);
  B(m.steel,.485,.907,.087,x,d+.852,z-.229);
  B(m.pad,.383,.752,.078,x,d+.874,z-.168);
  B(m.dark,.303,.209,.154,x,d+1.256,z-.171);
  for(const a of [-1,1]){
   B(m.strap,.049,.65,.028,x+a*.126,d+.837,z-.119,0,0,.093*a);
   B(m.silver,.071,.061,.033,x+a*.12,d+.723,z-.098);
  }
 }
 // The personnel hatch and the restraint switch are on opposing sides.
 B(m.dark,.048,1.668,.696,2.369,d+.841,4.705);
 B(m.edge,.08,.592,.558,2.317,d+.946,4.787);
 B(m.dark,.055,.467,.459,2.271,d+.942,4.787);
 C(m.red,.063,.078,2.206,d+.833,4.787,0,0,HALF);
 const fence=node(root,'cargo-rail',0,d+.746,4.336);
 K.cyl(fence,m.yellow,.031,.91,0,0,0,0,0,HALF);
 box(fence,m.steel,.601,.142,.056,0,.002,.026);
 plate(fence,'SOUTE','BAY',.398,.102,0,.003,.056,0);
 const ladder=node(root,'platform-ladder',0,d-.02,4.178),rungs=batch(K,ladder,m);
 for(const a of [-1,1])rungs.tube(m.yellow,.031,3.151,.365*a,-1.548,0);
 for(let n=0;n<10;n++){
  rungs.tube(m.edge,.034,.731,0,-.154-n*.311,0,0,0,HALF);
  rungs.box(m.dark,.419,.072,.062,0,-.154-n*.311,0);
 }
 rungs.finish();
 const bulbs=[],jawGroup=node(root,'restraint-locations');
 if(restraints)for(const {x,z,index} of JAWS){
  const u=Math.sign(x),p=node(jawGroup,'inspection-'+index,u*1.832,rampFloor(z),z);
  // A recessed repeater sits above the real jaw. It retracts with the ladder.
  box(p,m.steel,.059,.258,.437,0,.713,0);
  box(p,m.edge,.047,.544,.041,0,.352,.195);
  stencil(p,'0'+(index+1),.247,.15,-u*.033,.736,0,-u*HALF);
  bulbs.push(box(p,m.amber,.039,.037,.391,-u*.018,.613,0));
  lockLamps.push(box(root,m.amber,.018,.076,.044,2.238,d+1.032,4.652+index*.091));
 }
 const lamp=new T.PointLight(0xddffed,4.2,6.6,1.5);
 lamp.position.set(0,4.683,1.23);root.add(lamp);
 const strip=box(root,m.amber,.79,.026,.072,0,4.955,6.378);
 const latch=box(root,m.green,.039,.073,.791,-2.054,d+1.556,4.712);
 const exit=box(root,m.dark,.067,1.696,.78,-2.896,d+.881,4.699);
 const emergency=box(root,m.green,.832,.036,.047,0,d+1.611,4.427);
 api.finish();
 function update({vehicle,local,cargo,boarding,transfer,time}){
  const en=language()==='en';
  for(const [a,b] of plates){a.visible=!en;b.visible=en;}
  const v=vehicle,b=boarding??{},busy=!!cargo?.controlled,clear=!busy&&!cargo?.locked&&!v.airborne&&v.gear>.98;
  const hazard=v.hp<=0||v.systems.hull<35||v.hit>0;
  const z=local?.z??0,open=transfer&&z>6.09&&z<7.21?Math.min(1,(z-6.09)*3.05,(7.21-z)*3.05):0;
  for(const [j,g] of gates.entries())g.position.x=(j*2-1)*(.23+.467*open);
  exit.position.z=4.699+v.door*.86;
  latch.material=v.doorOpen?m.amber:m.green;
  strip.material=hazard?m.alarm:open?m.amber:m.green;
  fence.position.x=(b.ladder||b.ramp)?.91:0;
  fence.children[0].material=clear?m.green:m.alarm;
  ladder.visible=jawGroup.visible=clear;
  for(let i=0;i<bulbs.length;i++){
   const tested=b.inspected&1<<i;
   bulbs[i].material=tested?m.green:m.amber;
   bulbs[i].visible=b.work?.index!==i||Math.sin(time*22)>-.3;
   lockLamps[i].material=cargo?.locked?m.green:(cargo?.lockProgress??0)*4>i?m.cold:m.amber;
  }
  emergency.material=hazard?m.alarm:busy?m.amber:m.cold;
  lamp.color.setHex(hazard?0xff4924:busy?0xffc067:0xd9f4e3);
  lamp.intensity=hazard?3.5+Math.sin(time*7)*1.5:busy?5+Math.sin(time*11)*2.1:5.7;
  lamp.position.y=clear?3.14:4.683;lamp.position.z=clear?-.83:1.23;
 }
 return {root,update,gates,treads,cut,ladder,bulbs,lockLamps,exit,strip,lamp};
}

// Momentary travel test on an empty, open ramp. stores.update() re-establishes
// the kernel pose every frame, including on cancellation and camera switches.
export function testRestraint(stores,boarding){
 const i=boarding?.state.work?.index;
 if(!stores||i===undefined||!boarding.state.ramp)return;
 const target=JAWS[i],clamp=stores.clamps.find(c=>c.side===Math.sign(target.x)&&Math.sign(c.mount.position.z)===Math.sign(target.z));
 if(!clamp)return;
 const k=Math.sin(Math.PI*boarding.progress)**2;
 clamp.jaw.position.x=clamp.side*(.11-.24*k);
 clamp.rod.position.x=clamp.jaw.position.x*.5;
 clamp.rod.scale.x=Math.max(.025,Math.abs(clamp.jaw.position.x));
}
