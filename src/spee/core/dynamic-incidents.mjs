// Off-journal spontaneous DynamicIncident Engine (12 Alien-coherent archetypes from V168 §2.4).
// Non-repeating pool, expiration ticks, immediate intervene/bypass/report choice with persistent delta ref.

export const DYNAMIC_INCIDENT_ARCHETYPES=Object.freeze([
 {kind:'eev_distress_capsule',zone:'orbit',title:'Signal faible d\'une capsule EEV',ttlTicks:4,deltaKey:'survivor_rescue'},
 {kind:'comm_relay_outage',zone:'orbit',title:'Panne soudaine d\'un relais FTL local',ttlTicks:3,deltaKey:'relay_restored'},
 {kind:'m577_silica_squall',zone:'surface',title:'Tempête de silice / front glacial en trajet M577',ttlTicks:3,deltaKey:'shelter_survival'},
 {kind:'mining_convoy_ambush',zone:'surface',title:'Convoi minier bloqué / pilleurs humains',ttlTicks:4,deltaKey:'convoy_saved'},
 {kind:'working_joe_loop',zone:'station',title:'Working Joe bloqué en boucle de confinement',ttlTicks:3,deltaKey:'synth_reset'},
 {kind:'corridor_depressurization',zone:'station',title:'Chute de pression galerie — interlock sas',ttlTicks:2,deltaKey:'hull_sealed'},
 {kind:'prospector_barter',zone:'orbit',title:'Prospecteur indépendant proposant troc/indice',ttlTicks:4,deltaKey:'barter_intel'},
 {kind:'corporate_escort_freighter',zone:'orbit',title:'Cargo WY sous escorte refusant tout scan',ttlTicks:3,deltaKey:'wy_manifest_logged'},
 {kind:'m314_false_positive',zone:'station',title:'Fausse alerte Motion Tracker (fuite vapeur / débris 0-G)',ttlTicks:2,deltaKey:'paranoia_checked'},
 {kind:'abandoned_camp_memorial',zone:'surface',title:'Campement abandonné et journal vocal colonial',ttlTicks:5,deltaKey:'memorial_archived'},
 {kind:'deck_d_avionics_fault',zone:'hub',title:'Panne avionique / générateur Pont D en transit',ttlTicks:3,deltaKey:'avionics_patched'},
 {kind:'colony_worker_petition',zone:'colony',title:'Pétition spontanée d\'ouvriers au mess',ttlTicks:4,deltaKey:'petition_heard'}
].map(Object.freeze));

export const INCIDENT_ACTIONS=Object.freeze(['intervene','bypass','report']);

export function createDynamicIncidentEngine(checkpoint=null){
 let tick=0;
 let active=null;
 let seenKinds=[];
 let resolvedHistory=[];
 let expiredCount=0;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||!Array.isArray(checkpoint.seenKinds)||!Array.isArray(checkpoint.resolvedHistory))throw Error('Invalid dynamic incident checkpoint');
  tick=checkpoint.tick??0;
  active=checkpoint.active?structuredClone(checkpoint.active):null;
  seenKinds=[...checkpoint.seenKinds];
  resolvedHistory=structuredClone(checkpoint.resolvedHistory);
  expiredCount=checkpoint.expiredCount??0;
 }
 return {
  archetypes:DYNAMIC_INCIDENT_ARCHETYPES,
  get state(){
   return {
    tick,
    active:active?structuredClone(active):null,
    seenCount:seenKinds.length,
    totalArchetypes:DYNAMIC_INCIDENT_ARCHETYPES.length,
    resolvedCount:resolvedHistory.length,
    expiredCount,
    resolvedHistory:structuredClone(resolvedHistory)
   };
  },
  spawnNextIncident({zone=null,seed=2179}={}){
   if(active)return {ok:false,reason:'incident_already_active',active:structuredClone(active)};
   const unseen=DYNAMIC_INCIDENT_ARCHETYPES.filter(a=>!seenKinds.includes(a.kind)&&(!zone||a.zone===zone));
   if(!unseen.length)return {ok:false,reason:'no_unseen_incidents'};
   const idx=Math.abs(Math.imul(seed+tick*31,2654435761))%unseen.length;
   const spec=unseen[idx];
   seenKinds.push(spec.kind);
   active={
    id:`inc-${spec.kind}-t${tick}`,
    kind:spec.kind,
    triggerZone:spec.zone,
    title:spec.title,
    startedTick:tick,
    expiresTick:tick+spec.ttlTicks,
    resolved:false,
    persistentDeltaRef:null
   };
   return {ok:true,incident:structuredClone(active)};
  },
  resolveActiveIncident(action='intervene'){
   if(!active)return {ok:false,reason:'no_active_incident'};
   if(!INCIDENT_ACTIONS.includes(action))throw Error('Invalid incident action: '+action);
   const spec=DYNAMIC_INCIDENT_ARCHETYPES.find(a=>a.kind===active.kind);
   const deltaRef=action==='intervene'?`delta:${spec.deltaKey}:resolved`:action==='report'?`delta:${spec.deltaKey}:logged`:null;
   const record={...active,resolved:true,action,resolvedTick:tick,persistentDeltaRef:deltaRef};
   resolvedHistory.push(record);
   active=null;
   return {ok:true,record:structuredClone(record)};
  },
  stepTicks(n=1){
   if(!Number.isSafeInteger(n)||n<1||n>20)throw Error('Invalid incident step');
   let expired=null;
   for(let i=0;i<n;i++){
    tick+=1;
    if(active&&tick>=active.expiresTick){
     expired={...active,resolved:false,expiredAtTick:tick};
     expiredCount+=1;
     active=null;
    }
   }
   return {tick,expired,active:active?structuredClone(active):null};
  },
  checkpoint(){
   return {version:1,tick,active:active?structuredClone(active):null,seenKinds:[...seenKinds],resolvedHistory:structuredClone(resolvedHistory),expiredCount};
  }
 };
}
