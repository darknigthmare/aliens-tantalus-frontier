// V223 — The Solar System: the real Earth, seen from orbit, shared between five companies, and any point of it as a landing place.
import {WORLDS} from './catalog.mjs';
import {NATIONS,GRID,CITIES} from './earth-data.mjs';
const f=Object.freeze,TAU=Math.PI*2,RAD=Math.PI/180;
export const SOL='SOL',SOL_DAYS=12;
export const SOL_WORLD=f({fr:'Terre, Système solaire',en:'Earth, Solar System',color:0x4f86c6,x:0,y:0,sky:'blue'});
// Colours are ours. Index 0 is nobody's: Antarctica and the open sea.
export const BLOCS=f({none:f({fr:'Hors concession',en:'Unclaimed',color:0x8d9698}),wy:f({fr:'Weyland-Yutani',en:'Weyland-Yutani',color:0xe0b43a}),prodigy:f({fr:'Prodigy',en:'Prodigy',color:0x49b6a6}),threshold:f({fr:'Threshold',en:'Threshold',color:0x7f8fe0}),lynch:f({fr:'Lynch',en:'Lynch',color:0xd0603f}),dynamic:f({fr:'Dynamic',en:'Dynamic',color:0xb873c4})});
const IDS=Object.keys(BLOCS);let grid=null;
function cells(){if(!grid){grid=new Uint8Array(720*360);let at=0;for(let i=0;i<GRID.length;i+=4){const n=parseInt(GRID.slice(i,i+2),36),k=parseInt(GRID.slice(i+2,i+4),36);grid.fill(n,at,at+k);at+=k;}}return grid;}
export const worldOf=id=>id===SOL?SOL_WORLD:WORLDS[id];
export const wrapLon=v=>((v+180)%360+360)%360-180;
const cell=(lat,lon)=>cells()[Math.min(359,Math.max(0,Math.floor((90-lat)*2)))*720+Math.floor((wrapLon(lon)+180)*2)%720];
// The country under a point; a coast half a cell away still counts as land.
function nation(lat,lon){let n=cell(lat,lon);for(let i=0;!n&&i<8;i++)n=cell(lat+Math.cos(i*TAU/8)*.5,lon+Math.sin(i*TAU/8)*.5);return n;}
export function kilometres(a,b){const s=Math.sin((b.lat-a.lat)*RAD/2)**2+Math.cos(a.lat*RAD)*Math.cos(b.lat*RAD)*Math.sin((b.lon-a.lon)*RAD/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(s)));}
export function placeAt(lat,lon,{snap=0}={}){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90)throw Error('Invalid place');lon=wrapLon(lon);let best=null,km=1e9;for(const c of CITIES){const d=kilometres({lat,lon},{lat:c[2],lon:c[3]});if(d<km){km=d;best=c;}}
 if(km<=snap){lat=best[2];lon=best[3];km=0;}const n=nation(lat,lon)||(km<30?nation(best[2],best[3]):0),q=NATIONS[n];
 return {lat,lon,land:n>0,bloc:IDS[q[2]],nation:{fr:q[0],en:q[1]},city:km<400?{fr:best[0],en:best[1]}:null,km:Math.round(km)};
}
// Unit vectors on the globe: +z is Greenwich, +y the north pole, east to the right of whoever looks from outside.
export const toVector=(lat,lon)=>{const c=Math.cos(lat*RAD);return [c*Math.sin(lon*RAD),Math.sin(lat*RAD),c*Math.cos(lon*RAD)];};
export const toPlace=([x,y,z])=>({lat:Math.asin(Math.max(-1,Math.min(1,y)))/RAD,lon:Math.atan2(x,z)/RAD});
// It stands with Greenwich toward the bridge doors: Europe and Africa first.
export const GLOBE=f({y:1.62,r:.62,tilt:.6});
// Where a line of sight meets the globe over the table, or null.
export function aimGlobe(o,d,centre){const v=[o[0]-centre[0],o[1]-centre[1],o[2]-centre[2]],b=v[0]*d[0]+v[1]*d[1]+v[2]*d[2],c=v[0]**2+v[1]**2+v[2]**2-GLOBE.r**2,q=b*b-c;if(q<0||c<=0)return null;const t=-b-Math.sqrt(q);if(t<=0)return null;const p=v.map((k,i)=>(k+d[i]*t)/GLOBE.r);return {t,p,...toPlace([-p[0],p[1]*Math.cos(GLOBE.tilt)-p[2]*Math.sin(GLOBE.tilt),-p[1]*Math.sin(GLOBE.tilt)-p[2]*Math.cos(GLOBE.tilt)])};}
// What a crew calls the point it aims at: the town when one is near, the country otherwise.
export const pointName=p=>p.city&&p.km<=90?p.city:p.nation;
