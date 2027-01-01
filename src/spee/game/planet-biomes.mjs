// V59 / PLN-03. Climate fields are evaluated on a unit direction, never
// on a tile or a longitude cell. Geology is a model, not an observed map.
import {sampleTerrain} from '../core/terrain.mjs';
import {terrainProfile,terrainFrame,terrainSample} from './planet-terrain.mjs';
import {atmosphereProfile} from './air-layers.mjs';
const {min,max,abs}=Math;
const sat=x=>max(0,min(1,x));
const ramp=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u);};
export const GEOSURVEY_VERSION=1;
export const fictionalGround=b=>(b.source==='ophir'||b.source==='procedural')&&
 !['earth','moon','mars'].includes(b.id)&&b.landable!==false&&!terrainProfile(b).revision;
export const REGIONS=Object.freeze({
 desert:['Désert minéral','Mineral desert'],ice:['Champ de glace','Ice field'],coast:['Estran','Tidal flat'],
 mountain:['Haute montagne','Alpine highland'],prairie:['Prairie','Grassland'],forest:['Forêt humide','Cloud forest'],
 tundra:['Toundra','Tundra'],ash:['Cendres volcaniques','Volcanic ash'],salt:['Salines','Salt flats'],
 sea:['Océan','Ocean'],vacuum:['Régolithe sans air','Airless regolith'],toxic:['Plaine corrosive','Corrosive plain'],
 impact:['Bassin d’impact','Impact basin'],gravel:['Steppe rocheuse','Rocky steppe']
});
const rockKinds=['basalt','silicate','oxide','sulfur','carbon','frost'];
export function mineralAt(weights,roll){
 let u=sat(roll);
 for(const k of rockKinds){u-=weights[k];if(u<=0)return k;}
 return rockKinds.at(-1);
}
export function localBiome(body,lat,lon){
 const profile=terrainProfile(body),axes=terrainFrame(lat,lon);
 const [x,y,z]=axes.up,a={},heightM=terrainSample(body,profile,x,y,z,a);
 const air=atmosphereProfile(body),pressure=air?.pressure??0,real=!!profile.revision;
 // Mean neutral illumination, with the same latitudinal and altitudinal
 // lapse as planetaryWeather. A passing storm cannot change the substrate.
 const high=max(0,heightM),polar=y*y;
 const temperatureK=max(12,(air?.temperature??(profile.ice?115:252))+11-35*polar-6.1*high/1000);
 const frozen=profile.ice?1:1-ramp(244,276,temperatureK);
 const iceCap=sat(frozen*(.12+.88*ramp(600,15000,pressure)));
 const water=sat(a.water||0),coast=profile.water?(1-water)*(1-ramp(12,178,high)):0;
 const wind=1-ramp(500,3400,high),arid=ramp(.1,.34,abs(y))*(1-ramp(.5,.71,abs(y)));
 // Reuse the relief channels where available. Imported elevation has no
 // soil observation, so its humidity falls back to the original 3D seed.
 const sample=sampleTerrain(profile.hash,[x,z,y],1);
 const wet=(a.moisture??sample.moisture)*.68+.21*sample.moisture+.12*wind-.16*arid+.28*coast;
 const moisture=sat(wet)*ramp(2000,31000,pressure);
 const sulfur=body.id==='venus'||body.id==='io'||body.atmosphere?.composition?.SO2>.04;
 const ash=body.sky==='ash'||body.id==='OR-17',salt=body.id==='OR-36';
 const heat=ramp(320,476,temperatureK),volcanic=sat((ash?.93:sulfur?.76:0)+heat*.7);
 const impactM=a.impactM??0,impact=ramp(18,156,abs(impactM));
 const family=body.sky==='rain'||['OR-12','OR-29','OR-41'].includes(body.id);
 const spontaneous=body.source==='procedural'&&profile.hash%7===0;
 const life=(family||spontaneous||body.id==='earth')&&!ash&&!sulfur&&!salt&&pressure>=31000;
 const growth=life?ramp(247,271,temperatureK)*(1-ramp(309,334,temperatureK))*
  ramp(.11,.6,moisture)*(1-heat)*(1-water)*(.36+.64*wind):0;
 const biome=water?'sea':profile.ice?'ice':sulfur||heat>.6?'toxic':ash?'ash':
  impact>.53?'impact':pressure<10?'vacuum':high>3350?'mountain':iceCap>.84?'ice':
  salt?'salt':coast>.42?'coast':growth>.6&&moisture>.57?'forest':growth>.24?'prairie':
  frozen>.4?'tundra':moisture<.29?'desert':'gravel';
 const proportions={
  basalt:.52+volcanic*3+impact*.84+(1-wind)*.74,
  silicate:.84+coast*2.9+sample.moisture*.57+(salt?2.45:0),
  oxide:.36+impact*1.41+(1-moisture)*.95+(body.id==='mars'?2.4:0),
  sulfur:.019+volcanic*2.12,
  carbon:.056+growth*1.37+moisture*.29,
  frost:frozen*(profile.ice?6.24:.12+iceCap*2.71)
 };
 const sum=Object.values(proportions).reduce((a,b)=>a+b,0);
 let dominant='basalt';
 for(const key of rockKinds)if(proportions[key]>proportions[dominant])dominant=key;
 for(const key of rockKinds)proportions[key]/=sum;
 return {biome,temperatureK,heightM,pressure,moisture,growth,impactM,proportions,dominant,
  provenance:real?'atlas':fictionalGround(body)?body.source:'estimate',version:GEOSURVEY_VERSION};
}
