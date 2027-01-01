// V226 · SI catalogue. Public numerical sources, scope and model
// assumptions: docs/spee/V226_SOL_ET_CARTOGRAPHIE.md.
import {NEAR,SMALL,ROTATION} from './solar-elements.mjs';
import {SATELLITES} from './solar-satellites.mjs';
import {AU_M,DAY_S,RAD,localOrbit,poleBasis,orbitFrame,surfaceFrame} from './solar-orbits.mjs';
export {AU_M,DAY_S,surfaceFrame};
export const G_SI=6.67430e-11,J2000_JD=2451545;
const f=Object.freeze,TAU=2*Math.PI;
const v=(x,y,z)=>({x,y,z});
const sum=(a,b,k=1)=>v(a.x+k*b.x,a.y+k*b.y,a.z+k*b.z);
const mass={N2:28.0134,O2:31.9988,Ar:39.948,CO2:44.0095,CH4:16.04246,H2:2.01588,He:4.002602,
 CO:28.0101,H2O:18.01528,SO2:64.066};
// Gameplay columns at a representative datum: Pa, K and dominant
// molecules by mole fraction. Giants use the one-bar level.
const atmospheres={
 venus:[9.2e6,737,{CO2:.965,N2:.035}],
 earth:[101325,288.15,{N2:.78084,O2:.20946,Ar:.00934,CO2:.00042}],
 mars:[610,210,{CO2:.9532,N2:.027,Ar:.016,O2:.0013,CO:.0008}],
 jupiter:[1e5,165,{H2:.898,He:.102}],saturn:[1e5,134,{H2:.963,He:.0325,CH4:.0045}],
 uranus:[1e5,76,{H2:.825,He:.152,CH4:.023}],neptune:[1e5,72,{H2:.8,He:.19,CH4:.01}],
 titan:[146700,94,{N2:.95,CH4:.05}],triton:[1.4,38,{N2:.999,CH4:.001}],
 pluto:[1.0,44,{N2:.995,CH4:.005}],io:[1e-4,120,{SO2:1}],europa:[1e-7,100,{O2:1}]
};
function atmosphereFor(id,gravity){
 const env=atmospheres[id];
 if(!env)return null;
 const [pressurePa,temperatureK,mix]=env,total=Object.values(mix).reduce((a,b)=>a+b,0),composition={};
 let molarMassKgMol=0;
 for(const [compound,fraction] of Object.entries(mix)){
  const portion=fraction/total;
  composition[compound]=portion;molarMassKgMol+=portion*mass[compound]*.001;
 }
 return f({pressurePa,temperatureK,composition:f(composition),molarMassKgMol,
  scaleHeightM:8.31446261815324*temperatureK/(gravity*molarMassKgMol)});
}
// NAIF numeric id, English and French labels, mean radius km,
// equatorial radius km, GM km³/s² (DE440), type of terrain.
const planets=[
 [199,'Mercury','Mercure',2439.4,2440.53,22031.8685514,'rock'],
 [299,'Venus','Vénus',6051.8,6051.8,324858.592,'rock'],
 [399,'Earth','Terre',6371.0084,6378.137,398600.43550702266,'ocean'],
 [499,'Mars','Mars',3389.50,3396.19,42828.37362069909,'rock'],
 [599,'Jupiter','Jupiter',69911,71492,126686531.9003704,'gas'],
 [699,'Saturn','Saturne',58232,60268,37931206.23436167,'gas'],
 [799,'Uranus','Uranus',25362,25559,5793951.256527211,'gas'],
 [899,'Neptune','Neptune',24622,24764,6835103.145462294,'gas']
];
// Small bodies: mass in kg, spin in days when no pole solution is used.
const small=[
 [2000001,'Ceres','Cérès',469.7,482.1,938.416e18,.37809042,'rock'],
 [999,'Pluto','Pluton',1188.3,1188.3,13024.6e18,-6.3872,'ice'],
 [20136108,'Haumea','Hauméa',715,870,4006e18,.1631,'ice'],
 [20136472,'Makemake','Makémaké',714,717,3100e18,.937,'ice'],
 [20136199,'Eris','Éris',1200,1200,16600e18,1.079,'ice'],
 [2000002,'Pallas','Pallas',256.5,256.5,13.665878145967422e9/G_SI,.3255509,'rock'],
 [2000004,'Vesta','Vesta',261.385,261.385,17.288232879171513e9/G_SI,.22259,'rock']
];
const moonNames={Moon:'Lune',Ganymede:'Ganymède',Europa:'Europe',Amalthea:'Amalthée',Thebe:'Thébé',
 Adrastea:'Adrastée',Metis:'Métis',Enceladus:'Encelade',Tethys:'Téthys',Dione:'Dioné',Rhea:'Rhéa',
 Hyperion:'Hypérion',Iapetus:'Japet',Phoebe:'Phœbé',Epimetheus:'Épiméthée',Helene:'Hélène',
 Prometheus:'Prométhée',Pandora:'Pandore',Oberon:'Obéron',Nereid:'Néréide',Naiad:'Naïade',
 Despina:'Despina',Galatea:'Galatée',Larissa:'Larissa',Proteus:'Protée',Kerberos:'Kerbéros'};
function finish(q){
 const {id,radiusM,mu,naif}=q;
 const gravity=mu/(radiusM*radiusM),atmosphere=atmosphereFor(id,gravity);
 const rot=ROTATION[naif],basis=poleBasis(rot?.[0],rot?.[1]);
 const flip=id==='pluto'||id==='charon'?-1:1;
 const spin=f({basis,prime:(id==='earth'?190.46061837:rot?.[2]??0)*RAD,flip,measured:!!rot});
 const rotationS=id==='earth'?86164.09054:rot?360*DAY_S*flip/rot[3]:q.rotationS;
 const b={...q,en:q.name,seed:'sol:'+id,massKg:mu/G_SI,gravity,atmosphere,pressurePa:atmosphere?.pressurePa??0,
  rotationS,spin,landable:!['star','gas'].includes(q.kind),escapeMps:Math.sqrt(2*mu/radiusM)};
 b.axis=f(surfaceFrame(b).y);
 return f(b);
}
const star=finish({id:'sun',name:'Sun',fr:'Soleil',naif:10,parentId:null,type:'star',kind:'star',
 radiusM:695700000,equatorialRadiusM:695700000,mu:1.3271244004127942e20,orbitM:0,periodS:0});
const primary=planets.map(([naif,name,fr,r,eq,gm,kind])=>{
 const id=name.toLowerCase(),elements=NEAR[id];
 const subtype=kind!=='gas'?'terrestrial':naif>=799?'ice_giant':'gas_giant';
 return finish({id,name,fr,naif,parentId:'sun',type:'planet',kind,subtype,
  radiusM:r*1000,equatorialRadiusM:eq*1000,mu:gm*1e9,orbitM:elements[0][0]*AU_M,
  periodS:360*36525*DAY_S/elements[1][3],eccentricity:elements[0][1],inclination:elements[0][2]*RAD});
});
const minor=small.map(([naif,name,fr,r,eq,kg,spinDays,kind])=>{
 const id=name.toLowerCase(),[epoch,a,e,inc,node,w,ma,n]=SMALL[id];
 const elements=f({e,i:inc*RAD,ma:ma*RAD,n:n*RAD/DAY_S,epoch:(epoch-J2000_JD)*DAY_S,
  frame:orbitFrame(node*RAD,inc*RAD,w*RAD)});
 // PCK still uses the seven-digit NAIF codes for 1, 2 and 4.
 const spkId=id==='pluto'?20134340:naif<3000000?naif+18000000:naif;
 return finish({id,name,fr,naif,spkId,parentId:'sun',type:['vesta','pallas'].includes(id)?'asteroid':'dwarf',kind,
  radiusM:r*1000,equatorialRadiusM:eq*1000,mu:kg*G_SI,orbitM:a*AU_M,periodS:TAU/elements.n,
  eccentricity:e,inclination:elements.i,elements,rotationS:spinDays*DAY_S});
});
const planetIds=new Map([...primary,...minor].map(b=>[b.id,b]));
// Sidereal motions in degrees/day, least-squares fit to the 2000–2050
// Saturn-centred Horizons vectors. Spin periods stay independent.
const ringRates={610:518.291966,611:518.291966,615:598.3152671663,616:587.2874506865,
 617:572.7855121676,618:626.0317354818};
const satellites=SATELLITES.map(([parentId,name,naif,r,gm,a,e,w,ma,inc,node,days,plane,epoch])=>{
 const id=name.toLowerCase(),radiusM=r*1000,spin=ROTATION[naif],parent=planetIds.get(parentId);
 const ref=plane===true?parent.spin.basis:plane?poleBasis(...plane):null;
 // For regular, tidally locked satellites the measured sidereal spin
 // is a closer fixed-plane angular speed than the rounded anomalistic period.
 const regular=spin&&naif!==609;
 const periodS=(ringRates[naif]?360/ringRates[naif]:regular?360/Math.abs(spin[3]):days)*DAY_S;
 const mu=gm===null?G_SI*1000*(4*Math.PI/3)*radiusM**3:gm*1e9;
 let frame=orbitFrame(node*RAD,inc*RAD,w*RAD,ref);
 // The Uranian equator uses the IAU north pole. Regular moons orbit
 // in the opposite direction when seen from that pole.
 if(parentId==='uranus'){
  const {p,q}=frame;
  frame=f({p,q:f(v(-q.x,-q.y,-q.z))});
 }
 const elements=f({e,i:inc*RAD,ma:ma*RAD,epoch:epoch*DAY_S,n:TAU/periodS,frame});
 return finish({id,naif,parentId,name,fr:moonNames[name]??name,type:'satellite',kind:'moon',
  radiusM,equatorialRadiusM:radiusM,mu,massEstimated:gm===null,orbitM:a*1000,solarDistanceM:parent.orbitM,
  eccentricity:e,inclination:elements.i,elements,periodS,rotationS:periodS});
});
const bodies=f([...primary,...minor,...satellites]);
const known=new Map([star,...bodies].map(b=>[b.id,b]));
export const SOLAR_SYSTEM=f({id:'sol',name:'Sol',star,bodies});
export const solarBody=id=>known.get(id)??null;
function lookup(body,seconds){
 const b=known.get(typeof body==='string'?body:body?.id);
 if(!b||!Number.isFinite(seconds))throw Error('Invalid Solar coordinates');
 return b;
}
function satelliteOffset(b,seconds){
 const offset=localOrbit(b,seconds);
 if(b.parentId==='pluto'&&b.id!=='charon'){
  const charon=known.get('charon');
  return sum(offset,localOrbit(charon,seconds),charon.mu/(known.get('pluto').mu+charon.mu));
 }
 return offset;
}
export function solarPosition(body,seconds=0){
 const b=lookup(body,seconds);
 if(b.kind==='moon')return sum(solarPosition(b.parentId,seconds),satelliteOffset(b,seconds));
 const position=localOrbit(b,seconds);
 if(b.id==='earth'||b.id==='pluto'){
  // These two fits describe a barycentre. Recover the planet's centre.
  const lunar=known.get(b.id==='earth'?'moon':'charon');
  return sum(position,localOrbit(lunar,seconds),-lunar.mu/(b.mu+lunar.mu));
 }
 return position;
}
export function solarVelocity(body,seconds=0){
 const b=lookup(body,seconds),a=solarPosition(b,seconds-.5),c=solarPosition(b,seconds+.5);
 return sum(c,a,-1);
}
export function solarOffset(body,seconds=0){
 const b=lookup(body,seconds);
 return b.kind==='moon'?satelliteOffset(b,seconds):solarPosition(b,seconds);
}
export function gravityAt(body,altitudeM=0){
 if(!body?.mu||!Number.isFinite(altitudeM)||altitudeM<=-body.radiusM)throw Error('Invalid gravity query');
 return body.mu/(body.radiusM+altitudeM)**2;
}
