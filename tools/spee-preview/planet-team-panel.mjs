// The flight menu already routes keys, pad and touch through site.command.
import {CREW_ROUNDS} from '../../src/spee/game/planet-team-state.mjs';
export const crewNames={
 crewMenu:['Escouade','Squad'],crewExit:['Retour au terrain','Back to ground'],crewNext:['Sélection','Select'],
 crewFollow:['Suivez-moi','Follow me'],crewHold:['Tenez la position','Hold position'],crewCover:['Couvrez les abords','Cover perimeter'],
 crewSweep:['Reconnaissance','Scout ahead'],crewRecall:['Retour vaisseau','Return to ship'],crewAPC:['Montez en M577','Board M577'],
 crewRepair:['Dépanner le M577','Repair M577'],crewAid:['Soigner · 1 trousse','Treat · 1 kit'],
 crewCarry:['Porter le blessé','Carry casualty'],crewLower:['Reposer le blessé','Set casualty down'],
 crewStow:['Installer sur un siège','Secure in seat'],crewExtract:['Sortir du M577','Extract from M577']
};
export const crewReasons={
 crew:['Aucun Marine disponible','No Marine available'],returnCrew:['Ramenez toute l’escouade à bord','Return all Marines to a seat'],
 crewFull:['Places insuffisantes · sélectionnez un Marine','Not enough seats · select one Marine'],
 crewTransfer:['Franchissement du sas','Crew crossing the hatch'],crewDock:['Sortez le M577 à l’arrêt','Deploy the M577 while stopped'],
 crewSeat:['Siège déjà occupé ou réservé','Seat occupied or reserved'],crewDown:['Évacuez le blessé','Evacuate the casualty'],
 crewCarry:['Reposez ou embarquez le blessé','Set down or board the casualty'],crewReach:['Rapprochez-vous du blessé','Approach the casualty'],
 crewKit:['Il faut une trousse','A medical kit is required'],crewTech:['Technicien indisponible','Technician unavailable'],
 crewAir:['O₂ épuisé · évacuez vers le sas','O₂ depleted · carry to a hatch']
};
const labels={
 leader:['Chef','Leader'],medic:['Médecin','Medic'],technician:['Technicien','Tech'],pilot:['Pilote','Pilot'],
 synthetic:['Synthétique','Synthetic'],rifleman:['Fusilier','Rifleman'],scout:['Éclaireur','Scout'],
 follow:['Suit','Following'],hold:['En place','Holding'],cover:['Couverture','Cover'],sweep:['Reconnaissance','Scouting'],
 rally:['Retour','Returning'],evac:['Dépannage','Repair'],crossing:['Au sas','Hatch'],blocked:['Trajet bloqué','Blocked'],
 down:['Au sol','Down'],carry:['Porté','Carried'],all:['Tous','All']
};
const name=m=>m.name.split(' ').at(-1);
const msg=(d,id,fr)=>d[id]?.[fr?0:1]??id;
const l=(id,fr)=>msg(labels,id,fr);

export function crewButtons(site,n,fr,buttons){
 const c=n.team;if(!c)return false;
 const a=(id,reason=null,title=msg(crewNames,id,fr))=>buttons.push({id,label:title,enabled:!reason,...(reason?{reason}:null)});
 if(c.carry){
  if(n.access)a('crewStow');
  a('crewLower');return true;
 }
 if(c.canAid)a('crewAid');
 if(c.canCarry)a('crewCarry');
 if(c.extract)a('crewExtract',null,msg(crewNames,'crewExtract',fr)+' · '+name(c.members.find(m=>m.id===c.extract)));
 if(!c.open){
  a('crewMenu',null,msg(crewNames,'crewMenu',fr)+' · '+c.aboard+'/'+c.members.length);
  if(c.unsecured&&site.state.role==='ship')a('crewRecall',site.team.status('crewRecall'));
  return false;
 }
 const selected=c.members.find(m=>m.selected);
 a('crewMenu',null,msg(crewNames,'crewExit',fr));
 a('crewNext',null,msg(crewNames,'crewNext',fr)+' · '+(selected?name(selected):l('all',fr)));
 for(const id of ['crewFollow','crewHold','crewCover','crewSweep','crewRecall'])a(id,site.team.status(id));
 if(site.apc&&!site.state.abandoned){
  a('crewAPC',site.team.status('crewAPC'));
  if(c.members.some(m=>m.cls==='technician'))a('crewRepair',site.team.status('crewRepair'));
 }
 return true;
}
export function crewReport(c,lines,fr,direction,quiet=lines){
 if(!c)return '';
 const count=c.aboard+'/'+c.members.length;
 const selected=c.members.find(m=>m.selected),summary=(fr?'Escouade ':'Squad ')+count+' '+(fr?'à bord':'seated');
 if(c.open){
  for(const m of c.members){
   const condition=(m.down?'! ':'')+Math.ceil(m.hp)+' %'+(m.air!==null&&!m.unit?' · O₂ '+Math.ceil(m.air)+' s':'');
   const activity=m.travel==='crossing'?l('crossing',fr):
    m.unit?(m.unit==='main'?(fr?'Soute':'Bay'):'M577')+' '+(m.seat+1):
    l(['blocked','down','carry'].includes(m.travel)?m.travel:m.order,fr)+' · '+direction(m);
   const ammo=m.rifle&&m.rifle.rounds+m.rifle.reserve<3*CREW_ROUNDS?' · '+m.rifle.rounds+'/'+m.rifle.reserve:'';
   lines.push((m.selected?'› ':'')+name(m)+' · '+l(m.cls,fr)+' · '+condition+' · '+activity+ammo);
  }
 }else{
  const warning=c.members.find(m=>m.down&&!m.unit)??c.members.find(m=>m.travel==='blocked')??
   c.members.find(m=>!m.unit&&m.air!==null&&m.air<90);
  // The compact HUD shows only the first line. An ordinary headcount
  // must not hide a range, an objective bearing or a cargo warning.
  if(warning)lines.push(summary+' · '+name(warning)+' · '+direction(warning));
  else quiet.push(summary);
 }
 if(c.work)return msg(crewNames,c.work.action,fr)+' · '+c.work.left.toFixed(1)+' s';
 if(c.carry)return (fr?'Ramenez au sas · ':'Carry to a hatch · ')+name(c.members.find(m=>m.id===c.carry));
 if(c.open)return (selected?selected.name:l('all',fr))+' · '+summary;
 return '';
}
