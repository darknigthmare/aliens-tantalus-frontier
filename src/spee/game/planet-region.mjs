// First actual ground contact, never a camera view or a map click.
// A fixed local grid and a bounded mask over the rest of the sphere fit
// each landing log, even after a complete circumnavigation.
import {planetCell} from './planet-cells.mjs';
import {fictionalGround,REGIONS,localBiome} from './planet-biomes.mjs';
import {travelCheck} from './planet-domain.mjs';

const local=17,side=64,localCount=local*local,total=localCount+6*side*side;
const bits=30,words=Math.ceil(total/bits),limit=Math.pow(2,bits);
const idOf=n=>'area-'+n;

export function createRegionSurvey(s,domain){
 const {land,t}=domain,{home,body}=land;
 const width=Math.min(1500,body.radiusM*.008);
 const ledger=t.regions??=[];
 travelCheck(Array.isArray(ledger)&&ledger.length<=words&&
  ledger.every(n=>Number.isInteger(n)&&n>=0&&n<limit)&&
  (ledger.length<words||ledger.at(-1)<Math.pow(2,total%bits||bits)));
 let count=0,last=null;
 for(let n of ledger)for(;n;n&=n-1)count++;
 function address(p){
  const q=home.project({...p,altitudeM:home.floorM});
  const i=Math.floor(q.x/width+local*.5),j=Math.floor(q.z/width+local*.5);
  if(q.y>-body.radiusM&&Math.min(i,j)>=0&&Math.max(i,j)<local)return i+local*j;
  return localCount+planetCell(p,side);
 }
 function step(q){
  if(s.role==='ship'||s.rescue||s.role==='marine'&&!q.grounded)return;
  if(last&&last.shift===t.shift&&Math.hypot(last.x-q.x,last.z-q.z)<Math.min(18,width*.22))return;
  last={x:q.x,z:q.z,shift:t.shift};
  const p=domain.where(q),id=address(p),i=Math.floor(id/bits),mask=1<<(id%bits);
  if(ledger[i]&mask)return;
  while(ledger.length<=i)ledger.push(0);
  ledger[i]|=mask;count++;
  // No extra waypoint in the same sector as the ship. Older ground
  // fixes are removed only from this list, never from the survey mask.
  if(id===Math.floor(localCount/2))return;
  const [fr,en]=fictionalGround(body)?REGIONS[localBiome(body,p.lat,p.lon).biome]:['Reconnaissance','Survey'];
  const suffix=' · '+String(id+1).padStart(3,'0');
  const fixes=t.discoveries.filter(m=>m.id.startsWith('area-'));
  if(fixes.length>=12)t.discoveries.splice(t.discoveries.indexOf(fixes.at(-1)),1);
  if(t.discoveries.length<96)t.discoveries.unshift({id:idOf(id),kind:'survey',lat:p.lat,lon:p.lon,fr:fr+suffix,en:en+suffix});
 }
 return {step,address,get count(){return count;}};
}
