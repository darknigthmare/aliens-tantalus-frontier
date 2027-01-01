import {createModelStream} from './streamed-models.mjs';
import {machineReady} from '../../src/spee/rendering/machine-models.mjs';
import {xenoReady} from '../../src/spee/rendering/xeno-models.mjs';
// Fetches the sculpted figures, vehicles and weapons. The game stays playable with its built-in shapes if a file cannot be read.
const files=import.meta.glob('../spee-assets/models/*.{glb,webp}',{query:'?url',import:'default',eager:true}),url=n=>files['../spee-assets/models/'+n];
const face=s=>Object.fromEntries(['a','b','n'].map(k=>[s+k.toUpperCase(),url(`face-${s}-${k}.webp`)]));
// Furniture, colony machines and set pieces wait until the title is up: `extras()` is awaited by the scenes that show them.
const later=/\/(admin_desk|bar_counter|bar_stool|barricade|bastion_tank|beacon_lamp|boiler|burro_hauler|cable_tray|cairn_carrier|catwalk|ceiling_light|child_trike|coffee_machine|desk_cluttered|drawings_board|dray_forklift|extinguisher|flood_mast|floor_grating|fuel_pump|fuel_tank|generator|heron_excavator|hydroponic_bay|intercom|med_bed|med_cabinet|med_scanner|microscope|mineral_pillar|mineral_wall|mole_drill|mooring_bollard|office_chair|pad_marker|petrel_gunship|pipe_valve|reaction_column|school_desk|screw_lift|server_rack|settlement_sign|shaft_ladder|shower_stall|shrike_interceptor|skerry_rover|squall_launcher|anvil_howitzer|storage_rack|stork_lifter|tern_rover|toy_set|tube_exchanger|uplink_dish|vehicle_gate|vending_machine|vent_duct|wall_terminal|washbasin|welding_set|workbench|works_stair|ud4l_\w+|uss_\w+|sulaco_\w+|eev_\w+|uscss_\w+|nostromo_\w+|narcissus|hive_\w+|derelict_\w+|hh_sign|hh_trike|hh_sentry_terminal)\.glb$/;
// The globe: only fetched on the way to Earth.
const earth=import.meta.glob('../spee-assets/earth/*.{webp,png}',{query:'?url',import:'default',eager:true});
export const EARTH=Object.fromEntries(['day.webp','night.webp','data.png'].map(k=>[k.split('.')[0],earth['../spee-assets/earth/earth-'+k]]));
export const extras=(stream,scene='all',progress)=>stream.request(scene,progress);

export function loadModels(T,GLTFLoader,MeshoptDecoder,FIG){
 FIG.initFigures(T);
 const g=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),t=new T.TextureLoader();
 const machines=Object.fromEntries(Object.entries(files)
  .filter(([k])=>k.endsWith('.glb')&&!k.includes('human-'))
  .sort(([a],[b])=>+later.test(a)-+later.test(b))
  .map(([k,u])=>[k.split('/').pop().slice(0,-4),u]));
 const connection=navigator.connection,small=connection?.saveData||/2g/.test(connection?.effectiveType)||navigator.deviceMemory<=2;
 return createModelStream(['crew',...Object.keys(machines)],async(id,read)=>{
  const parse=u=>read(()=>g.loadAsync(u)),image=u=>read(()=>t.loadAsync(u));
  if(id==='crew'){
   const urls={male:url('human-male.glb'),female:url('human-female.glb'),...face('male'),...face('female')};
   await FIG.loadHumans(T,{parse,image,urls});
   return FIG.figuresReady();
  }
  if(id.startsWith('xeno-')){
   const kind=id.slice(5);
   await FIG.loadXenos(T,{parse,urls:{[kind]:machines[id]}});
   return xenoReady(kind);
  }
  await FIG.loadMachines(T,{parse,urls:{[id]:machines[id]}});
  return machineReady(id);
 },{limit:small?3:6});
}

// Only sustained menu intent is useful. A wheel gesture across a page,
// focus automatically placed on the first button and touch scrolling are
// not requests to download a ship.
export function prefetchMenu(root,stream,busy){
 let delay,button;
 function cancel(){clearTimeout(delay);button=null;}
 function consider(e){
  const c=navigator.connection;
  if(c?.saveData||/2g/.test(c?.effectiveType)||navigator.deviceMemory<=2)return;
  if(e.pointerType&&e.pointerType!=='mouse'||e.type==='focusin'&&(!e.relatedTarget||!root.contains(e.relatedTarget)||!e.target.matches(':focus-visible')))return;
  const target=e.target.closest('button');
  if(busy()||!target||button===target)return;
  cancel();
  const d=target.dataset;
  const scene='openExercise' in d?'locker':'openPool' in d?'patrol':'openHorizon' in d?'flight':d.preload;
  if(!scene)return;
  button=target;
  delay=setTimeout(()=>{if(!busy()&&target.isConnected)stream.predict(scene);},200);
 }
 root.addEventListener('pointerover',consider);
 root.addEventListener('focusin',consider);
 root.addEventListener('pointerout',e=>{if(!button?.contains(e.relatedTarget))cancel();});
 root.addEventListener('focusout',cancel);
 return cancel;
}
