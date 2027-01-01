// V223 — The real Earth: colours and city lights measured from orbit, true relief, clouds and air; on the bridge, the five concessions over it.
import {NOISE} from './approach-view.mjs';
import {BLOCS,GLOBE,toVector} from '../game/sol.mjs';
let maps=null;
export const earthReady=()=>Boolean(maps);
// Borrow the already decoded source images for the SI flight sampler.
// Borrow only. Texture lifetime and sampler settings belong to the globe.
export const earthTextures=()=>maps;
export const earthImages=()=>maps?{day:maps.day.image,data:maps.data.image,night:maps.night.image}:null;
export async function loadEarth(T,load,urls){if(maps)return true;const [day,night,data]=await Promise.all([urls.day,urls.night,urls.data].map(load));for(const t of [day,night,data]){t.wrapS=T.RepeatWrapping;t.anisotropy=4;}day.colorSpace=T.SRGBColorSpace;maps={day,night,data};return true;}
// One reading of the ground under a unit vector, shared by the globe, the planet and the bay window.
const GROUND=`uniform sampler2D day,night,data;uniform vec3 sun,tint[6];uniform float t,zones,rise;${NOISE}
vec2 at(vec3 p){return vec2(atan(p.x,p.z)*.15915494+.5,asin(clamp(p.y,-1.,1.))*.31830989+.5);}
// The date line would show as a seam: of two equal readings, keep the one that does not jump.
vec4 look(sampler2D m,vec2 u){vec2 a=vec2(fract(u.x),u.y),b=vec2(fract(u.x+.5)-.5,u.y);return fwidth(a.x)<=fwidth(b.x)+1e-6?textureGrad(m,a,dFdx(a),dFdy(a)):textureGrad(m,b,dFdx(b),dFdy(b));}
float who(vec2 u){vec2 s=vec2(2048.,1024.);ivec2 c=ivec2(mod(floor(u.x*s.x),s.x),clamp(floor(u.y*s.y),0.,1023.));return floor(texelFetch(data,c,0).g*255./40.+.5);}
vec3 earth(vec3 p,vec3 N,vec3 V,vec3 L){vec2 u=at(p);vec4 d=look(data,u);float land=d.b,c=sqrt(max(1e-4,1.-p.y*p.y));vec2 e=vec2(1./2048.,1./1024.);
 float hx=look(data,u+vec2(e.x,0.)).r-look(data,u-vec2(e.x,0.)).r,hy=look(data,u+vec2(0.,e.y)).r-look(data,u-vec2(0.,e.y)).r;
 vec3 E=normalize(vec3(p.z,0.,-p.x)+1e-5),Q=cross(p,E);vec3 lift=E*hx/c+Q*hy;vec3 col=look(day,u).rgb;col=mix(col,pow(col,vec3(.9))*vec3(.92,1.02,1.12),1.-land);
 float raw=dot(N,L),l=smoothstep(-.1,.3,raw),slope=clamp(dot(lift,LP)*-5.,-.6,.6)*land;
 float cl=0.;if(zones<.5)cl=smoothstep(.5,.72,fbm(p*3.4+vec3(t*.003,0.,fbm(p*2.6+3.)*1.7))*(.86+.28*n(p*vec3(1.4,7.,1.4))));
 vec3 o=col*(l*1.45*(1.+slope)+.01);vec3 H=normalize(L+V);o+=vec3(1.,.93,.8)*pow(max(0.,dot(N,H)),90.)*(1.-land)*1.1*l*(1.-cl);
 float lamp=look(night,u).r;o+=vec3(1.7,1.05,.5)*lamp*lamp*(1.-smoothstep(-.12,.12,raw))*(1.-cl*.8);o=mix(o,vec3(.93,.95,.98)*(l*1.25+.012),cl*.86);
 if(zones>0.){float w=who(u);vec3 k=tint[int(w)];float edge=0.;vec2 s=vec2(1./2048.,1./1024.)*1.1;edge+=step(.5,abs(who(u+vec2(s.x,0.))-w))+step(.5,abs(who(u-vec2(s.x,0.))-w))+step(.5,abs(who(u+vec2(0.,s.y))-w))+step(.5,abs(who(u-vec2(0.,s.y))-w));
  float g=dot(col,vec3(.3,.6,.1));vec3 z=mix(vec3(.012,.05,.06)+col*.25,mix(vec3(g),k,.62)*(.35+g*1.5+d.r*.55)*(1.+slope*1.3),land*step(.5,w)+land*(1.-step(.5,w))*.4);z+=k*min(1.,edge)*land*.9;z+=vec3(1.,.8,.5)*lamp*.5;o=mix(o,z*(.55+.6*max(0.,dot(N,V))),zones);}
 return o;}
`;
const uniforms=(T,{zones=0,rise=0,sun=[-.5,.35,-.79]}={})=>({day:{value:maps.day},night:{value:maps.night},data:{value:maps.data},sun:{value:new T.Vector3(...sun).normalize()},tint:{value:Object.values(BLOCS).map(b=>new T.Color(b.color))},t:{value:0},zones:{value:zones},rise:{value:rise}});
const END='#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// `face`: the direction from the centre that must show `site`, with north kept up.
export function buildEarth(T,{radius=1500,site={lat:44,lon:5},face=null,sun,zones=0,rise=0,detail=[128,80]}={}){
 const g=new T.Group(),spin=new T.Group(),u=uniforms(T,{zones,rise,sun});g.add(spin);
 const vs=`varying vec3 p,W,NW;varying vec3 LL;uniform sampler2D data;uniform vec3 sun;uniform float rise;void main(){p=normalize(position);vec2 u=vec2(atan(p.x,p.z)*.15915494+.5,asin(clamp(p.y,-1.,1.))*.31830989+.5);float h=rise>0.?texture2D(data,u).r:0.;vec4 w=modelMatrix*vec4(position*(1.+h*h*rise),1.);W=w.xyz;NW=normalize(mat3(modelMatrix)*p);LL=normalize(transpose(mat3(modelMatrix))*sun);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const ball=new T.Mesh(new T.SphereGeometry(radius,...detail),new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:`varying vec3 p,W,NW,LL;${GROUND.replaceAll('LP','normalize(LL)')}
 void main(){vec3 N=normalize(NW),V=normalize(cameraPosition-W),L=normalize(sun);vec3 c=earth(normalize(p),N,V,L);float d=dot(N,L),f=pow(1.-max(0.,dot(N,V)),2.8);c+=vec3(.32,.58,1.)*f*smoothstep(-.22,.4,d)*1.15*(1.-zones);c+=vec3(.3,.9,.8)*f*.5*zones;gl_FragColor=vec4(c,1.);
 ${END}}`}));spin.add(ball);
 if(!zones){const halo=new T.Mesh(new T.SphereGeometry(radius*1.03,96,64),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,vertexShader:'varying vec3 N,V;void main(){vec4 w=modelMatrix*vec4(position,1.);N=normalize(mat3(modelMatrix)*normal);V=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec3 N,V;uniform vec3 sun;void main(){float f=pow(max(0.,-dot(N,V)),1.5)*2.4;gl_FragColor=vec4(vec3(.3,.56,1.)*f*smoothstep(-.3,.4,dot(N,normalize(sun))),1.);}'}));g.add(halo);}
 if(face){const a=new T.Vector3(...toVector(site.lat,site.lon)),b=new T.Vector3(...face).normalize(),frame=(o,up)=>{const x=new T.Vector3().crossVectors(up,o);if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();return new T.Matrix4().makeBasis(x,new T.Vector3().crossVectors(o,x),o);},Y=new T.Vector3(0,1,0);spin.quaternion.setFromRotationMatrix(frame(b,Y).multiply(frame(a,Y).invert()));}
 g.userData={u,ball,spin};return g;
}
// The globe over the map table, with the point in the hand and the landing place already chosen.
export function buildTableGlobe(T,{pin}){
 const g=new T.Group(),e=buildEarth(T,{radius:GLOBE.r,zones:1,rise:.075,sun:[-.3,.7,-.5],detail:[320,200]});g.rotation.set(GLOBE.tilt,Math.PI,0,'YXZ');g.add(e);const mark=(c,r)=>{const m=new T.Group(),k=new T.MeshBasicMaterial({color:c,fog:false}),ring=new T.Mesh(new T.TorusGeometry(r,.0022,8,40),k),post=new T.Mesh(new T.CylinderGeometry(.0014,.0014,.09,8).rotateX(Math.PI/2).translate(0,0,.045),k),dot=new T.Mesh(new T.SphereGeometry(.007,14,10),k);dot.position.z=.09;m.add(ring,post,dot);m.visible=false;g.add(m);return m;},hand=mark(new T.Color(2.4,1.5,.4),.022),chosen=mark(new T.Color(.6,2.4,1.2),.03);
 const put=(m,q)=>{m.visible=Boolean(q);if(!q)return;const v=new T.Vector3(...toVector(q.lat,q.lon));m.position.copy(v).multiplyScalar(GLOBE.r*1.012);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v);};
 return {g,update(dt,time,{aim=null,use=0}={}){e.userData.u.t.value=time;put(hand,aim);hand.scale.setScalar(1+use*.7);put(chosen,pin());}};
}
// A bay window: the glass itself works out the world behind it, so it holds its place when one walks past.
export function buildBay(T,{width=6,height=2.6,site,sun=[-.8,.42,.3]}={}){
 const u=uniforms(T,{sun}),e=buildEarth(T,{radius:1,site,face:[-.12,.72,.68]});e.updateMatrixWorld(true);u.turn={value:new T.Matrix3().setFromMatrix4(e.userData.spin.matrixWorld).transpose()};e.userData.ball.geometry.dispose();
 const m=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 W;varying mat3 R;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;R=mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz));gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying vec3 W;varying mat3 R;uniform mat3 turn;${GROUND.replaceAll('LP','normalize(turn*sun)')}
 void main(){vec3 D=normalize(W-cameraPosition)*R,O=(cameraPosition-W)*R*.004;vec3 C=vec3(1.1,-2.55,-6.2);const float RR=5.;vec3 q=O-C;float b=dot(q,D),k=dot(q,q)-RR*RR,h=b*b-k;vec3 L=normalize(sun),c=vec3(0.);float s=n(D*210.);c+=vec3(.9,.95,1.)*smoothstep(.93,1.,s)*1.6;
 vec3 P=O+D*max(0.,-b)-C;float rim=length(P)/RR;if(h>0.){vec3 N=normalize(O+D*(-b-sqrt(h))-C);c=earth(turn*N,N,-D,L);float f=pow(1.-max(0.,dot(N,-D)),2.8);c+=vec3(.32,.58,1.)*f*smoothstep(-.22,.4,dot(N,L))*1.15;}else c+=vec3(.3,.56,1.)*exp(-(rim-1.)*55.)*smoothstep(-.3,.4,dot(normalize(P),L))*.9;gl_FragColor=vec4(c,1.);
 ${END}}`});
 const g=new T.Group();g.add(new T.Mesh(new T.PlaneGeometry(width,height),m));g.userData={u};return g;
}
