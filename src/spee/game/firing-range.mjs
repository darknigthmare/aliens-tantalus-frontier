import {createUscmArsenalLoadout} from '../core/arsenal-1to1.mjs';
import {armProfile,ARMORY} from '../core/armory.mjs';
import {equipmentIssue} from './ballistic-plates.mjs';
import {courseMission,ISSUE} from './range-course.mjs';
import {drillSpec} from './encounter-profiles.mjs';
import {encounterMission} from './encounter-drill.mjs';
import {TRAINING} from './catalog.mjs';
import {kitPerks} from './wardrobe.mjs';
export const RANGE=Object.freeze({...TRAINING[0],id:'training-arsenal',fr:'Pas de tir C-02',en:'Firing lane C-02',
 briefFr:'Six cibles, de 4 à 40 m. Réserve au marquage de sortie. Échap pour revenir à l’établi.',
 briefEn:'Six targets, 4 to 40 m. Resupply at the exit. Esc returns you to the bench.',
 stages:['range'],objectives:[{id:'range',stage:'range',type:'clear',fr:'Abattre les six cibles',en:'Knock down all six targets',count:6,enemy:'merc'}]});
// The only way into the course copies the chosen weapon into a separate loadout.
// Zero career slots, no requisitions, no XP, no checkpoints returned to the source career.
export function loanGun(id,config=null,{crossover=false}={}){
 const p=armProfile(id);
 if(!p||p.avp&&!crossover)throw Error('Unavailable loan weapon');
 const gun=createUscmArsenalLoadout();
 gun.equipWeapon(id);
 for(const m of Object.values(config?.parts??{}))gun.install(id,m,{trial:true});
 gun.fill(id,6);
 if(config?.finish)gun.paint(id,config.finish);
 return gun;
}
export function rangeOptions(weapon,wardrobe,exercise='line'){
 const contact=drillSpec(exercise),mission=contact?encounterMission(RANGE,contact):courseMission(RANGE,exercise);
 const copy=createUscmArsenalLoadout(weapon.checkpoint());
 const tools=[];
 if(exercise==='recovery')for(const n of ISSUE){
  const id=ARMORY.find(p=>p.base===n&&!p.finish).id;
  tools.push(id);copy.fill(id,2);
 }
 const kit=copy.checkpoint(),id=kit.activeWeapon;
 if(contact&&armProfile(id)?.avp)throw Error('Use an ordinary practice weapon for contact exercises');
 kit.carriedWeapons=[...new Set([id,...tools,'m4a3_service_pistol',...(weapon.mods.paired||armProfile(id).base===266?['m240_incinerator']:[])])];
 if(armProfile(id).kind==='sentry')kit.carriedWeapons.push('m41a_pulse_rifle');
 return {mission,arsenal:kit,turret:false,seed:2179,squad:[],perks:{...kitPerks(wardrobe),equipment:equipmentIssue(wardrobe)},difficulty:1};
}
