// V118 and the V188 pool. Gameplay tuning and the primitive envelopes are project estimates.
// IDs and seat permissions are copied literally by the offline adapter. Editions share a chassis.
import {MOTOR_ROWS,SEAT_ROWS,SHIP_ROWS} from './stores-data.mjs';
const f=Object.freeze,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const seatData=SEAT_ROWS.map(([role,...actions])=>f({role,actions:f(actions)}));
const crewSeats=codes=>f(codes.map((code,i)=>f({id:'seat-'+(i+1),...seatData[code]})));
// Dimensions are width, height and length in the local +Z forward frame.
export const ENVELOPES=f(Object.fromEntries(Object.entries({
 apc:[3.1,2.7,8.2],armor:[3.5,2.84,8.4],tank:[3.82,3.37,8.8],battery:[3.38,3.84,9.2],
 loader:[2.28,3.25,2.3],drop:[16.5,6.1,25.2],wing:[13,4.7,17.4],remote:[1.32,1.08,1.8],
 shuttle:[10.4,6.2,16.2],bus:[3.28,4.2,9.15],rover:[2.04,2.1,4.5],tram:[3.35,3.9,12.5],
 tractor:[3.2,3.85,7.5],pod:[4.1,3.6,6.6],boat:[3.75,3.9,12.6],skiff:[6.5,3.6,9.6],
 bike:[.84,1.4,2.55],crawler:[5.05,4.7,14],rig:[3.14,3.41,10.6],lifeboat:[6,5.1,12],
 crane:[12.8,7.2,21.5],drill:[4.71,4.62,11.3],lift:[8,5.7,9],maglev:[3,3.52,14],
 hydrofoil:[3.48,3.46,10],truck:[3.13,3.38,8.41],hover:[3.2,2.3,6.4],probe:[1.2,.82,1.3]
}).map(([k,v])=>[k,f(v)])));
const SHAPES='- apc apc armor tank tank battery loader loader drop drop wing remote lifeboat shuttle bus rover tram tractor pod boat skiff bike crawler rig wing lifeboat crane shuttle wing truck drill lift maglev drill hydrofoil loader'.split(' ');
Object.assign(SHAPES,{280:'armor',281:'remote',282:'truck'});
const defMotor=([id,name,family,fit,count,hull,speed,cargo,armor,stowage,status,base,seatCodes,remote],opt={})=>{
 const serial=Number(id.slice(8,11)),shape=opt.shape??SHAPES[base],size=ENVELOPES[shape],seats=crewSeats(seatCodes);
 if(!size||seats.length!==count)throw Error('Missing vehicle envelope or crew '+id);
 const space=family==='space',air=family==='air',top=clamp(speed/3.6,2.5,space?94:air?82:55);
 const lift=shape==='lift',heavy=['tank','battery','rig','drill','crawler','armor','apc'].includes(shape),gunner=seats.find(s=>s.actions.includes('fire'));
 const actions=f([...new Set(remote??seats.flatMap(s=>s.actions))]);
 return f({id,serial,base,name,family,fit,hull,speed,cargo,armor,stowage,status,seats,actions,remote:!!remote,shape,size,
  source:opt.source??'V188',trial:!!opt.trial,top,heavy,gunner:gunner?.id??null,
  envelope:space?'orbit':lift?'shaft':family==='rail'?'track':air?'sky':['maritime','submersible'].includes(family)?'ocean':'land',
  scan:fit==='Recon'||remote?210:fit==='Frontier'?158:110,
  tank:Math.round(22+size[2]*2.8+cargo*1.35+(fit==='Frontier'?28:0)),kits:fit==='Rescue'?5:fit==='Colonial'?4:2,
  charge:gunner?(fit==='Assault'?72:48):0,lights:fit!=='Prototype',serialLabel:'V'+String(serial).padStart(3,'0')});
};
// Unresolved candidates from VEH70/V118 stay on the loan simulator. Never promote a study to a career asset.
const studies=[
 ['m201','M201 MLRS',6,'battery'],['bearcat-c','AD-19C Bearcat',11],['krokodil','Mi-220 Krokodil',25],
 ['mig-730','MiG-730',11],['kremlin','VP-153D Kremlin',29],['skycrane','UD-4S Skycrane',27],
 ['terra-truck','Terra-Truck 6×6',282],['gyrocar','Aerodyne Light VTOL Gyrocar',21],['ccv','Colonial Construction Vehicle',18],
 ['mx11a1','MX11A1 Hovertread',16,'hover'],['hampv','OX Series HAMPV',16],['grasshopper','Cobb-C/D Grasshopper',16],
 ['xt37','XT-37 Stinger',22],['xt37c','XT-37C',22],['evac3','EVAC-3',26],['rf30f','RF-30F Service Skiff',21],
 ['echo','Echo Probe',281,'probe','air'],['302','Drone 302',281,'probe','air'],['inf-apc','APC · Infestation',1],
 ['inf-loader','Power Loader · Infestation',7],['tortoise','Iron Tortoise',5],['bug-hunt','APC · Bug Hunt',2]
].map(([key,name,borrow,shape,family],i)=>{
 const row=[...MOTOR_ROWS[borrow-1]];
 row[0]='vehicle-'+(801+i)+'-'+key;row[1]=name;row[2]=family??row[2];row[3]='Study';row[10]='ESTIMATED';
 return defMotor(row,{trial:true,shape,source:'V118'});
});
export const MOTORS=f([...MOTOR_ROWS.map(r=>defMotor(r)),...studies]);
export const MOTOR_BY_ID=f(Object.fromEntries(MOTORS.map(q=>[q.id,q])));
export const UD4L=MOTORS[8],M577=MOTORS[0],P5000=MOTORS[6];
export const FAMILIES=f([...new Set(MOTORS.map(q=>q.family))]);
export const canTake=(spec,index,action)=>Boolean((spec.remote&&index===-1?spec.actions:spec.seats[index]?.actions)?.includes(action));
export const BOARD_SYSTEMS=f(SHIP_ROWS.map(([id,name,deck,category,level,power,effect])=>f({id,name,deck,category,level,power,effect,
 family:name.split(' Module ')[0],uplink:1+level,
 cost:Math.ceil(7+level*5+power*1.5),rating:Math.round((level+power*.22)*100)/100})));
export const SYSTEM_BY_ID=f(Object.fromEntries(BOARD_SYSTEMS.map(q=>[q.id,q])));
