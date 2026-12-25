// Deterministic procedural binary glTF 2.0 (.glb) asset builder calibrated 1:1 to Cassette Futurism budgets (V06/V83/V178).
// Zero external dependencies; outputs real spec-compliant GLB 2.0 buffers (magic 0x46546C67) with PBR metallicRoughness materials.
export const GLB_MAGIC=0x46546C67; // "glTF"
export const GLB_VERSION=2;
export const V06_MAX_TRIS_PROP=2500;

export const CANONICAL_ASSET_SPECS_V178=Object.freeze({
 'hh-bulkhead-5m':{
  id:'hh-bulkhead-5m',name:'Cloison modulaire Hadley\'s Hope 5 m',fidelity:'1TO1_DERIVED',
  sizeM:[5.0,3.2,0.3],baseColor:[0.38,0.44,0.48,1.0],metallic:0.45,roughness:0.78,
  boxes:[
   {min:[-2.5,0,-0.15],max:[2.5,3.2,0.15]},
   {min:[-2.5,0,-0.22],max:[-2.15,3.2,0.22]},
   {min:[2.15,0,-0.22],max:[2.5,3.2,0.22]},
   {min:[-2.15,2.85,-0.2],max:[2.15,3.2,0.2]}
  ]
 },
 'uscm-airlock-door':{
  id:'uscm-airlock-door',name:'Porte sas hydraulique USCM',fidelity:'1TO1_DERIVED',
  sizeM:[2.0,3.0,0.25],baseColor:[0.58,0.42,0.22,1.0],metallic:0.55,roughness:0.65,
  boxes:[
   {min:[-1.0,0,-0.125],max:[-0.02,3.0,0.125]},
   {min:[0.02,0,-0.125],max:[1.0,3.0,0.125]},
   {min:[-0.95,1.2,-0.16],max:[0.95,1.45,0.16]}
  ]
 },
 'vesta6-crt-console':{
  id:'vesta6-crt-console',name:'Console CRT VESTA-6 / MU/TH/UR',fidelity:'1TO1_GRAMMAR',
  sizeM:[1.1,1.35,0.75],baseColor:[0.24,0.28,0.3,1.0],metallic:0.35,roughness:0.7,
  boxes:[
   {min:[-0.55,0,-0.375],max:[0.55,0.85,0.375]},
   {min:[-0.45,0.85,-0.25],max:[0.45,1.35,0.35]},
   {min:[-0.5,0.78,-0.375],max:[0.5,0.88,-0.08]}
  ]
 },
 'm314-motion-tracker':{
  id:'m314-motion-tracker',name:'Détecteur de mouvements M314',fidelity:'1TO1_DERIVED',
  sizeM:[0.28,0.22,0.14],baseColor:[0.22,0.26,0.24,1.0],metallic:0.4,roughness:0.62,
  boxes:[
   {min:[-0.14,0,-0.07],max:[0.14,0.14,0.07]},
   {min:[-0.05,0.14,-0.06],max:[0.13,0.22,0.05]}
  ]
 },
 'uscm-cargo-crate':{
  id:'uscm-cargo-crate',name:'Caisse de fret USCM standard (P-5000)',fidelity:'NEAR_1TO1',
  sizeM:[1.2,0.9,1.0],baseColor:[0.44,0.47,0.36,1.0],metallic:0.3,roughness:0.82,
  boxes:[
   {min:[-0.6,0,-0.5],max:[0.6,0.9,0.5]},
   {min:[-0.62,0,-0.52],max:[0.62,0.12,0.52]},
   {min:[-0.62,0.78,-0.52],max:[0.62,0.9,0.52]}
  ]
 }
});

function appendBoxGeometry(positions,normals,indices,{min,max}){
 const [x0,y0,z0]=min,[x1,y1,z1]=max;
 const faces=[
  {n:[0,0,1],v:[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]},
  {n:[0,0,-1],v:[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]]},
  {n:[1,0,0],v:[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]]},
  {n:[-1,0,0],v:[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]},
  {n:[0,1,0],v:[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]},
  {n:[0,-1,0],v:[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]}
 ];
 for(const f of faces){
  const base=positions.length/3;
  for(const p of f.v){positions.push(...p);normals.push(...f.n);}
  indices.push(base,base+1,base+2,base,base+2,base+3);
 }
}

export function buildCanonicalGlbAsset(assetId){
 const spec=CANONICAL_ASSET_SPECS_V178[assetId];
 if(!spec)throw Error('Unknown canonical asset id: '+assetId);
 const posArr=[],normArr=[],idxArr=[];
 for(const b of spec.boxes)appendBoxGeometry(posArr,normArr,idxArr,b);
 const triCount=idxArr.length/3;
 if(triCount>V06_MAX_TRIS_PROP)throw Error('Asset exceeds V06 prop triangle budget');
 const posF32=new Float32Array(posArr);
 const normF32=new Float32Array(normArr);
 const idxU16=new Uint16Array(idxArr);
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<posF32.length;i+=3){
  for(let a=0;a<3;a++){min[a]=Math.min(min[a],posF32[i+a]);max[a]=Math.max(max[a],posF32[i+a]);}
 }
 const posBytes=posF32.byteLength,normBytes=normF32.byteLength,idxBytes=idxU16.byteLength;
 const rawBinLen=posBytes+normBytes+idxBytes;
 const paddedBinLen=(rawBinLen+3)&~3;
 const binBuf=new Uint8Array(paddedBinLen);
 binBuf.set(new Uint8Array(posF32.buffer),0);
 binBuf.set(new Uint8Array(normF32.buffer),posBytes);
 binBuf.set(new Uint8Array(idxU16.buffer),posBytes+normBytes);

 const gltf={
  asset:{version:'2.0',generator:'USCM-SPEE-V178-GLB-Builder',extras:{assetId:spec.id,fidelity:spec.fidelity,sizeM:spec.sizeM}},
  scene:0,
  scenes:[{name:spec.name,nodes:[0]}],
  nodes:[{name:spec.id,mesh:0}],
  materials:[{name:spec.id+'-mat',pbrMetallicRoughness:{baseColorFactor:spec.baseColor,metallicFactor:spec.metallic,roughnessFactor:spec.roughness}}],
  meshes:[{name:spec.id+'-mesh',primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material:0}]}],
  buffers:[{byteLength:paddedBinLen}],
  bufferViews:[
   {buffer:0,byteOffset:0,byteLength:posBytes,target:34962},
   {buffer:0,byteOffset:posBytes,byteLength:normBytes,target:34962},
   {buffer:0,byteOffset:posBytes+normBytes,byteLength:idxBytes,target:34963}
  ],
  accessors:[
   {bufferView:0,componentType:5126,count:posF32.length/3,type:'VEC3',min,max},
   {bufferView:1,componentType:5126,count:normF32.length/3,type:'VEC3'},
   {bufferView:2,componentType:5123,count:idxU16.length,type:'SCALAR'}
  ]
 };
 const jsonRaw=new TextEncoder().encode(JSON.stringify(gltf));
 const paddedJsonLen=(jsonRaw.length+3)&~3;
 const jsonBuf=new Uint8Array(paddedJsonLen);
 jsonBuf.set(jsonRaw);
 jsonBuf.fill(0x20,jsonRaw.length); // glTF 2.0 spec requires 0x20 space padding on JSON chunk

 const totalLen=12+8+paddedJsonLen+8+paddedBinLen;
 const out=new Uint8Array(totalLen);
 const dv=new DataView(out.buffer);
 dv.setUint32(0,GLB_MAGIC,true);
 dv.setUint32(4,GLB_VERSION,true);
 dv.setUint32(8,totalLen,true);
 dv.setUint32(12,paddedJsonLen,true);
 dv.setUint32(16,0x4E4F534A,true); // "JSON"
 out.set(jsonBuf,20);
 const binHeaderOffset=20+paddedJsonLen;
 dv.setUint32(binHeaderOffset,paddedBinLen,true);
 dv.setUint32(binHeaderOffset+4,0x004E4942,true); // "BIN\0"
 out.set(binBuf,binHeaderOffset+8);
 return {bytes:out,triangles:triCount,vertices:posF32.length/3,bounds:{min,max},gltf};
}

export function validateGlbBinary(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength<28)throw Error('Invalid GLB buffer');
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const magic=dv.getUint32(0,true),version=dv.getUint32(4,true),length=dv.getUint32(8,true);
 if(magic!==GLB_MAGIC||version!==GLB_VERSION||length!==bytes.byteLength)throw Error('Invalid GLB header');
 const jsonLen=dv.getUint32(12,true),jsonType=dv.getUint32(16,true);
 if(jsonType!==0x4E4F534A||jsonLen%4!==0)throw Error('Invalid GLB JSON chunk');
 const json=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLen)).trim());
 const binOff=20+jsonLen;
 const binLen=dv.getUint32(binOff,true),binType=dv.getUint32(binOff+4,true);
 if(binType!==0x004E4942||binLen%4!==0||binOff+8+binLen!==length)throw Error('Invalid GLB BIN chunk');
 return {ok:true,version,byteLength:length,assetId:json.asset?.extras?.assetId??null,triangles:(json.accessors?.[2]?.count??0)/3,bounds:{min:json.accessors?.[0]?.min,max:json.accessors?.[0]?.max}};
}
