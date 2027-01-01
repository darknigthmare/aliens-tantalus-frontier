// Stars within 100 ly, with the same heliocentric ecliptic axes as Sol.
// Public catalogue keys and the per-field literature references travel
// with each object. This module has no network or renderer dependency.
import {LIGHT_YEAR} from '../core/spatial.mjs';
import {OBSERVATIONS,REFERENCES} from './nearby-observations.mjs';

const f=Object.freeze,rad=Math.PI/180,AU=149597870700,G=6.67430e-11;
const parsecLy=648000/Math.PI*AU/LIGHT_YEAR;
const solarMass=1.3271244004127942e20/G,solarRadius=695700000;
const earthMass=398600.43550702266e9/G,earthRadius=6378100;
const obliquity=84381.412/3600*rad,c=Math.cos(obliquity),s=Math.sin(obliquity);

// Right ascension and declination in radians, distance in light-years.
// The cyclic relabelling keeps +Z on the vernal equinox and +Y north.
export function stellarCoordinates(ra,dec,distanceLy){
 if(![ra,dec,distanceLy].every(Number.isFinite)||Math.abs(dec)>Math.PI/2||distanceLy<0)
  throw Error('Invalid stellar coordinates');
 const plane=distanceLy*Math.cos(dec),v=plane*Math.sin(ra),w=distanceLy*Math.sin(dec);
 return {x:v*c+w*s,y:w*c-v*s,z:plane*Math.cos(ra)};
}
function references(keys,indices){
 const source={};
 for(let i=0;i<keys.length;i++){
  const n=indices[i];
  source[keys[i]]=n===-1?'derived':n===-2?null:REFERENCES[n];
 }
 return f(source);
}
function planet(star,row){
 const [catalogName,au,period,e,mass,radius,massMethod,year,refs]=row;
 const suffix=catalogName.split(' ').at(-1),id=star.id+'-'+suffix.toLowerCase();
 const estimates=[],minimumMass=massMethod==='Msini';
 if(minimumMass||massMethod==='M-R relationship'||refs[3]===-1)estimates.push('massKg');
 if(refs[4]===-1)estimates.push('radiusM');
 if(refs[0]===-1)estimates.push('orbitM');
 if(refs[1]===-1)estimates.push('periodS');
 if(e==null||refs[2]===-1)estimates.push('eccentricity');
 const massKg=mass*earthMass,radiusM=radius*earthRadius;
 return f({id,parentId:star.id,name:star.name+' '+suffix,en:star.en+' '+suffix,fr:star.fr+' '+suffix,catalogName,
  radiusM,massKg,gravity:G*massKg/radiusM**2,orbitM:au*AU,periodS:period*86400,eccentricity:e??0,
  massMethod,minimumMass,discoveryYear:year,estimates:f(estimates),sourceRef:'NEA13/'+catalogName,
  sourceRefs:references(['orbitM','periodS','eccentricity','massKg','radiusM'],refs)});
}
function star([row,planets]){
 const [id,name,fr,raDeg,decDeg,parallaxMas,mass,radius,temperatureK,spectralType,table,catalogName,refs]=row;
 const distanceLy=1000*parsecLy/parallaxMas,ra=raDeg*rad,dec=decDeg*rad;
 const sourceRefs=references(['parallaxMas','temperatureK','massKg','radiusM'],refs),estimates=[];
 if(table==='NEA39'||sourceRefs.massKg==='PM13'||sourceRefs.massKg==='estimated')estimates.push('massKg');
 if(table==='NEA39'||['derived','estimated','PM13'].includes(sourceRefs.radiusM)||
   ['procyon','altair','vega'].includes(id))estimates.push('radiusM');
 if(id==='altair'||['estimated','PM13'].includes(sourceRefs.temperatureK))estimates.push('temperatureK');
 if(id==='bl-ceti'||id==='uv-ceti')estimates.push('parallaxMas');
 const out={id,name,en:name,fr:fr??name,catalogName,...stellarCoordinates(ra,dec,distanceLy),distanceLy,ra,dec,parallaxMas,
  temperatureK,spectralType,radiusM:radius*solarRadius,massKg:mass*solarMass,sourceRef:table+'/'+catalogName,
  sourceRefs,estimates:f(estimates)};
 out.planets=f(planets.map(p=>planet(out,p)));
 return f(out);
}
export const NEARBY_STARS=f(OBSERVATIONS.map(star));
const known=new Map(NEARBY_STARS.map(s=>[s.id,s]));
export const nearbyStar=id=>known.get(id)??null;
