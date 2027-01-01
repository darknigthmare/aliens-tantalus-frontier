// The same return markers are available on foot, in the APC and on the
// chart. Only the controls are translated, not names supplied by a map.
export const routeLabels={
 routeMenu:['Itinéraire','Route'],routeNext:['Repère suivant','Next waypoint'],
 routeBack:['Retour au poste','Back to station'],routeFollow:['Guider vers ce repère','Guide to waypoint'],
 routeClear:['Arrêter le guidage','Stop guidance']
};
export function routeButtons(r,add){
 if(!r?.open)return false;
 if(r.total>1)add('routeNext');
 add('routeFollow');
 if(r.target)add('routeClear');
 add('routeBack');return true;
}
export function routeReport(r,lines,fr){
 const q=r?.open?r.choice:r?.target;if(!q)return '';
 const angle=(360-Math.round(q.yaw*180/Math.PI)%360)%360;
 const caption=fr?q.fr:q.en,n=q.distance;
 const km=d=>(d/1000).toFixed(d<10000?2:1).replace('.',fr?',':'.')+' km';
 const report=(n<1000?Math.round(n)+' m':km(n))+' · '+String(angle).padStart(3,'0')+'°';
 lines.push(caption+' · '+(q.arrived?(fr?'Sur place':'Arrived'):report));
 if(r.open){
  const progress=r.metres<1000?Math.floor(r.metres)+' m':km(r.metres);
  lines.push((fr?'Trajet au sol ':'Ground distance ')+progress);
  if(r.sectors)lines.push((fr?'Secteurs parcourus · ':'Sectors visited · ')+r.sectors);
  if(r.target)lines.push((fr?'Vers ':'Heading to ')+(fr?r.target.fr:r.target.en));
 }
 return caption;
}
