// Six service sectors plus three shortcuts and the pad. Each objective
// stands in its own room. Mirrors and branches come from the signal.
const dress={
 fetch_delivery:['admin','control','storage','services','generator','bridge'],
 clear_secure:['admin','storage','services','generator','control','habitat'],
 escort_protect:['generator','services','lab','control','cryo','ward'],
 investigate_track:['admin','storage','lab','services','control','generator'],
 stealth_infiltrate:['control','services','quarters','admin','lab','bridge'],
 diegetic_puzzle:['admin','services','generator','control','engine','bridge']
};
export function dispatchComplex(m,seed,indoorSite,rng){
 const radio=m.dispatch,r=rng('floor/'+seed+'/'+radio.code),orbital=m.env!=='colony',mirror=r()<.5?1:-1;
 const cells=[[0,1],[1,1],[1,2],[1,3],[0,3],[-1,3]],names=dress[radio.mechanic];
 const rooms=[{id:'pad',gx:0,gz:0,kind:'pad',vent:false},
  ...cells.map(([x,z],i)=>({id:'s'+(i+1),gx:mirror*x,gz:z,kind:names[i],section:i+1})),
  {id:'loop',gx:0,gz:2,kind:'corridor'},
  {id:'back',gx:-mirror,gz:2,kind:'services'},
  {id:'stores',gx:-mirror,gz:1,kind:r()<.5?'storage':'mess'}];
 const links=[['pad','s1'],['s1','s2'],['s2','s3'],['s3','s4'],['s4','s5'],['s5','s6'],
  ['s6','back'],['back','stores'],['stores','s1'],['s1','loop'],['loop','s5'],
  ...(r()<.5?[['back','loop']]:[['loop','s3']])].map(([a,b])=>({a,b}));
 const site=indoorSite({id:m.id,env:m.env,rooms,links,start:'pad',seed:'signal/'+seed,
  openRooms:orbital?[]:['pad'],height:3.55});
 site.points=cells.map((_,i)=>{
  const q=rooms[i+1];
  // The desk at the four-way entrance is in the corner. Every other
  // bank of controls faces in from a blind wall, leaving both axes clear.
  const dx=i===0?1.95*mirror:Math.sign(q.gx)*2.65;
  const dz=i===0?1.95:q.gx?0:2.65;
  return {x:q.x+dx,z:q.z+dz,room:q.id,sector:i+1};
 });
 site.spots=rooms.slice(2).map(q=>({x:q.x,z:q.z,room:q.id,depth:q.gz+Math.abs(q.gx)}));
 // The weather model uses the same roof boundaries as the walk.
 site.lz=radio.lz;
 return site;
}
