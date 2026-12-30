import {produce} from './economy.mjs';
export function createBase(id,economy){if(typeof id!=='string'||!id)throw Error('Invalid base');return {id,economy:structuredClone(economy),buildings:[]};}
export function placeBuilding(s,profile,{id,x,y}){
 if(typeof id!=='string'||!id||s.buildings.some(b=>b.id===id)||![x,y,profile.width,profile.height].every(Number.isSafeInteger)||profile.width<1||profile.height<1||!Number.isSafeInteger(x+profile.width)||!Number.isSafeInteger(y+profile.height)||typeof profile.id!=='string'||!profile.id||!Number.isFinite(profile.power)||!profile.cost||typeof profile.cost!=='object')throw Error('Invalid building');
 const b={id,profileId:profile.id,x,y,width:profile.width,height:profile.height,power:profile.power,enabled:true};
 if(s.buildings.some(a=>b.x<a.x+a.width&&b.x+b.width>a.x&&b.y<a.y+a.height&&b.y+b.height>a.y))throw Error('Occupied plot');
 return {...s,economy:produce(s.economy,{inputs:profile.cost}),buildings:[...s.buildings,b]};
}
export function setBuildingEnabled(s,id,enabled){if(!s.buildings.some(b=>b.id===id)||typeof enabled!=='boolean')throw Error('Invalid building');return {...s,buildings:s.buildings.map(b=>b.id===id?{...b,enabled}:b)};}
export function powerBudget(s){let supply=0,demand=0;for(const b of s.buildings){if(!b.enabled)continue;if(b.power>=0)supply+=b.power;else demand-=b.power;}return {supply,demand,surplus:supply-demand,adequate:supply>=demand};}
export function removeBuilding(s,id){if(!s.buildings.some(b=>b.id===id))throw Error('Unknown building');return {...s,buildings:s.buildings.filter(b=>b.id!==id)};}
