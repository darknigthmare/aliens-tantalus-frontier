// V204 — What stands on each of the 24 explored grounds. Pure plan: where it is, how much room it takes, which parts stop a body.
// Solids are [dx, dz, width, height, depth] around the centre of the landmark, on ground levelled for it.
const f=Object.freeze,ring=(n,r,w,h,skip=[])=>Array.from({length:n},(_,i)=>i).filter(i=>!skip.includes(i)).map(i=>[Math.cos(i/n*Math.PI*2)*r,Math.sin(i/n*Math.PI*2)*r,w,h,w]);
export const LANDMARKS=f({
 'OR-12:0':{r:9,solids:ring(7,6.2,1.1,3.6)},
 'OR-12:1':{r:9,solids:[[0,5.5,1.3,2.2,.8],[-4.6,3.4,3.4,2,2.2]]},
 'OR-12:2':{r:9,solids:[[0,0,11,1.1,9],[7,-1,2,2.6,2.4]]},
 'OR-12:3':{r:9,solids:[[-3,0,2.2,14,2.2],[3.4,-1,2,2,2],[4,4,4,1.2,2]]},
 'OR-17:0':{r:9,solids:[[-5,2,2.6,9,2.6],[0,3,2.6,11,2.6],[5,2,2.6,7,2.6],[-2.5,-3,3,1,.4]]},
 'OR-17:1':{r:9,solids:[[-6,3,3,1.6,3],[6,3.4,3,1.8,3]]},
 'OR-17:2':{r:9,solids:[[0,2,4.4,3.2,3.6],[4.8,0,1.2,4,1.2],[-4.8,0,1.2,2,1.2]]},
 'OR-17:3':{r:9,solids:[[-4,1.6,5,1.2,1.4],[4,1.6,5,1.2,1.4],[-4,-1.6,5,1,1.2],[4,-1.6,5,1,1.2]]},
 'OR-22:0':{r:9,solids:[[-3.4,3.4,5,8,4],[2.6,4,6,10,4],[6.6,1,2.4,5,3]]},
 'OR-22:1':{r:9,solids:[-6,-3,0,3,6].map((x,i)=>[x,Math.sin(i)*2,.7,3.4,.7])},
 'OR-22:2':{r:9,solids:[[0,2,6,3.2,4],[4.8,-1,1.4,1,2.2]]},
 'OR-22:3':{r:9,solids:[[-4.6,2.6,2.2,2.4,2.2],[0,3.8,.8,3.4,.8]]},
 'OR-29:0':{r:9,solids:ring(14,6.4,.45,2.6)},
 'OR-29:1':{r:9,solids:[-1.4,1.4].flatMap(x=>[-6,-3,0,3,6].map(z=>[x,z,.4,1.6,.4]))},
 'OR-29:2':{r:9,solids:[[-5,4,2,2,2],[5.4,2,2,2,2]]},
 'OR-29:3':{r:9,solids:[[0,1.6,4.6,15,4.6],[4.6,1,2.6,2.8,3.4]]},
 'OR-36:0':{r:9,solids:[[-2.4,2,.6,9,.6],[2.4,2,.6,9,.6],[0,2,2.4,2.8,2.4],[-6,2.4,2.6,2.4,2.6]]},
 'OR-36:1':{r:9,solids:[[-6,4,2.4,1.8,2.4],[6.4,3.4,2,1.4,2],[5.6,-4.4,1.8,1.2,1.8]]},
 'OR-36:2':{r:9,solids:[[-3.6,2.6,5,2.6,1],[3.6,2.6,5,2.6,1],[0,-2.6,3,1,1]]},
 'OR-36:3':{r:9,solids:[[-2.6,3,.4,1.1,3.4],[2.6,3,.4,1.1,3.4],[0,4.8,5.6,1.1,.4],[1.4,3.6,.5,1.6,.5]]},
 'OR-41:0':{r:9,solids:[[0,3,1.4,8,1.4],[-5,1,3,1,1.2],[5,3.4,2,1.7,3]]},
 'OR-41:1':{r:9,solids:ring(9,6,1.5,4.4,[7])},
 'OR-41:2':{r:9,solids:[[0,1.4,7,.7,5.4],[0,-3.4,2,.8,.6]]},
 'OR-41:3':{r:9,solids:[[-5.6,3,4.4,7,5],[5.6,3,4.4,8,5],[-2.4,-1,.8,2.2,.8]]}
});
export const landmarkOf=missionId=>{const m=/^survey:([A-Z]+-\d+):(\d)$/.exec(missionId??'');return m&&LANDMARKS[`${m[1]}:${m[2]}`]?{id:`${m[1]}:${m[2]}`,...LANDMARKS[`${m[1]}:${m[2]}`]}:null;};
// Beside the trace, as far as possible from the walked route: it is found on the way and never blocks it.
export function landmarkSpot(points,spawn,R){
 const p=points[1]??points[0],path=[spawn,...points,spawn];let best=null,bs=-1;
 const off=(x,z)=>Math.min(...path.slice(1).map((b,i)=>{const a=path[i],vx=b.x-a.x,vz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*vx+(z-a.z)*vz)/(vx*vx+vz*vz||1)));return Math.hypot(x-a.x-vx*t,z-a.z-vz*t);}));
 for(let i=0;i<48;i++){const d=i<24?14:18,a=i/24*Math.PI*2,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(Math.max(Math.abs(x),Math.abs(z))>R-11||Math.hypot(x-spawn.x,z-spawn.z)<26)continue;const s=off(x,z);if(s>bs+.01){bs=s;best={x,z,clear:s};}}
 return best;
}
