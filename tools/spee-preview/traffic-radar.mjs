// Orthographic projection along the approach axis: Z right, radial Y up.
// The table retains full 3D separations and closing speeds.
export function trafficRadar(canvas,{report,selected,fr,onSelect}){
 const c=canvas.getContext('2d'),W=920,H=642;
 canvas.width=W;canvas.height=H;
 const x=W/2,y=H/2,r=H*.444;
 const ships=report.watch?.units??[],duty=ships.length>0;
 const scale=r/(duty?2600:1550),mint='#9ce9d3',gold='#ffd084',dull='#78a8ac';
 const row=[...report.items,...report.units,...ships];
 const hit=[],labels=[];
 const xy=p=>({x:x+p.z*scale,y:y-p.y*scale});
 const line=(x,y,a,b,color,w=1)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke();
 };
 const ring=(x,y,r,color,w=1)=>{
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=w;c.stroke();
 };
 const text=(x,y,title,color,size=22,align='left')=>{
  c.font='600 '+size+'px monospace';c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(title,x,y);
 };
 const tex=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
 const bg=c.createRadialGradient(x,y,0,x,y,r*1.6);bg.addColorStop(0,'#133637');bg.addColorStop(1,'#051017');tex(0,0,W,H,bg);
 const grid=duty?17:9;
 for(let i=-grid;i<=grid;i++){
  const color=i===0?'#377276':i%2?'#153237':'#1f4045';
  line(x+i*250*scale,0,x+i*250*scale,H,color);
  line(0,y+i*250*scale,W,y+i*250*scale,color);
 }
 for(let i=1;i<=(duty?5:3);i++)ring(x,y,i*500*scale,'#42767a',1.8);
 for(let n=0;n<120;n++){
  const a=Math.PI*n/60,mark=n%5?7:13;
  line(x+(r-mark)*Math.sin(a),y+(r-mark)*Math.cos(a),x+r*Math.sin(a),y+r*Math.cos(a),
   n%5?'#35666b':'#98cbbe',n%5?1.5:2.5);
 }
 const clock=report.frame.pos,t=xy(clock),dst=xy(selected.pos);
 const l=(a,b)=>fr?a:b;
 c.save();c.beginPath();c.rect(8,8,W-16,H-16);c.clip();
 const ghost=Math.hypot(t.x-x,t.y-y)>r;
 const player=ghost?{x:x+(t.x-x)*r/Math.hypot(t.x-x,t.y-y),y:y+(t.y-y)*r/Math.hypot(t.x-x,t.y-y)}:t;
 c.setLineDash([9,7]);line(player.x,player.y,dst.x,dst.y,gold,2.4);c.setLineDash([]);
 for(const q of row){
  if(q.state==='away')continue;
  const p=xy(q.pos),picked=q===selected,ink=picked?gold:q.unitId?'#8fcbfc':q.kind==='rescue'?'#ff8b67':q.velocity?'#83afbc':mint;
  if(q.velocity){
   const h=Math.hypot(q.velocity.y,q.velocity.z)||1;
   const {x,y}=p;
   line(x,y,x-30*q.velocity.z/h,y+30*q.velocity.y/h,'#748e94',2);
   c.beginPath();c.arc(x,y,5.3,0,Math.PI*2);c.fillStyle=ink;c.fill();
  }else{
   const {x,y}=p;
   hit.push({id:q.id,x,y});
   c.save();c.translate(x,y);
   if(q.unitId){
    c.beginPath();c.moveTo(0,-14);c.lineTo(13,11);c.lineTo(0,6);c.lineTo(-13,11);c.closePath();
    c.fillStyle=ink;c.fill();line(0,7,0,17,ink,3.8);
   }else{
    c.rotate(q.id==='port'?0:Math.PI*.25);
    tex(-9,-9,18,18,'#060f12');c.strokeStyle=ink;c.lineWidth=3.3;c.strokeRect(-9,-9,18,18);
    if(q.done)tex(-4,-4,8,8,ink);
   }
   c.restore();
   if(picked){ring(x,y,24,gold,2.4);line(x-35,y,x-19,y,gold,2);line(x+19,y,x+35,y,gold,2);}
   const offset=x>W*.74?-151:31;
   labels.push({x:x+offset,y:y-30,ink,q});
  }
 }
 const placed=[],areas=[];
 for(const v of labels){
  const px=v.x+(v.x>W*.74?-10:0),py=Math.max(51,Math.min(H-51,v.y));
  const p=xy(v.q.pos);
  if(duty){
   const code=v.q.code,width=code.length*14+13;
   let best,rating=Infinity;
   for(const dy of [-29,32,1,-59,62,-89,92])for(const direction of [1,-1]){
    const x=p.x+(direction===1?27:-width-27),y=p.y+dy;
    if(x<8||x+width>W-7||y<55||y>H-64)continue;
    const cost=Math.abs(dy)+(Math.abs(dy)<5?49:0)+
     placed.filter(k=>Math.abs(k.y-y)<35&&k.x-8<x+width&&k.x+k.width+8>x).length*300+
     [...hit,player].filter(k=>Math.abs(k.y-y)<36&&k.x>x-28&&k.x<x+width+28).length*450;
    if(cost<rating){best={x,y,width};rating=cost;}
   }
   if(best){
    const {x,y}=best;placed.push(best);
    line(p.x,p.y,x+(x<p.x?width:0),y,v.ink,1.4);
    tex(x,y-15,width,30,'#09171d');text(x+6,y+1,code,v.ink,23);
    areas.push({...best,id:v.q.id});continue;
   }
  }
  line(p.x,p.y,v.x<p.x?px+114:px,py,v.ink,1.3);
  tex(px,py-15,124,30,'#09171d');
  text(px+6,py+1,v.q.code,v.ink,23);
 }
 ring(player.x,player.y,14,'#f3fcf4',2.4);
 line(player.x-19,player.y,player.x+19,player.y,'#f3fcf4',2);
 line(player.x,player.y-19,player.x,player.y+19,'#f3fcf4',2);
 c.restore();
 const fg='#bad7d5';
 text(22,27,'RCS  /  '+String(report.seed).slice(0,6),mint,21);
 text(W-21,27,'+Y',dull,21,'right');text(W-18,y-19,'+Z',dull,21,'right');
 text(22,H-26,ghost?l('UD-4L  /  HORS CADRE','UD-4L  /  OFF SCALE'):'UD-4L',fg,20);
 const a=W-26-500*scale;
 line(a,H-20,W-26,H-20,fg,3);line(a,H-29,a,H-16,fg,2);line(W-26,H-29,W-26,H-16,fg,2);
 text(W-26,H-45,'500 m',fg,22,'right');
 function click(e){
  const b=canvas.getBoundingClientRect();
  const x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
  const tag=areas.find(a=>x>=a.x&&x<=a.x+a.width&&Math.abs(y-a.y)<=15);
  if(tag)return onSelect(tag.id);
  let d=50,id;
  for(const p of hit){const a=Math.hypot(x-p.x,y-p.y);if(a<d){id=p.id;d=a;}}
  if(id)onSelect(id);
 }
 canvas.addEventListener('click',click);
 return {dispose:()=>canvas.removeEventListener('click',click)};
}
