// A ground bearing is a compass cue. No new landing site, cost or
// alteration of the flight corridor comes from moving this mark.
import {measureSurface} from '../../src/spee/game/flight-corridor.mjs';
import {asName,distance,heading} from './navigation-labels.mjs';

const PI=Math.PI,TAU=PI*2;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const tracked=['apc','crew','weapon','tool'];
const kinds=['ship','apc','crew','weapon','tool','beacon','route','survey'];
const point=o=>o&&Number.isFinite(o.lat)&&Math.abs(o.lat)<=PI/2&&Number.isFinite(o.lon);
export function surveyed(site){
 if(!site?.landmarks)return [];
 const seen=new Set(),results=[];
 for(const a of site.landmarks(true)){
  if(!point(a)||!kinds.includes(a.kind)||typeof a.id!=='string')continue;
  const key=a.kind+'/'+a.id;
  if(seen.has(key))continue;
  seen.add(key);
  results.push({...a,lon:wrap(a.lon)});
 }
 return results.sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind)).slice(0,128);
}
export function localCourse(body,observer,to){
 // Fit both endpoints across the nearest meridian. On a near-polar track
 // the longitude span, not just the great-circle distance, sets the scale.
 const d=wrap(to.lon-observer.lon),lat=(observer.lat+to.lat)*.5;
 const x=Math.abs(d),y=2*Math.abs(to.lat-observer.lat);
 const frame=Math.max(x,y,1350/body.radiusM);
 return {lat,lon:wrap(observer.lon+d/2),zoom:Math.max(1,Math.min(131072,TAU*.68/frame))};
}
export function groundCue(destination,yaw,fr){
 if(!destination||![destination.yaw,destination.distance,yaw].every(Number.isFinite))return '';
 const delta=wrap(destination.yaw-yaw);
 const icon=['↑','↖','←','↙','↓','↘','→','↗'][(8+Math.round(delta*8/TAU))%8];
 const label=asName(destination,fr),tag=label.length>25?label.slice(0,24)+'…':label;
 return destination.arrived?'✓  '+tag+'  ·  '+(fr?'Arrivé':'Arrived'):
  icon+'  '+heading(destination.yaw)+'  ·  '+distance(destination.distance,fr)+'  ·  '+tag;
}
export function surfaceEntries(marks,body,observer,fr){
 return marks.map(item=>{
  const d=measureSurface(body,observer,item);
  return {id:'ground/'+item.kind+'/'+item.id,name:asName(item,fr),
   detail:heading(d.bearing)+' · '+distance(d.distanceM,fr),search:item.fr+' '+item.en,item,ground:true};
 });
}
export function waypoint(q,marker){
 const point={lat:q.lat,lon:q.lon};
 if(marker)for(const k of ['id','fr','en'])if(typeof marker[k]==='string')point[k]=marker[k];
 if(tracked.includes(marker?.kind))point.track=marker.id;
 if(marker?.kind==='route'&&marker.track)point.track=marker.track;
 return point;
}
