// A slow pass by the very same hull the player leaves on an EVA.
// No hangar, AI, level streaming or gun rigs run behind the menu.
import {shared} from './surface-maps.mjs';
import {sky,buildVesta,clear,lens} from './orbit-view.mjs';
import {WORLDS} from '../game/catalog.mjs';
const ease=t=>t*t*(3-2*t);
export function createPostingSpace(T,scene,camera,quality=1){
 // This material program also draws on the station's reflective floor.
 // A cold boot has no deck yet, so give the shader a valid identity.
 shared.planarMatrix.value??=new T.Matrix4();
 shared.planarOn.value=shared.wet.value=shared.caustic.value=0;
 const restore=lens(scene,camera,44),root=new T.Group();
 scene.background=new T.Color(0x020407);scene.environmentIntensity=.4;
 scene.add(root);
 const ship=buildVesta(T);
 root.add(ship);
 const {eng,drum}=ship.userData;
 const k=sky(T,root,WORLDS['OR-11'].color,0,{planet:[360,-1670,2620],radius:1790});
 const rim=new T.DirectionalLight(0x719ddd,1.22);
 rim.position.set(6,3,7);root.add(rim);
 const sun=k.g.children.find(o=>o.isDirectionalLight);
 sun.intensity=3.45;
 if(quality<.6)sun.castShadow=false;
 else if(quality<.9)sun.shadow.mapSize.set(1024,1024);
 const flare=document.createElement('canvas');flare.width=flare.height=128;
 const pen=flare.getContext('2d'),ton=pen.createRadialGradient(64,64,0,64,64,64);
 ton.addColorStop(0,'rgba(188,233,255,1)');ton.addColorStop(.24,'rgba(85,196,255,.52)');
 ton.addColorStop(.64,'rgba(34,116,249,.1)');ton.addColorStop(1,'rgba(24,68,230,0)');
 pen.fillStyle=ton;pen.fillRect(0,0,128,128);
 const mat=new T.SpriteMaterial({map:new T.CanvasTexture(flare),blending:T.AdditiveBlending,depthWrite:false,transparent:true});
 const light=eng.map(m=>{
  m.material.emissiveIntensity=3.7;
  const g=new T.Sprite(mat);
  g.position.copy(m.position);g.position.z-=1.4;ship.add(g);
  return g;
 });
 const hull=new T.PointLight(0x6bbcec,135,43,1.7);hull.position.set(-7,1,-96);ship.add(hull);
 let age=0;
 function update(dt,frame=null,calm=false){
  if(!calm)age+=Math.min(.2,dt);
  const a=camera.aspect,t=age,video=frame?.kind==='hail';
  const position=video&&frame.running!==false?ease(Math.min(1,frame.at/15.4)):0;
  const pan=video?calm?0:1-position:0,aside=video?1-pan:1;
  const fade=a<.9?1:a<1.28?(1.28-a)/.38:0;
  const back=1+fade*.37+pan*.53+Math.max(0,.64-a)*1.45;
  camera.position.set((-139+pan*36)*back,38*back+6*Math.cos(t*.096),(-162-22*pan+11*Math.sin(t*.078))*back);
  const shift=45*aside*(1-fade*.7);
  camera.lookAt(shift,(video?4:-6-fade*31)*back,5-shift*.64);
  camera.rotateZ(.069);
  k.follow(0,0,0);k.time(t);
  drum.rotation.z=t*.097;
  for(let i=0;i<light.length;i++)light[i].scale.setScalar(24+Math.sin(4*t+i)*.76);
 }
 return {root,ship,update,dispose(){
  root.removeFromParent();clear(root);
  const seen=new Set();
  root.traverse(o=>{if(o.material&&!o.isSprite&&!seen.has(o.material)){seen.add(o.material);o.material.dispose();}});
  restore();
 }};
}
