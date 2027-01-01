// Derive collision inputs from the shipped arch, without modifying its GLB.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {GLTFLoader} from '../spee-preview/node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../spee-preview/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js';
import {Vector3} from '../spee-preview/node_modules/three/build/three.module.js';
const file=new URL('./models/derelict_arch.glb',import.meta.url),bytes=readFileSync(file),sha=createHash('sha256').update(bytes).digest('hex');
if(sha!=='f2c8201468a8d547de650d64b20df38cf0503fae69339101270e22f8db82f9e1')throw Error('Unreviewed arch GLB');
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');scene.updateMatrixWorld(true);
const triangles=[];scene.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,index=o.geometry.index;
 for(let i=0;i<(index?.count??p.count);i+=3)triangles.push([0,1,2].flatMap(k=>new Vector3().fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(o.matrixWorld).toArray().map(Math.fround)));
});
const boundsOf=list=>{const b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];for(const t of list)for(let k=0;k<9;k++){const a=k%3;b[a]=Math.min(b[a],t[k]);b[a+3]=Math.max(b[a+3],t[k]);}return b;};
const bounds=[],nodes=[],ordered=[];
function build(list){const id=nodes.length/4,b=boundsOf(list);bounds.push(...b);nodes.push(-1,-1,0,0);
 if(list.length<=8){nodes[id*4+2]=ordered.length;nodes[id*4+3]=list.length;ordered.push(...list);return id;}
 const axis=[0,1,2].sort((a,c)=>(b[c+3]-b[c])-(b[a+3]-b[a]))[0];list.sort((a,c)=>(a[axis]+a[axis+3]+a[axis+6])-(c[axis]+c[axis+3]+c[axis+6]));
 const middle=list.length>>1;nodes[id*4]=build(list.slice(0,middle));nodes[id*4+1]=build(list.slice(middle));return id;
}build([...triangles]);
const cut=(poly,axis,value,sign)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=sign*(a[axis]-value),db=sign*(b[axis]-value);if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push(a.map((v,k)=>v+(b[k]-v)*t));}}return out;};
const bandHeight=.25,proxies=[],all=boundsOf(triangles);
for(let y=0;y<all[4];y+=bandHeight)for(const side of [-1,1]){
 const pts=[];for(const t of triangles){let poly=[t.slice(0,3),t.slice(3,6),t.slice(6,9)];poly=cut(cut(cut(poly,1,y,1),1,y+bandHeight,-1),0,0,side);if(poly.length>=3)pts.push(...poly);}
 if(!pts.length)continue;const min=[0,1,2].map(k=>Math.floor(Math.min(...pts.map(p=>p[k]))*1e6)/1e6),max=[0,1,2].map(k=>Math.ceil(Math.max(...pts.map(p=>p[k]))*1e6)/1e6);
 if(min.some((v,k)=>max[k]-v<1e-7))continue;proxies.push({min,max});
}
const pack=(values,Type)=>Buffer.from(new Type(values).buffer).toString('base64');
const data={version:1,source:{path:'tools/spee-assets/models/derelict_arch.glb',sha256:sha,triangles:triangles.length},generator:'tools/spee-assets/build_derelict_arch_collision.mjs',generatorSha256:createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex'),rayPolicy:'DECODED_TRIANGLES_DOUBLE_SIDED_BVH',bodyPolicy:'CONSERVATIVE_Y_BAND_AABBS_TECHNICAL_ADAPTATION',bodyBandHeight:bandHeight,bounds:all,proxies,trianglePositions:pack(ordered.flat(),Float32Array),bvhBounds:pack(bounds,Float32Array),bvhNodes:pack(nodes,Int32Array)};
writeFileSync(new URL('../../src/spee/game/derelict-arch-collision-data.mjs',import.meta.url),'// Generated from the exact shipped arch; source metrics are game adaptation, not film measurements.\nconst freeze=value=>{if(value&&typeof value==="object"){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};\nexport const DERELICT_ARCH_COLLISION_DATA=freeze('+JSON.stringify(data)+');\n');
console.log(JSON.stringify({triangles:triangles.length,bvhNodes:nodes.length/4,proxies:proxies.length,bounds:all,sourceSha256:sha}));
