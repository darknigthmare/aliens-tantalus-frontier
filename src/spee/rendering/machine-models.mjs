// V195 — Vehicles, sentry, loader and weapons read from the model files of tools/spee-assets.
// Each file holds named parts whose origin is their pivot; an instance is a group of those parts, all facing +Z.
import {enhance} from './surface-maps.mjs';
let T=null;const lib={},mats=new Map();
export const machineReady=id=>Boolean(lib[id]);
export async function loadMachines(three,{parse,urls}){T=three;await Promise.all(Object.entries(urls).map(async([id,u])=>{try{const {scene}=await parse(u);const parts=[];
 for(const n of scene.children){const pos=n.position.clone();n.position.set(0,0,0);n.updateMatrixWorld(true);const meshes=[];n.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(o.material.name.startsWith('screen')){g.computeBoundingBox();const {min:a,max:b}=g.boundingBox,q=g.attributes.position,uv=[];for(let i=0;i<q.count;i++)uv.push((q.getX(i)-a.x)/(b.x-a.x||1)*2,(q.getY(i)-a.y)/(b.y-a.y||1));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));}meshes.push({geo:g,slot:o.material.name.replace(/\.\d+$/,'')});});parts.push({name:n.name.replace(/\.\d+$/,''),pos,meshes});}
 lib[id]={parts};}catch{/* that object keeps its built-in shape */}}));}
// slot: [colour, roughness, metalness, surface]
const BASE={hull:[0x565b48,.72,.22,'vehicle'],hull2:[0x4a4f40,.74,.22,'vehicle'],dark:[0x1f221e,.72,.3,'vehicle'],gun:[0x17191b,.42,.72,'arms'],rubber:[0x121211,.95,0,'tyre'],steel:[0x85898a,.38,.82,'arms'],glass:[0x0b1216,.06,.85,null],red:[0x8a2318,.6,.05,'vehicle'],yellow:[0xc08a1c,.6,.1,'vehicle'],white:[0xc9c7bb,.7,0,'vehicle'],brass:[0x9a7430,.32,.9,'arms'],interior:[0x3a3d38,.8,.2,'vehicle'],web:[0x3b3a2c,.95,0,'cloth'],lamp:[0xffffff,.4,0,null,0xf2f6ff,2.4]};
const LOOK={p5000:{hull2:[0xb98a1e,.6,.12,'vehicle'],yellow:[0xc4931f,.58,.12,'vehicle'],lamp:[0xffffff,.4,0,null,0xffa020,2]},ud4l:{hull:[0x55584a,.74,.18,'vehicle'],hull2:[0x474b3e,.74,.2,'vehicle']},ua571c:{hull:[0x5d6152,.62,.3,'arms'],hull2:[0x4c5145,.62,.3,'arms']}};
// Hadley's Hope and the Sulaco: pressed panels, poured concrete, lit windows.
Object.assign(BASE,{concrete:[0x6f6e64,.9,0,'building'],clad:[0x5c6868,.55,.35,'building'],window:[0xffdca0,.5,0,null,0xffd092,1.5],screen:[0x04140c,.25,0,null,0x4fd8a4,1],pad:[0xa9aca8,.85,0,'cloth'],orange:[0x8f4826,.7,.1,'vehicle'],armor:[0x4b5040,.75,.1,'vehicle'],cloth:[0x55564a,.95,0,'cloth']});
const PALE={hull:[0x5f6463,.6,.32,'panel'],hull2:[0x474d4d,.64,.32,'panel'],dark:[0x1f2221,.72,.3,'panel'],white:[0xb9bab2,.66,0,'panel'],yellow:[0xb0801c,.6,.1,'panel'],orange:[0x8f4826,.7,.1,'panel'],red:[0x8a2318,.6,.05,'panel'],clad:[0x5c6868,.55,.35,'panel']},TOWN={hull:[0x646967,.62,.32,'building'],hull2:[0x4b5151,.66,.32,'building']},CLEAR={glass:[0x9cc4c4,.06,.1,null,0,0,.24]};
for(const k of ['hh_operations','hh_module','hh_garage','hh_tower','hh_windbreak','atmosphere_processor'])LOOK[k]=TOWN;
for(const k of ['colony_door','colony_corridor','ops_table','ops_console','medlab_table','bunk','locker','mess_table','weapon_rack','barrel'])LOOK[k]=PALE;
LOOK.ops_table={...PALE,glass:[0x0a1f1e,.12,.1,null,0x7fe8dc,.75],screen:[0x0a1f1e,.12,.1,null,0x7fe8dc,.75]};
for(const k of ['medlab_tank','cryotube','daihotai_tractor'])LOOK[k]={...PALE,...CLEAR};
// V199 — furniture and vehicles of the colonies.
Object.assign(BASE,{leaf:[0x3f6a34,.8,0,null]});
for(const k of ['wall_terminal','intercom','extinguisher','ceiling_light','office_chair','desk_cluttered','admin_desk','bar_stool','school_desk','drawings_board','workbench','generator','boiler','storage_rack','fuel_tank','fuel_pump','server_rack','shower_stall','catwalk','works_stair','tube_exchanger','vehicle_gate','reaction_column','med_scanner','barricade','vent_duct'])LOOK[k]??=PALE;
for(const k of ['med_cabinet','med_bed','vending_machine','washbasin','bar_counter','coffee_machine','microscope','toy_set','welding_set'])LOOK[k]={...PALE,...CLEAR};
LOOK.hh_trike={hull:[0x2f9c94,.55,0,null],hull2:[0xc58ab4,.5,0,null],orange:[0xe0641c,.5,0,null],white:[0xd8c79c,.55,0,null],yellow:[0xd79a28,.5,0,null]};LOOK.hh_sign={...PALE,white:[0xb4b09c,.7,.05,'panel'],dark:[0x23262a,.7,0,null]};
LOOK.ud4l_cockpit=LOOK.ud4l_hold={hull:[0x575d5e,.72,.15,null],hull2:[0x3a4042,.75,.15,null],...CLEAR};LOOK.uss_sulaco={hull:[0x5b6266,.7,.3,'panel'],hull2:[0x474d51,.72,.3,'panel']};
for(const k of ['airlock','armory_bench','armory_cage','bay_door','bomb_lift','bridge_console','bridge_seat','briefing_bench','catwalk','corridor','corridor_door','crate_bay','cryo_wall','cryopod','food_wall','kiosk','locker_bank','mess_counter','mess_panels','missile_cart','missile_rack','plinth','power_cart','shower','wake_console'])LOOK['sulaco_'+k]={...PALE,...CLEAR};
for(const k of ['hive_wall_a','hive_wall_b','hive_arch','hive_roof','hive_floor'])LOOK[k]={hull:[0x24272a,.26,.12,'resin'],glass:[0xb8c4c0,.08,0,null,0,0,.35]};
const CREAM={hull:[0xa39c8a,.72,.05,'panel'],hull2:[0x7d776a,.72,.08,'panel'],white:[0xcfc8b4,.7,0,'panel'],pad:[0xc2b79c,.88,0,'cloth'],dark:[0x25241f,.72,.2,'panel'],...CLEAR};
for(const k of ['corridor','ladder','maze_panel','wall_ribbed','airlock_wall','seat','mess_table','cryo_hub','cryopod'])LOOK['nostromo_'+k]=CREAM;
LOOK.nostromo_muthur={...CREAM,window:[0xffb050,.5,0,null,0xffa030,1.6],lamp:[0x6a4a20,.5,0,null,0xffa040,.8],screen:[0x0a0c0a,.2,0,null,0x3a6a48,.25]};LOOK.nostromo_bridge_console=LOOK.nostromo_bridge_port={...PALE,...CLEAR};LOOK.narcissus=LOOK.uscss_nostromo={...PALE,...CLEAR};
for(const k of ['hangar_wall','hangar_floor','dropship_crane'])LOOK['sulaco_'+k]={...PALE,...CLEAR};
LOOK.hydroponic_bay={...PALE,...CLEAR,hull2:[0x3f6a34,.8,0,null]};
for(const k of ['tern_rover','burro_hauler','dray_forklift','mole_drill','heron_excavator','skerry_rover','cairn_carrier','anvil_howitzer','squall_launcher','petrel_gunship','stork_lifter','shrike_interceptor'])LOOK[k]=CLEAR;
function material(id,slot,over){const s=over?.[slot]??LOOK[id]?.[slot]??BASE[slot]??BASE.dark,k=s.join();let m=mats.get(k);if(!m){m=new T.MeshStandardMaterial({color:s[0],roughness:s[1],metalness:s[2],vertexColors:true,emissive:s[4]??0,emissiveIntensity:s[5]??0,transparent:s[6]!==undefined,opacity:s[6]??1,depthWrite:s[6]===undefined});if(s[3])enhance(m,s[3]);mats.set(k,m);}return m;}
export function buildMachine(id,over=null,shadow=true){const root=new T.Group();root.name=id;for(const p of lib[id].parts){const g=new T.Group();g.name=p.name;g.position.copy(p.pos);for(const q of p.meshes){const m=new T.Mesh(q.geo,material(id,q.slot,over));m.castShadow=shadow;m.receiveShadow=true;g.add(m);}root.add(g);}return root;}

// Many copies of one object: one draw per surface instead of one per copy. `skip` leaves out named parts.
// `only`/`skip` choose named parts; `cut` removes the triangles inside a box, so a painted door becomes a way in.
export function buildMany(id,places,{shadow=true,skip=[],only=null,slots=null,cut=null}={}){const root=new T.Group(),o=new T.Object3D(),pm=new T.Matrix4();root.name=id;for(const p of lib[id].parts){if(skip.includes(p.name)||only&&!only.includes(p.name))continue;pm.makeTranslation(p.pos.x,p.pos.y,p.pos.z);for(const q of p.meshes){const mt=slots?.[q.slot]??material(id,q.slot,null),m=new T.InstancedMesh(cut?opened(q.geo,cut):q.geo,mt,places.length);places.forEach((c,i)=>{o.position.set(c.x,c.y??0,c.z);o.rotation.set(0,c.yaw??0,0);o.scale.set(c.sx??c.s??1,c.s??1,c.sz??c.s??1);o.updateMatrix();m.setMatrixAt(i,o.matrix.clone().multiply(pm));});m.castShadow=shadow&&!mt.transparent;m.receiveShadow=true;m.computeBoundingSphere();root.add(m);}}return root;}
function opened(g,[x0,y0,z0,x1,y1,z1]){const n=g.clone(),I=g.index.array,P=g.attributes.position,out=[],inside=i=>{const x=P.getX(i),y=P.getY(i),z=P.getZ(i);return x>x0&&x<x1&&y>y0&&y<y1&&z>z0&&z<z1;};for(let i=0;i<I.length;i+=3)if(!(inside(I[i])&&inside(I[i+1])&&inside(I[i+2])))out.push(I[i],I[i+1],I[i+2]);n.setIndex(out);return n;}
export const machineParts=id=>lib[id]?.parts??[];
