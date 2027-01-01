// Interior fittings for the free-patrol M577. The stock belongs to the craft.
// The shutter, cases and labels only visualise fields from the drive readout.
export function cabinEquipment(T,{B,C,g,face,keep,plain,pad,hull,dark,steel,yl,kitCount}){
 const green=plain(0x435841,.72,.24),oxide=plain(0x644125,.8,.14);
 const light=color=>keep(new T.MeshBasicMaterial({color,toneMapped:false}));
 const white=light(0xd0dfcf),amber=light(0xe4aa51),lamp=light(0x7ffcbb);
 const group=(id,fn)=>{
  const n=g.children.length;fn();
  const slot=new T.Group();slot.name=id;
  for(const a of g.children.slice(n))slot.add(a);
  g.add(slot);return slot;
 };
 // Cabinet faces the aisle between the access leaf and the windshield.
 B(.33,1.21,1.02,dark,-1.153,1.301,1.64);
 for(const y of [.887,1.35,1.753,1.893])B(.244,.029,1.04,steel,-1.02,y,1.64);
 for(const z of [1.124,2.156])B(.26,.996,.029,hull,-1.023,1.39,z);
 B(.034,.12,1,green,-.915,1.823,1.64);
 const inventory=face(.948,.099,-.893,1.824,1.64,Math.PI*.5,704);
 inventory.screen.name='apc-locker-stencil';
 const kits=Array.from({length:kitCount},(_,i)=>{
  const z=2.1-.92*(i+.5)/kitCount;
  const slot=group('apc-kit-'+i,()=>{
  B(.173,.256,.404,green,-1.008,1.518,z);
  B(.18,.024,.41,dark,-1.007,1.59,z);
  B(.034,.043,.19,pad,-1.003,1.662,z);
  for(const k of [-1,1])B(.022,.05,.04,steel,-.915,1.586,z+k*.141);
  B(.003,.084,.026,white,-.917,1.489,z);
  B(.003,.026,.084,white,-.917,1.489,z);
  });
  slot.scale.z=2/kitCount;slot.position.z=z*(1-slot.scale.z);
  return slot;
 });
 const belts=[1.956,1.64,1.324].map((z,i)=>group('apc-belt-'+i,()=>{
  B(.177,.324,.285,oxide,-1.009,1.091,z);
  B(.184,.046,.289,hull,-1.008,1.24,z);
  for(const k of [-1,1])B(.013,.315,.026,dark,-.913,1.084,z+k*.097);
  B(.008,.045,.099,yl,-.916,1.121,z);
  B(.018,.021,.081,steel,-.907,1.24,z);
 }));
 const slats=[];
 for(let i=0;i<8;i++){
  const y=.943+i*.106;
  const a=B(.032,.104,1, i%2?hull:green,-.882,y,1.64);
  a.name='apc-shutter-'+i;slats.push([a,y]);
 }
 const handle=group('apc-shutter-handle',()=>{
  for(const z of [1.485,1.795])B(.04,.023,.025,steel,-.848,.953,z);
  B(.034,.032,.334,yl,-.82,.953,1.64);
 });
 // Overhead turret release. Access from below uses the seated transfer.
 const turret=group('apc-turret-hatch',()=>{
  C(.362,.078,dark,0,2.048,-.68);
  C(.319,.036,steel,0,1.993,-.68);
  C(.276,.024,hull,0,1.967,-.68);
  C(.061,.041,yl,0,1.944,-.68);
  for(const k of [-1,1]){
   B(.037,.062,.27,pad,0,1.927,-.68+k*.137);
   B(.027,.04,.055,amber,0,1.919,-.68+k*.231);
   for(const z of [-.84,-.52])C(.013,.101,steel,k*.432,2.002,z);
   B(.029,.031,.358,yl,k*.432,1.949,-.68);
  }
 });
 const beacon=B(.073,.055,.274,lamp,-.911,1.966,.16);beacon.name='apc-access-state';
 for(const z of [-.014,.334])B(.109,.096,.065,steel,-.921,1.961,z);
 B(.136,.04,.427,dark,-.919,2.011,.16);
 let previous='';
 function update(r,lang){
  if(!r)return;
  kits.forEach((g,i)=>g.visible=i<r.kits);
  belts.forEach((g,i)=>g.visible=i<r.belts);
  for(const [slat,y] of slats){
   slat.position.y=y+(1.722-y)*r.locker;
   slat.scale.y=1-r.locker*.95;
  }
  handle.position.y=r.locker*.749;
  lamp.color.setHex(r.hp<r.max*.22?0xff532e:r.door>.01||r.doorOpen?0xffb946:0x7ffcbb);
  const key=[lang,r.kits,r.belts,r.freight].join('/');
  if(previous===key)return;
  previous=key;
  const q=inventory.q;
  q.fillStyle='#0a1714';q.fillRect(0,0,704,86);
  q.textAlign='center';q.textBaseline='middle';q.font='bold 34px monospace';
  const labels=lang==='en'?['KITS','BELTS','CARGO']:['KITS','BANDES','FRET'];
  [r.kits,r.belts,r.freight].forEach((amount,i)=>{
   q.fillStyle=!amount&&i<2?'#ff9b60':'#baecc7';
   q.fillText(labels[i]+' '+String(amount).padStart(2,'0'),120+i*232,39,216);
  });
  inventory.t.needsUpdate=true;
 }
 return {update,kits,belts,turret,slats};
}
