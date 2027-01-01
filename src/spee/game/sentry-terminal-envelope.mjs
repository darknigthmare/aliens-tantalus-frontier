// Decoded hh_sentry_terminal.glb d462a984… at the authored game scale.
// AABB bands follow the lid above the retained 1.5m support proxy; they are
// collision approximations of this model, not dimensions of the film prop.
const LID_BANDS=Object.freeze([[-0.421,1.499,-0.391,0.421,1.511,-0.187],[-0.421,1.509,-0.394,0.421,1.521,-0.19],[-0.421,1.519,-0.396,0.421,1.531,-0.193],[-0.421,1.529,-0.399,0.421,1.541,-0.196],[-0.421,1.539,-0.402,0.421,1.551,-0.199],[-0.421,1.549,-0.405,0.421,1.561,-0.201],[-0.421,1.559,-0.408,0.421,1.571,-0.204],[-0.421,1.569,-0.41,0.421,1.581,-0.207],[-0.421,1.579,-0.413,0.421,1.591,-0.21],[-0.421,1.589,-0.415,0.421,1.601,-0.213],[-0.421,1.599,-0.413,0.421,1.611,-0.215],[-0.421,1.609,-0.4,0.421,1.621,-0.218],[-0.421,1.619,-0.364,0.421,1.631,-0.221],[-0.421,1.629,-0.329,0.421,1.641,-0.224],[-0.421,1.639,-0.29,0.421,1.651,-0.227],[-0.421,1.649,-0.257,0.421,1.657,-0.229]].map(Object.freeze));
function placedBounds(p,a){
 const c=Math.cos(p.yaw??0),s=Math.sin(p.yaw??0),points=[];
 for(const x of [a[0],a[3]])for(const z of [a[2],a[5]])points.push([p.x+x*c+z*s,p.z-x*s+z*c]);
 return {min:[Math.min(...points.map(v=>v[0])),(p.y??0)+a[1],Math.min(...points.map(v=>v[1]))],max:[Math.max(...points.map(v=>v[0])),(p.y??0)+a[4],Math.max(...points.map(v=>v[1]))]};
}
export function installSentryTerminalEnvelope(site){
 const q=site.sentryConsole;if(!q)return;
 const p=q.prop,body=site.boxes.find(b=>b.id===q.colliderId);
 if(!p||!body||![p.x,p.y??0,p.z,p.yaw??0].every(Number.isFinite))throw Error('Missing sentry terminal physical placement');
 // Keep the historical support ID and height; contain its small cable/back overhangs.
 const footprint=placedBounds(p,[-.512,0,-.415,.5,1.5,.4]);
 for(const k of [0,2]){body.min[k]=Math.min(body.min[k],footprint.min[k]);body.max[k]=Math.max(body.max[k],footprint.max[k]);}
 const ids=LID_BANDS.map((a,i)=>{const id=q.id+':lid:'+i;site.boxes.push({id,...placedBounds(p,a),mat:'prop',owner:q.id,provenance:'DECODED_GAME_MODEL_AABB_BAND'});return id;});
 q.colliderIds=[body.id,...ids];
}
