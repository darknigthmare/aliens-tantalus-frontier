// A world may contain hundreds of cities. Physical walls belong only to
// this tangent window. Visited terminals keep a compact register by marker.
import {createFoundations} from './planet-foundations.mjs';
import {outposts} from './planet-outposts.mjs';
import {serviceAccess} from './planet-overland.mjs';
import {travelCheck} from './planet-domain.mjs';
const enclosed=new Set(['city','habitat','fort','relay','observatory']);

export function surfaceRegistry(s,domain){
 const {land,t}=domain;
 const limit=Math.max(96,Math.min(6000,Math.floor(land.body.radiusM*.075)));
 const original=createFoundations({...land,sample:land.home.sample},land.home.center,limit);
 const markers=outposts(land.body),catalog=new Map(markers.map(q=>[q.id,q]));
 const track=serviceAccess(land,markers,t.tracks);
 const permanent=new Set(original.sites.map(q=>q.marker.id));travelCheck(t.visited.every(id=>catalog.has(id)));
 const sites=[],registry=[];
 let area=original;
 function activate(){
  const f=land.current;
  // A post can be seen farther than active ballistics and scatter.
  // Leave over 150 m of empty separation between the two chart bounds.
  const sight=domain.radius+Math.min(320,land.body.radiusM*.03);
  area=land.away?createFoundations(land,f.center,sight,f):original;
  sites.length=0;registry.length=0;
  sites.push(...area.sites);
  const known=new Set(sites.map(q=>q.marker.id));
  const records=s.facilities?.records;
  travelCheck(!records||Array.isArray(records)&&records.length<=catalog.size);
  for(const record of records??[]){
   if(known.has(record?.id))continue;
   const marker=catalog.get(record?.id);
   travelCheck(marker&&(permanent.has(record.id)||t.visited.includes(record.id)));
   registry.push({marker,inactive:true,hall:enclosed.has(marker.kind),x:0,z:0,y:-24000,leaves:[],contacts:[]});
  }
  registry.push(...sites);
  for(const id of known)if(!permanent.has(id)&&!t.visited.includes(id))t.visited.push(id);
 }
 activate();
 const where=x=>land.frame(x)===land.home?original:area;
 return {sites,registry,activate,track,
  get boxes(){return area.boxes;},
  reserved:(x,z,r)=>where(x).reserved(x,z,r)||!!track&&r>=8&&track.clear(land.sample(x,z),r),
  homeReserved:original.reserved,
  floor:(x,z,a)=>where(x).floor(x,z,a),
  dry:(x,z)=>where(x).dry(x,z)};
}
