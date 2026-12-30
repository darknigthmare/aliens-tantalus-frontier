// V200 — Atmospheric scattering. A world gives two colours, its zenith and its horizon; the slab solution of single scattering,
// L(m)=J(1-exp(-tau m)), then has one optical depth per channel that meets both. Sky, distance haze and sun glow all use that same tau.
export const AIR_SCALE=420;
// top, low: linear [r,g,b]. A zenith brighter than the horizon has no such solution: that channel is simply taken as thick air.
export function opticalDepth(top,low){return top.map((t,i)=>{const j=Math.max(1e-5,low[i]),k=Math.min(.97,Math.max(.004,t/j));return -Math.log(1-k);});}
// Relative path through the air at sine-of-elevation y (Kasten and Young): 1 at the zenith, about 38 at the horizon.
export function airMass(y){const h=Math.max(0,Math.min(1,y)),d=Math.asin(h)*180/Math.PI;return 1/(h+.50572*Math.pow(d+6.07995,-1.6364));}
export const rayleigh=c=>.75*(1+c*c);
export const mie=(c,g=.76)=>(1-g*g)/Math.pow(1+g*g-2*g*c,1.5);
export const SCATTER=`
float airMass(float y){float h=clamp(y,0.,1.);return 1./(h+.50572*pow(degrees(asin(h))+6.07995,-1.6364));}
float phR(float c){return .75*(1.+c*c);}
float phM(float c){const float g=.76;return (1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
// Light scattered into the eye along a path of optical depth t: J is what endless air looks like, s the sun beyond it.
vec3 inscatter(vec3 J,vec3 t,vec3 s,float c){vec3 a=1.-exp(-t);return J*a*mix(1.,phR(c),.35)+s*min(phM(c),14.)*.016*a;}`;
