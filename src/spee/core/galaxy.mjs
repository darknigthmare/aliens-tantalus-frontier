// Original procedural catalogue. Not astronomical measurements or franchise canon.
export const GENERATOR='alien-galaxy-v1';
const AU=149597870700,G=6.67430e-11;
function rng(key){let h=2166136261;for(const c of key){h=Math.imul(h^c.charCodeAt(0),16777619);}return ()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
const range=(r,a,b)=>a+(b-a)*r();
function body(r,id,kind,orbitM,parentMass){
 const radiusM=kind==='moon'?range(r,150000,2500000):range(r,1500000,12000000);
 const density=range(r,2200,6500),massKg=4*Math.PI/3*radiusM**3*density;
 const pressurePa=r()<.35?0:Math.round(range(r,100,250000));
 return {id,kind,provenance:'ORIGINAL',radiusM,massKg,gravity:G*massKg/radiusM**2,orbitM,periodSeconds:2*Math.PI*Math.sqrt(orbitM**3/(G*(parentMass+massKg))),atmosphere:{pressurePa,kind:pressurePa===0?'vacuum':'unclassified'},moons:[]};
}
export function generateSystem(seed,cell){
 if(!Number.isSafeInteger(seed)||!Array.isArray(cell)||cell.length!==3||!cell.every(Number.isSafeInteger))throw Error('Invalid system address');
 const id=GENERATOR+':'+seed+':'+cell.join(','),r=rng(id);
 const star={id:id+':star',massKg:range(r,.35,1.8)*1.98847e30,temperatureK:Math.round(range(r,3200,8500)),provenance:'ORIGINAL'};
 const planets=[];let orbit=range(r,.15,.6)*AU;
 const count=1+Math.floor(r()*8);
 for(let i=0;i<count;i++){const p=body(r,id+':p'+i,'planet',orbit,star.massKg);const n=Math.floor(r()*4);let moonOrbit=p.radiusM*5;for(let j=0;j<n;j++){p.moons.push(body(r,p.id+':m'+j,'moon',moonOrbit,p.massKg));moonOrbit*=2;}planets.push(p);orbit*=range(r,1.5,2.1);}
 return {id,generator:GENERATOR,seed,cell:[...cell],provenance:'ORIGINAL',star,planets};
}
export function resolveSystem(seed,cell,authored=new Map()){
 const generated=generateSystem(seed,cell);const entry=authored.get(generated.id);
 if(entry===undefined)return generated;
 if(entry.id!==generated.id||!entry.sourceRef||!['CANON_REFERENCE','ORIGINAL_AUTHORED'].includes(entry.provenance))throw Error('Invalid authored override');
 return structuredClone(entry);
}
