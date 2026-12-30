import {meshTile,tile} from '../core/terrain.mjs';
// Three namespace injected by host: no global or eager dependency.
export function createRenderer(THREE,canvas,{radius=3000000,seed=426}={}){
 if(!canvas||!THREE?.WebGLRenderer)throw Error('Renderer dependency missing');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x080d18);
 const camera=new THREE.PerspectiveCamera(60,1,1,radius*20);
 camera.position.set(0,0,radius*2.8);camera.lookAt(0,0,0);
 const sun=new THREE.DirectionalLight(0xffffff,3);sun.position.set(radius,radius,radius);scene.add(sun,new THREE.AmbientLight(0x9bb7df,.35));
 const material=new THREE.MeshStandardMaterial({color:0x75847a,roughness:.92,side:THREE.DoubleSide});
 const meshes=[];
 for(const face of ['px','nx','py','ny','pz','nz']){
 const data=meshTile(seed,tile(face,0,0,0),radius,32);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(data.positions),3));g.setIndex(new THREE.BufferAttribute(data.indices,1));g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,material);scene.add(mesh);meshes.push(mesh);
 }
 let disposed=false,lost=false,ratio=1;
 const onLost=e=>{e.preventDefault();lost=true;};
 const onRestored=()=>{lost=false;};
 canvas.addEventListener('webglcontextlost',onLost);canvas.addEventListener('webglcontextrestored',onRestored);
 function resize(width,height,pixelRatio=1){if(disposed)return;if(![width,height,pixelRatio].every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid viewport');ratio=Math.min(2,Math.max(.5,pixelRatio));renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
 function render(){if(!disposed&&!lost)renderer.render(scene,camera);}
 function dispose(){if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',onLost);canvas.removeEventListener('webglcontextrestored',onRestored);for(const mesh of meshes){scene.remove(mesh);mesh.geometry.dispose();}material.dispose();renderer.dispose();}
 return {scene,camera,resize,render,dispose,get status(){return {disposed,lost,ratio,tiles:meshes.length};}};
}
