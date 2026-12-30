// node pack.mjs <in.glb …> : compresses the exported models in place (EXT_meshopt_compression, decoded by three's MeshoptDecoder).
// Needs @gltf-transform/core, /extensions, /functions and meshoptimizer, installed outside the repository; pass their folder in GLTF_TOOLS.
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const q=createRequire((process.env.GLTF_TOOLS??process.cwd())+'/x.js'),load=n=>import(pathToFileURL(q.resolve(n)).href);
// Figures also get a light version of every part for the middle distance: a second primitive on the same vertices, material name ending in '~'.
function addFar(d,S){const mats=new Map(),far=m=>{let c=mats.get(m);if(!c){c=d.createMaterial(m.getName()+'~');mats.set(m,c);}return c;};
 for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const ix=p.getIndices(),pos=p.getAttribute('POSITION');if(!ix||ix.getCount()<900)continue;const i=new Uint32Array(ix.getArray()),P=new Float32Array(pos.getArray()),face=/^(head|arms)/.test(m.getName()),n=Math.max(300,Math.floor(i.length*(face?.36:.14)/3)*3);const [r]=S.simplify(i,P,3,n,face?.004:.02,['Permissive']);if(r.length>i.length*.6)continue;
  const c=p.clone().setMaterial(far(p.getMaterial())).setIndices(d.createAccessor().setType('SCALAR').setBuffer(ix.getBuffer()).setArray(pos.getCount()<65536?new Uint16Array(r):r));m.addPrimitive(c);}}
const [{NodeIO},{ALL_EXTENSIONS,EXTMeshoptCompression},{dedup,prune,weld,reorder,quantize},{MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier}]=await Promise.all(['@gltf-transform/core','@gltf-transform/extensions','@gltf-transform/functions','meshoptimizer'].map(load));
await MeshoptEncoder.ready;await MeshoptDecoder.ready;await MeshoptSimplifier.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
for(const f of process.argv.slice(2)){const d=await io.read(f);if(d.getRoot().listExtensionsUsed().some(e=>e.extensionName==='EXT_meshopt_compression'))continue;
 // Positions and shapes stay in metres as floats (the figures are reshaped at run time); everything else shrinks to bytes and shorts.
 // Vehicles and weapons are painted by the shader from their shape: no texture coordinates needed.
 if(!f.includes('human-'))for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())p.setAttribute('TEXCOORD_0',null);
 await d.transform(dedup({propertyTypes:['Accessor']}),prune({keepExtras:true,keepLeaves:true,keepAttributes:true}),weld(),reorder({encoder:MeshoptEncoder,target:'size'}),quantize({pattern:/^(NORMAL|TEXCOORD_0|COLOR_0|WEIGHTS_0|JOINTS_0)$/,patternTargets:/^$/,quantizeNormal:10,quantizeTexcoord:12,quantizeColor:8,quantizeWeight:8}));
 if(/human-|xeno-/.test(f))addFar(d,MeshoptSimplifier);
 d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});await io.write(f,d);}
