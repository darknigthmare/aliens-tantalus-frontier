// Catalogued positions belong to the destination. A separately surveyed
// parking place can change when more detailed Earth terrain becomes available.
import {GROUNDS,surveyId} from './survey.mjs';
import {OUTPOSTS} from './outposts.mjs';
import {CITIES} from './earth-data.mjs';
import {mapRevision,mapWater} from './planet-maps.mjs';
import {terrainHeight,terrainFrame,terrainCoordinates} from './planet-terrain.mjs';
import {evaluateLanding} from './planet-landing.mjs';
import {dot} from '../core/spatial.mjs';
import {rng} from './site.mjs';

const PI=Math.PI,DEG=PI/180,lock=Object.freeze;
const cache=new WeakMap(),empty=lock([]);
const rad=value=>Math.atan2(Math.sin(value*DEG),Math.cos(value*DEG));
// Game design coordinates. V201 and V204 define the world, structures
// and names, but do not assign geographic positions to these 24 places.
const regions={
 'OR-12':[56.8548428,74.2525621,'habitat','Silent Colony','Silent Colony','ch02-silent-colony'],
 'OR-17':[11.1711407,26.9820773,'habitat','Mine de Cendres','Cendres mine','ch04-cendres-mining'],
 'OR-22':[69.0261625,13.1871087,'relay','Borealis · antenne au sol','Borealis · ground station','ch05-borealis-relay'],
 'OR-29':[-43.6926278,76.794153,'observatory','Observatoire de Pelagis','Pelagis field station','E04'],
 'OR-36':[7.2345017,-85.1329222,'observatory','Silene · vigie de la ruche','Silene · hive lookout','ch08-solstice-hive'],
 'OR-41':[18.0649177,109.91289,'habitat','Solstice · première parcelle','Solstice · first plot','ch09-solstice-outpost']
};
const districts=[[120,180],[-175,274],[-265,-153],[261,330],[-303,76]];
// ASU LROC featured-site map centres, east longitude, degrees.
const moon=[
 [11,.67416,23.47314],[12,-3.0128,336.5781],[14,-3.64589,342.52806],
 [15,26.13239,3.6333],[16,-8.9734,15.5011],[17,20.1911,30.7723]
];
// Approximate historical landing positions, not the rovers' current locations.
const mars=[
 ['Viking 1',22.697,-48.222],['Viking 2',48.269,-225.990],['Pathfinder',19.33,-33.55],
 ['Spirit',-14.5718,175.4785],['Opportunity',-1.9462,354.4734],['Phoenix',68.22,-125.7],
 ['Curiosity',-4.5895,137.4417],['InSight',4.5024,135.6234],['Perseverance',18.4457,77.4508],
 ['Tianwen-1',25.1,109.9]
];
function position(body,frame,x,z){
 const p=frame.up.map((v,i)=>v*body.radiusM+x*frame.west[i]+z*frame.north[i]);
 const {lat,lon}=terrainCoordinates(body,p);
 return {lat,lon};
}
function berth(body,q){
 const source=terrainFrame(q.lat,q.lon);
 let walkOnly=null;
 // Start south of the facility, facing it. Search more distant shore
 // approaches only when a coarse DEM classifies the city itself as sea.
 for(const distance of [54,84,156,350,770,1650,3150,5150]){
  if(distance>body.radiusM*.055)break;
  for(let i=0;i<8;i++){
   const yaw=[0,1,-1,2,-2,3,-3,4][i]*PI/4;
   const p=position(body,source,-distance*Math.sin(yaw),-distance*Math.cos(yaw));
   if(body.id==='earth'&&mapWater(body,p.lat,p.lon))continue;
   if(body.kind==='ocean'&&terrainHeight(body,p.lat,p.lon)<=0)continue;
   const b=terrainFrame(p.lat,p.lon);
   p.yaw=Math.atan2(dot(source.up,b.west),dot(source.up,b.north));
   const a=evaluateLanding(body,p.lat,p.lon,p.yaw);
   if(!a.ok)continue;
   const pad=lock({...p,distanceM:distance,apcReady:a.apcReady,groundM:a.groundM});
   if(pad.apcReady)return pad;
   walkOnly??=pad;
  }
  if(walkOnly&&distance>=156)return walkOnly;
 }
 return walkOnly;
}
function marker(body,data){
 let revision=-1,result=null;
 const q={yaw:0,major:false,...data,bodyId:body.id};
 Object.defineProperty(q,'landing',{enumerable:true,get(){
  const stamp=mapRevision(body);
  if(stamp!==revision){result=berth(body,q);revision=stamp;}
  return result;
 }});
 return lock(q);
}
function ophir(body){
 const id=body.id,[a,b,kind,fr,en,missionId]=regions[id],lat=a*DEG,lon=b*DEG;
 const basis=terrainFrame(lat,lon),source='ophir';
 const rows=[marker(body,{id:'ophir:'+id,lat,lon,kind,fr,en,missionId,source,major:true})];
 const fort=OUTPOSTS.find(o=>o.worldId===id);
 if(fort)rows.push(marker(body,{id:'fort:'+fort.id,...position(body,basis,...districts[4]),kind:'fort',
  fr:fort.fr,en:fort.en,fortId:fort.id,source,major:true}));
 for(const [i,g] of GROUNDS[id].entries()){
  const key=surveyId(id,i);
  rows.push(marker(body,{id:key,missionId:key,...position(body,basis,...districts[i]),kind:'survey',source,
   fr:g.fr,en:g.en,landmarkId:id+':'+i,findFr:g.findFr,findEn:g.findEn}));
 }
 return rows;
}
function heritage(body){
 return (body.id==='moon'?moon:mars).map(([name,a,b],i)=>{
  const title=body.id==='moon'?'Apollo '+name:name;
  return marker(body,{id:body.id+':'+title.toLowerCase().replaceAll(' ','-'),lat:a*DEG,lon:rad(b),
   kind:'heritage',fr:title,en:title,source:body.id==='moon'?'lroc':'mars-landing',major:i===0||title==='Perseverance'});
 });
}
function remote(body){
 const r=rng('survey-posts-1/'+(body.seed??body.id));
 if(body.source!=='procedural'||body.radiusM<160000||r()>=.032)return empty;
 const kind=['relay','wreck','observatory'][Math.floor(r()*3)];
 const words={relay:['Relais isolé','Remote relay'],wreck:['Épave de navette','Shuttle wreck'],observatory:['Station de mesure','Field station']};
 const [fr,en]=words[kind];
 for(let i=0;i<24;i++){
  const lat=Math.asin(r()*1.8-.9),lon=(r()*2-1)*PI;
  if(body.kind==='ocean'&&terrainHeight(body,lat,lon)<=0)continue;
  return [marker(body,{id:'site:'+body.id+':'+kind,lat,lon,kind,fr,en,major:true,source:'procedural'})];
 }
 return empty;
}
export function outposts(body){
 if(!body?.id||!Number.isFinite(body.radiusM)||body.landable===false||['star','gas','gas_giant'].includes(body.kind))return empty;
 const old=cache.get(body);if(old)return old;
 let list;
 if(Object.hasOwn(regions,body.id))list=ophir(body);
 else if(body.id==='earth')list=CITIES.map(([fr,en,a,b],i)=>marker(body,{id:'earth:city:'+i,fr,en,lat:a*DEG,lon:b*DEG,
  kind:'city',major:i<24,source:'natural-earth'}));
 else if(['moon','mars'].includes(body.id))list=heritage(body);
 else if(body.archiveSites?.length)list=body.archiveSites.map(site=>marker(body,site));
 else list=remote(body);
 cache.set(body,lock(list));return list;
}

// Local projection is cheap enough for the final descent and for the
// installation loader. Never touch another city's lazy landing getter here.
export function nearbyOutposts(body,lat,lon,radius){
 const frame=terrainFrame(lat,lon),result=[],r=body.radiusM;
 for(const marker of outposts(body)){
  if(Math.abs(marker.lat-lat)*r>radius*1.52)continue;
  const normal=terrainFrame(marker.lat,marker.lon).up;
  if(dot(normal,frame.up)<=0)continue;
  const west=dot(normal,frame.west),north=dot(normal,frame.north);
  if(Math.hypot(west,north)*r>radius*1.32)continue;
  const heightM=terrainHeight(body,marker.lat,marker.lon),x=west*(r+heightM),z=north*(r+heightM),distance=Math.hypot(x,z);
  if(distance<=radius)result.push({marker,x,z,heightM,distance});
 }
 return result.sort((a,b)=>a.distance-b.distance);
}
