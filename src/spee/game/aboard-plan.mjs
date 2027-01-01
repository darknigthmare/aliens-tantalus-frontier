// V203 — Where the working furniture of VESTA-6 stands. No imports: the deck plans read it.
const f=Object.freeze;
// Original VESTA-6 working hangar; dimensions are project layout, not a Sulaco film plan.
export const HANGAR_C=f({height:10,ship:f({x:0,z:28,yaw:Math.PI/2}),apc:f({x:10,z:10.5,yaw:0}),loader:f({x:-2.8,y:.01047124,z:11.6,yaw:0})});
// Rest-pose part envelopes measured from the shipped GLB; navigation uses separate 3D solids, not one footprint.
export const HANGAR_MODEL_PARTS=f({
 m577:f([
  ['door',-1.60001,.39999,-.42001,-1.5,1.56001,.86001],
  ['turret',-.60501,1.98999,-3.02001,.60501,2.74849,-.22999],
  ['turret_front',-1.26401,.9,3.19599,-.456,1.43001,4.17401],
  ['wheel_fl',.92799,-.01193,1.47807,1.565,1.33193,2.82193],
  ['wheel_fr',-1.565,-.01193,1.47807,-.92,1.33193,2.82193],
  ['wheel_rl',.92799,-.01193,-2.82193,1.565,1.33193,-1.47807],
  ['wheel_rr',-1.565,-.01193,-2.82193,-.92,1.33193,-1.47807],
  ['hull',-1.57,.15999,-3.25001,1.58501,2.37001,4.04566]
 ]),ud4l:f([["wing_l",4.13999,2.88999,3.54027,5.457,4.27845,6.75],["wing_r",-5.457,2.88999,3.54027,-4.13999,4.27845,6.75],["pod_l",0.825,5.36999,-1.87064,6.348,7.64001,3.67501],["pod_r",-6.348,5.36999,-1.87064,-0.825,7.64001,3.67501],["gear_l",2.175,0,5.18211,3.075,3.15001,8.04789],["gear_r",-3.075,0,5.18211,-2.175,3.15001,8.04789],["ramp_piston_fr",-2.11801,0.19999,3.66199,-2.04199,3.50001,3.738],["ramp_piston_rr",-2.11801,0.64999,-3.43801,-2.04199,3.5,-3.362],["ramp_piston_fl",2.04199,0.19999,3.66199,2.11801,3.50001,3.738],["ramp_piston_rl",2.04199,0.64999,-3.43801,2.11801,3.5,-3.362],["gear_rear",-0.42841,-1e-05,-9.59269,0.42841,3.69752,-4.70211],["ramp",-1.905,0.00193,-4.44531,1.905,0.79845,5.09367],["hull",-5.58,2.12999,-14.42598,5.58,7.05095,10.10094],["ud4l_hold",-2.25,1.95999,-4.31001,2.25,5.52,4.59801]]),sulaco_dropship_crane:f([
  ['arm_l',.59371,1.0771,-2.65001,2.13972,5.6,-1.95],
  ['arm_r',-2.13972,1.0771,-2.65001,-.59371,5.6,-1.95],
  ['crane',-3.1,2.65018,-3.7,3.1,8.20001,-.89999]
 ])
});
// Resting closed-platform APC pose measured by the real wheel-support audit; this is not a loading controller.
export const HANGAR_CARGO_APC_POSE=f({translation:f([0,2.133178,-.312]),pitch:.002907});
// Carve the eight actual vehicle-part envelopes, preserving low roof details in the gaps around the turret.
// The GLB tests reject any real hull or liner surface removed by these conservative openings.
export const HANGAR_CARGO_VOIDS=f(HANGAR_MODEL_PARTS.m577.map(([,x0,y0,z0,x1,y1,z1])=>{
 const [tx,ty,tz]=HANGAR_CARGO_APC_POSE.translation,c=Math.cos(HANGAR_CARGO_APC_POSE.pitch),s=Math.sin(HANGAR_CARGO_APC_POSE.pitch),v=[y0,y1].flatMap(y=>[z0,z1].map(z=>[ty+y*c-z*s,tz+y*s+z*c]));
 return f({min:f([tx+x0,Math.min(...v.map(q=>q[0])),Math.min(...v.map(q=>q[1]))]),max:f([tx+x1,Math.max(...v.map(q=>q[0])),Math.max(...v.map(q=>q[1]))])});
}));
function outsideCargo(min,max,voidBox){
 const lo=min.map((x,i)=>Math.max(x,voidBox.min[i])),hi=max.map((x,i)=>Math.min(x,voidBox.max[i]));if(lo.some((x,i)=>x>=hi[i]))return [{min,max}];
 const out=[],a=[...min],b=[...max];for(let i=0;i<3;i++){if(a[i]<lo[i]){const end=[...b];end[i]=lo[i];out.push({min:[...a],max:end});a[i]=lo[i];}if(b[i]>hi[i]){const start=[...a];start[i]=hi[i];out.push({min:start,max:[...b]});b[i]=hi[i];}}return out;
}
export function parkedVehicleBoxes(id,at,prefix='hangar'){
 return HANGAR_MODEL_PARTS[id].flatMap(([part,...v])=>{const min=v.slice(0,3),max=v.slice(3),chunks=id==='ud4l'&&(part==='hull'||part==='ud4l_hold')?HANGAR_CARGO_VOIDS.reduce((pieces,voidBox)=>pieces.flatMap(q=>outsideCargo(q.min,q.max,voidBox)),[{min,max}]):[{min,max}];return chunks.map(({min:[x0,y0,z0],max:[x1,y1,z1]},i)=>{const c=Math.cos(at.yaw??0),s=Math.sin(at.yaw??0),corners=[[x0,z0],[x0,z1],[x1,z0],[x1,z1]].map(([x,z])=>[at.x+x*c+z*s,at.z-x*s+z*c]);return {id:`${prefix}:${id}:${part}${chunks.length>1?':'+i:''}`,min:[Math.min(...corners.map(p=>p[0])),y0+(at.y??0),Math.min(...corners.map(p=>p[1]))],max:[Math.max(...corners.map(p=>p[0])),y1+(at.y??0),Math.max(...corners.map(p=>p[1]))],mat:'prop'};});});
}
export function hangarVehicleBoxes(){
 const l=HANGAR_C.loader;
 // The parked loader is a service prop; its full envelope stays solid until the separate training scene is entered.
 return [...parkedVehicleBoxes('ud4l',HANGAR_C.ship),...parkedVehicleBoxes('m577',HANGAR_C.apc),{id:'hangar:p5000',min:[l.x-.82,0,l.z-.97355],max:[l.x+.82,l.y+3.02581,l.z+2.00699],mat:'prop'}];
}
// Furniture that stands on the deck: kind, centre, half sizes, height, facing. Solid.
// Two service terminals against the wall of the lift lobby. The clear
// corridor between them is wider than the existing central door.
const switchboards=()=>[-3.14,3.14].map((x,port)=>({kind:'switchboard',port,x,z:4.65,hx:.78,hz:.15,h:2.24,yaw:Math.PI}));
export const FITTED=f({
 A:[{kind:'maptable',x:.7,z:9.2,hx:.95,hz:.95,h:.95,yaw:0},{kind:'shiprack',x:3.4,z:7.5,hx:.17,hz:1.2,h:1.9,yaw:-Math.PI/2},{kind:'orders',x:-2.42,z:13.95,hx:.98,hz:.17,h:2.1,yaw:Math.PI},{kind:'citytable',x:10,z:9.3,hx:1.45,hz:1.15,h:.94,yaw:0},{kind:'citydesk',x:10,z:10.85,hx:1.68,hz:.17,h:2.2,yaw:Math.PI},{kind:'theatre',x:10.75,z:-4.15,hx:1.5,hz:.17,h:2.2,yaw:0},{kind:'incident',x:14.15,z:-1.85,hx:.17,hz:.95,h:2.2,yaw:-Math.PI/2},{kind:'posts',x:14.15,z:1.85,hx:.17,hz:.95,h:2.2,yaw:-Math.PI/2},{kind:'hail',x:3.1,z:13.7,hx:1.02,hz:.24,h:1.9,yaw:Math.PI},
  // The war room: the table in the middle, the state of the world under the eyes to the north, the dispatches to the west.
  {kind:'wartable',x:-10,z:10,hx:1.46,hz:1.12,h:.95,yaw:0},{kind:'warworld',x:-10,z:14.15,hx:1.5,hz:.17,h:2.2,yaw:Math.PI},{kind:'warnews',x:-14.15,z:10,hx:.17,hz:1.5,h:2.2,yaw:Math.PI/2},...switchboards()],
 B:[{kind:'pod',x:11.5,z:-2.7,hx:1.15,hz:.55,h:.85,yaw:Math.PI/2},{kind:'console',x:-.95,z:10.05,hx:.2,hz:.18,h:1.1,yaw:Math.PI},{kind:'console',x:.95,z:10.05,hx:.2,hz:.18,h:1.1,yaw:Math.PI},
  {kind:'scanner',x:9.7,z:-2.75,hx:.24,hz:.24,h:1.2,yaw:0},{kind:'carecart',x:12.2,z:4.35,hx:.78,hz:.28,h:.95,yaw:Math.PI},{kind:'memorial',x:-5.35,z:12.65,hx:.14,hz:.68,h:2.2,yaw:-Math.PI/2},
  {kind:'podLuxe',x:8.43,z:1.97,hx:1.26,hz:.61,h:1.19,yaw:Math.PI/2},...switchboards()],
 C:[{kind:'gunrack',x:-10.6,z:2.75,hx:2.05,hz:.58,h:2.1,yaw:Math.PI},{kind:'gunrack',x:-10.6,z:-2.75,hx:2.05,hz:.58,h:2.1,yaw:0},{kind:'ammo',x:-7.7,z:-2.6,hx:.45,hz:.35,h:.75,yaw:0},{kind:'kitcase',x:-7.7,z:2.6,hx:.4,hz:.3,h:.7,yaw:Math.PI},
  {kind:'board',x:2.3,z:7.1,hx:1.05,hz:.08,h:2.2,yaw:0},{kind:'brief',x:-2.3,z:7.1,hx:1,hz:.08,h:2.1,yaw:0},{kind:'hold',x:-14.3,z:40,hx:.2,hz:1.2,h:2.1,yaw:Math.PI/2},{kind:'console',x:1.6,z:12.75,hx:.24,hz:.2,h:1.1,yaw:Math.PI},{kind:'console',x:3,z:12.75,hx:.24,hz:.2,h:1.1,yaw:Math.PI},{kind:'console',x:.2,z:12.75,hx:.24,hz:.2,h:1.1,yaw:Math.PI},{kind:'console',x:-1.2,z:12.75,hx:.24,hz:.2,h:1.1,yaw:Math.PI},
  // V217 — The motor pool: key board, fuel post, welding post.
  {kind:'ridepost',x:7.55,z:5.62,hx:.86,hz:.12,h:2.1,yaw:0},{kind:'ridepump',x:12.95,z:16.8,hx:.3,hz:.26,h:1.6,yaw:Math.PI},{kind:'ridetorch',x:7.55,z:14.35,hx:.34,hz:.26,h:1.3,yaw:Math.PI},...switchboards()],
 D:[...[-2.4,-1.2,0,1.2,2.4].map(x=>({kind:'cabinet',x,z:12.5,hx:.32,hz:.17,h:1.35,yaw:Math.PI})),{kind:'valve',x:3.1,z:7.9,hx:.24,hz:.24,h:1.35,yaw:-Math.PI/2},{kind:'valve',x:-10,z:13.9,hx:.24,hz:.24,h:1.35,yaw:Math.PI},{kind:'assay',x:-8.4,z:13.95,hx:.24,hz:.22,h:1.2,yaw:Math.PI},...switchboards()],
 // The ring port, reached by docking: its lock, its board, the valves of the berth, the stalls and the freight desk.
 P:[{kind:'gangway',x:0,z:-4.45,hx:1.5,hz:.3,h:2.9,yaw:0},{kind:'console',x:2.3,z:-4.1,hx:.24,hz:.2,h:1.1,yaw:0},{kind:'traffic',x:4.15,z:.3,hx:.17,hz:1.1,h:2.2,yaw:-Math.PI/2},{kind:'porthole',x:-14.68,z:0,hx:.1,hz:1.9,h:3,yaw:Math.PI/2},
  {kind:'valve',x:-11.4,z:-3.9,hx:.24,hz:.24,h:1.35,yaw:0},{kind:'cabinet',x:-8.8,z:-4.1,hx:.32,hz:.17,h:1.35,yaw:0},
  {kind:'stall',x:7.8,z:14.05,hx:1.2,hz:.42,h:1,yaw:Math.PI},{kind:'stall',x:11.6,z:14.05,hx:1.2,hz:.42,h:1,yaw:Math.PI},{kind:'stall',x:14.05,z:9.6,hx:.42,hz:1.2,h:1,yaw:-Math.PI/2},
  {kind:'orders',x:-10,z:13.95,hx:.98,hz:.17,h:2.1,yaw:Math.PI}]
});
export const fittedBoxes=deck=>(FITTED[deck]??[]).map((q,i)=>({id:'a'+i,min:[q.x-q.hx,0,q.z-q.hz],max:[q.x+q.hx,q.h,q.z+q.hz],mat:'prop'}));
