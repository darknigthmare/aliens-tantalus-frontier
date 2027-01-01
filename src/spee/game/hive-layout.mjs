// Project metres, Y up. These are SPEE clearance contracts, not film-set measurements.
export const HIVE_FRAME=Object.freeze({sourceHeight:5.3,fixedPortalTop:3.2,wallInset:4.78,queenRoomHeight:5.7});
export function hiveArchY(y,height){
 if(!Number.isFinite(height)||height<=HIVE_FRAME.fixedPortalTop)throw Error('Hive room is too low for the fixed portal');
 return y<=HIVE_FRAME.fixedPortalTop?y:HIVE_FRAME.fixedPortalTop+(y-HIVE_FRAME.fixedPortalTop)*(height-HIVE_FRAME.fixedPortalTop)/(HIVE_FRAME.sourceHeight-HIVE_FRAME.fixedPortalTop);
}
export function hiveRoomHeight(mission,ordinary){
 return mission.env==='hive'&&(mission.boss==='queen'||mission.threat?.queen>0)?Math.max(ordinary,HIVE_FRAME.queenRoomHeight):ordinary;
}
export function hiveArchPlacements(site){
 if(!site.indoor)return [];
 const out=[];
 for(const room of site.rooms){if(room.kind!=='nest'||room.open)continue;
  for(const [dx,dz]of[[0,1],[1,0],[0,-1],[-1,0]]){
   const link=site.links.find(l=>[l.a,l.b].includes(room.id)&&site.rooms.some(r=>r.id!==room.id&&[l.a,l.b].includes(r.id)&&r.gx===room.gx+dx&&r.gz===room.gz+dz));
   if(!link)continue;
   out.push({x:room.x+dx*HIVE_FRAME.wallInset,y:0,z:room.z+dz*HIVE_FRAME.wallInset,yaw:dx?-dx*Math.PI/2:dz>0?Math.PI:0,height:room.tall??site.height,room:room.id,link:[link.a,link.b]});
  }
 }
 return out;
}
