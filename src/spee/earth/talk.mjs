// V225 — What someone of the street says, from who they are, where they stand, the hour, the weather and what just happened. Keys of the text table.
import {luck} from './zone.mjs';
const run=(p,n)=>Array.from({length:n},(_,i)=>p+(i+1));
export const LINES=Object.freeze({fear:run('el_f',3),guard:run('el_g',5),guardRain:['el_g6'],guardNight:['el_g7'],child:run('el_k',4),sit:run('el_t',4),work:run('el_w',4),rain:run('el_r',3),night:run('el_n',3),morning:['el_m1','el_m2'],water:run('el_p',4),rail:run('el_a',3),alpine:run('el_h',3),street:run('el_s',6),
 wy:run('el_wy',2),prodigy:run('el_pr',2),threshold:run('el_th',2),lynch:run('el_ly',2),dynamic:run('el_dy',2),none:run('el_no',2),tower:['el_c1','el_c2'],ride:['el_v1','el_v2']});
export function placeOf(zone,x,z){const water=(()=>{for(let a=0;a<6.28;a+=.785)for(const d of [12,30,55])if(zone.wetAt(x+Math.sin(a)*d,z+Math.cos(a)*d))return true;return false;})(),rail=(zone.rails??[]).some(r=>!r.bridge&&r.pts.some(p=>Math.abs(p[0]-x)<45&&Math.abs(p[1]-z)<45));return{water,rail,alpine:zone.region==='alpine'||zone.altitude>900,tower:(zone.century?.towers??[]).some(t=>Math.hypot(t.x-x,t.z-z)<420)};}
// The next line of this person: what matters most first, then round, never twice in a row.
export function lineFor(zone,npc,{hour=12,weather='clear',ride=false}={}){
 const wet=weather==='rain'||weather==='storm',night=hour>=21.5||hour<5.5;npc.said=(npc.said??-1)+1;const from=k=>LINES[k];
 if(npc.fear>0)return LINES.fear[npc.said%3];let sets;
 if(npc.outfit)sets=[wet&&'guardRain',night&&'guardNight','guard'];else if(npc.child)sets=['child'];
 else{const p=placeOf(zone,npc.x,npc.z);sets=[wet&&'rain',npc.mode==='sit'&&'sit',npc.mode==='work'&&'work',night&&'night',hour>=5.5&&hour<9.5&&'morning',ride&&'ride',p.water&&'water',p.rail&&'rail',p.alpine&&'alpine',zone.bloc??'none',p.tower&&'tower','street'];}
 const live=sets.filter(Boolean),start=Math.floor(luck(npc.who?.id??npc.i,Math.round(npc.x),23)*97);npc.told??=new Set();
 for(let k=0;k<live.length*6;k++){const list=from(live[(npc.said+k)%live.length]),key=list[(start+Math.floor((npc.said+k)/live.length))%list.length];if(!npc.told.has(key)){npc.told.add(key);return key;}}npc.told.clear();return from(live.at(-1))[start%from(live.at(-1)).length];
}
