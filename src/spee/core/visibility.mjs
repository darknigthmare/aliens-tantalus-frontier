// Renderer-independent conservative visibility predicates. SI coordinates.
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const norm=v=>Math.hypot(...v);
export function sphereInFrustum(center,radius,planes){
 if(!vec(center)||!Number.isFinite(radius)||radius<0||!Array.isArray(planes)||planes.length!==6)throw Error('Invalid bounds');
 for(const p of planes)if(!p||!vec(p.normal)||!Number.isFinite(p.constant)||norm(p.normal)===0)throw Error('Invalid plane');
 return planes.every(p=>dot(p.normal,center)+p.constant>=-radius*norm(p.normal));
}
// Conservative angular occlusion by an opaque spherical body, not terrain.
export function beyondHorizon(camera,center,radius,bodyRadius){
 if(!vec(camera)||!vec(center)||![radius,bodyRadius].every(Number.isFinite)||radius<0||bodyRadius<=0)throw Error('Invalid horizon');
 const d=norm(camera),v=center.map((x,i)=>x-camera[i]),l=norm(v);
 if(d<=bodyRadius||l<=radius||norm(center)<bodyRadius+radius)return false;
 const axis=camera.map(x=>-x/d);
 const angle=Math.acos(Math.max(-1,Math.min(1,dot(axis,v)/l)));
 const bodyAngle=Math.asin(bodyRadius/d),objectAngle=Math.asin(radius/l);
 // Entire sphere must lie inside silhouette and beyond farthest body point.
 return angle+objectAngle<bodyAngle-1e-10&&l-radius>d+bodyRadius;
}
export function detailBand(distance,thresholds,previous=null,hysteresis=.12){
 if(!Number.isFinite(distance)||distance<0||!Array.isArray(thresholds)||!thresholds.every((x,i)=>Number.isFinite(x)&&x>0&&(i===0||x>thresholds[i-1]))||!Number.isFinite(hysteresis)||hysteresis<0||hysteresis>=1)throw Error('Invalid LOD');
 if(previous!==null&&(!Number.isInteger(previous)||previous<0||previous>thresholds.length))throw Error('Invalid previous LOD');
 let i=previous??0;const pad=previous===null?0:hysteresis;
 while(i<thresholds.length&&distance>=thresholds[i]*(1+pad))i++;
 while(i>0&&distance<thresholds[i-1]*(1-pad))i--;
 return i;
}
export function projectedError(errorM,distanceM,viewportHeight,fovRadians){
 if(![errorM,distanceM,viewportHeight,fovRadians].every(Number.isFinite)||errorM<0||distanceM<=0||viewportHeight<=0||fovRadians<=0||fovRadians>=Math.PI)throw Error('Invalid projection');
 return errorM*viewportHeight/(2*distanceM*Math.tan(fovRadians/2));
}
