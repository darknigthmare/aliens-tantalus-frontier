// Diagram symbols. Each centre is the projected ephemeris position.
// Minimum symbol sizes and a separate scale bar keep very small moons usable.
export const MINT='#88f8cb',GOLD='#ffcb73',ICE='#bde7e8',DIM='#8db4bb',INK='#041117';
export const PI=Math.PI,TAU=2*PI;
export const font=(n,weight=600)=>weight+' '+n+'px ui-monospace,"Liberation Mono",Consolas,monospace';
export function stroke(g,x,y,u,v){
 g.moveTo(x,y);g.lineTo(u,v);
}
export function line(g,x,y,u,v,color,width=1){
 g.beginPath();stroke(g,x,y,u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
export function circle(g,x,y,r){
 g.beginPath();g.arc(x,y,r,0,TAU);
}
export function text(g,title,x,y,color=ICE,size=11,align='left',max=Infinity){
 g.font=font(size);g.textAlign=align;g.fillStyle=color;
 if(Number.isFinite(max))g.fillText(title,x,y,max);else g.fillText(title,x,y);
}
export function diamond(g,x,y,r,color=GOLD,width=1.6){
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
 g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
export function brackets(g,x,y,r,color=MINT,width=1.45){
 const n=Math.max(2.5,Math.min(5,r*.5));
 g.beginPath();
 for(const a of [-1,1])for(const b of [-1,1]){
  g.moveTo(x+a*(r-n),y+b*r);g.lineTo(x+a*r,y+b*r);g.lineTo(x+a*r,y+b*(r-n));
 }
 g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
export function glare(g,x,y,r,color,k=1){
 const f=g.createRadialGradient(x,y,0,x,y,r);
 f.addColorStop(0,color+'65');f.addColorStop(.34,color+'20');f.addColorStop(1,color+'00');
 g.save();g.globalAlpha=k;g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);g.restore();
}
const hues={sun:'#ffda81',mercury:'#c5b7a3',venus:'#f9d198',earth:'#63cedf',mars:'#eb8863',
 jupiter:'#f3c59a',saturn:'#f0d7a1',uranus:'#9ee5df',neptune:'#7eabfa',pluto:'#d4b59c',
 titan:'#daa361',io:'#ecce89',europa:'#bfddd9',moon:'#ced6d3'};
const kind={gas:'#d3ae8a',ice:'#a1d5e7',rock:'#cfb79a',ocean:'#69c8d6',moon:'#bac7cc'};
const hueOf=b=>hues[b.id]??kind[b.kind]??(b.temperatureK<3900?'#ffb17a':b.temperatureK>7500?'#c2dbff':'#ffdc93');
function absoluteCircle(g,x,y,r,c){
 circle(g,x,y,r);g.fillStyle=c;g.fill();
}
function star(g,r,c){
 glare(g,0,0,r*4.8,c);
 g.beginPath();
 for(let i=0;i<8;i++){
  const a=i*PI/4,u=Math.cos(a),v=Math.sin(a),s=i%2?1.52:2.08;
  stroke(g,u*r*1.12,v*r*1.12,u*r*s,v*r*s);
 }
 g.strokeStyle=c+'ab';g.lineWidth=.85;g.stroke();
 const f=g.createRadialGradient(-r*.25,-r*.25,r*.1,0,0,r);
 f.addColorStop(0,'#ffffee');f.addColorStop(.68,c);f.addColorStop(1,'#da7c3f');
 absoluteCircle(g,0,0,r,f);
}
function surface(g,b,r,c,light,tilt){
 g.save();circle(g,0,0,r);g.clip();
 g.fillStyle=c;g.fillRect(-r,-r,2*r,2*r);
 if(r>=10){
  g.save();g.rotate(b.kind==='gas'?-.28:.22);
  if(b.kind==='gas'){
   for(let i=-9;i<=9;i++){
    const h=(.038+.026*Math.cos(i*13.4))*r;
    g.fillStyle=i%2?'#66382347':'#fff4d85e';g.fillRect(-r,r*i*.104-h*.5,2*r,h);
   }
  }else if(b.kind==='ocean'){
   for(let i=0;i<4;i++){
    g.fillStyle=i%2?'#457965':'#7da674';g.beginPath();
    for(let j=0;j<=32;j++){
     const a=j*TAU/32,h=.18+.035*Math.sin(a*4+i)+.046*Math.sin(a*7);
     const x=.62*Math.cos(2.4*i+1.84)+h*Math.cos(a),y=.5*Math.sin(i*2)+1.62*h*Math.sin(a);
     g.lineTo(r*x,r*y);
    }
    g.closePath();g.fill();
   }
   for(const sign of [-1,1]){
    g.fillStyle='#e2f5ee';g.fillRect(-r,sign*.91*r-.07*r,2*r,.14*r);
   }
  }else{
   const seed=b.id.length*.47;
   for(let j=1;j<=23;j++){
    const x=r*.83*Math.sin(j*4.17+seed),y=r*.76*Math.cos(j*2.7+seed),k=r*(.011+(j%7)*.012);
    absoluteCircle(g,x,y+k*.2,k,'#fffada33');absoluteCircle(g,x,y,k,'#3928202e');
   }
  }
  g.restore();
 }
 const dx=Math.cos(light)*r,dy=Math.sin(light)*r;
 const shade=g.createRadialGradient(dx*.64,dy*.64,0,dx*.14,dy*.14,1.18*r);
 shade.addColorStop(0,'#fffffa38');shade.addColorStop(.3,'#f3ffff09');
 shade.addColorStop(.78,'#0b2f3c6b');shade.addColorStop(1,'#02111edc');
 g.fillStyle=shade;g.fillRect(-r,-r,2*r,2*r);
 if(r>7){
  // True direction to the system star. The shade is symbolic, including
  // a soft night-side limb so dark planets retain their full outline.
  g.save();g.rotate(light);
  g.beginPath();g.arc(0,0,r,PI/2,1.5*PI);
  g.ellipse(0,0,Math.abs(tilt)*r,r,0,-PI/2,PI/2,tilt>0);g.closePath();
  const night=g.createLinearGradient(-r,0,r,0);
  night.addColorStop(0,'#020b15b0');night.addColorStop(.46,'#0310219e');night.addColorStop(1,'#021223a0');
  g.fillStyle=night;g.fill();g.restore();
 }
 g.restore();
 circle(g,0,0,r);g.strokeStyle=c+'9e';g.lineWidth=.9;g.stroke();
}
export function symbol(g,m,sun){
 const {x,y,r,row}=m,b=row.body,c=hueOf(b);
 g.save();g.translate(x,y);
 if(row.star){if(m.compressed)absoluteCircle(g,0,0,2.1,c);else star(g,r,c);}
 else{
  const saturn=b.id==='saturn';
  if(saturn){
   g.beginPath();g.ellipse(0,0,2.1*r,.5*r,-.38,PI,TAU);
   g.strokeStyle='#c2a87bcd';g.lineWidth=Math.max(.96,.24*r);g.stroke();
  }
  if(r<3.6){
   circle(g,0,0,r+.75);g.fillStyle=INK;g.fill();
   absoluteCircle(g,0,0,r,c);
  }else surface(g,b,r,c,Math.atan2(sun.y-y,sun.x-x),
   -row.pos.y/Math.max(1,Math.hypot(row.pos.x,row.pos.y,row.pos.z)));
  if(saturn){
   g.beginPath();g.ellipse(0,0,2.1*r,.5*r,-.38,0,PI);
   g.strokeStyle='#f6d79bc4';g.lineWidth=Math.max(.96,.24*r);g.stroke();
  }
 }
 if(m.current)brackets(g,0,0,r+(m.pair?7.5:4),MINT,1.55);
 if(m.target)diamond(g,0,0,(m.current?7:5)+r*(r>9?1.42:1),GOLD,1.55);
 if(m.focus){
  g.beginPath();
  const scale=r+9;
  for(let i=0;i<4;i++){const a=i*PI/2;g.moveTo(Math.cos(a-.32)*scale,Math.sin(a-.32)*scale);g.arc(0,0,scale,a-.32,a+.32);}
  g.strokeStyle='#ebfff6';g.lineWidth=1.6;g.stroke();
 }
 g.restore();
}
