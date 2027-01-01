// V200 — Particle spray: sparks, droplets, grit, splashes. One instanced draw; every flight is solved in the vertex shader from its birth
// state (position, velocity, drag, gravity), so a particle costs the processor nothing after it is emitted.
export const SPRAYS=Object.freeze({
 //      count speed cone  up   life size drag gravity stretch colour glow
 // Local metal-welding flecks; bullet impacts retain their separate, larger spray.
 weldspark:{n:4,v:1.6,cone:.7,up:.2,life:.16,size:.0015,drag:3.2,g:9.8,len:.003,c:0xffc678,glow:2.4},
 spark:{n:18,v:6.5,cone:.75,up:1.2,life:.42,size:.012,drag:2.2,g:9.8,len:.05,c:0xffc678,glow:5},
 grit:{n:10,v:2.6,cone:.9,up:1,life:.7,size:.016,drag:1.4,g:9.8,len:.006,c:0x6b655b,glow:0},
 soot:{n:4,v:.45,cone:.49,up:.39,life:.84,size:.13,drag:1.75,g:-.48,len:0,c:0x36261d,glow:0,a:.38,grow:2.1},
 dust:{n:7,v:.9,cone:1,up:.5,life:1.1,size:.13,drag:2.4,g:-.12,len:0,c:0x8a8172,glow:0,a:.2,grow:2.4},
 blood:{n:22,v:3.4,cone:.8,up:1.4,life:.75,size:.022,drag:1.1,g:9.8,len:.03,c:0x9aa52e,glow:0},
 red:{n:22,v:3,cone:.8,up:1.3,life:.75,size:.02,drag:1.1,g:9.8,len:.03,c:0x5a0f0b,glow:0},
 white:{n:20,v:2.8,cone:.8,up:1.2,life:.8,size:.02,drag:1.1,g:9.8,len:.03,c:0xd8dcd6,glow:0},
 ember:{n:46,v:11,cone:1.5,up:4,life:1.2,size:.022,drag:1.5,g:7,len:.035,c:0xff9a48,glow:6},
 splash:{n:4,v:1.15,cone:.7,up:1.1,life:.26,size:.007,drag:.4,g:9.8,len:.02,c:0xaebfca,glow:0,a:.55}
});
// Ring of slots: the oldest particles are the ones overwritten, whatever the burst size.
export function ring(size){let head=0;return {size,take(n){const out=[];for(let i=0;i<Math.min(n,size);i++){out.push(head);head=(head+1)%size;}return out;}};}
// Where a particle is after t seconds: linear drag k, gravity g. Same formula as the shader.
export function flight(v,k,g,t){const e=(1-Math.exp(-k*t))/k;return [v[0]*e,v[1]*e-g*(t-e)/k,v[2]*e];}
export function createSpray(T,{capacity=900,scale=1,random=Math.random}={}){
 const n=Math.max(64,Math.round(capacity*scale)),slots=ring(n),geo=new T.InstancedBufferGeometry(),at=(name,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*k),k);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a;};
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));geo.setIndex([0,1,2,0,2,3]);geo.instanceCount=n;
 const aP=at('aP',4),aV=at('aV',4),aK=at('aK',4),aC=at('aC',4),aF=at('aF',2);for(let i=0;i<n;i++)aP.array[i*4+3]=-1e3;
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{now:{value:0},light:{value:new T.Color(1,1,1)}},
  vertexShader:`attribute vec4 aP,aV,aK,aC;attribute vec2 aF;uniform float now;varying vec2 u;varying vec4 c;varying float glow;
void main(){float t=now-aP.w,life=aV.w;u=position.xy;c=aC;glow=aF.x;if(t<0.||t>=life){gl_Position=vec4(2.,2.,2.,1.);return;}
 float k=aK.y,g=aK.z,e=(1.-exp(-k*t))/k,q=t/life;vec3 w=aP.xyz+aV.xyz*e-vec3(0.,g*(t-e)/k,0.),v=aV.xyz*exp(-k*t)-vec3(0.,g*e,0.);
 vec4 m=modelViewMatrix*vec4(w,1.);vec3 d=(modelViewMatrix*vec4(v,0.)).xyz;float s=aK.x*(1.+aF.y*q),L=length(d.xy);vec2 ax=L>.001?d.xy/L:vec2(0.,1.);
 m.xy+=ax*position.y*(s+L*aK.w)+vec2(ax.y,-ax.x)*position.x*s;c.a*=1.-q*q;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform vec3 light;varying vec2 u;varying vec4 c;varying float glow;void main(){float a=c.a*(1.-smoothstep(.35,1.,length(u)));if(a<.01)discard;vec3 k=glow>0.?c.rgb*glow:c.rgb*light;gl_FragColor=vec4(k*a,glow>0.?a*.25:a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const mesh=new T.Mesh(geo,mat),col=new T.Color();mesh.frustumCulled=false;mesh.renderOrder=5;let now=0,last=-1e3;mesh.visible=false;
 return {mesh,capacity:n,
  // dir: where the spray leaves the surface; it is a cone around it, plus a little lift.
  emit(kind,p,dir=[0,1,0],k=1){const s=SPRAYS[kind];if(!s)return 0;const L=Math.hypot(...dir)||1,ids=slots.take(Math.max(1,Math.round(s.n*k*scale)));col.set(s.c);
   for(const i of ids){const r=()=>random()*2-1,v=s.v*(.35+random()*.9),x=dir.map(q=>q/L+r()*s.cone);aP.setXYZW(i,p[0],p[1],p[2],now);aV.setXYZW(i,x[0]*v,x[1]*v+s.up*random(),x[2]*v,s.life*(.55+random()*.6));aK.setXYZW(i,s.size*(.6+random()*.8),s.drag,s.g,s.len);aC.setXYZW(i,col.r,col.g,col.b,s.a??1);aF.setXY(i,s.glow,s.grow??0);}
   for(const a of [aP,aV,aK,aC,aF])a.needsUpdate=true;last=now;mesh.visible=true;return ids.length;},
  update(dt,light){now+=dt;mat.uniforms.now.value=now;if(light)mat.uniforms.light.value.copy(light);if(now-last>2)mesh.visible=false;},
  dispose(){geo.dispose();mat.dispose();}};
}
