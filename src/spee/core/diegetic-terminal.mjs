// Interactive Diegetic MU/TH/UR 6000 CRT Terminal, Seegson Rewire 4-Circuit Power Puzzle & Physical Clue Deduction (V165/V168/V190).

export const SEEGSON_REWIRE_CIRCUITS=Object.freeze(['lights','cameras','door_locks','air_purification']);

const MUTHUR_RESPONSES=Object.freeze({
 HELP:'MU/TH/UR 6000 COMMANDS: STATUS | QUERY SPECIAL ORDER 937 | OVERRIDE QUARANTINE | DUMP BIO TELEMETRY | LIST CLUES',
 STATUS:'INTERFACE 2037 READY FOR INQUIRY. REACTOR NOMINAL. BIO-CONTAINMENT BREACH LOGGED IN DECK C.',
 'QUERY SPECIAL ORDER 937':'PRIORITY ONE — INSURE RETURN OF ORGANISM FOR ANALYSIS. ALL OTHER CONSIDERATIONS SECONDARY. CREW EXPENDABLE.',
 'OVERRIDE QUARANTINE':'DENIED — SCIENCE OFFICER OR WEYLAND-YUTANI EXECUTIVE KEY REQUIRED (VERIFY 3 PHYSICAL CLUES).',
 'DUMP BIO TELEMETRY':'SPECIMEN XX121 DETECTED IN VENTILATION SHAFT. SILICON-BASED EXOSKELETON / MOLECULAR ACID BLOOD.'
});

export const DEFAULT_INVESTIGATION_CLUES=Object.freeze([
 {id:'clue_acid_deck',label:'Corrosion acide moléculaire sur grille de ventilation'},
 {id:'clue_crew_tape',label:'Bande magnétique audio : rapport officier scientifique'},
 {id:'clue_keycard_log',label:'Journal badge accès sas quarantaine (code MU/TH/UR)'}
].map(Object.freeze));

export function createDiegeticTerminalSession({siteId='sevastopol-med',powerBudget=2}={},checkpoint=null){
 if(!Number.isSafeInteger(powerBudget)||powerBudget<1||powerBudget>4)throw Error('Invalid Rewire power budget');
 let circuits={lights:true,cameras:true,door_locks:false,air_purification:false};
 let cluesFound=[];
 let commandLog=[];
 let specialOrder937Exposed=false;
 let quarantineOverrideUnlocked=false;

 if(checkpoint!==null){
  if(checkpoint?.version!==1||!checkpoint.circuits)throw Error('Invalid diegetic terminal checkpoint');
  siteId=checkpoint.siteId??siteId;
  powerBudget=checkpoint.powerBudget??powerBudget;
  circuits={...circuits,...checkpoint.circuits};
  cluesFound=[...(checkpoint.cluesFound??[])];
  commandLog=structuredClone(checkpoint.commandLog??[]);
  specialOrder937Exposed=Boolean(checkpoint.specialOrder937Exposed);
  quarantineOverrideUnlocked=Boolean(checkpoint.quarantineOverrideUnlocked);
 }

 const activeCount=()=>SEEGSON_REWIRE_CIRCUITS.filter(k=>circuits[k]).length;

 return {
  cluesCatalog:DEFAULT_INVESTIGATION_CLUES,
  get state(){
   return {
    siteId,
    powerBudget,
    powerUsed:activeCount(),
    circuits:{...circuits},
    roomVisibility:circuits.lights?'normal':'dark_stealth',
    securityAlarmActive:circuits.cameras,
    bulkheadsLocked:circuits.door_locks,
    airHazardsFiltered:circuits.air_purification,
    cluesFound:[...cluesFound],
    totalClues:DEFAULT_INVESTIGATION_CLUES.length,
    specialOrder937Exposed,
    quarantineOverrideUnlocked,
    commandCount:commandLog.length,
    lastOutput:commandLog[commandLog.length-1]?.output??'INTERFACE 2037 READY FOR INQUIRY.'
   };
  },
  toggleRewireCircuit(circuitId){
   if(!SEEGSON_REWIRE_CIRCUITS.includes(circuitId))throw Error('Unknown Seegson Rewire circuit: '+circuitId);
   if(circuits[circuitId]){
    circuits={...circuits,[circuitId]:false};
    return {ok:true,circuitId,enabled:false,powerUsed:activeCount(),powerBudget};
   }
   if(activeCount()>=powerBudget){
    return {ok:false,reason:'power_budget_exceeded',circuitId,powerUsed:activeCount(),powerBudget};
   }
   circuits={...circuits,[circuitId]:true};
   return {ok:true,circuitId,enabled:true,powerUsed:activeCount(),powerBudget};
  },
  inspectPhysicalClue(clueId){
   const clue=DEFAULT_INVESTIGATION_CLUES.find(c=>c.id===clueId);
   if(!clue)throw Error('Unknown physical clue: '+clueId);
   if(!cluesFound.includes(clueId))cluesFound.push(clueId);
   const deductionReady=cluesFound.length===DEFAULT_INVESTIGATION_CLUES.length;
   return {ok:true,clueId,label:clue.label,cluesFoundCount:cluesFound.length,deductionReady};
  },
  runMuthurCommand(rawCmd){
   const cmd=String(rawCmd??'').trim().toUpperCase();
   let output='SYNTAX ERROR — ENTER HELP FOR VALID MU/TH/UR 6000 DIRECTIVES.';
   if(cmd==='LIST CLUES'){
    output=`CLUES LOGGED (${cluesFound.length}/${DEFAULT_INVESTIGATION_CLUES.length}): ${cluesFound.join(', ')||'NONE'}`;
   }else if(cmd==='OVERRIDE QUARANTINE'&&cluesFound.length===DEFAULT_INVESTIGATION_CLUES.length){
    quarantineOverrideUnlocked=true;
    output='OVERRIDE ACCEPTED — EXECUTIVE KEY VERIFIED VIA 3 CLUES. QUARANTINE BULKHEADS RELEASED.';
   }else if(Object.hasOwn(MUTHUR_RESPONSES,cmd)){
    output=MUTHUR_RESPONSES[cmd];
    if(cmd==='QUERY SPECIAL ORDER 937')specialOrder937Exposed=true;
   }
   commandLog.push({cmd,output});
   return {ok:true,cmd,output,specialOrder937Exposed,quarantineOverrideUnlocked};
  },
  checkpoint(){
   return {
    version:1,siteId,powerBudget,circuits:{...circuits},
    cluesFound:[...cluesFound],commandLog:structuredClone(commandLog),
    specialOrder937Exposed,quarantineOverrideUnlocked
   };
  }
 };
}
