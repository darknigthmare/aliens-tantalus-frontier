import {createClock,schedule,advanceWorld} from './world-clock.mjs';
import {createEconomy,economyReducer} from './economy.mjs';
import {createSquad,recruit,issueOrder} from './squad.mjs';
import {createHive,stepHive} from './hive.mjs';
import {createAtlas,planRoute,beginTransit,advanceTransit} from './atlas.mjs';
export function createOperation(){
 const atlas=createAtlas([{id:'base',provenance:'original'},{id:'colony',provenance:'original'}],[{a:'base',b:'colony',lightYears:2}]);
 const ship=beginTransit({systemId:'base',fuel:10},planRoute(atlas,'base','colony'));
 const squad=recruit(createSquad('alpha'),{id:'marine-1',name:'Marine'});
 const hive=createHive('h',['colony']);hive.sites[0].egg=1;hive.sites[0].availableHosts=2;
 let s=createClock({ship,squad,hive,economies:{base:createEconomy({ore:4})},phase:'transit'});
 for(let tick=1;tick<=2;tick++)s=schedule(s,{id:'day-'+tick,type:'day',tick});
 return schedule(s,{id:'production-1',type:'production',tick:1,payload:{site:'base',recipe:{inputs:{ore:2},outputs:{metal:1}},batches:1}});
}
export function advanceOperation(s,ticks){return advanceWorld(s,ticks,{production:economyReducer,day:w=>{const ship=advanceTransit(w.ship,1).ship;return {...w,ship,hive:stepHive(w.hive),phase:ship.transit?'transit':'orbit'};}});}
export function deployOperation(s){if(s.world.phase!=='orbit')throw Error('Not in orbit');return {...s,world:{...s.world,phase:'surface',squad:issueOrder(s.world.squad,'follow')}};}
export function extractOperation(s){if(s.world.phase!=='surface')throw Error('Not deployed');return {...s,world:{...s.world,phase:'extracted',squad:issueOrder(s.world.squad,'hold')}};}
