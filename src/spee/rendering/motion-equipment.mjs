// A small set of instanced fittings. Motion is sampled by the simulation,
// independent of visibility, graphics settings or renderer frame rate.
export function motionEquipment(T,root,gear){
 if(!gear?.length)return null;
 const counts={};
 for(const m of gear)counts[m.kind]=(counts[m.kind]??0)+1;
 const batches=[],p=new T.Object3D(),tint=new T.Color();
 function batch(name,n,g,m){
  const o=new T.InstancedMesh(g,m,n);
  o.name='signal-'+name;o.frustumCulled=false;
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;
  batches.push(o);root.add(o);return o;
 }
 const steel=(color,w=.43)=>new T.MeshStandardMaterial({color,metalness:w,roughness:.48});
 let blade,ring,hub,drop,plate,mist,texture;
 if(counts.fan){
  blade=batch('blade',counts.fan*4,new T.BoxGeometry(.278,.035,.126),steel(0xf7f7f5));
  ring=batch('rim',counts.fan,new T.TorusGeometry(.453,.028,5,24),steel(0x655f59));
  hub=batch('hub',counts.fan,new T.CylinderGeometry(.13,.116,.153,12),steel(0x4d4643));
 }
 if(counts.flotsam)plate=batch('drift',counts.flotsam,new T.BoxGeometry(.25,.041,.14),steel(0xb1884a,.71));
 if(counts.drop){
  const m=steel(0xadd7ed,.61);m.emissive.setHex(0x244875);m.roughness=.21;
  drop=batch('drip',counts.drop,new T.IcosahedronGeometry(1,1),m);
 }
 const n=8;
 if(counts.mist){
  const d=32,rgba=new Uint8Array(d*d*4);
  for(let i=0;i<d*d;i++){
   const r=Math.hypot((i%d+.5)/d-.5,(Math.floor(i/d)+.5)/d-.5);
   rgba.fill(255,i*4,i*4+3);rgba[i*4+3]=255*Math.max(0,1-r*2)**2;
  }
  texture=new T.DataTexture(rgba,d,d);texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
  const m=new T.MeshBasicMaterial({map:texture,color:0xdfecf3,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
  mist=batch('steam',counts.mist*n,new T.PlaneGeometry(1,1),m);
 }
 const put=(o,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{
  p.position.set(x,y,z);p.rotation.set(rx,ry,rz,'YXZ');p.scale.set(sx,sy,sz);
  p.updateMatrix();o.setMatrixAt(o.count++,p.matrix);
 };
 function update(camera){
  for(const o of batches)o.count=0;
  for(const m of gear){
   if(Math.hypot(camera.position.x-m.x,camera.position.z-m.z)>39)continue;
   const {x,y,z,angle}=m;
   if(m.kind==='fan'){
    put(ring,x,y,z,Math.PI*.5);put(hub,x,y,z);
    for(let i=0;i<4;i++){
     const a=angle+i*Math.PI*.5;
     put(blade,x+.262*Math.cos(a),y,z-.262*Math.sin(a),.25,a);
     blade.setColorAt(blade.count-1,tint.setHex(i===0?0xc88239:0x778686));
    }
   }else if(m.kind==='flotsam')put(plate,x,y,z,m.speed?angle*.7:0,angle);
   else if(m.kind==='drop'&&m.speed)put(drop,x,y,z,0,0,0,.027,.039+m.age*.048,.027);
   else if(m.kind==='mist'&&m.speed){
    const b=m.base;
    for(let i=0;i<n;i++){
     const k=1-i/n,u=m.age*k,a=i*17.91+u*5.7;
     const w=(.15+.68*u)*Math.min(1,(.88-m.age)*6);
     put(mist,b.x+(x-b.x)*k+Math.sin(a)*.075*u,b.y+(y-b.y)*k+Math.cos(a)*u*.13,
      b.z+(z-b.z)*k+Math.cos(a)*.075*u,camera.rotation.x,camera.rotation.y,a,w,w*.85,1);
    }
   }
  }
  for(const o of batches){
   o.visible=o.count>0;o.instanceMatrix.needsUpdate=true;
   if(o.instanceColor)o.instanceColor.needsUpdate=true;
  }
 }
 return {update,dispose(){
  texture?.dispose();
  for(const o of batches){o.removeFromParent();o.dispose();o.geometry.dispose();o.material.dispose();}
 }};
}
