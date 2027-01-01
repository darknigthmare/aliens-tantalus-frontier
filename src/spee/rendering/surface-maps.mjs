// V193 — Surfaces of the 3D game, all computed at run time: colour, normal, roughness, metalness and occlusion maps from one
// height drawing, plus a shared shader layer (procedural relief, wear, wet sheen, subsurface light, Fresnel, caustics, planar reflection).
import {rng} from '../game/site.mjs';

export const shared={dry:{value:0},time:{value:0},caustic:{value:0},wet:{value:0},planar:{value:null},planarOn:{value:0},planarMatrix:{value:null},detail:1};

// --- Baked map sets ---------------------------------------------------------------------------------------------------
const sets=new Map();
const blur=(a,s,k)=>{let q=a;for(const ax of [0,1]){const o=new Float32Array(s*s);for(let i=0;i<s;i++){let sum=0;const at=j=>{const w=((j%s)+s)%s;return ax?q[w*s+i]:q[i*s+w];};for(let j=-k;j<=k;j++)sum+=at(j);for(let j=0;j<s;j++){o[ax?j*s+i:i*s+j]=sum/(2*k+1);sum+=at(j+k+1)-at(j-k);}}q=o;}return q;};
// Tileable value noise, summed over octaves.
export function tileNoise(s,seed,base=4,oct=5){const r=rng(seed),o=new Float32Array(s*s);let amp=.5,n=base;for(let k=0;k<oct;k++,n*=2,amp*=.5){const g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=r();for(let y=0;y<s;y++){const fy=y/s*n,y0=Math.floor(fy),ty=fy-y0,sy=ty*ty*(3-2*ty);for(let x=0;x<s;x++){const fx=x/s*n,x0=Math.floor(fx),tx=fx-x0,sx=tx*tx*(3-2*tx),a=g[(y0%n)*n+x0%n],b=g[(y0%n)*n+(x0+1)%n],c=g[((y0+1)%n)*n+x0%n],d=g[((y0+1)%n)*n+(x0+1)%n];o[y*s+x]+=amp*((a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy);}}}return o;}
// draw(colour,height,size,random): both canvases describe the same tile; grey in the second one is relief.
export function mapSet(T,key,size,draw,{relief=6,micro=.05,rough=.6,roughVar=.3,metal=.2,ao=2.2,wear=0,grain=8}={}){
 if(sets.has(key))return sets.get(key);
 const make=()=>{const c=document.createElement('canvas');c.width=c.height=size;return c;},cc=make(),hc=make(),nc=make(),oc=make(),col=cc.getContext('2d',{willReadFrequently:true}),hgt=hc.getContext('2d',{willReadFrequently:true}),r=rng(key);
 hgt.fillStyle='#808080';hgt.fillRect(0,0,size,size);draw(col,hgt,size,r);
 const H=new Float32Array(size*size),hd=hgt.getImageData(0,0,size,size).data,noise=tileNoise(size,key+'n',grain,5),broad=tileNoise(size,key+'b',3,4);for(let i=0;i<H.length;i++)H[i]=hd[i*4]/255+(noise[i]-.5)*micro;
 const soft=blur(H,size,Math.max(3,size>>6)),wide=blur(H,size,size>>4),nx=nc.getContext('2d'),nd=nx.createImageData(size,size),ox=oc.getContext('2d'),od=ox.createImageData(size,size),cd=col.getImageData(0,0,size,size),k=size/512*relief;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,l=H[y*size+(x+size-1)%size],q=H[y*size+(x+1)%size],u=H[((y+size-1)%size)*size+x],d=H[((y+1)%size)*size+x];const a=(l-q)*k,b=(d-u)*k;const n=1/Math.hypot(a,b,1);
  nd.data[i*4]=(a*n*.5+.5)*255;nd.data[i*4+1]=(b*n*.5+.5)*255;nd.data[i*4+2]=(n*.5+.5)*255;nd.data[i*4+3]=255;
  const cavity=Math.max(0,soft[i]-H[i])*ao+Math.max(0,wide[i]-H[i])*ao*.8,edge=Math.max(0,H[i]-soft[i]),w=wear?Math.min(1,edge*wear*(.4+broad[i]*1.6)):0;
  od.data[i*4]=Math.max(0,1-cavity)*255;od.data[i*4+1]=Math.max(.04,Math.min(1,rough+(broad[i]-.48)*roughVar*1.7+(noise[i]-.48)*roughVar*.6+cavity*.2-w*.3))*255;od.data[i*4+2]=Math.min(1,metal+w*.8)*255;od.data[i*4+3]=255;
  const m=(.86+broad[i]*.3)*(1-Math.min(.55,cavity*.5));for(let c=0;c<3;c++){const v=cd.data[i*4+c]*m;cd.data[i*4+c]=v+(172-v)*w*.55;}}
 nx.putImageData(nd,0,0);ox.putImageData(od,0,0);col.putImageData(cd,0,0);
 const tx=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t;},orm=tx(oc,false),out={map:tx(cc,true),normalMap:tx(nc,false),roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:1};
 sets.set(key,out);return out;
}

// --- Shared shader layer -------------------------------------------------------------------------------------------------
const NOISE=`
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.55+vn(p*2.1+3.7)*.28+vn(p*4.3+9.1)*.17;}
// Plating: seams every metre or so on each axis.
float hseam(vec3 p){vec3 s=vec3(.62,.46,.83),q=(.5-abs(fract(p/s+.13)-.5))*s;return 1.-smoothstep(.003,.009,min(q.x,min(q.y,q.z)));}
float caust(vec2 uv,float t){vec2 p=mod(uv*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-(3.5/float(n+1)));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`;
// relief(p): height in metres-ish units for each family; gain is its strength on the normal.
const KIND={
 paint:{relief:'vn(p*38.)*.0009+vn(p*150.)*.00028-smoothstep(.735,.765,fb(p*27.+4.))*.0005',gain:1,colour:'float chip=smoothstep(.735,.765,fb(p*27.+4.));diffuseColor.rgb*=.72+.5*fb(p*3.1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.3,.29),chip*.4);',surf:'roughnessFactor=clamp(roughnessFactor+(fb(p*7.)-.5)*.5-chip*.15,.06,1.);metalnessFactor=mix(metalnessFactor,.6,chip*.5);'},
 vehicle:{relief:'vn(p*24.)*.0009+vn(p*150.)*.0003-smoothstep(.74,.775,fb(p*19.+4.))*.0006',gain:1,colour:'float dust=smoothstep(1.5,.0,p.y)*fb(p*3.7+9.),rn=smoothstep(.5,.78,fb(p*vec3(11.,1.1,11.))),chip=smoothstep(.74,.775,fb(p*19.+4.));diffuseColor.rgb*=.70+.55*fb(p*1.6);diffuseColor.rgb*=1.-.34*rn;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.17,.13),clamp(dust*.75,0.,.55));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.30,.28),chip*.38);',surf:'roughnessFactor=clamp(roughnessFactor+(fb(p*6.)-.5)*.5+.1*rn-chip*.2,.14,1.);metalnessFactor=mix(metalnessFactor,.75,chip*.5);'},
 tyre:{relief:'vn(p*70.)*.001',gain:1,colour:'diffuseColor.rgb=mix(diffuseColor.rgb*(.7+.6*fb(p*5.)),vec3(.16,.135,.105),.5*fb(p*4.+2.));',surf:'roughnessFactor=.95;'},
 hull:{relief:'-hseam(p*1.)*.004/1.+vn(p*60.)*.0003',gain:1,colour:'float sm=hseam(p*1.);diffuseColor.rgb*=.74+.42*fb(p*1.7*1.)+.1*(h31(floor(p*1./vec3(1.24,.92,1.66)+.26))-.5);diffuseColor.rgb*=1.-.6*sm;diffuseColor.rgb*=1.-.28*smoothstep(.5,.75,fb(p*vec3(9.,1.1,9.)*1.));float chip=smoothstep(.75,.785,fb(p*46.*1.+4.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.3,.29),chip*.32);',surf:'roughnessFactor=clamp(roughnessFactor+(fb(p*5.*1.)-.5)*.5+sm*.2-chip*.15,.12,1.);metalnessFactor=mix(metalnessFactor,.85,chip*.6);'},
 station:{relief:'-hseam(p*.14)*.004/.14+vn(p*60.)*.0003',gain:1,colour:'float sm=hseam(p*.14);diffuseColor.rgb*=.74+.42*fb(p*1.7*.14)+.1*(h31(floor(p*.14/vec3(1.24,.92,1.66)+.26))-.5);diffuseColor.rgb*=1.-.6*sm;diffuseColor.rgb*=1.-.28*smoothstep(.5,.75,fb(p*vec3(9.,1.1,9.)*.14));float chip=smoothstep(.75,.785,fb(p*46.*.14+4.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.3,.29),chip*.32);',surf:'roughnessFactor=clamp(roughnessFactor+(fb(p*5.*.14)-.5)*.5+sm*.2-chip*.15,.12,1.);metalnessFactor=mix(metalnessFactor,.85,chip*.6);'},
 // Clean factory paint seen from arm's length: hand marks and runs, no chips.
 panel:{relief:'vn(p*60.)*.0003',gain:1,colour:'diffuseColor.rgb*=.78+.4*fb(p*1.7);diffuseColor.rgb*=1.-.26*smoothstep(.5,.75,fb(p*vec3(9.,1.1,9.)));',surf:'roughnessFactor=clamp(roughnessFactor+.22*(fb(p*4.)-.5),.08,1.);'},
 building:{relief:'-hseam(p*.45)*.004/.45+vn(p*60.)*.0003',gain:1,colour:'float sm=hseam(p*.45);diffuseColor.rgb*=.74+.42*fb(p*1.7*.45)+.1*(h31(floor(p*.45/vec3(1.24,.92,1.66)+.26))-.5);diffuseColor.rgb*=1.-.6*sm;diffuseColor.rgb*=1.-.28*smoothstep(.5,.75,fb(p*vec3(9.,1.1,9.)*.45));float chip=smoothstep(.75,.785,fb(p*46.*.45+4.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.3,.29),chip*.32);',surf:'roughnessFactor=clamp(roughnessFactor+(fb(p*5.*.45)-.5)*.5+sm*.2-chip*.15,.12,1.);metalnessFactor=mix(metalnessFactor,.85,chip*.6);'},
 arms:{relief:'vn(p*160.)*.00012+vn(p*620.)*.00004',gain:1,colour:'float chip=smoothstep(.7,.73,fb(p*vec3(95.,95.,60.)+4.));diffuseColor.rgb*=.8+.36*fb(p*14.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.3,.29),chip*.5);',surf:'roughnessFactor=clamp(roughnessFactor+(fb(p*32.)-.5)*.42-chip*.15,.08,1.);metalnessFactor=mix(metalnessFactor,.85,chip*.6);'},
 cloth:{relief:'(sin(p.x*1500.)*sin(p.y*1500.)+sin(p.z*1500.)*sin(p.y*1500.))*.00005+fb(p*vec3(16.,9.,16.))*.013',gain:1,colour:'diffuseColor.rgb*=.74+.5*fb(p*vec3(13.,8.,13.));',surf:'roughnessFactor=.93;',sheen:'vec3(.5,.5,.46)*.16'},
 suit:{relief:'fb(p*vec3(11.,8.,11.))*.014+vn(p*300.)*.00006',gain:1,colour:'diffuseColor.rgb*=.78+.4*fb(p*9.);',surf:'roughnessFactor=clamp(.5+(fb(p*14.)-.5)*.5,.25,.85);',sheen:'vec3(.5,.5,.46)*.12'},
 skin:{relief:'vn(p*420.)*.00016+fb(p*60.)*.0007',gain:1,colour:'diffuseColor.rgb*=mix(vec3(1.05,.93,.9),vec3(.97,1.,.99),fb(p*22.));',surf:'roughnessFactor=clamp(.5+(fb(p*48.)-.5)*.35,.3,.8);',sss:'vec3(.85,.24,.12)',sheen:'vec3(.6,.42,.34)*.08'},
 flesh:{relief:'fb(p*42.)*.006+vn(p*170.)*.0006',gain:1,colour:'diffuseColor.rgb*=.62+.75*fb(p*17.);',surf:'roughnessFactor=clamp(.26+fb(p*20.)*.4,.12,.8);',sss:'vec3(.75,.32,.14)',sheen:'vec3(.5,.42,.34)*.12'},
 chitin:{relief:'(abs(sin(p.y*88.+fb(p*14.)*3.4))*.0022+fb(p*34.)*.004+vn(p*130.)*.0005)',gain:1,colour:'float gr=fb(p*16.);diffuseColor.rgb*=.5+gr*1.1;diffuseColor.rgb+=vec3(.012,.017,.02)*smoothstep(.45,.75,gr);',surf:'roughnessFactor=clamp(.16+fb(p*24.)*.42,.09,.7);',sheen:'vec3(.34,.44,.5)*.5'},
 dome:{relief:'fb(p*30.)*.0012',gain:1,colour:'diffuseColor.rgb*=.6+.9*fb(p*vec3(30.,30.,9.));',surf:'roughnessFactor=clamp(.1+fb(p*18.)*.2,.05,.4);',sheen:'vec3(.38,.46,.5)*.55'},
 hair:{relief:'sin(p.x*900.+fb(p*30.)*9.)*.0007+fb(p*vec3(80.,18.,40.))*.004',gain:1,colour:'diffuseColor.rgb*=.55+.9*fb(p*vec3(150.,14.,60.));',surf:'roughnessFactor=.62;',sheen:'vec3(.4,.34,.28)*.14'},
 camo:{decl:'uniform vec3 uC0,uC1,uC2,uC3;uniform float uCs;',relief:'(sin(p.x*1500.)*sin(p.y*1500.)+sin(p.z*1500.)*sin(p.y*1500.))*.00005+fb(p*vec3(16.,9.,16.))*.004',gain:1,colour:'float ca=fb(p*uCs+vec3(1.7,9.2,3.1)*fb(p*uCs*.6)),cb=fb(p*uCs*1.25+vec3(21.,4.,8.)),cc=fb(p*uCs*1.7+vec3(5.,31.,2.));vec3 cq=uC0;cq=mix(cq,uC1,smoothstep(.485,.497,ca));cq=mix(cq,uC2,smoothstep(.565,.577,cb));cq=mix(cq,uC3,smoothstep(.615,.627,cc));diffuseColor.rgb*=cq;diffuseColor.rgb*=.8+.4*fb(p*vec3(13.,8.,13.));',surf:'roughnessFactor=.93;',sheen:'vec3(.5,.5,.46)*.14'},
 armorcamo:{decl:'uniform vec3 uC0,uC1,uC2,uC3;uniform float uCs;',relief:'vn(p*38.)*.0009+vn(p*150.)*.00028-smoothstep(.75,.785,fb(p*27.+4.))*.0005',gain:1,colour:'float ca=fb(p*uCs+vec3(1.7,9.2,3.1)*fb(p*uCs*.6)),cb=fb(p*uCs*1.25+vec3(21.,4.,8.)),cc=fb(p*uCs*1.7+vec3(5.,31.,2.));vec3 cq=uC0;cq=mix(cq,uC1,smoothstep(.485,.497,ca));cq=mix(cq,uC2,smoothstep(.565,.577,cb));cq=mix(cq,uC3,smoothstep(.615,.627,cc));diffuseColor.rgb*=cq;float chip=smoothstep(.75,.785,fb(p*27.+4.));diffuseColor.rgb*=.74+.46*fb(p*3.1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.3,.29),chip*.32);',surf:'roughnessFactor=clamp(roughnessFactor+(fb(p*11.)-.5)*.35,.3,.9);',sheen:'vec3(.4,.4,.38)*.1'},
 face:{decl:'uniform sampler2D uFaceB;uniform vec3 uHair;uniform float uBeard,uScalp,uLip;',relief:'vn(p*520.)*.00010+vn(p*1100.)*.00005+fb(p*90.)*.0003',gain:1,noMap:true,colour:'vec3 fa=texture2D(map,vMapUv).rgb,fc=texture2D(uFaceB,vMapUv).rgb;float mott=fb(p*70.);diffuseColor.rgb*=mix(vec3(1.05,.95,.92),vec3(.96,1.,.99),fb(p*22.))*(.93+.14*mott);diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,.80,.77),fc.g*.75);diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.56,.54),fa.r*uLip);float st=smoothstep(.35,.75,vn(p*900.));diffuseColor.rgb=mix(diffuseColor.rgb,uHair*.8+diffuseColor.rgb*.2,fc.r*uBeard*(.35+.4*st));diffuseColor.rgb=mix(diffuseColor.rgb,uHair*.7+diffuseColor.rgb*.2,fc.b*uScalp*(.7+.3*st));diffuseColor.rgb=mix(diffuseColor.rgb,uHair*.8,fa.g*.9);diffuseColor.rgb*=1.-fa.b*.82;',surf:'roughnessFactor=clamp(.52+(fb(p*48.)-.5)*.3-fa.r*.16-.08*fc.g,.28,.8);',sss:'vec3(.85,.24,.12)',sheen:'vec3(.6,.42,.34)*.08'},
 joeface:{decl:'uniform sampler2D uFaceB;uniform vec3 uHair;uniform float uBeard,uScalp,uLip;',relief:'0.',gain:0,noMap:true,colour:'vec3 fa=texture2D(map,vMapUv).rgb;diffuseColor.rgb*=1.-fa.b*.6;diffuseColor.rgb*=mix(vec3(1.),vec3(.9,.8,.78),fa.r*.5);',surf:'roughnessFactor=.34;'},
 joe:{relief:'0.',gain:0,colour:'',surf:'roughnessFactor=.34;'},
 strand:{decl:'uniform float uGauge,uCurl;varying vec3 vR;varying vec2 vL;',vdecl:'attribute vec3 aRoot;attribute vec2 aL;varying vec3 vR;varying vec2 vL;',vmain:'vR=aRoot;vL=aL;',relief:'0.',gain:0,colour:'vec3 q=vR*uGauge;if(uCurl>0.)q+=vec3(sin(vL.x*9.+q.y*.11),cos(vL.x*8.+q.z*.13),sin(vL.x*7.+q.x*.12))*1.1*uCurl;else q+=(vec3(vn(vR*160.),vn(vR*160.+7.),vn(vR*160.+13.))-.5)*vL.x*2.6;vec3 ce=floor(q),fq=fract(q)-.5;float id=h31(ce+3.),keep=id*(.35+.65*vL.y)*1.06;if(vL.x>keep||(vL.x>.03&&length(fq)>.62-.34*vL.x/max(.05,keep))||vL.y<.03+id*.35*(1.-smoothstep(0.,.6,vL.y)))discard;diffuseColor.rgb*=(.30+.95*vL.x)*(.72+.6*h31(ce+11.));',surf:'roughnessFactor=.72;',sheen:'vec3(.5,.42,.34)*.12'},
 lock:{relief:'fb(p*vec3(420.,30.,420.))*.0022',gain:1,colour:'float lk=fb(p*vec3(520.,34.,520.)+fb(p*22.)*3.);diffuseColor.rgb*=.45+1.1*lk;',surf:'roughnessFactor=.5+.25*fb(p*vec3(300.,20.,300.));',sheen:'vec3(.5,.42,.34)*.22'},
 world:{relief:'0.',gain:0,colour:'',surf:''},
 floor:{relief:'0.',gain:0,colour:'',surf:'',planar:true},
 ground:{relief:'0.',gain:0,colour:'vec3 gp=vW*.09;diffuseColor.rgb*=.66+.7*fb(gp)+.18*(fb(gp*7.)-.5);',surf:'float puddle=uWet*smoothstep(.52,.66,fb(vec3(vW.xz*.16,1.)))*smoothstep(.86,.98,vUpW);roughnessFactor=mix(roughnessFactor,.045,puddle);diffuseColor.rgb*=1.-.5*puddle;',flat:'puddle'},
 resin:{relief:'0.',gain:0,colour:'',surf:'',sss:'vec3(.55,.26,.1)',sheen:'vec3(.42,.36,.28)*.35'}
};
// Measured surfaces reflect between about 1 % (soot, black resin) and 85 % (fresh snow) of the light: wear and stains stay inside.
export const ALBEDO=Object.freeze(['.010','.850']);
export function enhance(m,kind){
 const k=KIND[kind];if(!k||m.userData.kind)return m;m.userData.kind=kind;
 m.onBeforeCompile=s=>{const near=shared.detail>0&&k.gain>0;
  Object.assign(s.uniforms,{uTime:shared.time,uCaustic:shared.caustic,uWet:shared.wet,uPlanar:shared.planar,uPlanarOn:shared.planarOn,uPlanarM:shared.planarMatrix},m.userData.uniforms??{});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vW;varying float vUpW;uniform mat4 uPlanarM;varying vec4 vP;'+(k.vdecl??'')).replace('#include <project_vertex>','#include <project_vertex>\n'+(k.vmain??'')+'vO=position;vec4 w4=modelMatrix*vec4(transformed,1.);vW=w4.xyz;vUpW=normalize(mat3(modelMatrix)*objectNormal).y;vP=uPlanarM*w4;');
  let f=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO,vW;varying float vUpW;varying vec4 vP;uniform float uTime,uCaustic,uWet,uPlanarOn;uniform sampler2D uPlanar;uniform mat3 normalMatrix;${NOISE}${k.decl??''}
float relief(vec3 p){return ${near?k.relief:'0.'};}`)
   .replace('#include <color_fragment>',`#include <color_fragment>\nvec3 p=vO;${shared.detail>0||k.decl?k.colour:''}
{float al=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));diffuseColor.rgb*=al>${ALBEDO[1]}?${ALBEDO[1]}/al:1.;diffuseColor.rgb=max(diffuseColor.rgb,vec3(${ALBEDO[0]}));}`)
   .replace('#include <map_fragment>',k.noMap?'':'#include <map_fragment>')
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>\n${shared.detail>0||k.flat?k.surf:''}`);
  f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float dl=length(vViewPosition);normal=normalize(mix(normal,nonPerturbedNormal,smoothstep(5.,30.,dl)*.85));vec3 nx=dFdx(normal),ny=dFdy(normal);roughnessFactor=sqrt(clamp(roughnessFactor*roughnessFactor+min(.35,(dot(nx,nx)+dot(ny,ny))*.6),0.,1.));}`);
  if(near)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float far=1.-smoothstep(5.,13.,length(vViewPosition));if(far>0.){float e=.0016,h0=relief(p);vec3 g=vec3(relief(p+vec3(e,0,0)),relief(p+vec3(0,e,0)),relief(p+vec3(0,0,e)))-h0;g=normalMatrix*g/e;normal=normalize(normal-(g-dot(g,normal)*normal)*far*.8);}}`);
  if(k.flat)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,${k.flat}));`);
  // Light that enters skin, resin or flesh and comes out beside the lit zone: wrapped diffuse, tinted, plus back-scatter through thin parts.
  if(k.sss)f=f.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
void RE_Direct_Under(const in IncidentLight L,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 C,const in PhysicalMaterial m,inout ReflectedLight r){RE_Direct_Physical(L,P,N,V,C,m,r);float d=dot(N,L.direction),w=max(0.,smoothstep(-.5,.9,d)-saturate(d)*.95),b=pow(saturate(dot(V,-normalize(L.direction+N*.35))),3.)*.35;r.directDiffuse+=L.color*m.diffuseColor*${k.sss}*(w*.5+b)*RECIPROCAL_PI;}
#undef RE_Direct
#define RE_Direct RE_Direct_Under`);
  f=f.replace('#include <opaque_fragment>',`
${k.sheen?`{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.2);outgoingLight+=${k.sheen}*fr*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*.5+vec3(.012));}`:''}
${k.planar?`if(uPlanarOn>0.&&vUpW>.9){vec2 uv=vP.xy/vP.w;float wet=smoothstep(.44,.66,fb(vec3(vW.xz*.42,2.)));float fr=mix(.05,1.,pow(1.-saturate(dot(normal,normalize(vViewPosition))),4.));vec2 j=(normal-nonPerturbedNormal).xy*.05;vec3 rc=vec3(0.);float bl=mix(.011,.0018,wet);for(int i=0;i<6;i++){float a=float(i)*2.4+h31(vec3(gl_FragCoord.xy,1.))*6.28,q=sqrt((float(i)+.5)/6.)*bl;rc+=min(texture2D(uPlanar,uv+j+vec2(cos(a),sin(a))*q).rgb,vec3(4.));}outgoingLight=mix(outgoingLight,rc/6.,fr*(.22+.6*wet)*uPlanarOn);}`:''}
if(uCaustic>0.){float up=saturate(vUpW*.6+.4);outgoingLight+=(diffuseColor.rgb*2.6+.035)*vec3(.5,.95,1.)*caust(vW.xz*.22+vW.y*.07,uTime*.55)*up*uCaustic;}
#include <opaque_fragment>`);
  s.fragmentShader=f;
 };
 m.customProgramCacheKey=()=>kind+shared.detail;return m;
}

// --- Contact-hardening shadows: near the caster the edge is sharp, far from it the penumbra opens. ---------------------------
let patched=false;
export function installSoftShadows(T){
 if(patched)return;patched=true;const c=T.ShaderChunk,k='shadowmap_pars_fragment';
 const fn=`float softShadow(sampler2D m,vec2 size,float radius,vec3 c){vec2 tx=radius/size;float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,sum=0.,n=0.;
 for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*4.5,t=float(i)*2.39996+a;float d=unpackRGBAToDepth(texture2D(m,c.xy+vec2(cos(t),sin(t))*r*tx));if(d<c.z){sum+=d;n+=1.;}}
 if(n<.5)return 1.;float w=clamp((c.z-sum/n)*170.,.5,5.),s=0.;for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*w,t=float(i)*2.39996+a;s+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+vec2(cos(t),sin(t))*r*tx)));}return s/14.;}
`;
 let t=c[k];const i=t.indexOf('float getShadow('),a=t.indexOf('#if defined( SHADOWMAP_TYPE_PCF )',i),b=t.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',a);if(i<0||a<0||b<0)return;
 c[k]=t.slice(0,i)+fn+t.slice(i,a)+'#if defined( SHADOWMAP_TYPE_PCF )\n shadow=softShadow(shadowMap,shadowMapSize,shadowRadius,shadowCoord.xyz);\n'+t.slice(b);
}

// --- Image light: a small prefiltered room or sky, so that metal always has something to reflect. ----------------------------
export function createEnvironment(T,renderer,{lamp=0xffffff,wall=0x6b7274,floor=0x303436,top=null,low=null}={}){
 const s=new T.Scene(),box=new T.BoxGeometry(1,1,1),add=(c,k,sx,sy,sz,x,y,z,side)=>{const m=new T.Mesh(box,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:side??T.FrontSide}));m.scale.set(sx,sy,sz);m.position.set(x,y,z);s.add(m);return m;};
 if(top!==null){const g=new T.SphereGeometry(40,24,16),p=g.attributes.position,col=[],a=new T.Color(top),b=new T.Color(low),c=new T.Color(floor);for(let i=0;i<p.count;i++){const y=p.getY(i)/40,q=y>0?b.clone().lerp(a,Math.pow(y,.6)):b.clone().lerp(c,Math.min(1,-y*5));col.push(q.r,q.g,q.b);}g.setAttribute('color',new T.Float32BufferAttribute(col,3));s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));add(lamp,9,5,5,1,-17,16,23);}
 else{add(wall,.11,20,7,20,0,1.5,0,T.BackSide);add(floor,.1,20,.1,20,0,-1.9,0);for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5],[0,0]])add(lamp,7,3,.1,.5,x,4.9,z);for(const x of [-9.8,9.8])add(lamp,1.4,.1,.4,9,x,1,0);}
 const p=new T.PMREMGenerator(renderer),rt=p.fromScene(s,.03);p.dispose();s.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});return rt;
}

// A PMREM is rendered into a target with no CPU-side pixels. Three recreates
// texture handles after context loss, but not the lighting in those targets.
// A hidden view can still own the environment (including its wardrobe), and
// two renderers must never exchange GPU resources.
const environments=new WeakMap();
function environmentCache(T,renderer){
 const entries=new Map(),canvas=renderer.domElement;
 canvas?.addEventListener?.('webglcontextlost',()=>{
  for(const [key,e]of entries){
   // Detach old-context framebuffers while the old renderer still owns them.
   if(renderer.properties?.has?.(e.target)!==false)e.target.dispose();
   if(!e.owners.size)entries.delete(key);
  }
 });
 canvas?.addEventListener?.('webglcontextrestored',()=>{
  for(const [key,e]of entries){
   if(!e.owners.size){entries.delete(key);continue;}
   // fromScene always allocates a new target in r180. Repopulate the same
   // texture referenced by the live scene and by any hidden scene copies.
   const before=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel();
   const fresh=createEnvironment(T,renderer,e.options);
   try{
    renderer.initRenderTarget(e.target);
    renderer.setRenderTarget(fresh);
    renderer.copyFramebufferToTexture(e.target.texture);
   }finally{
    renderer.setRenderTarget(before,face,level);
    fresh.dispose();
   }
  }
 });
 environments.set(renderer,entries);
 return entries;
}
export function environmentFor(T,renderer,key,options,scene,own){
 const entries=environments.get(renderer)??environmentCache(T,renderer);
 let e=entries.get(key);
 if(!e){
  e={options:{...options},target:createEnvironment(T,renderer,options),owners:new Map()};
  entries.set(key,e);
 }
 if(scene&&own){
  e.owners.set(scene,(e.owners.get(scene)??0)+1);
  let live=true;
  own.push({dispose(){
   if(!live)return;live=false;
   const n=e.owners.get(scene);
   if(n===1)e.owners.delete(scene);else e.owners.set(scene,n-1);
  }});
 }
 return e.target.texture;
}
