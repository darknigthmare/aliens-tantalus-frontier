// Read-only admission boundary. No automatic source stat merges.
export function createRegistry({version,records}){
 if(typeof version!=='string'||!version||!Array.isArray(records))throw Error('Invalid snapshot');
 const index=new Map();
 for(const r of records){if(!['alien','yautja','original'].includes(r.namespace)||typeof r.id!=='string'||!r.id||typeof r.sourceRef!=='string'||!r.sourceRef||!['research','reviewed','admitted'].includes(r.status)||typeof r.category!=='string'||!r.category)throw Error('Invalid record');const key=r.namespace+':'+r.id;if(index.has(key))throw Error('Duplicate identity');index.set(key,Object.freeze({namespace:r.namespace,id:r.id,sourceRef:r.sourceRef,status:r.status,category:r.category,continuity:r.continuity??'unverified'}));}
 return Object.freeze({version,resolve:(namespace,id)=>index.get(namespace+':'+id)??null,count:index.size});
}
export function admitProfile(registry,ref,localProfile,{avp=false}={}){
 const r=registry.resolve(ref.namespace,ref.id);if(!r||r.status!=='admitted'||r.category!==localProfile.category||(r.namespace==='yautja'&&!avp))throw Error('Profile not admitted');
 if(typeof localProfile.id!=='string'||!localProfile.id)throw Error('Invalid local profile');
 return {...structuredClone(localProfile),source:{namespace:r.namespace,id:r.id,sourceRef:r.sourceRef,version:registry.version,continuity:r.continuity}};
}
// Adapter for existing Tantalus bridge; documentary only until explicit SPEE review.
export function resolveTantalusReference(bridge,id){const m=bridge.resolveAlienBaseGameMappingV1(id);if(!m)return null;return {gameId:m.gameId,dossierId:m.dossierId,sourceRef:m.identitySource,category:m.category,runtimePresent:m.runtimePresent,researchOnly:m.researchOnly,status:'research',visualFidelity:m.visualFidelity};}
