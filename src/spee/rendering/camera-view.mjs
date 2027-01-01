// Helmet-video receiver, following the M577's existing feed poses. The cabinet and its placement are project adaptations.
import {physicalPoint} from '../game/wells.mjs';
import {rayDistance,clearLine} from '../game/site.mjs';
import {shared} from './surface-maps.mjs';
export function monitorPlacement(site,devices){
 const d=devices.find(q=>q.circuit==='cameras');if(!d)return null;
 // The camera switch is 0.13 m left of the distribution board's centre.
 return {x:d.x+Math.cos(d.yaw)*.13,y:site.ground(d.x,d.z)+2.04,z:d.z-Math.sin(d.yaw)*.13,yaw:d.yaw};
}
export function helmetFeed(op,index=0){
 const m=op.mates[index];if(!m||!Number.isFinite(m.hp)||m.hp<=0||m.down||m.aboard||m.hidden||m.offstage)return null;
 if(![m.x,m.y??0,m.z,m.yaw].every(Number.isFinite))return null;
 const s=Math.sin(m.yaw),c=Math.cos(m.yaw);
 return {id:m.id,name:m.name??m.id,position:[m.x+s*.24-c*.1,(m.y??0)+1.8,m.z+c*.24+s*.1],target:[m.x+s*9,(m.y??0)+1.25,m.z+c*9]};
}
export function monitorFocus(site,p,at){
 if(!at||p.vehicle||p.loader||p.carry||p.latched||p.down>0||p.choosing)return false;
 const eye=[p.x,(p.y??0)+(p.crouch?1.05:1.6),p.z],s=Math.sin(at.yaw),c=Math.cos(at.yaw),front=(eye[0]-at.x)*s+(eye[2]-at.z)*c;
 if(front<=0||front>2.6)return false;
 const cp=Math.cos(p.pitch??0),dir=[Math.sin(p.yaw)*cp,Math.sin(p.pitch??0),Math.cos(p.yaw)*cp],den=dir[0]*s+dir[2]*c;
 if(den>=-.01)return false;const t=-front/den;if(t>2.6)return false;
 const x=(eye[0]+dir[0]*t-at.x)*c-(eye[2]+dir[2]*t-at.z)*s,y=eye[1]+dir[1]*t-at.y;
 return Math.abs(x)<.43&&Math.abs(y)<.3&&rayDistance(site,eye,dir,t+.02)>=t-.03;
}
// Transmission tuning is a game adaptation; a weak image still comes from the actual helmet camera.
export function helmetLink(op,index,receiver){
 const q=helmetFeed(op,index);if(!q||!receiver||![receiver.x,receiver.y,receiver.z].every(Number.isFinite))return {strength:0,degraded:false,distance:0};
 const m=op.mates[index],site=op.site??{boxes:[],doors:[]},a=physicalPoint(site,{x:q.position[0],y:q.position[1],z:q.position[2]}),b=physicalPoint(site,receiver),distance=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),blocked=!clearLine(site,{x:q.position[0],z:q.position[2]},receiver,{y0:q.position[1],y1:receiver.y}),emp=op.environment?.static?1:
   /emp/.test(op.mission?.hazard??'')?(op.environment?.kind==='emp_storm'?.55*op.environment.intensity:.5):0;
 const strength=Math.max(0,Math.min(1,1-Math.max(0,distance-35)/220-(blocked?.22:0)-emp));return {strength,degraded:strength<.65,distance};
}
export const HELMET_VIDEO_FRAGMENT=`
 uniform sampler2D feed,words;uniform float mode,time,strength;varying vec2 u;
 float noise(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+floor(time*17.))*43758.5453);}
 void main(){vec3 col=vec3(.0015,.002,.0018);if(mode>.5){float n=noise(floor(u*vec2(256.,192.)));col=vec3(.025+(n-.5)*.11);if(mode>1.5){float weak=1.-strength,band=step(.96,fract(u.y*2.+time*.19));vec2 p=u;p.x+=(noise(vec2(floor(u.y*170.),1.))-.5)*(.001+weak*.04);p.y=fract(p.y+weak*band*.025*sin(time*11.));vec3 rgb=texture2D(feed,p).rgb;float l=dot(rgb,vec3(.3,.59,.11));col=mix(vec3(.78,.95,1.02)*(1.25*l/(l+.16)),vec3(n*.22),weak*.5+weak*band*.5)+(n-.5)*(.025+weak*.12);}
 col*=.88+.12*sin(u.y*768.);col*=1.-dot(u-.5,u-.5)*.75;vec4 t=texture2D(words,u);col=mix(col,t.rgb,t.a);}gl_FragColor=vec4(col,1.);}`;
// Restore every renderer state we change, even if a feed fails. Its own screen never enters the captured scene.
export function captureHelmetFeed(T,renderer,scene,camera,target,hide=[],show=[],withCameraLighting=null){
 const rt=renderer.getRenderTarget(),face=renderer.getActiveCubeFace?.()??0,mip=renderer.getActiveMipmapLevel?.()??0,tone=renderer.toneMapping,shadow=renderer.shadowMap.autoUpdate,xr=renderer.xr?.enabled,planar=shared.planarOn.value;
 const previous=[...new Set([...hide,...show].filter(Boolean))].map(o=>[o,o.visible]);
 try{
  for(const o of hide.filter(Boolean))o.visible=false;for(const o of show.filter(Boolean))o.visible=true;
  renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.autoUpdate=false;if(renderer.xr)renderer.xr.enabled=false;shared.planarOn.value=0;
  // setRenderTarget selects the target's pixel viewport/scissor. setViewport would apply the canvas pixel ratio again.
  // Keep the renderer's logical canvas viewport/scissor untouched, including when restoring another target.
  const draw=()=>{renderer.setRenderTarget(target);renderer.clear();return renderer.render(scene,camera);};
  return withCameraLighting?withCameraLighting(camera.position,draw,camera):draw();
 }finally{
  renderer.setRenderTarget(rt,face,mip);renderer.toneMapping=tone;renderer.shadowMap.autoUpdate=shadow;if(renderer.xr)renderer.xr.enabled=xr;shared.planarOn.value=planar;
  for(const [o,visible] of previous)o.visible=visible;
 }
}
export function createCameraMonitorView(T,{site,devices,op,scene,renderer,quality=1,lang=()=>'fr',hide=()=>[],withCameraLighting=null}){
 const at=monitorPlacement(site,devices);if(!at)return null;
 const root=new T.Group();root.name='helmet-video-receiver';root.position.set(at.x,at.y,at.z);root.rotation.y=at.yaw;
 const own=[],keep=o=>{own.push(o);return o;},cabinet=keep(new T.MeshStandardMaterial({color:0x525b52,roughness:.7,metalness:.3})),dark=keep(new T.MeshStandardMaterial({color:0x171b18,roughness:.75,metalness:.2})),steel=keep(new T.MeshStandardMaterial({color:0x747c72,roughness:.4,metalness:.7}));
 const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new T.Mesh(keep(new T.BoxGeometry(w,h,d)),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 box(.86,.68,.32,cabinet,0,0,-.08);box(.78,.60,.025,dark,0,0,.092);box(.85,.03,.35,steel,0,-.355,-.08);for(const x of [-.4,.4])box(.04,.1,.18,dark,x,-.365,-.1);
 for(let k=0;k<8;k++)box(.025,.003,.12,dark,-.27+k*.075,.342,-.08);
 const target=renderer?keep(new T.WebGLRenderTarget(quality>.5?320:256,quality>.5?240:192,{type:T.HalfFloatType})):null,cam=new T.PerspectiveCamera(66,4/3,.12,160);
 const label=document.createElement('canvas');label.width=512;label.height=384;const ctx=label.getContext('2d'),text=keep(new T.CanvasTexture(label));text.colorSpace=T.SRGBColorSpace;
 const display=keep(new T.ShaderMaterial({uniforms:{feed:{value:target?.texture??text},words:{value:text},mode:{value:0},time:{value:0},strength:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:HELMET_VIDEO_FRAGMENT}));
 const screen=new T.Mesh(keep(new T.PlaneGeometry(.72,.54)),display);screen.position.z=.107;screen.name='helmet-video-screen';root.add(screen);
 const ledMat=keep(new T.MeshBasicMaterial({color:0x111711})),led=box(.015,.015,.006,ledMat,.365,-.294,.108),button=box(.034,.034,.02,steel,.31,-.294,.106);button.name='helmet-video-channel';
 cam.name='helmet-video-optics';cam.layers.enable(2);
 let channel=0,clock=0,drawn=-Infinity,live=false,key='',retryAt=0,link={strength:1,degraded:false,distance:0};
 const powered=()=>Boolean(op.grid?.circuits.cameras),source=()=>helmetFeed(op,channel),selection=()=>op.mates[channel]??null;
 function paint(){const q=selection(),mode=powered()?live&&source()&&link.strength>.04?2:1:0,k=mode+'|'+channel+'|'+(q?.name??'')+'|'+lang()+'|'+Math.floor(op.time??clock)+'|'+link.degraded;display.uniforms.mode.value=mode;ledMat.color.setHex(mode===2?0x64c68b:mode===1?0x9b6b27:0x111711);
  if(k===key)return;key=k;ctx.clearRect(0,0,512,384);if(!mode){text.needsUpdate=true;return;}ctx.fillStyle='#cee3db';ctx.font='bold 22px monospace';ctx.fillText('USCM / VIDEO',18,30);ctx.textAlign='right';ctx.fillText(`CH ${String(channel+1).padStart(2,'0')}`,494,30);ctx.textAlign='left';ctx.font='20px monospace';ctx.fillText((q?.name??(lang()==='en'?'NO TRANSMITTER':'AUCUN EMETTEUR')).slice(0,32),18,366);
  if(mode===1){ctx.textAlign='center';ctx.font='bold 30px monospace';ctx.fillText(lang()==='en'?'NO SIGNAL':'PAS DE SIGNAL',256,200);ctx.textAlign='left';}if(mode===2){ctx.textAlign='right';ctx.font='18px monospace';const secs=Math.floor(op.time??clock);ctx.fillText(`${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`,494,366);ctx.textAlign='left';if(link.degraded){ctx.font='18px monospace';ctx.fillText(lang()==='en'?'WEAK SIGNAL':'SIGNAL FAIBLE',18,58);}}text.needsUpdate=true;
 }
 return {root,at,focus:p=>op.status==='active'&&!op.body?.s.care&&!op.body?.s.drag&&monitorFocus(site,p,at),
  get state(){return {powered:powered(),channel,channels:op.mates.length,id:selection()?.id??null,signal:powered()&&live&&Boolean(source())&&link.strength>.04,strength:powered()?link.strength:0,degraded:powered()&&link.degraded};},
  prompt(){return powered()?lang()==='en'?'Helmet video — next channel':'Vidéo casques — canal suivant':lang()==='en'?'Helmet video — power off':'Vidéo casques — hors tension';},
  use(){if(!powered())return false;channel=(channel+1)%Math.max(1,op.mates.length);live=false;retryAt=0;drawn=-Infinity;paint();return true;},
  update(dt){clock+=dt;display.uniforms.time.value=clock%100;const q=source();link=q?helmetLink(op,channel,at):{strength:0,degraded:false,distance:0};display.uniforms.strength.value=link.strength;if(!powered()||!q){live=false;retryAt=0;drawn=-Infinity;paint();return;}
   if(renderer&&target&&Math.hypot(op.player.x-at.x,op.player.z-at.z)<7&&clock-drawn>(quality>.5?.1:.17)&&clock>=retryAt&&link.strength>.04){drawn=clock;cam.position.set(...q.position);cam.lookAt(...q.target);cam.updateMatrixWorld(true);
    try{captureHelmetFeed(T,renderer,scene,cam,target,[root,...hide(q.id)],[],withCameraLighting);live=true;}catch{live=false;retryAt=clock+.5;}
   }paint();
  },
  dispose(){root.parent?.remove(root);for(const o of own)o.dispose?.();}
 };
}
