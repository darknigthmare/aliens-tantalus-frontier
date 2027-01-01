// A bounded list of world-space samples for the image chain. No additional Three lights,
// shadow maps or per-emitter materials. Reuse slots even when an engine changes priority.
const sat=x=>Math.max(0,Math.min(1,x));
const onStage=o=>{
 for(let item=o;item;item=item.parent)if(item.visible===false)return false;
 return true;
};
export function nearbyLimit(level,pressure=0){
 if(level<1||pressure>=5)return 0;
 const base=level>1?8:5;
 return Math.max(2,base-Math.max(0,Math.floor(pressure)-1)*2);
}

export function createNearbyAir(T,quality=1){
 const lights=[],pool=[],eye=new T.Vector3(),probe=new T.Vector3(),forward=new T.Vector3();
 const data={lights,colour:new T.Color(),floorY:0,density:0,maxD:0,sun:null,sunPower:0,torch:null,heated:null};
 let limit=nearbyLimit(quality>.85?2:quality>.6?1:0),calm=false,current=null,written=false;
 function volumeLevel(level,pressure=0,reduce=false){
  calm=!!reduce;
  limit=nearbyLimit(level,pressure);
  if(!limit)reset();
  if(lights.length>limit)lights.length=limit;
 }
 function reset(){
  lights.length=0;current=null;written=false;
  data.heated=null;data.torch=null;data.sun=null;
 }
 function begin(camera,density,floorY,maxD,colour){
  reset();
  if(!limit||!Number.isFinite(density+floorY+maxD)||density<=.00001||maxD<=0)return false;
  camera.getWorldPosition(eye);camera.getWorldDirection(forward);
  data.colour.set(colour);data.density=density;data.floorY=floorY;data.maxD=maxD;
  data.sunPower=0;
  written=true;
  return true;
 }
 function slot(i){
  if(!pool[i])pool[i]={position:new T.Vector3(),color:new T.Color(),aim:{position:new T.Vector3()}};
  return pool[i];
 }
 // Salience depends on apparent power, direction and distance. Stable ties keep the earlier source.
 function add(tag,p,colour,power,reach,priority=1,spot=null){
  if(!written||!(power>0&&reach>0)||!Number.isFinite(power+reach))return false;
  const dx=p.x-eye.x,dy=p.y-eye.y,dz=p.z-eye.z;
  const d2=dx*dx+dy*dy+dz*dz,z=dx*forward.x+dy*forward.y+dz*forward.z;
  if(!Number.isFinite(d2)||d2>(data.maxD+reach)**2||z < -reach)return false;
  const score=priority*Math.sqrt(power)*(.26+.74*sat(.7+z/Math.sqrt(4+d2)))/(4+d2*.075);
  let index=lights.length;
  if(index===limit){
   index=0;
   for(let i=1;i<limit;i++)if(lights[i].score<lights[index].score)index=i;
   if(lights[index].score>=score)return false;
  }
  const q=slot(index);
  q.tag=tag;q.score=score;q.position.copy(p);q.color.set(colour);q.intensity=power;q.distance=reach;
  if(spot?.target?.position&&spot.angle>0){
   const target=spot.target;
   if(target.getWorldPosition)target.getWorldPosition(q.aim.position);
   else q.aim.position.copy(target.position);
   q.target=q.aim;q.angle=spot.angle;q.penumbra=spot.penumbra??.25;
  }else q.target=null;
  lights[index]=q;
  return true;
 }
 function light(tag,o,priority=1,gain=1){
  if(!written||!o||!(o.intensity>0)||!onStage(o))return false;
  const p=o.getWorldPosition?o.getWorldPosition(probe):o.position;
  return add(tag,p,o.color,o.intensity*gain,o.distance||data.maxD,priority,o);
 }
 function marker(tag,o,power,reach,priority=1,colour=o?.material?.emissive){
  if(written&&colour&&o&&onStage(o))add(tag,o.getWorldPosition(probe),colour,power,reach,priority);
 }
 function finish(force=false){
  if(written&&(force||lights.length||data.torch?.intensity>0||data.heated?.amount>0))current=data;
  written=false;
  return current;
 }
 return {get current(){return current;},get limit(){return limit;},get active(){return written;},
  get calm(){return calm;},begin,add,light,marker,finish,volumeLevel,reset,data};
}

// V216 falls past a scaled sphere. Constrain the medium to the cockpit and its immediate bow.
// The amber samples sit on the moving sleeves, relative to the camera, with no global fog in orbit.
export function createEntryAir(T,camera,glow,tint){
 const room=createNearbyAir(T),p=new T.Vector3();
 function update(state,cloud){
  const heat=Math.max(0,state.heat)*(1-sat((state.k-.84)/.12));
  if(!room.begin(camera,.012*heat+.009*cloud,camera.position.y-1.6,4.6+7*cloud,0x49312b))return;
  room.data.colour.lerp(tint,.49*cloud);
  const lit=room.calm?heat*4:glow.intensity;
  if(heat>.001){
   room.add('entry',glow.getWorldPosition(p),glow.color,lit*2.7,5.2,2);
   for(const side of [-1,1]){
    p.set(side*2.24,.04,-2.61).applyMatrix4(camera.matrixWorld);
    room.add('shock',p,0xff682f,heat*31*(1+.19*side*state.x),5.4);
   }
  }
  room.finish(true);
 }
 return {update,volumeLevel:room.volumeLevel,get current(){return room.current;},get calm(){return room.calm;},reset:room.reset};
}
