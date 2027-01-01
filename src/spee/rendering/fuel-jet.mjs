// Two overlapping temperatures share moving noise, anchored to the accepted nozzle.
// Flame density changes inside the collision envelope. Vertices never displace across it.
const vertexShader=`
varying vec3 vWorld,vShell;
void main(){
 vWorld=(modelMatrix*vec4(position,1.)).xyz;
 vShell=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`;
const fragmentShader=`
varying vec3 vWorld,vShell;
uniform vec3 origin,axis;
uniform float time,lengthJet,core,fade;
float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.zyx+31.71);return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 s=vec2(0.,1.);
 return mix(mix(mix(hash(i),hash(i+s.yxx),f.x),mix(hash(i+s.xyx),hash(i+s.yyx),f.x),f.y),
            mix(mix(hash(i+s.xxy),hash(i+s.yxy),f.x),mix(hash(i+s.xyy),hash(i+s.yyy),f.x),f.y),f.z);
}
void main(){
 vec3 delta=vWorld-origin;
 float t=clamp(dot(axis,delta)/max(.001,lengthJet),0.,1.);
 float radius=.027+lengthJet*t*.118;
 float front=length(delta-axis*dot(delta,axis))/radius;
 vec3 seed=(delta-axis*(time*5.2))*(4.+4./(1.+lengthJet));
 vec3 eddies=vec3(noise3(seed*.41),noise3(seed*.5+22.),noise3(seed*.61-9.));
 float n=.68*noise3(seed+2.7*eddies)+.32*noise3(seed*3.1+eddies*2.);
 float radial=length(vShell.xy);
 float hz=n*1.15+.22*core-.62*front+.24*(1.-t);
 float density=smoothstep(.04,.48,hz)*(1.-smoothstep(.72,1.,radial));
 float temp=clamp(hz*.9-t*.29,.0,1.);
 vec3 red=vec3(.48,.017,.002);
 vec3 colour=mix(red,vec3(2.19,.28,.009),smoothstep(.06,.52,temp));
 colour=mix(colour,vec3(3.2,1.52,.24),smoothstep(.52,.87,temp));
 colour=mix(colour,vec3(1.9,1.7,.98),smoothstep(.78,.97,temp));
 float exhaust=smoothstep(.47,1.,t)*smoothstep(.47,.95,n)*(1.-core);
 colour=mix(colour,vec3(.075,.054,.041),exhaust);
 float endFade=1.-smoothstep(.62+.16*n,1.1,t)*.84;
 float opacity=fade*density*(.61+.28*core)*endFade;
 if(opacity<.012)discard;
 gl_FragColor=vec4(colour,opacity);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function jetMaterials(T,keep){
 const shared={origin:{value:new T.Vector3()},axis:{value:new T.Vector3()},time:{value:0},lengthJet:{value:0},fade:{value:0}};
 const material=core=>keep(new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...shared,core:{value:core}},
  transparent:true,depthWrite:false,blending:T.NormalBlending}));
 const shell=material(0),inner=material(1);
 return {shell,inner,update(origin,axis,length,time,fade){
  shared.origin.value.copy(origin);shared.axis.value.copy(axis);
  shared.time.value=time%180;shared.lengthJet.value=length;shared.fade.value=fade;
  shell.opacity=inner.opacity=fade;
 }};
}
