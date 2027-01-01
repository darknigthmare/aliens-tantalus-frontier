// The skinning pass already supplies bind-space vO in surface-maps.
// M3 shells cover both sides in a single mesh. Select a wear value per
// fragment, so a burnt left leg never recolours the other greave.
const groups={
 m3:['front','back','body'],bells:['left_arm','right_arm','body'],
 m10:['head','head','head'],flight:['head','head','head'],
 greaves:['left_leg','right_leg','shins'],kneepads:['left_leg','right_leg','shins']
};
const cache=new WeakMap();
const grade=hp=>hp===null||hp>=100?0:hp<=0?3:hp<45?2:1;
const lining=id=>id?.endsWith('_guard')?1:id?.endsWith('_shell')?2:id==='m3_recon'?3:0;
const surface=(base,a,b,body,insert)=>{
 if(!a&&!b&&!insert)return base;
 let styles=cache.get(base);
 if(!styles){styles=new Map();cache.set(base,styles);}
 const key=[a,b,body,insert].join('/');
 if(styles.has(key))return styles.get(key);
 const m=base.clone(),prior=base.customProgramCacheKey,compile=base.onBeforeCompile;
 m.userData.plateWear=[a,b];m.userData.liner=insert;
 m.customProgramCacheKey=()=>prior()+'-plate-v1';
 m.onBeforeCompile=s=>{
  compile(s);
  s.uniforms.uShell={value:[a,b,body?1:0,insert]};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uShell;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nif(uShell.w==1.)transformed+=normal*.0027;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uShell;')
   .replace('#include <roughnessmap_fragment>',`{
    float state=mix(uShell.y,uShell.x,step(0.,mix(vO.x,vO.z,uShell.z)));
    vec3 loc=vO*vec3(1.,1.,.98);
    float course=fract(loc.y*8.6+abs(loc.x)*.83);
    float hem=(1.-smoothstep(.028,.052,abs(course-.45)));
    if(uShell.w==1.){
     float seam=(1.-smoothstep(.13,.15,abs(course-.45)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.029,.039,.037),.56*seam);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.29,.26),hem*.67);
    }else if(uShell.w==2.){
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.30,.055),.88*hem);
    }else if(uShell.w==3.){
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.132,.075),.23);
    }
    if(state>0.){
     float pits=vn(loc*59.)*.68+vn(loc*246.)*.32;
     float streak=vn(vec3(54.*loc.x,497.*(loc.y+loc.x*.63),loc.z*47.));
     float scuff=smoothstep(.70-.042*state,.77-.042*state,pits+.17*streak);
     vec3 under=vec3(.32,.33,.28);
     diffuseColor.rgb=mix(diffuseColor.rgb,under*(.52+pits*.67),.33*scuff*min(2.,state));
     if(state>1.){
      float split=abs(vn(vec3(29.*loc.x,loc.y*19.,loc.z*31.))-.48);
      float crack=(1.-smoothstep(.02,.052,split))*smoothstep(.35,.47,pits);
      float rust=smoothstep(.49,.65,pits);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.052,.025),rust*.66);
      diffuseColor.rgb*=1.-crack*.89;
      if(state>2.){
       float burned=smoothstep(.2,.41,pits);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.021,.017,.013)*(1.+2.*streak),burned*.89);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.23,.053),.72*crack);
      }
     }
    }
   }
   #include <roughnessmap_fragment>`);
 };
 styles.set(key,m);return m;
};
export function fitArmorShell(mesh,name,slot,protection){
 const channels=groups[name];
 if(!channels||!protection||!['plates','armor','helm'].includes(slot)||!mesh.material.userData.kind)return;
 const [left,right,key]=channels,base=mesh.material;
 const insert=lining(protection.parts[key]),body=name==='m3';
 const hp=protection.hp??(k=>protection.rows.find(q=>q.channel===k)?.hp??null);
 const set=()=>{mesh.material=surface(base,grade(hp(left)),grade(hp(right)),body,insert);};
 mesh.userData.plate=[left,right];set();
 if(protection.hp)mesh.onBeforeRender=set;
}
