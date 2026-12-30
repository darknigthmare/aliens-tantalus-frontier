import {dropshipCockpitFrame} from './dropship-flight-view.mjs';
// V193 — What the pilot sees: the cockpit of the dropship, the station to dock with, and the world turning below.
import {enhance} from './surface-maps.mjs';
import {initFigures,mat} from './figures.mjs';
import {machineReady,buildMachine} from './machine-models.mjs';
import {rng} from '../game/site.mjs';

export const NOISE='float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}';
// Surface, moving clouds, day side, night side and a rim of lit air.
export function buildPlanet(T,{color=0x7c93a3,radius=260,seed=1,sun=[-.5,.5,-.7],air=.9}={}){
 const g=new T.Group(),u={col:{value:new T.Color(color)},sun:{value:new T.Vector3(...sun).normalize()},seed:{value:seed},t:{value:0},air:{value:air}},vs='varying vec3 p,nW,v;void main(){p=normalize(position);vec4 w=modelMatrix*vec4(position,1.);nW=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}';
 const s=new T.Mesh(new T.SphereGeometry(radius,96,64),new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:`varying vec3 p,nW,v;uniform vec3 col,sun;uniform float seed,t,air;${NOISE}
 void main(){vec3 q=p*3.1+seed;float a=fbm(q+fbm(q*1.7)*1.3),b=fbm(q*5.3);float ridge=1.-abs(a*2.-1.);vec3 c=mix(col*.32,col*1.05,smoothstep(.3,.66,a));c=mix(c,col*vec3(1.35,1.2,1.05),smoothstep(.6,.78,b)*.5);c*=.72+.5*ridge*b;float cl=smoothstep(.5,.74,fbm(p*4.2+vec3(t*.004,seed,fbm(p*3.+seed)*1.4)))*air;
 float d=dot(nW,sun),l=smoothstep(-.12,.35,d);c=mix(c,vec3(.86,.88,.9),cl*.78);c*=l*1.25+.012;float f=pow(1.-max(0.,dot(nW,v)),2.6);c+=mix(col,vec3(.6,.78,1.),.55)*f*smoothstep(-.25,.4,d)*1.1*air;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));g.add(s);
 const halo=new T.Mesh(new T.SphereGeometry(radius*1.035,96,64),new T.ShaderMaterial({uniforms:u,vertexShader:vs,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,fragmentShader:'varying vec3 p,nW,v;uniform vec3 col,sun;uniform float air;void main(){float f=pow(max(0.,-dot(nW,v)),1.4)*2.2;gl_FragColor=vec4(mix(col,vec3(.5,.72,1.),.6)*f*smoothstep(-.3,.4,dot(nW,sun))*air,1.);}'}));g.add(halo);g.userData.time=u.t;return g;
}
export function buildStars(T,count=2600,radius=700){const p=new Float32Array(count*3),c=new Float32Array(count*3),r=rng('stars');for(let i=0;i<count;i++){let y=r()*2-1;const a=r()*6.283;if(i%3===0)y=y*.18+Math.sin(a)*.25;const q=Math.sqrt(Math.max(0,1-y*y)),k=.12+Math.pow(r(),6)*2.4,w=r();p.set([Math.cos(a)*q*radius,y*radius,Math.sin(a)*q*radius],i*3);c.set([k*(.85+w*.3),k*.95,k*(1.15-w*.3)],i*3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));return new T.Points(g,new T.PointsMaterial({size:1.5,sizeAttenuation:false,vertexColors:true,fog:false}));}
// Station: the collar straight ahead, ring sections, tanks, masts, lit ports. The collar opens at z = 7.4.
export function buildDock(T,{color=0x7c93a3,seed=2}={}){
 initFigures(T);const g=new T.Group(),r=rng('dock'+seed),std=(c,ro,me,k)=>enhance(new T.MeshStandardMaterial({color:c,roughness:ro,metalness:me}),k),hull=std(0x6b7270,.62,.45,'station'),dark=std(0x2a3032,.55,.55,'station'),pale=std(0x8f928a,.66,.3,'station'),win=mat('dockwin',0x1a1206,{emissive:0xffd9a0,glow:2.2});
 // Reference Conestoga exterior at its authored metre scale; station placement is a project composition.
 if(machineReady('uss_sulaco')){const v=buildMachine('uss_sulaco',null,false);v.position.set(-360,120,100);v.rotation.set(0,1.95,0);v.userData.reference='USS Sulaco / Conestoga exterior';g.add(v);g.userData.capitalShip=v;}
 const M=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o;},B=(w,h,d,m,x,y,z)=>M(new T.BoxGeometry(w,h,d),m,x,y,z),C=(a,b,h,m,x,y,z,rx=0,rz=0,n=48)=>M(new T.CylinderGeometry(a,b,h,n),m,x,y,z,rx,0,rz);
 C(17,19,44,hull,0,0,34,Math.PI/2);C(14,17,5,dark,0,0,10.6,Math.PI/2);for(let i=0;i<4;i++)M(new T.TorusGeometry(17.7+i*.5,.55,12,72),pale,0,0,15+i*11);for(let i=0;i<16;i++){const a=i*.3927,q=M(new T.BoxGeometry(1.1,1.3,38),dark,Math.cos(a)*18.4,Math.sin(a)*18.4,33);q.rotation.z=a;}
 for(const s of [-1,1]){B(52,9,14,hull,s*42,2,40);B(48,2.2,16,dark,s*42,7.4,40);C(8.5,8.5,30,pale,s*62,-10,42,0,Math.PI/2);for(const q of [-15,15])M(new T.SphereGeometry(8.5,40,24),pale,s*62+q,-10,42);for(let i=0;i<3;i++){B(3,34,3,dark,s*(28+i*14),22,46);B(13,.8,22,std(0x1a2a44,.25,.6,'station'),s*(28+i*14),36-i*3,46);}}
 B(20,52,20,hull,0,42,52);C(1.2,1.6,34,dark,0,84,52);C(.35,.5,26,pale,7,80,52);M(new T.SphereGeometry(6,40,20,0,6.283,0,1.15),pale,-9,70,48,2.1);
 for(let i=0;i<150;i++){const a=r()*6.283,R=18.05;const o=B(.18,.7+r()*.9,1.1+r()*1.6,win,Math.cos(a)*R*1.0,Math.sin(a)*R*1.0,14+r()*38);o.rotation.z=a;o.castShadow=false;}for(let i=0;i<70;i++){const s=r()<.5?-1:1;B(1+r()*2,.5,.2,win,s*(18+r()*48),-1+Math.floor(r()*4)*1.9,32.9).castShadow=false;}for(let i=0;i<60;i++)B(.9,.6,.2,win,-8.5+Math.floor(r()*12)*1.55,20+Math.floor(r()*18)*2.5,41.9).castShadow=false;
 // Collar and guidance lights.
 M(new T.TorusGeometry(3.1,.42,20,72),pale,0,0,7.4);M(new T.TorusGeometry(3.7,.2,14,72),dark,0,0,7.9);C(3.1,3.1,3,mat('pdark',0x24282a,{rough:.6,metal:.4}),0,0,9.4,Math.PI/2);for(let i=0;i<24;i++){const a=i*.2618,q=B(.24,.6,1.2,i%2?dark:mat('pyl',0xb08a2c,{rough:.6,metal:.25}),Math.sin(a)*4.3,Math.cos(a)*4.3,8.1);q.rotation.z=-a;}
 for(let i=0;i<12;i++){const a=i*.5236;B(.28,.28,.28,mat(i%2?'dk1':'dk2',0x101010,{emissive:i%2?0xffa030:0x7dffb0,glow:4}),Math.sin(a)*3.1,Math.cos(a)*3.1,6.95);}const cross=mat('dk3',0x101010,{emissive:0xeaf4ff,glow:2});B(1.6,.06,.05,cross,0,0,8);B(.06,1.6,.05,cross,0,0,8);
 for(const [x,y,z] of [[0,102,52],[68,8,34],[-68,8,34]])M(new T.SphereGeometry(.5,12,10),mat('dk4',0x200000,{emissive:0xff2a1a,glow:5}),x,y,z);
 g.userData.dockTarget={x:0,y:0,z:7.4};g.add(buildStars(T));const planet=buildPlanet(T,{color,seed});planet.position.set(-330,-210,520);g.add(planet);
 const sun=new T.DirectionalLight(0xfff2dc,3.4);sun.position.set(-60,50,-70);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-90,right:90,top:110,bottom:-40,near:1,far:260});sun.shadow.bias=-.0008;sun.shadow.normalBias=.2;sun.target.position.set(0,10,36);g.add(sun,sun.target,new T.HemisphereLight(color,0x101418,.5));g.userData.step=t=>{planet.userData.time.value=t;};return g;
}
// The country around the landing zone, seen on the way down: relief to the horizon and a few lights of the settlement.
export function buildLowland(T,{color=0x5b5a50,x=0,z=0,seed=3}={}){
 initFigures(T);const g=new T.Group(),geo=new T.PlaneGeometry(1700,1700,150,150).rotateX(-Math.PI/2),p=geo.attributes.position,c=new T.Color(color),col=[],w=(a,b)=>Math.sin(a*.011+seed)*Math.sin(b*.013+seed*2)+.5*Math.sin(a*.031+b*.017)*Math.sin(b*.029-a*.012)+.25*Math.sin(a*.07+seed)*Math.sin(b*.083);
 for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),d=Math.max(0,Math.max(Math.abs(X),Math.abs(Z))-95),h=w(X,Z);p.setY(i,-3+Math.min(1,d/190)*(6+h*26));const k=.62+.3*h+.12*Math.sin(X*.21)*Math.sin(Z*.19);col.push(c.r*k,c.g*k,c.b*k);}
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));m.receiveShadow=true;g.add(m);
 const r=rng('low'+seed),lit=mat('lowl',0x1a1206,{emissive:0xffc070,glow:4});for(let i=0;i<34;i++){const a=r()*6.283,R=70+r()*150,o=new T.Mesh(new T.BoxGeometry(1.2,1.2,1.2),lit);o.position.set(Math.cos(a)*R,3+r()*5,Math.sin(a)*R);g.add(o);}
 // Landing zone: a ring of strobes and two work lamps, so the eye has somewhere to aim.
 const mk=mat('lowz',0x101010,{emissive:0x8dffc0,glow:6});for(let i=0;i<16;i++){const o=new T.Mesh(new T.BoxGeometry(.7,.5,.7),mk);o.position.set(Math.cos(i*.3927)*13,.4,Math.sin(i*.3927)*13);g.add(o);}
 const pl=new T.PointLight(0xffe2b8,900,120,1.6);pl.position.set(0,14,0);g.add(pl,new T.HemisphereLight(0xa9bccb,0x4a4640,5.5));
 g.position.set(x,0,z);return g;
}
// Cockpit frame, dash and lit instruments. Attached to the eye.
export function buildCockpit(T){
 if(machineReady('ud4l_cockpit')){// V199: the sculpted cockpit, seen from the front seat; only the live instruments are added over its screens.
  const g=new T.Group(),c=buildMachine('ud4l_cockpit',null,false),frame=dropshipCockpitFrame();c.scale.set(...frame.scale);c.rotation.y=Math.PI;c.position.set(frame.sourceEye[0]*frame.scale[0],-frame.sourceEye[1]*frame.scale[1],frame.sourceEye[2]*frame.scale[2]);g.add(c);const l=new T.PointLight(0x9fe8c0,.5,2.4,1.6);l.position.set(0,-.1,-.35);const d=new T.PointLight(0xdfe8f0,1.2,4,1.5);d.position.set(0,.9,.4);g.add(l,d);g.traverse(o=>{o.castShadow=false;if(o.isMesh&&o.material.transparent)o.visible=false;});return g;} // The panes caught the panel lamps and veiled the view.
 initFigures(T);const g=new T.Group(),fr=mat('ckf',0x23282a,{rough:.6,metal:.5}),soft=mat('rub',0x121312,{rough:.85}),add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o;},bar=(a,b,r=.018)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(new T.CylinderGeometry(r,r,A.distanceTo(B),12),fr,0,0,0);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o;};
 for(const s of [-1,1]){bar([s*.42,-.36,-.78],[s*.26,.44,-.66]);bar([s*.26,.44,-.66],[s*.1,.52,-.3]);bar([s*.42,-.36,-.78],[s*.86,-.2,-.42]);bar([s*.86,-.2,-.42],[s*.62,.42,-.34],.024);}bar([-.26,.44,-.66],[.26,.44,-.66],.022);bar([-.42,-.36,-.78],[.42,-.36,-.78],.022);
 const dash=add(new T.CapsuleGeometry(.07,1.15,8,24),soft,0,-.4,-.68,0,0,Math.PI/2);dash.scale.set(1,1,1.6);add(new T.BoxGeometry(1.2,.3,.03),fr,0,-.52,-.58,-.55);
 const face=(w,h,x,y,z,draw)=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const q=c.getContext('2d');q.fillStyle='#020604';q.fillRect(0,0,256,c.height);draw(q,256,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.5,roughness:.25});add(new T.PlaneGeometry(w,h),m,x,y,z,-.55);};
 const green='#6dffb0',amber='#ffb64a';face(.22,.13,0,-.43,-.545,(q,w,h)=>{q.strokeStyle=green;q.lineWidth=2;q.strokeRect(6,6,w-12,h-12);q.beginPath();for(let i=0;i<=40;i++)q.lineTo(12+i*5.8,h*.7-Math.sin(i*.4)*16-Math.sin(i*1.3)*8);q.stroke();q.strokeStyle=amber;q.beginPath();q.moveTo(w/2,14);q.lineTo(w/2,h-14);q.moveTo(20,h/2);q.lineTo(w-20,h/2);q.stroke();});
 for(const s of [-1,1])face(.17,.12,s*.23,-.435,-.542,(q,w,h)=>{q.fillStyle=s<0?green:amber;q.font='22px monospace';for(let i=0;i<6;i++){q.fillRect(16,18+i*25,40+((i*53)%150),9);}q.strokeStyle=q.fillStyle;q.strokeRect(6,6,w-12,h-12);});
 for(let i=0;i<14;i++)add(new T.BoxGeometry(.012,.008,.008),mat(i%3?'ck1':'ck2',0x050505,{emissive:i%3?0xffb64a:0xff4a2a,glow:1.6}),-.45+i*.069,-.355,-.6,-.55);const l=new T.PointLight(0x9fe8c0,.22,1.6,1.8);l.position.set(0,-.3,-.35);g.add(l);
 g.traverse(o=>{o.castShadow=false;});g.position.y=.06;return g;
}
