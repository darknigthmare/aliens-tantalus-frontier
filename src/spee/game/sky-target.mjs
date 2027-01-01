// The cursor sees the first disc in front of it. A very small planet can
// also be selected by its marker, unless another disc occludes the body.
import {dot,sub,add,mul,unit,norm,angle,geography,globalDirection,polar,V} from './orbital-mechanics.mjs';
export function skyTarget(f,ray,stars,threshold=.018){
 if(!f?.objects?.length||f.traveling)return null;
 const direction=unit(ray),eye=f.eyeOffset??V();
 let near=null,marker=null;
 for(const object of f.objects){
  const u=sub(object.vector,eye),r=object.body.radiusM;
  const along=dot(direction,u);
  if(along<=0)continue;
  const miss=norm(sub(u,mul(direction,along)));
  if(miss>r){
   const angular=angle(direction,u);
   if(angular<threshold&&angular<(marker?.angle??Infinity))marker={body:object.body,distanceM:norm(u),angle:angular};
   continue;
  }
  const d=along-Math.sqrt(Math.max(0,(r-miss)*(r+miss)));
  if(d<0||d>=(near?.distanceM??Infinity))continue;
  const here=f.body.id===object.body.id;
  const radial=unit(sub(mul(direction,d),u));
  const point=here?polar(globalDirection(geography(f.lat,f.lon),radial)):null;
  near={body:object.body,here,point,distanceM:d,angle:0};
 }
 if(near)return near;
 const star=stars?.closest(direction,.075);
 if(star&&(!marker||star.angle<marker.angle))return {star:star.point,distanceLy:star.distanceLy,angle:star.angle};
 return marker;
}
