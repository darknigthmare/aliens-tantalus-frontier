// V225 — The craft's own light, so that whoever walked off finds the way back: a strobe on the hull and a thin shaft above the roofs.
// Seen from sixty metres on, faint by day, clearer at dusk. Nothing is written in the sky; the walker looks up.
export function createBeacon(T,root,{x,y,z,night=false,colour=0xffc864}){
 const H=260,shaft=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,uniforms:{uC:{value:new T.Color(colour)},uK:{value:0}},
  vertexShader:'varying float vH;varying float vX;void main(){vH=position.y+.5;vX=position.x*2.;vec4 c=modelViewMatrix*vec4(0.,position.y*'+H.toFixed(1)+',0.,1.);float w=max(.5,-c.z*.0042);c.x+=position.x*w;gl_Position=projectionMatrix*c;}',
  fragmentShader:'uniform vec3 uC;uniform float uK;varying float vH,vX;void main(){float s=1.-vX*vX;gl_FragColor=vec4(uC*uK*s*s*pow(1.-vH,1.6)*smoothstep(0.,.02,vH),1.);}'}),beam=new T.Mesh(new T.PlaneGeometry(1,1),shaft),
 lampM=new T.MeshBasicMaterial({color:colour,fog:false}),lamp=new T.Mesh(new T.SphereGeometry(.16,10,8),lampM);beam.position.set(x,y+H/2,z);beam.frustumCulled=false;beam.renderOrder=3;lamp.position.set(x,y,z);beam.visible=false;root.add(beam,lamp);
 return {update(time,eye){const d=Math.hypot(eye.x-x,eye.z-z),t=time%2.6,flash=Math.exp(-t*7)+.8*Math.exp(-Math.abs(t-.28)*16),far=Math.max(0,Math.min(1,(d-60)/70));lampM.color.set(colour).multiplyScalar(.25+3.2*flash);beam.visible=far>0;shaft.uniforms.uK.value=far*(night?.34:.15)*(.62+.9*flash);},dispose(){beam.geometry.dispose();shaft.dispose();lamp.geometry.dispose();lampM.dispose();}};
}
