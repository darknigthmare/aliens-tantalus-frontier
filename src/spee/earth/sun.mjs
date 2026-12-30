// V224 — Where the sun stands over a real place: declination of the day, hour angle of the longitude. Good to about a degree.
export function sunAt(lat,lon,date=new Date()){
 const start=Date.UTC(date.getUTCFullYear(),0,0),day=(date.getTime()-start)/864e5,g=2*Math.PI*(day-81)/365.24,eq=(9.87*Math.sin(2*g)-7.53*Math.cos(g)-1.5*Math.sin(g))/60,hour=((date.getUTCHours()+date.getUTCMinutes()/60+lon/15+eq)%24+24)%24;
 const dec=.40928*Math.sin(g),a=lat*Math.PI/180,H=(hour-12)*Math.PI/12,sin=Math.sin(a)*Math.sin(dec)+Math.cos(a)*Math.cos(dec)*Math.cos(H),e=-Math.cos(dec)*Math.sin(H),n=Math.sin(dec)*Math.cos(a)-Math.cos(dec)*Math.cos(H)*Math.sin(a);
 // Game axes: +z north, +x west.
 return {hour,elevation:Math.asin(Math.max(-1,Math.min(1,sin)))*180/Math.PI,dir:[-e,sin,n],winter:Math.sin(g)*lat<0};
}
// One steady weather per place and day.
export function weatherAt(lat,lon,date=new Date()){const d=Math.floor(date.getTime()/864e5),n=Math.sin(d*12.9898+Math.round(lat*2)*78.233+Math.round(lon*2)*37.719)*43758.5453,k=n-Math.floor(n),dry=Math.abs(lat)>14&&Math.abs(lat)<33;return k<(dry?.06:.24)?'rain':k<(dry?.2:.5)?'grey':'clear';}
