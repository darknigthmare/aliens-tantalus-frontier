// V203 — Where the working furniture of VESTA-6 stands. No imports: the deck plans read it.
const f=Object.freeze;
// Furniture that stands on the deck: kind, centre, half sizes, height, facing. Solid.
export const FITTED=f({
 A:[{kind:'maptable',x:.7,z:9.2,hx:.95,hz:.95,h:.95,yaw:0},{kind:'shiprack',x:3.4,z:7.5,hx:.17,hz:1.2,h:1.9,yaw:-Math.PI/2},{kind:'orders',x:-2.42,z:13.95,hx:.98,hz:.17,h:2.1,yaw:Math.PI},{kind:'citytable',x:10,z:9.3,hx:1.45,hz:1.15,h:.94,yaw:0},{kind:'citydesk',x:10,z:10.85,hx:1.68,hz:.17,h:2.2,yaw:Math.PI},{kind:'theatre',x:10.75,z:-4.15,hx:1.5,hz:.17,h:2.2,yaw:0},{kind:'incident',x:14.15,z:-1.85,hx:.17,hz:.95,h:2.2,yaw:-Math.PI/2},{kind:'posts',x:14.15,z:1.85,hx:.17,hz:.95,h:2.2,yaw:-Math.PI/2},{kind:'hail',x:3.1,z:13.7,hx:1.02,hz:.24,h:1.9,yaw:Math.PI},
  // The war room: the table in the middle, the state of the world under the eyes to the north, the dispatches to the west.
  {kind:'wartable',x:-10,z:10,hx:1.46,hz:1.12,h:.95,yaw:0},{kind:'warworld',x:-10,z:14.15,hx:1.5,hz:.17,h:2.2,yaw:Math.PI},{kind:'warnews',x:-14.15,z:10,hx:.17,hz:1.5,h:2.2,yaw:Math.PI/2}],
 B:[{kind:'pod',x:11.5,z:-2.7,hx:1.15,hz:.55,h:.85,yaw:Math.PI/2},{kind:'console',x:-.95,z:10.05,hx:.2,hz:.18,h:1.1,yaw:Math.PI},{kind:'console',x:.95,z:10.05,hx:.2,hz:.18,h:1.1,yaw:Math.PI},
  {kind:'scanner',x:9.7,z:-2.75,hx:.24,hz:.24,h:1.2,yaw:0},{kind:'carecart',x:12.2,z:4.35,hx:.78,hz:.28,h:.95,yaw:Math.PI},{kind:'memorial',x:-5.35,z:12.65,hx:.14,hz:.68,h:2.2,yaw:-Math.PI/2}],
 C:[{kind:'gunrack',x:-10.6,z:2.75,hx:2.05,hz:.16,h:2.1,yaw:Math.PI},{kind:'gunrack',x:-10.6,z:-2.75,hx:2.05,hz:.16,h:2.1,yaw:0},{kind:'ammo',x:-7.7,z:-2.6,hx:.45,hz:.35,h:.75,yaw:0},{kind:'kitcase',x:-7.7,z:2.6,hx:.4,hz:.3,h:.7,yaw:Math.PI},
  {kind:'board',x:2.3,z:7.1,hx:1.05,hz:.08,h:2.2,yaw:0},{kind:'brief',x:-2.3,z:7.1,hx:1,hz:.08,h:2.1,yaw:0},{kind:'hold',x:-4.58,z:22.95,hx:.2,hz:1.2,h:2.1,yaw:Math.PI/2},{kind:'console',x:1.6,z:12.75,hx:.24,hz:.2,h:1.1,yaw:Math.PI},{kind:'console',x:3,z:12.75,hx:.24,hz:.2,h:1.1,yaw:Math.PI},{kind:'console',x:.2,z:12.75,hx:.24,hz:.2,h:1.1,yaw:Math.PI},{kind:'console',x:-1.2,z:12.75,hx:.24,hz:.2,h:1.1,yaw:Math.PI},
  // V217 — The motor pool: key board, fuel post, welding post.
  {kind:'ridepost',x:7.55,z:5.62,hx:.86,hz:.12,h:2.1,yaw:0},{kind:'ridepump',x:12.95,z:14.3,hx:.3,hz:.26,h:1.6,yaw:Math.PI},{kind:'ridetorch',x:7.55,z:14.35,hx:.34,hz:.26,h:1.3,yaw:Math.PI}],
 D:[...[-2.4,-1.2,0,1.2,2.4].map(x=>({kind:'cabinet',x,z:12.5,hx:.32,hz:.17,h:1.35,yaw:Math.PI})),{kind:'valve',x:3.1,z:7.9,hx:.24,hz:.24,h:1.35,yaw:-Math.PI/2},{kind:'valve',x:-10,z:13.9,hx:.24,hz:.24,h:1.35,yaw:Math.PI},{kind:'assay',x:-8.4,z:13.95,hx:.24,hz:.22,h:1.2,yaw:Math.PI}],
 // The ring port, reached by docking: its lock, its board, the valves of the berth, the stalls and the freight desk.
 P:[{kind:'gangway',x:0,z:-4.45,hx:1.5,hz:.3,h:2.9,yaw:0},{kind:'console',x:2.3,z:-4.1,hx:.24,hz:.2,h:1.1,yaw:0},{kind:'traffic',x:4.15,z:.3,hx:.17,hz:1.1,h:2.2,yaw:-Math.PI/2},{kind:'porthole',x:-14.68,z:0,hx:.1,hz:1.9,h:3,yaw:Math.PI/2},
  {kind:'valve',x:-11.4,z:-3.9,hx:.24,hz:.24,h:1.35,yaw:0},{kind:'cabinet',x:-8.8,z:-4.1,hx:.32,hz:.17,h:1.35,yaw:0},
  {kind:'stall',x:7.8,z:14.05,hx:1.2,hz:.42,h:1,yaw:Math.PI},{kind:'stall',x:11.6,z:14.05,hx:1.2,hz:.42,h:1,yaw:Math.PI},{kind:'stall',x:14.05,z:9.6,hx:.42,hz:1.2,h:1,yaw:-Math.PI/2},
  {kind:'orders',x:-10,z:13.95,hx:.98,hz:.17,h:2.1,yaw:Math.PI}]
});
export const fittedBoxes=deck=>(FITTED[deck]??[]).map((q,i)=>({id:'a'+i,min:[q.x-q.hx,0,q.z-q.hz],max:[q.x+q.hx,q.h,q.z+q.hz],mat:'prop'}));
