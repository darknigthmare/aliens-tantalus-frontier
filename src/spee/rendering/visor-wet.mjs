// The same procedural beads cling to an aircraft canopy or to a helmet lens.
// Uses uniform time, rate and the normalized screen position "view".
export const visorWet=`
float noise(vec2 p){
 vec3 h=fract(p.xyx*vec3(.111,.097,.113));h+=dot(h,h.yzx+31.75);
 return fract((h.x+h.y)*h.z);
}
vec2 drops(vec2 p){
 vec2 cell=floor(p);
 float seed=noise(cell),size=.054+.113*seed*seed;
 vec2 xy=fract(p)-.5;
 xy.x+=.43*(noise(cell-2.)-.5);
 xy.y+=.19*sin(seed*15.+time*(.21+seed*.65))-.13;
 xy.x+=xy.y*view.x*.17;
 xy.y*=1.-.47*rate*seed;
 float d=length(xy)/size;
 float bead=(1.-smoothstep(.55,1.12,d))*smoothstep(.12,.77,seed);
 float sparkle=1.-smoothstep(.08,.47,length(xy/size+vec2(.32,-.34)));
 float tail=(1.-smoothstep(.0,.42,abs(xy.x)/size))*smoothstep(.0,.26,xy.y);
 return vec2(bead+tail*seed*rate*.35,sparkle*bead);
}
`;
