// V225 — What keeps a whole city light: one skin for every wall, roof and kerb, instances shared by distance, simplified machines.
//  createSkin(T,{size,lit,glow})     one pair of layered textures and one shader for all fixed geometry; skin.sheet() collects faces by surface key
//                                    ('wall:stone', 'front:shop', 'roof:tile', 'paving', 'plain', 'metal'), skin.packSteps(sheet) makes its geometry
//  createPools(T,root)               pools.add(name,{levels:[{to,parts:[{geo,mat,cast}],cap}]}); pools.put(name,key,matrices) / pools.clear(key)
//                                    every instance is drawn by the first level whose distance `to` it stands within, and not at all past the last
//  poses(list)                       [[x,y,z,yaw,sx,sy,sz]] to matrices
//  prepareSurfaces(T,quality)       draws every surface in a worker, before landing
//  machineLods(T,id,o)                a model of machine-models as levels for a pool: whole up close, clustered further out
import {enhance} from './surface-maps.mjs';
import {facadeMaps,frontMaps,roofMaps,groundMaps} from './earth-maps.mjs';
import {FACADES} from '../earth/zone.mjs';
import {buildMany} from './machine-models.mjs';
import {ROOMS} from './earth-house.mjs';

export class Sheet{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];}
 vert(x,y,z,nx,ny,nz,u,v,c){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.c.push(c[0],c[1],c[2]);this.l?.push(this.layer);return this.p.length/3-1;}
 quad(a,b,c,d,n,uv,k){const o=this.vert(...a,...n,uv[0],uv[1],k);this.vert(...b,...n,uv[2],uv[1],k);this.vert(...c,...n,uv[2],uv[3],k);this.vert(...d,...n,uv[0],uv[3],k);this.i.push(o,o+1,o+2,o,o+2,o+3);}
 // The same, turned so that it is seen from the side its normal points to.
 face(a,b,c,d,n,uv,k){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],s=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];if(s>=0)this.quad(a,b,c,d,n,uv,k);else this.quad(d,c,b,a,n,[uv[0],uv[3],uv[2],uv[1]],k);}
 tri(a,b,c,s,k){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const L=Math.hypot(...n)||1;if(n[1]<0){[b,c]=[c,b];n=n.map(q=>-q);}n=n.map(q=>q/L);
  // Courses of tiles run across the fall line.
  const h=Math.hypot(n[0],n[2]),t=h>.05?[-n[2]/h,n[0]/h]:[1,0],e=h>.05?[n[0]/h,n[2]/h]:[0,1],w=h>.05?1/Math.max(.2,n[1]):1,o=[a,b,c].map(q=>this.vert(...q,...n,(q[0]*t[0]+q[2]*t[1])/s,-(q[0]*e[0]+q[2]*e[1])*w/s,k));this.i.push(...o);}
 mesh(T,m,keep){if(!this.i.length)return null;const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);this.p=this.n=this.u=this.c=this.i=null;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o;}}

// --- One skin -------------------------------------------------------------------------------------------------------------
const LIGHT=1.25,DEPTH=20,WALLS=Object.keys(FACADES).length;
export const SURFACES=Object.freeze([...Object.keys(FACADES).map(k=>'wall:'+k),'front:shop','front:plain','roof:tile','roof:zinc','roof:slate','roof:felt','paving','plain','metal']);
export const skinSize=quality=>quality>.8?768:quality>.5?512:384,groundSize=quality=>quality<.5?512:1024;
// Colour and window mask in one layer; slope, roughness and metal in the other. A drawing's rows run downwards, a layer's upwards.
export function bakeLayer(T,k,size){
 const A=new Uint8Array(size*size*4),B=new Uint8Array(size*size*4),[a,b]=k.split(':'),row=size*4;let set=null,bump=1,flat=null;
 if(a==='wall'){set=facadeMaps(T,b,size);bump=b==='glass'?.55:1;}else if(a==='front')set=frontMaps(T,b,Math.min(size,768));else if(a==='roof'){set=roofMaps(T,b,512);bump=.9;}else if(k==='paving'){set=groundMaps(T,size>400?1024:512).paving;bump=.9;}else flat=k==='metal'?[.35,.8]:[.92,0];
 if(flat){for(let i=0;i<A.length;i+=4){A[i]=A[i+1]=A[i+2]=250;B[i]=B[i+1]=128;B[i+2]=flat[0]*255;B[i+3]=flat[1]*255;}return [A,B];}
 const work=document.createElement('canvas');work.width=work.height=size;const cx=work.getContext('2d',{willReadFrequently:true}),read=t=>{cx.globalCompositeOperation='copy';cx.drawImage(t.image,0,0,size,size);return cx.getImageData(0,0,size,size).data;},c=read(set.map),m=read(set.normalMap),o=read(set.roughnessMap),e=set.emissiveMap?read(set.emissiveMap):null;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,j=(size-1-y)*row+x*4,ao=.55+.45*o[i]/255;A[j]=c[i]*ao;A[j+1]=c[i+1]*ao;A[j+2]=c[i+2]*ao;A[j+3]=e?e[i]:0;B[j]=128+(m[i]-128)*bump;B[j+1]=128+(m[i+1]-128)*bump;B[j+2]=o[i+1];B[j+3]=o[i+2];}
 return [A,B];}
export const bakeGround=(T,size)=>groundMaps(T,size);
// What is drawn stays for the next landing: one book of surfaces, at the size of the current quality.
let book=null,grounds=null;
const bookOf=size=>book?.size===size?book:book={size,A:new Uint8Array(size*size*4*DEPTH),B:new Uint8Array(size*size*4*DEPTH),has:new Set(),asked:null};
const file=(b,k,[a,n])=>{const at=SURFACES.indexOf(k)*b.size*b.size*4;b.A.set(a,at);b.B.set(n,at);b.has.add(k);};
export function groundOf(T,size){if(grounds?.size!==size)grounds={size,set:bakeGround(T,size)};return grounds.set;}
// Has everything drawn beside the game; resolves even if it could not, and then each surface is drawn when first needed.
export function prepareSurfaces(T,quality){
 const size=skinSize(quality),b=bookOf(size),keys=SURFACES.filter(k=>!b.has.has(k)),ground=groundSize(quality);if(!keys.length&&grounds?.size===ground)return Promise.resolve(true);if(b.asked)return b.asked;
 return b.asked=new Promise(done=>{let w=null;const end=ok=>{w?.terminate();b.asked=null;done(ok);};if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return end(false);
  try{w=new Worker(new URL('./earth-skin-worker.mjs',import.meta.url),{type:'module'});}catch{return end(false);}
  w.onerror=()=>end(false);w.onmessage=({data:q})=>{if(q.error)return end(false);if(q.key){file(b,q.key,[q.a,q.b]);return;}
   const set={};for(const [k,s] of Object.entries(q.ground)){set[k]={};for(const [n,i] of Object.entries(s)){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);i.close();const t=set[k][n]=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(n==='map')t.colorSpace=T.SRGBColorSpace;}}
   grounds={size:ground,set};end(true);};w.postMessage({size,ground,keys});});}
export function createSkin(T,{size=512,lit={value:0}}={}){
 const b=bookOf(size),tex=(d,srgb)=>{const t=new T.DataArrayTexture(d,size,size,DEPTH);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;},tA=tex(b.A,true),tB=tex(b.B,false),fresh=b.has.size>0;
 const layer=k=>{const n=SURFACES.indexOf(k);if(n<0)return SURFACES.indexOf('plain');if(!b.has.has(k)){file(b,k,bakeLayer(T,k,size));for(const t of [tA,tB]){if(fresh)t.addLayerUpdate(n);t.needsUpdate=true;}}return n;};
 const common={uA:{value:tA},uB:{value:tB},uLit:lit};
 function material(fade={value:1},over=null){const m=enhance(new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1}),'world'),was=m.onBeforeCompile;if(over)Object.assign(m,over);
  m.onBeforeCompile=s=>{was(s);Object.assign(s.uniforms,common,{uFade:fade});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 tint;attribute vec2 uvs;varying vec4 vTint;varying vec2 vS;').replace('#include <project_vertex>','#include <project_vertex>\nvTint=tint;vS=uvs;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nprecision highp sampler2DArray;uniform sampler2DArray uA,uB;uniform float uLit,uFade;varying vec4 vTint;varying vec2 vS;vec4 sA,sB;float wall=0.;')
    .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uFade<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=uFade)discard;')
    .replace('#include <map_fragment>',`{float L=floor(vTint.a*255.+.5);sA=texture(uA,vec3(vS,L));sB=texture(uB,vec3(vS,L));wall=step(L,${Object.keys(FACADES).length+1}.5);diffuseColor.rgb*=sA.rgb*vTint.rgb*vTint.rgb*${LIGHT};}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=sB.b;').replace('#include <metalnessmap_fragment>',`float metalnessFactor=sB.a;
if(wall>.5){vec3 p=vO;float d=length(vViewPosition),k=1.-smoothstep(500.,1100.,d);float run=smoothstep(.46,.8,fb(vec3((p.x+p.z)*1.9,p.y*.16,(p.x-p.z)*1.9))),big=fb(p*.23+5.),patchy=smoothstep(.63,.66,fb(p*vec3(.55,.4,.55)+11.));float gl=step(roughnessFactor,.2);
diffuseColor.rgb*=mix(1.,(.68+.56*big)*(1.-.42*run),k*(1.-gl*.6));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.8,.74)+.018,patchy*.6*k*(1.-gl));diffuseColor.rgb*=1.-.3*uWet*(1.-gl);roughnessFactor=mix(roughnessFactor,.45,uWet*.5*(1.-gl));}`)
    .replace('#include <normal_fragment_maps>',`{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a=dFdx(vS),b=dFdy(vS);vec3 N=normal,u=cross(q1,N),v=cross(N,q0),X=u*a.x+v*b.x,Y=u*a.y+v*b.y;float det=max(dot(X,X),dot(Y,Y)),g=det==0.?0.:inversesqrt(det);vec2 e=(sB.xy*255.-128.)/127.;normal=normalize(X*g*e.x+Y*g*e.y+N*sqrt(max(.05,1.-dot(e,e))));}`)
    .replace('#include <emissivemap_fragment>',`if(wall>.5){float L=floor(vTint.a*255.+.5),shop=1.-step(.5,abs(L-${WALLS}.));vec2 w=vS*vec2(4.,L<${WALLS}.-.5?4.:3.),c=floor(w),f=fract(w);vec3 px=dFdx(vO),py=dFdy(vO);vec2 wx=dFdx(w),wy=dFdy(w);if(sA.a>.02){float h=h31(vec3(c,3.)+floor(vO/37.)),on=step(1.-mix(.42,.66,shop)*uLit,h)*step(.01,uLit),far=smoothstep(55.,95.,length(vViewPosition)),pw=fract(h*7.);
vec3 seen=on*mix(vec3(1.,.72,.42),vec3(.72,.86,1.),step(.78,fract(h*17.)))*(.35+.9*pw)*mix(.3,.42,uLit)*(.3+.8*smoothstep(.05,.85,f.y))*(.55+.6*fb(vec3(w*6.5,h*9.)));
if(far<1.){vec3 N=normalize(cross(px,py));N*=-sign(dot(N,vO-cameraPosition));vec3 X=normalize(cross(vec3(0.,1.,0.),N));if(dot(px,X)*wx.x+dot(py,X)*wy.x<0.)X=-X;seen=mix(roomBehind(vO,N,X,f,fract(h*113.7),on*(.4+.5*pw),(1.-uLit)*.5+.05,1.-shop),seen,far);}totalEmissiveRadiance=seen*sA.a;}}`).replace('void main() {',ROOMS+'\nvoid main() {');};
  m.customProgramCacheKey=()=>'earthskin';return m;}
 return {layer,material,textures:[tA,tB],
  // Everything of one sector goes into one sheet; into(key) gives the pen for one surface of it.
  sheet(){const s=new Sheet();s.l=[];const pens=new Map();return {s,into(k){let p=pens.get(k);if(!p){p=Object.create(s);p.layer=layer(k);pens.set(k,p);}return p;}};},
  *packSteps(s){if(!s.i.length)return null;const n=s.p.length/3,g=new T.BufferGeometry(),N=new Int8Array(n*4),C=new Uint8Array(n*4);for(let i=0;i<n;i++){if(i%9000===8999)yield;for(let k=0;k<3;k++){N[i*4+k]=Math.round(Math.max(-1,Math.min(1,s.n[i*3+k]))*127);C[i*4+k]=Math.round(Math.sqrt(Math.min(1,Math.max(0,s.c[i*3+k])/LIGHT))*255);}C[i*4+3]=s.l[i];}
   yield;g.setAttribute('position',new T.BufferAttribute(new Float32Array(s.p),3));yield;g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('uvs',new T.BufferAttribute(new Float32Array(s.u),2));g.setAttribute('tint',new T.BufferAttribute(C,4,true));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(s.i):new Uint16Array(s.i),1));yield;g.computeBoundingSphere();g.userData.houses=s.i.houses;return g;},
  // One building at a time, drawn in the same skin: the trim round the eye, the street wall of a house that opens. One mesh for all its surfaces.
  book(own=o=>o){const q=this.sheet(),one=this.common??=material(),skin=this;return {into:q.into,*steps(){const g=yield* skin.packSteps(q.s);if(!g)return [];const o=new T.Mesh(own(g),one);o.castShadow=o.receiveShadow=true;o.userData.cat='house';return [o];},meshes(){const g=this.steps();for(;;){const r=g.next();if(r.done)return r.value;}}};},
  dispose(){tA.dispose();tB.dispose();this.common?.dispose();}};
}

// --- Instances by distance ----------------------------------------------------------------------------------------------------
export function poses(list,M=new Float32Array(list.length*16)){list.forEach(([x,y,z,yaw=0,sx=1,sy=1,sz=1],i)=>{const c=Math.cos(yaw),s=Math.sin(yaw),o=i*16;M[o]=c*sx;M[o+2]=-s*sx;M[o+5]=sy;M[o+8]=s*sz;M[o+10]=c*sz;M[o+12]=x;M[o+13]=y;M[o+14]=z;M[o+15]=1;});return M;}
export function createPools(T,root,{step=5}={}){
 const pools=new Map(),order=[];let turn=0;
 function refresh(q,eye){q.x=eye.x;q.z=eye.z;q.dirty=false;const last=q.levels.at(-1).to,rows=[];for(const [,s] of q.sets){const dx=Math.max(s.x0-eye.x,eye.x-s.x1,0),dz=Math.max(s.z0-eye.z,eye.z-s.z1,0),d=dx*dx+dz*dz;if(d<last*last)rows.push({s,d});}rows.sort((a,b)=>a.d-b.d);const counts=q.levels.map(()=>0);
  for(const {s} of rows){const m=s.m;for(let o=0;o<m.length;o+=16){const x=m[o+12]-eye.x,z=m[o+14]-eye.z,d=x*x+z*z;for(let k=0;k<q.levels.length;k++){const l=q.levels[k];if(d>l.to*l.to||counts[k]>=l.cap)continue;const a=l.data,at=counts[k]++*16;for(let i=0;i<16;i++)a[at+i]=m[o+i];break;}}}
  q.levels.forEach((l,k)=>{const n=counts[k];for(const o of l.meshes){o.count=n;o.visible=n>0;}if(!n)return;l.attr.clearUpdateRanges();l.attr.addUpdateRange(0,n*16);l.attr.needsUpdate=true;});}
 return {pools,
  add(name,{levels}){const q={name,sets:new Map(),x:1e9,z:1e9,dirty:false,levels:levels.map(l=>{const cap=l.cap??600,data=new Float32Array(cap*16),attr=new T.InstancedBufferAttribute(data,16);attr.setUsage(T.DynamicDrawUsage);const meshes=l.parts.map(p=>{const o=new T.InstancedMesh(p.geo,p.mat,1);o.instanceMatrix=attr;o.count=0;o.visible=false;o.castShadow=p.cast!==false;o.receiveShadow=true;o.frustumCulled=false;o.userData.cat=name;root.add(o);return o;});return {to:l.to,cap,data,attr,meshes};})};pools.set(name,q);order.push(q);return q;},
  has:name=>pools.has(name),
  put(name,key,m){const q=pools.get(name);if(!q)return;if(!m?.length){if(q.sets.delete(key))q.dirty=true;return;}let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let o=12;o<m.length;o+=16){x0=Math.min(x0,m[o]);x1=Math.max(x1,m[o]);z0=Math.min(z0,m[o+2]);z1=Math.max(z1,m[o+2]);}q.sets.set(key,{m,x0,x1,z0,z1});q.dirty=true;},
  clear(key){for(const q of order)if(q.sets.delete(key))q.dirty=true;},
  // One pool a frame at most, so that a full street never costs a hitch; `all` for the first picture.
  update(eye,all=false){for(let n=0;n<order.length;n++){const q=order[turn=(turn+1)%order.length];if(q.dirty||Math.hypot(q.x-eye.x,q.z-eye.z)>step){if(q.sets.size||q.levels.some(l=>l.meshes[0]?.count))refresh(q,eye);else{q.dirty=false;q.x=eye.x;q.z=eye.z;}if(!all)return;}}},
  dispose(){for(const q of order)for(const l of q.levels)for(const o of l.meshes)o.dispose();}
 };
}

// --- Models made lighter --------------------------------------------------------------------------------------------------------
// Several geometries (already placed) into one, with colours carried by the points.
export function merge(T,list){let n=0,k=0;for(const {geo} of list){n+=geo.attributes.position.count;k+=geo.index?geo.index.count:geo.attributes.position.count;}const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=n>65535?new Uint32Array(k):new Uint16Array(k),v=new T.Vector3(),nm=new T.Matrix3();let at=0,j=0;
 for(const {geo,matrix,colour=[1,1,1]} of list){const p=geo.attributes.position,q=geo.attributes.normal,c=geo.attributes.color;if(matrix)nm.getNormalMatrix(matrix);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(matrix)v.applyMatrix4(matrix);v.toArray(P,(at+i)*3);v.fromBufferAttribute(q,i);if(matrix)v.applyMatrix3(nm).normalize();v.toArray(N,(at+i)*3);C[(at+i)*3]=colour[0]*(c?c.getX(i):1);C[(at+i)*3+1]=colour[1]*(c?c.getY(i):1);C[(at+i)*3+2]=colour[2]*(c?c.getZ(i):1);}
  const m=geo.index?geo.index.count:p.count;for(let i=0;i<m;i++)I[j++]=at+(geo.index?geo.index.getX(i):i);at+=p.count;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(I,1));return g;}
// Points gathered by cells of `cell` metres: small parts vanish, the outline stays.
export function* cluster(T,geo,cell){const p=geo.attributes.position,n=geo.attributes.normal,c=geo.attributes.color,I=geo.index.array,ids=new Map(),of=new Int32Array(p.count),sum=[];
 for(let i=0;i<p.count;i++){if(i%3000===2999)yield;const k=Math.round(p.getX(i)/cell)+','+Math.round(p.getY(i)/cell)+','+Math.round(p.getZ(i)/cell);let q=ids.get(k);if(q===undefined){ids.set(k,q=sum.length);sum.push([0,0,0,0]);}of[i]=q;const s=sum[q];s[0]+=p.getX(i);s[1]+=p.getY(i);s[2]+=p.getZ(i);s[3]++;}
 const seen=new Set(),points=new Map(),P=[],N=[],C=[],out=[],a=[0,0,0],b=[0,0,0],put=(q,i,m,axis)=>{const k=q*8+axis;let o=points.get(k);if(o===undefined){points.set(k,o=P.length/3);const s=sum[q];P.push(s[0]/s[3],s[1]/s[3],s[2]/s[3]);N.push(0,0,0);C.push(c.getX(i),c.getY(i),c.getZ(i));}for(let e=0;e<3;e++)N[o*3+e]+=m[e];return o;};
 for(let t=0;t<I.length;t+=3){if(t%6000===5997)yield;const [i,j,k]=[I[t],I[t+1],I[t+2]],x=of[i],y=of[j],z=of[k];if(x===y||y===z||x===z)continue;for(let e=0;e<3;e++){a[e]=sum[y][e]/sum[y][3]-sum[x][e]/sum[x][3];b[e]=sum[z][e]/sum[z][3]-sum[x][e]/sum[x][3];}const m=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],L=Math.hypot(...m);if(L<cell*cell*.02)continue;const u=m.map(v=>v/L),w=Math.abs(u[0])>Math.abs(u[1])?Math.abs(u[0])>Math.abs(u[2])?0:2:Math.abs(u[1])>Math.abs(u[2])?1:2,axis=w*2+(u[w]>0?1:0),key=[x,y,z].sort((p,q)=>p-q).join()+axis;if(seen.has(key))continue;seen.add(key);out.push(put(x,i,m,axis),put(y,j,m,axis),put(z,k,m,axis));}
 for(let i=0;i<N.length;i+=3){const L=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=L;N[i+1]/=L;N[i+2]/=L;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(out);return g;}
const lods=new Map();let plain=null;
export const CELLS={crate_uscm:[.07,.2],barrel:[.07,.2]};
export function* machineSteps(T,id){if(lods.has(id))return lods.get(id);const cells=CELLS[id]??[.1,.26],root=buildMany(id,[{x:0,z:0}]),by=new Map(),all=[],M=new T.Matrix4();for(const o of root.children){o.getMatrixAt(0,M);const part={geo:o.geometry,matrix:M.clone()};if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(part);const c=o.material.color,e=o.material.emissive;if(!(o.material.transparent&&o.material.opacity<.1))all.push({...part,colour:[c.r+e.r*.4,c.g+e.g*.4,c.b+e.b*.4]});o.dispose();}
  yield;const whole=merge(T,all),lod=[];yield;for(const c of cells)lod.push([{geo:yield* cluster(T,whole,c),mat:plain??=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.22})}]);const full=[];for(const [mat,l] of by){yield;full.push({geo:merge(T,l),mat,cast:!mat.transparent});}whole.dispose();const q={full,lod};lods.set(id,q);return q;}
export function machineLods(T,id,{near=22,mid=75,far=230,caps=[4,24,80]}={}){const g=machineSteps(T,id);let r;do r=g.next();while(!r.done);const q=r.value;
 return [{to:near,cap:caps[0],parts:q.full},{to:mid,cap:caps[1],parts:q.lod[0]},{to:far,cap:caps[2],parts:q.lod[1]}];}
