// Synchronous binary glTF 2.0 (.glb) -> Three.js Group/Mesh loader for V178/V180/V182 canonical Cassette Futurism assets.
// Decodes real binary GLB chunks (JSON + BIN\0) including TEXCOORD_0 UVs and attaches procedural PBR Cassette Futurism maps.
import {validateGlbBinary,buildCanonicalGlbAsset} from '../core/glb-builder.mjs';
import {createCassetteThreeTextures} from './cassette-textures.mjs';

function readAccessorArray(gltf,binBytes,accessorIdx){
 const acc=gltf.accessors?.[accessorIdx];
 if(!acc)throw Error('Missing GLB accessor '+accessorIdx);
 const bv=gltf.bufferViews?.[acc.bufferView];
 if(!bv)throw Error('Missing GLB bufferView '+acc.bufferView);
 const compSize=acc.type==='VEC3'?3:acc.type==='VEC2'?2:1;
 const offset=(bv.byteOffset??0)+(acc.byteOffset??0);
 const count=acc.count*compSize;
 const slice=binBytes.slice(offset,offset+bv.byteLength);
 if(acc.componentType===5126)return new Float32Array(slice.buffer,slice.byteOffset,count);
 if(acc.componentType===5123)return new Uint16Array(slice.buffer,slice.byteOffset,count);
 if(acc.componentType===5125)return new Uint32Array(slice.buffer,slice.byteOffset,count);
 throw Error('Unsupported GLB componentType '+acc.componentType);
}

export function parseGlbToThreeGroup(T,bytes,{emissive=0x000000,emissiveIntensity=0,proceduralTextures=true,weathering=null}={}){
 const info=validateGlbBinary(bytes);
 const activeWeathering=weathering??info.weathering??'none';
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const jsonLen=dv.getUint32(12,true);
 const gltf=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLen)).trim());
 const binOff=20+jsonLen;
 const binLen=dv.getUint32(binOff,true);
 const binBytes=bytes.subarray(binOff+8,binOff+8+binLen);

 const group=new T.Group();
 group.name=info.assetId||'glb-asset';
 const textures=[];
 let mapTex=null,roughTex=null,normalTex=null;
 if(proceduralTextures&&info.textureProfile){
  const created=createCassetteThreeTextures(T,info.textureProfile,64,{weathering:activeWeathering});
  if(created.albedoTex){mapTex=created.albedoTex;textures.push(created.albedoTex);}
  if(created.roughnessTex){roughTex=created.roughnessTex;textures.push(created.roughnessTex);}
  if(created.normalTex){normalTex=created.normalTex;textures.push(created.normalTex);}
 }

 const materials=(gltf.materials??[]).map(m=>{
  const pbr=m.pbrMetallicRoughness??{};
  const c=pbr.baseColorFactor??[0.6,0.6,0.6,1];
  const color=new T.Color(c[0],c[1],c[2]);
  const opts={
   color,
   metalness:pbr.metallicFactor??0.4,
   roughness:pbr.roughnessFactor??0.7,
   emissive,
   emissiveIntensity
  };
  if(mapTex)opts.map=mapTex;
  if(roughTex)opts.roughnessMap=roughTex;
  if(normalTex)opts.normalMap=normalTex;
  return new T.MeshStandardMaterial(opts);
 });
 const fallbackMat=new T.MeshStandardMaterial({color:0x778890,metalness:0.4,roughness:0.7,emissive,emissiveIntensity});
 const geometries=[];
 const meshes=[];
 for(const meshDef of gltf.meshes??[]){
  for(const prim of meshDef.primitives??[]){
   const geo=new T.BufferGeometry();
   const pos=readAccessorArray(gltf,binBytes,prim.attributes.POSITION);
   geo.setAttribute('position',new T.BufferAttribute(pos,3));
   if(prim.attributes.NORMAL!==undefined){
    const norm=readAccessorArray(gltf,binBytes,prim.attributes.NORMAL);
    geo.setAttribute('normal',new T.BufferAttribute(norm,3));
   }else{
    geo.computeVertexNormals?.();
   }
   if(prim.attributes.TEXCOORD_0!==undefined){
    const uv=readAccessorArray(gltf,binBytes,prim.attributes.TEXCOORD_0);
    geo.setAttribute('uv',new T.BufferAttribute(uv,2));
   }
   if(prim.indices!==undefined){
    const idx=readAccessorArray(gltf,binBytes,prim.indices);
    geo.setIndex(new T.BufferAttribute(idx,1));
   }
   const mat=materials[prim.material??0]??fallbackMat;
   const mesh=new T.Mesh(geo,mat);
   mesh.name=meshDef.name||info.assetId||'mesh';
   group.add(mesh);
   geometries.push(geo);
   meshes.push(mesh);
  }
 }
 return {group,meshes,materials:materials.length?materials:[fallbackMat],geometries,textures,meta:{...info,weathering:activeWeathering}};
}

export function instantiateCanonicalGlb(T,assetId,opts={}){
 const built=buildCanonicalGlbAsset(assetId,{weathering:opts.weathering??'none'});
 return parseGlbToThreeGroup(T,built.bytes,opts);
}

export function disposeGlbInstance(inst){
 if(!inst)return;
 for(const g of inst.geometries??[])g.dispose?.();
 for(const m of inst.materials??[])m.dispose?.();
 for(const t of inst.textures??[])t.dispose?.();
}

