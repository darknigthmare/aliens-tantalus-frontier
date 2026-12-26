// V193 — Vegetation of the open sites: conifers around the clearing of Planet 4, standing grass on Planet 4 and Solstice.
// Everything is instanced; the needles and blades are alpha-tested cards that bend with the wind.
import {shared} from './surface-maps.mjs';
import {rng} from '../game/site.mjs';

let maps=null;
function cards(T){
 if(maps)return maps;const make=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),rng('flora'+w));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};
 maps={needle:make(256,257,(x,r)=>{x.lineCap='round';const twig=(X,Y,a,L,w)=>{const X2=X+Math.cos(a)*L,Y2=Y+Math.sin(a)*L;x.strokeStyle='#3a2f22';x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.lineTo(X2,Y2);x.stroke();for(let i=0;i<L/2.4;i++){const k=i/(L/2.4),px=X+(X2-X)*k,py=Y+(Y2-Y)*k;for(const s of [-1,1]){const g=60+r()*70;x.strokeStyle=`rgb(${g*.62},${g},${g*.6})`;x.lineWidth=2.2;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a+s*.75)*(13+r()*7),py+Math.sin(a+s*.75)*(13+r()*7));x.stroke();}}};twig(4,128,0,236,5);for(let i=0;i<9;i++)for(const s of [-1,1])twig(18+i*23,128,s*(.72+r()*.2),98-i*8,3);}),
  blade:make(256,256,(x,r)=>{for(let i=0;i<46;i++){const X=18+r()*220,H=120+r()*130,b=(r()-.5)*70,g=120+r()*120,w=3+r()*3;x.fillStyle=`rgb(${g},${g*.94},${g*.7})`;x.beginPath();x.moveTo(X-w,256);x.quadraticCurveTo(X-w*.6,256-H*.6,X+b,256-H);x.quadraticCurveTo(X+w*.6,256-H*.6,X+w,256);x.fill();if(i%3===0){x.fillStyle=`rgb(${g*1.05},${g*.9},${g*.55})`;x.beginPath();x.ellipse(X+b*.94,262-H,4,13,b*.008,0,7);x.fill();}}})};return maps;
}
const sway=(m,k)=>{m.onBeforeCompile=s=>{s.uniforms.uTime=shared.time;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <project_vertex>',`#ifdef USE_INSTANCING
 vec4 iw=instanceMatrix*vec4(0.,0.,0.,1.);float bend=${k}*(sin(uTime*1.6+iw.x*.31+iw.z*.23)+.45*sin(uTime*3.7+iw.x*1.3));transformed.x+=bend*uv2k;transformed.z+=bend*.5*uv2k;
#endif
#include <project_vertex>`).replace('#include <common>','#include <common>\nattribute float uv2k;');};m.customProgramCacheKey=()=>'sway'+k;return m;};
function merged(T,quads){const P=[],U=[],N=[],K=[],I=[];for(const {o,a,b,n,k} of quads){const i=P.length/3;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){P.push(o[0]+a[0]*u+b[0]*(v-.5),o[1]+a[1]*u+b[1]*(v-.5),o[2]+a[2]*u+b[2]*(v-.5));U.push(u,v);N.push(...n);K.push(k*(.3+u*.7));}I.push(i,i+1,i+2,i,i+2,i+3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('uv2k',new T.Float32BufferAttribute(K,1));g.setIndex(I);return g;}

export function buildTrees(T,trees,keep){
 const g=new T.Group(),n=trees.length;if(!n)return g;const tx=cards(T),r=rng('tree');const H=9,q=[];
 for(let i=0;i<30;i++){const k=i/29,y=1.5+k*(H-1.6),L=(1-k)**.8*2.7+.3,m=k>.85?4:6;for(let j=0;j<m;j++){const a=j/m*6.283+i*1.9+r()*.4,c=Math.cos(a),s=Math.sin(a),d=-.18-.34*(1-k)+r()*.12,W=L*.62;q.push({o:[c*.05,y,s*.05],a:[c*L,d*L,s*L],b:[-s*W,0,c*W],n:[c*.55,.8,s*.55],k:y/H});}}
 const crown=merged(T,q),mat=keep(sway(new T.MeshStandardMaterial({map:tx.needle,alphaTest:.4,side:T.DoubleSide,roughness:.9,color:0x9fb09a}),.09));keep(crown);
 const trunk=keep(new T.CylinderGeometry(.03,.26,H,12,6).translate(0,H/2,0)),bark=keep(new T.MeshStandardMaterial({color:0x2c241d,roughness:.95}));const A=new T.InstancedMesh(crown,mat,n),B=new T.InstancedMesh(trunk,bark,n),M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0),c=new T.Color();
 trees.forEach((t,i)=>{const s=t.scale;M.compose(new T.Vector3(t.x,t.y-.2,t.z),Q.setFromAxisAngle(up,t.yaw),new T.Vector3(s,s*(.9+r()*.35),s));A.setMatrixAt(i,M);B.setMatrixAt(i,M);A.setColorAt(i,c.setScalar(.7+r()*.5));});
 for(const o of [A,B]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o);}return g;
}
// clear(x,z) says whether something already stands there.
export function buildGrass(T,{ground,bounds,color,count,clear,tall=1},keep){
 const q=[];for(let j=0;j<3;j++){const a=j*1.047,c=Math.cos(a),s=Math.sin(a);q.push({o:[0,0,0],a:[0,1,0],b:[c,0,s],n:[0,1,0],k:1});}
 const g=keep(merged(T,q)),u=g.attributes.uv;for(let i=0;i<u.count;i++){const a=u.getX(i),b=u.getY(i);u.setXY(i,b,a);g.attributes.uv2k.setX(i,a);}
 const m=keep(sway(new T.MeshStandardMaterial({map:cards(T).blade,alphaTest:.38,side:T.DoubleSide,roughness:.95,color}),.11)),o=new T.InstancedMesh(g,m,count),M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0),r=rng('grass'),c=new T.Color();let n=0;
 for(let i=0;i<count*3&&n<count;i++){const x=bounds.minX+r()*(bounds.maxX-bounds.minX),z=bounds.minZ+r()*(bounds.maxZ-bounds.minZ),p=Math.sin(x*.09+1)*Math.sin(z*.08+2)+.4*Math.sin(x*.31)*Math.sin(z*.27);if(p<-.35+r()*.35||!clear(x,z))continue;const s=(.55+r()*.45)*tall;M.compose(new T.Vector3(x,ground(x,z)-.04,z),Q.setFromAxisAngle(up,r()*6.28),new T.Vector3(.9+r()*.5,s,.9+r()*.5));o.setMatrixAt(n,M);o.setColorAt(n,c.setScalar(.75+r()*.45));n++;}
 o.count=n;o.receiveShadow=true;o.frustumCulled=false;return o;
}
