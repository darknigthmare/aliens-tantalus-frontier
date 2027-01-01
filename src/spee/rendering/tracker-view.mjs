// M314-style forward display. Contacts remain anonymous measured motion; range/sweep are project tuning.
export function trackerProjection(contacts,yaw=0,range=30){
 if(!Number.isFinite(yaw)||!Number.isFinite(range)||range<=0)return [];
 const s=Math.sin(yaw),c=Math.cos(yaw),out=[];
 for(const q of contacts){if(!q||![q.x,q.z,q.d].every(Number.isFinite)||q.d<0||q.d>range)continue;
  const front=q.x*s+q.z*c,side=q.z*s-q.x*c,L=Math.hypot(front,side);if(front<-.001)continue;
  out.push({x:L>.001?side/L*q.d/range:0,y:L>.001?-front/L*q.d/range:-q.d/range,d:q.d});
 }
 return out;
}
export function drawMotionTracker(canvas,contacts,yaw,time,range=30,reading=null,calm=false){
 const x=canvas.getContext('2d'),W=canvas.width,H=canvas.height,cx=W*.5,cy=H*.78,R=Math.min(W*.45,H*.63),dots=trackerProjection(contacts,yaw,range),sweep=((time*.85)%1+1)%1;
 x.clearRect(0,0,W,H);x.fillStyle='#061725';x.fillRect(0,0,W,H);x.save();x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,Math.PI,Math.PI*2);x.closePath();x.clip();
 x.strokeStyle='#28719d';x.lineWidth=1;for(const k of [1/3,2/3,1]){x.beginPath();x.arc(cx,cy,R*k,Math.PI,Math.PI*2);x.stroke();}
 for(let a=-Math.PI/2;a<=Math.PI/2;a+=Math.PI/6){x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.sin(a)*R,cy-Math.cos(a)*R);x.stroke();}
 x.strokeStyle=`rgba(165,229,255,${.6*(1-sweep)})`;x.lineWidth=3;x.beginPath();x.arc(cx,cy,R*sweep,Math.PI,Math.PI*2);x.stroke();
 for(const q of dots){const f=Math.max(.35,1-((sweep-q.d/range+1)%1));x.fillStyle=`rgba(202,243,255,${f})`;x.fillRect(cx+q.x*R-3,cy+q.y*R-3,6,6);}x.restore();
 x.strokeStyle='#5d9bb8';x.lineWidth=2;x.beginPath();x.moveTo(cx-R,cy);x.lineTo(cx+R,cy);x.stroke();x.fillStyle='#b7dcea';x.font=`${Math.round(H*.067)}px monospace`;x.textAlign='left';x.fillText('M314',W*.045,H*.085);x.textAlign='right';x.fillText(reading?.interference?'RF':`${range} m`,W*.95,H*.085);
 if(reading){
  const k=reading.interference;
  x.textAlign='center';x.fillStyle=reading.charge<15?'#f2ce90':'#b7dcea';
  x.fillText(Math.ceil(reading.charge)+'%',cx,H*.085);
  if(k){
   // Deterministic horizontal loss. Reduced motion keeps the noise frozen.
   const f=calm?8:Math.floor(time*13);
   x.fillStyle='rgba(179,219,241,'+(.085+.23*k)+')';
   for(let i=0;i<k*170;i++){
    const u=Math.sin(f*17.6+i*37.8)*.5+.5,v=Math.sin(f*4.29+i*6.1824)*.5+.5;
    x.fillRect(W*.9*u,H*(.14+.62*v),W*(.01+.22*Math.abs(Math.cos(i*19))),i%11?1:3);
   }
   if(reading.jammed){
    x.fillStyle='#061725';x.fillRect(.31*W,.42*H,.38*W,.15*H);
    x.fillStyle='#c5e1f3';x.fillText('NO SIG',cx,H*.52);
   }
  }
 }
 const near=dots.length&&!reading?.interference?Math.min(...dots.map(q=>q.d)):null;x.textAlign='center';x.font=`bold ${Math.round(H*.12)}px monospace`;x.fillText(near===null?'— —':near.toFixed(1),cx,H*.95);return near;
}
