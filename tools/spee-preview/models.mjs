// Fetches the sculpted figures, vehicles and weapons. The game stays playable with its built-in shapes if a file cannot be read.
const files=import.meta.glob('../spee-assets/models/*.{glb,webp}',{query:'?url',import:'default',eager:true}),url=n=>files['../spee-assets/models/'+n];
const face=s=>Object.fromEntries(['a','b','n'].map(k=>[s+k.toUpperCase(),url(`face-${s}-${k}.webp`)]));
export async function loadModels(T,GLTFLoader,MeshoptDecoder,FIG){const g=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),t=new T.TextureLoader(),parse=u=>g.loadAsync(u);const machines=Object.fromEntries(Object.entries(files).filter(([k])=>k.endsWith('.glb')&&!k.includes('human-')).map(([k,u])=>[k.split('/').pop().slice(0,-4),u]));
 await Promise.all([FIG.loadHumans(T,{parse,image:u=>t.loadAsync(u),urls:{male:url('human-male.glb'),female:url('human-female.glb'),...face('male'),...face('female')}}),FIG.loadMachines(T,{parse,urls:machines})]);}
