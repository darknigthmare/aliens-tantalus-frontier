// Persistent Colonial Population (RTS <-> FPS shared roster) with protected families, shift routines, maintenance synthetics & labor grievances (V104/V156/V186).
import {GRID_UNIT_M,getStructureProfile} from './citybuilder-catalog.mjs';
import {COLONY_JURISDICTIONS} from './frontier-war.mjs';

export const COLONIST_ROUTINES=Object.freeze(['work_shift','mess_hall','infirmary','quarters_rest']);

const INITIAL_CITIZENS=Object.freeze([
 {id:'cit-morales',name:'Esteban Morales',role:'administrator',familyId:'fam-morales',isChild:false,nonCombatant:true,synthetic:false,morale:78},
 {id:'cit-elena',name:'Elena Morales',role:'hydroponics',familyId:'fam-morales',isChild:false,nonCombatant:true,synthetic:false,morale:76},
 {id:'cit-leo',name:'Léo Morales',role:'child_family',familyId:'fam-morales',isChild:true,nonCombatant:true,synthetic:false,morale:84},
 {id:'cit-kovacs',name:'Marek Kovacs',role:'miner_tech',familyId:'fam-kovacs',isChild:false,nonCombatant:false,synthetic:false,morale:68},
 {id:'cit-amara',name:'Dr. Amara Diallo',role:'medic',familyId:'fam-diallo',isChild:false,nonCombatant:true,synthetic:false,morale:82},
 {id:'syn-maint-04',name:'SEEGSON-M04',role:'maintenance_synth',familyId:null,isChild:false,nonCombatant:true,synthetic:true,nonHost:true,morale:100}
]);

function anchorForCategory(colony,categories){
 for(const s of colony?.structures??[]){
  const p=getStructureProfile(s.profileId);
  if(p&&categories.includes(p.category)){
   return [(s.gx+p.cellsW/2)*GRID_UNIT_M,(s.gz+p.cellsD/2)*GRID_UNIT_M];
  }
 }
 return [0,0];
}

export function createColonyPopulationSession(checkpoint=null){
 let hour=8;
 let jurisdiction='independent_free';
 let grievanceLevel=15;
 let strikeActive=false;
 let citizens=INITIAL_CITIZENS.map((c,i)=>({...c,routine:'work_shift',x:(i-2.5)*2.4,z:4+i*1.2}));

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!Array.isArray(checkpoint.citizens))throw Error('Invalid colony population checkpoint');
  hour=checkpoint.hour??8;
  jurisdiction=COLONY_JURISDICTIONS.includes(checkpoint.jurisdiction)?checkpoint.jurisdiction:'independent_free';
  grievanceLevel=checkpoint.grievanceLevel??15;
  strikeActive=Boolean(checkpoint.strikeActive);
  citizens=structuredClone(checkpoint.citizens);
 }

 return {
  get state(){
   return {
    hour,jurisdiction,grievanceLevel,strikeActive,
    citizenCount:citizens.length,
    protectedChildrenCount:citizens.filter(c=>c.isChild&&c.nonCombatant).length,
    syntheticCount:citizens.filter(c=>c.synthetic&&c.nonHost).length,
    citizens:structuredClone(citizens)
   };
  },
  syncJurisdiction(nextJurisdiction){
   if(!COLONY_JURISDICTIONS.includes(nextJurisdiction))throw Error('Invalid jurisdiction: '+nextJurisdiction);
   jurisdiction=nextJurisdiction;
   if(jurisdiction==='wy_concession'){grievanceLevel=Math.min(100,grievanceLevel+28);}
   else if(jurisdiction==='seegson_budget'){grievanceLevel=Math.min(100,grievanceLevel+16);}
   else if(jurisdiction==='independent_free'){grievanceLevel=Math.max(0,grievanceLevel-20);}
   strikeActive=grievanceLevel>=60;
   return {jurisdiction,grievanceLevel,strikeActive};
  },
  mediateLaborGrievance(action='fair_shares'){
   if(!['fair_shares','bonus_rations','enforce_quota'].includes(action))throw Error('Invalid mediation action');
   if(action==='fair_shares'){grievanceLevel=Math.max(0,grievanceLevel-35);}
   else if(action==='bonus_rations'){grievanceLevel=Math.max(0,grievanceLevel-20);}
   else{grievanceLevel=Math.min(100,grievanceLevel+25);}
   strikeActive=grievanceLevel>=60;
   for(const c of citizens){
    if(c.synthetic)continue;
    c.morale=Math.max(10,Math.min(100,c.morale+(action==='enforce_quota'?-15:12)));
   }
   return {action,grievanceLevel,strikeActive};
  },
  stepRoutines(colony,deltaHours=2){
   if(!Number.isFinite(deltaHours)||deltaHours<=0||deltaHours>24)throw Error('Invalid routine delta');
   hour=(hour+deltaHours)%24;
   const habPos=anchorForCategory(colony,['habitat','social']);
   const workPos=anchorForCategory(colony,['industry','life_support','administration']);
   const medPos=anchorForCategory(colony,['science_medical','habitat']);
   citizens=citizens.map((c,i)=>{
    let routine='work_shift',target=workPos;
    if(c.synthetic){
     routine='work_shift';target=workPos;
    }else if(c.isChild){
     // Protected non-combatant family children stay strictly in safe habitat/social/infirmary zones
     routine=hour>=20||hour<7?'quarters_rest':'mess_hall';
     target=habPos;
    }else if(hour>=22||hour<6){
     routine='quarters_rest';target=habPos;
    }else if(hour>=12&&hour<14){
     routine='mess_hall';target=habPos;
    }else if(c.role==='medic'){
     routine='infirmary';target=medPos;
    }
    const jitterX=((i%3)-1)*1.4;
    const jitterZ=(Math.floor(i/3)-0.5)*1.6;
    return {...c,routine,x:Math.round((target[0]+jitterX)*10)/10,z:Math.round((target[1]+jitterZ)*10)/10};
   });
   return this.state;
  },
  checkpoint(){
   return {version:1,hour,jurisdiction,grievanceLevel,strikeActive,citizens:structuredClone(citizens)};
  }
 };
}
