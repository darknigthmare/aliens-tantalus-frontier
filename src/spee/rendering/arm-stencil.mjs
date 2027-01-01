// Short workshop codes and hand-drawn signal shapes. Every design is
// independent of the source games' sticker artwork and typography.
const signs=new Map(),plates=new Map();
const at=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
function symbol(c,{symbol,code,ink}){
 const tone='#'+ink.toString(16).padStart(6,'0');
 c.fillStyle=tone;c.strokeStyle=tone;c.lineWidth=7;c.lineCap='round';c.lineJoin='round';
 const line=(list,fill=false)=>{
  c.beginPath();list.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill)c.fill();else c.stroke();
 };
 const ring=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();};
 const label=(title,x,y,size,span=182)=>{
  c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px monospace';c.fillText(title,x,y,span);
 };
 const centered=code&&symbol!=='tag';
 c.save();c.translate(centered?74:128,64);if(centered)c.scale(.69,.86);
 switch(symbol){
  case 'tag':line([[-104,-42],[-104,42]]);line([[104,-42],[104,42]]);label(code,0,2,68);break;
  case 'rank':for(let i=-1;i<=1;i++)line([[-57,i*22+18],[0,i*22-10],[57,i*22+18]]);break;
  case 'wing':for(const s of [-1,1])for(let i=0;i<4;i++)line([[s*9,37-i*14],[s*(32+i*13),25-i*17],[s*(47+i*12),7-i*17],[s*9,24-i*14]],true);break;
  case 'pulse':line([[-100,3],[-37,3],[-20,-21],[1,43],[15,-42],[34,3],[100,3]]);break;
  case 'stripe':for(let i=-2;i<3;i++){const x=i*36;line([[x-25,36],[x+5,-36],[x+24,-36],[x-6,36]],true);}break;
  case 'cross':c.fillRect(-14,-44,28,88);c.fillRect(-44,-14,88,28);break;
  case 'heart':at(c,-24,-14,28);at(c,24,-14,28);line([[-50,-3],[50,-3],[0,46]],true);break;
  case 'ace':at(c,-22,4,25);at(c,22,4,25);line([[-45,-5],[45,-5],[0,-49]],true);line([[-17,46],[17,46],[0,-16]],true);break;
  case 'reticle':case 'radar':case 'orbit':
   ring(0,0,39);at(c,0,0,6);
   if(symbol==='reticle'){line([[0,-48],[0,-22]]);line([[0,48],[0,22]]);for(const s of [-1,1])line([[s*59,0],[s*20,0]]);}
   if(symbol==='radar'){line([[0,0],[28,-27]]);ring(0,0,24);at(c,-61,-19,8);at(c,54,24,7);}
   if(symbol==='orbit'){c.beginPath();c.ellipse(0,0,90,16,-.31,0,Math.PI*2);c.stroke();}
   break;
  case 'dots':for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i*3+j*5)%7>1)c.fillRect(i*24-94,j*22-43,17,14);break;
  case 'spark':line([[-22,52],[0,9],[-30,9],[-2,-49],[29,-49],[10,-7],[38,-7]],true);break;
  case 'hazard':case 'flake':
   for(let i=0;i<6;i++){
    c.rotate(Math.PI/3);
    if(symbol==='flake'){line([[0,0],[0,-46]]);line([[-12,-38],[0,-26],[12,-38]]);}
    else if(i%2)line([[-24,-38],[24,-38],[7,-14],[-7,-14]],true);
   }
   if(symbol==='hazard')at(c,0,0,8);break;
  case 'twist':for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(-92,34-i*18);c.bezierCurveTo(-26,-71,50,73-i*22,93,-36);c.stroke();
  }break;
  case 'wolf':line([[-57,-43],[-17,-24],[17,-24],[57,-43],[43,8],[0,45],[-43,8],[-57,-43]]);
   for(const s of [-1,1])line([[s*30,-4],[s*12,6]]);at(c,0,21,6);break;
  case 'flame':line([[-31,38],[-46,-9],[-21,4],[-28,-38],[-2,-12],[10,-51],[41,9],[26,38]],true);break;
 }
 c.restore();
 if(centered)label(code,191,68,61,97);
 // Worn ink never covers the whole receiver.
 let seed=ink;
 c.globalCompositeOperation='destination-out';c.globalAlpha=.6;
 for(let j=0;j<116;j++){
  seed=Math.imul(seed,1664525)+1013904223>>>0;
  c.fillRect(seed%256,seed>>>19&127,1+(seed>>>12&3),1+(seed>>>7&1));
 }
}
export function inkMaterial(T,stamp,gltf=false){
 const solid=typeof document==='undefined',key=stamp.id+(solid?'_flat':gltf?'_gltf':'');
 if(!signs.has(key)){
  const material={color:solid?stamp.ink:0xffffff,roughness:.72,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1};
  if(!solid){
   const image=document.createElement('canvas');image.width=256;image.height=128;
   symbol(image.getContext('2d'),stamp);
   const tex=new T.CanvasTexture(image);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   // GLTFLoader preserves the exported V origin, unlike a procedural plane.
   tex.flipY=!gltf;
   Object.assign(material,{map:tex,transparent:true,depthWrite:false,alphaTest:.1});
  }
  const m=new T.MeshStandardMaterial(material);m.userData.stamp=stamp.id;signs.set(key,m);
 }
 return signs.get(key);
}
// Centre of each safe receiver panel, outside the hand, magazine and LCD.
// Values below use the original GLB origin. Primitive substitutes have a
// separate broad panel. Pick the actual outer skin, not the overall bounds.
const RECEIVER={
 m41a_pulse_rifle:[.045,-.081,.064],m56_smartgun:[-.057,.19,.074],
 m240_incinerator:[.051,.146,.066],m37a2_shotgun:[.047,.118,.058],
 vp70_pistol:[.021,.067,.039],m4a3_service_pistol:[.024,.072,.036],m83_sadar:[.065,-.123,.081]
};
export const MOUNT_STAMPS={
 'skin-prop-authentic':{id:'deck',symbol:'tag',code:'V–06',ink:0xe9aa56},
 'tantalus-uscm-finish':{id:'uscm',symbol:'tag',code:'USCM',ink:0xe1e0cf},
 'skin-uscm-worn':{id:'worn',symbol:'rank',code:'',ink:0xb8a587}
};
function pad(g,p){
 const u=g.userData;
 if(u.sculpted&&RECEIVER[u.platform])return RECEIVER[u.platform];
 // The approximations are baked to the corresponding GLB envelope. Their
 // side panels do not share the old procedural muzzle's vertical offset.
 if(u.envelopeSourceSha256&&u.platform==='m4a3_service_pistol')return [.029,.067,.036];
 if(u.envelopeSourceSha256&&u.platform==='m56_smartgun')return [-.057,.19,.074];
 if(u.single)return p.kind==='shield'?[.04,.135,.043]:p.kind==='melee'?[.027,0,.026]:[-.035,0,.027];
 if(p.kind==='sentry')return [.085,.218,.088];
 if(u.pistol)return [.043,.052,.04];
 if(p.role==='Launcher'||p.role==='Grenade launcher')return [u.muzzle[1],.008,.076];
 if(u.platform==='m56_smartgun')return [.075,.285,.068];
 if(u.platform==='m240_incinerator')return [.062,.075,.062];
 if(p.kind==='torch')return [.051,.07,.044];
 return [Math.max(.038,u.muzzle[1]-.014),-.033,.062];
}
function plate(T,width){
 if(!plates.has(width))plates.set(width,{
  front:new T.PlaneGeometry(width,width*.51),back:new T.BoxGeometry(.012,width*.54,width*1.03),
  metal:new T.MeshStandardMaterial({color:0x252928,roughness:.6,metalness:.37})
 });
 return plates.get(width);
}
export function markSurface(T,node,stamp,width,side=1){
 node.userData.stamp=stamp.id;
 const {front,back,metal}=plate(T,width);
 const label=new T.Mesh(front,inkMaterial(T,stamp));
 const base=new T.Mesh(back,metal);base.position.x=side*-.003;
 label.rotation.y=side*Math.PI/2;label.position.x=side*.0033;
 node.add(base,label);
 return node;
}
export function applyStencil(T,g,p,stamp,holder=null){
 const [y,z,width]=pad(g,p),u=g.userData;
 // Personal marks occupy the port face. A fitted service plate can stay on
 // the other side at the same time and is inspected on the second turn.
 const side=holder?-1:1;
 g.updateMatrixWorld(true);
 const ray=new T.Raycaster(),dir=new T.Vector3(-side,0,0),pos=new T.Vector3();
 let hit=null;
 for(const [dy,dz] of [[0,0],[0,.032],[.038,.095],[-.045,0],[0,.142],[.024,.026]]){
  ray.set(g.localToWorld(pos.set(side*.44,y+dy,z+dz)),dir);
  hit=ray.intersectObject(g,true).find(h=>{
   for(let a=h.object;a&&a!==g;a=a.parent){
    if(!a.visible||a.name.startsWith('socket-')||['trigger','magazine','drum','tank','bolt','pump','left-counter','stencil'].includes(a.name))return false;
   }
   return true;
  });
  if(hit)break;
 }
 if(!hit)return;
 const node=holder??new T.Group();
 if(!holder){node.name='stencil';g.add(node);}
 const at=g.worldToLocal(hit.point.clone());
 if(!holder&&u.pistol&&hit.object.parent?.name==='slide')hit.object.parent.attach(node);
 const surface=node.parent===g?at:node.parent.worldToLocal(g.localToWorld(at));
 node.position.copy(surface);
 return markSurface(T,node,stamp,width,side);
}
