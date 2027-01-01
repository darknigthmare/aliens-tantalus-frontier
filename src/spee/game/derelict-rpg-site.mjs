// Alien (1979) landmarks plus owner-authorized SPEE extrapolation, in a separate mission.
// Not an official Alien RPG plan. Grid, unseen rooms and the 2H floor separation are project dimensions.
import {pilotBaseLipBoxes} from './derelict-pilot-envelope.mjs';
export function createDerelictRpgSite(m,seed,{indoorSite,roomDepths,hullBoxes,deckGap=100}){
 if(m.id!=='homage-derelict-rpg')throw Error('Invalid Derelict RPG mission');
 if(![indoorSite,roomDepths,hullBoxes].every(q=>typeof q==='function')||!Number.isSafeInteger(deckGap)||deckGap<80||deckGap%10)throw Error('Invalid Derelict RPG site helpers');
 const offset=deckGap/10,id=(deck,key)=>'rpg_'+deck+'_'+key;
 const plan=[
  ['mid','pad',-3,-4,'pad'],['mid','ridge',-3,-3,'pad'],['mid','entry',-3,-2,'gallery'],
  ['mid','passage',-3,-1,'gallery'],['mid','vestibule',-3,0,'gallery'],['mid','pilot',-3,1,'gallery'],
  ['mid','well',-3,2,'gallery'],['mid','ledge',-3,3,'gallery'],['mid','recess',-2,3,'gallery'],
  ['mid','bypass',-2,2,'gallery'],['mid','gallery',-2,1,'gallery'],
  ['low','well',-3,2,'gallery'],['low','eggs',-3,1,'nest'],['low','hold',-2,1,'nest'],['low','return',-2,2,'gallery']
 ];
 const rooms=plan.map(([deck,key,gx,gz,kind])=>({id:id(deck,key),gx:gx+(deck==='low'?offset:0),gz,kind,deck,props:[],fit:[],vent:false,...(key==='pilot'?{tall:8.5}:['eggs','hold','ledge','recess'].includes(key)?{tall:7}:{})}));
 const links=[],tie=(deck,a,b,gap=3.2)=>links.push({a:id(deck,a),b:id(deck,b),wide:true,gap});
 tie('mid','pad','ridge',10);tie('mid','ridge','entry',10);
 for(const [a,b]of [['entry','passage'],['passage','vestibule'],['vestibule','pilot'],['pilot','well'],['well','ledge'],['ledge','recess'],['recess','bypass'],['bypass','gallery'],['gallery','pilot'],['bypass','well']])tie('mid',a,b);
 for(const [a,b]of [['well','eggs'],['eggs','hold'],['hold','return'],['return','well']])tie('low',a,b);
 const site=indoorSite({id:m.id,env:m.env,rooms,links,start:id('mid','pad'),height:5.3,openRooms:[id('mid','pad'),id('mid','ridge')],seed:m.id+seed}),at=(deck,key)=>rooms.find(q=>q.id===id(deck,key));
 site.look='derelict';site.doors.length=0;site.lamps=[];
 // Keep the upper exterior and detached lower simulation chart physically separate.
 site.boxes=site.boxes.filter(b=>b.mat!=='fence');
 const hull=hullBoxes();site.boxes.push(...hull);
 const midRooms=rooms.filter(q=>q.deck==='mid'),lowRooms=rooms.filter(q=>q.deck==='low'),margin=12;
 const mid={minX:Math.floor(Math.min(...midRooms.map(q=>q.x-5),...hull.map(b=>b.min[0]-margin))),maxX:Math.ceil(Math.max(...midRooms.map(q=>q.x+5),...hull.map(b=>b.max[0]+margin))),minZ:Math.floor(Math.min(...midRooms.map(q=>q.z-5),...hull.map(b=>b.min[2]-margin))),maxZ:Math.ceil(Math.max(...midRooms.map(q=>q.z+5),...hull.map(b=>b.max[2]+margin)))};
 const low={minX:Math.min(...lowRooms.map(q=>q.x-5.5)),maxX:Math.max(...lowRooms.map(q=>q.x+5.5)),minZ:Math.min(...lowRooms.map(q=>q.z-5.5)),maxZ:Math.max(...lowRooms.map(q=>q.z+5.5))};
 if(mid.maxX>=low.minX)throw Error('Overlapping Derelict RPG charts');
 site.deckBounds={mid,low};site.exterior={metricStatus:'ORIGINAL_CONNECTOR',groundY:0,margin,bounds:mid};
 site.bounds={minX:Math.floor(Math.min(mid.minX,low.minX)),maxX:Math.ceil(Math.max(mid.maxX,low.maxX)),minZ:Math.floor(Math.min(mid.minZ,low.minZ)),maxZ:Math.ceil(Math.max(mid.maxZ,low.maxZ))};
 const top=Math.ceil(Math.max(...hull.map(b=>b.max[1]))+4);
 for(const [deck,b]of Object.entries(site.deckBounds))for(const [side,min,max]of [
  ['west',[b.minX-1,0,b.minZ-1],[b.minX,top,b.maxZ+1]],['east',[b.maxX,0,b.minZ-1],[b.maxX+1,top,b.maxZ+1]],
  ['south',[b.minX-1,0,b.minZ-1],[b.maxX+1,top,b.minZ]],['north',[b.minX-1,0,b.maxZ],[b.maxX+1,top,b.maxZ+1]]
 ])site.boxes.push({id:`rpg-${deck}-perimeter:${side}`,min,max,mat:'bound'});
 const pilot=at('mid','pilot');
 site.derelict={variant:'rpg',hull:{x:0,z:15},pilot:{x:pilot.x,z:pilot.z},reference:'Alien (1979), theatrical cut',metricStatus:'ORIGINAL_CONNECTOR',layoutAuthority:'FILM_PLUS_AUTHORIZED_SPEE_EXTRAPOLATION',officialRpgPlan:false};
 site.decor=[{id:'derelict_hull',x:0,z:15,yaw:0},{id:'derelict_pilot',x:pilot.x,z:pilot.z,yaw:0}];
 site.derelictRibs=rooms.filter(q=>q.kind==='gallery'&&!q.id.endsWith('_pilot')).map(q=>({x:q.x,z:q.z,height:q.tall??site.height}));
 site.boxes.push({id:'rpg-pilot-dais',min:[pilot.x-1.65,0,pilot.z-1.8],max:[pilot.x+1.65,4.6,pilot.z+2.6],mat:'prop'});
 site.boxes.push(...pilotBaseLipBoxes(pilot.x,pilot.z,'rpg-pilot-base-lip'));
 for(const key of ['eggs','hold']){
  const q=at('low',key);
  for(const [i,[dx,dz]]of [[-3,-3],[3,-3],[-3,3],[3,3],[-1.5,3],[1.5,-3]].entries()){
   const x=q.x+dx,z=q.z+dz;site.props.push({kind:'egg',x,y:0,z,yaw:(dx+dz)*.2,room:q.id});
   site.boxes.push({id:`rpg-egg:${key}:${i}`,min:[x-.4,0,z-.4],max:[x+.4,.9,z+.4],mat:'prop'});
  }
 }
 const upper=at('mid','well'),lower=at('low','well'),shaftOffset=-2.3;
 const down={id:'rpg-mid>low',x:upper.x+shaftOffset,z:upper.z,deck:'mid',dir:-1,to:'low',twin:'rpg-low>mid'};
 const up={id:'rpg-low>mid',x:lower.x+shaftOffset,z:lower.z,deck:'low',dir:1,to:'mid',twin:down.id};
 site.wells=[down,up];
 for(const w of site.wells){
  w.foot={x:w.x,z:w.z+1.35};
  for(const [dx,dz]of [[-.66,0],[.66,0],[0,-.66]])site.boxes.push({id:`${w.id}:cage:${dx}:${dz}`,min:[w.x+dx-(dz?.66:.07),0,w.z+dz-(dz?.07:.66)],max:[w.x+dx+(dz?.66:.07),site.height,w.z+dz+(dz?.07:.66)],mat:'prop'});
 }
 site.deckAt=x=>x<(mid.maxX+low.minX)/2?'mid':'low';
 site.deckFrames={mid:{x:0,y:0,z:0},low:{x:lower.x-upper.x,y:-2*site.height,z:lower.z-upper.z}};
 site.deckNames={mid:['Chambres supérieures','Upper chambers'],low:['Soute biologique','Biological hold']};
 site.outdoorAt=(x,z)=>x>mid.minX&&x<mid.maxX&&z>mid.minZ&&z<mid.maxZ&&!midRooms.some(q=>!q.open&&Math.abs(q.x-x)<=5&&Math.abs(q.z-z)<=5);
 const goals={de_signal:['mid','ridge',0,-1],de_entrance:['mid','entry',0,-2],de_pilot:['mid','pilot',3.1,2.7],de_eggs:['low','eggs',0,-1],de_return:['mid','pad',0,-1]};
 site.points=m.objectives.map(o=>{
  const g=goals[o.stage];if(!g)throw Error('Unknown Derelict RPG objective');const [deck,key,dx,dz]=g,q=at(deck,key);return {x:q.x+dx,z:q.z+dz,room:q.id};
 });
 const depth=roomDepths(rooms,[...links,{a:upper.id,b:lower.id}],id('mid','pad'));
 site.spots=rooms.filter(q=>['eggs','hold','return'].some(key=>q.id===id('low',key))).map(q=>({x:q.x,z:q.z,room:q.id,depth:depth.get(q.id)}));
 site.spawn={x:at('mid','pad').x,z:at('mid','pad').z-2};site.exit={x:site.spawn.x,z:site.spawn.z-1};
 return site;
}
